-- When a coach stops paying, the coach loses the dashboard and the client loses
-- nothing. See docs/coach-lapse-design.md.
--
-- Before this, subscription.deleted ended every relationship, flipped each
-- client to solo and emailed them. A returning coach found an empty roster.
-- Now the relationships stay; only the coach's own access changes, and that is
-- the frontend paywall's job, keyed on the subscription status as before.
--
-- Dormant while billing is off: no coach has a lapsed row, so every function
-- below answers "not lapsed".

-- ── 1. When the plan stopped being paid ────────────────────────────────────

alter table public.subscriptions
  add column if not exists lapsed_at timestamptz;

comment on column public.subscriptions.lapsed_at is
  'When a coach plan stopped being paid (status entered canceled/unpaid/incomplete_expired). NULL while paid. Set and cleared by subscriptions_track_lapse.';

-- past_due is NOT lapsed: Stripe is still retrying and the coach keeps access.
-- A coaching pause never changes status, so it never lapses either.
create or replace function public.subscriptions_track_lapse()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.coach_id is null then
    return new;
  end if;
  if new.status in ('canceled', 'unpaid', 'incomplete_expired') then
    new.lapsed_at := coalesce(new.lapsed_at, now());
  elsif new.status in ('trialing', 'active', 'past_due') then
    new.lapsed_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists subscriptions_track_lapse on public.subscriptions;
create trigger subscriptions_track_lapse
  before insert or update of status on public.subscriptions
  for each row execute function public.subscriptions_track_lapse();

-- Rows already lapsed when this ships (test accounts; billing has never been on).
update public.subscriptions
   set lapsed_at = coalesce(current_period_end, now())
 where coach_id is not null
   and status in ('canceled', 'unpaid', 'incomplete_expired')
   and lapsed_at is null;

-- ── 2. Reading it ──────────────────────────────────────────────────────────

-- The one place the 30 lives.
create or replace function public.coach_pause_notice_days()
returns integer
language sql
immutable
as $$ select 30 $$;

-- Internal. NULL = paid, or no subscription row at all (billing off, beta).
create or replace function public.coach_lapsed_since(p_coach uuid)
returns timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select s.lapsed_at from public.subscriptions s where s.coach_id = p_coach;
$$;

revoke all on function public.coach_lapsed_since(uuid) from public, anon, authenticated;
grant execute on function public.coach_lapsed_since(uuid) to service_role;

-- For the client's coach page: has my coach been lapsed long enough that I
-- should be told? A client cannot read the coach's subscription row, and this
-- answers only the yes/no.
create or replace function public.my_coach_paused()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.coach_clients cc
      join public.subscriptions s on s.coach_id = cc.coach_id
     where cc.client_id = auth.uid()
       and cc.status = 'active'
       and s.lapsed_at is not null
       and s.lapsed_at <= now() - make_interval(days => public.coach_pause_notice_days())
  );
$$;

revoke all on function public.my_coach_paused() from public, anon;
grant execute on function public.my_coach_paused() to authenticated;

-- For the coach's "Welcome back" paywall: what kept happening while they were
-- away. Self-logged days only (imports excluded, as in client_last_log_dates).
-- Returns no row unless the caller is a lapsed coach.
create or replace function public.lapsed_coach_summary()
returns table (since timestamptz, clients integer, days_logged integer)
language sql
stable
security definer
set search_path = public
as $$
  select s.lapsed_at,
         (select count(*)::int from public.coach_clients cc
           where cc.coach_id = s.coach_id and cc.status = 'active'),
         (select count(*)::int from (
            select distinct n.user_id, n.logged_date
              from public.nutrition_log n
              join public.coach_clients cc
                on cc.client_id = n.user_id and cc.coach_id = s.coach_id and cc.status = 'active'
             where n.import_id is null
               and n.logged_date >= (s.lapsed_at at time zone 'utc')::date
          ) d)
    from public.subscriptions s
   where s.coach_id = auth.uid()
     and s.lapsed_at is not null;
$$;

revoke all on function public.lapsed_coach_summary() from public, anon;
grant execute on function public.lapsed_coach_summary() to authenticated;

-- ── 3. A client may move on from a lapsed coach ────────────────────────────

-- 20261026020000_roster_tools's guard refuses every client write to their own
-- relationship row. accept_invitation runs as the client, so ending the link to
-- a lapsed coach would be refused too. It sets app.coach_lapse_handoff for the
-- one statement that does it, the way targets use app.acting_as. A request
-- cannot set the flag itself: set_config is not exposed through the API.
create or replace function public.coach_clients_guard_client_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and auth.uid() = old.client_id
     and auth.uid() is distinct from old.coach_id
     and coalesce(current_setting('app.coach_lapse_handoff', true), '') <> 'on' then
    raise exception 'coach_clients is managed by the coach' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- 20261107000000_client_migration's accept, with one change: an active link to
-- a LAPSED coach no longer blocks the invite. It is ended, and the new one is
-- made. No 30-day wait: a client can always leave (offboard-self), so making
-- them wait here would only add a step. Everything else is unchanged.
create or replace function public.accept_invitation(
  p_token     text,
  p_user_id   uuid default null,
  p_full_name text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role text;
  v_user_id     uuid;
  v_user_email  text;
  v_invite      public.invitations%rowtype;
  v_role        text;
  v_plan        jsonb;
begin
  v_caller_role := coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    'anon'
  );

  if v_caller_role = 'service_role' then
    v_user_id := p_user_id;
  else
    v_user_id := auth.uid();
  end if;

  if v_user_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select email into v_user_email from auth.users where id = v_user_id;
  if v_user_email is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select * into v_invite
    from public.invitations
   where token::text = p_token
     for update;

  if not found then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;
  if v_invite.status <> 'pending' or v_invite.redeemed_at is not null then
    raise exception 'invite_already_used' using errcode = 'P0001';
  end if;
  if v_invite.expires_at <= now() then
    raise exception 'invite_expired' using errcode = 'P0001';
  end if;

  if lower(v_user_email) <> lower(v_invite.client_email) then
    raise exception 'invite_email_mismatch' using errcode = '42501';
  end if;

  select role into v_role from public.profiles where id = v_user_id;
  if v_role = 'coach' then
    raise exception 'coach_cannot_accept' using errcode = '42501';
  end if;

  -- A link to a coach who has stopped paying is ended in favour of the new one.
  perform set_config('app.coach_lapse_handoff', 'on', true);
  update public.coach_clients cc
     set status = 'offboarded', offboarded_at = now()
   where cc.client_id = v_user_id
     and cc.status = 'active'
     and cc.coach_id <> v_invite.coach_id
     and public.coach_lapsed_since(cc.coach_id) is not null;
  perform set_config('app.coach_lapse_handoff', '', true);

  if exists (
    select 1 from public.coach_clients
     where client_id = v_user_id and status = 'active'
  ) then
    raise exception 'already_coached' using errcode = '42501';
  end if;

  -- The name typed on the Join form wins, then the coach's spelling of it.
  insert into public.profiles (id, email, role, full_name)
  values (v_user_id, v_user_email, 'client',
          coalesce(nullif(btrim(p_full_name), ''), nullif(btrim(v_invite.client_name), '')))
  on conflict (id) do update set
    role      = 'client',
    email     = excluded.email,
    full_name = coalesce(public.profiles.full_name, excluded.full_name);

  insert into public.coach_clients (coach_id, client_id, status, offboarded_at, lock_cleared_at)
  values (v_invite.coach_id, v_user_id, 'active', null, null)
  on conflict (coach_id, client_id) do update set
    status         = 'active',
    offboarded_at  = null,
    lock_cleared_at = null;

  -- The coach's starting plan. Only the six target fields: a returning solo
  -- user's weight goal stays. Their own numbers are replaced (the coach chose
  -- to send these), and target_versions keeps the old ones. A plan with every
  -- field blank is no plan.
  v_plan := v_invite.plan;
  if v_plan is not null and exists (
    select 1 from jsonb_each(v_plan) e where jsonb_typeof(e.value) = 'number'
  ) then
    perform set_config('app.acting_as', v_invite.coach_id::text, true);
    insert into public.targets (user_id, calories, protein, carbs, fat, cardio_minutes, steps, updated_at)
    values (v_user_id,
            (v_plan ->> 'calories')::int, (v_plan ->> 'protein')::int, (v_plan ->> 'carbs')::int,
            (v_plan ->> 'fat')::int, (v_plan ->> 'cardio_minutes')::int, (v_plan ->> 'steps')::int,
            now())
    on conflict (user_id) do update set
      calories       = excluded.calories,
      protein        = excluded.protein,
      carbs          = excluded.carbs,
      fat            = excluded.fat,
      cardio_minutes = excluded.cardio_minutes,
      steps          = excluded.steps,
      effective_date = null,
      updated_at     = now();
    perform set_config('app.acting_as', '', true);
  end if;

  -- The name and plan now live on the profile and the targets; the invite is
  -- not kept as a second copy.
  update public.invitations
     set status = 'accepted', redeemed_at = now(), client_name = null, plan = null
   where id = v_invite.id;

  return v_invite.coach_id;
end;
$$;

revoke all on function public.accept_invitation(text, uuid, text) from public, anon;
grant execute on function public.accept_invitation(text, uuid, text) to authenticated, service_role;

notify pgrst, 'reload schema';
