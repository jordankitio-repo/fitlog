-- ai_cache erasure + expiry.
--
-- ai_cache holds Haiku replies generated from a user's food log (nutrition-coach,
-- the solo "Get AI feedback" on Today). That is derived consumer health data.
-- It already carries user_id, but with no FK to the user, so:
--   * delete-account did not list it and nothing cascaded, so a deleted user's
--     replies outlived the account (WA MHMDA / FTC HBNR erasure gap);
--   * expired rows were only ignored on read, never removed.
--
-- The feature stays. This migration:
--   1. purges rows that can no longer be attributed to a live user, and rows
--      already past expiry (it is only a cache; nothing is lost);
--   2. ties user_id to auth.users with ON DELETE CASCADE, so deleting the auth
--      user erases the cache even if a future erasure path forgets the table;
--   3. adds purge_expired_ai_cache() and schedules it daily where pg_cron exists;
--   4. re-states the grants: service_role only.

-- 1. Purge orphans (no matching auth user) and anything already expired.
delete from public.ai_cache c
where not exists (select 1 from auth.users u where u.id = c.user_id);

delete from public.ai_cache
where expires_at <= now();

-- 2. FK with cascade. The PK leads with fn, so the cascade (and delete-account's
--    delete by user_id) needs its own index to avoid a full scan.
alter table public.ai_cache drop constraint if exists ai_cache_user_id_fkey;
alter table public.ai_cache
  add constraint ai_cache_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

create index if not exists ai_cache_user_id_idx on public.ai_cache (user_id);

-- 3. Expiry sweep. aiCache.ts also purges expired rows on every write; this
--    catches the tail when nobody writes for a while.
create or replace function public.purge_expired_ai_cache()
returns integer
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_deleted integer;
begin
  delete from public.ai_cache where expires_at <= now();
  get diagnostics v_deleted = row_count;
  return v_deleted;
end $$;

-- Removes rows across every account, so only the scheduler / service_role may
-- call it (same lock-down as purge_expired_messages).
revoke execute on function public.purge_expired_ai_cache() from public, anon, authenticated;
grant execute on function public.purge_expired_ai_cache() to service_role;

-- Guarded on the extension so this still applies on a local Supabase without
-- pg_cron (there the function exists and is simply never scheduled).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'purge-expired-ai-cache') then
      perform cron.unschedule('purge-expired-ai-cache');
    end if;
    perform cron.schedule(
      'purge-expired-ai-cache',
      '45 3 * * *',
      'select public.purge_expired_ai_cache();'
    );
  end if;
end $$;

-- 4. Grants. RLS is on with no policies (service_role only); the browser never
--    touches this table. Drop the Supabase default grants to anon/authenticated
--    too, so a later stray policy or a TRUNCATE (which RLS does not stop) cannot
--    reach it. service_role keeps full DML for the edge functions.
alter table public.ai_cache enable row level security;
revoke all on public.ai_cache from anon, authenticated;
grant select, insert, update, delete on public.ai_cache to service_role;
