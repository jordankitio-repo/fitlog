-- Suggested meals: a coach writes a few named meals for one client; the client
-- logs one in a tap. docs/features/meal-plans/design.md.
--
-- Client-owned (user_id), coach-authored (coach_id), read-only to the client.
-- The client keeps reading them after the relationship ends; the coach reads
-- and writes only rows they wrote, only while the relationship is active (the
-- targets shape, 20260615000100_coach_access_active_only.sql).
--
-- Consumer health data (FTC HBNR, WA MHMDA): delete-account erases it by both
-- columns (fail-closed list) and Profile exportData exports it.
--
-- The meal name is the ONLY free text. No condition, allergy, diagnosis,
-- reason or note column, and the items validator rejects any key outside the
-- seven food fields, so free text cannot ride in as items[].note.

-- ── 1. Validators ────────────────────────────────────────────────────────────
create or replace function public.valid_suggested_meal_items(p jsonb)
returns boolean language plpgsql immutable set search_path = public as $$
declare e jsonb; k text;
begin
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) not between 1 and 20 then
    return false;
  end if;
  for e in select * from jsonb_array_elements(p) loop
    if jsonb_typeof(e) is distinct from 'object' then return false; end if;
    for k in select * from jsonb_object_keys(e) loop
      if k not in ('food','calories','protein','carbs','fat','serving_size','serving_unit') then return false; end if;
    end loop;
    if jsonb_typeof(e->'food') is distinct from 'string' or char_length(e->>'food') not between 1 and 120 then return false; end if;
    if jsonb_typeof(e->'serving_unit') is distinct from 'string' or char_length(e->>'serving_unit') not between 1 and 16 then return false; end if;
    if jsonb_typeof(e->'calories') is distinct from 'number' or (e->>'calories')::numeric not between 0 and 5000 then return false; end if;
    if jsonb_typeof(e->'protein') is distinct from 'number' or (e->>'protein')::numeric not between 0 and 1000 then return false; end if;
    if jsonb_typeof(e->'carbs')   is distinct from 'number' or (e->>'carbs')::numeric   not between 0 and 1000 then return false; end if;
    if jsonb_typeof(e->'fat')     is distinct from 'number' or (e->>'fat')::numeric     not between 0 and 1000 then return false; end if;
    if jsonb_typeof(e->'serving_size') is distinct from 'number'
       or (e->>'serving_size')::numeric <= 0 or (e->>'serving_size')::numeric > 10000 then return false; end if;
  end loop;
  return true;
end $$;

create or replace function public.valid_day_type_tags(p text[])
returns boolean language sql immutable set search_path = public as $$
  select coalesce(cardinality(p), 0) <= 2
     and not exists (select 1 from unnest(p) t where t is null or char_length(btrim(t)) not between 1 and 24)
$$;

-- ── 2. Table ─────────────────────────────────────────────────────────────────
create table if not exists public.suggested_meals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  coach_id    uuid not null references auth.users(id) on delete cascade,
  meal        text not null check (meal in ('breakfast','lunch','dinner','snack')),
  name        text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  day_types   text[] not null default '{}' check (public.valid_day_type_tags(day_types)),
  other_days  boolean not null default false,
  items       jsonb not null check (public.valid_suggested_meal_items(items)),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (user_id <> coach_id)
);
create index if not exists suggested_meals_user_idx  on public.suggested_meals (user_id, created_at);
create index if not exists suggested_meals_coach_idx on public.suggested_meals (coach_id);

-- ── 3. Guard: cap per (client, author); owner and author never change ──────
create or replace function public.suggested_meals_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    -- Serialise concurrent inserts for one (client, author) so the count holds.
    perform pg_advisory_xact_lock(hashtext(new.user_id::text || new.coach_id::text));
    if (select count(*) from public.suggested_meals
         where user_id = new.user_id and coach_id = new.coach_id) >= 30 then
      raise exception 'suggested_meals_cap' using errcode = '23514';
    end if;
    new.created_at := now();
  else
    if new.user_id is distinct from old.user_id or new.coach_id is distinct from old.coach_id
       or new.created_at is distinct from old.created_at then
      raise exception 'suggested_meals: owner and author are fixed' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists suggested_meals_guard on public.suggested_meals;
create trigger suggested_meals_guard before insert or update on public.suggested_meals
  for each row execute function public.suggested_meals_guard();

-- ── 4. RLS ───────────────────────────────────────────────────────────────────
-- Client reads own, always (keeps them read-only after leaving a coach).
-- Coach: only rows they wrote, only while active. No client write policy.
alter table public.suggested_meals enable row level security;

drop policy if exists suggested_meals_client_read on public.suggested_meals;
create policy suggested_meals_client_read on public.suggested_meals
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists suggested_meals_coach_read on public.suggested_meals;
create policy suggested_meals_coach_read on public.suggested_meals
  for select to authenticated using (
    coach_id = (select auth.uid()) and exists (
      select 1 from public.coach_clients cc
       where cc.coach_id = suggested_meals.coach_id
         and cc.client_id = suggested_meals.user_id and cc.status = 'active'));

drop policy if exists suggested_meals_coach_insert on public.suggested_meals;
create policy suggested_meals_coach_insert on public.suggested_meals
  for insert to authenticated with check (
    coach_id = (select auth.uid()) and exists (
      select 1 from public.coach_clients cc
       where cc.coach_id = suggested_meals.coach_id
         and cc.client_id = suggested_meals.user_id and cc.status = 'active'));

drop policy if exists suggested_meals_coach_update on public.suggested_meals;
create policy suggested_meals_coach_update on public.suggested_meals
  for update to authenticated
  using (
    coach_id = (select auth.uid()) and exists (
      select 1 from public.coach_clients cc
       where cc.coach_id = suggested_meals.coach_id
         and cc.client_id = suggested_meals.user_id and cc.status = 'active'))
  with check (
    coach_id = (select auth.uid()) and exists (
      select 1 from public.coach_clients cc
       where cc.coach_id = suggested_meals.coach_id
         and cc.client_id = suggested_meals.user_id and cc.status = 'active'));

drop policy if exists suggested_meals_coach_delete on public.suggested_meals;
create policy suggested_meals_coach_delete on public.suggested_meals
  for delete to authenticated using (
    coach_id = (select auth.uid()) and exists (
      select 1 from public.coach_clients cc
       where cc.coach_id = suggested_meals.coach_id
         and cc.client_id = suggested_meals.user_id and cc.status = 'active'));

-- 2FA (20261202000000_two_factor.sql §2): its loop only covered tables that
-- existed then, so a new table adds the restrictive policy itself.
drop policy if exists mfa_required on public.suggested_meals;
create policy mfa_required on public.suggested_meals as restrictive for all to authenticated
  using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()));

-- ── 5. Grants ────────────────────────────────────────────────────────────────
-- Explicit, because prod does not apply platform defaults
-- (20261203000000_service_role_grants.sql). service_role DELETE is what the
-- fail-closed delete-account list needs; DELETE with a WHERE needs SELECT too.
revoke all on public.suggested_meals from anon;
grant select, insert, update, delete on public.suggested_meals to authenticated;
grant select, insert, update, delete on public.suggested_meals to service_role;

-- ── 6. The link from a logged row to the suggestion it came from ─────────────
-- Nullable, no default: metadata-only on nutrition_log, existing rows
-- untouched, and the slot rule (meal in (...)) is not changed. set null keeps
-- the client's food when a suggestion (or its author's account) goes. The
-- column inherits nutrition_log's grants and own-row policies.
alter table public.nutrition_log
  add column if not exists suggested_meal_id uuid
  references public.suggested_meals(id) on delete set null;
-- Serves both the FK's set-null lookup and the 14-day count.
create index if not exists nutrition_log_suggested_meal_idx
  on public.nutrition_log (suggested_meal_id, logged_date) where suggested_meal_id is not null;
