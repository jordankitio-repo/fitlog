-- Referral tracking: founder-only, read-only (AC 18). Run in the Supabase SQL
-- editor. Per referring coach: each referred coach, their signup date, and
-- whether they have at least one active client. Changes nothing.
select ref.full_name        as referrer,
       ref.email            as referrer_email,
       new.full_name        as referred,
       new.email            as referred_email,
       r.created_at::date   as referred_signup,
       exists (
         select 1 from public.coach_clients cc
         where cc.coach_id = new.id and cc.status = 'active'
       )                    as has_active_client
from public.referrals r
join public.profiles ref on ref.id = r.referrer_id
join public.profiles new on new.id = r.referred_id
order by ref.full_name, r.created_at;
