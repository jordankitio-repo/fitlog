# First-run guidance: build notes

Owner: engineer. Branch: `feat/first-run-guidance`. Built 2026-12-03 from `spec.md` rev 2, `ux.md`, `design.md` rev 2 and `copy.md` rev 2. Nothing pushed, merged or deployed. Built solo: the feature is five front-end files, so no ICs were staffed.

## What was built

**Coach setup card** (`SetupCard.jsx`, wired into `CoachDashboard.jsx`).
- Three rows (photo, invite, first log) in a `Panel density="compact" flush` with `Row cols="minmax(0, 1fr) 112px"`. The header shows "Get set up", a muted `.tnum` "{done} of 3 done" (`aria-live="polite"`) and a ghost "Hide".
- Done rows show "Done" as plain `--color-success` text at normal weight, and the row title dims to `--color-text-dim`. Open rows show the action (muted "Add photo", or primary "Invite" while the invite step is open), or nothing for row 3, plus an `sr-only` "Not done". There is no pill, dot, Badge, icon or tooltip.
- Derivation is pure (`deriveSetupSteps` in `src/utils/firstRun.js`) and runs on every render from `profile.avatar_url`, `pendingInvites`, a new head-only `invitedCount` (pending + accepted), `clients` and `clientStats[].daysSinceLog`. "All done" is derived, so nothing is stored when it completes.
- Render gate: `!loading && (clients.length > 0 || (invitesLoaded && invitedCount !== null))`. `invitesLoaded` is set in a `finally` of `fetchPendingInvites`. `fetchPendingInvites` also refreshes the count, so mount, tab return, single send and "Invite a list" (`onSent`) all keep it fresh. `cancelInvite` refetches the count, so cancelling the only invite reopens step 2.
- Placement: with zero clients the card replaces `EmptyState`, which comes back unchanged when the card is hidden. With clients, the card is the first child of the list column, above the lensbar, with `marginBottom: var(--space-12)`.
- Hide: writes `gardnr:setup-hidden:<uid>` to `localStorage` inside try/catch, then focuses the list column (`ref`, `tabIndex={-1}`).
- Actions: "Add photo" navigates to `/profile/account`. "Invite" calls the existing `focusInvite`, so there is still only one invite form.

**Invite next-step line** (`CoachDashboard.jsx`). A new `inviteSentTo` state drives one muted `--text-sm` line inside the existing `{inviteLink && …}` block. It sits after "Invite emailed to …" and before the share label: `invite.next` when the email went out, `invite.next.emailFailed` (naming the address) when it did not. Toasts, link and Copy are unchanged.

**Client first meal** (`Log.jsx`).
- `everLogged` comes from the existing `fetchFrequentFoods` query, which now also selects `import_id` and orders own rows first (`import_id` nulls first, then `created_at desc`) before the 300 limit. No new query. `null` while loading or on error.
- `isFirstMeal({ everLogged })` is true only for `false`. In that state the empty-diary block keeps its icon and heading, drops the "Search a food or scan a barcode." line, and shows a primary `md` "Log your first meal" button. For a coached client it also shows the coach line.
- The toolbar "+ Add food" steps down to `muted` in that state. Both buttons call one new `openAddFood()`.
- Coach line: `loadHideCalories` now also selects `coach_id`. While the first-meal state holds and a coach exists, one `profiles.full_name` read runs (the same read onboarding makes). The line waits for that read to settle, so it never swaps fallback → name. Solo users never see it.

**Measurement.** `activation.sql` is read-only, with three statements: coach signup → first invite, client join → first own meal, and a summary of rates. The 60-minute window is a constant in each statement's `params` CTE.

## Files touched

- `src/utils/firstRun.js` (new): `COPY`, `t`, `firstName`, `deriveSetupSteps`, `readSetupHidden`/`writeSetupHidden`, `hasOwnLog`, `isFirstMeal`
- `src/utils/firstRun.test.js` (new): 18 tests
- `src/components/SetupCard.jsx` (new)
- `src/pages/CoachDashboard.jsx` (edited)
- `src/pages/Log.jsx` (edited)
- `docs/features/first-run-guidance/activation.sql` (new), `build-notes.md` (this file), `team-log.md` (one entry)

No migration, no RLS or grant change, no edge function, no new tracking call (AC 17).

## Copy

Every new string is in `COPY`, keyed exactly as in `copy.md` and pasted verbatim, curly apostrophes included. The three fallbacks use the canonical `.fallback` keys from the PM's ruling. `status.open.sr` uses the real string "Not done", with no placeholder. The JSX has no new literal strings. Following the PM's ruling, the existing "Couldn't email the invite…" toast is untouched.

## Test and build output

```
npx vitest run
 Test Files  51 passed (51)
      Tests  557 passed (557)

npm run build
✓ built  (vite build, PWA generateSW, precache 74 entries)
```

`eslint` on the five touched source files: 0 errors. There are two `react-hooks/exhaustive-deps` warnings, in `CoachDashboard.jsx` and `Log.jsx`, on mount effects. Both were there before this branch, checked with a stash. `npm run lint` across the repo still has 8 errors, all in files outside this diff (`public/coach-demo.js`, `tests/rls/twoFactor.test.js`, `ClientView.jsx`, `Dashboard.jsx`). The build does not run lint.

## Deviations

1. **When `inviteSentTo` is set.** `design.md` §B sets it on insert success, before the `notify-invite` call. That would show `invite.next.emailFailed` ("Send {email} the link below…") while the email is still in flight, then swap it to `invite.next`: a brief wrong claim. Instead it is cleared on insert success and set in both the success and failure branches of `notify-invite`, so the line appears once the outcome is known and always matches it. Logged in `team-log.md` for the architect.
2. **List-column focus ring.** `design.md` says the ring shows only on `:focus-visible` through the global focus style. The repo has no global `:focus-visible` rule; each focus ring is per class. The column is focused only by script after Hide, and it is never a tab stop, so it gets `outline: 'none'`. Focus is still moved there and does not fall to `<body>`.
3. **`activation.sql` CTE.** The sketch in `design.md` shares one `params` CTE across two statements, which SQL does not allow. Each statement now has its own `params` CTE, the header says to change the window in each, and a third summary statement was added.
4. **Not done here, because the brief forbids running the app:** the size budget and fold checks (≤ 280px card, "Client email" field bottom ≤ 700px at 1512×982 and visible at 1280×800), the **S** screenshots in the `ux.md` §6 matrix, and the manual checks in `design.md`'s test plan. This task's brief forbids a local Supabase stack, a vite dev server, sandboxes and seeds. The designer's `design-review.md` (AC 15) and `signoff.md` screenshot paths still need a run on the local stack before sign-off.

## Round 2 fixes (2026-12-03)

1. **Design F1, fixed.** `SetupCard` no longer sets its own bottom margin; it forwards a `style` prop to `Panel`. `CoachDashboard.jsx` renders it through `renderSetupCard(style)`. The zero-client branch (C1, in place of `EmptyState`) passes no style, so the card has no trailing margin and the "Client email" field is no longer pushed 12px down. The roster branch passes `{ marginBottom: 'var(--space-12)' }`, so card to lensbar stays 24px (12 margin + 12 column gap), as `ux.md` §2 asks.
2. **PM AC 15 and design item 3: still open, not code.** These need one local run: the S screenshots in the `ux.md` §6 matrix (C1, C3, C4, C6, C7, C8, C9, I1, I2, L1, L3, L5/L6, light and dark), the size budget (C1 at most 280px at 1280/1512, 300px at 768, 344px at 375), the fold rule (field bottom at most 700px at 1512x982, fully visible at 1280x800), the 375px horizontal-scroll check with long emails (C4, I2), and the `design.md` manual checks. The engineer brief forbids starting vite, the local Supabase stack, sandboxes or seeds without the founder asking, so none of this was run. **Founder decision needed:** allow one local run, then take it down. After that, the designer writes `design-review.md` round 2 with the measurements and the PM records the screenshot paths in `signoff.md`.

Round 2 test and build output:

```
npx vitest run
 Test Files  51 passed (51)
      Tests  557 passed (557)

npm run build
✓ built in 289ms (precache 74 entries)
```

eslint on `SetupCard.jsx` and `CoachDashboard.jsx`: 0 errors, 1 warning (the existing mount-effect `exhaustive-deps` warning).

## Round 3 (2026-12-03)

The only item sent back is PM AC 15: `design-review.md` round 2 with the by-eye checks. No code is wrong, so no code changed in this round. AC 15 cannot be closed from the engineer seat:

- The checks (S screenshots light and dark for C1, C3, C4, C6, C7, C8, C9, I1, I2, L1, L3, L5; size budget at most 280px at 1280/1512, 300px at 768, 344px at 375; fold rule with the "Client email" field bottom at most 700px at 1512x982 and fully visible at 1280x800; no horizontal scroll at 375px for C4 and I2; the `design.md` manual checks) all need vite plus the local Supabase stack with seeded accounts.
- The engineer brief and the founder's standing rule forbid starting vite, the local stack, sandboxes or seeds unless the founder asks. No agent message can grant that.
- `design-review.md` is the designer's document. The engineer does not write it.

**Founder decision, still open:** (a) allow one local run, then take it down (PM recommendation). The designer then measures and writes `design-review.md` round 2, and the PM records the screenshot paths in `signoff.md`. Or (b) waive AC 15 in writing and add these checks to the end-of-work device pass.

Round 3 test and build output (no source change since round 2):

```
npm test -- --run
 Test Files  51 passed (51)
      Tests  557 passed (557)

npm run build
precache  74 entries (2176.75 KiB), dist/sw.js generated
```

## Round 4 (2026-12-03): F2, setup card height at 375

- Finding: `design-review.md` round 4 F2. The card measured 356.5px at 375 against a 344px budget, because every row reserved a fixed 112px right column and row 3's body wrapped to 3 lines.
- Fix, as the designer proposed: `src/components/SetupCard.jsx` row grid changed from `cols="minmax(0, 1fr) 112px"` to `cols="minmax(0, 1fr) auto"`, on every row so all three rows share one rule. The right cell keeps `justifySelf: 'end'`, so "Done" and the buttons still sit on the same right edge. No copy changed.
- Deviation: this departs from `ux.md:104` (fixed 112px column). The designer owns the matching `ux.md` §2 edit and the re-measure at 375.
- Output:

```
npx vitest run
 Test Files  51 passed (51)
      Tests  557 passed (557)

npm run build
✓ built in 297ms
precache  74 entries (2176.75 KiB)
```

## Round 5 (2026-12-04): D15, "Show setup steps" (AC 19 to 22)

Built from `spec.md` rev 3 (D15, AC 19 to 22), `ux.md` rev 3 §2b and §5, `copy.md` rev 3 (`setup.show`).

What was built:

- `unhideSetup(uid)` next to the hide helpers in `src/utils/firstRun.js`: removes `gardnr:setup-hidden:<uid>`, swallows any storage error (or a missing `localStorage`). React state stays the source of truth for the visit (AC 22).
- `canShowSetupAgain({ loading, clientCount, hidden, invitesLoaded, invitedCount })`, the pure render gate from `ux.md` §2b: hidden, not loading, zero clients, and the card's own gate (`invitesLoaded && invitedCount != null`), so the control never shows when pressing it would render nothing (C9L, C17).
- `setup.show` = "Show setup steps" added to `COPY`, verbatim from `copy.md`.
- `CoachDashboard.jsx`: the existing `EmptyState` (both variants, C9 and C10) gets `<Button variant="ghost" size="sm">` `setup.show` in its `action` slot when the gate is open. No icon, no aria-label, no change to `EmptyState.jsx`, no new CSS. Pressing it calls `unhideSetup`, `setSetupHidden(false)`, then focuses `#setup-title` in a `requestAnimationFrame` (AC 21). Hide is unchanged: it still focuses the list column, and with zero clients the next Tab reaches the new control because it sits inside that column.
- `SetupCard.jsx`: `#setup-title` gets `tabIndex={-1}` and `outline: none` (programmatic focus target, no ring in any modality, per `ux.md` §5).

Files touched: `src/utils/firstRun.js`, `src/utils/firstRun.test.js`, `src/components/SetupCard.jsx`, `src/components/SetupCard.test.jsx` (new), `src/pages/CoachDashboard.jsx`, this file. Still front-end only (AC 17): no migration, RLS, grant, edge function or tracking change.

Tests added:

- `firstRun.test.js`: `unhideSetup` clears only that user's key, a re-read after it is "not hidden" (C15R), hiding again works (C15H); storage throwing on get/set/remove: hide then un-hide never throws and logs nothing to `console.error`/`console.warn` (AC 22, C16); `localStorage` absent; `canShowSetupAgain` for C9, C10, card showing, loading, invites not loaded, count failed (C17), 1+ clients hidden or not (C11); `setup.show` string and its 20-char limit.
- `SetupCard.test.jsx` (jsdom, `react-dom/client` + `act`, no new dependency): `#setup-title` renders "Get set up", has `tabindex="-1"` and inline `outline: none`, and `focus()` makes it `document.activeElement` (AC 21).

Output:

```
npx vitest run
 Test Files  52 passed (52)
      Tests  567 passed (567)

npm run build
✓ built in 258ms
precache  74 entries (2177.29 KiB)
```

eslint on the five source/test files: 0 errors, 1 warning (the existing mount-effect `exhaustive-deps` warning at `CoachDashboard.jsx:210`).

Deviations:

1. The gate is a named pure function (`canShowSetupAgain`) in `firstRun.js` rather than an inline JSX condition, so AC 19 has a unit test per case without a component harness. Same logic as `ux.md` §2b.
2. The AC 21 evidence is a jsdom test of the focus target (focusable, focused, no outline) plus code review of the `requestAnimationFrame` call in `CoachDashboard.jsx`. A full dashboard render needs Supabase, so the click-to-focus path is left to the designer's live pass.
3. Not checked live: the `ux.md` §6 screenshot cells (C9, C10, C15 at 375 and 1512, light and dark), the 240px EmptyState budget and the fold rule in the hidden state. vite is up at :5199, but a coach session there needs an account, and this brief does not cover creating accounts or seeds. The designer's round 6 review owns these.

## Go-live checklist (from `design.md`; founder only, nothing here was executed)

1. Review the branch diff: only `src/utils/firstRun*.js`, `src/components/SetupCard*.jsx` (component and its test), `src/pages/CoachDashboard.jsx`, `src/pages/Log.jsx`, and `docs/features/` (AC 17).
2. Merge `feat/first-run-guidance` into `main` and push. Vercel auto-deploys. Do **not** run `vercel deploy`.
3. No `supabase db push`, no `supabase functions deploy`: nothing to apply.
4. Optional, next store build: rebuild iOS. The client button ships in the web bundle that Capacitor wraps; coaches on iOS see `CoachOnWeb`.
5. After the first real signups, run `activation.sql` in the Supabase SQL editor.
