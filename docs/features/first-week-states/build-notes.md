# First-week states: build notes

Engineer · 2026-12-04 · branch `feat/first-week-states` (base c6e72f4, docs in 5aa5285). Built from spec.md rev 2 (AC 1-32), ux.md rev 1, design.md rev 1, copy.md rev 1 and the PM rulings in team-log.md. Copy is verbatim from copy.md (`src/utils/firstWeekCopy.js`).

Front-end only: **no migration, no RLS or grant change, no edge function change, no stored flag.** Nothing was applied or deployed. No vite, Supabase, sandbox or seed was started.

## What was built

1. **Grace (rank 1).** `inGrace` in `src/utils/firstWeek.js`: joined < 48h by the full `coach_clients.created_at` timestamp AND no own log (the `client_last_log_dates` RPC, which excludes imported rows; one day of timezone slack). `gradeLogging` returns grey `Joined {day}` (`setup` tone). Not At risk (counts under Needs attention, Q1), not in `notLogging`, no log Nudge on the roster or the record. The record withholds its Nudge until stats load, so a grace client never flashes one. Lock still outranks grace.
2. **Fixes stay visible (rank 2).** `attentionLevel` carries the first grade with a `fix` (`fix`, `fixText`), not only the worst grade's. `rosterStatus` adds `fixLine` (true when the lead is a different grade). Desktop Attention cell: lead grade unchanged on line 1, `No targets set ›` as the existing `ds-fixbtn` on line 2 with `aria-label` "No targets set. Set targets for {name}". Phone row: muted `.rost-m-fix` line inside the row link (which already carries `?focus=targets`). Compliance lens unchanged (its lead is the fix).
3. **Honest targets sentence (rank 3).** `firstDayTargetsKey`: `coachSet` only when targets exist and the latest `target_versions.set_by` (fallback `targets.updated_by`) is not the client; `noTargets` / `ownTargets` otherwise; withheld while loading (line height kept); any read error fails closed to `noTargets`.
4. **No early check-in grade (rank 5).** `firstCheckinDue` + `checkinSchedule` (one rule for the coach grade, Nudge gate, both bells and the Today row). Pre-first: Check-in lens and record show grey `First check-in due {day}` (`tomorrow` rendered as the weekday for this key, PM ruling), dropped from Attention's roll-up, no check-in Nudge, no rail `Due` meta / section badge, phone destination `Due {day}`, `CheckinReview` empty line via new `emptyText` prop. Client Today: one muted `{Cadence} check-in due {day} ›` link to `/?focus=checkin` under the TodayPanel while `computeClientAlerts().checkInDue` and the viewed day is today. AC 31: "Checked in this week" denominator excludes pre-first clients. AC 32: Progress withholds `To do` while `preFirst && !due`.
5. **Mark day complete hint (rank 7).** One `--text-xs` muted caption under the button, `aria-describedby`-linked, for a coached client with no `day_complete` row (read once; set on mark; re-read on undo, so it returns if the only row is undone, Q6). Coach first name via the existing first-meal read, gate widened.
6. **Record header colour by tone** (ux U4): grey `setup` reads muted, regular weight, instead of amber.

## Files touched

| File | Change |
|---|---|
| `src/utils/firstWeek.js` | new: `GRACE_MS`, `inGrace`, `firstCheckinDue`, `checkinSchedule`, `formatJoinDay`, `formatDueDay`, `firstDayTargetsKey`, `showDayCompleteHint` |
| `src/utils/firstWeekCopy.js` | new: copy.md strings |
| `src/utils/firstWeek.test.js` | new: 39 tests |
| `src/utils/clientStats.js` | stats carry `joinedAt`, `inGrace`, `firstCheckinDue`, `preFirstCheckin`; `checkinDue` gated by first due; `computeClientAlerts` uses `checkinSchedule`, returns `checkinDueDate` |
| `src/utils/attentionLevel.js` | grace in `gradeLogging`, pre-first in `gradeCheckin`, roll-up filter, any-grade fix, `notLogging` excludes grace |
| `src/utils/rosterStatus.js` | `fixText`, `fixLine` |
| `src/utils/nudgeReason.js` | `inGrace`, `preFirstCheckin` inputs |
| `src/utils/attentionLevel.test.js`, `rosterStatus.test.js`, `nudgeReason.test.js` | new cases; existing cases untouched |
| `src/pages/CoachDashboard.jsx` | fix line (desktop + phone), Nudge inputs, tile denominator |
| `src/pages/ClientView.jsx` | header tone, panel logging line, check-in card / rail / badge / destination / empty line pre-first, Nudge inputs and load guard |
| `src/components/CheckinReview.jsx` | optional `emptyText` prop |
| `src/pages/Dashboard.jsx` | `target_versions.set_by` read, targets sentence, `To do` withheld pre-first |
| `src/pages/Log.jsx` | Today check-in row, Mark-day hint, `day_complete` history read |
| `src/index.css` | `.rost-m-fix`, `.today-due`, `.day-complete-hint` |

## Commits

- `6072c69` feat(first-week): pure rules for grace, first check-in, day formats, targets sentence
- `9f39276` feat(first-week): grace, pre-first check-in and surfaced fix in the graders
- `bf36fbc` feat(first-week): roster shows grace, the surfaced fix line and no early nudge
- `a4e2a78` feat(first-week): client record shows grace and first check-in due in grey
- `ed41620` feat(first-week): honest targets sentence and no early To do on Progress
- `8a0cb78` feat(first-week): Today check-in row and Mark-day-complete hint for clients
- `00cda73` fix(first-week): Today rereads the check-in owed on tab return and pull to refresh
- `30c2ce4` fix(first-week): no amber check-in flash while stats load; ?focus moves focus

## Test and build output

```
npx vitest run
 Test Files  58 passed (58)
      Tests  748 passed (748)

npm run build
 ✓ built; PWA precache 74 entries (2223.00 KiB), dist/sw.js generated
```

ESLint: no new errors or warnings in touched files (pre-existing `exhaustive-deps` warnings only).

## Acceptance criteria: code references

| AC | Where |
|---|---|
| 1-4 | `firstWeek.test.js` (`inGrace`), `attentionLevel.test.js` "first week: grace" |
| 5 | `attentionLevel.test.js` "a grace client is never At risk" |
| 6 | `nudgeReason.test.js` "first week"; call sites `CoachDashboard.jsx:803`, `ClientView.jsx:2885-2889` |
| 7 | `clientStats.js:84` passes the whole `relationship.created_at`; the `.split('T')[0]` stays for lock state only |
| 8 | `NotificationCenter.jsx:130` raises from `attentionLevel` level; grace is `yellow`, never `red` (A3: kept as a yellow item) |
| 10, 11 | `attentionLevel.test.js` "first week: fixes stay visible"; `rosterStatus.test.js` "first week" |
| 12 | desktop `CoachDashboard.jsx:946` (`ds-fixbtn`, `/client/:id?focus=targets`); phone `:832` inside the link carrying `?focus=${status.fix}` |
| 14, 15 | `firstWeek.test.js` `firstDayTargetsKey` (incl. onboarding goal-weight case); `Dashboard.jsx:1312` |
| 16 | `firstWeek.test.js` `firstCheckinDue` |
| 17 | `attentionLevel.test.js` "first week: no early check-in grade" |
| 18 | `ClientView.jsx:2995` (muted, regular weight) |
| 19 | `nudgeReason.test.js`; `preFirstCheckin` passed at both call sites |
| 20, 21 | `Log.jsx:1972` reads `computeClientAlerts().checkInDue`, which the bell reads too (`clientStats.js:216`, one `checkinSchedule`) |
| 23 | `Log.jsx:504` (`showDayCompleteHint`: client + active coach + no row), `:2705` |
| 24, 28 | no file under `supabase/` changed |
| 25, 26 | every new status is a plain `<span>`/`<p>`/text button; new coach strings are states or dates only |
| 31 | `CoachDashboard.jsx:637` |
| 32 | `Dashboard.jsx:569` (`created_at`), `:1358`; `firstWeek.test.js` `checkinSchedule` "owes nothing…" / "is not due early" |
| 9, 13, 22 | screenshots: **PENDING** (no app started on this run) |

## Round 2 fixes (PM AC 20, design review F1-F3)

1. **AC 20 / F1: Today check-in row goes after submit.** The effect body is now `readFirstWeek()` (`src/pages/Log.jsx:534`), with the same role, coach and uid guards; it reads both `day_complete` history and `computeClientAlerts`. Each call bumps a counter ref and only the latest call may set state (replaces the effect's `live` flag; the effect cleanup bumps it too). No new flag or event. Call sites:
   - effect on `[uid, role, activeCoachId]`: `src/pages/Log.jsx:557`
   - `useTabReturn` callback (silent, no placeholders): `src/pages/Log.jsx:382`
   - `pullRefresh` (inside its `Promise.allSettled`): `src/pages/Log.jsx:399`
   This also makes the row appear when a due window opens while the app stays open (on the next tab return or pull).
2. **F2: no amber flash while stats load.** `checkinUnknown = !statusStats && !clientCheckIn` (`src/pages/ClientView.jsx:556`). While true: the destination value is held back (`:2349`), the rail/section badge drops "Due" (`:2532`), and the panel card shows a blank line plus an invisible (`visibility: hidden`, `aria-hidden`) stand-in for the Request button so the card keeps its size (`:3002`). Deviation: held back only when no check-in is on file, because `preFirstCheckin` is false whenever one is, so the stats cannot change the answer there.
3. **F3: `?focus` moves focus.** After `scrollIntoView`, `el.focus({ preventScroll: true })` (`src/pages/Dashboard.jsx:290`); `#section-checkin` and `#section-consistency` carry `tabIndex={-1}` (`:1357`, `:1520`).

Re-run after round 2: vitest 58 files / 748 tests passed; `npm run build` passed. No new tests: the three fixes are component wiring with no new pure logic. Screenshot checks for these stay PENDING for the designer's run.

## Post-review fix (2026-12-04): client Progress check-in line

Found on the simulator: a client who joined Friday inside the Saturday due window saw `Due Saturday. Let your coach know how your week went.` and a primary `Fill out`, while the coach saw `First check-in due Dec 12` and the `To do` badge was already suppressed (spec Q3: the first check-in is the next period's).

- While `checkinNotYetOwed` (pre-first and not due, same `checkinSchedule` as the badge), the line reads `First check-in due {day}.` with `{day}` from `formatDueDay(sched.firstDue)`, e.g. `First check-in due Dec 12.` (`src/pages/Dashboard.jsx:1376`). Otherwise unchanged.
- `Fill out` is `ghost` while nothing is owed and no request is open (`src/pages/Dashboard.jsx:1382`). ux.md/design.md are silent; ghost so it does not read as an ask. Same `sm` size, card height unchanged.
- **For marketing:** copy.md has no client key for this. Added `client.progress.checkinFirstDue` = `First check-in due {day}.` to `src/utils/firstWeekCopy.js`, reusing `coach.checkin.firstDue` wording plus a full stop (it sits as a sentence in the card). Reword freely; no length limit on this slot beyond one line at 375.
- Test: `src/utils/firstWeek.test.js` "client Progress first check-in line" (Friday join, Saturday due day, expects `First check-in due Dec 12.`).
- vitest 58 files / 749 tests passed; `npm run build` passed.

## Deviations (all minor; none changes a rule)

1. **`.day-complete-hint` margin** is `calc(var(--space-6) - var(--space-md))`, not `var(--space-6) 0 0` (ux §5). The meals card is a flex column with a `--space-md` gap, so the plain margin would have put the caption 22px under the button; this lands it at the specified 6px.
2. **`target_versions` read runs for every role** in `Dashboard.fetchTargets`, not only clients (design §7a). It reads the user's own rows under existing RLS; the sentence only renders for clients. Keeps the fetch free of a role race on first load.
3. **Today row and hint gate on role and coach at render** as well as in the effect, instead of resetting state in the effect (the repo's `react-hooks/set-state-in-effect` lint rule). Same behaviour.
4. **ClientView `preFirstCheckin`** also requires a known `firstCheckinDue` (defensive; equivalent in practice).
5. **Paused + pre-first** in the record's check-in card falls through to the existing paused handling, per ux §3 "Paused: pre-first text not shown".
6. `computeClientStats` / `computeClientAlerts` call Supabase, so they are not unit-tested directly; every rule they apply is in `firstWeek.js` and tested there.
7. ux.md §1d/§6 still name `updated_by` for the targets sentence; built per the accepted A2 (`target_versions.set_by`, fallback `updated_by`). Designer to align wording (PM note).

## Go-live checklist (from design.md §11; founder only)

1. Review and merge `feat/first-week-states` into `main` (Vercel deploys on push).
2. No `supabase db push`. No function deploys.
3. Optional, read-only, in the prod SQL editor (expect `true`, `true`):
   ```sql
   select has_table_privilege('authenticated', 'public.target_versions', 'select');
   select has_table_privilege('authenticated', 'public.day_complete', 'select');
   ```
   If either is false the page still renders (claims fail closed); the fix is a one-line grant, not this feature.
4. Real-phone checks go on the end-of-work list: Today check-in row tap target, Mark-day hint wrap at 375, roster phone row with fix line.
5. Screenshot matrix (ux.md §9) still owed for AC 9, 13, 22 before design-review can pass them.
