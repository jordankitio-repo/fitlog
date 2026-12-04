# First-week states: technical design

Status: ready to build. Owner: architect. Branch: `feat/first-week-states` (base c6e72f4).
Rev 1 · 2026-12-04. Built from [spec.md](spec.md) (30 AC), [ux.md](ux.md) rev 1 (U1-U9), [copy.md](copy.md) rev 1 and [team-log.md](team-log.md). Where this doc and `ux.md` differ on look, flow, tokens or states, `ux.md` wins. Where they differ on data, rules or feasibility, this doc wins and the difference is logged in team-log. Every file:line below was re-read on this branch.

## Verdict

Front-end only. **No migration, no RLS or grant change, no edge function change, no new tracking, no stored flag.** Every rule derives from columns the app already reads: `coach_clients.created_at` (full timestamp), the `client_last_log_dates` RPC (which already excludes imported rows, `20261107000000_client_migration.sql:557`), `check_ins`, `target_versions.set_by` and `day_complete`. All rule logic lives in one new pure module, `src/utils/firstWeek.js`, so the roster, the client record, the coach bell, the client bell and the client's Today row cannot disagree.

Two findings change rule details relative to the spec. Both are settled here on feasibility grounds and logged for the PM (team-log A1, A2):
- **The targets sentence keys on `target_versions.set_by`, not `targets.updated_by` (AC 14).** Onboarding writes `weight_goal` onto a coach-set targets row (`Onboarding.jsx:201`), and the stamp trigger then sets `updated_by` to the client. The spec's rule would tell that client "You're starting with your own targets" when the coach set them. `target_versions` only gets a row when a graded field changes, and its `set_by` honours `targets_acting_as()` for plan-on-invite (`20261107000000_client_migration.sql:128-133`).
- **Imported history and a coach switch can lock a client on day 0** (`lockState.js:18` uses the last log as the baseline even when it predates the join, and four client-side reads include imported rows). That is outside the five ranks, so it is **proposed, not designed in** (A1). The grace rule below still behaves correctly without it.

---

## 1. What changes, file by file

| File | New / edited | What |
|---|---|---|
| `src/utils/firstWeek.js` | **new** | Pure, no React, no Supabase. `GRACE_MS`, `inGrace`, `firstCheckinDue`, `checkinSchedule`, `formatJoinDay`, `formatDueDay`, `firstDayTargetsKey`, `showDayCompleteHint`. §3. |
| `src/utils/firstWeek.test.js` | **new** | Vitest for every function above. §9. |
| `src/utils/firstWeekCopy.js` | **new** | The `copy.md` strings verbatim, keyed as `ux.md` §8, same shape as `suggestedMealsCopy.js`. JSX and graders never carry a literal for this feature. |
| `src/utils/clientStats.js` | edited | `computeClientStats` adds `joinedAt`, `inGrace`, `firstCheckinDue`, `preFirstCheckin` and gates `checkinDue` by the first due day. `computeClientAlerts` uses `checkinSchedule` and also returns `checkinDueDate`. §4. |
| `src/utils/attentionLevel.js` | edited | `gradeLogging` returns grace; `gradeCheckin` returns pre-first; `attentionLevel` drops pre-first from the roll-up and carries the first fix from any grade (`fix`, `fixText`); `summarizeRoster.notLogging` excludes grace. §5. |
| `src/utils/rosterStatus.js` | edited | Attention returns `fix`, `fixText`, `fixLine`. §5. |
| `src/utils/nudgeReason.js` | edited | New inputs `inGrace`, `preFirstCheckin`. §5. |
| `src/utils/attentionLevel.test.js`, `rosterStatus.test.js`, `nudgeReason.test.js` | edited | New cases. §9. Existing cases unchanged and still pass. |
| `src/pages/CoachDashboard.jsx` | edited | Pass `inGrace` / `preFirstCheckin` to `nudgeReason` (`:800`); desktop status cell renders the fix line (`:913`); phone row renders `rost-m-fix` (`:816-838`). |
| `src/index.css` | edited | One rule: `.rost-m-fix` (next to `.rost-m-locked`, `:1192`). `.today-due` (§7c). Nothing else. |
| `src/pages/ClientView.jsx` | edited | Header tone by `tone` (U4, `:2861`); panel logging line maps `setup` (`:2957`, `:2996`); check-in card pre-first branch (`:2966`); rail meta (`:2514`); destination value (`:2334`); `CheckinReview` empty text (`:3953`); nudge inputs (`:2864`). |
| `src/components/CheckinReview.jsx` | edited | Optional prop `emptyText` (default today's "No check-in submitted yet."). `:51`. |
| `src/pages/Log.jsx` | edited | Today check-in row under `TodayPanel` (`:1917`); `everCompleted` read + Mark-day hint (`:2635`); coach first-name read gate widened (`:494`). |
| `src/pages/Dashboard.jsx` | edited | `fetchTargets` adds the latest `target_versions.set_by` and a load state; empty card sentence by `firstDayTargetsKey` (`:1288`). |
| `src/components/NotificationCenter.jsx` | **unchanged** | Coach alerts follow `attentionLevel`; client alert follows `computeClientAlerts.checkInDue`. Both change underneath it (AC 8, AC 21). |

Not touched: `supabase/` (no migration, no function), `lockState.js` (pending A1), `auto-nudge` (spec Out of scope, Q5), `Onboarding.jsx`, `TodayPanel`, `Row`, `Button`, `Panel`, the tiles in `RosterBanner` (pending D1).

---

## 2. Data

### Sources, all existing

| Fact | Source | Already read by | RLS |
|---|---|---|---|
| Joined | `coach_clients.created_at` (timestamptz, full value) | `CoachDashboard.jsx:319`, `NotificationCenter.jsx:101`, `ClientView.jsx:1472`, `computeClientAlerts` | coach reads own rows; client reads own row |
| Last own log | `client_last_log_dates` RPC, `import_id is null` already applied | `computeClientStats` | security invoker, existing |
| Latest check-in | `check_ins` (8-week window, `latestCheckIn`) | `computeClientStats`, `computeClientAlerts` | existing |
| Who set the current targets | `target_versions.set_by`, latest `effective_date` | **new read** in `Dashboard.jsx` (client reading own rows) | `target_versions_select_own` (`20261101000000_target_versions.sql:60`), `grant select … to authenticated` (`:71`) |
| Ever completed a day | `day_complete` (`user_id`, any row) | **new read** in `Log.jsx` | `day_complete_owner` (`20260615030000_day_complete.sql:22`), grants `:33` |

`coach_clients.created_at` is **not reset** when a client re-joins the same coach (`accept_invitation` `on conflict … do update` leaves it, `20261111000000_coach_lapse.sql:243-248`). A returning client therefore gets no grace and no pre-first check-in. That is correct: they are not new, and it fails toward today's behaviour (U9).

### Migration

None. Considered and rejected:
- A `first_logged_at` / `hint_seen` column: forbidden by AC 24 and unnecessary.
- Changing `client_last_log_dates` to return "own log since joining": the max own date is enough (§3a).

### Grants / prod probe

No schema change, so no grant drift to probe. One read-only check the founder can run after merge, because `target_versions` is newly read by the **client** role from the browser (it was coach- and server-read before):

```sql
-- prod, read-only: authenticated may select target_versions (expect true)
select has_table_privilege('authenticated', 'public.target_versions', 'select');
select has_table_privilege('authenticated', 'public.day_complete', 'select');
```

If either is false, the page still renders correctly (claims fail closed, §7), and the fix is a one-line grant, not this feature.

---

## 3. `src/utils/firstWeek.js` (pure)

All functions take `now` as an argument (default `new Date()`), so tests pin time. Dates are local `YYYY-MM-DD` strings via the existing `toLocalDateString` / `addDays` / `parseLocalDateString` (`dateHelpers.js`).

### 3a. Grace

```js
export const GRACE_MS = 48 * 60 * 60 * 1000

// joinedAt: coach_clients.created_at (ISO string). lastOwnLogDate: the RPC's
// last_logged_date (own rows only) or null.
export function inGrace({ joinedAt, lastOwnLogDate, now = new Date() }) {
  const t = Date.parse(joinedAt ?? '')
  if (!Number.isFinite(t)) return false                // U9: unknown join -> today's grading
  const age = now.getTime() - t
  if (age >= GRACE_MS) return false                     // 48h passed
  // "Own log since joining" = own log dated on/after the day BEFORE the join
  // day (local). The day of slack covers a client west of the coach logging
  // that evening (their logged_date is the coach's "yesterday").
  if (!lastOwnLogDate) return true
  const floor = toLocalDateString(addDays(new Date(t), -1))
  return lastOwnLogDate < floor
}
```

- **Ends at whichever comes first** (founder default): 48h by the clock, or the first own log.
- **Imported history** never ends grace: the RPC excludes `import_id` rows (AC 4 holds by construction; the test feeds `lastOwnLogDate: null` for an imported-only client and an old own date for a coach switcher).
- **Coach switcher** (own logs with a previous coach, none since joining this one): in grace. Their last own log from yesterday ends grace (slack day): the coach sees "Logged yesterday", which is true.
- **Clock skew** (`age < 0`, join stamped seconds in the future): still grace. Correct.
- **Full timestamp** (AC 7): `relationship.created_at` is passed whole; the `.split('T')[0]` at `clientStats.js:63` stays for `resolveLockState` only.

### 3b. First check-in due day and the shared schedule

```js
// The due day of the period that contains the join; if the join falls inside
// that period's due window (last 3 days), the next period's due day (Q3).
export function firstCheckinDue({ joinedAt, intervalWeeks = 1, weekday = DEFAULT_CHECKIN_WEEKDAY }) {
  const t = Date.parse(joinedAt ?? ''); if (!Number.isFinite(t)) return null
  const p = checkinPeriod(intervalWeeks, new Date(t), weekday)
  return toLocalDateString(p.dueWindow ? addDays(p.end, p.intervalWeeks * 7) : p.end)
}

// One rule for: coach Nudge gate, coach grade, client bell, client Today row.
export function checkinSchedule({ joinedAt, intervalWeeks, weekday, latest, paused = false, now = new Date() }) {
  const period = checkinPeriod(intervalWeeks || 1, now, weekday ?? DEFAULT_CHECKIN_WEEKDAY)
  const today = toLocalDateString(now)
  const firstDue = firstCheckinDue({ joinedAt, intervalWeeks, weekday })
  const reachedFirst = !firstDue || toLocalDateString(period.end) >= firstDue
  const current = coversPeriod(latest, period)
  return {
    period,
    firstDue,                                            // 'YYYY-MM-DD' | null
    preFirst: Boolean(firstDue) && !latest && today <= firstDue,
    dueWindow: period.dueWindow && reachedFirst,         // replaces stats.checkinDue
    due: !paused && !current && period.dueWindow && reachedFirst,   // client "check-in due"
    dueDate: toLocalDateString(period.end),
  }
}
```

- **"First check-in period closed"** = `today > firstDue`. Until then, with no check-in on record, the client is `preFirst`: grey grade, no check-in reason in Attention, no check-in Nudge. The day after, red "No check-in" returns.
- `preFirst` and `due` can both be true (joined Sunday, Thursday is in the first period's window): the client's Today row shows "Weekly check-in due Sat", and the coach still sees grey "First check-in due Sat" with no Nudge until Saturday passes (spec AC 17/19).
- An early check-in ends `preFirst` (`latest` exists) and is graded as today (yellow "Awaiting your review").
- **Cadence or weekday changed after joining:** `firstDue` is recomputed with the current schedule. Accepted: the schedule the client is on now is the one they owe.
- **Timezones:** the join instant is turned into a local day on whichever device computes it. A coach and client far apart can disagree on the first period only if the join lands within a few hours of midnight on the day the due window opens. Worst case one side shows the first due one period later. Accepted and documented; no stored timezone exists to do better without a migration.

### 3c. Day formats (`copy.md` "Day format")

```js
export function formatJoinDay(joinedAt, now = new Date())   // today | yesterday | Tue | Dec 20
export function formatDueDay(dateStr, now = new Date(), { tomorrow = true } = {})  // today | tomorrow | Tue | Dec 20
```
Day difference by local calendar day (not 24h blocks). Weekday when 2-6 days away, `shortDay` style (`Dec 20`) beyond. `{ tomorrow: false }` renders the weekday instead, for `coach.checkin.firstDue` only, per marketing's 26-char note (designer's call; the option makes either answer a one-word change).

### 3d. Targets sentence key

```js
export function firstDayTargetsKey({ targets, latestSetBy, uid, failed }) {
  if (failed) return 'noTargets'                       // U9: claims fail closed
  if (targets === undefined) return null               // loading: withhold the paragraph
  if (!targets || !TARGET_KEYS.some(k => setsAnyDay(targets, k))) return 'noTargets'
  const writer = latestSetBy ?? targets.updated_by ?? null
  if (!writer) return 'noTargets'                      // unknown writer: no claim either way
  return writer === uid ? 'ownTargets' : 'coachSet'
}
```

### 3e. Mark-day hint

```js
export function showDayCompleteHint({ role, activeCoachId, everCompleted, hasEntries }) {
  return role === 'client' && Boolean(activeCoachId) && everCompleted === false && hasEntries
}
```
`everCompleted` is `null` while loading or after a failed read (U9: no hint).

---

## 4. `clientStats.js`

### `computeClientStats` (per client, after `checkIn` is known, `:67-73`)

```js
const sched = checkinSchedule({
  joinedAt: relationship?.created_at, intervalWeeks: interval,
  weekday: relationship?.checkin_weekday, latest: checkIn,
})
stats[id] = {
  ...existing,
  joinedAt: relationship?.created_at ?? null,
  inGrace: inGrace({ joinedAt: relationship?.created_at, lastOwnLogDate: lastLogDate }),
  firstCheckinDue: sched.firstDue,
  preFirstCheckin: sched.preFirst,
  checkinDue: sched.dueWindow,          // was period.dueWindow; now also gated by the first due day
}
```
No new query. Callers that pass `relationships = []` (none today in the app) get `joinedAt: null` → today's behaviour.

All three callers already select `created_at` on `coach_clients` (`CoachDashboard.jsx:319`, `NotificationCenter.jsx:101`, `ClientView.jsx:1472`). Nothing to add.

### `computeClientAlerts` (`:155`)

Replace the inline `period` / `checkInDue` with `checkinSchedule({ joinedAt: connection.created_at, …, latest: latestCheckIn(checkInRes.data), paused })`, return `checkInDue: sched.due` and add `checkinDueDate: sched.dueDate`. The bell (`NotificationCenter.jsx:203`) and the Today row (§7c) both read this one result (AC 21).

---

## 5. Rule changes: graders, Attention, Nudge

### `gradeLogging(s, now = new Date())` (`attentionLevel.js:58`)

```js
if (s?.lockInfo?.locked) return { text: 'Locked', tone: 'red' }       // unchanged, still first
if (s?.inGrace) return { text: copy.coach.status.joined(formatJoinDay(s.joinedAt, now)), tone: 'setup', grace: true }
// ... unchanged
```
Lock stays above grace: if a client is truly locked, the coach must see it. With today's code a just-joined client can be locked only through A1's cases, which the roster's RPC-based `lastLogDate` already avoids.

### `gradeCheckin(s, now = new Date())` (`:91`)

```js
if (!s?.checkIn) {
  if (s?.preFirstCheckin) return { text: copy.coach.checkin.firstDue(formatDueDay(s.firstCheckinDue, now, { tomorrow: false })), tone: 'setup', preFirst: true }
  return { text: 'No check-in', tone: 'red' }
}
```
This is what the Check-in lens shows (`LENS_GRADERS.checkin`).

### `attentionLevel(stats)` (`:106`)

```js
const graded = [gradeLogging(stats), gradeCompliance(stats), gradeCheckin(stats)]
  .filter(g => !g.preFirst)                              // not a reason, not a grade, while nothing is owed
  .sort(byToneRank)
const worst = graded[0]
const fixer = graded.find(g => g.fix)                    // any grade's fix, not just the worst's (rank 2)
return { level, tone: worst.tone, reasons, fix: fixer?.fix, fixText: fixer?.text }
```
- `reasons` filter is unchanged: "Nothing logged" is still dropped when logging is not green, and grace (`setup`) is not green, so a grace client with targets reads `Joined Tue`, without targets `Joined Tue · No targets set` (ux §3 header).
- A grace client: tone `setup`, level `yellow` → **Needs attention**, never **At risk** (Q1, AC 5). The coach bell raises a **yellow** item (`NotificationCenter.jsx:125`), not red (AC 8). Note for the PM: a grace client with targets set still raises that yellow bell item ("Joined today"). It is true and it is today's treatment of grey; logged as A3 in case the PM wants grace out of the bell.
- Pre-first + logging green + targets graded green → level `green`, "Logged today" (ux §2 state table).
- `compareByAttention` and the roster's sort (`CoachDashboard.jsx:566`) need no change: they read `tone`.

### `summarizeRoster` (`:147`)

`notLogging` excludes `s.inGrace`. (Not rendered today; kept honest.) `atRisk` / `review` follow `attentionLevel` with no edit.

### `rosterStatus(lens, s)`, Attention branch (`rosterStatus.js:58`)

```js
const t = attentionLevel(s)
if (t.level === 'green') return gradeLogging(s)
return { text: t.reasons[0], tone: t.tone, fix: t.fix, fixText: t.fixText,
         fixLine: Boolean(t.fix) && t.fixText !== t.reasons[0], title: … }
```
- `fix` keeps its meaning as the **destination** (phone row link `?focus=`, `:811`, `:870`), so AC 10/11 read `status.fix === 'targets'` with `status.text === 'Never logged'` / `'Joined …'`.
- `fixLine` tells the desktop cell whether the lead itself is the fix (render the lead as `ds-fixbtn`, today) or a second line is needed (U2). The Compliance lens has no `fixLine` (U3): its lead already is the fix.

### `nudgeReason` (`nudgeReason.js`)

```js
export function nudgeReason({ daysSinceLog, hasCheckIn, checkinDue, inGrace = false, preFirstCheckin = false, today = new Date() } = {}) {
  if (!inGrace && (daysSinceLog === null || (typeof daysSinceLog === 'number' && daysSinceLog >= 2))) return { key: 'log', days: daysSinceLog }
  const due = checkinDue ?? (today.getDay() >= 4)
  if (!hasCheckIn && due && !preFirstCheckin) return { key: 'checkin' }
  return null
}
```
Both call sites pass the new inputs from stats:
- `CoachDashboard.jsx:800`: `inGrace: s?.inGrace, preFirstCheckin: s?.preFirstCheckin` (and `checkinDue: s?.checkinDue`, already passed, now gated).
- `ClientView.jsx:2864`: `inGrace: statusStats?.inGrace, preFirstCheckin: statusStats?.preFirstCheckin, checkinDue: statusStats?.checkinDue ?? <today's expression>`. While `statusStats` is null (loading), `nudge` is `null` (new guard), so a grace client never flashes a Nudge. If the stats read fails, the record shows no Nudge; the roster still offers it. Accepted (ux §3 "no flash").

The server side (`nudge-client` edge function) is unchanged: it sends what the button asks for and is already rate-limited by `last_nudged_at`. Hiding the button is the whole fix.

---

## 6. Coach UI wiring (looks per ux.md §2-3; no new component)

**Roster desktop** (`CoachDashboard.jsx:909-939`):
```jsx
{status.fix && !status.fixLine ? <button className="ds-fixbtn ds-control" …>{status.text}<Icon …/></button>
 : <span style={…tone…}>{status.text}</span>}
{status.fixLine && (
  <button type="button" className="ds-fixbtn ds-control"
    aria-label={copy.coach.fix.targetsAria(name)}
    onClick={() => navigate(`/client/${c.client_id}?focus=${status.fix}`)}
    style={{ justifySelf: 'start', width: 'fit-content' }}>
    {status.fixText}<Icon name="right" size={12} strokeWidth={2.5} />
  </button>
)}
{locked line, unchanged}
```
`fixText` is the grade's own text, so the line reads `No targets set ›` (copy.md: visible text unchanged).

**Roster phone** (`:816-839`): inside `rost-m-body`, after `rost-m-state`: `{status.fixLine && <span className="rost-m-fix">{status.fixText}</span>}`. CSS: `.rost-m-fix { font-size: var(--text-sm); color: var(--color-muted); font-weight: var(--weight-normal); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }`. The link already carries `?focus=${status.fix}`.

**Client record** (`ClientView.jsx`):
- Header (U4, `:2861`): colour from `status.tone` (`red` error, `yellow` warning, `green` success, `setup` muted); weight normal for `green` / `setup`.
- Panel logging line (`:2957`, `:2996`): add `setup: 'var(--color-muted)'` to `TONE_COLOR`; weight normal for `setup`.
- Panel check-in card (`:2966`), order: unreviewed → request open → **pre-first** `{ text: firstDue(day), muted: true, action: requestButton }` → not current → current. Render `muted` as `--color-muted`, weight normal.
- Rail meta (`:2514`) and section badge (`:3915`, reads the rail meta): `!checkinCurrent && !preFirst ? Due : null`.
- Destination value (`:2334`): pre-first → `{ text: copy.coach.checkin.firstDueShort(day) }` in muted.
- `CheckinReview` (`:3953`): `emptyText={preFirst ? firstDue(day) : undefined}`. `CheckinReview` does not compute the rule.
- `preFirst` here = `statusStats?.preFirstCheckin && !clientCheckIn` (ClientView's own latest check-in can be fresher than the stats read after a submit).

---

## 7. Client UI wiring

### 7a. Targets sentence (`Dashboard.jsx`)
`fetchTargets` (`:483`): for the client role, run alongside the targets read:
```js
supabase.from('target_versions').select('set_by').eq('user_id', uid)
  .order('effective_date', { ascending: false }).limit(1).maybeSingle()
```
Keep `targets` / `latestSetBy` / `targetsFailed` in state with `undefined` = not loaded (today `targets` starts as `null`, which is indistinguishable from "no row"; add a separate `targetsLoaded` flag rather than changing what `targets` means for the rest of the page). The paragraph at `:1288` renders `copy.client.firstDay[key]`; `key === null` withholds it with the card's one-line `min-height` (ux §6). Solo and coach sentences unchanged. Either read failing → `noTargets`.

### 7b. Mark-day hint (`Log.jsx`)
- New state `everCompleted` (`null` initially). For role client with `activeCoachId`, read once: `supabase.from('day_complete').select('logged_date').eq('user_id', uid).limit(1)` → `rows.length > 0`; error → stays `null`.
- `toggleDayComplete` (`:938`): on mark success `setEverCompleted(true)`; on undo success re-run the read (Q6: the hint returns only if that was the only row).
- Coach name: widen the existing effect's gate (`:494`) from `firstMeal` to `firstMeal || everCompleted === false`. Same `profiles.full_name` read, same `firstName()`.
- Render under the button (`:2635`), only when `showDayCompleteHint(...) && coachFirst !== null`: `<p id="day-complete-hint">` with `coachFirst ? hint(coachFirst) : hintNoName`; button gets `aria-describedby="day-complete-hint"` while it renders.

### 7c. Today check-in row (`Log.jsx`)
- For role client with `activeCoachId`, call `computeClientAlerts(uid)` once on mount (it is about now, not the viewed day, so changing `selectedDate` does not refetch). Store `{ checkInDue, checkinIntervalWeeks, checkinDueDate }`; error or loading → nothing.
- Render immediately after `<TodayPanel … />` when `checkInDue && selectedDate === toLocalDateString(new Date())`:
  `<Link to="/?focus=checkin" className="today-due ds-control">{copy.client.today.checkinDue(cadenceLabel(n), formatDueDay(checkinDueDate))}<Icon name="right" size={12} strokeWidth={2.5} aria-hidden /></Link>`
- `.today-due` CSS exactly as ux §4 (muted → text-dim → text, 44px full-width ≤600, fit-content 30px above, focus ring as `.cvp-link`).
- Paused: `computeClientAlerts` already folds pause into `due`. A coach request outside the window: not shown (spec Out of scope).
- Cost: three small reads on Today mount for coached clients (the same three the bell already makes). Acceptable; no new endpoint.

---

## 8. Privacy and compliance

- **Data touched (read-only):** `coach_clients.created_at`, `nutrition_log` max own date (existing RPC), `check_ins` (existing), `target_versions.set_by` (client reads their own rows), `day_complete` existence (client reads their own rows). Consumer health data under FTC HBNR / WA MHMDA, but every read is the data subject or their active coach, under existing RLS. Nothing new is written, stored, sent or logged; no new processor; no analytics.
- **Erasure:** no new table or column, so `delete-account` coverage is unchanged. It already deletes `day_complete` (`delete-account/index.ts:425`), `coach_clients` (`:440-441`), and `target_versions` / `check_ins` with the rest of the per-user tables.
- **Coach surfaces** carry states and dates only (AC 26). The client hint tells the client what their coach can see, which is a transparency gain, not a new disclosure.

---

## 9. Test plan

### Unit (vitest; all pure, `now` injected)

`firstWeek.test.js`
- `inGrace`: joined 1h ago, no log → true (AC 1 basis); joined 49h ago, no log → false (AC 2); joined 1h ago, own log today → false (AC 3); imported-only (RPC `null`) joined 1h ago → true (AC 4); own log dated 5 days before joining → true; own log dated the day before joining → false (tz slack); bad/missing `joinedAt` → false.
- `firstCheckinDue` (AC 16): weekly Sat, join Sun → that Sat; join Thu (in window) → next Sat; biweekly, join day 0 → bucket end; biweekly, join in window → end + 14; non-default weekday (Tue) both cases.
- `checkinSchedule`: `preFirst` true through the due day, false the day after; `preFirst` false once any check-in exists; `due` false in the join period's window when join was inside it; `due` true in the first due window; `paused` → `due` false; `dueDate` = period end.
- `formatJoinDay` / `formatDueDay`: today / yesterday / tomorrow / weekday at 2 and 6 days / `Dec 20` at 7; `{ tomorrow: false }`.
- `firstDayTargetsKey` (AC 14/15): loading → null; failed → noTargets; no row → noTargets; row with all zero → noTargets; `set_by` = coach → coachSet; `set_by` = client → ownTargets; `set_by` = coach but `updated_by` = client (the onboarding goal-weight case) → coachSet; no writer → noTargets.
- `showDayCompleteHint` (AC 23): client + coach + false + entries → true; `null` → false; `true` → false; coach role, no coach, no entries → false.

`attentionLevel.test.js`
- grace client → `gradeLogging` setup, text starts "Joined" (AC 1); post-grace → red "Never logged" (AC 2); lock still beats grace.
- `summarizeRoster`: grace client not in `atRisk`, counted in `review` (AC 5).
- post-grace never logged + no targets → `reasons[0] === 'Never logged'`, `fix === 'targets'`, `fixText === 'No targets set'` (AC 10); grace + no targets → same with "Joined …" lead (AC 11).
- pre-first, logging green, targets green → level green, no check-in reason; day after first due, no check-in → red "No check-in" in reasons (AC 17).

`rosterStatus.test.js`: Attention `fixLine` true for the two cases above, false when the lead is "No targets set"; Check-in lens shows "First check-in due …" grey; Last logged lens shows "Joined …".

`nudgeReason.test.js`: `inGrace` + `daysSinceLog: null` → null (AC 6); `preFirstCheckin` + due + no check-in → null (AC 19); existing seven cases unchanged.

Gates: `npm test` and `npm run build` pass (AC 30).

### Screenshots (designer's matrix, ux.md §9; PENDING until shot)
States × widths 375 / 768 / 1280 / 1512 × light / dark:
- Roster: grace no targets (fix line), grace with targets, post-grace never logged + fix + Nudge, mixed many-row Attention lens (column x-positions equal), Check-in lens, Last logged lens, tiles.
- Client record: grace + no targets + pre-first at each width (header grey, rail no `Due`, panel at 1512), after first due missed (amber, today).
- Client Today: check-in row due today (375 full width, 1280 inline), past day viewed (no row); first entry with hint (375 two lines max), after completing.
- Progress empty card: coachSet / noTargets / ownTargets.

Seeding these states is the engineer's call when asked; this doc plans no sandbox or seed work.

---

## 10. Risks and rollback

| Risk | Mitigation |
|---|---|
| Grace hides a real problem for 48h | Grace ends at the first own log or 48h; lock still outranks it; post-grace is today's red. |
| Pre-first hides a real missed check-in | Ends the day after the first due day; an early check-in ends it. |
| Coach/client timezone disagreement on first due | Rare (join near midnight on the window's first day); worst case one period of difference; documented. |
| `target_versions` read denied by drifted prod grants | Fails closed to `noTargets`; probe in §2. |
| Extra reads on Today | Three small reads the bell already makes, client role only. |

**Rollback:** front-end only. Revert the merge commit and let Vercel redeploy. No data to undo, no migration, no function.

---

## 11. Go-live steps (founder only; nothing here is run by the team)

1. Review and merge `feat/first-week-states` into `main` (Vercel deploys on push).
2. No `supabase db push`. No function deploys.
3. Optional, read-only, in the prod SQL editor: the two `has_table_privilege` probes in §2 (expect `true`, `true`).
4. Real-phone checks go on the end-of-work list (memory: real phone deferred): Today check-in row tap target, Mark-day hint wrap at 375, roster phone row with fix line.

---

## 12. Answers to handoffs and new questions

- **PM handoff** (team-log): grace and first-due rules live in `firstWeek.js`; `computeClientStats` carries the full `created_at`; "own log since joining" uses the RPC's max date (with a one-day timezone slack); bell and Today row share `checkinSchedule`; no migration. Confirmed.
- **Designer handoff:** the record gets `firstCheckinDue` (value) and `preFirstCheckin` (boolean) from the same engine as the roster and bell; `CheckinReview` takes `emptyText`; Log gets `checkInDue`, `checkinDueDate`, coach first name and `everCompleted`; loading and error render nothing (U9). Confirmed.
- **D1 / D2 (designer → PM):** both are one-liners on this design if accepted. D1: tile denominator `clients.filter(c => !clientStats[c.client_id]?.preFirstCheckin).length`. D2: Progress badge `To do` only when `checkinSchedule(...).due`; Dashboard already has the inputs (`:576`). No architecture objection to either.
- New: **A1, A2, A3** in team-log `## Open questions`.
