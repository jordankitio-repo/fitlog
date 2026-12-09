# Reel polish: sign-off, round 2

Owner: PM. Date: 2026-12-09. Branch `feat/reel-polish` at 82debb5 (16 commits on `main` e734778). Round 2 re-checks only what changed since round 1 (42e6f59..82debb5: 07a2761, e1c3eb8, e24e12e, 82debb5). Rows not touched by those commits carry over from round 1 unchanged. No app was started; screenshot items stay PENDING, not FAIL.

**Verdict: approved on code and tests.** Both round-1 asks are fixed, and so is design-review F2. Nothing FAILs. What is left is screenshots (PENDING, designer) and the founder's go-live call. Nothing was pushed, merged or deployed.

Re-run by me in round 2:
- `npx vitest run src/utils/todayCells.test.js src/utils/reelPolishRules.test.js src/utils/activityVisibility.test.js`: 3 files, 32 tests passed. The engineer's full run is 79 files, 1107 passed, 2 skipped (build-notes). I did not repeat the full suite, since only these files and `Log.jsx` changed and the build passes.
- `npm run build`: exit 0.
- `npx eslint src/pages/Log.jsx src/utils/todayCells.js`: 0 errors, 3 warnings (pre-existing `exhaustive-deps`).
- `git diff 42e6f59..HEAD --stat -- supabase`: empty.

Skills used: `gardnr-design` rules (via `docs/design-system.md`) for the CSS change; review by hand against `spec.md`.

## Round 2 changes checked

| Ask | Result | Evidence |
|---|---|---|
| PM F1 (AC 14, error tap on non-writes) | FIXED | See AC 14 row. |
| PM F2 / Design F1 (untrue screen-reader text) | FIXED | See AC 5a row. Both past days and a failed or pending read now add no hidden text; a weigh-in in the window adds none either (test). |
| Design F2 (report preview invisible fill) | FIXED in code, shot PENDING | `index.css:2239` is `.cv-report-preview { padding: 0; }`; fill and radius gone, so no card in a card and no unexplained indent. Re-shoot at 1440 and 390 is still owed (design-review item 6). |

One note on the engineer's report: at 07a2761 alone `Log.jsx` does not pass the new arguments, so the hidden text never shows in that commit. It fails safe (no untrue sentence), and e1c3eb8 wires it. No action.

## Criteria (round 1 table, rows 5a and 14 updated)

| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `src/utils/activityVisibility.js:22-30`. Tests in `activityVisibility.test.js`: "hides all three for a coached client whose coach set calories and macros only…", "counts the viewed day's target version", and "a strength or yoga session does not count as cardio". The 14-day cardio read filters `counts_as_cardio` (`Log.jsx` recent-reads effect, `.or('counts_as_cardio.is.null,counts_as_cardio.eq.true')`). |
| 2 | PASS | Same rule for `steps` and `weight_goal` (`activityVisibility.js:27-28`). Test: "shows a tile the client logged in the last 14 days (any source, Apple Health included)". The steps read has no source filter. |
| 3 | PASS | Test: "takes a target change with no client action (the rule reads targets only)". |
| 4 | PASS | Macros are never filtered (`todayCells.js`, the `show` filter applies to `activity` only). Fail-open test: "fails open: a read that did not happen or failed shows the tile". `isOn(null)` is true. |
| 5 | PASS | `todayCells.test.js` "keeps the default output unchanged when no filter or coach is given". `activityVisibility` returns all-true when `!coached`. |
| 5a | PASS | `todayCells.js` `weightSub` gives `Last {shortDate}` or `''` when coached, never "Not logged". Test: "never says "Not logged" about the scale to a coached client". `shortDate` moved to `dateHelpers.js` and `photoShare.js` re-exports it (deviation 1; accepted, since it keeps Supabase out of the pure helper). Round 2: the hidden "No weigh-in in 14 days" is now gated on `coached && !weight && isToday && recentWeight === false` (`todayCells.js:68`). `Log.jsx:1606-1608` passes `isToday: isTodayView` and `recentWeight: recent?.weight ?? null`; `has(w)` in the 14-day effect (`Log.jsx:550`) returns `false` only on a successful empty read and `null` on failure. Tests: "a coached past day with no weigh-in has no screen-reader sub", "a failed 14-day weight read adds no screen-reader sub". F2 closed. |
| 6 | PENDING | The link row is in code (`TodayPanel.jsx` `.tp-more`, `Log.jsx` `openFromLink`; the workout link opens the form, so it takes two taps). A screenshot at 390 px is still owed. |
| 7 | PENDING | The grid fills by count (`index.css` `.tp-tiles` `repeat(var(--tp-n, 3), …)`). The 0/1/2/3 × 390/1440 × light/dark matrix still needs shots. Watch n = 1 at full width. |
| 8 | PASS | `grep -rn` on the three strings in `src/` finds only the banned-list in `src/utils/reelPolishRules.test.js:37`, the test that enforces the rule. There is no live copy. |
| 9 | PASS | 🔥 span and eslint-disable removed (`Dashboard.jsx` milestone diff). Exception gone from `docs/design-system.md` pattern 4 and the size-exception list, and from the `eslint.config.js` header. `npx eslint src` shows 0 errors. The only `npm run lint` error is in the git-excluded workflow file. |
| 10 | PASS | `reelPolishCopy.js` `milestoneTitle = (n) => \`${n} days logged\`` matches copy.md RP-MS-TITLE. The streak sub is `''` when today is not logged yet (RP-STREAK-SUB-MISSED), and "You're on a roll" is kept (RP-STREAK-SUB-ROLL). Test: "uses copy.md words verbatim". |
| 11 | PASS (recording optional) | `useCountUp.js`: 200 ms ease-out with no colour, size or weight change. Tests: "rolls an added entry to its exact total within 250 ms" and "starts at the old value, ends exactly on the new one by 200 ms". Snaps on a day change (test). |
| 12 | PASS | Tests: "snaps under the OS reduced-motion setting" and "snaps under the app's own reduced-motion override". |
| 13 | PASS | `useCountUp` is imported only by `TodayPanel.jsx`, and `TodayPanel` renders only in `Log.jsx`; the other matches are comments. Tests: "rolls only the Today macros: useCountUp is used by TodayPanel alone (AC 13)" and "keeps every coach screen free of haptics and rolling figures". |
| 14 | PASS (round 2) | `showToast(message, type, action, { haptic = true } = {})` with `if (type === 'error' && haptic) hapticError()` (`Log.jsx:186-187`). The four non-write error toasts opt out: Apple Health pull (`:426`), duplicate saved-meal name (`:764`), AI feedback (`:1282`, `:1288`). I read every other `'error'` toast in `Log.jsx` (`:218`, `:237`, `:709`-`:1561`): each is a failed insert, update, delete or restore. Call lines are still exactly four (`Log.jsx:187`, `:1076`, `Dashboard.jsx:688`, `:690`). Test: "gives no error tap for Today error toasts that are not a failed write (AC 14)" pins the opt-out and its count of four. `design.md` §3.3 amended. F1 closed. Real-iPhone feel stays on the go-live list. |
| 15 | PENDING | `Modal … sheet tall` on Saved meals (`Log.jsx` ~:2697). The shot below 600 px is still owed. |
| 16 | PASS | `draftInputs.js` counts the `weekData` sent to the model plus a `day_complete` read for the same dates (`ClientView.jsx` `runWeeklyReport`, `runCallPrep`). Tests: "counts the rows sent to the model…" (exact line string) and "counts a 90 kcal day as a day with food but not as marked complete". |
| 17 | PASS | `BuiltFrom` and `draftInputs` are imported only in `ClientView.jsx` (coach). The line is React state (`reportInputs`, `briefingInputs`), never part of `report` text, so `sendReport` cannot send it. |
| 18 | PASS | `ux.md` §8.2 lists V1-V9 with file:line and a ruling for each. The fixes are in c5076a9 (V1-V4, V7), bb1e840 (V5, V6) and 082f7c1 (V9). V8 is deferred, with its reason (PM ruling 5). The diff matches each ruling. Pixel confirmation of V6 (hero still separates) is PENDING. |
| 19 | PASS (shot PENDING) | `featurePagesContent.js` `todayM` has `tiles: []` plus `more` (the link row). `mockKit.jsx` `Tiles` renders nothing at 0 and the `.lp-k-more` row is drawn. Test: "a new client whose coach set macros only sees no activity tiles, only the link row (reel polish AC 19)". Gia's mocks keep Cardio/Steps (their sample coach set those targets) and a blank Weight sub (deviation 5); the designer confirms on the shot. Coach-side mocks (`landingContent.js:649`) are unchanged. |
| 20 | PASS | `git diff main...HEAD -- src \| grep '^+' \| grep -E 'infinite\|gradient'` returns nothing. One glow was removed (V6). |
| 21 | PASS | The diff adds no `Pill` and no dot. Weight rendering is untouched. `BuiltFrom` is figures only (test "carries figures only: no adjective or grade"). The new client strings carry no grading word (test "puts no grading word on the client's new strings"). |
| 22 | PASS | The diff's only hits for price/trial/card are code comments ("no card, no icon"). Test "leaves billing alone (AC 22)" asserts `BILLING_ENABLED = false`. `CoachPaywall.jsx` is untouched. |
| 23 | PASS | `git diff main...HEAD --stat -- supabase` is empty. Tests and build pass. Nothing was pushed, merged or deployed (the branch has no upstream push in this round). |

## Routed, not blocking (still open)

- **Marketing:** confirm the two strings without copy keys, "Log something else" (link-row group label) and "No weigh-in in 14 days" (deviation 2). Add them to `copy.md` as RP-LINKS-LABEL and RP-WEIGHT-SR-EMPTY. As of 82debb5 neither key is in `copy.md`. Not blocking: the strings are screen-reader only and match ux §12.
- **Designer:** deviation 5 (Gia's blank Weight sub), 6 (a link toggles closed on a second tap) and 7 (no focus move when a link opens a section; ux §11 asked for it). Round 1 design review accepted 6 and 7 (ux amended). Re-run the design review on the round-2 diff and close F1/F2 there.
- **Founder:** Q1-Q4 in `team-log.md` are still open. The build follows my recommended answers. Q3 (haptics) needs an iOS rebuild and a real-iPhone check, which is on the go-live list in `build-notes.md`.

## Still PENDING (screenshots)

AC 6, 7 and 15. The visual halves of 18 (V1 after the F2 fix, V6) and 19. The full ux.md §10 matrix, including the milestone strip at `minHeight: 60px`, the n = 1 tile, Built-from at 390/1440 and with enlarged text, and the iOS app.
