-- Two-step sign-in (docs/two-factor-design.md).
--
-- Supabase Auth stores authenticators (auth.mfa_factors) and marks a session
-- "aal2" in its JWT once the code step is passed. Nothing here enrols or
-- verifies anything. This migration makes the DATABASE refuse a user who has
-- turned two-step sign-in on but whose session has not passed it, so a stolen
-- password used straight against the API gets nothing.
--
-- Three layers, because each covers a door the others miss:
--   1. PostgREST's db-pre-request hook: every table read and write AND every
--      RPC (security definer functions skip RLS, so RLS alone would leave them
--      open).
--   2. A restrictive RLS policy on every public table: anything reaching the
--      tables some other way (Realtime, a future path) still meets the check.
--   3. Restrictive policies on the private storage buckets (photos, avatars),
--      which PostgREST does not serve.
-- Edge functions act with the service role and check in code instead
-- (supabase/functions/_shared/mfa.ts).

-- ── The one test ─────────────────────────────────────────────────────────────
-- True when this session is aal2, or the user has no verified authenticator.
-- No signed-in user (anon, service role) -> true; their own rules apply.
create or replace function public.mfa_satisfied()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt()->>'aal', '') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors f
         where f.user_id = auth.uid() and f.status = 'verified'
      )
$$;
revoke all on function public.mfa_satisfied() from public;
grant execute on function public.mfa_satisfied() to anon, authenticated, service_role;

-- ── 1. Every API request ─────────────────────────────────────────────────────
-- SQLSTATE PT403 makes PostgREST answer 403. The message is what the app
-- matches on.
create or replace function public.check_request()
returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.mfa_satisfied() then
    raise sqlstate 'PT403' using message = 'mfa_required',
      hint = 'Enter the code from your authenticator app to continue.';
  end if;
end $$;
revoke all on function public.check_request() from public;
grant execute on function public.check_request() to anon, authenticated, service_role;

alter role authenticator set pgrst.db_pre_request to 'public.check_request';
notify pgrst, 'reload config';

-- ── 2. Every public table ────────────────────────────────────────────────────
-- Restrictive: ANDed with each table's own policies, never widening them.
-- `(select ...)` so Postgres evaluates it once per statement, not per row.
-- A table added later gets this by re-running the block (noted in
-- docs/two-factor-design.md and checked by the RLS harness).
do $$
declare t record;
begin
  for t in
    select tablename from pg_tables where schemaname = 'public' and rowsecurity
  loop
    execute format('drop policy if exists mfa_required on public.%I', t.tablename);
    execute format(
      'create policy mfa_required on public.%I as restrictive for all to authenticated
         using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()))',
      t.tablename);
  end loop;
end $$;

-- ── 3. Private storage ───────────────────────────────────────────────────────
drop policy if exists "mfa required for private buckets" on storage.objects;
create policy "mfa required for private buckets" on storage.objects
  as restrictive for all to authenticated
  using (bucket_id not in ('progress-photos', 'avatars') or (select public.mfa_satisfied()))
  with check (bucket_id not in ('progress-photos', 'avatars') or (select public.mfa_satisfied()));

-- ── Recovery codes ───────────────────────────────────────────────────────────
-- Ten one-time codes per user, stored only as HMACs. Never readable by the
-- client: written and checked by the `recovery-codes` edge function alone.
create table if not exists public.mfa_recovery_codes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  code_hash  text not null,
  created_at timestamptz not null default now(),
  used_at    timestamptz
);
create index if not exists mfa_recovery_codes_user on public.mfa_recovery_codes (user_id);

alter table public.mfa_recovery_codes enable row level security;
-- No policies: authenticated users can do nothing with it.
grant select, insert, update, delete on public.mfa_recovery_codes to service_role;
