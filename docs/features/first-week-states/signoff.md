# First-week states: sign-off

PM · 2026-12-04 · round 2 · branch `feat/first-week-states` at `c3f6ad0` (base c6e72f4) · against spec.md rev 2 (AC 1-32)

**Verdict: approved.** 29 PASS, 0 FAIL, 3 PENDING (screenshot-only: AC 9, 13, 22, for the designer's matrix run). Every non-visual criterion passes.

## Round 2: what changed and what I re-checked

Only the source changed since round 1 (`git diff 01a1f96..HEAD -- src/`: `Log.jsx`, `ClientView.jsx`, `Dashboard.jsx`). The other 31 results carry over from round 1 unchanged; none of their evidence lines sit in the touched hunks, apart from the line shifts noted below.

Re-run on `c3f6ad0`: `npx vitest run` 748/748 pass (58 files); `npm run build` passes; ESLint 0 errors, 8 warnings. The two new `exhaustive-deps` warnings (`Log.jsx:558`, `:559`) are deliberate: the cleanup bumps the counter ref to cancel in-flight reads, and the effect leaves `readFirstWeek` out of its deps, which is how the file already handles its fetchers.

**AC 20: now PASS.** All four asks from round 1 are done.
1. The effect body is now `readFirstWeek()` (`Log.jsx:533-555`), with the role, coach and uid guards unchanged (`:537`). It is called from the effect (`:557`), the `useTabReturn` callback (`:382`) and `pullRefresh` (`:399`).
2. It rereads both `day_complete` history (`:540`) and `computeClientAlerts` (`:546`). `computeClientAlerts` reads `check_ins` fresh (`clientStats.js:189`), and the Progress submit writes there (`Dashboard.jsx:682` upsert). So when the client goes back to Today after submitting, `checkInDue` comes back false and the row clears.
3. No stored flag and no new event. A generation counter (`firstWeekRead`) replaces the `live` boolean, so a slow earlier read can't overwrite a newer one. That race-safety is better than what round 1 had.
4. build-notes.md "Round 2 fixes" item 1 cites all three call sites.

**Design F2 and F3** belong to design-review, not to a numbered AC here. I checked they don't break AC 18, 25 or 26:
- F2 (`checkinUnknown`, `ClientView.jsx:556`) only holds a state back while stats load. Once stats arrive, AC 18's muted "First check-in due {day}" renders exactly as before (`:3003`).
- The stand-in is `visibility: hidden` with `aria-hidden`, so it adds no pill or text.
- F3 adds only `tabIndex={-1}` and a focus call (`Dashboard.jsx:290`, `:1357`, `:1520`), with no visible change.

**Line shifts for round-1 evidence:** AC 18's card is now at `ClientView.jsx:3003` and the rail suppression at `:2532`. The AC 20 row is now at `Log.jsx:1982`.

## Criteria

| AC | Result | Evidence |
|---|---|---|
| **Grace** | | |
| 1 | PASS | `attentionLevel.test.js` "first week: grace > grades a grace client grey "Joined …" on logging (AC 1)"; `attentionLevel.js:64` returns `{ text: 'Joined {day}', tone: 'setup' }` |
| 2 | PASS | `attentionLevel.test.js` "is red "Never logged" once grace is over (AC 2)"; `firstWeek.test.js` "inGrace > ends at 48h with no log" |
| 3 | PASS | `attentionLevel.test.js` "a client with an own log is graded on logging as today (AC 3)"; `firstWeek.test.js` "ends at the first own log" |
| 4 | PASS | `firstWeek.test.js` "imported-only history (the RPC returns null) does not end grace". The input is right: the roster's last-log date comes from `client_last_log_dates`, which filters `import_id is null` (`20261107000000_client_migration.sql:557-568`). Note: "own log" counts from the day *before* the join day (one day of timezone slack, `firstWeek.js:27-29`), not from the join date as spec §Definitions says. The architect settled this in team-log and design.md:90-101, and it only affects a client who really logged the day before. Accepted. |
| 5 | PASS | `attentionLevel.test.js` "a grace client is never At risk, counts under Needs attention (AC 5)" |
| 6 | PASS | `nudgeReason.test.js` "offers no log nudge to a client in grace (AC 6)"; `inGrace` passed at `CoachDashboard.jsx:803` and `ClientView.jsx:2885-2889`. The record also withholds the Nudge until stats load (`ClientView.jsx:2885`), so a grace client never flashes one. |
| 7 | PASS | `clientStats.js:84` `joinedAt = relationship?.created_at` (full timestamp). All three callers select `created_at` (`CoachDashboard.jsx:320`, `ClientView.jsx:1481`, `NotificationCenter.jsx:102`). Test "uses the full timestamp, not the date: 47h after a late-night join is still grace". |
| 8 | PASS | `NotificationCenter.jsx:130` raises from `attentionLevel().level`. Grace is tone `setup`, which maps to level `yellow` (`attentionLevel.js:140`), so there is never a red alert. A grey grace client still shows as a yellow bell item, which team-log A3 accepted. |
| 9 | PENDING (shot) | No screenshots on this run. The code supports it: grace is `setup` (muted), Nudge suppressed. |
| **Fix surfacing** | | |
| 10 | PASS | `attentionLevel.test.js` "post-grace never logged + no targets: lead "Never logged", fix targets (AC 10)"; `attentionLevel.js:139-141` (`fixer = graded.find(g => g.fix)`) |
| 11 | PASS | `attentionLevel.test.js` "grace + no targets: lead "Joined …", fix targets (AC 11)"; `rosterStatus.test.js` "Attention: grace + no targets leads "Joined today" with a fix line to targets" |
| 12 | PASS | Desktop: `CoachDashboard.jsx:943-956` `ds-fixbtn` navigates to `/client/:id?focus=${status.fix}`. Phone: row link `CoachDashboard.jsx:814` carries `?focus=${status.fix}`, and `.rost-m-fix` shows `status.fixText` ("No targets set") as visible text (`:832`). |
| 13 | PENDING (shot) | Screenshots not taken yet. |
| **Targets sentence** | | |
| 14 | PASS | `Dashboard.jsx:493-504` reads the latest `target_versions.set_by`. `firstWeek.js` `firstDayTargetsKey` falls back to `targets.updated_by` only when no version row exists. Tests: "coach set them, then onboarding's goal weight stamped updated_by = client: still coachSet", "falls back to updated_by only when no version row exists". RLS `target_versions_select_own` lets the client read their own rows (`20261101000000_target_versions.sql:60`). |
| 15 | PASS | `noTargets` / `ownTargets` strings in `firstWeekCopy.js` match copy.md and make no claim about the coach. A read error fails closed to `noTargets` (test "fails closed on a read error"). |
| **Check-in** | | |
| 16 | PASS | `firstWeek.test.js` `firstCheckinDue`: "weekly: a join early in the period is due that period", "weekly: a join inside the due window moves to the next period", "biweekly: …" (two cases), "a non-default due weekday (Tuesday): both cases" |
| 17 | PASS | `attentionLevel.test.js` "is not a reason and not a colour in Attention (AC 17)", "red "No check-in" returns once the first due day has passed (AC 17)"; roll-up filter at `attentionLevel.js:121` |
| 18 | PASS | `ClientView.jsx:2995` check-in card is `{ text: 'First check-in due {day}', tone: muted, plain: true }`, rendered regular weight (`:3061`). Rail "Due" meta suppressed (`:2527`), and the empty review shows the same line (`:3987`). |
| 19 | PASS | `nudgeReason.test.js` "offers no check-in nudge while pre-first, even in the due window (AC 19)"; `preFirstCheckin` is passed at both call sites |
| 20 | PASS (round 2) | Round 1: the row renders correctly (`Log.jsx:1982`: muted, one row, `/?focus=checkin`, today only, client with a coach; paused handled by `checkinSchedule`). Round 2: it now clears after submit, because `readFirstWeek()` is re-run on tab return (`Log.jsx:382`) and on pull to refresh (`:399`). See "Round 2" above. |
| 21 | PASS | The bell (`NotificationCenter.jsx:199-207`) and the Today row (`Log.jsx:540`) both read `computeClientAlerts().checkInDue`, which comes from one `checkinSchedule` (`clientStats.js:207-216`) |
| 22 | PENDING (shot) | Screenshots not taken yet. |
| **Mark day complete** | | |
| 23 | PASS | `firstWeek.js` `showDayCompleteHint` requires `role === 'client'`, an active coach and `everCompleted === false`. It renders at `Log.jsx:2704-2710`, inside the same `entries.length > 0` gate as the button. It goes away on mark (`:996`) and is re-read on undo (`:991`). |
| 24 | PASS | `git diff main...HEAD -- supabase/` is empty. The hint reads existing `day_complete` rows. |
| **Rules and hygiene** | | |
| 25 | PASS | New statuses are plain `<span>`/`<p>` text or the existing text-only `ds-fixbtn`. No pill, dot or badge container appears in the diff. The only badge touched is the existing Progress `To do`, which is now withheld (AC 32). |
| 26 | PASS | New coach strings: `Joined {day}`, `First check-in due {day}`, `Due {day}`, and the aria label. These are states and dates only. |
| 27 | PASS | Today adds only the check-in row, plus the AC 23 hint that the spec asks for under Mark day complete. Progress changes only the sentence and the `To do` gate (`Dashboard.jsx` diff). |
| 28 | PASS | No migration file, no `supabase/functions` change. |
| 29 | PASS | No price, trial or card string in `firstWeekCopy.js` or the diff. |
| 30 | PASS | `npx vitest run`: 58 files, 748 tests pass, including `lockState.test.js` and `dateHelpers.test.js`. `npm run build` passes. Existing `attentionLevel` and `nudgeReason` cases are unchanged. |
| **Rev 2** | | |
| 31 | PASS | `CoachDashboard.jsx:637` `total={clients.filter(c => !clientStats[c.client_id]?.preFirstCheckin).length}`. The numerator is unchanged. |
| 32 | PASS | `Dashboard.jsx:569` selects `created_at`. `:601-604` sets `checkinNotYetOwed = sched.preFirst && !sched.due`, and the badge is gated at `:1358`, with `Requested` unchanged. Tests: `checkinSchedule` "owes nothing in the join period's window when the join was inside it", "is not due early in the period". |

## Notes (not blocking)

- Round 2, F2 edge case: `fetchClientStatus` (`ClientView.jsx:1482-1490`) has no error branch. If `computeClientStats` throws, `statusStats` stays null and, for a client with no check-in on file, the check-in card stays blank. Before round 2 that card showed an amber "Due this period, not in yet." Failing quiet is the right side of this trade: the Nudge was already withheld without stats. No action needed for this feature. If it ever shows up in practice, the fix is an error state for the whole status block, not this card alone.

- Build-notes deviations 1-7 are accepted. On 7: the designer aligns ux.md §1d and §6 wording with A2 (`set_by`) in their next pass.
- Go-live checklist in build-notes.md is correct. The founder alone merges; no db push, no function deploys.
- Still owed before go-live: the screenshot matrix (ux §9) for AC 9, 13 and 22, plus the F1-F3 shots, from design-review. This is the founder's call alongside the merge; the PM has nothing left to send back.

## Round 1 record (a1fd19b)
PM · 2026-12-04 · round 1 · branch `feat/first-week-states` at `a1fd19b` (base c6e72f4) · against spec.md rev 2 (AC 1-32)

Round 1 verdict: changes requested. 28 PASS, 1 FAIL (AC 20), 3 PENDING (screenshot-only: AC 9, 13, 22).

What I checked myself on this branch: `git diff main...HEAD` (all 14 source files read), `npx vitest run` (58 files, 748 tests, all pass), `npm run build` (passes, 74 precache entries), the `client_last_log_dates` RPC as redefined in `20261107000000_client_migration.sql:557` (`import_id is null`), RLS and grants on `target_versions` and `day_complete`, and the kept-tab mechanics in `src/App.jsx` and `src/hooks/useTabReturn.js`.

### Round 1 FAIL (resolved in round 2)

**AC 20: the Today check-in row stays up after the client submits.** Today (`/log`) is a kept tab (`App.jsx:59` `KEPT_TABS`), so `Log` stays mounted while the client is on Progress. The check-in read lives in an effect keyed only on `[session?.user?.id, profile?.role, activeCoachId]` (`Log.jsx:529-549`). The tab-return refresh (`useTabReturn`, `Log.jsx:379-383`) re-reads entries, day-complete, weight and the rest, but not the check-in schedule.

What happens: the client taps "Weekly check-in due Sat ›", lands on Progress, submits, then taps back to Today. The row is still there, saying a check-in is due that was just sent. It only clears on a full reload. ux.md §2 step "Done" (line 64) says "Back on Today, the row is gone until the next due window". This is the main path the row exists for.

**Ask (engineer):**
1. Move the effect body at `Log.jsx:529-549` into a named function (for example `readFirstWeek(uid)`). Call it from the effect, from the `useTabReturn` callback at `Log.jsx:379`, and from `pullRefresh`. Keep the same role, coach and `live` guards.
2. Re-reading `day_complete` history on tab return comes free with that function and keeps the hint honest across devices. Keep it.
3. Do not add a stored flag or a new event. `useTabReturn` is the existing pattern.
4. In build-notes, note the fix and how you checked it. A unit test is not required. A code reference to the three call sites is enough.

Nothing else is going back.

