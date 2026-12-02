-- Follow-up to 20261203000000. On prod the service role could read and
-- update coach_clients but not DELETE from it, and delete-account removes a
-- deleted user's coaching links (both sides) before the auth user. Found by
-- running a real erasure against prod with a throwaway account, which still
-- aborted on coach_clients (403) after the first grant.
grant delete on public.coach_clients to service_role;
