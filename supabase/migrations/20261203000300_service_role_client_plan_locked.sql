-- Fourth prod-grant gap. profiles_guard_coach_goal (a BEFORE UPDATE trigger on
-- profiles, running as the caller) references client_plan_locked(), which prod
-- lets only `authenticated` execute. So EVERY service-role update to profiles
-- failed with "permission denied for function client_plan_locked":
-- offboard-client, offboard-self and milestone-reached all patch profiles.
-- The function only reads; the trigger already lets service writes through.
grant execute on function public.client_plan_locked(uuid) to service_role;
