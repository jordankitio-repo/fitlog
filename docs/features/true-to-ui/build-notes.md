# Build notes: true-to-ui

Branch `fix/true-to-ui` (worktree `fitlog-true-to-ui`, from main 58a827c). Engineer, 2026-12-04. Nothing pushed, merged or deployed. The local app was used for reference captures only (see inventory.md); it was not reseeded, reset or stopped.

## What was built

Every product mock on the landing (Flow A "client list to sent nudge", Flow B "switch in 3 steps") and on the four `/features/*` pages is now drawn from its real screen (`docs/features/true-to-ui/reference/`), at the app's own sizes.

- **Device rule.** Every phone is a whole iPhone 15 screen: a 393 x 852 canvas scaled as one piece (like a screenshot), with the full iOS status bar (time on the left; signal, Wi-Fi and battery on the right), the Dynamic Island, iPhone safe areas (59 top, 34 bottom) and the home indicator. The lone "9:41" bar is gone. The lock screen draws the iOS lock-screen bar (no time, since the big clock is the time). Every desktop is a whole browser window: traffic lights and an address field (`gardnr.fit`), then the app's own top bar.
- **Brand rule.** The invented leaf is gone everywhere: window bars, Hugo's app bar, the switch page's big leaf, the Join screen, and both steppers' last dot (now a plain check). The brand is the real `public/logo-icon.svg` artwork (what `Logo.jsx` renders) plus the green "Gardnr" wordmark, as `NavBar.jsx` draws it. `leaf` was deleted from the landing icon set.
- **Email banners** are iOS Mail notifications: a generic blue mail tile (no Apple artwork, no invented brand), sender "Gardnr", subject, two-line preview from the email's real body, "now".
- **Frames rebuilt** (inventory numbering):
  - A1 Clients tab: header with Logo, bell + badge, avatar; title + Invite; the four summary tiles; "3 check-ins to review"; the list card with 3-line rows, outlined Nudge and the "..." button; floating tab bar (Clients / Profile).
  - A2 Hugo's record: header block, status line, Nudge to log, This week's check-in card, Groundwork, day stepper, Stats card, Adherence card, then the page scrolls (transform) down to the real Calorie compliance grid (13 weeks, weekday rows, Daily/Weekly, legend) where his last six days are grey, which is what step 2's copy says.
  - A3 the real toast (Toast.jsx success: dark green, green border and text, no icon) above the tab bar; Hugo's Nudge takes the sent tint.
  - A4 Hugo's phone: his Today blurred under the Notifications bottom sheet ("Done", coach avatar, "Alex sent a reminder" / amber "Log your meals today") and the Mail banner.
  - B1-B3 Invite a list as the phone's bottom sheet over the blurred Clients tab: close X and rule, instruction paragraph, textarea in the app's text style with real wrapping, Choose a CSV file + Download a template, Check list; stacked review rows (name, email, plan, status), Send 3 invites + Back; Sending → Invites sent with the note and Done.
  - B4 result: now a second iPhone (Maya's Today: macro panel, Cardio/Steps/Weight tiles, Nutrition with meals), not the old card of invented bars.
  - W1/W2 Gia's Today logged / empty; W3 the desktop roster table (View chips, search, CLIENT / STATUS / CHECK-IN, Adherence and Energy cells, Nudge, message, more, chevron).
  - C1 the Progress tab with the check-in card: real range sliders (green fill + knob), the 4th field "Notes for your coach", the obstacles placeholder; C3 the queue page (back link, title, name + time on one line); C4 the review dialog (X, All check-ins / Open record, Week of, the four cells with the grey arrow, two rating tiles, OBSTACLES, the comment box, Mark reviewed); C5 Compare kept as the accepted bar, now in the real dialog chrome.
  - R1 Tom's Today; R2 the Reports list (Coach back link, month groups, title + Unread in green plain text, preview, chevron); R3-R6 the desktop record (section rail, header, stepper, Stats; side panel with targets-hit card, Meeting prep / Weekly report with the real spinner, Message Tom); the draft lands in the Groundwork card (Subject, "As Tom will see it", uppercase section labels); Edit swaps to the raw textarea.
  - S1 Sam's lock screen with the invite email; S2 the Join page as it renders, in iOS Safari (bottom address bar and toolbar); S3 Today with targets, nothing logged; S4-S8 the bottom of the Clients page with the Invite a client card and Not joined yet (Copy link / Resend / Delete), the Invite a list dialog over it.
- Kept: tap-to-pause, in-view autoplay, reduced-motion final state, one timer at a time, motion is opacity/transform only, no horizontal scroll at 390.

## Files touched

- New: `src/components/landing/mockKit.jsx` (IPhone, StatusBar, MailBanner, AppHeader, TabBar, AppScreen, Today pieces, Sheet, browser bar + desktop top bar, app glyphs), `src/pages/mockKit.css` (static, no motion).
- Rewritten: `src/components/landing/flowFrames.jsx`, `featureFrames.jsx`; the frame/beat sections of `src/pages/landing.css` and `featurePage.css`; the mock strings in `landingContent.js` (`mock`) and `featurePagesContent.js` (`featureMocks`), each app string with its source line.
- Edited: `FlowDemo.jsx` (IPhone, result is a phone for both flows, check dot), `DuoFlow.jsx` (IPhone, browser window + app bar, check dot), `icons.jsx` (leaf removed), `Landing.jsx` / `FeaturePage.jsx` (import mockKit.css).
- Tests: `FlowDemo.test.jsx`, `DuoFlow.test.jsx` (device rule: island, home indicator, three status glyphs, no `.lp-dev-bar`; browser lights + URL; real Logo src; Mail icon; check as result dot), `landingFeatures.test.jsx` (kit covered by the no-app-token check; kit declares no transition/animation; no `leaf` in any mock file).

## Test and build

- `npm test -- --run`: `Test Files 70 passed (70)`, `Tests 1015 passed (1015)`. No flaky test seen in three full runs.
- `npm run build`: `✓ built in 245ms`. Lint on the touched files: 0 errors.
- No horizontal scroll: scrollWidth equals the viewport at 390, 768, 1024 and 1280 on `/` and all four feature pages.

## Sizes (vite gzip, 12e801e → this branch)

| chunk | before | after | delta | budget |
|---|---|---|---|---|
| entry JS | 116.75 KB | 121.50 KB | **+4.75** | was ≤ +1.5 per job |
| entry CSS | 23.45 KB | 26.64 KB | +3.19 | none set |
| FeaturePage JS | 8.68 KB | 11.69 KB | +3.01 | ≤ 12 (ok) |
| FeaturePage CSS | 4.48 KB | 5.27 KB | +0.79 | 4.4 (**over**) |

## Compare images

`docs/features/true-to-ui/compare/<flow>-<frame>.png`, reference left, mock right (git-excluded, like `reference/`, via `.git/info/exclude`): landing-spot-1-roster, landing-spot-2-record, landing-spot-3-nudge-toast, landing-spot-4-hugo-phone, landing-switch-1-paste, landing-switch-2-check, landing-switch-3-sent, landing-switch-4-maya-today, attention-phone-1-today-logged, attention-phone-2-today-empty, attention-desk-roster, checkins-phone-1-form, checkins-desk-1-queue, checkins-desk-2-review, checkins-desk-3-compare, report-phone-1-today, report-phone-4-reports-list, report-desk-1-record, report-desk-2-draft-preview, report-desk-3-draft-edit, switch-phone-1-lock-screen (no real capture: not an app screen), switch-phone-2-join-safari, switch-phone-3-today, switch-desk-1-check-list, switch-desk-2-not-joined, switch-desk-4-joined. Shots were taken from `npx vite preview --port 5312` (stopped afterwards) in normal motion, each step clicked and held to its end.

## Deviations (for the owners)

1. **Bundle budgets** (PM): entry JS +4.75 KB gzip and FeaturePage CSS 5.27 KB are over the earlier budgets. Fidelity is the cost: whole screens instead of one-line stand-ins. Option to recover most of it: lazy-load FlowDemo + its content below the fold.
2. **The coach's desktop is the app in a 720-wide window**, drawn at 1:1 so it stays legible (the accepted Compare frame is at this scale). At that width the record shows the rail, header, stepper and Stats; the side panel keeps the targets-hit card and tools but drops the Check-in card. (Designer)
3. **Phone-width crop of the roster table** (≤ 768): the window is cropped to ~416 design px, so the check-in cells and the message / more / chevron buttons are hidden there and Nudge sits beside the status, as review F4 asked. (Designer)
4. **Report bodies stay neutral bars**, never model prose (earlier founder rule). The Reports list's two-line preview and the draft are bars; Edit shows the raw-text textarea with bars for its `##` lines (the test forbids `##` in the mock). (Designer)
5. **Hugo's record status** reads "6 days no log · 14/28 days on target · Awaiting your review" (sample) so it agrees with the drawn grid; the seed showed 0/28 with a coloured grid.
6. **Flow A connector** now leaves the coach's phone at Hugo's row (y 361) and meets Hugo's phone mid-body: his row is lower on the real page than in the old mock, and the two phones cannot both line up.
7. **Email previews** use the emails' real body text with the invite email's em dash as a comma (copy tests forbid the dash); the empty-value glyph "—" moved out of content into `mockKit.jsx` (`EMPTY`) for the same reason.
8. Join page paragraph: the app's em dash is a full stop in the mock ("It's free for you. Your coach covers it.").
9. Not captured from the app (would send or create real data), drawn from code: invite sending/done, report-sent toast, Sam's "Joined today" row.

## Go-live checklist

There is no design.md for this job (founder-driven fix), so no checklist to copy. For whoever merges: founder looks at the compare images and the flows on a real phone; PM rules on deviation 1; no migrations, no functions, nothing to deploy beyond the normal Vercel build on merge.

## Round 2 (design-review.md fix list), 2026-12-04

All 14 failed frames reworked against the real screens. Fresh real references added to `reference/` (local app, dark, 390 @3x, read-only, no reseed): `landing-spot-1-roster-phone-lens.png` (chips and search in view), `features-checkins-phone-streak.png` (stat strip), `features-today-logged-tail.png` (the Nutrition card's foot).

| # | Frame | Fix |
|---|---|---|
| 1, 2 | landing-spot-1-roster, landing-spot-3-nudge-toast | The lens bar under "3 check-ins to review": Attention / Compliance / Last logged / Check-in chips (30px, Attention filled), then the 34px Search clients field and WORST FIRST with its chevron, sizes measured on the real 390 page (`.rost-lensbar`). The Flow A connector still meets Hugo's row's band on the stage. |
| 3 | landing-spot-2-record | Phone tile labels (Streak, 7 days, 30 days, Weekdays logged, Weekends logged, Best week) with the app's colour thresholds (0 muted). Daily / Weekly on its own line under the title. The grid now tells the story (steady Sep-Oct, thinning in November, six grey days) and every tile figure and the status's "3/28 days on target" are COUNTED from it; a test checks that. Nov label moved to its real column. |
| 4 | landing-switch-4-maya-today | Maya's first morning: breakfast only, totals = breakfast (540 cal, 38g P, 82g C, 9g F) against the pasted targets. The card ends as the app's does for her: Quick add (her one food), + Add food / Scan barcode / Copy day, Mark day complete. The page is scrolled 64px (past the title row) so the buttons clear the tab bar. A test checks totals = meals. |
| 5 | checkins-phone-1-form | The stat strip rebuilt to the measured `.ds-statstrip`: 11px caps label, the leaf (current) and tree (longest) growth marks, figure and "days" on one baseline, "You’re on a roll" under Current streak only. |
| 6, 13 | checkins-desk-2-review, switch-desk-1-check-list | Every desktop dialog is the real Modal in this window: the backdrop is 55% black plus a 3px blur over the whole window under the browser bar (top bar included), the dialog centred with 16px clear, at its real maxWidth (review and compare 640, invite list 560) and at most 85% of the window's height. At those widths the dialog covers the bell, so no badge shows beside it. The review dialog's bottom edge and Mark reviewed sit inside the window. At phone widths each dialog is centred in the visible crop, never cut at its edges. |
| 7 | checkins-desk-3-compare | Rows as `CheckinCompare.jsx`: ratings semibold, then "141.8 lb ↓ 0.4", "4/7 days", "81% of target", "6.1k a day"; then OBSTACLES and NOTES FOR COACH under Before / After (Ava left her notes blank this week, so After shows the faint empty glyph). Pickers read Nov 22 / Nov 29, After = "Week of Nov 29". Tests check the units, the dates and that After equals the review dialog's week. |
| 8-10 | report-desk-1/2/3 | Side column 216 with right padding: Meeting prep / Weekly report fit. The rail gains its real marks (pie, circle-check), the Daily targets block and Coaching under a rule; in a 414-high window they fall below the rail's fold, as the real rail scrolls. After Send (desk-3) the Groundwork card closes and the record returns under the toast (`ClientView.jsx:1810`). The compare image for desk-3 is the edit state taken mid-step (`weekly-report-desk-3-edit`); `report-desk-3b-sent.png` shows the post-send state. Fixed two beats that inherited the card's exit delay (Edit/Preview overlapped). |
| 11 | switch-phone-2-join-safari | The consent line under Accept invite (Join.jsx:350-355), 12px, centred, the two links green and underlined. Safari's control is now the small/large "AA". |
| 12 | switch-phone-3-today | Sam has never logged a food, so Today shows the first-meal state (`isFirstMeal`): Nothing logged yet today, Log your first meal, "Alex sees what you log.", no Quick add, then + Add food (muted, the block's button is the one primary) / Scan barcode / Copy day. Scrolled 64px so the row clears the tab bar; the empty-state mark is the app's ring, not the target glyph. |
| 14 | switch-desk-4-joined | The roster is sorted as the app sorts (red, then grey, then amber, green): Sam's grey "Joined today" row goes in under the last red row, right above Tom. The rows above move up one row (transform) and his row fades in where Dan's was; the bottom-anchored page drops by the removed Not joined row, so his row is on screen and the card's emptied foot leaves the window. |

### Deviations (round 2)

10. **Suggested meals is not in the drawn rail** (owner: PM). The real rail lists it between Targets and Notes and the reviewer asked for it, but feature-pages spec.md AC 12 bans naming Suggested meals on these pages before the meal-plans launch, and `tests/featurePagesSeo.test.js` enforces that. I kept the test and left the item out; question logged in `team-log.md`.
11. **Sam's first screen after Accept invite** (owner: designer/PM). In the app a new client lands on the setup welcome (Onboarding.jsx, "Alex Rivera invited you to Gardnr" / Get started / Set up later) before Today. The flow still cuts to Today, as the step copy says; logged in `team-log.md`.
12. **Hugo's status** now reads "3/28 days on target" (counted from the grid), where round 1 said 14/28.
13. **Maya's result** is breakfast only (round 1: breakfast and lunch), so the whole Nutrition card fits with the targets still on screen.
14. **Dialog sizes**: the dialogs keep the mock's compact type (as the accepted Compare frame) inside the real frame sizes; the review dialog's rhythm is tightened (4px) so Mark reviewed shows within 85% of the window.
15. The streak leaf and tree are drawn (keys `streakLeaf` / `streakTree` in mockKit.jsx). They are the app's growth decoration on the streak strip, the one place the review allows a leaf; a test pins them to that strip and pins both app bars to the real Logo.

### Files touched (round 2)

`src/components/landing/mockKit.jsx` (icons ring, pie, checkin, coaching, streak marks; QuickAdd, NutritionButtons, first-meal NutritionEmpty, NutritionMeals `tail`), `flowFrames.jsx` (lens bar, record tiles and toggle, Maya scroll + tail), `featureFrames.jsx` (DModal centring box and widths, streak strip, compare rows and texts, RecordTop + post-send layer, rail foot, consent line, first-meal Today, SRow and the sorted insertion), `src/pages/landingContent.js`, `featurePagesContent.js`, `mockKit.css`, `featurePage.css`; tests `landingFeatures.test.jsx` (+4) and new `src/pages/featureMocks.test.js` (5).

### Test and build (round 2)

- `npm test -- --run`: `Test Files  71 passed (71)`, `Tests  1024 passed (1024)`.
- `npm run build`: `✓ built in 256ms`. ESLint on the touched files: 0 problems.
- No horizontal scroll at 390, 768, 1024 and 1280 on `/` and the four feature pages.
- Sizes (gzip): entry JS 122.08 KB (+0.58 on round 1), entry CSS 26.97 KB (+0.33), FeaturePage JS 12.37 KB (+0.68, now over the 12 budget), FeaturePage CSS 5.50 KB (+0.23). Deviation 1 (PM) still stands and has grown a little.
- Compare images regenerated for the 14 frames (plus `report-desk-3b-sent.png`) from `npx vite preview --port 5312`, stopped afterwards.

### Go-live checklist

Unchanged: no design.md for this job, so nothing to copy. Founder looks at the compare images and the flows on a real phone; PM rules on deviations 1 and 10; designer/PM on 11. No migrations, no functions.
