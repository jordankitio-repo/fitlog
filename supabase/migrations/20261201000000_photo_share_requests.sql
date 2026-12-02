-- Asking to share progress photos (docs/photo-share-design.md).
--
-- Replaces profiles.share_progress_photos, a standing yes/no that let a coach
-- save a before/after of ANY two dates of a client's body photos, "to send,
-- post or keep". Consent to that is now asked for one image at a time: the
-- coach names two dates, the client sees the exact image and allows it or
-- not, and can take it back later.
--
-- Every write goes through the three functions below. The table has no insert
-- or update grant for authenticated users, so the coach cannot mark their own
-- request allowed and the client cannot invent one.

create table if not exists public.photo_share_requests (
  id           uuid primary key default gen_random_uuid(),
  coach_id     uuid not null references auth.users(id) on delete cascade,
  client_id    uuid not null references auth.users(id) on delete cascade,
  before_date  date not null,
  after_date   date not null,
  status       text not null default 'pending'
               check (status in ('pending', 'allowed', 'declined', 'revoked')),
  -- The exact photos the client allowed, frozen at the moment they allowed
  -- them: { "before": { "front": "<path>", ... }, "after": { ... } }, one entry
  -- per pose both dates have. The coach's image is built from THESE, so a
  -- photo the client replaces afterwards is not swept into a consent that was
  -- given for a different picture.
  photos       jsonb,
  requested_at timestamptz not null default now(),
  decided_at   timestamptz,
  revoked_at   timestamptz,
  check (before_date < after_date),
  -- One ask per pair. A "no" is not re-asked for the same two dates.
  unique (coach_id, client_id, before_date, after_date)
);

create index if not exists photo_share_requests_client
  on public.photo_share_requests (client_id, requested_at desc);

alter table public.photo_share_requests enable row level security;

drop policy if exists photo_share_requests_read on public.photo_share_requests;
create policy photo_share_requests_read on public.photo_share_requests
  for select to authenticated
  using (coach_id = auth.uid() or client_id = auth.uid());

grant select on public.photo_share_requests to authenticated;
grant select, insert, update, delete on public.photo_share_requests to service_role;

-- A person's first name for a notification, or a fallback.
create or replace function public.photo_share_first_name(p_user uuid, p_fallback text)
returns text
language sql stable security definer set search_path = public
as $$
  select coalesce(nullif(split_part(trim(full_name), ' ', 1), ''), p_fallback)
    from public.profiles where id = p_user
  union all select p_fallback
  limit 1
$$;
revoke all on function public.photo_share_first_name(uuid, text) from public;

-- ── Ask ──────────────────────────────────────────────────────────────────────
-- The coach asks to share the before/after of two dates. Returns the request,
-- the existing one if this pair was already asked (whatever its answer).
create or replace function public.request_photo_share(p_client uuid, p_before date, p_after date)
returns public.photo_share_requests
language plpgsql security definer set search_path = public
as $$
declare
  v_coach uuid := auth.uid();
  v_row   public.photo_share_requests;
begin
  if v_coach is null then
    raise exception 'not_authenticated';
  end if;
  if not exists (
    select 1 from public.coach_clients
     where coach_id = v_coach and client_id = p_client and status = 'active'
  ) then
    raise exception 'not_your_client';
  end if;
  if p_before is null or p_after is null or p_before >= p_after then
    raise exception 'bad_dates';
  end if;

  select * into v_row from public.photo_share_requests
   where coach_id = v_coach and client_id = p_client
     and before_date = p_before and after_date = p_after;
  if found then
    return v_row;
  end if;

  -- There has to be an image to ask about: a pose photographed on both dates.
  if not exists (
    select 1 from public.progress_photos b
      join public.progress_photos a on a.user_id = b.user_id and a.pose = b.pose
     where b.user_id = p_client and b.taken_on = p_before and a.taken_on = p_after
  ) then
    raise exception 'no_shared_pose';
  end if;

  -- Each ask is a notification on the client's phone, so the limits are per
  -- CLIENT, where pestering would land:
  --   one open ask at a time: the next waits for an answer;
  --   after a "no", a week before asking about any other pair.
  if exists (
    select 1 from public.photo_share_requests
     where coach_id = v_coach and client_id = p_client and status = 'pending'
  ) then
    raise exception 'already_pending';
  end if;
  if exists (
    select 1 from public.photo_share_requests
     where coach_id = v_coach and client_id = p_client and status = 'declined'
       and decided_at > now() - interval '7 days'
  ) then
    raise exception 'recently_declined';
  end if;

  -- And a coach-wide backstop against a script, not a limit a real coach
  -- meets: twenty asks a day across every client.
  if not public.check_rate_limit(v_coach, 'photo_share_request', 20, 86400) then
    raise exception 'rate_limited';
  end if;

  insert into public.photo_share_requests (coach_id, client_id, before_date, after_date)
  values (v_coach, p_client, p_before, p_after)
  returning * into v_row;

  insert into public.notifications (user_id, type, title, body, href)
  values (
    p_client,
    'photo_share',
    public.photo_share_first_name(v_coach, 'Your coach') || ' asked to share your progress photos',
    'Before and after, ' || to_char(p_before, 'Mon FMDD') || ' and ' || to_char(p_after, 'Mon FMDD') || '.',
    '/coach'
  );

  return v_row;
end $$;

-- ── Answer ───────────────────────────────────────────────────────────────────
-- The client allows or declines a pending request.
create or replace function public.decide_photo_share(p_id uuid, p_allow boolean)
returns public.photo_share_requests
language plpgsql security definer set search_path = public
as $$
declare
  v_row    public.photo_share_requests;
  v_photos jsonb;
  v_name   text;
begin
  select * into v_row from public.photo_share_requests
   where id = p_id and client_id = auth.uid() and status = 'pending'
   for update;
  if not found then
    raise exception 'not_pending';
  end if;

  if p_allow then
    select jsonb_build_object(
             'before', jsonb_object_agg(b.pose, b.path),
             'after',  jsonb_object_agg(a.pose, a.path))
      into v_photos
      from public.progress_photos b
      join public.progress_photos a on a.user_id = b.user_id and a.pose = b.pose
     where b.user_id = v_row.client_id
       and b.taken_on = v_row.before_date and a.taken_on = v_row.after_date;
    if v_photos is null or v_photos->'before' = 'null'::jsonb then
      raise exception 'photos_missing';
    end if;
  end if;

  update public.photo_share_requests
     set status = case when p_allow then 'allowed' else 'declined' end,
         photos = v_photos,
         decided_at = now()
   where id = p_id
  returning * into v_row;

  v_name := public.photo_share_first_name(v_row.client_id, 'Your client');
  insert into public.notifications (user_id, type, title, body, href)
  values (
    v_row.coach_id,
    'photo_share',
    case when p_allow then v_name || ' allowed sharing a before/after'
         else v_name || ' didn''t allow sharing a before/after' end,
    to_char(v_row.before_date, 'Mon FMDD') || ' and ' || to_char(v_row.after_date, 'Mon FMDD') || '.',
    '/client/' || v_row.client_id || '/photos'
  );

  return v_row;
end $$;

-- ── Take it back ─────────────────────────────────────────────────────────────
-- The client stops sharing an image they allowed. This blocks new saves; it
-- cannot recall a copy already posted, which is why the coach is told.
create or replace function public.revoke_photo_share(p_id uuid)
returns public.photo_share_requests
language plpgsql security definer set search_path = public
as $$
declare
  v_row public.photo_share_requests;
begin
  update public.photo_share_requests
     set status = 'revoked', revoked_at = now()
   where id = p_id and client_id = auth.uid() and status = 'allowed'
  returning * into v_row;
  if not found then
    raise exception 'not_allowed';
  end if;

  insert into public.notifications (user_id, type, title, body, href)
  values (
    v_row.coach_id,
    'photo_share',
    public.photo_share_first_name(v_row.client_id, 'Your client') || ' stopped sharing a before/after',
    to_char(v_row.before_date, 'Mon FMDD') || ' and ' || to_char(v_row.after_date, 'Mon FMDD') || '. If you posted it, take it down.',
    '/client/' || v_row.client_id || '/photos'
  );

  return v_row;
end $$;

revoke all on function public.request_photo_share(uuid, date, date) from public;
revoke all on function public.decide_photo_share(uuid, boolean) from public;
revoke all on function public.revoke_photo_share(uuid) from public;
grant execute on function public.request_photo_share(uuid, date, date) to authenticated;
grant execute on function public.decide_photo_share(uuid, boolean) to authenticated;
grant execute on function public.revoke_photo_share(uuid) to authenticated;

-- The standing switch goes. Existing "on" values are NOT carried over: a
-- blanket yes is not consent to a specific image, so coaches ask again.
alter table public.profiles drop column if exists share_progress_photos;
