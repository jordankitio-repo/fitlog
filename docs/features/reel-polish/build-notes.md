# Reel polish: build notes

Owner: engineer. Built 2026-12-09 on `feat/reel-polish`, cut from `main` e734778. Nothing pushed, merged or deployed. No migration and no edge-function change.

Skills used: `gardnr-design` (read `docs/design-system.md` before any UI), `react-patterns` and `react-testing` conventions (by hand, in the repo's existing Vitest style), `security-review` checklist (by hand, see Security below). I did not use `webapp-testing` or the screenshot harness because no app may be started for this build. Every screenshot item stays PENDING.

## What was built

| Spec item | What shipped | Where |
|---|---|---|
| 1. Client Today shows only what the coach turned on | `activityVisibility` rule: for a coached client, Cardio, Steps and Weight show only if the coach set the target (base row, any day type, or the viewed day's version), the client logged one in the last 14 days (any source; cardio only when `counts_as_cardio` is not false), or the viewed day has one. Solo and coach-less users see all three. Failed reads fail open. The 14-day reads are `limit 1` on the client's own rows, skipped when a target already settles the tile, and run on mount and after a cardio, steps or weight save or delete (not on each day step). The Today panel waits under the existing skeleton until the rule is known, so a tile never shows and then disappears. The tile row fills by count (`--tp-n`). The link row (`Log a workout`, `Log steps`, `Log weight`) lists only hidden tiles. The workout link opens the Workouts section with its form already open, so it takes two taps (ux §2). The coached Weight sub reads `Last {date}` (today only) or is empty, never "Not logged". When it is empty, a screen-reader-only "No weigh-in in 14 days" is added. | `src/utils/activityVisibility.js`, `src/utils/todayCells.js`, `src/components/TodayPanel.jsx`, `src/pages/Log.jsx`, `src/index.css` |
| 2. Milestone card | One line, `{n} days logged`, with no emoji, no second line and a 60px strip. The streak strip no longer says "Log today to keep it". The emoji's eslint-disable is gone, along with its exemption in the `eslint.config.js` header. The designer's `docs/design-system.md` edit (pattern 4 and the size exception) is committed with it. | `src/pages/Dashboard.jsx`, `src/utils/reelPolishCopy.js`, `eslint.config.js`, `docs/design-system.md` |
| 3. Neutral rolling totals | `useCountUp`: 200 ms ease-out, `requestAnimationFrame`. It snaps on first paint, on a day change (`rollKey`) and under reduced motion (OS setting or the app override). Only the four macro figures roll, and the button's aria-label keeps the final values. | `src/hooks/useCountUp.js`, `src/components/TodayPanel.jsx` |
| 4. Haptics | `@capacitor/haptics` ^8.0.2 is added, and `cap sync` regenerated `Package.swift`. `hapticSuccess` / `hapticError` do nothing on the web, never throw and are never awaited. There are exactly four call lines: Mark day complete (mark branch only), Log's error toast, check-in submit success, and check-in submit error. | `src/utils/haptics.js`, `src/pages/Log.jsx`, `src/pages/Dashboard.jsx`, `package.json`, `ios/App/CapApp-SPM/Package.swift` |
| 5. One more bottom sheet | Saved meals uses `Modal sheet tall` (ux §5, not `height=`). | `src/pages/Log.jsx` |
| 6. "Built from" line | `draftInputs` counts the exact `weekData` sent to the model, plus one client-side `day_complete` read for the same dates. Nothing new is sent to the model. The line is one muted `--text-xs` line above the meeting brief and above the report preview and editor. Segments never break inside themselves, and the check-in segment drops under `html[data-text-grown]`. It is coach state only, so it is never in `report` text or sent to the client. | `src/utils/draftInputs.js`, `src/components/BuiltFrom.jsx`, `src/pages/ClientView.jsx`, `src/index.css` |
| 7. Reel-5 cleanup (ux §8.2) | V1: the report preview border is gone. V2: the invite "already has an account" well border is gone. V3: the Groundwork chip radius is `--radius`. V4: the invite Copy button is now `Button muted sm`. V5: the landing report-mock body border is gone. V6: the landing hero/feature backlight glow is deleted. V7: `.sheet-action` radii use `--radius`. V8 (paywall glow) is deferred to billing go-live (PM ruling 5). V9: the milestone emoji is removed (item 2). | `src/pages/ClientView.jsx`, `src/pages/CoachDashboard.jsx`, `src/index.css`, `src/pages/landing.css` |
| 8. Website mocks stay true | `featurePagesContent.js` `todayM` (Maya, coach set macros only) has `tiles: []` plus the link row. `mockKit` `Tiles` renders nothing at 0 tiles and fills its row by count (`--k-n`). `TodayTop` draws the link row (`.lp-k-more`, spans). Coach-side mocks keep every tile. | `src/pages/featurePagesContent.js`, `src/components/landing/mockKit.jsx`, `src/pages/mockKit.css` |
| Success measure | Read-only 7-day query for the founder. | `docs/features/reel-polish/activation-7d.sql` |

## Files touched

New: `src/utils/activityVisibility.js` (+test), `src/utils/draftInputs.js` (+test), `src/utils/haptics.js` (+test), `src/utils/reelPolishCopy.js`, `src/utils/reelPolishRules.test.js`, `src/hooks/useCountUp.js` (+test), `src/components/BuiltFrom.jsx`, `docs/features/reel-polish/activation-7d.sql`, this file.

Edited: `src/utils/todayCells.js` (+test), `src/utils/dateHelpers.js`, `src/utils/photoShare.js`, `src/components/TodayPanel.jsx`, `src/pages/Log.jsx`, `src/pages/Dashboard.jsx`, `src/pages/ClientView.jsx`, `src/pages/CoachDashboard.jsx`, `src/pages/featurePagesContent.js`, `src/pages/featureMocks.test.js`, `src/components/landing/mockKit.jsx`, `src/pages/mockKit.css`, `src/pages/landing.css`, `src/index.css`, `eslint.config.js`, `docs/design-system.md`, `package.json`, `package-lock.json`, `ios/App/CapApp-SPM/Package.swift`.

Not touched: `supabase/` (no migration, no function), `CoachPaywall.jsx`, `BILLING_ENABLED`, roster graders, `attentionLevel`, `clientStats`.

## Tests and build

- `npx vitest run`: **Test Files 79 passed (79); Tests 1104 passed | 2 skipped (1106)**. New tests cover the visibility rule, cells, count-up, haptics, draft inputs, mocks, and source rules for AC 8, 9, 13, 14 and 22.
- `npm run build`: **exit 0, "✓ 891 modules transformed", "✓ built in 295ms"**.
- `npx eslint src`: **0 errors**, with 9 warnings, all pre-existing `exhaustive-deps` warnings. `npm run lint` reports one error, in `.claude/workflows/gardnr-feature-team.js`. That is the local workflow harness file, excluded from git via `.git/info/exclude`, and it is not part of this change.
- AC 20 grep `git diff main -- src | grep '^+' | grep -E 'infinite|gradient'` returns nothing.

## Deviations (each minimal, with reason)

1. **`shortDate` moved to `src/utils/dateHelpers.js`.** `photoShare.js` re-exports it, so every existing import still works. Importing it from `photoShare` would have pulled the Supabase client into the pure `todayCells` helper and its tests. This moves the existing formatter rather than adding a new one (C7).
2. **Link-row screen-reader label.** `copy.md` rev 1 has no `RP-LINKS-LABEL` or `RP-WEIGHT-SR-EMPTY` key. I used ux.md §12's example wording: "Log something else" and "No weigh-in in 14 days". Marketing to confirm.
3. **"Built from" with one day.** The copy key `RP-BUILT-FROM-DAY-ONE` reads `1 day with food`, but the line's structure is `{f} of {d} days`, so the noun follows `d` ("Built from 1 of 7 days with food"). It goes singular only when `d = 1`. In practice `d` is always 7.
4. **Weight screen-reader text on past days.** The hidden "No weigh-in in 14 days" renders only on today, and only when the 14-day read succeeded and found no weigh-in. On an earlier day the visible sub is empty (ux §3) and the hidden sentence would be untrue, so none is added. (Round 1 shipped this wrong: `srSub` was gated on `!lastWeighIn`, which Log passes as null on every past day and on a failed read. Fixed in round 2 below.)
5. **Gia's mocks (`who-needs-you-today` `logged` / `empty`).** ux §9 said they keep every tile, but their Weight tile read "Not logged", which a coached client never sees now (C1). They keep all three tiles. Weight now reads blank, which is the case of a goal set with no weigh-in in 14 days. This changes the sub only, not the layout. Designer to confirm on the shot.
6. **Links toggle like the tiles.** Tapping a link again closes its section, the same as a tile. ux §2 does not say. I kept it consistent with the tiles.
7. **Focus on open.** ux §11 asks that a section opened from a link focus its first field ("engineer confirms for the workout form"). The tiles do not move focus today, and I added none. The links behave exactly as the tiles. I am flagging it for the designer's review rather than inventing new focus code.
8. **Skeleton gate.** The panel and everything under it stay on the existing skeleton until the coach link, the targets and (for coached clients) the 14-day read have settled. Each read settles on error too, so the skeleton cannot get stuck.

## Security review (by hand, `security-review` checklist)

- No RLS, grant, auth or edge-function change.
- New reads: the client's own `cardio_log`, `steps_log` and `weight_log`, `.eq('user_id', uid)`, `limit 1`, under the existing select policies. On the coach side, `day_complete` dates for the 7-day window, which the coach RLS already allows (the same read as `ClientView.jsx` for one day).
- Nothing new is stored and nothing new is sent to a third party. The AI functions receive exactly what they did before.
- The haptics plugin has no network or file access and no permission prompt. No CSP change.
- No new table or column, so `delete-account` coverage is unchanged.

## Round 2 fixes (2026-12-09, from sign-off round 1 and design review round 1)

| Ask | Fix | Where |
|---|---|---|
| PM AC 14: error tap on toasts that are not failed writes | `showToast(message, type, action, { haptic = true } = {})`. The Apple Health pull-sync failure, the duplicate saved-meal name check and the two AI-feedback failures pass `{ haptic: false }`. Still four haptic call lines. design.md §3.3 amended. New source rule: the opt-out exists, those four toasts use it, and exactly four do. | `src/pages/Log.jsx`, `src/utils/reelPolishRules.test.js`, `docs/features/reel-polish/design.md` |
| PM F2 / Design F1: untrue screen-reader sentence on past days and failed reads | `todayCells` takes `isToday` and `recentWeight` (`recent.weight`: `false` = read ok and none found, `null` = failed or not read). `srSub` only when `coached && !weight && isToday && recentWeight === false`. Tests: "a coached past day with no weigh-in has no screen-reader sub", and "a failed 14-day weight read adds no screen-reader sub" (also covers not-yet-read and found). | `src/utils/todayCells.js`, `src/utils/todayCells.test.js`, `src/pages/Log.jsx` |
| Design F2: report preview fill invisible in its own well | `.cv-report-preview { padding: 0; }`, no fill, no radius (ux §8.2 V1 as amended). Shot stays PENDING. | `src/index.css` |

Round 2 tests and build: `npx vitest run` **Test Files 79 passed (79); Tests 1107 passed | 2 skipped (1109)**. `npm run build` **✓ 891 modules transformed, ✓ built in 288ms**, exit 0. (A first run under machine load average ~21 reported 8 worker errors with import time 948 s; the clean re-run above had none.)

## Screenshot items: PENDING (no app may be started)

AC 6, 7 and 15, plus every cell of ux.md §10: Today with 0, 1, 2 and 3 tiles at 390/768/1440 in light and dark, the link row's focus and pressed states, the Weight sub cases, the milestone strip, the Saved meals sheet, Built-from at 390/1440 and text-grown, the rolling recording, the `todayM` mock, V1-V7 before and after, and the iOS app. The milestone `minHeight: 60px` and the n = 1 full-width tile are the two to watch.

## Go-live checklist (from design.md §9; founder only, nothing executed by me)

1. Review and merge `feat/reel-polish` into `main` yourself. Vercel auto-deploys the web app on push. Do not run `vercel deploy`.
2. No `supabase db push`. There is no migration.
3. No `supabase functions deploy`. No function changed.
4. Before the next iOS build: `npm install` (pulls `@capacitor/haptics`), `npm run cap:sync`, then build in Xcode. Verify on a real iPhone: day complete, check-in submit and a forced failed save each give one tap, and adding food gives none.
5. After deploy: open gardnr.fit as a coached client with no cardio/steps target and check that Today shows no Cardio or Steps tiles. Then check the feature-page mock.
6. Optional, later: run `docs/features/reel-polish/activation-7d.sql` after the first ten outreach coaches' clients.
