# Suggested meals: sign-off

Round 3 (final) · 2026-12-03 · PM. Checked against `spec.md` rev 2 (31 criteria). Branch `feat/meal-plans` at `2195059`, worktree `/Users/jordankitio/fitlog-meal-plans`. Round 2 (at `a7bfc4f`) approved for build with the RLS suite and the screenshot matrix PENDING; this round records both and re-checks the round-3 code changes.

**Verdict: APPROVED for go-live.** 30 of 31 criteria PASS, 0 FAIL, 1 PENDING-visual (AC 16, a screenshot the cut matrix did not take; its code check passes). The cut-matrix cells and real-phone items below stay PENDING-visual for the founder's end-of-work phone pass; none of them blocks go-live. One go-live condition: **the merge into `main` is not clean** (3 conflicted files, see "Merge into main"). Going live stays the founder's call; the team does not merge, push or deploy.

## What was checked this round

| Check | Result |
|---|---|
| `npm run lint` (rerun by me at `2195059`) | exit 0: 0 errors, 7 warnings, all pre-existing `react-hooks/exhaustive-deps` (ClientView 799/811/850, CoachDashboard 198, Dashboard 337, Log 357) |
| `npx vitest run` (rerun by me) | 52 files, 602 tests, all pass (+8 `src/components/Reveal.test.jsx`) |
| `npm run build` (rerun by me) | exit 0 |
| `tests/rls/suggestedMeals.test.js` | 22/22 passed. Run by the orchestrator against LOCAL Supabase only, with `20261204000000_suggested_meals.sql` applied locally; 2026-12-04 as reported |
| Full `npm run test:rls` suite | 392 passed, 5 skipped, 0 failed (same run) |
| Visual | design-review.md Round 3 (32 screenshots, light and dark, `docs/features/meal-plans/screenshots/`, git-excluded) and Round 4 (verdict APPROVED at `2195059`). The ux.md §9 matrix (176 cells) was cut to about 30 key cells by founder decision |
| Round-3 code since `a7bfc4f` | Only `src/components/Reveal.jsx` (+ `Reveal.test.jsx`) and `src/index.css` (narrow row and skeleton 76 → 88px, `index.css:3735-3746`). Migration, `delete-account`, `Profile.jsx`, `Log.jsx`, `SuggestedMealsSection.jsx` untouched since round 2, so their round-2 evidence stands |
| `Reveal.jsx` vs `main` | Identical (`git diff main HEAD -- src/components/Reveal.jsx` is empty): V1's fix `5e661e2` is already on production as hotfix `7aff895` |
| `delete-account` vs `main` | `main` has not changed it since the merge base `4535cf4`; the branch version is `main`'s plus the two `suggested_meals` lines, so deploying it from this branch before the merge drops nothing |

## Visual findings V1 to V4 (design review Round 3), closed

- **V1 (was blocking):** the client's foods disclosure never opened. A real `Reveal` bug for any disclosure that mounts closed (also Progress Trends, photo compare, three coach disclosures). Fixed in `5e661e2`, regression test `Reveal.test.jsx` (4 of 8 fail against the old code), verified on dev and a production build; shipped to production as hotfix `7aff895`. PASS.
- **V2:** narrow coach row 88px, skeleton set to match (`6dac2d4`). **V3, V4:** ux.md budgets amended to measured values (client row 59, desktop empty 96 / one 161 / 29 rows 1,449). All PASS per design-review.md Round 4.

## Criteria

### Coach: authoring

| # | Status | Evidence |
|---|---|---|
| 1 | PASS | Code: `ClientView.jsx` `REORDERABLE_KEYS` puts `suggestedMeals` after `targets`, `COLLAPSED_DEFAULTS.suggestedMeals = false`; empty state one muted line, `SuggestedMealsSection.jsx:93-94`. Shot: `coach-1280-empty-{light,dark}.png`. Height measured 96px at 1280, not the spec's 104: the header is 30px because Add meal is a 30px button; ux.md §2/U2 amended to 96 (design-review V4). I accept 96; the spec's 104 is superseded. |
| 2 | PASS | Code: round 2 (fixed `height` + `footer`, `checkSuggestion`, test `checkSuggestion (AC 2)`). Shots: `modal-1280-add-blank-light.png`, `modal-1280-add-errors-light.png`, `modal-1280-edit-*`, `modal-375-edit-*`; frame 560 x 680 blank, filled and with three errors (design-review R3.3). |
| 3 | PASS | Round 2 evidence unchanged (`SuggestedMealModal.jsx:165-168`, `suggestedVersion` re-read). |
| 4 | PASS | Round 2 evidence unchanged; FK `on delete set null` (migration:156-158); RLS test 12 asserts logged food is untouched. Focus after delete verified by keyboard x3 (design-review R3.1 F2). |
| 5 | PASS | Round 2 evidence unchanged; tests `Suggest this meal (AC 5)`. |
| 6 | PASS | No first-run, CoachDashboard/roster or Clients-page file in `git diff main...HEAD`. |

### Coach: the compliance figure

| # | Status | Evidence |
|---|---|---|
| 7 | PASS | `loggedCounts` (`suggestedMeals.js:35-46`), tests `describe('loggedCounts (AC 7)')`. Shots `coach-1280-many-*` show "Logged 0" and "Logged 9". |
| 8 | PASS | `.sm-fig` `var(--color-text)`; at runtime computed `rgb(22, 24, 28)` light / `rgb(240, 240, 240)` dark, identical to body text, weight 400, no background or radius, no badge/dot/bar in any shot (design-review R3.1). |
| 9 | PASS | Round 2 code reading of every `nutrition_log` write in `Log.jsx` unchanged (`Log.jsx` untouched since `a7bfc4f`). |

### Client: Today tab

| # | Status | Evidence |
|---|---|---|
| 10 | PASS | Tests `day-type tags (AC 10)`, `filters by day type and by active coach`. Shot `today-375-slots-*`: Thursday ("Other days"), the Training-day shake is absent from Snack and the Greek yogurt bowl shows. |
| 11 | PASS | `INLINE_MAX = 2`. Shot `today-375-slots-*`: Lunch holds 4, shows two rows and "2 more"; "2 more" opens Saved meals scrolled to the coach group (`saved-meals-375-coach-group-*`). |
| 12 | PASS | Code `SuggestionSlot.jsx:36-75`. Shot `today-375-slots-*` (no dot, badge or tint). Disclosure: V1 fixed in `5e661e2`, foods list 27.5px tall after open, counts 1,0,1,0 over four clicks, on dev and a production build (build-notes.md Round 3); `Reveal.test.jsx`. The `hide_calories` variant is PENDING-visual (code passes: kcal dropped when `hideCalories`). |
| 13 | PASS | `logSuggestion` via `entriesFromItems` (`Log.jsx:780-798`); tests `links every row to the suggestion it was logged from`, `writes no suggestion link by default`. |
| 14 | PASS | `inlineForSlots` skips filled slots; test `a filled slot gets nothing`. Shot `today-375-slots-*`: Dinner has food logged and shows no suggestion heading. |
| 15 | PASS | Tests `visibleToClient (U8, AC 15)`. Shot `saved-meals-375-coach-group-*`: "From your coach" group, rows with `+ Log` only, all 8 coach meals including the one filtered out inline. Past-coach group PENDING-visual (code passes). |
| 16 | PENDING-visual (code PASS) | Code: with `suggestions = []` nothing new renders (test `no suggestions: nothing`; round 2 reading of the empty-day box and Saved meals button condition). No Today or Saved meals shot of a zero-suggestion client was taken in the cut matrix. |
| 17 | PASS | RLS suite run: client insert/update/delete refused (RLS test 2), 22/22. Policy SQL migration:107-135 has no client write policy. |

### Leaving a coach

| # | Status | Evidence |
|---|---|---|
| 18 | PASS | RLS tests 8 and 8b pass: former coach can neither read nor write after offboarding; client still reads. Policies require `cc.status = 'active'` (migration:95-135). |
| 19 | PASS | RLS tests 9 and 4 pass: a new coach cannot read, edit or delete a former coach's rows; cap is per `(user_id, coach_id)` (migration:68-74). |

### Data and no-regression

| # | Status | Evidence |
|---|---|---|
| 20 | PASS | Only `suggested_meal_id uuid` nullable + partial index on `nutrition_log` (migration:156-161). |
| 21 | PASS | Changed files unchanged in kind since round 2; round 3 adds `Reveal.jsx` (shared component; its fix is already on `main`) and CSS. Only edge function touched: `delete-account`. No `ios/`. |
| 22 | PASS | `items jsonb` copied foods (migration:56), `toRow` (`suggestedMeals.js:178-189`). |
| 23 | PASS | Lint, vitest, build rerun by me (table above). Count and filter tests present. The RLS cases are no longer PENDING: suite run locally, 392 passed, 5 skipped, 0 failed. |

### Legal and privacy guardrails

| # | Status | Evidence |
|---|---|---|
| 24 | PASS | No LLM, `nutrition-coach` or new function in the diff; round 3 adds none. |
| 25 | PASS | Round-3 changes add no user-facing string; test `words (AC 25)` passes. |
| 26 | PASS | Unchanged migration; caps and validator re-proved by the RLS suite. |
| 27 | PASS | `delete-account/index.ts:423-424` inside `deletions`; migration:149 grants `service_role` DELETE. The prod grant is proved at go-live by the §2c probes and the DELETE probe (step 2 below). |
| 28 | PASS | `Profile.jsx` export of `suggested_meals` unchanged since round 2. At merge it must keep both `referral` and `suggested_meals` (see below). |
| 29 | PASS | `landingContent.js`, landing and Terms not in the diff. |
| 30 | PASS | No `BILLING_ENABLED`, price, plan or subscription read in the diff. |

### Coach: reading the figure

| # | Status | Evidence |
|---|---|---|
| 31 | PASS | `figureHelp` only in the non-empty branch (`SuggestedMealsSection.jsx:97`). Shots `coach-1280-one-*` (one line), `coach-375-one-*` (2 lines, 40px, within the 48px limit); hidden in `coach-1280-empty-*`. |

**Tally: 30 PASS, 1 PENDING-visual (AC 16), 0 FAIL.**

## PENDING-visual, for the founder's end-of-work phone pass

Not blocking. From design-review.md R3.5 and earlier rounds:

- AC 16: a client with zero suggestions (Today and Saved meals look as before).
- Coach section: at cap (30 rows, cap line, disabled Add meal), load error, collapsed, tags dropped, 768 width, the rail-less phone destination row, the "Suggest this meal" control per slot.
- Editor: food search results and search error/empty, dirty-discard and delete confirm dialogs, save error, editor at 375 blank/add, dark add-modal variants.
- Client: past-coach label and group, hidden-calories variant, logging state and live-region announcement, disclosure hover/pressed (F4), VoiceOver checks.
- Contrast numbers (tokens only so far).
- **Real iPhone:** inline Log on Today, the foods disclosure opening, the tall-sheet editor, "N more" into the Saved meals modal.

## Merge into main (go-live condition)

`git merge-tree --write-tree main HEAD` reports 3 conflicts. The feature is unchanged by resolving them, but the founder (or the engineer, on the founder's say) must resolve them and rerun lint, vitest and build on the merged tree before pushing:

1. **`docs/features/BACKLOG.md`** (add/add). This branch's own commit `bc29e36` wrote a different BACKLOG. **Main's version wins** in full; drop the branch's. Then set main's row 3 to `live (<go-live date>)` and its §3 heading to "— live", with the sign-off link `[sign-off](meal-plans/signoff.md)`.
2. **`src/pages/Profile.jsx`** (export, 3 hunks). Keep both sides: the destructured `referral` and `suggestedMeals`, both queries (`supabase.rpc('my_referral')` and the `suggested_meals` read), and both payload keys `referral` and `suggested_meals`. AC 28 needs the latter; the referral feature needs the former.
3. **`src/pages/Log.jsx`** (2 areas).
   - Coach id state: `main` (first-run guidance) has `coachId` / `setCoachId`; this branch has `activeCoachId` / `setActiveCoachId`, read from the same active `coach_clients` row. Keep both setters in both places (on the no-relationship return and on the result), and keep `main`'s `setCoachId(null)` on error.
   - Empty-day block: keep `main`'s comment and first-meal content, and add this branch's `&& suggestionSlots.length === 0` to the condition. **PM ruling:** when the coach's suggestions show in empty slots, they are the client's first meal (one tap, the coach's own food), so the empty-day block and its "Log your first meal" button stay hidden. Then the toolbar's + Add food (`main` `Log.jsx:2442`, `variant={firstMeal ? 'muted' : 'primary'}`) must become `variant={firstMeal && suggestionSlots.length === 0 ? 'muted' : 'primary'}`, so the panel is never left without a primary action. Designer may revisit after the phone pass.

## Go-live checklist (founder only, in this order)

1. **Migration.** From the `feat/meal-plans` worktree, confirm first with `supabase migration list` that the only local-not-remote migration is `20261204000000_suggested_meals.sql` (`20261203000500_referral_tracking.sql` from `main` should already show as applied). Then `supabase db push` (with `--yes` once you say go live). Do not merge yet.
2. **Probes.** In the prod SQL editor, the five design.md §2c probes: grants (authenticated and service_role with DELETE, INSERT, SELECT, UPDATE; no anon), 5 permissive policies + restrictive `mfa_required`, `relrowsecurity` true, `nutrition_log` FK `confdeltype = 'n'`, `has_table_privilege('service_role', 'public.suggested_meals', 'DELETE')` and `'SELECT'` both true. Then the service-key probe `DELETE /rest/v1/suggested_meals?user_id=eq.00000000-0000-0000-0000-000000000000`: expect 204, not 401/403/404. If a grant is missing, a follow-up grant migration comes before step 3.
3. **Function.** `supabase functions deploy delete-account` from the `feat/meal-plans` worktree (its version is `main`'s plus the two `suggested_meals` lines). No other function changes.
4. **Merge** `feat/meal-plans` into `main`, resolving the three conflicts as above (main's BACKLOG wins; row reads `live`), rerun `npm run lint`, `npx vitest run`, `npm run build` on the merged tree, then push. Vercel deploys on push; do not run `vercel deploy`.
5. Smoke on gardnr.fit: as a coach, add one suggestion to a test client; as that client, see it in the empty slot, open its foods, log it; as the coach, the row reads `Logged 1 of last 14 days`.

Order matters: 1-2 before 3 (the function fails closed on a missing table); 3 before 4 so erasure covers the table from the first suggestion written.

## Not blocking, for the owners (carried)

- Engineer (nit): the "MEALS order, then oldest first" comment in `src/utils/suggestedMeals.js` sits above `focusAfterDelete` instead of `sortSuggestions`.
- Engineer (minor): `SuggestedMealModal.jsx` treats an update or delete that RLS filters to zero rows as success; add `.select('id')` and show `saveError` on an empty result.
- Marketing and architect: the two open team-log items of 2026-12-04 (name fallback and `errAmount` strings; `Modal.onBackdrop`, `useFocusTrap`, `entriesFromItems` deviations). Neither blocks go-live.

## History

- Round 1 (`bb3d5a4`, commit `f1db717`): changes requested on AC 23 (lint), fixed in `f4c9612`.
- Round 2 (`a7bfc4f`, commit `bedebd9`): approved for build; RLS suite and screenshot matrix PENDING.
- Round 3 (this): RLS suite run locally (22/22, full suite 0 failed); design review Rounds 3-4 approved; V1 fixed and already on production (`7aff895`). Approved for go-live.
