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
