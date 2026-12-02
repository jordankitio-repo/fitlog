-- Third prod-grant gap (see 20261203000000). The service role could not
-- INSERT into profiles or coach_clients on prod, so server-side tooling (the
-- demo seed, any admin script) silently failed to create coaching links.
-- The app itself is unaffected: users write their own profile, and links are
-- made by security definer functions (accept_invitation). Supabase's default.
grant insert on public.profiles, public.coach_clients to service_role;
