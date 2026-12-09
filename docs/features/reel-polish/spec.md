# Reel polish: spec

Status: spec written 2026-12-09, rev 2 same day after the alignment pass (team-log "PM alignment rulings"). Waiting on designer `ux.md`. Owner: PM. Branch: `feat/reel-polish` (does not exist yet; the engineer creates it from `main`). Go-live is the founder's call only.

Inputs: `docs/team/reel-design-ideas.md` (9 reels), `research/coach.md` (verdict: useful, not core), `research/social.md` (verdict: weak overall, two strong items), `docs/team/decisions.md`, `docs/design-system.md`, and a read of the code on `main` (2026-12-09). There is no CMO note; I did not ask for one because no item here is a market or timing question. Pricing is settled by an existing decision (see Out of scope).

## Problem

The founder sent nine design-advice reels about making an app feel "premium" and asked the team which ones to keep for the website (desktop and phone) and the app. Most of the advice is already in the code, and that matters more than the reels do. Checked on `main` 2026-12-09:

| Reel advice | Already true? | Evidence |
|---|---|---|
| Bottom tab bar, pinned | Yes | `src/components/NavBar.jsx:135-178`, `.gnav-bottom` in `src/index.css:1758` |
| Edge swipe back, small chevron | Yes | `src/components/PushPanel.jsx:15-83` |
| Bottom sheets on phone | Mostly | `Modal` has a `sheet` mode (`src/components/Modal.jsx:12`); the Saved meals modal on Today (`src/pages/Log.jsx:2602`) does not use it |
| Skeleton, not spinner | Yes on Today, Progress, roster | `Log.jsx:1968-1973`, `Dashboard.jsx:1125-1130`, `CoachDashboard.jsx:22` |
| Dynamic Type | Yes | `src/utils/textScale.js:58-86` |
| No white flash at launch | Yes | `index.html:84-101` splash matches theme |
| Reduced motion respected | Yes, app-wide | `src/utils/motion.js`, `index.css` |
| Face ID lock | Yes | `src/utils/biometrics.js` |
| No emoji as icons | Yes, with one exception | only `src/pages/Dashboard.jsx:1149` (🔥 on the streak milestone) |
| Rolling numbers | No | no count-up anywhere |
| Haptics | No | `package.json` has no haptics plugin |
| Show what an AI draft used | No | weekly report and call prep show no inputs line |
| Progressive disclosure on client Today | No | `TodayPanel` always shows Cardio, Steps and Weight tiles, with "no target" subs when the coach set none |

So the real gaps are small. Two of them touch client compliance, and one current screen breaks a practice rule:

1. **A new client's Today shows more than their coach asked for.** On day 1, a client whose coach set only calories and macros still sees Cardio and Steps tiles reading "no target". That is reading with nothing to do. Logging is the first habit clients drop (fewer than half still self-monitoring by week 10, PubMed 31155473; burden drives the drop, Raber 2021; see `research/coach.md`).
2. **The streak milestone uses identity and loss-aversion copy on a food streak** ("This is who you are now", "You've changed your life", "Log today to keep it", under a 🔥), `src/pages/Dashboard.jsx:235-236` and `:1149-1158`. The coach lead flags this as an eating-disorder risk pattern (AP, 30 Jun 2026; observed, expert opinion). It should praise the behaviour instead.
3. **Logging a food or completing the day gives no felt confirmation.** The total swaps silently. A short, neutral roll on the Today totals and one haptic on the two actions a client does for their coach make the action feel finished. This is a small item, not a core one.

## Who it is for

1. **The coached client on their phone** (web/PWA and the Capacitor iOS app), many times a day, mostly in their first two weeks. Primary.
2. **The coach on desktop**, on check-in day, scanning 20-50 clients. Secondary: one trust line on AI drafts and a cleanup pass on the coach screens.
3. **A coach visiting the marketing site** (desktop and phone). Only affected where the site shows the client's Today: mocks must match the product.

## Success measure

From existing tables, no new tracking (`docs/features/first-run-guidance/activation.sql` pattern):

- **Primary:** share of new coached clients who log food (`nutrition_log`, `import_id is null`) on 4 or more of their first 7 days after `coach_clients.created_at`.
- **Guard:** share of new clients with a first own food entry within 60 minutes of joining does not fall (the existing activation.sql measure).

Baseline: prod has no real accounts (memory note "Prod has no users"), so there is no before number. The founder reads both after the first ten outreach coaches' clients. The engineer extends `activation.sql` with the 7-day query (read-only).

## Smallest version (what ships)

Ranked by compliance value. Items 1-2 are the feature; 3-6 ride along because they are small and already agreed by both leads.

1. **Client Today shows only what the coach turned on (reel 9).** For a client with an active coach, the Cardio, Steps and Weight tiles each appear on Today only if the coach set that target (`cardio_minutes`, `steps` in the base row, any day plan or the viewed day's target version; `weight_goal` for Weight), or the client logged that kind of entry (any source, including Apple Health and import) in the last 14 days, or the viewed day has one. Cardio counts only rows with `counts_as_cardio` not false (strength and yoga don't turn the Cardio tile on; coach C2). Setting the target is the coach's "turn on"; no new setting, no client toggle, no schema change. Calories/macros always show. When the Weight tile shows for a coached client and the viewed day has no weigh-in, its sub-line reads the last weigh-in date (`Last Dec 6`) instead of "Not logged", or is empty if there is none in 14 days (coach C1: no daily nudge to weigh in). A client can still log a workout, steps or weight from Today when a tile is hidden, from a text-link row under the tiles ("Log a workout", "Log steps", "Log weight"; coach C3). Solo users and coach-less clients see everything, as now, including "Not logged".
2. **Milestone card rewritten (reel 2.7 / 4, coach lead's practice flag).** Behaviour, not identity: one line, `{n} days logged`, no second line (coach C4, C5). Remove "This is who you are now", "You've changed your life", the streak sub-line "Log today to keep it", and the 🔥. No confetti, no full-screen takeover. Marketing writes the words; the designer removes the emoji exception from `docs/design-system.md` and the lint allowance.
3. **Neutral rolling totals (reels 2, 4).** The Today panel's calorie and macro values count to their new value over about 200 ms when an entry is added, edited or removed. No colour change, no over/under colour, no gradient. Plain swap under reduced motion. Never on body weight, roster figures or any coach card.
4. **Haptics on three moments only (reels 2, 4).** Mark day complete, check-in submitted, and a failed save. Nothing on food add. iOS app only; the web does nothing. Respects the OS setting. Needs `@capacitor/haptics` (architect confirms it is a plain npm + `cap sync` addition).
5. **One more bottom sheet (reel 1.3).** The Saved meals dialog on Today uses the existing `Modal sheet` mode on phone widths.
6. **"Built from" line on AI drafts, coach side only (reel 3, adapted).** Above the weekly-report draft and the call-prep summary, one line of figures naming the inputs the draft used, e.g. "Built from 6 of 7 days with food · 4 marked complete · check-in Dec 8 · 2 weigh-ins" (coach C6, C7; words final in `copy.md`). Figures only, no interpretation, no fake steps, no added delay. In only if the architect finds the figures without an edge-function deploy; otherwise it moves to its own backlog item.
7. **Coach and website cleanup pass (reel 5).** The designer audits CoachDashboard, ClientView, CheckinQueue, Reports, the landing page and feature pages at 1440 and 390 px, light and dark, against reel 5's seven rules (no decorative gradient or glow, no emoji, no meaningless badges, no cards in cards, related items grouped, concentric radii, no looping decorative motion). Every violation is listed in `ux.md` with file:line and either fixed or kept with a reason. Loading indicators (skeleton pulse, brand loader) and the landing flows (founder decision 2026-12-04: they play only on screen) are not violations.
8. **Website mocks stay true.** Any landing or feature-page phone mock of the client's Today (`src/components/landing/mockKit.jsx`, `DuoFlow.jsx`, `FlowDemo.jsx`) matches item 1 and item 2 as shipped: no tiles the sample coach didn't turn on, no identity or streak-loss copy.

## Out of scope, and why

| Cut | Why |
|---|---|
| Public pricing page (reel 7) | Settled 2026-12-03: no price, trial or card in public. `landingContent.js:240` leaves pricing out on purpose. Both leads agree. |
| Coach paywall redesign (reel 6) | Billing is off, so `CoachPaywall.jsx` is unreachable and can't be tested with a real coach. Its trial copy is gated already. Revisit when the founder turns billing on. |
| Client email drip | Coach lead: clients already get their coach's messages; more is burden. |
| Coach onboarding email sequence | New scheduled edge function plus a founder deploy, for ~0 coaches. First-run guidance (#1) already points coaches to what's next in the app. Founder question Q4. |
| In-app "new feature" prompt for clients | Item 1 already discloses by need: the tile appears with its target when the coach sets it. Add a prompt only if clients miss it. |
| Confetti, big celebrations, gradient or colour on the calorie total, ambient background | ED-risk or emotional emphasis on the eating number (coach lead). |
| Hold to peek, shared-element transitions, "show where it went" | No compliance link, costly in a web view, clients won't find long-press. |
| Rolling numbers on weight or coach screens | Weight stays grey and calm; coach cards carry figures, not motion. |
| Icon tap reactions beyond what exists | Complete Day already swaps to a check (`Log.jsx:2744`); enough. |
| Native menus, grouped Settings list, icon redesign, app icon variants | Rare surfaces or already done; polish with no compliance link. Designer may log them as follow-ons. |
| Fake "thinking/searching" steps or favicons | We don't search the web, and fake steps break coach trust. |
| Calling anything "premium" in copy | Social: reads as expensive to price-sensitive coaches. Say "simple". |

## Acceptance criteria

Each is yes/no. Screenshot-only items are PENDING (not FAIL) until the designer's screenshots exist.

**Client Today (item 1)**
1. For a client with an active coach whose targets have no `cardio_minutes` (base, day plans or viewed-day version) and no cardio-counting entry in the last 14 days, the Today panel renders no Cardio tile. Strength-only or yoga-only rows leave it off. Unit tests, including "strength-only rows → cardio off".
2. Same rule for Steps with `steps` and step entries (including Apple Health synced rows), and for Weight with `weight_goal` and weigh-ins. Unit tests.
3. When the coach sets a cardio, steps or weight target, the matching tile shows on the client's next Today load with no client action. Unit test on the rule.
4. Calories/macros always render for every role. A failed recent-entry read shows the tile (fail open). Unit test.
5. A solo user or a client with no active coach sees all tiles with today's subs, including Weight "Not logged", as on `main`. Unit test (`todayCells` default output unchanged).
5a. For a coached client with the Weight tile showing and no weigh-in on the viewed day, the sub is `Last {date}` (en-US, `shortDate` from `src/utils/photoShare.js`) or empty; never "Not logged". Unit test.
6. With a tile hidden, the client can still log a workout, steps or weight from Today in at most two taps, via the link row. Screenshot at 390 px (PENDING until shot).
7. The panel's layout holds with 0, 1, 2 and 3 activity tiles at 390 and 1440 px, light and dark, without gaps where a tile was. Screenshot matrix (PENDING until shot).

**Milestone (item 2)**
8. `src/` contains none of: "This is who you are now", "You've changed your life", "Log today to keep it". grep returns nothing.
9. The milestone card renders no emoji; the 🔥 lint exception is gone from `docs/design-system.md` and the lint config, and `npm run lint` passes.
10. Milestone copy names the behaviour (days logged), matching `copy.md` word for word.

**Feedback (items 3-5)**
11. Adding, editing or deleting a food entry animates the Today calorie and macro values to their new value in 150-250 ms, with no colour change during or after.
12. With reduced motion on (OS setting or the app's override), the values swap with no animation. Test.
13. No rolling animation is applied to weight or any coach-side figure (grep of the count-up helper's call sites).
14. On the iOS app, a haptic fires on day complete, check-in submit and a failed save, and nowhere else (call-site grep: exactly four call lines for these three moments, per `design.md` §3.3). On web the helper is a no-op and throws nothing. Test.
15. The Saved meals dialog on Today opens as a bottom sheet below 600 px. Screenshot (PENDING until shot).

**Coach (item 6, if kept)**
16. The weekly-report draft and call-prep show one "Built from" line of figures only. Days with food, weigh-ins and the check-in date are counted from the exact rows sent to the model (imported rows included); "marked complete" counts `day_complete` rows for the same dates. Test with fixed data, including a partial day (one 90 kcal entry counts as a day with food, not as marked complete).
17. The line never renders on any client screen.

**Cleanup and website (items 7-8)**
18. `ux.md` lists every reel-5 violation found on the named screens with file:line, and each is marked fixed (with commit) or kept (with reason).
19. Any landing or feature-page mock of client Today shows no Cardio, Steps or Weight tile its sample coach didn't set (`featurePagesContent.js` `todayM`: the sample coach set calories and macros only unless `ux.md` names more), shows the link row as shipped, and no streak-loss or identity copy. Coach-side mocks (ClientView stats, `landingContent.js` ~:640-655) keep every tile: the coach always sees everything.
20. No new decorative `infinite` animation and no new decorative gradient in the diff (grep).

**Rules held throughout**
21. No status pill with a dot, weight change still grey, no interpretive sentence added to a coach data card, no grading word ("compliance", "adherence", "slipping") added to a client screen.
22. No price, trial, card or "no card needed" copy added anywhere. `BILLING_ENABLED` is unchanged.
23. No migration, no edge-function change, no push, merge or deploy. `npm test` and `npm run build` pass on `feat/reel-polish`.

## Founder questions

In `team-log.md` under Open questions, with my recommendations: Q1 hide-by-target rule, Q2 dropping the 🔥 exception, Q3 adding the haptics plugin (needs an iOS rebuild), Q4 coach email sequence later.
