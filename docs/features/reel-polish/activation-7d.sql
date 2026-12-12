-- Reel polish: success measure, measured by hand.
--
-- Read-only. Run in the Supabase SQL editor (prod), one statement at a time.
-- Do not export the results: they are health-adjacent dates per user.
--
-- Primary (spec.md): share of new coached clients who log their own food on
-- 4 or more of the first 7 days after joining.
-- Guard: the 60-minute first-meal query, statement 2 of
-- docs/features/first-run-guidance/activation.sql, must not fall.
--
-- Schema facts this relies on:
--   - Joining is coach_clients.created_at.
--   - Own food is nutrition_log with import_id is null (coach-imported history
--     does not count).
--   - Days are calendar logged_date values; day 1 is the join date.

-- 1. Per client: distinct own-food days in the first 7 days
select cc.client_id,
       cc.created_at::date                       as joined,
       count(distinct n.logged_date)             as food_days_first_7,
       count(distinct n.logged_date) >= 4        as hit
from public.coach_clients cc
left join public.nutrition_log n
  on n.user_id = cc.client_id
 and n.import_id is null
 and n.logged_date >= cc.created_at::date
 and n.logged_date <  cc.created_at::date + 7
where cc.created_at <= now() - interval '7 days'   -- only clients with a full first week
group by cc.client_id, cc.created_at
order by cc.created_at desc;

-- 2. The share
select count(*) filter (where hit) as clients_4_of_7,
       count(*)                    as clients,
       round(100.0 * count(*) filter (where hit) / nullif(count(*), 0), 1) as pct
from (
  select cc.client_id,
         count(distinct n.logged_date) >= 4 as hit
  from public.coach_clients cc
  left join public.nutrition_log n
    on n.user_id = cc.client_id
   and n.import_id is null
   and n.logged_date >= cc.created_at::date
   and n.logged_date <  cc.created_at::date + 7
  where cc.created_at <= now() - interval '7 days'
  group by cc.client_id
) t;
