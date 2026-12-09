# Reel polish: sign-off, round 1

Owner: PM. Date: 2026-12-09. Branch `feat/reel-polish` at 9924f9e (10 commits on `main` e734778). I checked `git diff main...HEAD`, `build-notes.md` and the tests against every criterion in `spec.md`. No app was started; anything that needs a screenshot is PENDING, not FAIL.

**Verdict: changes requested.** Two small fixes, both in `src/pages/Log.jsx` / `src/utils/todayCells.js` (see "Asks"). Everything else passes on code and tests or waits on screenshots.

Re-run by me on this branch:
- `npx vitest run`: 79 files passed, 1104 tests passed, 2 skipped. My first run timed out 8 workers under machine load (71 files reported). The clean re-run passed.
- `npm run build`: exit 0.
- `npx eslint src`: 0 errors, 9 warnings (all pre-existing `exhaustive-deps`).
- `npm run lint`: 1 error, only in `.claude/workflows/gardnr-feature-team.js`. That file is git-excluded (`.git/info/exclude:16`), so it is not in the repo.

Skills used: `gardnr-design` rules (via `docs/design-system.md`), applied by hand while reading the diff.

## Criteria

| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `src/utils/activityVisibility.js:22-30`. Tests in `activityVisibility.test.js`: "hides all three for a coached client whose coach set calories and macros only…", "counts the viewed day's target version", and "a strength or yoga session does not count as cardio". The 14-day cardio read filters `counts_as_cardio` (`Log.jsx` recent-reads effect, `.or('counts_as_cardio.is.null,counts_as_cardio.eq.true')`). |
| 2 | PASS | Same rule for `steps` and `weight_goal` (`activityVisibility.js:27-28`). Test: "shows a tile the client logged in the last 14 days (any source, Apple Health included)". The steps read has no source filter. |
| 3 | PASS | Test: "takes a target change with no client action (the rule reads targets only)". |
| 4 | PASS | Macros are never filtered (`todayCells.js`, the `show` filter applies to `activity` only). Fail-open test: "fails open: a read that did not happen or failed shows the tile". `isOn(null)` is true. |
| 5 | PASS | `todayCells.test.js` "keeps the default output unchanged when no filter or coach is given". `activityVisibility` returns all-true when `!coached`. |
| 5a | PASS | `todayCells.js` `weightSub` gives `Last {shortDate}` or `''` when coached, never "Not logged". Test: "never says "Not logged" about the scale to a coached client". `shortDate` moved to `dateHelpers.js` and `photoShare.js` re-exports it (deviation 1; accepted, since it keeps Supabase out of the pure helper). See ask F2 for the hidden screen-reader text. |
| 6 | PENDING | The link row is in code (`TodayPanel.jsx` `.tp-more`, `Log.jsx` `openFromLink`; the workout link opens the form, so it takes two taps). A screenshot at 390 px is still owed. |
| 7 | PENDING | The grid fills by count (`index.css` `.tp-tiles` `repeat(var(--tp-n, 3), …)`). The 0/1/2/3 × 390/1440 × light/dark matrix still needs shots. Watch n = 1 at full width. |
| 8 | PASS | `grep -rn` on the three strings in `src/` finds only the banned-list in `src/utils/reelPolishRules.test.js:37`, the test that enforces the rule. There is no live copy. |
| 9 | PASS | 🔥 span and eslint-disable removed (`Dashboard.jsx` milestone diff). Exception gone from `docs/design-system.md` pattern 4 and the size-exception list, and from the `eslint.config.js` header. `npx eslint src` shows 0 errors. The only `npm run lint` error is in the git-excluded workflow file. |
| 10 | PASS | `reelPolishCopy.js` `milestoneTitle = (n) => \`${n} days logged\`` matches copy.md RP-MS-TITLE. The streak sub is `''` when today is not logged yet (RP-STREAK-SUB-MISSED), and "You're on a roll" is kept (RP-STREAK-SUB-ROLL). Test: "uses copy.md words verbatim". |
| 11 | PASS (recording optional) | `useCountUp.js`: 200 ms ease-out with no colour, size or weight change. Tests: "rolls an added entry to its exact total within 250 ms" and "starts at the old value, ends exactly on the new one by 200 ms". Snaps on a day change (test). |
| 12 | PASS | Tests: "snaps under the OS reduced-motion setting" and "snaps under the app's own reduced-motion override". |
| 13 | PASS | `useCountUp` is imported only by `TodayPanel.jsx`, and `TodayPanel` renders only in `Log.jsx`; the other matches are comments. Tests: "rolls only the Today macros: useCountUp is used by TodayPanel alone (AC 13)" and "keeps every coach screen free of haptics and rolling figures". |
| 14 | **FAIL** | There are four call lines, as designed (`Log.jsx:186`, `:1075`, `Dashboard.jsx:688`, `:690`), and the web no-op is tested (`haptics.test.js`). But `Log.jsx:186` fires on **every** error toast, and some of those are not failed saves. `design.md` §3.3 says "all of Log's error toasts are save/delete failures", and that is not true. Ask F1. |
| 15 | PENDING | `Modal … sheet tall` on Saved meals (`Log.jsx` ~:2697). The shot below 600 px is still owed. |
| 16 | PASS | `draftInputs.js` counts the `weekData` sent to the model plus a `day_complete` read for the same dates (`ClientView.jsx` `runWeeklyReport`, `runCallPrep`). Tests: "counts the rows sent to the model…" (exact line string) and "counts a 90 kcal day as a day with food but not as marked complete". |
| 17 | PASS | `BuiltFrom` and `draftInputs` are imported only in `ClientView.jsx` (coach). The line is React state (`reportInputs`, `briefingInputs`), never part of `report` text, so `sendReport` cannot send it. |
| 18 | PASS | `ux.md` §8.2 lists V1-V9 with file:line and a ruling for each. The fixes are in c5076a9 (V1-V4, V7), bb1e840 (V5, V6) and 082f7c1 (V9). V8 is deferred, with its reason (PM ruling 5). The diff matches each ruling. Pixel confirmation of V6 (hero still separates) is PENDING. |
| 19 | PASS (shot PENDING) | `featurePagesContent.js` `todayM` has `tiles: []` plus `more` (the link row). `mockKit.jsx` `Tiles` renders nothing at 0 and the `.lp-k-more` row is drawn. Test: "a new client whose coach set macros only sees no activity tiles, only the link row (reel polish AC 19)". Gia's mocks keep Cardio/Steps (their sample coach set those targets) and a blank Weight sub (deviation 5); the designer confirms on the shot. Coach-side mocks (`landingContent.js:649`) are unchanged. |
| 20 | PASS | `git diff main...HEAD -- src \| grep '^+' \| grep -E 'infinite\|gradient'` returns nothing. One glow was removed (V6). |
| 21 | PASS | The diff adds no `Pill` and no dot. Weight rendering is untouched. `BuiltFrom` is figures only (test "carries figures only: no adjective or grade"). The new client strings carry no grading word (test "puts no grading word on the client's new strings"). |
| 22 | PASS | The diff's only hits for price/trial/card are code comments ("no card, no icon"). Test "leaves billing alone (AC 22)" asserts `BILLING_ENABLED = false`. `CoachPaywall.jsx` is untouched. |
| 23 | PASS | `git diff main...HEAD --stat -- supabase` is empty. Tests and build pass. Nothing was pushed, merged or deployed (the branch has no upstream push in this round). |

## Asks (back to the engineer)

**F1 (AC 14, must fix).** The haptic error fires from `showToast` on any `'error'` toast. At least four of those are not failed saves:
- `Log.jsx:425` "Couldn't sync with Apple Health" (pull to refresh)
- `Log.jsx:763` duplicate saved-meal name (a validation message, not a failed write)
- `Log.jsx:1281` and `:1287` (AI feedback request failed)

Ask: keep the four call lines, but let these call sites opt out. For example, change the signature to `showToast(message, type, action, { haptic = true } = {})` and pass `{ haptic: false }` at those four lines. Alternatively, move `hapticError()` out of `showToast` and onto the save/delete failure branches. If you do that, update `reelPolishRules.test.js` and `design.md` §3.3 to match the new line count. In both cases, add a source-rule test that fails if `syncAppleHealth`'s catch or `getAIFeedback` triggers a haptic.

**F2 (accessibility, must fix; it contradicts build-notes deviation 4).** `todayCells.js` adds `srSub: 'No weigh-in in 14 days'` whenever `coached && !weight && !lastWeighIn`. `Log.jsx` passes `lastWeighIn: null` on every past day, so a screen reader hears "No weigh-in in 14 days" on past days too. build-notes deviation 4 says that should not happen, and the statement is untrue there. Ask: pass the "today" fact into `todayCells` (e.g. `srEmpty: isTodayView`), or send `lastWeighIn: undefined` vs `null` to tell "not today" apart from "none in 14 days". Then gate `srSub` on it and add a `todayCells` test: "a coached past day with no weigh-in has no screen-reader sub".

## Routed, not blocking

- **Marketing:** confirm the two strings without copy keys, "Log something else" (link-row group label) and "No weigh-in in 14 days" (deviation 2). Add them to `copy.md` as RP-LINKS-LABEL and RP-WEIGHT-SR-EMPTY.
- **Designer:** deviation 5 (Gia's blank Weight sub), 6 (a link toggles closed on a second tap) and 7 (no focus move when a link opens a section; ux §11 asked for it). Rule on 7 in `design-review.md`. If you want focus on the first field, that is a round-2 ask, not a blocker here.
- **Founder:** Q1-Q4 in `team-log.md` are still open. The build follows my recommended answers. Q3 (haptics) needs an iOS rebuild and a real-iPhone check, which is on the go-live list in `build-notes.md`.

## Still PENDING (screenshots)

AC 6, 7 and 15. The visual halves of 18 (V6) and 19. The full ux.md §10 matrix, including the milestone strip at `minHeight: 60px`, the n = 1 tile, Built-from at 390/1440 and with enlarged text, and the iOS app.
