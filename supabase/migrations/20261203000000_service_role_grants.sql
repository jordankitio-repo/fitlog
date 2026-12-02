-- The server's service_role key could not read or write ten tables on prod
-- ("permission denied", 42501), while the baseline dump the local stack is
-- built from grants it on all of them. So every local test passed and prod
-- would have failed the first time a real account existed:
--
--   delete-account   deletes from check_ins, coach_notes, nutrition_log,
--                    reports, targets, invitations, and ABORTS on the first
--                    refusal: account erasure was broken for everyone.
--   weekly-digest    reads nutrition_log, targets, check_ins.
--   auto-nudge       reads nutrition_log, coach_automations.
--
-- Found 2026-12-01 by probing every prod table with the service key. Granting
-- is idempotent, so local (which already has these) is unchanged.
--
-- service_role is server-only and bypasses RLS already; this is Supabase's
-- standard grant, not a widening of who can see data.

grant select, insert, update, delete on
  public.check_ins,
  public.coach_automations,
  public.coach_group_members,
  public.coach_groups,
  public.coach_notes,
  public.messages,
  public.nutrition_log,
  public.reports,
  public.targets
to service_role;

-- Invitations stay narrow (see 20260825000000: everything else goes through
-- security definer functions). delete-account only needs to remove a
-- deleted coach's invitations; DELETE with a WHERE needs SELECT too.
grant select, delete on public.invitations to service_role;
