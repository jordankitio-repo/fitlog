# First-week states: team log

## 2026-12-04 · PM

- Spec written: `spec.md` (verdict ranks 1, 2, 3, 5, 7; rank 4 already shipped in 1c23ab3; ranks 6 and 8 follow-ons). Grilled my own draft; unsettled decisions below.
- Re-checked the verdict's file:line claims on this branch (c6e72f4). Moved since 1e4f8ef: the client panel's amber check-in line is now `ClientView.jsx:2967` (was 2947). Others unchanged.
- Found while checking, now in spec:
  - Client onboarding writes **starting targets** when the coach hasn't (`Onboarding.jsx:206`). So "targets exist" does not mean "your coach set them". The sentence keys on `targets.updated_by` (not the client) instead. See Q2.
  - Imported history (client migration) can make a just-joined client read "12 days no log" red. Grace counts only logs dated on or after the join date. See Q4.
  - `auto-nudge` already counts never-logged clients from the join date (min 2 days), so it needs no change for the founder's scope.

### Handoffs

- **Architect (design.md):** where the grace and first-due rules live (`attentionLevel` / `nudgeReason` / a shared first-due helper in `dateHelpers` or `checkinLookup`). `computeClientStats` must carry the full `created_at` timestamp and whether an own log exists since joining (the `client_last_log_dates` RPC returns only the max date, which is enough: own log = max date >= join date). Bell (`computeClientAlerts`) and Today row must share one due rule. Confirm no migration.
- **Designer (ux.md):** how "Joined {day}" and "No targets set ›" sit together in the Attention cell on desktop and the phone row; placement of the Today check-in row; the muted line under "Mark day complete". Plain text only, no pills.
- **Marketing (copy.md):** "Joined {day}" day format (today / yesterday / weekday), "First check-in due {day}", "{Cadence} check-in due {day} ›", the two non-claim variants of the targets sentence (none yet; client starting targets), the "Mark day complete" line using the coach's first name. No interpretation, no price/trial/card.

## 2026-12-04 · Designer

- `ux.md` written (rev 1). Accepts Q1-Q6 as recommended. Designer calls in ux.md §0: fix on a second line of the Attention cell (U2); record header coloured by `tone`, not `level`, so grey stays grey (U4, today `setup` folds to amber at `ClientView.jsx:2862`); pre-first check-in grey in every slot the coach sees, not only the panel (U5: rail meta, section badge and body, phone destination); Today row under the TodayPanel, today only (U6).
- **Architect:** the record needs the first-due day as a value (for `First check-in due {day}` in four slots) and a `preFirstCheckin` boolean, from the same helper as the roster and bell. `CheckinReview` takes the due day as a prop. The Today row and Mark-day hint need `checkInDue`, coach first name and "any `day_complete` row" on Log; loading/error both render nothing (ux.md U9).
- **Marketing:** 10 keys with limits in ux.md §8, including the day-format rule (today / yesterday / weekday / `Dec 20`).

## 2026-12-04 · Architect

- `design.md` written (rev 1). Front-end only: **no migration, no edge function change, no grant change**. All rules in one pure module, `src/utils/firstWeek.js`, shared by roster, record, both bells and the client Today row.
- Settled from code: "joined" = full `coach_clients.created_at` (already selected by all three callers); "own log" = the `client_last_log_dates` RPC, which already excludes imported rows, with a one-day timezone slack; re-joining the same coach keeps `created_at`, so no grace for returning clients (correct); pre-first check-in is dropped from Attention's roll-up, not just recoloured; any grade's `fix` is carried with a separate `fixLine` flag so the lead text never changes.
- **Engineer:** build from design.md §3-7. **PM:** A1-A3 below; A2 changes AC 14's wording.

## Open questions

Founder answers; "yes" accepts the recommendation.

**Q1 (PM → founder) · Grace client sits under "Needs attention", grey.** Grace reuses the existing grey `setup` tone, which already counts under "Needs attention" (not At risk, not On track). A client who just joined does need a hello from the coach, and the tiles keep adding up to the roster. The alternative, a separate "New" count, adds a tile for a state that lasts 48h.
Recommended: yes, grey and under Needs attention.

**Q2 (PM → founder) · The client's "Your coach has set your targets." keys on who set them, not just on targets existing.** Your brief said "only when targets exist". A coached client who finishes onboarding before the coach acts gets self-written starting targets, so "targets exist" would still produce a false sentence. Using `targets.updated_by` (already stored) fixes that with no migration.
Recommended: yes, coach-set only; neutral line otherwise.

**Q3 (PM → founder) · A client who joins inside the due window (e.g. Thursday, for a Saturday due day) gets the following period as their first check-in.** Otherwise someone joining Friday is graded red on Sunday.
Recommended: yes.

**Q4 (PM → founder) · Imported history doesn't end grace.** Only a log dated on or after joining counts as "first log", so a migrated client gets the same 48h.
Recommended: yes.

**Q5 (PM → founder) · Leave `auto-nudge` alone in this feature.** It already waits at least 2 days from joining for never-logged clients. Its only gap is the imported-history case, which would need an edge function deploy. Follow-on.
Recommended: yes, leave it.

**Q6 (PM → founder) · The "Mark day complete" line comes back if a client undoes their only completed day.** Derived from rows with no stored flag, so undoing the only row brings the hint back. Harmless, and it keeps the no-flag rule.
Recommended: yes, accept.


**D1 (designer → PM) · "Checked in this week" ratio counts pre-first clients in its denominator.** A coach with one new client reads `0/1` all week for a check-in that is not due. Proposal: the denominator excludes clients who are pre-first check-in (a figure, no new UI). Why: the same false signal this feature removes from the row, left on the tile beside it. Scope call, so yours; ux.md leaves the tile as today until you rule.

**D2 (designer → PM) · Client Progress check-in card shows a red `To do` badge from day 0** (`Dashboard.jsx:1337`, `badgeColor` error). The client is told they are behind on a check-in that is not due, while Today correctly shows nothing. Proposal: no badge until `checkInDue` (the shared rule) is true; `Requested` stays. AC 27 says nothing new on Progress, so this is a scope question, not a silent change.

**D3 (designer → PM) · `ds-fixbtn` / `ds-sortbtn` rest colour fails text contrast** (`--color-faint`: 2.47:1 dark, 3.13:1 light). This feature makes `No targets set ›` the main next step on new-client rows. Proposal: follow-on, ride with rank 6 (InfoTip a11y): move both classes' rest to `--color-muted` together (5.2:1 / 5.8:1), keeping D2 parity. Not changed in this feature, per AC 12.

## Open questions
- 2026-12-04 Marketing to designer: `coach.checkin.firstDue` with `tomorrow` renders 27 chars vs the 26 limit in ux.md §8. Proposal: use the weekday for that key when over limit (or raise the limit to 27 if the column fits). Owner: designer.

**A1 (architect → PM) · A coached client can be locked on day 0.** `resolveLockState` uses the last log as its baseline even when it predates the join (`lockState.js:18`), and four client-side reads include imported rows (`App.jsx:82`, `Dashboard.jsx:695`, `ClientView.jsx:873`, `clientStats.js:169`). So a migrated client whose import ends 3-9 days back, or a client switching coaches who last logged 3-9 days ago, joins straight into "Progress view paused". Proposal: baseline = the later of the last own log and the join date (one line in a tested pure function), plus `.is('import_id', null)` on those four reads. No migration. Why: same false first-week state as rank 1, on the client side. Not in design.md until you say yes; ranks 1-7 work without it.

**A2 (architect → PM) · AC 14 should key on `target_versions.set_by`, not `targets.updated_by`.** Onboarding adds a goal weight onto the coach's targets row (`Onboarding.jsx:201`), the stamp trigger then records the client as `updated_by`, and the client would be told "You're starting with your own targets". `target_versions` only records changes to graded fields, and its `set_by` honours plan-on-invite. design.md §3d uses it (falls back to `updated_by`). Please reword AC 14 to match. Feasibility call, so it is built this way unless you object.

**A3 (architect → PM) · A grace client still gets a yellow item in the coach's bell** ("Joined today"), because grey folds into yellow (Q1) and the bell lists every yellow (`NotificationCenter.jsx:125`). It is true and it is today's treatment of "No targets set". Proposal: keep it. The alternative is one filter in the bell to skip grace clients with targets set.


## 2026-12-04 · PM · Rulings (alignment pass)

Read spec, ux, design, copy, launch and this log together. Every open question is ruled below; the engineer builds from design.md §3-7 plus these rulings. Spec is now rev 2 (AC 14 reworded, AC 27 adjusted, AC 31-32 added, two out-of-scope rows).

- **Q1-Q6 (founder):** build with the recommended answer for each (grey under Needs attention; coach-set only; join in due window → next period; imported history doesn't end grace; `auto-nudge` untouched; hint returns on undo). These are defaults the founder can overturn at go-live review; each is a one-line change in `firstWeek.js`.
- **A2 · ACCEPTED.** Targets sentence keys on latest `target_versions.set_by`, fallback `targets.updated_by`, exactly as design.md §3d. AC 14 reworded. Designer: ux.md §1d step 2 and §6 table still say `updated_by`; align the wording in your next pass (data rule is the architect's; not blocking).
- **A1 · DEFERRED, follow-on.** Outside ranks 1-7 by the founder's scope, and ~0 migrated or coach-switching clients today. Queued in BACKLOG as the first follow-on after #6 (one-cycle-small: baseline = later of last own log and join date, `.is('import_id', null)` on the four reads). Do not build it on this branch.
- **A3 · KEEP.** A grace client stays a yellow bell item. It is true (a new client needs a hello) and consistent with Q1. No bell filter.
- **D1 · ACCEPTED** as AC 31. Denominator only, the architect's one-liner. Same false signal as the row, on the tile beside it.
- **D2 · ACCEPTED, narrowed** as AC 32. Withhold `To do` only while `preFirst && !due`, not "until due" for everyone: established clients keep today's badge (a behaviour change for all clients is a separate decision). `fetchCheckIn` adds `created_at` to its select. A correction of a false signal, so AC 27 is adjusted rather than violated.
- **D3 · DEFERRED** with rank 6 (WCAG follow-on), as the designer proposed. `ds-fixbtn` unchanged here (AC 12). Logged in BACKLOG so it is not lost; it matters more now that the fix line is the main next step.
- **Marketing → designer, `First check-in due tomorrow` (27 > 26) · RULED (tie-break, designer may revisit in design-review):** for `coach.checkin.firstDue` only, render `tomorrow` as the weekday (`formatDueDay(..., { tomorrow: false })`), as design.md §3c/§5 already codes. `Due tomorrow` (short key) and the client Today row keep `tomorrow`. Limit stays 26.
- **Launch (marketing):** `launch.md` IG concept 3, "Most tools flag a client as at risk before they've had time to log a meal", is a competitor claim with no dated source in research. Either source it (competitor-profiling, dated) or rewrite it to say only what Gardnr does. Not blocking the build.

Status: **aligned**. Nothing here needs the founder before build; the engineer should not have to guess.

## 2026-12-04 · Designer · Design review round 1

- `design-review.md` written: **changes requested**. 3 FAILs to the engineer, all small: F1 the Today check-in row survives a submit because `/log` is a kept-alive tab (re-read on tab return); F2 the client record flashes amber `Due` for a pre-first client until stats load (withhold the check-in text, rail meta and destination value until `statusStats`); F3 `?focus=checkin` scrolls but does not move focus (focus the section heading, `preventScroll`). Everything else PASS from the code; the screenshot items (AC 9, 13, 22) are PENDING.
- Marketing's `First check-in due tomorrow` (27 > 26): PM tie-break accepted, no revisit. ux.md rev 1.1 records it in §8 and aligns §1d/§6 to ruling A2 (`target_versions.set_by`, fallback `updated_by`).

## 2026-12-04 · Founder answers

Q1-Q6: **yes to all**, kept as built (grey under Needs attention; targets sentence only when the coach set them; join in the due window → next period; imported history doesn't end grace; `auto-nudge` untouched, imported-history gap stays a follow-on; Mark-day hint returns on undo of the only completed day).
