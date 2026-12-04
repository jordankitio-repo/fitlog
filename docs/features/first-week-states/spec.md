# First-week states: spec

Owner: PM · 2026-12-04 · rev 2 (rulings on team-log open questions) · branch `feat/first-week-states` · backlog #6 · brief: `research/verdict.md` (ranks 1, 2, 3, 5, 7)

Code references re-checked on this branch (base c6e72f4).

## Problem

The roster lies about a brand-new client, at the moment a coach first sees Gardnr work.

- A client who joined five minutes ago reads red "Never logged" (`src/utils/attentionLevel.js:60`) with red "No check-in" (`:92`), and is counted under **At risk** (`summarizeRoster`, `:150`).
- The roster and the client record offer a **Nudge** that tells the client they've "gone quiet" (`src/utils/nudgeReason.js:9` fires on `daysSinceLog === null`; called at `CoachDashboard.jsx:800` and `ClientView.jsx:2864`).
- The one useful next step, "No targets set ›", is hidden. Attention carries only the worst grade's `fix` (`attentionLevel.js:122`), and red "Never logged" has none, so the `ds-fixbtn` (`CoachDashboard.jsx:913`) never renders on the default lens.
- The coach's client panel says "Due this period, not in yet." in amber (`ClientView.jsx:2967`) for a client who could not have checked in yet.
- The client is told "Your coach has set your targets." whether or not the coach has (`src/pages/Dashboard.jsx:1291`).
- Clients land on Today, but the check-in lives on Progress; Today has no pointer to it (designer research K6).
- "Mark day complete" (`src/pages/Log.jsx:2644`) has no hint that the coach sees it, so clients skip the one signal the coach gets for "I'm done today".

Product lens: a false "slipping" signal on day 0 teaches the coach to ignore the very signal that is the product, and hides the action that would actually help (set targets). This is activation, and activation is the constraint (~10 weekly-active coaches).

## Who it is for

1. **A coach in their first week** whose first real client has just joined. Most important user.
2. **Any coach adding a client later** (bulk invite, migration). Same states, every time.
3. **A new client in their first week**, on Today and Progress.

## Success measure (no new tracking)

Read by hand after the first ten outreach coaches, from existing columns:
- **Zero** Nudges sent within 48h of joining to clients with no log: `coach_clients.last_nudged_at - coach_clients.created_at < 48h` and no `nutrition_log` row dated on or after the join date before the nudge.
- **Share of first clients with targets set within 48h of joining** (`targets` / `target_versions` first coach-set row vs `coach_clients.created_at`). Baseline is unknown today; record it, don't promise a number.
- `docs/features/first-run-guidance/activation.sql` (invite within 60 min, first meal within 60 min) does not get worse.

## Smallest version

**Definitions used below**
- **Joined** = `coach_clients.created_at` (full timestamp, not the date-split used for lock state).
- **Own log** = a `nutrition_log` row dated on or after the join date (the same table "Never logged" already reads). Imported history dated before joining does not count, so a migrated client also gets grace.
- **Grace** = joined less than 48 hours ago AND no own log. Grace ends at whichever comes first (founder default).
- **First check-in due day** = the due day of the check-in period that contains the join date; if the join date falls inside that period's due window (its last 3 days, `checkinPeriod().dueWindow`), the due day of the next period instead. Uses the client's own cadence and weekday.
- **Pre-first check-in** = no check-in on record and today is on or before the first check-in due day.

**1. Grace state (coach).** A client in grace reads grey "Joined {day}" on the Attention and Last logged lenses and in the client record. Grey is the existing `setup` tone (nothing to grade yet). Not red anywhere, not counted in At risk, no log Nudge (roster or client record). When grace ends without a log, today's behaviour returns: red "Never logged".

**2. Fixes stay visible (coach).** When any of a client's grades carries a `fix` (today only "No targets set" → targets), the Attention cell shows that fix as a working "No targets set ›" control even when a fix-less red or grey outranks it. The outranking grade's text stays visible. How the two sit together (second line, order) is the designer's call.

**3. Honest targets sentence (client).** On the client's empty-account card (Progress), "Your coach has set your targets." shows only when the coach set them: a `targets` row exists with at least one target and the writer of the latest `target_versions` row (`set_by`) is not the client, falling back to `targets.updated_by` only when no version row exists (rev 2, team-log A2: onboarding's goal-weight write stamps `updated_by` with the client). Otherwise a neutral line (no claim the coach acted). Marketing writes the variants. No migration.

**4. No early check-in grade.**
- Coach: while pre-first check-in, the check-in grade is not red and is not a reason in Attention; the Check-in lens and the client panel's check-in card show muted "First check-in due {day}". No check-in Nudge. After the due day passes with nothing in, today's red "No check-in" returns.
- Client: on Today, while a check-in is due (the same rule as the bell's `checkInDue`, `clientStats.js:188`, made to respect the first due day), one muted row "{Cadence} check-in due {day} ›" links to `/?focus=checkin`. Gone once submitted.

**5. Mark day complete hint (client).** For a client with an active coach, one muted line under "Mark day complete" saying their coach sees it, shown until the client has any `day_complete` row. Derived from existing rows, no new flag.

## Out of scope (and why)

| Cut | Why |
|---|---|
| Product tours, spotlight overlays, welcome video | Research verdict: no evidence they lift activation; maintenance and WCAG cost. |
| EmptyState `message`→`description` bug (rank 4) | Already shipped in 1c23ab3. |
| InfoTip WCAG 1.4.13 fix (rank 6) | Real but separate; one component, follow-on. |
| Disabling Meeting prep / Weekly report on day 0, renaming "Groundwork" (rank 8) | Follow-on; not part of the false-alarm problem. |
| `auto-nudge` edge function | It already waits from the join date for never-logged clients (min `nudge_after_days` = 2, `auto-nudge/index.ts:88`). The imported-history edge would need a function deploy; not worth it at ~0 migrated clients. Logged as a follow-on. |
| A new "New" roster tile or filter | Grace uses the existing grey `setup` tone, so no new tile, colour or count. |
| Any coach-facing sentence interpreting the new client ("They're settling in") | No-interpretive-sentences rule. Figures and states only. |
| Stored "seen" flags, migrations | Everything derives from existing rows. If the architect finds a migration unavoidable, it is written, not applied. |
| Coach-requested check-ins on Today | The existing Progress card and bell handle requests; one row, one rule. |
| Pricing, trial, card copy | Billing is off. |
| Day-0 lock for migrated / coach-switching clients (team-log A1) | Real, but outside ranks 1-7 and ~0 such clients today. Queued as the first follow-on in BACKLOG, ahead of #4. |
| `ds-fixbtn` / `ds-sortbtn` rest contrast (team-log D3) | Design-system change to two shared controls; rides with rank 6 (InfoTip a11y) in the WCAG follow-on. |

## Acceptance criteria

Each is yes/no. Screenshot-only items are marked (shot); reviewers mark them PENDING, not FAIL, until shots exist.

**Grace**
1. A unit test shows `gradeLogging` (or its replacement) returns grey `setup` tone with text starting "Joined" for a client joined < 48h ago with no own log.
2. A unit test shows the same client 48h+ after joining with no own log returns red "Never logged".
3. A unit test shows a client joined < 48h ago with one own log is graded on logging as today (not "Joined").
4. A unit test shows a client with imported `nutrition_log` rows dated before the join date, joined < 48h ago and no own log since, is in grace.
5. A unit test shows `summarizeRoster` does not count a grace client in `atRisk`.
6. A unit test shows `nudgeReason` returns no `log` nudge for a grace client; both call sites (`CoachDashboard.jsx`, `ClientView.jsx`) pass the grace input.
7. Grace is computed from the full `coach_clients.created_at` timestamp (code reference in build-notes), not the date-only string.
8. The coach bell (`NotificationCenter.jsx`) raises no red alert for a grace client (follows from Attention; test or code reference).
9. (shot) Roster at phone and desktop width, light and dark: a grace client reads grey "Joined {day}", no red text on the row, no Nudge button.

**Fix surfacing**
10. A unit test shows that for a client whose grades are red "Never logged" (post-grace) plus "No targets set", the Attention status carries `fix: 'targets'` and keeps "Never logged" as its lead text.
11. A unit test shows the same for a grace client with no targets.
12. On desktop the fix renders as the existing `ds-fixbtn` and opens `/client/:id?focus=targets`; on phone the row link carries `?focus=targets` and "No targets set" is visible text on the row (code reference).
13. (shot) Desktop and phone rows showing both the outranking grade and "No targets set ›".

**Targets sentence**
14. The "Your coach has set your targets." sentence renders only when a targets row has at least one target and the latest `target_versions.set_by` (fallback `targets.updated_by` when no version row) is not the client; a coach-set row later stamped `updated_by` = client by onboarding's goal weight still reads "coach set" (code reference + test of `firstDayTargetsKey`).
15. With no targets, or client-written starting targets, a neutral line from `copy.md` renders instead and makes no claim that the coach acted.

**Check-in**
16. A unit test of the first-due-day helper covers: join early in a weekly period → that period's due day; join inside the due window → next period's due day; a fortnightly cadence; a non-default due weekday.
17. A unit test shows the check-in grade is not red, and not in Attention's reasons, while pre-first check-in; and is red "No check-in" the day after the first due day with nothing submitted.
18. The coach client panel's check-in card shows muted "First check-in due {day}" (no amber, no red) while pre-first check-in (code reference).
19. No check-in Nudge is offered while pre-first check-in (test or code reference).
20. Client Today shows exactly one muted "{Cadence} check-in due {day} ›" row while a check-in is due, linking to `/?focus=checkin`, and none once submitted or while paused.
21. The bell's client "check-in due" alert and the Today row use the same rule (one shared helper; code reference).
22. (shot) Coach panel pre-first check-in; client Today with the due row, phone, light and dark.

**Mark day complete**
23. For a client with an active coach and no `day_complete` rows, one muted line under "Mark day complete" says the coach sees it; with any row it does not render; never renders for a coach or a client with no coach (code reference).
24. No new table, column or stored flag for the hint (diff check).

**Rules and hygiene**
25. Every new status is plain coloured text: no pill, no dot, no badge container (code reference; design-review).
26. No new coach-facing interpretive sentence; new coach strings are states or dates only.
27. Today gets only the one check-in row; on Progress, nothing new besides the corrected sentence and the withheld `To do` badge (AC 32).
28. No migration applied; any migration file present is reasoned in design.md. No edge function changes.
29. No string mentions price, trial or card.
30. `npm test` (vitest) passes, `npm run build` passes, existing `attentionLevel`, `nudgeReason`, `lockState`, `dateHelpers` tests still pass.

**Added in rev 2 (PM rulings D1, D2, 2026-12-04)**
31. The roster's "Checked in this week" tile excludes pre-first check-in clients from its denominator (`clients.filter(c => !clientStats[c.client_id]?.preFirstCheckin).length`); numerator unchanged (code reference). No new tile, label or colour.
32. The client's Progress check-in section shows no `To do` badge while the client is pre-first check-in and outside the due window (`checkinSchedule(...).preFirst && !...due`); `Requested` and every other case behave as today. `fetchCheckIn` adds `created_at` to its `coach_clients` select to feed the shared helper (code reference + a `checkinSchedule` test).
