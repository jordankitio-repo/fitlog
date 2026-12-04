-- First-run guidance: activation, measured by hand.
--
-- Read-only. Run in the Supabase SQL editor (prod), one statement at a time.
-- Do not export the results: they are health-adjacent timestamps per user.
--
-- Success (spec.md):
--   Coach:  first invitation within the window of signup.
--   Client: first own food entry within the window of joining.
--
-- Schema facts this relies on:
--   - Signup is profiles.created_at.
--   - First invite is min(invitations.created_at). A CANCELLED invitation is
--     deleted, so a coach who invited and then cancelled reads as "no invite".
--   - Joining is coach_clients.created_at (invitations carry redeemed_at, not
--     accepted_at).
--   - First meal is min(nutrition_log.created_at) where import_id is null:
--     coach-imported history does not count.
--
-- The window is one constant: change '60 minutes' in BOTH params CTEs below.

-- 1. Coaches: signup -> first invite
with params as (select interval '60 minutes' as win)
select p.id,
       p.created_at                       as signed_up,
       min(i.created_at)                  as first_invite,
       min(i.created_at) - p.created_at   as gap,
       coalesce(min(i.created_at) <= p.created_at + (select win from params), false) as same_session
from public.profiles p
left join public.invitations i on i.coach_id = p.id
where p.role = 'coach'
group by p.id, p.created_at
order by p.created_at desc;

-- 2. Clients: join -> first own food entry
with params as (select interval '60 minutes' as win)
select cc.client_id,
       cc.created_at                       as joined,
       min(n.created_at)                   as first_meal,
       min(n.created_at) - cc.created_at   as gap,
       coalesce(min(n.created_at) <= cc.created_at + (select win from params), false) as same_session
from public.coach_clients cc
left join public.nutrition_log n on n.user_id = cc.client_id and n.import_id is null
group by cc.client_id, cc.created_at
order by cc.created_at desc;

-- 3. Rates, same definitions (optional summary)
with params as (select interval '60 minutes' as win),
coaches as (
  select p.id, p.created_at, min(i.created_at) as first_invite
  from public.profiles p
  left join public.invitations i on i.coach_id = p.id
  where p.role = 'coach'
  group by p.id, p.created_at
),
clients as (
  select cc.client_id, cc.created_at, min(n.created_at) as first_meal
  from public.coach_clients cc
  left join public.nutrition_log n on n.user_id = cc.client_id and n.import_id is null
  group by cc.client_id, cc.created_at
)
select 'coach: invite in window' as metric,
       count(*) filter (where first_invite <= created_at + (select win from params)) as hit,
       count(*) as total
from coaches
union all
select 'client: first meal in window',
       count(*) filter (where first_meal <= created_at + (select win from params)),
       count(*)
from clients;
