# First-run guidance: spec

Status: awaiting go-live (D15 signed off 2026-12-04, 22/22 PASS). Owner: PM. Branch: `feat/first-run-guidance`. Go-live: founder's call only.

Revision 2 (2026-12-03). A senior product designer joined the team. This revision takes the look and flow out of the spec and leaves it to `ux.md`. It also folds in the architect's corrections from `design.md`. The spec now says what has to be true and why. How it looks, where it sits, which button variant, and the state-by-width matrix belong to the designer. The words belong to marketing (`copy.md`). Feasibility belongs to the architect (`design.md`).

Revision 3 (2026-12-04). Founder decision: Hide stays per-browser (no migration), but a hidden card gets a way back from the empty Clients page. Adds requirement D15 and AC 19 to 22. Nothing else changes.

## Problem

A coach who finds Gardnr alone (landing page, a DM link, a referral later) signs up and lands on an empty roster. What they see today (`src/pages/CoachDashboard.jsx`):

- An empty state, "Add your first client" / "Invite by email below. Their logging appears here once they join." It has no action of its own, and nothing says what the coach gets once a client is in.
- The invite card at the bottom of the page. After a send, a toast confirms and the link appears, but nothing names the next milestone. The empty state just flips to "Waiting for your clients to join".
- Nothing connects the coach's own setup to what the client sees. The client's first screen (`src/pages/Onboarding.jsx`, `welcome`) shows the coach's photo and first name. A coach with no photo shows up as initials and doesn't know that screen exists.

The client side is in better shape. Onboarding asks one question per screen, names the coach and can be skipped. It ends on Today (`src/pages/Log.jsx`), where an empty diary says "Nothing logged yet today / Search a food or scan a barcode." and offers no action itself. The action is "+ Add food" in the toolbar below it, and a first-time client has to find it.

Gardnr proves itself to a coach when a client's first logged day shows up graded on the roster. Today nothing points either person at that moment.

## Who it is for

1. **The self-serve coach.** On web, in the first session after signup, with zero clients. Coaches on the iOS app see `CoachOnWeb` and are out of scope.
2. **That coach's first client.** In their first session after accepting the invite and finishing (or skipping) onboarding, on phone first.

## Success

- Coach: first invitation sent within 60 minutes of signup ("same session").
- Client: first own food entry logged within 60 minutes of joining.

There is no in-app analytics (Vercel `track` is landing-only by design), so we measure from the database by hand. The engineer adds a read-only `activation.sql` to this folder, built as sketched in `design.md`. Signup is `profiles.created_at` and first invite is `min(invitations.created_at)`. Joining is `coach_clients.created_at`, because invitations carry `redeemed_at`, not `accepted_at`. First meal is `min(nutrition_log.created_at)` where `import_id is null`. The 60-minute window is one constant at the top of the file. No new tracking.

Baseline: prod has no real accounts yet, so there is no "before" number. The first ten outreach coaches are the first cohort, and the founder reads the file after them.

## What has to be true (product requirements)

These are outcomes. The designer decides the form in `ux.md`. A checklist card is the working assumption that `design.md` and `copy.md` were written against, and the designer may keep it or replace it if they say why in `team-log.md`.

### A. A new coach always knows the next step to their first graded client day

1. A coach with an empty roster sees guidance instead of a blank list. It names three milestones in this order: **add your photo**, **invite your first client**, **see their first log**.
2. Each milestone shows whether it is done, based on real account state. Nothing is ticked by hand.
   - Photo: done when `profiles.avatar_url` is set.
   - Invite: done once the coach has any pending or accepted invitation, or any active client. Invites sent through "Invite a list" count. A cancelled invite deletes its row, so cancelling the only one reopens the step. That is correct.
   - First log: done once any client has a log of their own. Imported history does not count, and `client_last_log_dates` already excludes it.
3. Milestones can be done in any order, and done ones stay visible as done.
4. There is one obvious next action at a time. While the invite is open, it is the primary action. "Invite" uses the existing invite field (`inviteInputRef` / `focusInvite`), and there is never a second invite form. "Add photo" goes to where the photo is set (`/profile/account`). "See their first log" is a wait, not a task, so it gets no action. It tells the coach where things stand: nothing sent yet, waiting for a named invitee to join, or a named client has joined and their first log will show on the roster.
5. The guidance stays while any milestone is open, including after clients exist. Once all three are done it never shows again. That is derived state, so no "completed" flag is stored anywhere.
6. The coach can dismiss it, and it stays dismissed across reloads. Per-browser is enough, as `design.md` does it. Cross-device is fine if it needs no migration (architect's call). If browser storage is unavailable, the guidance shows and nothing errors.
7. A dismissed guide with an empty roster falls back to the existing empty state, so the page is never blank.
8. At 1512x982, with an empty roster, the invite email field can still be reached without scrolling. The designer sets the size budget that guarantees this.
9. The guidance does not flash a wrong state while data loads. For example, it never shows the invite as not done for a coach who already has invites.

### B. After the first invite, the coach knows what happens next

10. After a single invite is sent from the field, the confirmation says the invitee gets an email with a link and shows up in the client list once they join. If the email failed, the confirmation does not claim an email went out. The existing error toast, copyable link and Copy action keep working. The line shows after every single invite, not only the first, because it is true every time (accepting `design.md`'s call).

### C. A new client's first action is one tap away

11. A client who has never logged food of their own sees one clear action on Today's empty diary to log their first meal. It opens the same add-food form as "+ Add food", with the same result.
12. "Never logged" ignores coach-imported history. A migrated client with only imported days still gets the first-meal action, since they are the client this most needs to reach. It is derived from the `nutrition_log` read `Log.jsx` already makes (see `design.md`), with no new query.
13. A coached client also learns their coach sees what they log, with the coach's first name. Solo users do not see this.
14. After the first entry, or on any later empty day, the diary goes back to today's behaviour. The first-meal action never flashes in before the "ever logged" state is known, and it never shows if that read fails.

### D. A hidden guide can be brought back

Founder decision 2026-12-04, after the founder hit it in testing: once hidden, the card never came back and setup was gone from the account with no way to undo it.

15. While the guide is hidden and the coach has zero clients, the existing empty state on Clients carries one small link, "Show setup steps" (final words are marketing's, in `copy.md`). Using it un-hides the guide in place, with no reload, and moves focus to the guide's heading so keyboard and screen-reader users land on what just appeared. Hide stays per-browser (`gardnr:setup-hidden:<uid>` in localStorage), with no migration and no database write. If browser storage throws, the link still works for the visit and nothing errors. With one or more clients there is no way back in v1. That is deliberate: by then the invite step is done and the roster is the coach's working surface. Revisit only if a coach asks.

## Out of scope (cut, and why)

- **Welcome video** (CalCoach's 5-minute one). It costs production time, goes stale with every UI change, and coaches skip it.
- **Product tours** (CalCoach's 5-step dashboard tour and 3-step per-section tours). Overlays on a dense roster fight the layout and get dismissed unread. The checklist gets to the same milestone with real actions instead of pointing at things. If the designer finds one moment where a single inline hint does better than a tour, raise it in `team-log.md` rather than building a tour.
- **"Preview as your client" / a demo client on the roster.** This is the strongest idea we cut. It needs seeded fake data in a real coach's account (or a second account), and a coach email can't be invited as a client by design. Revisit after this ships if the invite step stalls.
- **Emailing the coach when a client joins or first logs.** That means a new notification type, copy, an edge function and an unsubscribe surface. The guidance covers the first session, and the weekly digest covers the rest.
- **The role default in `RolePicker.jsx`.** The landing CTA already passes `role=coach`. `RolePicker` mostly shows on the OAuth path, which is on hold.
- **Client onboarding changes.** It already does the job.
- **A targets/day-types milestone.** Not needed to get to "first client invited". Invite-with-plan covers coaches who want it, and a fourth milestone dilutes the other three.
- **Help links.** They come with feature 4 (help pages).
- Anything about price, trial or card. Billing is off.
- iOS-native coach surfaces. Coaches are web-only.
- **Un-hide with clients on the roster, a Settings toggle, or a cross-device hide flag** (rev 3). The founder chose the smallest way back: one link on the empty page. A Settings toggle adds a surface for a v1 card, and cross-device needs a migration.

## Acceptance criteria

Each one is yes/no. Evidence is file:line, a test name, or a screenshot path in `signoff.md`. The detailed look and states are checked separately against `ux.md` in the designer's `design-review.md`. A FAIL there blocks sign-off too (AC 15).

1. A coach with no clients and no invitations sees guidance naming the three milestones in order, instead of the bare "Add your first client" empty state.
2. The photo milestone is done exactly when `profiles.avatar_url` is non-null, and its action lands on the screen where the photo is set.
3. The invite action puts the cursor in the existing invite email field. The page has exactly one invite-by-email form.
4. The invite milestone is done once the coach has at least one pending or accepted invitation or at least one active client, including invites sent through "Invite a list". It is never shown as not done, even briefly, for a coach who has one (no load flash).
5. The first-log milestone shows the right status in each of its three waiting situations: nothing sent, invited but nobody joined (naming the invitee), and joined but no log (naming the client). It is done once any client has a non-imported log.
6. At no time does the guidance offer more than one primary action.
7. When all three milestones are done, the guidance does not render, and nothing is written to the database or to storage to record that.
8. Dismissing hides the guidance for that coach across reloads in the same browser. With storage throwing (private mode), the guidance renders and the page does not error.
9. Dismissed, with zero clients, the existing empty state renders.
10. After a single invite, the next-step line shows, correct for both email-sent and email-failed. The existing toasts, link and Copy still work.
11. A client with no non-imported `nutrition_log` rows sees the first-meal action on Today's empty diary. Using it opens the add-food form exactly as "+ Add food" does.
12. A client whose only rows are imported also sees it. A client with any own row does not, on any day.
13. A coached client sees their coach's first name in the "sees what you log" line, with a fallback if the name is missing. A solo user sees no such line.
14. The first-meal action never appears before the ever-logged state has loaded, and does not appear if that read errors.
15. The designer's `design-review.md` shows PASS for every state in the `ux.md` matrix. That covers the design-system rules: tokens only, status as coloured text and never a pill or dot, light and dark. Screenshot paths are listed in `signoff.md`.
16. The existing tests pass. Unit tests cover the pure derivation logic: account state in, milestone states out, for each situation in AC 1, 2, 4, 5 and 7, plus the ever-logged rule in AC 12 and 14. A production build succeeds.
17. No migration, no RLS or grant change, no edge function change, no new tracking call. The diff touches only front-end files, tests and this folder.
18. Every user-facing string matches `copy.md`, and no string was written inline outside it.
19. The "Show setup steps" link renders only when both are true: the guide is hidden, and the coach has zero clients. It does not render while the guide is showing, while client data is still loading, or for a coach with one or more clients (hidden or not). With zero clients and the guide hidden, the existing empty state still renders around it (AC 9 holds). Evidence: a unit or component test per case, plus a screenshot of the hidden, zero-client state.
20. Using the link clears the hide flag (`gardnr:setup-hidden:<uid>` is no longer `'1'` in localStorage) and the guide renders in place without a reload, in the same state it would show if it had never been hidden. After a reload the guide is still showing. Hiding again works as before (AC 8).
21. After the link is used, keyboard focus is on the guide's heading (the element carrying `id="setup-title"`, or its heading container, made focusable with `tabIndex={-1}`). Evidence: a test asserting `document.activeElement`, and a check that no visible focus ring is drawn on mouse use if the design system rules it out (designer's call in `ux.md`).
22. With localStorage throwing on both read and write (private mode), hiding then using the link shows the guide again for that visit, and no error is thrown or logged to the console. Evidence: a unit test that stubs a throwing `localStorage`, in the style of the existing `firstRun.test.js` case.
