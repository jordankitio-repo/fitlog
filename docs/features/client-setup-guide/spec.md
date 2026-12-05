# Client setup guide: spec

Owner: PM · 2026-12-04 · rev 2 (alignment rulings, see team-log) · branch `feat/client-setup-guide` · backlog #7 · brief: `docs/strategy/kahunas-review.md` ("Final list" item 1, "Rulings", "Founder answers": Q1-Q7 yes)

Code references checked on this branch (base f2951ea).

## Problem

A coach switches to Gardnr and invites their clients. What each client gets today is one email with an "Accept invite" button (`supabase/functions/notify-invite/index.ts:118-131`) and a join page that ends at the button (`src/pages/Join.jsx:253-333`). Nothing after that tells them how to keep Gardnr on their phone or that they can bring their old numbers.

- **Every client is on the web app.** The iPhone app is not in the App Store yet. No screen explains Add to Home Screen, so most clients will log from a browser tab they lose by day three.
- **Invite links often open inside Gmail or Instagram.** Those in-app browsers can't add a page to the home screen. The client has no idea why the option is missing.
- **The home-screen app signs in separately.** On iOS a home-screen web app has its own storage, so it opens to the sign-in screen (`App.jsx:215-239`, `showLoginAsHome`). Clients join with no password (`Join.jsx:11-22`), so they sign in with an emailed 6-digit code (`Login.jsx:164`). Nobody warns them, and it looks like they've been logged out.
- **History import is hidden.** It exists (`src/components/HistoryImport.jsx`, live since 2026-11-10), but only at Profile › Data (`Profile.jsx:1411-1416`). The email, join page, onboarding and Today never mention it. The screen also doesn't explain how to get a file out of MyFitnessPal or Cronometer; it only says "Unzip the export first" (`HistoryImport.jsx:59`).
- **The coach can't see whether a client brought history.** The data is readable (`history_imports_coach_read`, `supabase/migrations/20261107000000_client_migration.sql:302-306`) but nothing in ClientView or the roster shows it.
- **Found while checking: a used invite link is a dead end.** If a client accepts inside Gmail, then follows "open in Safari" by opening the same link again, they get "This invite link is invalid or has already been used." (`inviteErrors.js:10`) on a page with no way forward (`Join.jsx:243-247`). The guide makes this path more likely, so this spec fixes it.

Product lens: a client who gets stuck in week one never logs, and a client who never logs takes the coach's switch down with them. This is coach activation, and activation is the constraint (~10 weekly-active coaches). The coach-side line helps the coach see why a new client's charts are empty and ask about it.

## Who it is for

1. **A newly invited client on an iPhone**, opening the invite from the Gmail or Instagram app. This is the main user.
2. **The same client on Android**, which needs the same steps with different buttons.
3. **The coach in a client's first weeks**, who wants to know whether that client brought history.
4. **The founder**, who runs setup by hand for founding coaches (founder answer Q5) and can paste the guide from Profile or the email.

## Success measure (no new tracking)

Read by hand after the first ten outreach coaches, from columns that already exist:
- **Share of invited clients with a history import within 7 days of joining** (`history_imports.created_at` vs `coach_clients.created_at`). Baseline today: 0 (no clients). Record it; don't promise a number.
- **Own-log days in a client's first 7 days** (`nutrition_log` dated on or after the join date) doesn't get worse than for clients who joined before this shipped.
- **Qualitative:** on each setup call the founder asks "did your clients get it onto their home screen?". We don't store install state, so we can't count it, and that's on purpose.

## Smallest version

**Definitions**
- **iOS web** = a browser on iPhone or iPad (including iPadOS that reports itself as a Mac with touch), not `isNativeApp()` (`src/utils/platform.js:12`).
- **Standalone** = what `App.jsx:215-217` already computes (`display-mode: standalone` or `navigator.standalone`). It is checked live and never stored on the server.
- **The guide** = four steps, in this order:
  - **0 Open in Safari.** Gmail, Instagram and other in-app browsers can't add to the home screen. On Android: Chrome.
  - **1 Open your link.** Accept the invite.
  - **2 Add to Home Screen.** iOS: Share › Add to Home Screen › Add. Android: Chrome menu › Add to Home screen (or Install app). You'll sign in once more there with a code we email you.
  - **3 Bring your history (optional).** Daily food totals and weigh-ins only, not meals or individual foods. Per-source steps for MyFitnessPal, Cronometer and a spreadsheet. The MyFitnessPal line is hedged ("may require Premium, check in their app") and is followed by the fallback "No export? Start fresh: 2 weeks of weigh-ins is enough." The engineer re-checks the MyFitnessPal, Cronometer and Android steps against the live apps and writes the check date in the guide's source and in build-notes.md.

**1. Invite email** (`notify-invite`). Under the button, a short numbered version of steps 0-3 for iOS and Android. Step 3 says history can be added later from Profile › Data. No platform detection, because email can't detect it. The subject, button and link stay as they are. This needs a `notify-invite` deploy, and the founder alone decides when.

**2. Join page** (`Join.jsx`). Before the accept button, a single Safari line (step 0). After it, steps 1-3 as a short list so the client knows what comes next. A client who reaches a used or invalid link gets a button to `/login` with one line saying the invite may already have been accepted. The button reads **Sign in** with no session in this browser and **Open Gardnr** with one (ruling D1). Expired, email mismatch and coach account errors keep their current text.

**3. One Today row** (client Today tab, `Log.jsx`). Shown only when all of these are true: role is client, iOS web, not standalone, not native, and not dismissed on this device. One muted line, "Add Gardnr to your Home Screen ›", which opens the guide in Profile › Data, and a dismiss control. Dismissal is a per-device browser flag (`localStorage`, wrapped in try/catch, rendering correctly without it). It is not install state and is never sent to the server. No animation.

**4. Full guide in Profile › Data** (`/profile/data`), placed right above `HistoryImport`, so step 3 sits next to the import control. Native app: hide steps 0-2 and leave HistoryImport as it is. Standalone: show steps 0-2 collapsed or marked as done for this device, based on the live check (the designer decides). Coaches don't see the guide (they don't see HistoryImport today either).

**5. Coach History line** (figures only, no sentence).
- **ClientView:** one line, "History: {N} days · {M} weigh-ins imported", leaving out a part that is zero, or "History: none". N = sum of `food_days`, M = sum of `weigh_ins` over the client's `history_imports` rows. If the read fails, show nothing (don't show "none").
- **Roster** (`CoachDashboard.jsx`): the same figures, only for clients in their first 14 days since `coach_clients.created_at` (see Q2). It reads rows `fetchTargetLookups` already fetches (`targetHistory.js:130`), widened to include the counts. No new request per row, no migration, no grant change.
- Plain text, grey. Not a status, no colour for "none", no pill, no dot.

## Out of scope (and why)

| Cut | Why |
|---|---|
| "Ask for history" button for the coach | Founder Q2 = yes. The coach can ask in their own DM, and the founder runs setup. It comes back if a coach asks for it on a setup call. |
| Storing or showing install state (coach or server) | It's device-level and unreliable. It would also add one more fact about the client that the coach doesn't need for compliance. The Today row uses a live check only. |
| Detecting Gmail or Instagram in-app browsers by user agent | User agent strings change without notice and it breaks silently. One plain Safari line costs less and always holds. (Q3) |
| Any animation or looping device graphic in the app | Rulings: none in the app. The graphic flow belongs to the landing page job (#8, other branch). |
| Landing-page copy about switching or installing | #8 owns the landing page. This branch doesn't touch `Landing.jsx`, `landingContent.js` or `landing.css`. |
| Offline logging, web push | Next on the list with their own triggers. The guide claims neither ("works offline", "get notifications" never appear). |
| Importing meals, individual foods, workouts or steps from files | `docs/client-migration-design.md` §2 rule 4: daily totals and weigh-ins only. |
| A coach-side copy of the guide, or a "send guide" button | The founder pastes it by hand until ~10 coaches (Q5). The email already carries it. |
| Onboarding step for the guide | Onboarding is one question and ends on Today. The Today row covers the same moment without lengthening onboarding. |
| Client-list formats for Everfit, TrueCoach, CalCoach | Brief: ask on setup calls. Nothing gets built until two coaches need one. |
| Naming any competitor in UI or email copy | Founder Q7. Copy says "your old app". |

## Acceptance criteria

Each is yes/no. **[S]** = needs a screenshot or device check. A reviewer marks it PENDING (not FAIL) until the screenshot exists.

**Email**
1. The invite email HTML from `notify-invite` contains steps 0-3 in order, each numbered, with both the iOS and the Android Add to Home Screen wording.
2. The email says the client will sign in once more on the home-screen app with an emailed code, and names the exact sign-in link label (`CODE_SIGNIN_LABEL`, "Email me a sign-in code instead") using `guide.step2.signInAgainLink`. The Deno copy of the label is pinned to `CODE_SIGNIN_LABEL` by the parity test.
3. Step 3 in the email is marked optional, names daily totals and weigh-ins only, and points to Profile › Data.
4. The email's subject, accept button and `joinUrl` are unchanged, and all coach and client name values are still passed through `escapeHtml`.
5. No `notify-invite` deploy was run from this branch (build-notes.md says the deploy is the founder's call).

**Join page**
6. On the join page in the accept, code and connect modes (web), the Safari line (step 0) appears before the accept button, and steps 1-3 appear after it. In the native app, the Safari line and steps 1-2 are not rendered and step 3 shows as one paragraph.
7. With a used, invalid or missing token, the page shows the current error, one helper line, and a button to `/login` labelled **Sign in** (no session in this browser) or **Open Gardnr** (session), each with its own helper line from copy.md.
8. Expired, email-mismatch, coach-account and already-coached errors show their current text, unchanged.

**Today row**
9. The Today row renders only when role = client, iOS web, not standalone, not `isNativeApp()`, not dismissed, the selected date is today and the page has loaded. A unit test (`showSetupRow`) covers each condition failing one at a time (no row) and all true (row).
10. Dismissing the row hides it on reload on that device. With `localStorage` throwing, the row still renders and dismiss hides it for the session without an error.
11. The row links to the guide in Profile › Data, and the guide is in view after the link is followed.
12. Nothing about install or dismissal is written to Supabase (grep the diff: no new insert, update or column).
13. **[S]** The row appears on iPhone Safari (light and dark) and is gone in the home-screen app and the native app.

**Profile guide**
14. `/profile/data` for a client in a browser tab (not standalone) shows steps 0-3 directly above `HistoryImport`. In the home-screen app, steps 0-2 fold into one "Home Screen app on this device · Done" row and step 3 stays numbered 4 (ux §5b).
15. In the native app, steps 0-2 aren't rendered and HistoryImport is unchanged.
16. A coach doesn't see the guide on `/profile/data`.
17. The MyFitnessPal line says it "may require Premium" and to check in their app. The start-fresh fallback ("2 weeks of weigh-ins is enough") is shown under the source steps.
18. The MyFitnessPal, Cronometer and Android steps each carry a "checked {date}" in the source (a code comment or content constant) and in build-notes.md, with the URL or app path checked and how (live app, live site, or official help page). Where a path sits behind a login the engineer can't reach, the note says "not verified in app", the source URL is recorded and the wording stays hedged ("Look for", "may require"); that passes. A path that the check shows is wrong is fixed in copy before merge.
19. **[S]** The guide at 375px and 1280px, light and dark, has no horizontal scroll.

**Coach History line**
20. ClientView shows "History: {N} days · {M} weigh-ins imported" built from the sums of `food_days` and `weigh_ins`, drops a zero part, and shows "History: none" when there are no rows. A unit test covers none, food only, weigh-ins only and both.
21. When the `history_imports` read fails, no History line renders, so "none" is never shown wrongly.
22. The roster shows the same figures only for clients whose `coach_clients.created_at` is less than 14 days ago, and the history data comes from the existing `fetchTargetLookups` request (no extra request per client).
23. The History line is plain muted text: no pill, no dot, no status colour, no interpretive sentence.
24. No migration file, grant or RLS change is added on this branch.

**Copy and rules**
25. No copy on this branch claims offline use, push notifications or "no app store", or names a competitor app other than MyFitnessPal and Cronometer as import sources.
26. No price, trial or card wording appears anywhere in the change.
27. No animation (CSS `animation`, `@keyframes` or a transition beyond the design system's existing ones) is added for the guide or the row.
28. Existing tests pass (`npm test`), and the new tests named in AC 9 and 20 exist and pass.

## Dependencies and order

- Designer (ux.md): placement on Join, Today row grammar (reuse the `today-due` row from #6, `Log.jsx:1982`), how the Profile guide looks in standalone, where the History line sits in ClientView and in the roster row.
- Architect (design.md): one shared content module for the steps (the email can't import from `src/`, so the duplication rule goes there), the iOS detection helper next to `isNativeApp`, and widening the `fetchTargetLookups` select.
- Marketing (copy.md): all strings, the hedged MyFitnessPal line, the "sign in once more" wording.
- Engineer: build it, check the source steps on real apps and date them.
- Size: small, under one cycle. One edge function deploy (founder).
