-- Signed-in users got "permission denied" on prod for both tables, so email
-- settings (Profile > Notifications) could not load or save, and dismissed
-- bell items came back. Both migrations wrote own-row RLS policies for
-- `authenticated` but granted only service_role, relying on platform default
-- privileges that prod does not apply. These grants match those policies
-- exactly; RLS still limits every row to its owner.
grant select, insert, delete on public.notification_dismissals to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
