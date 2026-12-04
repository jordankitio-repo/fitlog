# Suggested meals: design review

## Round 4 (2026-12-03): Round 3 items closed

**Verdict: APPROVED.** No FAIL remains in the shot cells. The cut-matrix note stands: the ux.md §9 matrix (176 cells) was cut to about 30 key cells by founder decision; cells not shot (R3.5, F4 hover/pressed, nit, real-phone items) stay PENDING, not PASS.

| Item | Result | Evidence |
|---|---|---|
| V1 foods disclosure never opened | **FIXED / PASS** | Engineer fix 5e661e2 (`Reveal` mounts on `open \|\| lingering`, `src/components/Reveal.jsx`); verified by the engineer on dev and a production build: disclosure counts 1,0,1,0 over open/close/open/close, foods list 27.5px tall, screenshot confirmed. Same fix shipped to production as hotfix 7aff895 on main. |
| V2 narrow coach row 88 not 76 | **PASS** | Engineer set the narrow skeleton to 88px (6dac2d4), matching the measured 88 to 89px row; ux.md §2 amended to 88 (my budget arithmetic was wrong). Skeleton and row no longer differ. |
| V3 client suggestion row 59 | **PASS** | ux.md §5 amended to 59 (name line + macros line + padding + hairline cannot reach 56). No overflow or wrap; section sizes recomputed. |
| V4 desktop section budgets | **PASS** | ux.md §2 table amended to measured: empty 96, one 161, 29 rows 1,449; rows 45 to 46 (44 plus 1px hairline); Add meal header 30 (the button is 30px). Nothing jumps; skeleton row equals loaded row. |

## Round 3 (2026-12-03): runtime verification, 32 key screenshots

Product designer · Branch `feat/meal-plans` at `bc29e36` (worktree `/Users/jordankitio/fitlog-meal-plans`), app already running at `http://localhost:5201` against the local stack (migration applied). Playwright (Chromium) with throwaway `mshot-*@example.com` accounts (1 coach, 4 clients), all deleted afterwards. No code was changed.

**Scope note: the ux.md §9 matrix (176 cells) was cut to about 30 key cells by founder decision.** 32 PNGs, light AND dark for each, are in `docs/features/meal-plans/screenshots/` (git-excluded, local only). Cells not shot are listed in R3.5 and stay PENDING, not PASS. Security suite (22/22 suggested meals, 392 suite-wide) is the PM's record, not mine.

**Verdict: changes requested, 1 blocking FAIL (V1), 3 minor FAILs (V2 to V4).** Everything else in the shot cells PASSES. Round 2 fixes F1 to F5 and the nit are confirmed at runtime where listed in R3.1.

### R3.1 Round 1 and 2 items closed at runtime

| Item | Result | Evidence |
|---|---|---|
| F1 row overflow in the old 720 to 759px band | **PASS** | Viewport 1114 gives a list inner width of 740px (rail present). Narrow layout active, 0 descendant elements past the list's right edge (list right 1057, card right 1082), document scroll width 1114. Shots `coach-740band-many-{light,dark}.png`. 1280 (inner 906) and 1512 (inner 818 with rail and right-hand panel) both show the desktop grid with 0 overflow |
| F2 focus after Delete, by keyboard (row focused, Enter, Tab to Delete, Enter, Enter on the confirm) | **PASS x3** | Middle row (index 14 of 29): focus lands on the next row, "Turkey wrap", index 14 of 28. Last row (index 27 of 28): focus on **Add meal** (`data-sm-add`). Only row: focus on **Add meal**. Matches ux.md §1c in all three |
| F3 skeleton height | **PASS** | `.sm-cq .skeleton` measures 76 and 76 at 375 (phone page, container 293px), 44 and 44 at 1280 (container 906px). `loading-375-*.png`, `loading-1280-*.png` |
| 14-day figure plain text, no colour | **PASS** | Computed colour `rgb(22, 24, 28)` light / `rgb(240, 240, 240)` dark, identical to body text colour; weight 400; transparent background, radius 0; same style at "Logged 0" and "Logged 9". No badge, dot or bar in any shot |
| F4 disclosure hover/pressed, nit (VoiceOver re-announce), real-phone items | still PENDING | Not covered by the cut matrix |

### R3.2 FAILs

**V1 (blocking): the client's read-only foods disclosure never shows the foods.** On Today at 375, tapping or pressing Enter on a suggestion name flips `aria-expanded` to `true` and rotates the chevron, but the foods list is never added to the page. Four clicks in a row (open, close, open, close) never mounted `#sg-foods-*`, and `.sg-foods` is never in the DOM. React fiber inspection after the first open: `Reveal` has `open=true` but its `mounted` state is `false` (hooks `mounted=false, shown=true, wasOpen=true`), so it renders `null`. `src/components/SuggestionSlot.jsx:69` passes `open={isOpen}` to `Reveal` (`src/components/Reveal.jsx:13-39`), which starts closed here. The same symptom shows on the Progress tab's existing `TrendsPanel` (`[aria-controls^=trend-chart]`, `src/components/TrendsPanel.jsx:102`: 0 chart nodes after a click), the other place that uses `Reveal` from a closed start; Quick add on Today (which starts open) closes and reopens correctly. So this looks like a `Reveal` defect for a component that mounts closed, not something specific to this feature, but I did not find the cause by reading and did not fix it. Either way the state "disclosure open" cannot be passed: the client cannot see what is in the meal before logging it (ux.md §5). Evidence: `today-375-disclosure-{light,dark}.png` (chevron open, no foods under it). **Owner: engineer (reproduce on a production build and real phone before deciding it is dev-only; architect if `Reveal` itself is wrong). PM to decide whether it blocks go-live; I say it does.**

**V2 (minor): the narrow coach row is 88 to 89px, not 76px.** Measured at 375 (phone page) and in the 740px band: `padding 12 + name line 21 + gap 2 + slot line 20 + gap 2 + figure line 20 + padding 12 = 89`. ux.md §2 says 76px, but three lines at `--text-base`/`--text-sm` plus 24px padding cannot be less than about 88 with these tokens: the budget arithmetic in ux.md was wrong (my error). Consequence: the loading skeleton is 76px (PASS against ux.md) but the rows that replace it are 88, so the section grows 24px for two rows, and 12px per row on a long list. **Fix, either:** I amend ux.md §2 to 88px (row) and 88px (skeleton), and the engineer sets the narrow skeleton to 88 (`src/index.css:3745`); or the engineer tightens the row. I recommend the first (no visual change). Section heights on the phone page: one row 88 + help 40 (2 lines, within the 48px limit).

**V3 (minor): the client's suggestion row is 59px, not 56px** (4 rows measured at 375, light and dark). Same cause class as V2: name line + macros line + padding do not reach 56. No overflow, no wrap. Amend ux.md §5 to 59 unless the engineer prefers to trim `.sg-row` padding. Owner: designer (budget) unless trimmed.

**V4 (minor, budget only): desktop section budgets are off by small amounts.** Measured at 1280: empty 96 (budget 104), one 161 (146), 29 rows 1,449 (cap budget 1,422 to 1,442). Rows are 45 to 46px (44 plus the 1px hairline, and 29 rows vary by a pixel from sub-pixel rounding). The header is 30px tall because the `Add meal` button is 30px, not the 22px the budget assumed. No layout problem, no overflow, nothing jumps (the skeleton is the same 44px row). I will correct the ux.md §2 size table to the measured numbers (header 30, row 45, help line 28).

### R3.3 Measurements

| Item | Measured | Budget (ux.md) | Result |
|---|---|---|---|
| Horizontal overflow at 375 (coach phone page one/many, client Today, Saved meals modal, both coach modals) | document scroll width 375 on every page | none | PASS |
| Coach section, desktop row | 45 to 46px | 44 | V4 |
| Coach section, narrow row | 88 to 89px | 76 | V2 |
| Section 1280: empty / one / 29 rows | 96 / 161 / 1,449 | 104 / 146 / 1,422 to 1,442 | V4 |
| Section 1512 (rail plus right panel), 29 rows | list 818px, desktop grid, 1,449 tall | main column inner at least 760 | PASS |
| Help line at 375 | 40px (2 lines) | at most 48 | PASS |
| Editor modal at 1280x900 | 560 x 680, footer 72, top 110 | 560 x min(680, 85vh) | PASS |
| Editor modal, same frame when blank, filled, and showing three validation errors | 560 x 680 every time | fixed | PASS |
| Editor sheet at 375x812 | 375 x 747 (92%), footer 72 | tall sheet, fixed | PASS |
| Loading skeleton | 76 (375) / 44 (1280) | 76 / 44 | PASS |
| Client suggestion row | 59px | 56 | V3 |
| Saved meals modal at 375x812 | 343 x 690 | existing modal | PASS |

### R3.4 Cells shot and graded (light and dark each unless noted)

| ux.md cell | Result | Shot |
|---|---|---|
| 9a Empty 1280 | PASS. One muted line, no EmptyState, Add meal in header | `coach-1280-empty-*` |
| 9a One 1280, one 375 | PASS (help line one line on desktop, 2 lines at 375) | `coach-1280-one-*`, `coach-375-one-*` |
| 9a Many 1280 (29 rows, long names, 2 and 3 day types), many 1512 with rail and right panel, many 375 | PASS. Long names and "Training day, Other ..." truncate with an ellipsis, nothing runs past the card. First row shows hover tint only because the mouse was parked there | `coach-1280-many-*`, `coach-1280-many-full-*`, `coach-1512-many-*`, `coach-375-many-*` |
| 9a ~740px section width (old F1 band) | PASS, see R3.1 | `coach-740band-many-*` |
| 9a Loading 375 and 1280 | PASS, heights per R3.3 | `loading-*` |
| 9b Editor edit at 1280 and 375 | PASS. Header, scrolling body, 72px footer with Delete / Cancel / Save ranks; "Whey pro..." truncates at 375 with the amount field and kcal intact | `modal-1280-edit-*`, `modal-375-edit-*` |
| 9b Add blank, validation errors (light only) | PASS. Name, slot and foods errors as xs red text under each group, frame does not move | `modal-1280-add-blank-light`, `modal-1280-add-errors-light` |
| 9d Today 375: empty slot with 1 suggestion (Breakfast) | PASS | `today-375-slots-*` |
| 9d 3 or more suggestions (Lunch has 4: two rows, then "2 more") | PASS | `today-375-slots-*` |
| 9d Slot with food already logged (Dinner, one suggestion held) | PASS. No "From your coach" heading, only the logged food | `today-375-slots-*` |
| 9d Day type filter (Thursday is "Other days"): Snack holds one Training-day meal and one Rest-day or other-days meal | PASS. Training-day shake is absent, Greek yogurt bowl shows | `today-375-slots-*` |
| 9d Foods disclosure open | **FAIL (V1)** | `today-375-disclosure-*` |
| 9e Saved meals "From your coach" group, opened from "2 more" | PASS. Group heading is `.ds-colhead`, scrolled to the group, focus on the first Log (`+ Log`), all 8 coach meals listed including the one filtered out inline | `saved-meals-375-coach-group-*` |

### R3.5 Not shot (cut by founder decision), PENDING

At cap (30 rows, the cap line and disabled Add meal; the "many" client had 29), load error, collapsed, tags dropped, 768 width, rail-less phone destination row and its fact, Suggest this meal control per slot, food search results and the search error/empty region, dirty-discard and delete confirm dialogs, save error, past-coach label, hidden-calories variant, logging state and live-region announcement, the editor modal at 375 blank/add, the dark add-modal variants, and all contrast numbers (tokens only, as in round 1). Also still PENDING from round 2: F4 hover/pressed on the disclosure, VoiceOver checks, real-phone check.

### R3.6 Owed

1. Engineer: V1 (reproduce on a production build, fix `Reveal` or its use), and the narrow skeleton height if I amend V2 to 88.
2. Designer (me): ux.md size budgets to measured values (V2, V3, V4).
3. PM: decide whether V1 blocks go-live (designer position: yes).

---

## Round 2 (2026-12-04, superseded where Round 3 above re-grades a cell)

Product designer · Branch `feat/meal-plans` at `a7bfc4f` (worktree `/Users/jordankitio/fitlog-meal-plans`).

Scope: only what changed since round 1 (`cf723da..a7bfc4f`, commits `f4c9612`, `6f260fc`, `e45712e`, `a64199d`, `a7bfc4f`). Everything round 1 graded PASS and that these commits did not touch stands as graded below. Reviewed from source; no app was running and none was started, so screenshot cells stay **PENDING**, not FAIL.

**Verdict: approved from code.** F1 to F5 and the nit are fixed. No new FAIL. The screenshot matrix (ux.md §9, 176 cells) and the `npm run test:rls` suite are still PENDING because they need a running stack.

### R2.1 Round 1 findings, re-checked

| Finding | Result | Evidence |
|---|---|---|
| F1 (blocking) row overflows at 720 to 759px inner width | **PASS** | Query is now `@container (max-width: 759px)` `src/index.css:3730`. Desktop template is unchanged, so its 760px minimum (160 + 520 + 5 × 16) now equals the breakpoint: no width lands in the band where the grid cannot fit. Comment states the sum `src/index.css:3694-3696` |
| F2 (blocking) focus lost after Delete | **PASS (code)**, PENDING (runtime) | ClientView keeps the deleted id `src/pages/ClientView.jsx:377, 4697` and passes it `:4021`. The section plans the move from the pre-delete list `src/components/SuggestedMealsSection.jsx:68-75`, then focuses the next row (`data-sm-row` `:135`) or Add meal (`data-sm-add` `:101`) once the re-read drops the row `:77-84`. This matches ux.md §1c (next row, else Add meal), which is what governs, not the "or the previous one" in my round 1 fix note. Helper is tested: `src/utils/suggestedMeals.js:87-90`, `src/utils/suggestedMeals.test.js:258-271`. Ordering is sound: the trap first restores focus to the deleted row's button (still mounted), and the async re-read lands after that, so the section's move wins |
| F3 (minor) skeleton 44px at every width | **PASS** | Skeletons now sit inside `.sm-cq` (`container-type: inline-size`, `src/index.css:3702`) `SuggestedMealsSection.jsx:108-111`. 44px base `src/index.css:3749`; 76px under the same query as the rows `:3745` (specificity 0,2,0 beats the 0,1,0 base, so source order does not matter). Gap `var(--space-2)` `:3750`, same as before |
| F4 (minor) disclosure has no hover/pressed | **PASS** | Chevron walks the `.ds-disclosure` ramp: `--color-faint` at rest, `--color-text-dim` on hover, `--color-text` on press `src/index.css:3797-3801`; colour transition 140ms, same as `.ds-disclosure` `:433`. Name stays `--color-text`. Hover on a touch screen may stick until the next tap (same as every `:hover` rule in the app): PENDING real-phone check, not a FAIL |
| F5 (minor) raw spacing in new CSS | **PASS** | `.sg-head` `padding: var(--space-10) 0 var(--space-2)` `src/index.css:3777`; `.sg-foods` `var(--space-24)` `:3809`. Tokens exist (`:154, 158, 162`); values unchanged, so no visual change |
| Nit: repeat log not re-announced | **PASS (code)**, PENDING (VoiceOver) | Clears the region, then sets the string 100ms later `src/pages/Log.jsx:800-801`; live region `:2762` |

### R2.2 New observations in the changed code (none blocking)

| Item | Result | Evidence / note |
|---|---|---|
| F3 skeletons drop the `Skeleton` component for raw `.skeleton` divs | PASS | `Skeleton.jsx` only adds inline width/height to the same `.skeleton` class (`src/index.css:1904`), so shimmer, radius and reduced-motion handling are identical |
| F2 when the re-read fails | Accepted edge | Error path sets `list` to `[]` and disables Add meal, so no target is found and focus is not moved (`SuggestedMealsSection.jsx:82`). The error line's Retry is the next control a keyboard user reaches. Not worth more code in v1 |
| Comment drift in `suggestedMeals.js` | Nit, no action required | `// MEALS order, then oldest first. Never by the figure.` (`src/utils/suggestedMeals.js:83`) now sits above `focusAfterDelete` instead of `sortSuggestions`. Move it down one function next time the file is touched |
| Announce timer not cleared on unmount | Nit, no action required | `setTimeout` at `Log.jsx:801` can fire after leaving Today; React ignores a set on an unmounted component, so it is harmless |
| Lint-only commit `f4c9612` | Out of design scope | `public/coach-demo.js`, `tests/rls/twoFactor.test.js`: no UI change in the app |

### R2.3 ux.md amendments owed from round 1: done in this pass

1. §2 narrow breakpoint is now `< 760px` section inner width, with the sum; matrix note at 1512 updated to 760 (`docs/features/meal-plans/ux.md:106, 108, 434`).
2. §5 Logging: other Log buttons are disabled while one logs (accepted deviation), `ux.md:294`.
3. §2 Loading names the narrow skeleton height and the query that sets it, `ux.md:142`.

### R2.4 Still PENDING (needs a running app; not FAIL)

- ux.md §9 matrix, all 88 cells × light/dark. Priority shots from this round: 9a coach section at a section inner width of 740px (F1 band) and at 1280/1512 with the rail and side panel open; 9a Loading at 375 (76px skeleton); 9d disclosure hover/press in both themes.
- F2 at runtime: delete the middle row, the last row, and the only row; check focus lands on the next row / Add meal / Add meal, with VoiceOver.
- Repeat-log announcement under VoiceOver (iOS and macOS).
- `npm run test:rls` (needs the local stack).

### Round 1 checklist, closed

- [x] F1 `@container (max-width: 759px)`
- [x] F2 focus after Delete (next row, else Add meal)
- [x] F3 narrow skeleton 76px
- [x] F4 `.sg-disclosure` hover/pressed progression
- [x] F5 `--space-*` tokens in `.sg-head` and `.sg-foods`
- [x] Nit: re-announce an identical live-region string

---

## Round 1 (2026-12-04, superseded by round 2 above; kept for the record)


2026-12-04 · Product designer · Branch `feat/meal-plans` at `bb3d5a4` (worktree `/Users/jordankitio/fitlog-meal-plans`).

Reviewed from source against `ux.md` rev 2, `copy.md` and `docs/design-system.md`. No app was running and none was started, so every screenshot cell in ux.md §9 is **PENDING**, not FAIL. The code-checkable part of each state (tokens, guards, structure, aria, focus) is graded here.

**Round 1 verdict: changes requested.** 2 FAILs block sign-off (F1, F2). 3 minor FAILs should go in the same pass (F3 to F5). Everything else passes from source, or is PENDING until screenshots exist.

---

## 1. Founder rules and hard constraints

| Rule | Result | Evidence |
|---|---|---|
| Status is plain coloured text, never a pill with a dot | PASS | No status pill, badge or dot anywhere in the feature. The figure is plain text: `src/index.css:3727`, `src/components/SuggestedMealsSection.jsx:122` |
| Coach data cards: figures and visuals only, no interpretive sentence | PASS | Row = name, slot, days, kcal, figure (`SuggestedMealsSection.jsx:115-123`). `figureHelp` is a definition of the count, not a reading of it (PM ruling Q15), `SuggestedMealsSection.jsx:97` |
| "Logged N of last 14 days": neutral, no grade, no colour | PASS | `--color-text` at every N, `--weight-normal` (`src/index.css:3727`). Copy is the same form at 0 (`src/utils/suggestedMealsCopy.js:17`). Sort ignores the figure (`src/utils/suggestedMeals.js:84-90`) |
| Client never sees the figure (U10) | PASS | `src/components/SuggestionSlot.jsx` and the Saved meals group (`src/pages/Log.jsx:2440-2478`) render no count |
| Side panels / modals fixed-size | PASS (code), PENDING (render) | `height="min(680px, 85vh)"` `SuggestedMealModal.jsx:216`; tile `src/components/Modal.jsx` (`height` replaces `maxHeight`); phone `.is-tall` 92dvh wins at ≤600px (`src/index.css:3185` after `:3167`). Search results region fixed at 240px (`SuggestedMealModal.jsx:303`) |
| Never "meal plan / personalized / custom / prescribe" | PASS | `suggestedMealsCopy.js` verbatim from copy.md; banned-word test `src/utils/suggestedMeals.test.js`; diff grep clean |
| No medical-condition / notes field; name is the only free text | PASS | `SuggestedMealModal.jsx:220-240` |
| No AI drafting | PASS | No LLM, `nutrition-coach` or edge-function call in any new UI file |
| No raw hex, no off-ramp font size | PASS | `npx eslint` on every touched UI file: 0 errors. The `rgba` shadow in `Modal.jsx` is pre-existing |
| Weight change grey | n/a | Not in this feature |

---

## 2. FAILs

### F1 (blocking): a coach row overflows its section between 720px and 759px

`src/index.css:3704` declares `minmax(160px, 1fr) 96px 136px 88px 184px 16px` with `column-gap: var(--space-16)`. That is 160 + 520 fixed + 5 × 16 gaps = **760px** minimum. The rebuild query is `@container (max-width: 719px)` (`src/index.css:3729`). At a section inner width of 720 to 759px the grid cannot fit, and the row runs past the card by up to 40px. That breaks "nothing in the section ever grows horizontally" (ux.md §2) and the no-horizontal-scroll rule.

The numbers are mine (ux.md §2 states both). The engineer built them exactly as written. **Fix:** change the query to `@container (max-width: 759px)`. Keep the column widths. I will amend ux.md §2 ("< 720px" becomes "< 760px") in my next pass. Re-check 1280 and 1512 (rail + side panel) once screenshots exist, because either could land in that band.

### F2 (blocking): focus is lost after Delete

ux.md §1c says that after Delete, focus moves to the next row, or to **Add meal** if the deleted row was the last. Today `confirmDelete` calls `onSaved('deleted')` (`SuggestedMealModal.jsx:184`). ClientView closes the modal and bumps `version` (`src/pages/ClientView.jsx:4694`). `useFocusTrap`'s cleanup then restores focus to the element that opened the modal (`src/hooks/useFocusTrap.js`, `prevFocused.focus()`). For a delete, that element is the deleted row's `<button>`, and the re-read unmounts it, so focus drops to `<body>`. A keyboard or screen-reader user lands at the top of the page.

**Fix:** in ClientView, keep the id of the row being deleted. After the section reports the new list (`onCount`/`version`), focus `[data-sm-row]` at the same index, or the previous one, or `[data-sm-add]` when the list is empty. Both hooks already exist (`SuggestedMealsSection.jsx:77,111`).

### F3 (minor): loading skeleton is 44px at every width

`SuggestedMealsSection.jsx:85-86` always renders 44px rows. ux.md §2 Loading says 76px in the narrow layout, so the section jumps 64px when it loads on a phone or in the narrow column. **Fix:** give the skeletons a class and size them inside the same `@container` query, or render one 76px skeleton when the container is narrow.

### F4 (minor): the client's suggestion disclosure has no hover or pressed state

`.sg-disclosure` (`src/index.css:3784-3790`) carries `ds-control`, which opts it out of the blanket hover, but it defines no `:hover`/`:active` of its own. D2 requires a visible hover and a pressed state, and type-only controls use one progression. **Fix:** give `.sg-chev` the `.ds-disclosure` treatment (`src/index.css:435-436`): `--color-faint` at rest, `--color-text-dim` on `.sg-disclosure:hover .sg-chev`, and `--color-text` on `:active`. The name stays `--color-text`.

### F5 (minor): token nits in the new CSS (A3)

These are raw spacing values where a scale step exists:
- `.sg-head` `padding: 10px 0 2px` (`src/index.css:3771`) should be `var(--space-10) 0 var(--space-2)`. The values match the diary's existing heading, so this changes nothing visually.
- `.sg-foods` `padding-left: 24px` (`src/index.css:3799`) should be `var(--space-24)`.

The weight-700 eyebrow (`.sg-eyebrow`) stays. It mirrors the Log diary's existing slot heading (`src/pages/Log.jsx:2069`) until Log's layout migration, which is build-notes deviation 6, accepted.

---

## 3. Coach: Suggested meals section (ux.md §2)

| State | Result | Evidence |
|---|---|---|
| Placement after Targets; saved orders append | PASS | `src/pages/ClientView.jsx:337`; generic `mergeOrder` |
| Empty section is open (U2) | PASS | `ClientView.jsx:201` |
| Header renders while loading; 2 skeleton rows | PASS (desktop), FAIL narrow (F3) | `SuggestedMealsSection.jsx:83-87` |
| Empty: one muted `--text-sm` line, no EmptyState, Add meal in header, no help line | PASS | `SuggestedMealsSection.jsx:93-94` |
| One / many: help line under header, then rows | PASS | `SuggestedMealsSection.jsx:97`; `.sm-help` tokens `src/index.css:3696-3700` match ux (`--space-8`/`--space-12`, 20px line, muted) |
| Desktop grid declared once (A4), fixed columns but the name | PASS, but see F1 | `src/index.css:3703-3710` |
| Row = `.rep-row` button, 44px, hover `--color-surface-2`, focus ring, `ds-control` | PASS | `SuggestedMealsSection.jsx:107-114`; `src/index.css:807-830, 3708` |
| Cell tokens (name base/medium, slot+days sm muted, kcal tnum with muted unit, figure text, chevron faint 14) | PASS | `src/index.css:3712-3728`; `SuggestedMealsSection.jsx:121-123` |
| No column-header row | PASS | none rendered |
| Sort: MEALS order then oldest | PASS | `src/utils/suggestedMeals.js:84-90` |
| Narrow rebuild (3 lines, 76px, container-driven) | PASS (structure), FAIL at 720-759 (F1) | `src/index.css:3729-3744` |
| At cap: Add meal disabled + `aria-describedby`; cap line below help line; Suggest this meal disabled | PASS | `SuggestedMealsSection.jsx:75-76, 98`; `ClientView.jsx:3836-3838` |
| Load error: muted line + ghost Try again, not red | PASS | `SuggestedMealsSection.jsx:88-92` |
| Add meal disabled while loading or errored | PASS (build-notes deviation 7, accepted) | `SuggestedMealsSection.jsx:75` |
| Tags dropped → surviving names or `Every day` | PASS | `suggestedMeals.js:52-73` |
| Collapsed: standard behaviour | PASS | `collapsed`/`onToggle` passed straight through, `ClientView.jsx:4016-4017` |
| Returning coach: figure computed at view time, coach-local today | PASS | `SuggestedMealsSection.jsx:33-38`; `toLocalDateString` |
| Re-read after save keeps the list on screen (no skeleton flash) | PASS | `list` is not reset on `version` (`SuggestedMealsSection.jsx:43-60`) |
| Phone destination: utensils glyph, fact `N` / `None`, nothing while loading | PASS | `src/utils/sectionIcons.jsx`; `ClientView.jsx:2326-2328` |
| Phone page `/client/:id/suggestedMeals`, Add meal in header | PASS | generic `isVisible`; section stays mounted on phone (style-gated), so the count and cap also reach the Nutrition page |
| Help line ≤ 2 lines at 375 | PENDING | screenshot |

## 4. Coach: add / edit modal (ux.md §3)

| State | Result | Evidence |
|---|---|---|
| Fixed frame: 560 wide, `min(680px, 85vh)`; phone sheet tall | PASS (code) / PENDING (render) | `SuggestedMealModal.jsx:214-216`; `src/index.css:3167-3177, 3185` |
| Header · scrolling body · 72px footer with hairline | PASS | `.modal-footer` `src/index.css:3170-3176` |
| Body 20px, 24 between groups, 6 label→control | PASS | Modal body 16/20 + wrapper 4px = 20; `SuggestedMealModal.jsx:193, 219` |
| Add blank: title, focus in Name, Save always enabled | PASS | `:211`, `:69-73`, `:203` |
| Add pre-filled (Suggest this meal): slot, foods, name rule | PASS | `ClientView.jsx:3836`; `suggestedMeals.js:127-136` |
| Reset on every open | PASS | `SuggestedMealModal.jsx:58-66` (f72b3a6) |
| Edit: filled, Delete shown | PASS | `:29, 200` |
| Name: Field, 60 max, live `n/60` counter xs muted | PASS | `:224-239` |
| Shows under: 4 Pills, radiogroup, roving tabindex, arrows | PASS | `:242-271, 133-144` |
| Days: only when the client has day types; aria-pressed; help line | PASS | `:273-284` |
| Food search: shared call, debounce, stale guard, max 6, ↓ into results, refocus search after add | PASS | `:86-130`; `src/utils/foodSearch.js` |
| Results show `{kcal} kcal / 100 g` | PASS (build-notes deviation 8, accepted) | `:319` |
| Search loading / empty / error lines in a fixed 240px region | PASS | `:303-309` |
| Food row grid `minmax(0,1fr) 72px 40px 80px 32px`, 44px, remove IconButton | PASS | `src/index.css:3752-3757`; `SuggestedMealModal.jsx:332-359` |
| Food cap: search disabled + line | PASS | `:296-300` |
| Total: one tnum line, no bar, %, or colour | PASS | `:363-368` |
| Validation: xs error under each group, describedby, first invalid focused | PASS | `:150-160, 191, 232-233, 248, 270, 298, 343-344, 362` |
| Amount > 10,000 reuses errAmount | PASS (build-notes deviation 4, with marketing) | `suggestedMeals.js:158-162` |
| Saving: Save loading, inputs disabled, ✕/Cancel still close | PASS | `:80, 202-203`, `disabled={saving}` throughout |
| Save error replaces Delete in the footer | PASS | `:197-200` |
| Dirty dismiss: backdrop inert; ✕/Esc/Cancel → discard confirm | PASS | `:79-83, 213`; `Modal.jsx` `onBackdrop` (deviation 2, accepted) |
| Stacked confirm owns Tab/Esc | PASS (code) / PENDING (runtime) | `src/hooks/useFocusTrap.js` (deviation 3, accepted) |
| Delete confirm: `danger-solid`, body says logged meals stay | PASS | `:384-392`; `ConfirmDialog.jsx:41` |
| Footer ranks: danger sm · muted md · primary md | PASS | `:200-203`; Button default `md` |
| Focus returns to opener after Save/Cancel | PASS (code) / PENDING | `useFocusTrap` restore |
| Focus after Delete | **FAIL (F2)** | see §2 |
| Focus kept on Save after a save error | PENDING | `Button` disables itself while `loading` (`Button.jsx:210`); check that focus survives |

## 5. Coach: "Suggest this meal" (ux.md §4)

| State | Result | Evidence |
|---|---|---|
| Type-only `.ds-fixbtn`, sm, before the slot kcal, `ds-control` | PASS | `ClientView.jsx:3828-3845` |
| 44px touch target by padding cancelled with margin | PASS | `src/index.css:3761-3764` |
| Never on "Other" | PASS | `ClientView.jsx:3832` |
| Disabled at cap (+ describedby), before load, on load error | PASS | `:3837-3839` (deviation 7, accepted) |
| aria `Suggest this {slot} as a meal`, lowercase slot | PASS | `suggestedMealsCopy.js:25` |
| Fits at 375 beside eyebrow and kcal | PENDING | screenshot (no wrap fallback in code; ux math says it fits) |

## 6. Client: suggestions in Today slots (ux.md §5)

| State | Result | Evidence |
|---|---|---|
| None held: diary, empty box and Saved meals button unchanged (AC 16) | PASS | `Log.jsx:1486-1493, 2159, 2436` |
| Held, none match the day type: slot absent | PASS | `suggestedMeals.js:95-107` |
| Only in resting mode, only after the day has loaded (no pop-in) | PASS | `Log.jsx:1486`; fetched in the same `Promise.allSettled` |
| Partial / complete day | PASS | `inlineForSlots` skips filled slots |
| Day marked complete still shows rows | PASS | guard does not include `dayComplete` |
| Empty day with suggestions hides the dashed box (U5) | PASS | `Log.jsx:2159` |
| Slots in MEALS order among filled ones; same `DroppableMeal` | PASS | `Log.jsx:1489-1493, 2049-2061` |
| Heading: existing eyebrow + `From your coach`/`From a past coach` (xs, normal, muted, not uppercase) + existing `+`, no kcal | PASS | `SuggestionSlot.jsx:27-31`; `src/index.css:3769-3778` |
| Row 56px, name base/medium, macros sm muted tnum, `kcal` dropped when hidden | PASS | `SuggestionSlot.jsx:33-56`; `src/index.css:3779-3797` |
| Log = `Button action sm`, no dot/badge/tint | PASS | `SuggestionSlot.jsx:57-67` |
| Disclosure: `aria-expanded`, chevron rotate 180ms, `Reveal`, reduced motion honoured | PASS | `SuggestionSlot.jsx:43-56, 69-75`; `src/index.css:3791, 1973` |
| Disclosure hover / pressed | **FAIL (F4)** | `src/index.css:3784-3790` |
| Expanded foods: `name · amount unit`, 24px indent, read-only | PASS (F5 token nit) | `SuggestionSlot.jsx:70-74` |
| Max 2 rows, oldest first; `N more` type-only + chevron, opens modal at the coach group | PASS | `suggestedMeals.js:104`; `SuggestionSlot.jsx:79-88`; `Log.jsx:1498-1506` |
| Logging: that row loading | PASS | `SuggestionSlot.jsx:60` |
| Other rows during a log | PASS, accepted deviation | ux said "other rows stay live". The build disables them (`SuggestionSlot.jsx:61`) and `logSuggestion` already refuses a second log (`Log.jsx:781`). Disabling is the honest version of that guard. I accept it and will amend ux.md §5 |
| Logged: rows replaced by the container; focus to its expand button; polite live region | PASS (code) / PENDING (runtime) | `Log.jsx:796-807, 1773, 2756` |
| Log error: existing toast, row stays | PASS | `Log.jsx:792` |
| Log error: focus stays on Log | PENDING | the Log button disables itself while loading; check that focus is not dropped |
| Past day uses that date's day type (U3) | PASS | `dayTargets?.day_type` `Log.jsx:1487` |
| U8: active coach only; no active coach → all held, past-coach label | PASS | `suggestedMeals.js:79-81`; `SuggestionSlot` `past={!activeCoachId}` `Log.jsx:2052` |
| No dismiss, no edit/delete for the client | PASS | none rendered |

## 7. Client: Saved meals modal (ux.md §6)

| State | Result | Evidence |
|---|---|---|
| Groups: current coach, past coach, then `Your meals` only when a coach group shows | PASS | `Log.jsx:2442-2481` |
| `.ds-colhead`, first group no top margin | PASS | `Log.jsx:2449` |
| Coach rows read-only (no rename/delete), slot prefixed, existing row markup and `Log to:` picker | PASS (build-notes deviation 9, accepted) | `Log.jsx:2450-2477` |
| Hidden calories respected | PASS | `Log.jsx:2459` |
| Button shows when saved meals or suggestions exist; count is the sum | PASS | `Log.jsx:2436-2438` |
| Own-meals empty line only when suggestions but no own meals | PASS | `Log.jsx:2482-2483` |
| Opened from N more: scrolled to the group, focus on its first Log | PASS (code) / PENDING (runtime: double rAF vs the trap's own initial focus) | `Log.jsx:1498-1506` |

## 8. Accessibility (ux.md §7)

| Item | Result | Evidence |
|---|---|---|
| Coach row accessible name | PASS | `SuggestedMealsSection.jsx:113`; `suggestedMealsCopy.js:18-19` |
| Modal initial focus Name, ✕ not first | PASS | `SuggestedMealModal.jsx:69-73` |
| Radiogroup / day-chip / amount / remove labels | PASS | `:243-283, 334, 352` |
| Client slot group label, disclosure name, Log aria, N more aria | PASS | `SuggestionSlot.jsx:26, 48, 62, 83` |
| Live region once per log | PASS, with a nit: a repeat of the identical string (same meal, same slot, another day) is not re-announced. Clear `suggestAnnounce` before setting it | `Log.jsx:795, 2756` |
| Contrast: only existing tokens; no metric token as text; `--color-error` only for form errors | PASS | grep of the diff |
| Motion: no count-up or entry animation; reduced motion global | PASS | `src/index.css:1973` |
| Focus after delete | **FAIL (F2)** | |

## 9. Matrix (ux.md §9): 88 cells × 2 themes = 176 screenshots

| Block | Cells | Result |
|---|---|---|
| 9a Coach section | 29 × 2 | PENDING (code-level: F1, F3) |
| 9b Coach modal | 18 × 2 | PENDING |
| 9c Suggest this meal | 6 × 2 | PENDING |
| 9d Client Today inline | 25 × 2 | PENDING (code-level: F4) |
| 9e Saved meals modal | 10 × 2 | PENDING |

Light/dark: every new colour is a theme token (`--color-text`, `-muted`, `-faint`, `-border`, `-surface-2`, `-error`, `-primary`), so both themes are covered by construction. Still PENDING screenshots.

## 10. ux.md amendments I owe (designer, next pass)

1. §2: the narrow breakpoint is `< 760px` section inner width (F1).
2. §5 Logging: while one suggestion logs, the other Log buttons are disabled (accepted deviation).
3. §2 Loading: name the narrow skeleton height in the matrix so F3 is checkable.

## 11. Round 2 checklist for the engineer

- [ ] F1 `@container (max-width: 759px)`
- [ ] F2 focus after Delete (next row / previous / Add meal)
- [ ] F3 narrow skeleton 76px
- [ ] F4 `.sg-disclosure` hover/pressed type progression
- [ ] F5 `--space-*` tokens in `.sg-head` and `.sg-foods`
- [ ] Nit: re-announce an identical live-region string

## Round 5 (2026-12-03): Round 4 zero-row fix, runtime check

Method: throwaway coach and client on the running branch (vite on :5201, new code confirmed served). Editor opened on a suggestion, the row deleted with the service role, then Save (run A) or Delete (run B). Run A vanishes the first of three rows; run B the last. 8 runs: 375 and 1280, light and dark. Accounts removed afterwards. Screenshots (git-excluded): `screenshots/r5-save-gone-1280-light.png`, `r5-delete-gone-1280-dark.png`, `r5-save-gone-375-dark.png`, `r5-delete-gone-375-light.png`.

| Check | Result | Evidence |
|---|---|---|
| Footer shows "This meal isn't available anymore." (`coach.modal.goneError`), save and delete, 4 of 4 combos each | PASS | `SuggestedMealModal.jsx:166-192`, `:205` |
| Editor stays open, fields keep their values | PASS | name, slot, food row unchanged in all 8 runs |
| Focus after failed Delete is `#sm-cancel`, never body | PASS | `SuggestedMealModal.jsx:183`, 4 of 4 |
| After close, vanished row gone from list, no reload | PASS | 8 of 8 |
| After close, focus: next row (run A), Add meal when it was last (run B), per ux.md §1c | PASS | `SuggestedMealsSection.jsx:79-86`, 8 of 8 |
| Focus after failed **Save** | **FAIL (F6)** | `document.activeElement` is `<body>` in 4 of 4 runs |

**F6 (minor, a11y).** On a failed Save the Save button is focused, goes into `loading` (disabled), and when the error returns focus is not restored, so it falls to `<body>` while the dialog stays open. The footer error is a `role="alert"` so it is announced, but a keyboard user must Tab from the page start. Fix: after any failed save (gone or generic `saveError`), focus `#sm-save`/Save, or Cancel to match the delete path. Applies to the generic save error too, not only the gone case. Not blocking go-live; fold into the next engineer pass.

Verdict: Round 4 fix PASS for delete and for the list and focus handover; one FAIL (F6) on focus after a failed save.
