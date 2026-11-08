-- Client migration: a coach brings a roster and its plans; a client brings
-- their history. Design and review log: docs/client-migration-design.md.
--
-- 1. An invitation can carry the client's name and a starting plan (the six
--    base targets). accept_invitation writes the plan as the client's
--    targets in the same transaction that links them, recorded as set by the
--    coach, so the first day the client logs is already graded.
-- 2. A client can import past daily food totals and weigh-ins
--    (history_imports + import_history). Imported days are never graded: the
--    app's target lookup answers "no target" up to the latest imported date
--    (utils/targetHistory makeTargetLookup), and imports only fill time before
--    the client's first day on Gardnr, so that window never covers a day they
--    logged here.

-- ── 1. Invitations carry a name and a plan ────────────────────────────────

-- Bounds must equal BOUNDS in src/utils/targetChecks.js (a unit test reads
-- this file and checks). CASE-guarded, like valid_day_plans, because SQL does
-- not promise to short-circuit AND/OR.
create or replace function public.valid_invite_plan(p jsonb)
returns boolean
language sql
immutable
set search_path = public
as $$
  select case
    when p is null then true
    when jsonb_typeof(p) <> 'object' then false
    when exists (
      select 1 from jsonb_object_keys(p) k
      where k not in ('calories', 'protein', 'carbs', 'fat', 'cardio_minutes', 'steps')
    ) then false
    else not exists (
      select 1
      from jsonb_each(p) e,
           lateral (values (case e.key
             when 'calories' then 500 when 'protein' then 0 when 'carbs' then 0
             when 'fat' then 0 when 'cardio_minutes' then 0 when 'steps' then 0 end,
             case e.key
             when 'calories' then 10000 when 'protein' then 1000 when 'carbs' then 1500
             when 'fat' then 500 when 'cardio_minutes' then 600 when 'steps' then 100000 end)) b(lo, hi)
      where case
        when jsonb_typeof(e.value) = 'null' then false
        when jsonb_typeof(e.value) <> 'number' then true
        when (e.value::text)::numeric <> trunc((e.value::text)::numeric) then true
        else (e.value::text)::numeric not between b.lo and b.hi
      end
    )
  end
$$;

alter table public.invitations
  add column if not exists client_name text,
  add column if not exists plan jsonb;

alter table public.invitations drop constraint if exists invitations_client_name_len;
alter table public.invitations
  add constraint invitations_client_name_len
  check (client_name is null or length(btrim(client_name)) between 1 and 80);
alter table public.invitations drop constraint if exists invitations_plan_valid;
alter table public.invitations
  add constraint invitations_plan_valid check (public.valid_invite_plan(plan));

-- The writer of a targets change is normally auth.uid(). accept_invitation
-- writes the coach's plan while auth.uid() is the CLIENT (the browser path)
-- or nobody (the service-role path), so it names the coach in a
-- transaction-local setting that both triggers prefer. PostgREST cannot set
-- an arbitrary setting, so a client cannot claim to be their coach.
create or replace function public.targets_acting_as()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('app.acting_as', true), '')::uuid
$$;

-- Executable by everyone on purpose: the targets triggers run as whoever is
-- writing targets, and all it does is read a setting.

create or replace function public.targets_stamp_writer()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- A service-role write (no auth.uid()) leaves the stamp as it was.
  new.updated_by := coalesce(public.targets_acting_as(), auth.uid(), new.updated_by);
  return new;
end;
$$;

-- 20261102000000_target_day_plans's trigger, with set_by taken from the
-- acting writer first.
create or replace function public.targets_record_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  utc_today date := (now() at time zone 'utc')::date;
  d date := new.effective_date;
begin
  if new.user_id is null then
    return new;
  end if;

  if tg_op = 'UPDATE'
    and new.calories is not distinct from old.calories
    and new.protein is not distinct from old.protein
    and new.carbs is not distinct from old.carbs
    and new.fat is not distinct from old.fat
    and new.cardio_minutes is not distinct from old.cardio_minutes
    and new.steps is not distinct from old.steps
    and new.day_plans is not distinct from old.day_plans
  then
    return new;
  end if;

  if d is null or d < utc_today - 1 or d > utc_today + 1 then
    d := utc_today;
  end if;

  if not exists (select 1 from public.target_versions where user_id = new.user_id) then
    d := date '1970-01-01';
  end if;

  insert into public.target_versions
    (user_id, effective_date, calories, protein, carbs, fat, cardio_minutes, steps, day_plans, set_by)
  values
    (new.user_id, d, new.calories, new.protein, new.carbs, new.fat, new.cardio_minutes, new.steps,
     new.day_plans, coalesce(public.targets_acting_as(), auth.uid(), new.updated_by))
  on conflict (user_id, effective_date) do update set
    calories = excluded.calories,
    protein = excluded.protein,
    carbs = excluded.carbs,
    fat = excluded.fat,
    cardio_minutes = excluded.cardio_minutes,
    steps = excluded.steps,
    day_plans = excluded.day_plans,
    set_by = excluded.set_by,
    updated_at = now();

  return new;
end;
$$;

revoke all on function public.targets_record_version() from public;

-- 20260825000000_passwordless_invites's accept, with the plan applied and the
-- invite's copy of the name and plan cleared. Everything above the plan block
-- is unchanged.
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

-- ── 2. History imports ────────────────────────────────────────────────────

create table if not exists public.history_imports (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  source     text not null check (source in ('myfitnesspal', 'cronometer', 'spreadsheet')),
  file_names text[] not null default '{}',
  food_days  integer not null default 0,
  weigh_ins  integer not null default 0,
  date_from  date not null,
  date_to    date not null,
  created_at timestamptz not null default now()
);

create index if not exists history_imports_user_idx on public.history_imports (user_id, date_to desc);

alter table public.history_imports enable row level security;

-- No insert or update policy: rows are written only by import_history.
drop policy if exists history_imports_owner_read on public.history_imports;
create policy history_imports_owner_read on public.history_imports
  for select to authenticated using (user_id = auth.uid());
drop policy if exists history_imports_owner_delete on public.history_imports;
create policy history_imports_owner_delete on public.history_imports
  for delete to authenticated using (user_id = auth.uid());
-- The coach needs the dates to leave imported days ungraded.
drop policy if exists history_imports_coach_read on public.history_imports;
create policy history_imports_coach_read on public.history_imports
  for select to authenticated
  using (exists (
    select 1 from public.coach_clients cc
    where cc.coach_id = auth.uid() and cc.client_id = history_imports.user_id and cc.status = 'active'));

revoke all on public.history_imports from anon, authenticated;
grant select, delete on public.history_imports to authenticated;
-- weekly-digest reads it; delete-account clears it explicitly.
grant select, delete on public.history_imports to service_role;

alter table public.nutrition_log
  add column if not exists import_id uuid references public.history_imports(id) on delete cascade;
alter table public.weight_log
  add column if not exists import_id uuid references public.history_imports(id) on delete cascade;
create index if not exists nutrition_log_import_idx on public.nutrition_log (import_id) where import_id is not null;
create index if not exists weight_log_import_idx on public.weight_log (import_id) where import_id is not null;

alter table public.weight_log drop constraint if exists weight_log_source_check;
alter table public.weight_log add constraint weight_log_source_check check (source in (
  'manual', 'apple_health', 'health_connect', 'withings', 'whoop', 'google_health', 'import'));

-- The window an import may fill: [floor, cutoff). cutoff is the user's first
-- day on Gardnr: the earliest of the day they finished setup and the first
-- date of anything they logged themselves (imported rows and device rows
-- excluded). onboarded_at alone is not enough: accounts older than onboarding
-- were stamped when it shipped, with months of real logs before it.
create or replace function public.history_import_bounds(p_uid uuid)
returns table (cutoff date, floor date)
language sql
stable
security definer
set search_path = public
as $$
  with c as (
    select least(
      (now() at time zone 'utc')::date,
      (select (onboarded_at at time zone 'utc')::date from public.profiles where id = p_uid),
      (select min(logged_date) from public.nutrition_log where user_id = p_uid and import_id is null),
      (select min(logged_date) from public.weight_log where user_id = p_uid and source = 'manual' and import_id is null),
      (select min(logged_date) from public.steps_log where user_id = p_uid and source = 'manual'),
      (select min(logged_date) from public.cardio_log where user_id = p_uid and source = 'manual')
    ) as d
  )
  select d, d - 731 from c
$$;

revoke all on function public.history_import_bounds(uuid) from public, anon, authenticated;

-- The caller's own window, for the import screen.
create or replace function public.history_import_window()
returns table (cutoff date, floor date)
language sql
stable
security definer
set search_path = public
as $$
  select * from public.history_import_bounds(auth.uid()) where auth.uid() is not null
$$;

revoke all on function public.history_import_window() from public, anon;
grant execute on function public.history_import_window() to authenticated;

-- One import, all or nothing, always for the caller. The browser parses the
-- files (utils/historyImport); this re-checks everything, because a bad
-- payload is a bug or a tamper, not something to half-import. Dates that
-- already have data of that kind are skipped and counted, never overwritten.
create or replace function public.import_history(
  p_source     text,
  p_file_names text[],
  p_food       jsonb,
  p_weights    jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_cutoff  date;
  v_floor   date;
  v_label   text;
  v_id      uuid;
  v_food    integer;
  v_weigh   integer;
  v_from    date;
  v_to      date;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  v_label := case p_source
    when 'myfitnesspal' then 'MyFitnessPal'
    when 'cronometer' then 'Cronometer'
    when 'spreadsheet' then 'spreadsheet'
  end;
  if v_label is null then
    raise exception 'bad_source' using errcode = '22023';
  end if;

  p_food := coalesce(p_food, '[]'::jsonb);
  p_weights := coalesce(p_weights, '[]'::jsonb);
  p_file_names := coalesce(p_file_names, '{}');
  if jsonb_typeof(p_food) <> 'array' or jsonb_typeof(p_weights) <> 'array'
     or jsonb_array_length(p_food) > 731 or jsonb_array_length(p_weights) > 731
     or coalesce(array_length(p_file_names, 1), 0) > 10
     or exists (select 1 from unnest(p_file_names) f where length(f) > 200) then
    raise exception 'bad_payload' using errcode = '22023';
  end if;

  -- Two imports at once cannot both fill one date.
  perform pg_advisory_xact_lock(hashtextextended('history_import:' || v_uid::text, 0));

  select b.cutoff, b.floor into v_cutoff, v_floor from public.history_import_bounds(v_uid) b;

  -- Food: {date, calories, protein?, carbs?, fat?}, whole numbers.
  if exists (
    select 1 from jsonb_array_elements(p_food) e
    where case
      when jsonb_typeof(e) <> 'object' then true
      when jsonb_typeof(e -> 'date') <> 'string' then true
      when (e ->> 'date')::date < v_floor or (e ->> 'date')::date >= v_cutoff then true
      when jsonb_typeof(e -> 'calories') <> 'number' then true
      when (e ->> 'calories')::numeric not between 1 and 15000
        or (e ->> 'calories')::numeric <> trunc((e ->> 'calories')::numeric) then true
      else exists (
        select 1 from unnest(array['protein', 'carbs', 'fat']) k
        where case
          when e -> k is null or jsonb_typeof(e -> k) = 'null' then false
          when jsonb_typeof(e -> k) <> 'number' then true
          else (e ->> k)::numeric not between 0 and 2000
            or (e ->> k)::numeric <> trunc((e ->> k)::numeric)
        end
      )
    end
  ) or (select count(*) <> count(distinct e ->> 'date') from jsonb_array_elements(p_food) e) then
    raise exception 'bad_food_row' using errcode = '22023';
  end if;

  -- Weigh-ins: {date, weight, unit}.
  if exists (
    select 1 from jsonb_array_elements(p_weights) e
    where case
      when jsonb_typeof(e) <> 'object' then true
      when jsonb_typeof(e -> 'date') <> 'string' then true
      when (e ->> 'date')::date < v_floor or (e ->> 'date')::date >= v_cutoff then true
      when jsonb_typeof(e -> 'weight') <> 'number' then true
      when e ->> 'unit' = 'lbs' then (e ->> 'weight')::numeric not between 50 and 1000
      when e ->> 'unit' = 'kg' then (e ->> 'weight')::numeric not between 20 and 450
      else true
    end
  ) or (select count(*) <> count(distinct e ->> 'date') from jsonb_array_elements(p_weights) e) then
    raise exception 'bad_weight_row' using errcode = '22023';
  end if;

  -- Dates are set once the rows are in; these are placeholders.
  insert into public.history_imports (user_id, source, file_names, date_from, date_to)
  values (v_uid, p_source, p_file_names, v_cutoff, v_cutoff)
  returning id into v_id;

  insert into public.nutrition_log
    (user_id, food, calories, protein, carbs, fat, serving_size, serving_unit, logged_date, meal, import_id)
  select v_uid, 'Daily total · ' || v_label,
         (e ->> 'calories')::int, (e ->> 'protein')::int, (e ->> 'carbs')::int, (e ->> 'fat')::int,
         1, 'day', (e ->> 'date')::date, null, v_id
    from jsonb_array_elements(p_food) e
   where not exists (
     select 1 from public.nutrition_log n
      where n.user_id = v_uid and n.logged_date = (e ->> 'date')::date);
  get diagnostics v_food = row_count;

  insert into public.weight_log (user_id, weight, unit, logged_date, source, import_id)
  select v_uid, round((e ->> 'weight')::numeric, 2), e ->> 'unit', (e ->> 'date')::date, 'import', v_id
    from jsonb_array_elements(p_weights) e
   where not exists (
     select 1 from public.weight_log w
      where w.user_id = v_uid and w.logged_date = (e ->> 'date')::date);
  get diagnostics v_weigh = row_count;

  if v_food + v_weigh = 0 then
    raise exception 'nothing_to_import' using errcode = 'P0001';
  end if;

  select min(d), max(d) into v_from, v_to from (
    select logged_date d from public.nutrition_log where import_id = v_id
    union all
    select logged_date from public.weight_log where import_id = v_id
  ) x;

  update public.history_imports
     set food_days = v_food, weigh_ins = v_weigh, date_from = v_from, date_to = v_to
   where id = v_id;

  return jsonb_build_object(
    'import_id', v_id,
    'food_days', v_food,
    'weigh_ins', v_weigh,
    'skipped', jsonb_array_length(p_food) + jsonb_array_length(p_weights) - v_food - v_weigh
  );
end;
$$;

revoke all on function public.import_history(text, text[], jsonb, jsonb) from public, anon;
grant execute on function public.import_history(text, text[], jsonb, jsonb) to authenticated;

-- ── 3. Streaks count days logged on Gardnr ────────────────────────────────
-- 20261019150000_logging_identity, with imported rows left out: a client's
-- "days logged" and streaks reward logging here, and 82 days brought in from
-- MyFitnessPal are not that.
create or replace function public.logging_identity(p_today date)
returns table (
  days_logged    integer,
  current_streak integer,
  longest_streak integer,
  logged_today   boolean
)
language sql
stable
security invoker
set search_path = public
as $$
  with days as (
    select distinct logged_date as d
      from public.nutrition_log
     where user_id = auth.uid()
       and import_id is null
       and logged_date <= p_today
  ),
  islands as (
    select d, (d - (row_number() over (order by d))::integer) as grp
      from days
  ),
  runs as (
    select grp, count(*)::integer as len, max(d) as last_day
      from islands
     group by grp
  )
  select
    (select count(*)::integer from days),
    coalesce((
      select len from runs
       where last_day >= p_today - 1
       order by last_day desc
       limit 1
    ), 0),
    coalesce((select max(len) from runs), 0),
    exists (select 1 from days where d = p_today);
$$;

grant execute on function public.logging_identity(date) to authenticated;

-- 20261015030000_client_last_log_dates, the same way: the roster's "last
-- logged" is the last day logged HERE. A new client who imported a summer of
-- MyFitnessPal and has logged nothing yet is "Never logged", not "68 days".
create or replace function public.client_last_log_dates(p_client_ids uuid[])
returns table (user_id uuid, last_logged_date date)
language sql
security invoker
set search_path = public
stable
as $$
  select n.user_id, max(n.logged_date) as last_logged_date
  from public.nutrition_log n
  where n.user_id = any(p_client_ids)
    and n.import_id is null
  group by n.user_id;
$$;

grant execute on function public.client_last_log_dates(uuid[]) to authenticated;

notify pgrst, 'reload schema';
