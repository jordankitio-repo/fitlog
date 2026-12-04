# First-week states: design review

**Round 2** · 2026-12-04 · Product designer. Re-reviewed from the code on `feat/first-week-states` at `c3f6ad0` (fixes `00cda73`, `30c2ce4`). Only what changed since round 1 was re-checked: the three failures and the code they touched in `Log.jsx`, `ClientView.jsx` and `Dashboard.jsx`. No app was running, so there are still no screenshots; screenshot-only items stay **PENDING**, not FAIL.

Re-ran the four first-week suites (`firstWeek`, `attentionLevel`, `rosterStatus`, `nudgeReason`): 113 passed. The engineer reports the full suite at 748/748 and a clean build.

**Verdict: approved from the code.** F1, F2 and F3 are fixed. No new FAIL. What remains is the screenshot matrix (ux §9) and the founder's real-phone list, both PENDING by rule, not by defect.

## Round 2: the three fixes

| # | Result | Evidence |
|---|---|---|
| F1 Today check-in row goes once submitted (ux §4, AC 20) | PASS | The read is now `readFirstWeek()` (`Log.jsx:534`), called from the effect (`:557`), the tab-return callback (`:382`) and pull to refresh (`:399`). `useTabReturn` calls the latest callback through a ref (`src/hooks/useTabReturn.js:22-27`), so the call never sees stale role, coach or uid. A counter ref lets only the newest read set state, and the effect cleanup bumps it, which keeps the round-1 behaviour of ignoring a read for the wrong user. It is a silent refresh with no placeholder, as the hook asks. The midnight case is now covered on tab return or pull, which is what was asked. |
| F2 No amber flash while stats load (ux §3 Loading, matrix 9b) | PASS | `checkinUnknown = !statusStats && !clientCheckIn` (`ClientView.jsx:556`). While it is true: the phone destination value is `null` (`:2349`), which is the file's existing "still loading" value (the photos row does the same thing). The rail meta and the section badge show no `Due` (`:2532`). The panel card shows a non-breaking-space line and a hidden stand-in for `Request check-in` (`:3002`). The stand-in is `visibility: hidden` and `aria-hidden`, so it takes no tab stop and is not read out, but it keeps the button's height. The "Sent…" and "You asked…" branches still come first, and `paused` comes from the relationship, not the stats, so a paused client never sees the blank. I accept the deviation (withheld only while no check-in is on file): with a check-in on file, `preFirstCheckin` is false whatever the stats say. |
| F3 `?focus=` moves focus as well as scroll (ux §7 Keyboard) | PASS | `Dashboard.jsx:290` calls `el.focus({ preventScroll: true })` after `scrollIntoView`. `#section-checkin` (`:1357`) and `#section-consistency` (`:1520`) have `tabIndex={-1}`, the section option I gave in round 1. The bell's existing `?focus=checkin` gets the fix too. |

### Round 2 notes (no change requested)

- **F2 on a failed stats read.** If `fetchClientStatus` fails or returns nothing (`ClientView.jsx:1482-1490`), `checkinUnknown` stays true, so the card keeps its blank line and the rail shows no `Due`. Before this fix it showed amber `Due this period, not in yet.` Showing nothing is U9 working ("claims fail closed"): the header status and the Nudge already hide on the same condition (`:2877`, `:2890`). I'm recording it so nobody reads the blank as a bug.
- **F3 ring.** The global `[tabindex]:focus-visible` rule (`index.css:1574`) puts the 2px `--color-primary` ring on the whole check-in card when focus comes from the keyboard. Mouse and touch get no ring. That is a correct and visible indicator. It uses `--radius`, and the card's own radius comes from `baseCardStyle`, so whether the two corners match is a screenshot check: PENDING. Follow-on, not blocking: give the section `role="region"` with `aria-labelledby` set to its heading, so VoiceOver announces "Weekly check-in, region" on arrival and does not start reading the card's contents.
- `exhaustive-deps` warnings in `Log.jsx` match the file's existing pattern. They have no visible effect.

---

## Round 1 (kept for the record)

Round 1 · 2026-12-04 · Reviewed at `a1fd19b` against `ux.md` (rev 1.1), `spec.md` rev 2, `copy.md` rev 1 and `docs/design-system.md`. The rows below are round 1's findings. Rows marked FAIL in round 1 are now marked "fixed in round 2".


## Founder rules

| Rule | Result | Evidence |
|---|---|---|
| Status is plain coloured text, never a pill with a dot | PASS | Grace/pre-first are text in existing slots: `attentionLevel.js:64`, `:100`; roster spans `CoachDashboard.jsx:832`, `:920-951`; record `ClientView.jsx:2995`, `:3023`, `:3061`. No border, radius, fill or dot added in any new CSS (`index.css:1195`, `:3823-3853`). No raw hex or rgba in the diff. |
| Coach data cards: figures and states only, no interpretive sentences | PASS | New coach strings are `Joined {day}`, `First check-in due {day}`, `Due {day}` and an aria-label (`firstWeekCopy.js`). |
| Weight change grey | n/a | Not touched. |
| Side panels fixed size | PASS (code) / PENDING (shot) | Both panel values replace existing one-line text (`ClientView.jsx:2995`, `:3023`); no new element in either card. |
| Today = today vs goals; Progress = trends | PASS | Today gets one row (`Log.jsx:1972`); Progress gets only the corrected sentence (`Dashboard.jsx:1312`) and the withheld `To do` (`:1358`, AC 32). |
| Tokens only, dark + light | PASS (code) / PENDING (shot) | Colours are `--color-muted`, `--color-text-dim`, `--color-text`, `--color-error`, `--color-primary`; spacing on the scale. |

## Designer calls (ux §0)

| # | Result | Evidence |
|---|---|---|
| U1 grace in grey `setup` tone, normal weight | PASS | `attentionLevel.js:64` (tone `setup`); roster weight normal for setup `CoachDashboard.jsx` lead span; `STATUS_TONES.setup` = muted. |
| U2 fix on line 2 under an unchanged lead | PASS | `rosterStatus.js:66` (`fixLine`); desktop `CoachDashboard.jsx:920` keeps the lead as text when `fixLine`, adds `ds-fixbtn` at `:946-955`; phone `:832`. |
| U3 fix line only on Attention, never twice | PASS | Other lenses return the grader directly (`rosterStatus.js` `LENS_GRADERS`), which carries no `fixLine`; `fixLine` false when the fix text is the lead (`:66`). |
| U4 record header by tone | PASS | `ClientView.jsx:2877-2881` colour, `:2904` weight. |
| U5 pre-first grey in every check-in slot | PASS | Panel `ClientView.jsx:2995`; rail/section badge `:2527` (badge reads `railMeta.checkIn`, `:3942-3953`); phone destination `:2345` (`.cv-dest-meta` is muted by default); section body `:3987` → `CheckinReview.jsx:48`; roster Check-in lens `attentionLevel.js:100`. Loading state fixed in round 2 (F2). |
| U6 Today row under TodayPanel, today only, plain text | PASS | `Log.jsx:1970-1977`; styles `index.css:3823-3842`. (Line numbers are from round 1; `Log.jsx` grew by about 10 lines in round 2.) |
| U7 hint as caption, `aria-describedby`, no dismiss | PASS | `Log.jsx:2697`, `:2705`; `index.css:3845-3853`. |
| U8 no motion | PASS | Only the 140ms colour transition on `.today-due` (`index.css:3833`), the same as `ds-fixbtn`. |
| U9 fail toward today, claims fail closed | PASS | Unknown join → no grace (`firstWeek.js:24`), no first due (`:37`); targets read error → `noTargets` (`firstWeek.js:110`, `Dashboard.jsx:504`); `day_complete` error → `everCompleted` null → no hint (`Log.jsx:521-525`, `firstWeek.js:121`); alerts error → no row (`Log.jsx:543-547`). |

## 1. Roster (CoachDashboard) · ux §2, matrix 9a

| State | Result | Evidence |
|---|---|---|
| Loading | PASS | Unchanged skeleton; no new branch. |
| Empty roster | PASS | Nothing new renders without rows. |
| Grace, no targets: `Joined {day}` grey + `No targets set ›` line 2, no Nudge | PASS | `attentionLevel.js:64`, `:139-141`; `CoachDashboard.jsx:946-955`; Nudge gate `nudgeReason.js:13` with `inGrace` passed at `CoachDashboard.jsx:803`. |
| Grace, targets set: one grey line | PASS | No fixer → `fixLine` false. |
| Grace, paused: paused wins, no fix line | PASS | `rosterStatus.js` returns `Paused until` before grading; Nudge null on paused (`CoachDashboard.jsx:803`). |
| Post-grace, never logged, no targets: red + fix line + Nudge | PASS | `attentionLevel.js` red `Never logged` leads; fixer still carried (`:139`); covered by `attentionLevel.test.js` "fixes stay visible". |
| Logged, no targets, any week | PASS | Same `fixer` rule. |
| Pre-first check-in, logging fine | PASS | `attentionLevel.js:121` drops pre-first from the roll-up. |
| After first due, nothing in: red `No check-in` + check-in Nudge | PASS | `attentionLevel.js:105`; `nudgeReason.js:20` only gated while `preFirstCheckin`. |
| Grades unavailable / join missing | PASS | `rosterStatus` `—` branch unchanged; `firstWeek.js:24`. |
| Check-in lens: `First check-in due {day}` grey, `tomorrow` → weekday | PASS | `attentionLevel.js:100-103`. Accepting the PM tie-break; ux §8 updated. |
| Last logged lens: `Joined {day}`, no fix line | PASS | `LENS_GRADERS.recent` = `gradeLogging`. |
| Tiles: At risk excludes grace, Needs attention counts it, "Checked in" denominator (AC 31) | PASS | `summarizeRoster` level fold; `notLogging` excludes grace `attentionLevel.js:174`; `CoachDashboard.jsx:637`. |
| Desktop fix button: `ds-fixbtn`, fit-content, chevron 12/2.5, `?focus=targets` | PASS | `CoachDashboard.jsx:946-955`; `.ds-fixbtn` has `width: fit-content` (`index.css:385-388`), so the column's stretch does not widen it. |
| Phone fix line: muted `--text-sm`, normal, one line, inside the link | PASS | `index.css:1195`; inside `<Link>` whose URL carries `?focus=` (`CoachDashboard.jsx:813-815`). |
| Row height budgets (≤82px desktop, ≤86px phone), column x-positions identical across 1/2/3-line rows (A4) | PENDING | Screenshot. Code adds one 18px line in a fixed grid column; no column width changed. |
| Light / dark, 375 / 768 / 1280 / 1512 (AC 9, 13) | PENDING | Screenshot matrix ux §9a. |

## 2. Client record (ClientView) · ux §3, matrix 9b

| State | Result | Evidence |
|---|---|---|
| Grace, no targets, pre-first: panel `Joined Tue` grey normal; check-in card grey normal + Request | PASS | `ClientView.jsx:3023` (setup → muted, normal), `:2982` (`TONE_COLOR.setup`), `:2995`, `:3061` (`plain` → normal). |
| Header (<1440): `Joined Tue · No targets set` grey, no `Nudge to log` | PASS | `:2877-2881`, `:2904`; Nudge null in grace `:2885-2889`. |
| Rail (1024-1439): no `Due` meta, no section badge, body `First check-in due Sun` | PASS | `:2527`, `:3942-3953`, `:3987`. |
| Phone destination (<1024): `Due {day}` grey | PASS | `:2345`; `.cv-dest-meta` muted when no tone (`index.css:1400`). |
| Pre-first, submitted early: normal states | PASS | `preFirstCheckin` requires `!clientCheckIn` (`:551`); the `Sent … waiting for your review` branch is first (`:2991`). |
| Pre-first, coach requested: request state wins | PASS | Request branch precedes pre-first (`:2994-2995`). |
| Paused: existing paused handling | PASS | `preFirstCheckin && !paused` (`:2995`). |
| After first due, missed: amber card + Nudge/Request | PASS | Falls through to the existing branch. |
| Grace Nudge never flashes while loading | PASS | `nudge` withheld until `statusStats` (`:2885`). |
| Loading: no flash of a false check-in alarm | PASS (fixed in round 2) | F2 above; `ClientView.jsx:556`, `:2349`, `:2532`, `:3002`. |
| Panel height unchanged at 1512 | PENDING | Screenshot (AC 22). Code: values replace one-line text. |
| Light / dark | PENDING | Screenshot. |

## 3. Client Today: check-in row (Log) · ux §4, matrix 9c

| State | Result | Evidence |
|---|---|---|
| Not due / before first due window | PASS | `checkinSchedule` `due` (`firstWeek.js:49-66`); row needs `checkinOwed` (`Log.jsx:1970`). |
| Due, today | PASS | `Log.jsx:1970-1977`; copy `{Cadence} check-in due {day}` with `cadenceLabel` and `formatDueDay` (keeps `tomorrow`, per ruling). |
| Same rule as the bell (AC 21) | PASS | Row reads `computeClientAlerts().checkInDue` (`Log.jsx:543`), which is `sched.due` (`clientStats.js:209-216`). |
| Paused / request open outside window / no coach / coach / past day | PASS | `paused` into the schedule (`clientStats.js:209`); request not in `due`; role + `activeCoachId` + `selectedDate === today` gates at `Log.jsx:1970`. |
| Loading / error: nothing | PASS | `checkinOwed` starts null; `.catch` → null (`Log.jsx:543-547`). |
| Submitted this period: nothing (AC 20 "none once submitted") | PASS (fixed in round 2) | F1 above; `Log.jsx:382`, `:399`, `:534`. |
| Phone ≤600: full width, 44px, chevron at right edge | PASS | `index.css:3839-3842`. |
| Desktop: inline, fit-content, 30px, chevron after text | PASS | `index.css:3823-3834`. |
| Type progression muted → text-dim → text, focus ring | PASS | `index.css:3831-3837`. |
| Chevron `aria-hidden` | PASS | `Icon` sets `aria-hidden="true"` (`src/components/ui/Icon.jsx:122`) and the call passes it too. |
| Visuals at 375 / 768 / 1280 / 1512, light/dark (AC 22) | PENDING | Screenshot; tap target on the real-phone list. |

## 4. Client Today: Mark day complete hint (Log) · ux §5

| State | Result | Evidence |
|---|---|---|
| Empty day: nothing | PASS | `entries.length > 0` on both button and hint (`Log.jsx:2705`). |
| First entry, never completed: button + hint | PASS | `showDayCompleteHint` (`firstWeek.js:121`), `Log.jsx:504`. |
| Tapped: hint gone | PASS | `setEverCompleted(... true)` on mark (`Log.jsx:996`). |
| Undo of the only completed day: hint returns (Q6) | PASS | Re-read on undo (`Log.jsx` `toggleDayComplete`, `readEverCompleted` `:521`). |
| Has completed any earlier day: button only | PASS | `limit(1)` existence read. |
| Loading / error: button only | PASS | `everCompleted` null; `coachFirst !== null` also required (`:504`). |
| No coach name: no-name variant | PASS | `Log.jsx:2706`. |
| Never for coach / solo / client without coach | PASS | `firstWeek.js:121-123`. |
| `aria-describedby` only while the hint renders | PASS | `Log.jsx:2697`. |
| 6px under the button, `--text-xs` muted, 48ch | PASS | `index.css:3845-3853`. The `calc(var(--space-6) - var(--space-md))` margin is correct: the meals section is a flex column with `gap: var(--space-md)` (`Log.jsx:1520`). Accepting deviation 1. |
| No stored flag (AC 24) | PASS | No file under `supabase/` changed. |
| Wrap ≤ 2 lines at 375, light/dark | PENDING | Screenshot; on the real-phone list. |

## 5. Client Progress: targets sentence and `To do` (Dashboard) · ux §6, matrix 9d

| State | Result | Evidence |
|---|---|---|
| Coach-set → `coachSet`; no targets → `noTargets`; own → `ownTargets` | PASS | `firstWeek.js:109-118` (latest `target_versions.set_by`, fallback `updated_by`, per ruling A2); read at `Dashboard.jsx:497`; render `:1312`. |
| Loading: withheld, height kept | PASS | `targetsWriter.loaded` gate; `minHeight` one line (`Dashboard.jsx:1309`). |
| Error: `noTargets` | PASS | `failed` → `noTargets`. |
| Solo / coach: existing sentence | PASS | Non-client branch unchanged. |
| `To do` withheld while pre-first and not due (AC 32) | PASS | `Dashboard.jsx:604`, `:1358`. |
| ≤ 2 lines at 375, no card growth, light/dark | PENDING | Screenshot. Copy is ≤ 90 chars (`firstWeekCopy.js`). |

## 6. Accessibility · ux §7

| Item | Result | Evidence |
|---|---|---|
| Roster focus order: name → fix → Nudge → Message → More | PASS | Fix button in DOM order inside the status cell (`CoachDashboard.jsx:946`). |
| Fix button accessible name begins with visible text (2.5.3) | PASS | `No targets set. Set targets for {name}` (`CoachDashboard.jsx:950`). |
| Phone row: one link, fix text adds no stop, no aria override | PASS | `:832` is a plain span inside the link. VoiceOver run-together check: PENDING (real phone). |
| Today row: one stop, native link | PASS | `Log.jsx:1972`. |
| Today row arrival: `?focus=checkin` lands focus on the section, not only scroll | PASS (fixed in round 2) | F3 above; `Dashboard.jsx:290`, `:1357`. |
| Hint not focusable, read via `aria-describedby` | PASS | `<p>` with id (`Log.jsx:2705`). |
| Contrast: all new text on `--color-muted` (≥5.2:1 both themes) | PASS | `index.css:1195`, `:3831`, `:3851`. `ds-fixbtn` rest contrast stays a logged follow-on (D3), unchanged per AC 12. |
| Motion: none new; reduced-motion covered | PASS | U8 above. |

---

## Round 1 failures (all fixed in round 2)

**F1 · The Today check-in row stays after the client submits.** `/log` is a kept-alive tab (`App.jsx:59` `KEPT_TABS`, `:322-327`). The row's read lives in an effect keyed on `[session?.user?.id, profile?.role, activeCoachId]` (`Log.jsx:529-550`), none of which change when the client goes to Progress, submits and comes back. The tab-return refresh (`Log.jsx:379-382`) does not re-read it. Result: `Weekly check-in due Sun ›` keeps pointing at a check-in that is already in, until a full reload; the same gap means the row does not appear when a due window opens while the app stays open across midnight. ux §4 "Submitted this period: nothing" and AC 20 "none once submitted".
Fix: pull the `computeClientAlerts` read into a small function and call it from the `useTabReturn` callback as well (silent refresh, no placeholder, as that hook asks). `everCompleted` does not need this: it is set locally on mark and undo.

**F2 · The record flashes an amber "Due" for a pre-first client while stats load.** `preFirstCheckin` is false until `statusStats` arrives (`ClientView.jsx:551`), and `fetchClientStatus` (`:1477-1484`, several queries inside `computeClientStats`) resolves after the client's check-in read (`:1198`). Until then the panel card shows amber `Due this period, not in yet.` (`:2996`), the rail and section badge show amber `Due` (`:2527`), and the phone destination shows `None yet` (`:2346`), then each flips to grey. ux §3 Loading row ("check-in text not rendered until stats resolve") and matrix 9b "loading: no flash". It is the exact false alarm this feature removes, shown for a second on every visit to a new client.
Fix: while `!statusStats`, withhold the check-in card's text and action, the `checkIn` rail meta and the `checkIn` destination value (return `null`), the same way `nudge` is already withheld at `:2885`. Panel height must not change: keep the card's text line (empty, with its line height) rather than dropping the element.

**F3 · Arriving from the Today row scrolls but does not move focus.** `Dashboard.jsx:281-297` scrolls `#section-checkin` into view and leaves keyboard and screen-reader focus on the link the client just activated on the now-hidden Today tab. ux §7 Keyboard asked for focus on the section heading. Fix: after `scrollIntoView`, focus the section's heading (or the section with `tabIndex={-1}`) using `{ preventScroll: true }`. This also fixes the same gap for the bell's existing `?focus=checkin`.

## Notes (no change requested)

- The record header now colours the whole `reasons.join(' · ')` string by the lead tone, so `No targets set · Awaiting your review` reads grey, not amber. That is U4 working as designed (the roster has always coloured by the lead), and the yellow reason is still in the words. Recorded so nobody reads it as a regression.
- Deviation 2 (`target_versions` read for every role), 3 (render-time gates) and 4 (`firstCheckinDue` required) have no visible effect. Accepted.
- ux.md is now rev 1.1: §1d and §6 name `target_versions.set_by` (ruling A2) and §8 records the accepted `tomorrow` → weekday rule for `coach.checkin.firstDue`.

## Still owed before this review can pass in full

1. ~~F1, F2, F3 fixed and re-reviewed~~: done in round 2.
2. The ux §9 screenshot matrix (states × 375/768/1280/1512 × light/dark × none/one/many), for AC 9, 13 and 22 and every PENDING row above. Taken only on an app that is already running, per the team rule.
3. Real-phone list (founder, end of work): Today row tap target, Mark-day hint wrap at 375, roster phone row with the fix line, VoiceOver reading of the phone row, and VoiceOver arriving on the check-in section from the Today row (F3).
4. Screenshot additions from round 2: a record opened on a pre-first client while its stats load shows no amber and the panel does not change height (F2); the keyboard focus ring on the check-in card in both themes (F3).
