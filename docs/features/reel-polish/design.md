# Reel polish: technical design

Status: ready to build once `ux.md` lands. Owner: architect. Branch: `feat/reel-polish` (does not exist yet; the engineer creates it from `main` e734778).
Rev 2 · 2026-12-09 (PM rulings C1, C2, C6, C7 applied; see team-log). Built from [spec.md](spec.md) (8 items, 23 AC) and [team-log.md](team-log.md). **There is no `ux.md` yet** (designer step returned nothing). Every look-and-flow choice below is marked **[UX]**: it is my proposal so the engineer is not blocked, and `ux.md` overrides it when it exists. Where this doc and `ux.md` differ on data, rules or feasibility, this doc wins and the difference goes to team-log. File:line references were read on `main` 2026-12-09.

## Verdict

Front-end only, plus one native plugin. **No migration, no RLS or grant change, no edge-function change or deploy, no new tracking, no stored flag.**

- Item 1 (hide Cardio/Steps by target) derives from columns Today already reads (`targets`, `day_plans`, target history) plus two `limit 1` reads of the client's own `cardio_log` / `steps_log` rows, both on existing indexes.
- Item 6 ("Built from" line) **stays in scope**: `ClientView.jsx` assembles every input on the client before it calls `weekly-report` (`:1697-1765`) and `call-prep` (`:1847-1945`). The figures are counted from that same payload, so no function change (answers the PM's team-log question).
- Item 4 (haptics) **is a plain `npm i @capacitor/haptics` + `cap sync`** (answers Q3). The iOS project is SPM (`ios/App/CapApp-SPM/Package.swift`, CLI-managed); `cap sync` adds the `CapacitorHaptics` package. No Info.plist key, no entitlement, no CSP change (native bridge, no network). It needs an iOS rebuild; no App Store build is live, so nothing ships to users until the next build.

---

## 1. What changes, file by file

| File | New / edited | What |
|---|---|---|
| `src/utils/activityVisibility.js` | **new** | Pure. `activityVisibility({ coached, targets, dayTargets, recent, onDay })` → `{ cardio: bool, steps: bool, weight: bool }`. §3.1. |
| `src/utils/activityVisibility.test.js` | **new** | AC 1-5. §8. |
| `src/utils/todayCells.js` | edited | Takes optional `show = { cardio: true, steps: true, weight: true }` and `coached = false`; filters `activity`. With `coached` true and no weigh-in on the viewed day, Weight sub = `Last {shortDate}` (new optional `lastWeighIn` date) or `''`, never 'Not logged'. Macro cells gain `num` (number) and `suffix` ('' or 'g') so the panel can roll the figure. Strings unchanged. |
| `src/utils/todayCells.test.js` | edited | Filtered activity; `num`/`suffix` present; default `show`/`coached` keeps today's output byte-for-byte; coached weight sub cases. |
| `src/hooks/useCountUp.js` | **new** | `useCountUp(target, { ms = 200, resetKey })` → displayed number. rAF, ease-out, snaps when `resetKey` changes or `prefersReducedMotion()` (`src/utils/motion.js:47`). §3.2. |
| `src/hooks/useCountUp.test.js` | **new** | AC 11-12. |
| `src/components/TodayPanel.jsx` | edited | `Cell` renders `<RollNum>` for macro values (calories, protein, carbs, fat only). New prop `rollKey`. Tiles (cardio, steps, weight) never roll (AC 13). Macros button `aria-label` keeps using final strings (`:105`), so screen readers never read intermediate numbers. Optional `moreLinks` row **[UX]**, §4. |
| `src/utils/haptics.js` | **new** | `hapticSuccess()`, `hapticError()`. No-op unless `Capacitor.isNativePlatform()`; lazy `import('@capacitor/haptics')`; every call wrapped in try/catch, never throws, never awaited by callers. §3.3. |
| `src/utils/haptics.test.js` | **new** | Web no-op, never throws, native path calls `Haptics.notification` with the right type (mocked). AC 14. |
| `src/pages/Log.jsx` | edited | (a) one effect reads recent cardio/steps/weight for a coached client (§2); (b) passes `show` to `todayCells` (`:1520`); (c) `rollKey={selectedDate}` on `TodayPanel` (`:1980`); (d) `hapticSuccess()` in `toggleDayComplete` on the **mark** branch success only (`:1013`); (e) `hapticError()` inside `showToast` when `type === 'error'` (`:180`); (f) Saved meals `Modal` gets `sheet` (`:2603`); (g) hidden-tile log links **[UX]**; passes `coached` and `lastWeighIn` to `todayCells`. |
| `src/pages/Dashboard.jsx` | edited | Milestone card: remove the 🔥 span and its eslint-disable (`:1147-1149`), replace the five sub-lines and heading with `copy.md` strings (`:1152-1158`); `streakSub` drops "Log today to keep it" (`:235-236`; not-logged-today case becomes `''`); `saveCheckIn` calls `hapticSuccess()` on success and `hapticError()` on error (`:685-686`). No change to `milestone-reached` (it emails the coach, no client copy). |
| `src/utils/draftInputs.js` | **new** | Pure. `draftInputs({ weekData, checkIn, checkInDate, completeDates })` → `{ daysWithFood, markedComplete, days, weighIns, checkInDate }`, and `draftInputsLine(x)` using `copy.md` strings. §3.4. |
| `src/utils/draftInputs.test.js` | **new** | AC 16 with fixed data. |
| `src/pages/ClientView.jsx` | edited | `runWeeklyReport` and `runCallPrep` compute `draftInputs` from the `weekData` / `checkInData` they already built plus one client-side `day_complete` read for the same dates (`.from('day_complete').select('logged_date').eq('user_id', clientId).in('logged_date', days)`, as ClientView does at `:1043-1045`; coach RLS already allows it; no function change, nothing extra sent to the model), and store it (`reportInputs`, `briefingInputs` state, cleared with the draft). One muted line rendered above `ReportProse` in the brief card (`:3288`) and above the report preview/editor (`:3306`). Not part of `report` text, so `sendReport` never sends it (AC 17). |
| `src/pages/featurePagesContent.js` | edited | `todayM` mock (`:610-614`): coach Alex set no cardio/steps target and Maya has logged none, so drop those two tiles; Weight only (AC 19; Weight stays because the mock shows a weigh-in). `logged`/`empty` mocks (`:367`, `:370`) use `tiles()` whose subs are "of 120 min" / "of 10,000" (targets set) and stay. |
| `src/components/landing/mockKit.jsx` | edited only if needed | `.lp-k-tiles` must lay out 1-3 tiles without a gap (CSS in `landing.css`/`featurePage.css`), mirroring `.tp-tiles`. |
| `src/index.css` | edited | `.tp-tiles` columns from count: `grid-template-columns: repeat(var(--tp-n, 3), minmax(0, 1fr))`, `TodayPanel` sets `--tp-n`. Text-grown rule at `:2701` unchanged. `.tp-more` row **[UX]**. Any reel-5 fixes `ux.md` lists. |
| `eslint.config.js` | edited | Header comment `:16-18` drops "the streak-milestone emoji" from the exemptions. The emoji rule itself is unchanged; with the disable line gone, `npm run lint` proves AC 9. |
| `docs/design-system.md` | edited (designer's words) | Rejected pattern 4 parenthesis (`:63-64`) and the emoji sizing note (`:166`) removed. Gradient/celebration-pair rules (`:86`, `:202`) stay (PM: the gradient can stay). |
| `package.json`, `package-lock.json` | edited | `"@capacitor/haptics": "^8.x"` matching `@capacitor/core ^8.5.3`. |
| `ios/App/CapApp-SPM/Package.swift` | regenerated by `cap sync` | Do not hand-edit (file says so). Commit the regenerated file. |
| `docs/features/first-run-guidance/activation.sql` (or a sibling `reel-polish/activation-7d.sql`) | edited/new | Read-only 7-day query for the success measure (§7). |
| Reel-5 cleanup files | edited per `ux.md` | CSS/JSX only. Not sizeable until `ux.md` exists; see §5. |

Not touched: `supabase/` (no migration, no function), `CoachPaywall.jsx` (PM ruling 5), `BILLING_ENABLED`, `attentionLevel`, `clientStats`, `lockState`, `NotificationCenter`, roster figures.

---

## 2. Data

**No schema change.** Reads only, all as the signed-in client on their own rows (existing RLS `user_id = auth.uid()` select policies on `cardio_log`, `steps_log` and `weight_log`; same policies Today uses at `Log.jsx:1355`, `:1416`).

New reads in `Log.jsx`, only when `profile.role === 'client' && activeCoachId` **and** the targets do not already turn the tile on (so most coached clients with targets issue zero extra requests). Weight's read is needed unless `weight_goal` is set:

```js
const from = toLocalDateString(addDays(new Date(), -13)) // 14 days incl. today
const [c, s, w] = await Promise.all([
  needCardio ? supabase.from('cardio_log').select('id').eq('user_id', uid).gte('logged_date', from)
    .or('counts_as_cardio.is.null,counts_as_cardio.eq.true').limit(1) : null,   // C2: only cardio that counts
  needSteps  ? supabase.from('steps_log').select('id').eq('user_id', uid).gte('logged_date', from).limit(1) : null,
  needWeight ? supabase.from('weight_log').select('logged_date').eq('user_id', uid).gte('logged_date', from)
    .order('logged_date', { ascending: false }).limit(1) : null,                 // C1: latest weigh-in, also feeds 'Last {date}'
])
```

- Indexes: `cardio_log_user_date_idx (user_id, logged_date)` (`20261015020000_device_metric_provenance.sql:73`); `weight_log_user_date_idx (user_id, logged_date)` (same migration, `:72`); `steps_log` unique `(user_id, logged_date)` (the upsert `onConflict` at `Log.jsx:1437`). Each is an index range scan stopping at one row.
- Run once per Today mount and again after a cardio/steps/weight save or delete (so a first manual entry shows the tile immediately). Not per date step.
- A failed read **shows** the tile (fail open: today's behaviour, never hide a thing a client may need because a request failed).
- "Any source" per spec: manual, Apple Health (`source` on synced rows) and coach history import all count.

Grants/RLS: nothing new, so nothing to probe for this feature. (Standing note: prod grants drifted before; that only matters for table migrations, and there are none.)

---

## 3. Rules and helpers

### 3.1 `activityVisibility`

```
coached = role === 'client' && activeCoachId != null
if !coached → { cardio: true, steps: true, weight: true }  // solo, coach-less: as main (AC 5)
on(key) = targets[key] > 0                              // base row
       || any day type in targets.day_plans has key > 0 // training-day-only steps still counts as "turned on"
       || dayTargets?.[key] > 0                          // the viewed day per target history
cardio = on('cardio_minutes') || recent.cardio || onDay.cardio
steps  = on('steps')          || recent.steps  || onDay.steps
weight = targets.weight_goal != null || recent.weight || onDay.weight   // C1
```

`onDay` = the viewed date already has an entry (`cardioEntries.some(e => e.counts_as_cardio !== false)` per C2 so strength-only sessions do not count, `savedSteps != null`, `savedWeight != null`): a past day with a logged workout always shows its tile. `recent` is `{ cardio: true|false|null }`; `null` (not read / failed) counts as true. Calories/macros are never filtered (AC 4); Weight is filtered for coached clients only (C1: goal set, weigh-in in 14 days, or one on the viewed day; solo unchanged). Day-plan iteration reuses the shape `resolveDay` reads (`src/utils/targetHistory.js`); the engineer imports from there rather than re-parsing `day_plans`.

When Weight shows for a coached client with no weigh-in on the viewed day, `todayCells` gets `coached: true` and `lastWeighIn` (the `logged_date` from the read above) and sets sub = `Last {shortDate(lastWeighIn)}` or `''`, never 'Not logged'. `shortDate` is `src/utils/photoShare.js:94` (en-US). Solo/default call: output byte-for-byte as main.

Coach side unaffected: ClientView shows the coach every tile as now.

### 3.2 Rolling totals

- `useCountUp` animates from the previously displayed value to the new one over 200 ms (spec 150-250), `easeOutCubic`, `requestAnimationFrame`, cancelled on unmount.
- Snaps (no animation) on first render, when `rollKey` (the selected date) changes, when the page is loading, and whenever `prefersReducedMotion()` is true (OS setting or the app's `data-motion="reduced"` override). This covers AC 11-12: only add/edit/delete within a day animates.
- `tnum` is already on `.tp-value`, so digits do not jitter. No colour, weight or class change during the roll. The bar (`TargetBar`) takes the final `pct` (unchanged); its existing CSS transition, if any, is damped by the global reduced-motion rule.
- Call-site rule for AC 13: `useCountUp` is imported only by `TodayPanel.jsx`. Grep check: `grep -rn "useCountUp" src --include=*.jsx` returns `TodayPanel.jsx` only, and inside it only the macros `Cell`.

### 3.3 Haptics

```js
// src/utils/haptics.js
import { Capacitor } from '@capacitor/core'
async function fire(type) {
  if (!Capacitor.isNativePlatform()) return
  try { const { Haptics, NotificationType } = await import('@capacitor/haptics'); await Haptics.notification({ type: NotificationType[type] }) } catch { /* never surface */ }
}
export const hapticSuccess = () => { fire('Success') }
export const hapticError = () => { fire('Error') }
```

- iOS's `UINotificationFeedbackGenerator` already does nothing when the user turned System Haptics off, so "respects the OS setting" holds with no code.
- Call lines, exactly four, covering the spec's three moments (AC 14 grep: `grep -rn "haptic\(Success\|Error\)(" src --include=*.jsx`):
  1. `Log.jsx` `toggleDayComplete`, mark branch success (day complete). Un-marking fires nothing.
  2. `Dashboard.jsx` `saveCheckIn` success (check-in submitted).
  3. `Log.jsx` `showToast` when `type === 'error'` (a failed save or delete on Today: food, workout, steps, weight, measurements, day complete). Four error toasts on Today are not failed writes and opt out with `showToast(msg, 'error', null, { haptic: false })`: the Apple Health pull-sync failure, the duplicate saved-meal name check, and the two AI-feedback failures (amended 2026-12-09, PM sign-off round 1; source rule in `reelPolishRules.test.js`).
  4. `Dashboard.jsx` `saveCheckIn` error (a failed check-in save).
  Nothing on food add, nothing on coach screens. Logged for PM as A2 (four lines, three moments).
- The dynamic import keeps the plugin's JS out of the web bundle's main chunk.

### 3.4 "Built from" line

- `daysWithFood` = days in `weekData` with `totalCalories > 0 || meals.length > 0` (call-prep's `weekData` has no `meals`; use `totalCalories > 0 || totalProtein > 0`). `days` = `weekData.length` (7).
- `markedComplete` (C6) = count of `completeDates` (the `day_complete` `logged_date`s read client-side for the same dates, §1 ClientView row) that fall in the window.
- `weighIns` = days with `weight != null`.
- `checkInDate` = the check-in row's submitted date (`checkInData.created_at`, local date), formatted with `shortDate` from `src/utils/photoShare.js:94` (C7, `Dec 8`; not the `relativeTime.js` formatter, which uses the browser locale), or null → the "no check-in" phrase.
- Rendered as one line, `var(--text-xs)`, `--color-muted`, `tnum`, above the draft. Figures only, no adjective, no interpretation. Format: `Built from {f} of {d} days with food · {k} marked complete · check-in {date} · {n} weigh-ins` (up to 90 chars; if it wraps at 390 px the designer may drop `check-in {date}` first, never `marked complete`). Words in `copy.md`.
- Equality with ClientView (AC 16): counts the exact rows sent to the model. Known edge: imported history rows inside the window (import window ends before join date, so in practice no overlap). Logged as A3 for the PM.
- Never on a client screen: the line lives in coach-only `ClientView` state, outside `report`/`callBriefing` text, and is not stored with the sent report (`client_reports` content is unchanged).

---

## 4. UI

Reused, no new primitives: `TodayPanel` tiles, `Modal` `sheet` mode (`Modal.jsx:12`, `.sheet-panel`), `Icon`, `ds-control`, `TargetBar`, `ReportProse`, type ramp tokens.

New UI, with a fixed size budget **[UX]**:
- **Hidden-tile log links** (AC 6): when Cardio and/or Steps is hidden, one text row under the tiles, `min-height: 44px`, `var(--text-sm)`, muted, links "Log a workout" / "Log steps" that call the existing `onSelect('cardio' | 'steps')` so the existing section opens (one tap to the form, two to save). No card, no border, no icon. Hidden when both tiles show. Budget: one row, at most two links. A hidden Weight tile gets no link (the coach controls weigh-in; the weigh-in form stays in its existing section).
- **Tile grid**: 0, 1, 2 or 3 tiles fill the row (0 when a coached client has no cardio, steps or weight tile; the tiles row is not rendered) (`--tp-n`, row omitted at 0), so no gap where a tile was (AC 7). Text-grown stays one column.
- **Milestone card**: same frame (dark milestone surface, success border, dismiss X), no emoji, no replacement glyph unless `ux.md` asks for the existing `leaf` icon. Two text lines max.
- **Saved meals**: `sheet` only; below 600 px it rises from the bottom (`.sheet-panel`), above it stays the centred tile (AC 15). Consider `height="min(680px, 85vh)"` so the sheet does not jump while the list loads **[UX]**.
- **Built from**: one muted line, no box.

---

## 5. Reel-5 cleanup (item 7)

Waits on `ux.md`'s violation list. Constraints for whatever it lists: CSS/JSX only; no data; no change to shared graders. Already known and **not** violations per spec: `skeletonPulse` (`index.css:1910`), `brandBreath` loader (`:1956`), pull-to-refresh spinner (`:3041`), `.lp-x-spin` in the feature-page flow (`featurePage.css:403`, plays only while a flow step runs). Gradients present today: 16 in `index.css`, 13 in `landing.css`, 1 in `featurePage.css`; the designer classifies each. AC 20 check on the diff: `git diff main -- src | grep '^+' | grep -E 'infinite|gradient'` returns nothing decorative.

---

## 6. Privacy and compliance

- Data touched: client's own `cardio_log`, `steps_log` and `weight_log` (existence / latest `logged_date` only, `limit 1`), `day_complete` dates for the coach's 7-day window (coach RLS already allows), client totals already on screen, coach-side counts of data the coach already fetched for the AI draft. All consumer health data under FTC HBNR / WA MHMDA, all read under existing RLS, nothing new stored, nothing new sent to any third party (the AI functions receive exactly what they receive today).
- Haptics: no data, no permission prompt.
- Erasure: no new table or column, so `delete-account` coverage is unchanged and complete.
- Milestone copy change removes identity/loss-aversion language on a food streak (coach lead's ED-risk flag).
- `security-review` pass: no RLS, grant, auth, or edge-function surface changes. The only new client read is scoped `.eq('user_id', uid)` and RLS would block any other user's rows anyway. The native plugin has no network or file access. Clean.

---

## 7. Risks and rollback

| Risk | Mitigation |
|---|---|
| Coach wants cardio logged but set no target; client sees no Cardio tile | Log link row (AC 6); tile appears after first entry; PM Q1 already names this. |
| Recent-entry read fails or is slow | Fail open (tile shows); reads are parallel, `limit 1`, indexed; they do not block the skeleton. |
| Count-up stutters on old phones | 200 ms, one rAF loop, four numbers; snap under reduced motion. |
| Haptic plugin missing in an old native build | Dynamic import inside try/catch; worst case silence. |
| SPM `Package.swift` merge noise | Regenerated by `cap sync`; commit as-is. |
| Built-from counts disagree with a ClientView panel | Unit test on fixed data; A3 for PM. |

Rollback: `git revert` the merge commit; Vercel redeploys main. Native: the haptics plugin is inert if left in; removing it is `npm uninstall @capacitor/haptics && npx cap sync`. No data to roll back.

Success measure query (read-only, run by the founder): share of coached clients with own food logs (`nutrition_log.import_id is null`) on ≥4 distinct `logged_date`s in the 7 days after `coach_clients.created_at`; guard is the existing 60-minute first-log query in `docs/features/first-run-guidance/activation.sql`.

---

## 8. Test plan

Vitest (`npm test`):
- `activityVisibility.test.js`: solo → all on (incl. weight); coached + no targets + no recent → both off; base target on; day-plan-only target on; history target on viewed day; recent cardio only; Apple Health step row (`recent.steps = true`); entry on viewed day; `recent = null` → on; **'strength-only → off'** (rows with `counts_as_cardio: false` on the viewed day and in `recent` leave cardio off; `null`/`true` rows turn it on); weight on with `weight_goal`, with a weigh-in in 14 days, with one on the viewed day, off with none; calories never affected.
- `todayCells.test.js`: default `show` output unchanged from main; filtered activity keeps order Cardio, Steps, Weight; `coached` with no weigh-in → `Last Dec 6` or `''`, never 'Not logged'; `coached` false → 'Not logged' unchanged.
- `useCountUp.test.js` (fake timers + mocked rAF/matchMedia): animates within 150-250 ms to the exact target; no intermediate on `resetKey` change; snaps with `data-motion="reduced"` and with the media query.
- `haptics.test.js`: web no-op, resolves without throwing; native mocked → `notification` with Success/Error; plugin import rejection swallowed.
- `draftInputs.test.js`: 6 of 7 days with food, 4 marked complete, 2 weigh-ins, check-in date as `Dec 8` via `shortDate`, a 90-kcal-only day counted in food but not complete, no check-in, call-prep shape (no `meals`).
- Greps in CI-able form: AC 8 (three strings absent from `src/`), AC 13 (`useCountUp` call sites), AC 14 (four haptic lines), AC 20, AC 22 (`BILLING_ENABLED` diff empty).
- `npm run lint` (AC 9) and `npm run build` (AC 23).

Screenshots (designer, via `scripts/shoot.mjs`; PENDING until shot, not FAIL). Matrix = 390 / 1440 px × light / dark:
- Client Today: macros + 3 tiles, 0 tiles (coached, no goal, no weigh-in), Weight only, Cardio + Weight, Steps + Weight, Weight showing `Last Dec 6`; with log-link row; text-grown.
- Saved meals as sheet at 390, tile at 1440.
- Milestone card at 7 and 90 days.
- ClientView brief and report draft with the Built-from line.
- Feature page `todayM` mock (desktop and phone) with the Weight-only tile row.
- iOS app (Capacitor) Today and milestone; haptics checked on a real phone in the founder's end-of-work phone pass (memory: real-phone checks batched at the end).

---

## 9. Go-live steps for the founder (nothing executed by me)

1. Review and merge `feat/reel-polish` into `main` yourself (Vercel auto-deploys the web app on push; do not run `vercel deploy`).
2. No `supabase db push`. No migration.
3. No `supabase functions deploy`. No function changed.
4. Before the next iOS build: `npm install` (pulls `@capacitor/haptics`), `npm run cap:sync`, build in Xcode. Verify on a real iPhone: day complete, check-in submit and a forced failed save each give one tap; food add gives none.
5. After deploy: open gardnr.fit as a coached client with no cardio/steps target and check Today shows no Cardio/Steps tiles; then check the feature page mock.
6. Optional, later: run the 7-day activation query after the first ten outreach coaches' clients.
