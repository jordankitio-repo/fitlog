# Reel polish: design review

## Round 2 (2026-12-09, at 82debb5)

Owner: designer. I re-checked only what changed since round 1 (07a2761, e1c3eb8, e24e12e, 82debb5), from the code, against `ux.md` and `docs/design-system.md`. Skills used: `gardnr-design` and `frontend-a11y` checks done by hand. No app is running and I did not start one, so anything visual is still **PENDING**. I re-ran `src/utils/todayCells.test.js` and `src/utils/reelPolishRules.test.js`: 2 files, 20 tests, all pass.

**Verdict: approved.** Both round-1 FAILs are fixed, and nit 1 is resolved by the PM's AC 14 ruling. There is one new nit, which does not block. The §10 matrix and every visual cell stay PENDING until the shoot runs.

| Round-1 item | Result | Evidence |
|---|---|---|
| **F1** Screen-reader "No weigh-in in 14 days" was untrue on past days and after a failed read | **PASS** | `src/utils/todayCells.js:68` now needs `coached && !weight && isToday && recentWeight === false`. `src/pages/Log.jsx:1606-1608` passes `isToday: isTodayView` and `recentWeight: recent?.weight ?? null`. `recent.weight` comes from `has(w)` at `Log.jsx:550`, `:563`: `true` or `false` only on a clean read, and `null` on an error. Before the read runs, `recent` is `undefined`, which also gives `null`. Solo users never get the text, because `coached` is false. The new tests cover a past day, a failed read, a read that has not run and a weigh-in found (`todayCells.test.js:72-87`). |
| **F2** / V1: report preview had an invisible fill and an unexplained indent | **PASS (code)**, PENDING shot at 1440 and 390 | `src/index.css:2239` is now `.cv-report-preview { padding: 0; }`, with no fill and no radius. The prose sits flush with the "As {name} will see it" label (`ClientView.jsx:3344`) and the Subject field, inside the single `--color-bg` well (`ClientView.jsx:3313`). There is no card inside a card. This matches ux §8.2 V1 as amended. |
| Nit 1: error tap went beyond failed saves | **Resolved** (PM ruling, AC 14) | `Log.jsx:186-188` takes `{ haptic = true }`. The four toasts that are not failed writes opt out: Apple Health pull at `:426`, duplicate saved-meal name at `:764`, and the two AI-feedback failures at `:1282` and `:1288`. Every other `'error'` toast on Today (`:218` to `:1561`) is a failed save, delete, move or undo. The grep still finds exactly four haptic call lines (`Dashboard.jsx:688`, `:690`; `Log.jsx:187`, `:1076`). `design.md` §3.3 is updated. In round 1 I leaned towards keeping the tap on the duplicate-name check. The PM ruled the other way, and haptics scope is the PM's call, so I accept it. |
| Nits 2-5 | Unchanged, still open for their owners | Not in this diff |

### New nit (does not block)

6. **The landing mock no longer matches the app's report preview.** `src/pages/landing.css:443-446` (`.lp-rd-body`) keeps a `#1a1a1a` fill, an 8 px radius and 14/16 px padding inside the `#141414` mock well (`:421-422`). The app's preview now has no fill and no padding. Since V5 was meant to keep the mock true to the app, the mock should drop `background`, `border-radius` and `padding` so the lines sit flush under the label. This is not a founder-rule breach: it is a borderless tint in a marketing mock, and my own ux V5 told the engineer to keep it. The engineer can fix it in the next pass. I am amending ux §8.2 V5 to say so.

### Still PENDING (screenshots or recordings, not started by me)

- V1 after F2, at 1440 and 390, light and dark.
- The §10 minimum shoot set from round 1 (items 1-7), unchanged.
- VoiceOver on a real iPhone, as part of the founder's end-of-work pass: (a) today with no weigh-in in 14 days reads "Weight, no weigh-in in 14 days"; (b) a past day with no weigh-in reads only "Weight, —"; (c) no error tap on the Apple Health sync failure or the duplicate saved-meal name.

---

# Round 1 (kept for the record)


Owner: designer. Reviewed 2026-12-09 on `feat/reel-polish` at 9924f9e, against `ux.md`, `spec.md` rev 2, `copy.md`, `build-notes.md` and `docs/design-system.md`. Skills used: `gardnr-design` (design-system.md read first), `frontend-a11y` checks done by hand (focus, names, contrast, motion). `webapp-testing` was not used because no app is running, and I am not allowed to start one.

Method: I read the code (`git diff main -- src` plus the surrounding code). Every claim cites file:line on this branch. Anything that can only be confirmed by a screenshot or recording is **PENDING**, not FAIL.

**Verdict: changes requested.** There are 2 FAILs. Both are small, and one is my own mistake in `ux.md`. There are 5 nits, and everything visual is PENDING.

---

## FAIL (fix before round 2)

| # | Where | What is wrong | Fix |
|---|---|---|---|
| F1 | `src/utils/todayCells.js:64`, fed by `src/pages/Log.jsx:1604` | The screen-reader text "No weigh-in in 14 days" is added whenever `coached && !weight && !lastWeighIn`. `Log.jsx` passes `lastWeighIn = null` on **every past day**, and also passes null when the 14-day weight read **failed**. Example: a coached client with a weight goal steps back to Dec 3, which has no weigh-in. VoiceOver reads "Weight, no weigh-in in 14 days" even though they weighed in on Dec 1. That is untrue, and it contradicts both build-notes deviation 4 and ux §3 ("rendered only in the empty case", today only). | Pass an explicit flag, e.g. `noRecentWeighIn: isTodayView && recent?.weight === false`, and add `srSub` only when that flag is true. On a past day, or after a failed read, there is no hidden text. Add a unit test for the past-day case and the failed-read case. |
| F2 | `src/index.css:2238-2241` (`.cv-report-preview`), inside the well at `src/pages/ClientView.jsx:3313` | V1 as I wrote it in ux §8.2 was wrong. The preview now uses `--color-bg`, but the box it sits in is already a `--color-bg` well. So the fill can't be seen, and what is left is a 16/20 px indent with no visible edge. The prose sits inset from the Subject field and from the "As {name} will see it" label for no visible reason. | Drop the fill and the padding: `.cv-report-preview { padding: 0 }`, and delete `background-color` and `border-radius`. The prose then lines up with the label and the field, the label marks where the preview starts, and there is still no card inside a card. I have amended ux §8.2 V1 to say this. Re-shoot at 1440 and 390 (PENDING). |

---

## Per section of ux.md

### §1 Today activity tiles

| Check | Result | Evidence |
|---|---|---|
| Coached client sees only the tiles the coach turned on, or that have recent or same-day entries. Solo users see all three. | PASS | `src/utils/activityVisibility.js:21-29`, `Log.jsx:1585-1588` |
| Fail open: a failed read shows the tile | PASS | `activityVisibility.js:20` (`null` → shown), `Log.jsx:551` (`has()` returns null on error) |
| The row fills by count, with no gap where a tile was | PASS (code), PENDING shot | `TodayPanel.jsx:143`, `index.css:2707` |
| n = 0: no tile row rendered | PASS | `TodayPanel.jsx:142` |
| Text enlarged: one per row, and the grown rule still wins | PASS | `index.css:2708` comes after `:2707`, same specificity |
| A tile is never rendered and then removed. The panel waits under the skeleton. | PASS (code), PENDING shot for skeleton-to-panel jump | `Log.jsx:1591-1592`, `:2059`. The skeleton is the existing 200 px block, not "macros only" as ux §1 says. I accept this because it is the same skeleton the page already had. Watch for the jump at n = 0. |
| Weight tile height is held when the sub is empty | PASS (code), PENDING shot | `index.css:2738` `min-height` on `.tp-tile-foot` |
| Tokens: no new colour, size, radius or shadow | PASS | the diff adds only `--tp-n` and `min-height` |
| States: loading / empty / partial / complete / error / returning / text-grown / dismissed | PASS in code for every row. Visual PENDING. | as above. "Returning, first entry just saved" re-reads through `bumpRecent()` at `Log.jsx:1400`, `:1451`, `:1513` |

### §2 Link row

| Check | Result | Evidence |
|---|---|---|
| Only the hidden tiles are listed, in fixed order | PASS | `Log.jsx:1608-1612` |
| `role="group"` + label, `<button>`s, no "·" in the DOM | PASS | `TodayPanel.jsx:147-160` |
| `aria-expanded` and `aria-controls` match the tiles | PASS | `TodayPanel.jsx:153-154` |
| Style: `--text-sm`, medium weight, muted, underlined, 44 px, gaps 4/16, no card, border or icon | PASS | `index.css:2743-2748` |
| Hover goes to text-dim, pressed to text, focus shows a 2 px primary ring with a 2 px offset | PASS | `index.css:2749-2751` |
| Contrast: muted is 5.20 to 5.81:1, faint is not used | PASS | token `--color-muted` |
| "Log a workout" opens the form already expanded, so logging takes two taps (AC 6) | PASS (code), PENDING shot | `Log.jsx:1615-1618`, form at `:2145` |
| Second tap closes the section (deviation 6) | Accepted: matches how the tiles behave | `Log.jsx:1616` |
| Copy matches `copy.md` §3 | PASS | `src/utils/reelPolishCopy.js:6-13` |

### §3 Weight sub-line

| Check | Result | Evidence |
|---|---|---|
| `Last {date}` on today only, and empty on other days | PASS | `todayCells.js:41`, `Log.jsx:1604` |
| Coached client never sees "Not logged"; solo users unchanged | PASS | `todayCells.js:41` |
| Sub is grey, never green or red, never rolls | PASS | `TodayPanel.jsx:99-101` (success tone only for `At goal`); no `num` on activity cells |
| Hidden SR text only in the true empty case | **FAIL (F1)** | `todayCells.js:64` |
| Date is US `shortDate` | PASS | `todayCells.js:2`, `src/utils/dateHelpers.js` (deviation 1 accepted) |

### §4 Milestone card

| Check | Result | Evidence |
|---|---|---|
| One line `{n} days logged`, no glyph, no second line | PASS | `Dashboard.jsx:1153-1155`, `reelPolishCopy.js:16` |
| Padding 8/8/8/20, 60 px minimum, centred, 44 px dismiss fits | PASS (code), PENDING shot | `Dashboard.jsx:1143-1144` |
| Always-dark frame unchanged, text `#34d399` | PASS | `Dashboard.jsx:100`, `:1153` |
| The `eslint-disable`, the emoji exemption and the design-system exception are gone | PASS | the diff removes them from `Dashboard.jsx`, `eslint.config.js:17-19` and `docs/design-system.md:61-65`, `:164-171` |
| "Log today to keep it" is gone; "You're on a roll" is kept per `copy.md` RP-STREAK-SUB-ROLL | PASS | `Dashboard.jsx:240` |
| No identity or streak-loss strings left in `src/` (AC 8) | PASS | grep returns nothing outside tests |

### §5 Saved meals sheet

| Check | Result | Evidence |
|---|---|---|
| `Modal sheet tall`, not `height=` | PASS | `Log.jsx:2697` |
| Phone height is 92dvh; desktop stays the content-sized tile | PASS (code), PENDING shot (AC 15) | `index.css:3209-3210` |
| Reduced motion neutralises the rise | PENDING recording | global rule, `src/utils/motion.js` |

### §6 "Built from" line

| Check | Result | Evidence |
|---|---|---|
| Above the call-prep brief, the report preview and the editor; coach only | PASS | `ClientView.jsx:3306`, `:3332`, `:3343` |
| Muted `--text-xs`, 1.5 line height, no box or icon | PASS | `index.css:2244` |
| Segments never break inside themselves; separators are `aria-hidden` | PASS | `BuiltFrom.jsx:12-21`, `index.css:2245` |
| Check-in segment drops only when text is enlarged, and its separator goes with it | PASS | `index.css:2246`. The separator lives in the segment before it, so the line reads "...complete · 2 weigh-ins" |
| Figures only; singular and zero forms per copy.md | PASS | `draftInputs.js:27-35` (deviation 3 accepted: the noun follows `d`) |
| Counts come from the same `weekData` sent to the model, and nothing new is sent | PASS | `ClientView.jsx:1786`, `:1971` |
| Never on a client screen (AC 17) | PASS | the only import is in `ClientView.jsx` |
| 2 lines at 390, 1 at 1440 | PENDING shot |  |

### §7 Rolling totals and haptics

| Check | Result | Evidence |
|---|---|---|
| Only the four macros roll, over 200 ms ease-out, with no colour change | PASS | `useCountUp.js:10-12`, `TodayPanel.jsx:28-31`, `:54` |
| Snaps on first paint, on date change and under reduced motion (OS or the app override) | PASS | `useCountUp.js:21-32`. On a day step the page goes back to the skeleton (`Log.jsx:392`), so the panel remounts and snaps. |
| `aria-label` uses the final values | PASS | `TodayPanel.jsx:133` (built from `value`) |
| Haptics: exactly four call lines | PASS | `Log.jsx:186`, `:1075`; `Dashboard.jsx:688`, `:690` |
| Roll feel | PENDING recording |  |

### §8 Reel-5 fixes

| # | Result | Evidence |
|---|---|---|
| V1 | **FAIL (F2)**: the border is gone, but the fill now matches its well | `index.css:2238-2241` |
| V2 | PASS | `CoachDashboard.jsx:1158-1163` |
| V3 | PASS | `ClientView.jsx:136` |
| V4 | PASS. Uses `Button muted sm`; "Copied" keeps the success colour through a style override | `CoachDashboard.jsx:1211-1226` |
| V5 | PASS | `landing.css:443-447` |
| V6 | PASS (code), PENDING shot that the hero still separates from the page | `landing.css:269-275` |
| V7 | PASS | `index.css:3014`, `:3029` |
| V8 | Deferred to billing go-live (PM ruling 5) | not touched, correct |
| V9 | PASS | see §4 |
| AC 20: no new `infinite` or gradient | PASS | the grep in build-notes returns nothing |

### §9 Website mocks

| Check | Result | Evidence |
|---|---|---|
| `todayM`: no tiles, link row shown | PASS (code), PENDING shot at 390 and 1440 | `featurePagesContent.js:619-620`, `mockKit.jsx:213`, `:243-245` |
| The mock tile row fills by count | PASS | `mockKit.css:339`, `mockKit.jsx:216` |
| Link-row mock: 13 px, `#888`, underlined, spans | PASS | `mockKit.css:341-342` |
| Gia's mocks keep all three tiles, with Weight's sub blank (deviation 5) | **Accepted.** A coached client never sees "Not logged", and her coach set a goal, so a blank sub is the honest state. PENDING shot to check the blank tile does not look broken in the mock. | `featurePagesContent.js:348`, `:373`, `:376` |
| No pricing change | PASS | none in the diff |

### §11 Accessibility

| Check | Result | Evidence |
|---|---|---|
| Focus order: macros, then tiles, then link row, then sections (DOM order) | PASS | `TodayPanel.jsx:129-161`, then sections from `Log.jsx:2122` |
| Focus moves to the first field when a section opens from a link (deviation 7) | **Accepted as built, and ux amended.** The tiles do not move focus, and the links follow the disclosure pattern (`aria-expanded` with the content after it in DOM order). Moving focus from one opener and not the other would be inconsistent, so I withdraw the ask. | `Log.jsx:1615-1618` |
| After the first save the link row unmounts but focus is not lost | PASS: focus is on the form's save button, not on the link | `Log.jsx:2167-2170` |
| Screen-reader names: group label, links, built-from | PASS (labels per deviation 2, pending marketing) | `reelPolishCopy.js:13` |
| Weight empty read-out | **FAIL (F1)** |  |
| Contrast | PASS on tokens, as measured in ux §11 |  |
| Motion: reduced motion honoured; no new loop | PASS | `useCountUp.js:31` |

### Founder rules (AC 21, 22)

- Status is plain coloured text, never a pill or dot: PASS, nothing added.
- Weight change grey: PASS.
- Coach data cards carry figures only: PASS. Built-from is figures only, and `reelPolishRules.test.js` blocks grading words.
- Today vs goals, Progress for trends: PASS. Nothing moved between the tabs.
- No price, trial or card copy, and billing stays off: PASS.

---

## Nits (no block; owner decides)

1. **Error haptic is wider than "failed save"** (`Log.jsx:186`). Every error toast taps, which includes the duplicate-name check (`:763`), an Apple Health sync failure (`:425`) and the AI food-parse errors (`:1281`, `:1287`). I'd keep the duplicate-name tap. The PM should decide whether a sync or parse failure should tap. Engineer owns the change.
2. **`cardioExpanded` stays true** when the link closes the Workouts section (`Log.jsx:1615-1618`). It is harmless today, because the tile is hidden whenever the link shows. Reset it on close if this is touched again.
3. **`!important` on `.lp-k-more` margin** (`mockKit.css:341`) beats a `.lp-k p` rule. A more specific selector would be cleaner.
4. **First-paint wait for coached clients.** The skeleton now waits for targets, then the target lookup, then the 14-day reads (`Log.jsx:2059`). PENDING: time it on a real phone. If it is over about 300 ms, start the weight read in parallel with the targets read.
5. **Marketing** needs to confirm the two screen-reader strings "Log something else" and "No weigh-in in 14 days" (deviation 2). Add them as keys to `copy.md`.

---

## §10 matrix: status of every cell

Every cell is **PENDING**: no app is running, and starting one is not allowed. The code-level rule for each cell is checked above. These rows have a code-level FAIL that the shot will also show: "Weight sub, past day" (F1, screen-reader only, so the shot alone will not catch it; use VoiceOver) and "Reel-5 fixes V1" (F2).

Minimum set to shoot first (ux §10), all PENDING:
1. Today n = 0, 1, 2, 3 at 390, light and dark (8)
2. Milestone 30 at 390, light and dark (2)
3. Saved meals sheet at 390, dark (1)
4. Built-from at 390 and 1440, dark (2)
5. `todayM` mock at 390 (1)
6. V1 after F2, at 1440 and 390 (2)
7. iOS app: Today n = 0 and n = 3, plus the haptics on a real iPhone. This is in the founder's end-of-work real-phone pass.

## Deviations ruled

1 accepted, 2 accepted pending marketing, 3 accepted, 4 the intent is accepted but the code does not do it (F1), 5 accepted pending shot, 6 accepted, 7 accepted with ux amended, 8 accepted.
