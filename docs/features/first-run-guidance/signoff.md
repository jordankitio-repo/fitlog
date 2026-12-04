# First-run guidance: sign-off

Owner: PM. Round 5 (D15, the way back from Hide). Date: 2026-12-04. Branch: `feat/first-run-guidance` at `7322b42`. Earlier rounds are summarised at the end.

## Verdict: PASS. 22 of 22 acceptance criteria pass. Ready for the founder's go-live.

Round 5 checks spec rev 3 (founder decision 2026-12-04): Hide stays per-browser in `localStorage`, with no migration, and the empty Clients page gets a **Show setup steps** control that brings the card back. That adds requirement D15 and AC 19 to 22. All four pass. AC 1 to 18 still pass: the D15 diff is additive and touches only the hidden, zero-client path. Nothing is sent back.

What the founder should know (by design, not a FAIL): the way back exists only while the coach has zero clients. Once a client has joined, a hidden card stays hidden in that browser. Another browser or device still shows the card until it is hidden there. This is the v1 scope in spec D15. With a client on the roster the card has mostly done its job, and a way back there would need a home on the roster screen that nobody has designed. If coaches ask for it, it is a small follow-up.

## What I checked myself this round

- `git diff 4435258..HEAD --name-only`: outside this folder, the only changes are `src/components/SetupCard.jsx`, `src/components/SetupCard.test.jsx` (new), `src/pages/CoachDashboard.jsx`, `src/utils/firstRun.js`, `src/utils/firstRun.test.js` and `docs/features/BACKLOG.md`. No `supabase/` path.
- Read the D15 code diff (`git show 78e3ca5 -- src`) line by line:
  - `firstRun.js:113` `unhideSetup` removes `gardnr:setup-hidden:<uid>` inside a try/catch. `firstRun.js:120` `canShowSetupAgain` requires hidden, not loading, `clientCount === 0`, `invitesLoaded` and `invitedCount != null`. The last two are the card's own render gate, so the control never shows when pressing it would render nothing. That is stricter than AC 19 asks, and correct.
  - `CoachDashboard.jsx:399-405`: the gate, then `unhide()` clears the key, sets React `setupHidden` to false (so the card returns this visit even when storage throws) and focuses `#setup-title` in a `requestAnimationFrame`.
  - `CoachDashboard.jsx:682`: the control sits in the existing `EmptyState`'s `action` slot for both variants (C9 "Add your first client", C10 "Waiting for your clients to join"). Their words are unchanged.
  - `SetupCard.jsx:31`: `#setup-title` gets `tabIndex={-1}` and `outline: none`.
- Re-ran `npx vitest run` at `7322b42`: 52 files, 567/567 tests passed (557 before, plus 10 new).
- Re-scanned the added lines of `git diff 27673a7..HEAD -- src` for price, trial, credit, `$` plus a digit, billing and subscribe: no hits.
- Read `design-review.md` round 6 in full. Verdict "approved", every D15 cell PASS at 375, 768, 1280 and 1512 in both themes, with measurements.
- Opened two screenshots and compared them with the review:
  - `screenshots/c9-hidden-empty-state-375-light.png`: "Add your first client" and its body line unchanged, then **Show setup steps** as a quiet bordered button (no green, no shadow), centred. The invite card and "Client email" sit on the first phone screen.
  - `screenshots/c15-shown-again-c10-375-dark.png`: the card back in place with its real state, "1 of 3 done", "Done" on the invite row as plain coloured text (no pill), "Waiting for Inv 1 and 1 more to join." No focus ring on the heading.
- `ls screenshots/ | wc -l`: 78 files (48 from round 4, with the two 375 C9 shots replaced in place, plus 30 new).
- `copy.md` says "Text link"; the code uses a `ghost sm` button. Not a conflict: `ux.md` decision 4 (2026-12-04) sets the variant, because the design system rules out a chrome-less control and the action happens in place. `copy.md` owns the words, and the words match. I accept the designer's call.

## Criteria

AC 1 to 18 line numbers are at `43470fc` unless stated; D15 added lines in `CoachDashboard.jsx` after line 397, so references to that file past line 397 have shifted by about 8 lines at `7322b42` (for example the `showSetup ?` branch is now `:665`). The behaviour they point to is unchanged. AC 19 to 22 line numbers are at `7322b42`.

## Criteria

Line numbers are at `43470fc` unless stated. `165efd1` changes one line in place (`SetupCard.jsx:50`) and adds none, so every reference holds at `4435258`.

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Empty roster shows the three milestones in order instead of the bare empty state | PASS | `CoachDashboard.jsx:657` (`showSetup ? renderSetupCard() : <EmptyState…>`). The order is fixed in `firstRun.js:92-96`. The test "nothing done: invite is the primary…" asserts `['photo','invite','log']`. Seen in `screenshots/c1-nothing-done-375-light.png`. |
| 2 | Photo is done exactly when `avatar_url` is set, and its action lands where the photo is set | PASS | `firstRun.js:61`. `CoachDashboard.jsx:401` goes to `/profile/account` (route at `App.jsx:289`). Test: "photo done exactly when avatar_url is set". Manual check "Avatar upload marks step 1 on return" PASS in `design-review.md` round 4. |
| 3 | Invite puts the cursor in the existing field, and the page has one invite form | PASS | `CoachDashboard.jsx:402` passes the existing `focusInvite` (`:382-385`). One `type="email"` field (`:1041`). `SetupCard` renders no input. |
| 4 | Invite done on any pending or accepted invite or active client, "Invite a list" included, no load flash | PASS | `firstRun.js:64`, `CoachDashboard.jsx:277-283,390,1200`. Tests: "invited before, nothing pending…", "a pending invite counts even before the head count lands". Manual checks "Invite a list completes step 2" and "Cancelling the only invite reopens step 2" PASS. |
| 5 | First-log row is right for nothing sent, invited (named) and joined (named), and done on a non-imported log | PASS | `firstRun.js:68-90`. Tests C1, C3, C4, C6, C7. Screenshots `c3-one-invite-*`, `c4-many-invites-*` (newest by `created_at`, "and 5 more"), `c6-one-client-joined-*`, `c7-many-clients-one-logged-*`. |
| 6 | Never more than one primary action | PASS | `SetupCard.jsx:12-15`. In every C shot, at most one green control (Invite in C1 only). |
| 7 | All done means nothing renders and nothing is written | PASS | `CoachDashboard.jsx:391`. Test: "all three done: allDone…". `screenshots/c8-all-done-no-card-1512-{light,dark}.png`. |
| 8 | Hide persists per browser, and storage that throws still renders without an error | PASS | `CoachDashboard.jsx:173,392-397`, `firstRun.js:103-109`. Tests: "round-trips per user", "storage throwing reads false…". Manual checks: Hide survives a reload, focus lands on the list column, and in WebKit with throwing storage the card renders with 0 page errors. |
| 9 | Hidden with zero clients shows the existing empty state | PASS | `CoachDashboard.jsx:665-686` at `7322b42`. Re-shot in round 6 with the D15 control: `screenshots/c9-hidden-empty-state-{375,768,1280,1512}-{light,dark}.png` and `screenshots/c10-hidden-waiting-*`. Words unchanged; EmptyState 222px against a 240px budget. |
| 10 | Next-step line after a single invite, right for sent and failed, with toasts, link and Copy intact | PASS | `CoachDashboard.jsx:491,506,511,1163`. `screenshots/i1-email-sent-{375,1512}-{light,dark}.png` (send stubbed, no Resend key locally) and `screenshots/i2-email-failed-long-email-{375,1512}-{light,dark}.png` (real failure path). |
| 11 | A never-logged client sees the first-meal action, and it opens the same form as "+ Add food" | PASS | `Log.jsx:2106-2117`. Both call `openAddFood` (`:503`, `:2441`). Manual check "The button and the toolbar open the same form" PASS. `screenshots/l1-first-meal-coached-*`. |
| 12 | An imported-only client sees it, and any own row hides it on every day | PASS | `Log.jsx:529,533`. Test: "hasOwnLog ignores imported rows". Manual checks: imported-only client sees it, and a client with one own row plus 328 newer imported rows does not. `screenshots/l5-logged-before-empty-day-*`. |
| 13 | A coached client sees the coach's first name, with a fallback, and a solo user sees no line | PASS | `Log.jsx:450-453,458,473-484,2109`. Test: "renders the copy.md strings verbatim". `screenshots/l1-first-meal-coached-*` ("Maya sees what you log.") and `screenshots/l3-first-meal-solo-*` (no line). |
| 14 | No action before ever-logged is known, and none on a read error | PASS | `firstRun.js:117-119`, `Log.jsx:532-533`. Test: "isFirstMeal is true only when everLogged is known false". |
| 15 | `design-review.md` shows PASS for every `ux.md` matrix state, with screenshots listed here | **PASS** | `design-review.md` round 5 (`4435258`), verdict "approved". Every **S** cell PASS in light and dark. Measurements: C1 card 278.5px at 768, 1280 and 1512 (limits 300, 280, 280); 337px at 375 after the F2 fix in `165efd1` (limit 344; it was 356.5px in round 4). Fold: "Client email" bottom at 537.7px at both 1512x982 (limit 700) and 1280x800 (fully visible). 375: scrollWidth 375 in every phone shot, including C4 (42-char email) and I2 (46-char email). All 9 `design.md` manual checks PASS. Light-theme "Done" contrast is the known system exception. Screenshot list below. |
| 16 | Existing tests pass, unit tests cover the derivation and ever-logged rules, and the build succeeds | PASS | Re-run by PM at `7322b42`: 52 files, 567/567. Build after D15: OK, 74 precache entries (`build-notes.md` round 5). Earlier: at `4435258`, 51 files, 557/557. 18 tests in `src/utils/firstRun.test.js` cover AC 1, 2, 4, 5, 7, 12 and 14. Build after the F2 fix: OK, 74 precache entries, per `build-notes.md` round 4 (`165efd1`, exact output in `4ab2795`). |
| 17 | No migration, RLS, grant, edge function or tracking change | PASS | `git diff main...HEAD --stat` at `7322b42`: no `supabase/` path, no `track(` in added lines. D15 adds no migration: Hide stays in `localStorage` per the founder. The diff touches only `src/` (`SetupCard.jsx`, `CoachDashboard.jsx`, `Log.jsx`, `firstRun.js`, `firstRun.test.js`), this folder and `docs/features/BACKLOG.md`. The round 3 note about `.claude/agents/*.md` is moot: those files are local-only (excluded in `.git/info/exclude`) and are no longer part of the branch. |
| 18 | Every string matches `copy.md`, and nothing new is written inline | PASS | D15 adds one string, `setup.show` = "Show setup steps" (`firstRun.js:16`), word for word from `copy.md:23`, rendered via `copy('setup.show')` at `CoachDashboard.jsx:683`, and asserted in the test "the copy key is the one in copy.md". Earlier: scripted comparison at `43470fc`, 27/27 exact. `165efd1` changes a grid column only, and `copy.md` is unchanged since, so it holds at `4435258`. |
| 19 | "Show setup steps" renders only when hidden and zero clients; never while showing, loading, or with 1+ clients; the empty state still renders around it | PASS | Gate `firstRun.js:120`, used at `CoachDashboard.jsx:399,682`. Tests in `firstRun.test.js` "canShowSetupAgain": "shows when hidden, zero clients…", "never while the card is showing", "never while loading or before the invite reads land", "never when the invite/count read failed", "never with one or more clients, hidden or not". Screenshots `c9-hidden-empty-state-*` and `c10-hidden-waiting-*` (16 files). Loading, failed read and 1+ clients were not reproduced live; the gate and its tests cover them, which is the evidence AC 19 asks for. |
| 20 | Using it clears the flag, the card returns in place in its true state with no reload, survives a reload, and Hide works again | PASS | `firstRun.js:113`, `CoachDashboard.jsx:400-405`. Test: "unhideSetup clears only that user, and hiding again works". Live (round 6): flag cleared (0 keys); C9 coach "0 of 3 done", C10 coach "1 of 3 done" with "Done" on invite; card still showing after reload (C15R); Hide again writes the flag and survives a reload (C15H). Screenshots `c15-shown-again-c9-*`, `c15-shown-again-c10-*` (16 files). |
| 21 | Focus lands on the guide heading (`#setup-title`, `tabIndex={-1}`), with no ring if the design system rules one out | PASS | `SetupCard.jsx:31`, focus call `CoachDashboard.jsx:404`. Test `SetupCard.test.jsx` "#setup-title takes programmatic focus with no outline" asserts `document.activeElement`. The unit test focuses the element directly; the end-to-end flow (press, then focus) was checked live in round 6: `activeElement` is `setup-title` after Enter at every width and theme and after a mouse click at 1512, computed outline none, next Tab reaches Hide. `ux.md` §5 rules out the ring on the heading. |
| 22 | With storage throwing on read and write, hide then show brings the card back for the visit, with no error thrown or logged | PASS | `firstRun.js:113` (try/catch), React state as the source of truth (`CoachDashboard.jsx:402`). Test: "storage throwing: hide then un-hide never throws or logs" (stubs throwing get/set/remove, spies on `console.error` and `console.warn`), plus "unhideSetup survives localStorage being absent". Live C16 in round 6: card back, focus on `setup-title`, 0 console errors. |

## Copy and claims

- `copy.md` is the source of every new string, and the code matches it exactly (AC 18).
- No price, trial or card claim in the app strings, `copy.md` or `launch.md`. Billing stays off.

## Go-live checklist (founder only; nothing here has been run)

1. Merge `feat/first-run-guidance` into `main` and push. Vercel auto-deploys. Do not run `vercel deploy`.
2. No `supabase db push` and no `supabase functions deploy`: there is nothing to apply.
3. After the deploy, open gardnr.fit as a new coach account with no clients (or the equivalent check you prefer) and confirm the "Get set up" card shows above the invite form. Press Hide, then Show setup steps, and confirm the card comes back.
4. Optional, next store build: rebuild iOS. The client "Log your first meal" button ships in the web bundle.
5. Add to your end-of-work real-iPhone pass: the C1 card at phone width (2-line rows, invite field on the first screen) and the first-meal button on Today. Both are already verified in emulation (AC 15).
6. After the first real signups, run `activation.sql` (in this folder) in the Supabase SQL editor.
7. When it is live, tell me and I move row 1 in `BACKLOG.md` to `live`.

Not on this list any more: the `.claude/agents/*.md` commit-or-discard step from round 3. Those files are local-only and not on the branch.

Follow-ups outside this feature (not blockers): the light-theme success token fix (#16a34a to #15803d, about 3.2:1 today), and O1 (the empty lens bar's 12px margin with one client) on the CoachDashboard layout backlog.

## Screenshots

All under `docs/features/first-run-guidance/screenshots/`. Each name below exists as `-light.png` and `-dark.png` (78 files).

| State | Files |
|---|---|
| C1 nothing done | `c1-nothing-done-375`, `c1-nothing-done-768`, `c1-nothing-done-1280`, `c1-nothing-done-1512` |
| C3 one invite | `c3-one-invite-375`, `c3-one-invite-1512` |
| C4 many invites, long email | `c4-many-invites-375`, `c4-many-invites-1512` |
| C6 one client joined | `c6-one-client-joined-375`, `c6-one-client-joined-1512` |
| C7 many clients, one logged | `c7-many-clients-one-logged-375`, `c7-many-clients-one-logged-1512` |
| C8 all done, no card | `c8-all-done-no-card-1512` |
| C9 hidden, empty state, with Show setup steps | `c9-hidden-empty-state-375`, `-768`, `-1280`, `-1512` |
| C10 hidden, waiting, with Show setup steps | `c10-hidden-waiting-375`, `-768`, `-1280`, `-1512` |
| C15 shown again (from C9 and from C10) | `c15-shown-again-c9-{375,768,1280,1512}`, `c15-shown-again-c10-{375,768,1280,1512}` |
| I1 email sent | `i1-email-sent-375`, `i1-email-sent-1512` |
| I2 email failed, long email | `i2-email-failed-long-email-375`, `i2-email-failed-long-email-1512` |
| L1 first meal, coached | `l1-first-meal-coached-375`, `l1-first-meal-coached-1512` |
| L3 first meal, solo | `l3-first-meal-solo-375`, `l3-first-meal-solo-1512` |
| L5 logged before, empty day | `l5-logged-before-empty-day-375`, `l5-logged-before-empty-day-1512` |

## Round 4 summary (2026-12-03, at `4435258`)

PASS, 18/18, after the founder-approved local run (AC 15). The run found F2 (C1 card 356.5px at 375 against 344), a `ux.md` budget error fixed in one line in `165efd1` and re-measured at 337px. 557/557 tests passed. The founder then asked for a way back from Hide, which reopened the feature as D15.

## Round 3 summary (2026-12-03, at `0e555d4`)

FAIL on AC 15 only, blocked on a founder decision (one local run, or a written waiver). No code had changed since round 2. 557/557 tests passed. The founder chose the local run.

## Round 2 summary (2026-12-03, at `43470fc`)

FAIL on AC 15 only. The designer's F1 (setup card margin in the zero-client layout) was fixed in `43470fc` and I verified it in code (`SetupCard.jsx:19,26`, `CoachDashboard.jsx:657,678`). 557/557 tests and the build passed. Copy matched 27/27.

## Round 1 summary (2026-12-03, at `8718066`)

FAIL on AC 15 only: `design-review.md` didn't exist and there were no screenshots. All other criteria passed. I accepted three engineer deviations: `inviteSentTo` is set after `notify-invite` resolves, the list column has `outline: 'none'`, and `activation.sql` repeats its `params` CTE. The architect is to update `design.md` §B and §Measurement to match. The designer's code-level review then found F1, fixed in `43470fc`.
