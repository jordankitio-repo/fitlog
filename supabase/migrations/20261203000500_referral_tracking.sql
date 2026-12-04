-- Referral tracking (docs/features/referral-tracking). Coaches only, no health data.
--
-- One random 10-character code per coach (referral_codes) and one row per
-- referred coach (referrals: who, by whom, when). Attribution is written by
-- handle_new_user from one extra signup-metadata key, `ref`, in the same
-- transaction that creates the account, and never blocks the signup.
--
-- Both tables are closed to anon and authenticated: no policies, no grants. The
-- browser reads its own record only through my_referral(), which never returns
-- the referrer. Erasure is by cascade from auth.users -> profiles -> these
-- tables, so delete-account needs no change and no redeploy.

-- ── 1. Tables ────────────────────────────────────────────────────────────────
create table if not exists public.referral_codes (
  coach_id   uuid primary key references public.profiles(id) on delete cascade,
  code       text not null unique check (code ~ '^[0-9a-hjkmnp-tv-z]{10}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  referred_id uuid primary key references public.profiles(id) on delete cascade,
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  constraint referrals_not_self check (referred_id <> referrer_id)
);
create index if not exists referrals_referrer_id_idx on public.referrals (referrer_id);

alter table public.referral_codes enable row level security;
alter table public.referrals      enable row level security;

-- Prod grants have drifted from the local baseline before (20261203000000..400):
-- state them explicitly in both directions. No policy is written for anon or
-- authenticated on purpose: nobody signed in can read or write either table.
revoke all on public.referral_codes, public.referrals from public, anon, authenticated;
grant select, insert, delete on public.referral_codes, public.referrals to service_role;

-- Parity with 20261202000000_two_factor.sql §2 (every RLS table carries it).
drop policy if exists mfa_required on public.referral_codes;
create policy mfa_required on public.referral_codes as restrictive for all to authenticated
  using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()));
drop policy if exists mfa_required on public.referrals;
create policy mfa_required on public.referrals as restrictive for all to authenticated
  using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()));

-- ── 2. Codes ─────────────────────────────────────────────────────────────────
-- 10 characters of lowercase Crockford base32 (no i, l, o, u) from the fully
-- random bytes of a v4 uuid. Bytes 6 and 8 carry the version and variant bits
-- and are skipped. 256 % 32 = 0, so each character is uniform: 50 random bits,
-- nothing of the id, email or name, nothing sequential.
create or replace function public.new_referral_code()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  alphabet constant text := '0123456789abcdefghjkmnpqrstvwxyz';
  b bytea := uuid_send(gen_random_uuid());
  i int;
  result text := '';
begin
  foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11, 12, 13] loop
    result := result || substr(alphabet, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return result;
end;
$$;

-- Idempotent: a coach who has a code keeps it (spec 3). Retries on the
-- (astronomically unlikely) code collision.
create or replace function public.ensure_referral_code(p_coach uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  attempt int := 0;
begin
  loop
    begin
      insert into public.referral_codes (coach_id, code)
      values (p_coach, public.new_referral_code())
      on conflict (coach_id) do nothing;
      return;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt >= 5 then raise; end if;
    end;
  end loop;
end;
$$;

-- Every coach has a code; nobody else does (AC 1). Fires on the profile insert
-- handle_new_user makes, on the RolePicker / Login upsert, and on any later
-- role change.
create or replace function public.sync_referral_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'coach' then
    perform public.ensure_referral_code(new.id);
  elsif tg_op = 'UPDATE' and old.role = 'coach' then
    delete from public.referral_codes where coach_id = new.id;
  end if;
  return null;
end;
$$;

drop trigger if exists profiles_referral_code on public.profiles;
create trigger profiles_referral_code
  after insert or update of role on public.profiles
  for each row execute function public.sync_referral_code();

-- Backfill (AC 1). Prod has no real accounts, so this is 0 rows there today.
select public.ensure_referral_code(id) from public.profiles where role = 'coach';

-- ── 3. Attribution at signup ─────────────────────────────────────────────────
-- The profile insert is 20260803000000_handle_new_user_role_from_metadata.sql
-- verbatim, plus `returning role` (the role the profile actually has). The
-- attribution sits in its own exception block, so an unknown, malformed or
-- deleted-coach code, or any failure at all, leaves the signup untouched
-- (spec 12). Only a new coach is attributed: solo signups pass role 'solo',
-- invited clients are created by redeem-invite with no role (spec 11).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role     text;
  v_ref      text := lower(btrim(coalesce(new.raw_user_meta_data->>'ref', '')));
  v_referrer uuid;
begin
  insert into public.profiles (id, email, role, full_name)
  values (
    new.id,
    new.email,
    case
      when new.raw_user_meta_data->>'role' in ('coach', 'solo')
        then new.raw_user_meta_data->>'role'
      else null
    end,
    nullif(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do update set
    role = coalesce(public.profiles.role, excluded.role),
    full_name = coalesce(public.profiles.full_name, excluded.full_name)
  returning role into v_role;

  -- Referral attribution. Never blocks the signup.
  if v_role = 'coach'
     and new.raw_user_meta_data->>'role' = 'coach'
     and v_ref ~ '^[0-9a-hjkmnp-tv-z]{10}$' then
    begin
      select coach_id into v_referrer from public.referral_codes where code = v_ref;
      if v_referrer is not null and v_referrer <> new.id then
        insert into public.referrals (referred_id, referrer_id)
        values (new.id, v_referrer)
        on conflict (referred_id) do nothing;
      end if;
    exception when others then
      raise warning 'referral attribution skipped for %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;
-- The on_auth_user_created trigger itself is unchanged (it already points here).

-- ── 4. The coach's own record ────────────────────────────────────────────────
-- For the Profile section and the data export. Own code, and whether and when
-- the caller was referred. Never the referrer (spec 18), never anything about
-- coaches the caller referred (spec 7). No row for an anonymous caller.
create or replace function public.my_referral()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'code',        (select code from public.referral_codes where coach_id = auth.uid()),
    'referred',    exists (select 1 from public.referrals where referred_id = auth.uid()),
    'referred_at', (select created_at from public.referrals where referred_id = auth.uid())
  )
  where auth.uid() is not null;
$$;

-- Supabase's default privileges grant EXECUTE on new public functions to anon
-- and authenticated. Only my_referral is meant to be callable, and only signed
-- in. ensure_referral_code being uncallable is load-bearing: otherwise anyone
-- could mint a code for any id.
revoke all on function public.new_referral_code()        from public, anon, authenticated;
revoke all on function public.ensure_referral_code(uuid) from public, anon, authenticated;
revoke all on function public.sync_referral_code()       from public, anon, authenticated;
revoke all on function public.handle_new_user()          from public, anon, authenticated;
revoke all on function public.my_referral()              from public, anon;
grant execute on function public.my_referral() to authenticated;
