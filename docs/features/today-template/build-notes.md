# Build notes: Today redesign, Build QA fixes (2026-12-11)

Engineer. Fixes for design-verdict.md "Build QA (2026-12-11)" and marketing's
copy.md "Sheet verbs + empty day (2026-12-11)". Look-only: no feature added or
removed, no behaviour changed.

## What was built, by commit

| Item | Commit | Change |
|---|---|---|
| 1 | e7d76bf | Add food Meal label above a full-width select |
| (4, 18 prep) | b07e74c | `src/utils/todaySheetCopy.js`: every sheet submit label and the empty-day title in one module |
| 3 | 31b97fd | Workout, Steps, Weight, Measurements, Copy use the Modal `footer`, `md` buttons, primary stretches. Cancel / Delete / primary and loading kept |
| 9 | d627f07 | Measurements unit is a labelled 96px select (replaces the 24px chips and "Unit:") |
| 11 | 3b64cc4 | Move to / or into chips are `Pill`; Back is a muted `sm` Button; prompts `--text-sm` |
| 15 | 3d989f2 | Saved meals rename and delete are 44x44; rename field is plain `controlStyle` |
| 2 | b2a19a4 | `controlStyle` gets `minHeight: 44`; Add food's local 44px override removed |
| 5 | 7652a3e | Saved meals meta says kcal |
| 6 | d0d6bae | Copy macro line "33g P · 44g C · 15g F" |
| 7 | fc18de0 | Units inside the box (min, kcal, bpm, mi, in/cm); labels lose parentheses; Workout row `align-items: end` |
| 8 | e85b4a4 | Weight gets a visible label; Serving row layout, unit 96px |
| 10 | 1b99861 | Measurements: no em-dash placeholders, 8/16 gaps, not `tall` |
| 12 | 6e56578 | Select-mode name fields labelled "Meal name", buttons on their own row |
| 13 | 348ff99 | Select-mode Delete is `danger`; mixed-meal error uses `.af-error` (`--text-sm`) |
| 14 | 6f80ccf | Select bar "Select all" uses the grey `.diary-add` progression |
| 16 | 8e6bbbd | Copy "Select all" is the type-only control on a head line above the rows |
| 17 | 569b071 | Copy empty line `--text-base` muted, margin 0 |
| 4, 18 | b6f59fc | Marketing's verbs (Log/Update {thing}), Copy "Log n items" / "Log n items to {dayTitle}", past empty day "Nothing logged on {dayTitle}"; copy.md section committed |

Item 23: no change (grey fields stay).

## Files touched

- `src/pages/Log.jsx`, `src/pages/today.css`
- `src/components/ui/controlStyle.js`, `src/pages/Profile.jsx`
- `src/utils/todaySheetCopy.js`, `src/utils/todaySheetCopy.test.js` (new)
- `docs/features/today-template/copy.md`, this file

## Tests, build, lint

- `npx vitest run`: 87 files, 1156 passed, 2 skipped.
- `npm run build`: passes.
- `npx eslint src`: 0 errors, 9 warnings (all pre-existing `react-hooks/exhaustive-deps`).

## Verification

Re-shot with the designer's `qa.mjs` (copied to `qa/after/qa.mjs`, output to
`qa/after/shots`, dump `qa/after/measures.json`). Two script changes: the Add
food submit is clicked as "Log food" inside the sheet footer, and one shot was
added (`*-copy-5-pastday`, copying into Wed Dec 9). 132 shots, no failures.
`qa/after/extra.mjs` covers what the seed no longer reaches (below).

From the dump at 390, 320 and 1512: every field's label is `above`, every field
is 44 tall (Meal, Workout, Steps, Weight, Measurements, Copy Day, Meal name,
rename). Every form sheet has a footer with 39px (`md`) buttons. Saved meals
icons are 44x44. Meal chips are 30px. Select all is grey in both themes.

## Deviations

- **Item 2:** Profile's date of birth keeps its 30px height (`minHeight: 0`):
  it sits on one row with the 30px Male/Female Pills, and Profile is outside
  this redesign. Every other `controlStyle` field in the app is now 44.
- **Item 12:** the placeholders "Name this meal" / "New meal name" are dropped.
  The new label above says the same thing.
- **Item 7:** `fieldLabel` now takes a React `key` (the measurement grid used to
  pass `key` inside the style object, where React never saw it).
- **Item 17:** the Nov 1 date the QA script uses now has seeded entries, so
  the empty state was checked separately on 2025-01-01: 14px, muted, margin 0.

## Open: "Update measurements" at 320 (for marketing)

It stays on one line, but it does not fit. Beside the 88px Cancel, the primary
needs 194px and only 184px are left, so it runs 10px into the footer's right
padding (`qa/after/extra/*-320-meas-update-label.png`; the label was swapped
in the DOM because the seed has no measurement record). Copy.md says marketing
cuts this sheet's edit label if it does not fit. I have not shortened it.

## Go-live checklist

No migrations, no edge functions, no new env. Same as the branch's own
checklist in design-verdict.md. These fixes add nothing to it.

---

# Build notes: day-change motion (2026-12-11)

Engineer. Built to `day-change-motion.md` (48e930b), starting from the lead's WIP diff.

## What was built

- **Tokens (§0):** `--ease-glide`, `--ease-exit`, `--dur-exit/enter/color` in `index.css`; the same numbers exported from `src/utils/motion.js`. `--ease-roll` deleted.
- **Rail (§1):** roll `min(240+60n, 480)` ms on `--ease-glide`; union of old and new windows drawn until `transitionend`; `FAR = 7`, long jumps / calendar / Home fade out 100, cut, fade in 180; drag 1:1 in rAF with no render per move, 8px slop subtracted, 1/3 resistance past today and past a week; release projects the flick 100ms ahead (80ms velocity window), clamped to ±7, settle `clamp(px·2.5, 200, 420)`; a drag grabs the rail mid-roll where it is drawn. Distance fade is opacity only (`max(0.6, 1−0.13d)`), no scale. Wheel is a non-passive native listener, one step per 48px, at most one per 120ms, no backlog, momentum past today dropped; `overscroll-behavior-x: contain`.
- **Content (§2):** `src/hooks/useDaySwap.js`. Out 140ms, then hold until all of the day's reads land, then In 280ms (opacity 200ms). Held `min-height`, `will-change` only while animating, no stagger. Skeleton over the held content after 400ms, kept at least 300ms, 150 in / 120 out. A press during Out/Hold keeps holding; a press during In carries on from the In's current values.
- **Title (§3):** the title block, keyed on the day, fades in from `dir·8px` over 240ms.
- **Figures (§4):** the roll key is the landed day (null while loading), and `useCountUp` now shows a new key's value on the render it arrives, so nothing counts up on a day change.
- **Glyph (§5):** colour states only (rest, hover, `:active` instant in, `is-open`), with no outline, border or shadow. The keyboard well comes from an `is-kbd` class as well as `:has(input:focus-visible)`.
- **Rail focus (§6):** the chip's own edge and the selected number go green. Nothing is drawn outside the chip.
- **Reduced motion (§7):** `prefersReducedMotion()` everywhere. The rail jumps, drag stays 1:1, content is opacity only (90 / 120).
- **Keys:** Left/Down −1, Right/Up +1, PageUp/PageDown ∓7, End today, Home the earliest `nutrition_log` / `weight_log` day (fallback `profile.created_at`), which is also `aria-valuemin`.
- Should-fix items done: `days` memoised, chip has no `backdrop-filter`, `blockClick` timer cleared on unmount, the row is a fixed 576px at ≥768.

## Files touched

`src/components/today/WeekStrip.jsx`, `src/hooks/useDaySwap.js` (new), `src/hooks/useCountUp.js`, `src/utils/weekStrip.js` + test, `src/utils/motion.js`, `src/index.css`, `src/pages/today.css`, `src/pages/Log.jsx`, this file, `team-log.md`.

## Tests, build, lint

- `npx vitest run`: all pass. `weekStrip.test.js` has 27 tests (roll and settle durations, slop, resistance, velocity, flick projection, keys, wheel throttle, union windows, fade).
- `npx eslint` on the touched files: 0 errors (3 `exhaustive-deps` warnings in Log.jsx were already there).
- `npm run build`: passes.

## Verification (Playwright WebKit, `vite preview` of a demo build, maya@gardnr.demo)

402x874 and 1512x982, dark and light (glass on). Tap 1 day, a ~100px drag, Arrow keys, PageUp (7-day roll), End, Home, a calendar jump 40 days back, and a 25-event sideways wheel burst. Every frame of every roll was sampled: **0 frames with an undrawn cell** in the rail's unmasked middle, and the selected day ends centred under the chip every time. The wheel burst stayed on the page (no back navigation) and stepped at most once per 120ms. Content frames: out 1→0 and 0→±24px in about 150ms, then in from ∓24px. With requests throttled 800ms, the skeleton fades in at 410ms, holds, and crossfades out as the content comes in. Under reduced motion, opacity only, no translate, and the rail's transition stays `none`. The chip's `backdrop-filter` is `none`, and the glyph has no outline, border or shadow at rest or on focus.

## Deviations

- **WebKit date input:** WebKit fires `focus`/`blur` but not `focusin`/`focusout` on `<input type=date>`, and never matches `:focus-visible` there. The glyph uses native listeners and an `is-kbd` class instead of `:has(input:focus-visible)` alone.
- **Future days:** besides the shared fade, the number uses `--weight-normal` (B4). The spec does not mention future days.
- **§5 contrast:** not met as specified. See team-log, open for the designer.
- The matrix's 375/768/1280 widths, the third material (glass is always on for Today, so dark and light are both glass) and real-device Safari/Chrome trackpad swipes were not run. They are left for designer QA.

## Go-live checklist

No migrations, no edge functions, no new env. The two new reads (earliest `logged_date`, filtered to `user_id`) use the existing RLS. Same as the branch checklist in design-verdict.md.

---

# Build notes: day-change fix round (2026-12-12)

Engineer. Fixes from four non-author reviews (code, designer QA, PM, accessibility) on faedfda..b449982.

## What was fixed

1. **Out-of-order replies (high).** New `src/utils/dayGate.js`: every day-scoped read (entries, day complete, weight, cardio, steps, measurements) captures its day and sets state only through `dayGate.commit(day)`, which drops a reply for a day that is no longer the latest asked for. Tab return, pull to refresh and a device sync ask for the day on screen, so they land at once.
2. **Refill seen during the out-slide (medium).** `useDaySwap` holds the gate for the 140ms Out and releases it on the Out's `finished`; a read that lands earlier waits. The content's own day (`contentDate`: its targets, day type for suggestions, "Today" or not, the empty-day line) and `pageLoading` also move only once the content is hidden. The title still swaps on the press.
3. **Midnight twitch.** The rail stores `today` with its placement; when it changes, the rail re-places in 0ms and keeps no extra cells drawn.
4. **Zero-distance settle.** `place` reports whether a transition will run; when it will not (0 distance or 0ms), `settled()` runs at once.
5. **h1 focus.** The h1 stays mounted; the day key is on an inner span (and on the day-type line), so focus on the h1 survives a day change.
6. **Calendar keyboard focus.** The well is filled with `--color-primary-fill`, the glyph `--color-on-primary-fill` (both tokens exist). No ring or border. Mouse and touch stay glyph colour only.
7. **Fade floor.** `distOpacity` is `max(0.8, 1 − 0.07d)`. Edge mask kept.
8. **Today's number** is the text colour whatever is selected (rule removed).
9. **Announcement.** A visually hidden `aria-live="polite"` line carries the day's title once its content lands; not on the first load.

## Files touched

`src/utils/dayGate.js` + test (new), `src/hooks/useDaySwap.js`, `src/pages/Log.jsx`, `src/components/today/WeekStrip.jsx`, `src/utils/weekStrip.js` + test, `src/pages/today.css`, this file.

## Deviations

None from the review asks. The keyboard path on the rail is announced by the slider's `aria-valuetext` and now also by the live line (a short repeat of the day name for keyboard users only).

## Go-live checklist

Unchanged: no migrations, no edge functions, no new env.
