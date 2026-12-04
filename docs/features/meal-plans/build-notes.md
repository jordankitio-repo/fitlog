# Suggested meals: build notes

2026-12-04 · Full-stack engineer. Built from `spec.md` rev 2, `ux.md` rev 2, `design.md` rev 2 and `copy.md` rev 1 (strings verbatim from §8). Branch `feat/meal-plans`, worktree `fitlog-meal-plans`. Nothing pushed, merged, deployed or applied. No vite, Supabase, sandbox or seed was started.

## What was built

- **Data.** `suggested_meals` (client-owned `user_id`, author `coach_id`), items as validated `jsonb` (the seven food keys only), `day_types text[]` + `other_days`, caps in the database (30 per client and author, name 1-60, foods 1-20, numeric bounds), owner/author fixed by trigger. RLS in the `targets` shape: client reads own always; coach reads/writes own rows only while `coach_clients.status = 'active'`; no client write policy. Own `mfa_required` restrictive policy. Explicit grants (authenticated + service_role, anon revoked). Nullable `nutrition_log.suggested_meal_id` (`on delete set null`) + partial index. Migration written, **not applied**.
- **Privacy.** `delete-account` fail-closed list erases `suggested_meals` by `user_id` and by `coach_id`. Profile `exportData` exports the caller's suggestions (client: all held; coach: what they wrote for current clients, RLS-scoped).
- **Coach (ClientView).** "Suggested meals" section after Targets (`REORDERABLE_KEYS`), open when empty with Add meal and the one-line empty state; rows with name, slot, day types / Every day, kcal and `Logged N of last 14 days` in plain `--color-text` (no colour, badge, dot or sentence); `figureHelp` line above the list when it has rows; cap line and disabled Add meal at 30; load error + Try again. Container-query rebuild of the row below 720px. Phone destination row (`None` / count) and rail item with the utensils glyph. Fixed-size add/edit modal (560 × `min(680px, 85vh)`, tall sheet on a phone, fixed footer): name with counter, "Shows under" radiogroup, day chips (absent when the client has no day types), USDA food search (shared `food-search` call, 350 ms debounce, stale guard), food rows with scaled amounts, total, inline validation, save/delete, discard and delete confirms. "Suggest this meal" on Breakfast/Lunch/Dinner/Snack slot headings of the coach's Nutrition log, pre-filling slot, foods, amounts and (single container only) the name. Nothing saves until Save.
- **Client (Log / Today).** Empty slots of the day being viewed show matching suggestions (day-type filter, active coach only, or all held with no active coach), two rows then "N more"; the name discloses foods and amounts read-only; Log is one tap through `entriesFromItems` with the link, as one logged-meal container; live-region announcement and focus to the new container. Dashed empty-day box hidden while suggestion slots stand in for it. Rows hide in select / add-food / copy modes and until the day has loaded. Saved meals modal: "From your coach" / "From a past coach" groups above "Your meals", read-only rows with the existing "Log to:" picker; button shows when either list has rows, count is the sum. Repeat carries the link; copy-from-another-day does not.
- **Shared.** `Modal` gains optional `height`, `footer`, `onBackdrop`; `useFocusTrap` yields to a dialog stacked above it.

## Files touched

New: `supabase/migrations/20261204000000_suggested_meals.sql`, `src/utils/suggestedMeals.js`, `src/utils/suggestedMeals.test.js`, `src/utils/suggestedMealsCopy.js`, `src/utils/foodSearch.js`, `src/components/SuggestedMealsSection.jsx`, `src/components/SuggestedMealModal.jsx`, `src/components/SuggestionSlot.jsx`, `tests/rls/suggestedMeals.test.js`.
Edited: `supabase/functions/delete-account/index.ts`, `src/pages/Profile.jsx`, `src/pages/ClientView.jsx`, `src/pages/Log.jsx`, `src/utils/savedMeals.js`, `src/utils/savedMeals.test.js`, `src/components/Modal.jsx`, `src/hooks/useFocusTrap.js`, `src/utils/sectionIcons.jsx`, `src/index.css`.
Not touched (AC 6, 21, 29, 30): first-run, roster/CoachDashboard, TodayPanel, Progress, grading, reports, call prep, digests, nudges, every other edge function, `ios/`, `landingContent.js`, Terms, billing.

## Test and build output

```
npx vitest run              Test Files  51 passed (51)   Tests  591 passed (591)
  (new/changed: suggestedMeals.test.js + savedMeals.test.js, 62 tests)
npm run build               exit 0, ✓ 843 modules transformed, ✓ built in ~0.4s (PWA step)
npm run lint                exit 1: 8 errors, all pre-existing and outside this diff
                            (public/coach-demo.js, tests/rls/twoFactor.test.js 'Buffer');
                            every file this branch touches lints with 0 errors
                            (only the pre-existing exhaustive-deps warnings in Log/ClientView)
npm run test:rls            NOT RUN (needs the local stack): PENDING
```

### Round 2 (2026-12-03): PM AC 23 and design review round 1

Commits: `f4c9612` lint (coach-demo.js + twoFactor.test.js only), `6f260fc` F1/F4/F5 (+ F3 CSS), `e45712e` announce nit, `a64199d` F2/F3.

```
npm run lint                exit 0: ✖ 7 problems (0 errors, 7 warnings)
                            (the 7 warnings are pre-existing react-hooks/exhaustive-deps)
npm test -- --run           exit 0: Test Files  51 passed (51)   Tests  594 passed (594)
                            (+3: focusAfterDelete in suggestedMeals.test.js)
npm run build               exit 0: ✓ 843 modules transformed. ✓ built in 239ms
npm run test:rls            NOT RUN (needs the local stack): PENDING
```

- **AC 23 lint.** `tests/rls/twoFactor.test.js` imports `Buffer` from `node:buffer`. In `public/coach-demo.js` the two `catch (e) {}` are now `catch { /* comment */ }`. The third error at line 371 was not a catch binding: it was `handleAction(act,t,e)`'s unused `e` parameter. I dropped it from the signature and from its one call site. No behaviour change.
- **F1.** The coach row rebuilds below 760px of section width (`@container (max-width: 759px)`), which matches 160 + 520 + 5 x 16.
- **F2.** After Delete, the page passes the deleted id to `SuggestedMealsSection` (`deletedId`). The section works out the next row from the list it held before the delete (`focusAfterDelete` in `utils/suggestedMeals.js`, unit-tested). Once the re-read no longer contains the deleted row, it focuses that next row, or **Add meal** if the deleted row was last. This runs after `useFocusTrap`'s return-focus, so `useFocusTrap` is unchanged. If the re-read fails, Add meal is disabled and focus is not moved. That is an edge case.
- **F3.** The loading placeholders now sit inside the section's container query (`.sm-skel`): 44px wide, 76px narrow.
- **F4.** `.sg-disclosure` chevron: faint at rest, text-dim on hover, text when pressed.
- **F5.** `.sg-head` padding is `var(--space-10) 0 var(--space-2)`, and `.sg-foods` left padding is `var(--space-24)`.
- **Nit.** `logSuggestion` clears the live region and sets the text on a later tick (100ms). Setting both in one tick would batch into no change.

Diff checks: no added user-facing string contains meal plan / personalized / personalised / custom / prescribe (a unit test walks the copy object); no LLM, `nutrition-coach` or new edge function call; no `BILLING_ENABLED`; no raw hex or raw font size added in `src/`.

Screenshots (ux.md §9 matrix, 176 shots): **PENDING**, no running app this cycle.

### Round 3 (2026-12-03): design review round 3, V1 and V2

- **V1 (blocking), fixed in `src/components/Reveal.jsx`. It was a live bug, not specific to this feature.** Reveal copied `open` into state during render (`setMounted(true)`). A Reveal that mounted closed also ran its 260ms unmount timer once, calling `setMounted(false)` on state that was already false. React skipped that no-op but left it queued at default priority. The click's render then ran at a higher priority, and the render-phase `setMounted(true)` was dropped when React replayed the queue behind the no-op. The result was `open=true, mounted=false`, which renders nothing. It needs only "mounted closed and sat idle for more than 260ms, then opened by a click", so every Reveal that starts closed was affected. StrictMode plays no part. The fix: mounting now follows the prop (`open || lingering`), and state changes only in frame and timer callbacks, with no render-phase updates. The slide (first frame at 0fr, then 1fr) and unmount-after-close are kept. The inner animation frame is now cancelled too.
  - Reproduced with Playwright (Chromium, 375px, throwaway `v1repro.*@example.com` coach and client, deleted afterwards). On the dev server (5201) and on a production build served by `vite preview` (5202), Today's foods disclosure and Progress's Trends row both did the same thing four clicks in a row: `aria-expanded` toggled, while `.sg-foods` / `.trend-chart` stayed at 0. With the fix, both counts go 1, 0, 1, 0 on dev and on a production build. The first frame measures `grid-template-rows: 0px`, and the foods ("Rolled oats · 80g") are 27.5px tall after the slide.
  - **Production is affected.** `Reveal.jsx` is identical on `main` (last changed in `4d965ea`, 2026-10-27), so every closed-start Reveal on gardnr.fit has the same bug: Progress Trends charts (`TrendsPanel.jsx:102`), Progress photos compare (`ProgressPhotos.jsx:643`), the three coach disclosures in `ClientView.jsx` (2747, 3564, 4538) and `Log.jsx:1761`. Quick add (`Log.jsx:2333`) works because it mounts open. The fix reaches them when this branch merges. A hotfix to `main` on its own is the PM's or founder's call.
  - Regression test `src/components/Reveal.test.jsx` (8 cases, with and without StrictMode): real timers, a real click event, outside `act()`. Against the old Reveal, 4 of 8 fail, including "opens after mounting closed and sitting idle past the unmount timer". All pass against the new one. The orchestrator's earlier fake-timer `act()` test passed against the broken version because `act()` flushes every update at one priority.
- **V2.** `src/index.css` narrow coach row: skeleton `.sm-cq .sm-skel` changed from 76px to 88px. I set the row's `min-height` to 88px as well so the two cannot drift apart. That changes nothing on screen, because the content is already 88 to 89px. The designer amends ux.md §2.
- V3 and V4 are budget amendments for the designer. No code change.

```
npm run lint                exit 0: 0 errors, 7 warnings (pre-existing exhaustive-deps in
                            ClientView, CoachDashboard, Dashboard, Log)
npx vitest run              Test Files  52 passed (52)   Tests  602 passed (602)
npm run build               exit 0: ✓ 843 modules transformed. ✓ built in 223ms
```

### Round 4 (2026-12-03): signoff.md "Not blocking", engineer items

- **Zero-row update and delete.** PostgREST reports an update or delete that matched no row as success, so the editor closed as if it had saved when the meal was already deleted, the coaching relationship had ended, or RLS hid the row. The writes moved to `saveSuggestion` / `deleteSuggestion` in `src/utils/suggestedMeals.js:204-231`. Update and delete now end in `.select('id')`, and `writeOutcome` maps an empty result to `'gone'`. Insert is unchanged: an RLS refusal there already returns an error. The editor (`src/components/SuggestedMealModal.jsx:166-192`) shows the footer save-error line with a new key, `coach.modal.goneError` ("This meal isn't available anymore."). The key is added to copy.md and the copy map, and raised to marketing in team-log. Fields keep their values. The editor then calls `onGone(id)`. The page (`src/pages/ClientView.jsx:4701-4705`) bumps the section's version so the list re-reads and the vanished row leaves. It also sets `deletedId`, so focus follows ux.md §1c once the editor closes: the next row, or **Add meal** if the vanished row was last. `SuggestedMealsSection` takes `holdFocus` (the editor's open state) and holds that focus move until the editor closes (`src/components/SuggestedMealsSection.jsx:79-86`). The move never pulls focus out of an open dialog. After a failed delete, the error line takes Delete's place, so focus goes to Cancel (`#sm-cancel`) instead of falling to the page.
- **Comment.** "MEALS order, then oldest first" now sits above `sortSuggestions` (`src/utils/suggestedMeals.js:91`).
- Tests: `src/utils/suggestedMeals.test.js` +8 cases (`writeOutcome`, `saveSuggestion`, `deleteSuggestion`), including zero-row update → `'gone'` and zero-row delete → `'gone'`. They use a fake client that records the query chain.
- Not checked at runtime. No app was running, and starting one was out of scope. The focus hold and the re-read are covered only by reading the code.

```
npm run lint                exit 0: 0 errors, 7 warnings (pre-existing exhaustive-deps)
npx vitest run              Test Files  52 passed (52)   Tests  610 passed (610)
npm run build               exit 0: ✓ 843 modules transformed. ✓ built in 247ms
```

### Round 5 (2026-12-03): design review round 5, F6

- **F6, focus after a failed save.** Save had focus, went into loading (disabled), and the browser dropped focus to `<body>`. Nothing gave it back while the dialog stayed open on the error line. This happened after every failed save: `'gone'`, `'cap'` and the generic save error. `save()` in `src/components/SuggestedMealModal.jsx` now waits one animation frame after a failure, so Save has rendered out of loading. It then focuses Save (new id `sm-save`) if Save is enabled, otherwise Cancel (`#sm-cancel`). If focus is already on something other than `<body>` (the user moved it), it is left alone. The failed-delete path is unchanged: focus goes to Cancel straight away.
- Test: `src/components/SuggestedMealModal.test.jsx` (jsdom, 5 cases). Covers `'gone'`, `'cap'` and `'error'` returning focus to Save, focus the user moved being left alone, and a failed delete still focusing Cancel. Against the old component, the 3 save cases fail.
- Live (Playwright, Chromium, dev server on 5201, 1280px and 375px). A throwaway `f6focus-*@example.com` coach and client were created and deleted afterwards. The coach opened a suggestion, the row was deleted with the service role, and the coach pressed Save. The error line read "This meal isn't available anymore." and `document.activeElement` was `BUTTON#sm-save` at both widths, not `<body>`.

```
npm run lint                exit 0: 0 errors, 7 warnings (pre-existing exhaustive-deps)
npx vitest run              Test Files  53 passed (53)   Tests  615 passed (615)
npm run build               exit 0: ✓ built in 258ms
```

## Deviations (each minimal)

1. **`entriesFromItems` writes `suggested_meal_id` only when given**, not `null` by default (design.md §1). Every other caller then sends exactly the columns it did before, so saved-meal logging keeps working even if the frontend ships before the migration. Same for Repeat (`...(e.suggested_meal_id ? {...} : {})`).
2. **`Modal` gains `onBackdrop`** as well as `height` and `footer`. design.md A10 said backdrop keeps calling `onClose`; ux.md §3 says a backdrop click does nothing while dirty. I followed ux.md with one optional prop; every existing caller is unchanged.
3. **`useFocusTrap` now ignores keys while focus is inside another `aria-modal` dialog.** Without it, the discard/delete `ConfirmDialog` over the editor had Tab pulled back into the editor and Esc closing both. Applies app-wide; no existing behaviour changes for a single dialog.
4. **Amount above 10,000** (the database bound) shows `coach.modal.errAmount` ("Enter an amount above 0."), the only amount string in copy.md. A scaled food over 5,000 kcal is refused by the database and shows `coach.modal.saveError`. Raised to marketing in team-log.
5. **Name fallbacks** when the client has no name on file: `figureHelp` uses "your client", the delete body "Your client". Not in copy.md; raised to marketing.
6. **Client slot heading** reuses the Log diary's existing eyebrow (700, 0.06em) so a suggestion slot reads like a filled one (ux.md §5 "unchanged"); the "From your coach" label is `--weight-normal`. The disclosure uses `Icon right` rotated, not the ▸ text glyph the logged-meal row still draws (D4).
7. **"Suggest this meal" is disabled until the section has loaded** (count unknown), and on a section load error, as well as at the cap.
8. **Search result meta** reads "{kcal} kcal / 100 g" (a number with units, per the client search), not copy.
9. **Saved meals coach rows** reuse the existing saved-meal row markup in that modal (its pre-existing inline styles), minus rename and delete, so the two groups look the same.
10. The client fetch of `suggested_meals` runs for every signed-in role (RLS returns only the caller's rows). A former client whose role changed still sees what they hold.

## Go-live checklist (copied from design.md §9, founder only)

1. Do not merge yet. Apply the migration to prod: `supabase db push` (works with `--yes` once you say go live). One migration: `20261204000000_suggested_meals.sql`.
2. Run the design.md §2c probes in the prod SQL editor (grants: authenticated + service_role with DELETE/INSERT/SELECT/UPDATE, no anon; 5 permissive policies + `mfa_required`; RLS on; FK `confdeltype = 'n'`; `has_table_privilege('service_role', ..., 'DELETE')` and `'SELECT'` both true) and the service-key `DELETE /rest/v1/suggested_meals?user_id=eq.00000000-0000-0000-0000-000000000000` probe (expect 204). If a grant is missing, add a follow-up grant migration before continuing.
3. Deploy the one changed function: `supabase functions deploy delete-account`. No other function changes.
4. Merge `feat/meal-plans` to `main` (Vercel deploys on push; do not run `vercel deploy`).
5. Smoke on gardnr.fit: as a coach, add one suggestion to a test client; as that client, see it in the empty slot and log it; back as the coach, the row reads `Logged 1 of last 14 days`.
6. Optional, any time: `npm run test:rls` locally to clear the PENDING RLS cases.

Order matters: 1-2 before 3 (the function fails closed on a missing table); 3 before 4 so erasure covers the table from the first suggestion written.

Real-iPhone pass (end of project): inline Log on Today, the tall-sheet editor, "N more" into the Saved meals modal.
