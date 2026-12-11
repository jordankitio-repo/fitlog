# Today tab template: architecture review (feasibility)

Architect, 2026-12-10. Scope: can the shipped data model and components produce every state in the proposed client Today template (Direction 7 plus the design lead's 19 changes in `design-verdict.md`)? What is new work, and what are the risks? This is not the design doc; `design.md` follows once the PM's spec and the designer's ux.md exist.

Read: `design-verdict.md`, `src/pages/Log.jsx` (3,030 lines), `src/components/TodayPanel.jsx`, `TargetBar.jsx`, `DayStepper.jsx`, `ChatBubble.jsx`, `PWAUpdatePrompt.jsx`, `src/utils/todayCells.js`, `activityVisibility.js`, `targetHistory.js`, `meals.js`, `src/hooks/useCountUp.js`, `vite.config.js` (PWA), `capacitor.config.json`, `src/index.css` (bottom-nav insets, `tp-*`), `supabase/functions/nutrition-coach`, `delete-account`, `_shared/aiCache.ts`, migrations `rate_limits` and `ai_cache`. Screens: logged dark 390, over-target light 390, 320, 1280 web.

## 1. Verdict

**Buildable with no migration and no edge-function deploy.** Every number on the template already exists on the client at render time. The day load (`Log.jsx:390-404`) already reads entries, day_complete, weight, cardio, steps and measurements for the selected day whether or not a section is open, so always-visible Meals and Workouts cost no new queries.

The work is front-end, and two parts of it are bigger than the drawings suggest:

1. **The meal summary row** ("Greek yogurt, berries, banana · 420 kcal ›") replaces today's inline diary. That diary carries per-food edit/delete, drag between meals, multi-select (save as meal, group, move, delete), logged-meal containers (repeat, save, move), coach suggestion slots in empty meals, Quick add, Copy from a day, and Scan barcode. None of that has a home in the template. It needs a meal sheet and a Log food sheet that ux.md has not drawn.
2. **Offline and load-error states don't exist today.** Every `fetchX` swallows its error into `console.error` and leaves the previous or empty state, so a failed load renders as an empty day ("Not logged yet"). That is a data-integrity lie on a compliance screen. It needs error plumbing.

## 2. Feasibility by section

| # | Section | Rating | Why |
|---|---|---|---|
| 1 | Week strip | **GREEN** (one open question) | New component, about 120 lines. Data: `selectedDate`, today, and a lower bound. `profiles` is read with `select('*')` (`App.jsx:383-386`), so `created_at` is already on `profile`. Swipe uses native horizontal `scroll-snap` paging (one page per week), not a gesture library. Prev/next IconButtons at ≥768. `aria-disabled` on future days and on days before the lower bound. **Catch:** a migrated client's imported history (`history_imports.date_from`, `weight_log.source='import'`) predates `created_at`, so "before signup = disabled" would hide data they can see today. The lower bound must be `min(created_at, earliest history_imports.date_from)`. Second catch: the strip drops `DayStepper`'s calendar jump (`DayStepper.jsx:44-51`), so going back 3 months becomes about 13 swipes. `DayStepper` stays for ClientView either way. |
| 2 | Check-in-due link | **GREEN** | Exists (`Log.jsx:2087-2092`). It moves above Nutrition. Not covered by the template: the iOS setup-guide row (`Log.jsx:2097-2120`) shares this slot. ux.md must place both. |
| 3 | Nutrition card | **GREEN** | Totals and `targetsOnDay()` already computed (`Log.jsx:1577-1583`). `todayCells` already returns `pct: null` and `sub: 'No target'` when no target is set, and drops calories when `hideCalories` is on. New pieces: `CalorieRing` (SVG) and a label-left/value-right macro row layout (the template's "PROTEIN 118 / 160 g", not TodayPanel's stacked `Cell`). Both are covered in §4. |
| 4 | Meals list + Mark day complete | **AMBER** | Data is GREEN: `groupEntriesByMeal`, `MEALS` (4 slots plus `other`), `suggestionSlots`. Interaction is AMBER (see §1.1). Three things to settle: (a) all four slots always drawn, versus today, where an empty slot shows the coach's suggested meals (`inlineForSlots`); the template shows "Not logged yet" there instead, which drops a shipped feature unless ux.md keeps it; (b) "SNACKS" versus the `MEALS` label "Snack"; (c) the `other` slot (imports and legacy rows). Mark day complete plus first-week hint moves as is (`Log.jsx:2830-2852`). |
| 5 | Activity tiles | **GREEN** | `TodayPanel` `Tile`, `activityVisibility`, `tilesSettled` all reused. Small edits: (a) order: the template has Steps, Cardio, Weight, while `todayCells` emits cardio, steps, weight (the link-row order follows it, and tests pin it); (b) weight copy: the template has "0.7 kg to goal", while `todayCells` says "0.7 to go", "0.7 below goal" and "No goal". The template drops the below-goal case (a bulk) and "No goal", and the verdict's change 5 drops "No goal" too. This is a `todayCells` edit plus test updates (change-impact: it's called only from Log.jsx; landing mocks copy its strings by hand, see §5.7); (c) 320 px 2 + 1: `.tp-tiles` is `repeat(var(--tp-n), 1fr)` (`index.css:2709`), so add a `@container`/media rule at ≤359px with `--tp-n: 3` → two columns and `:last-child { grid-column: 1 / -1 }`. About 6 lines of CSS. Cardio daily target already comes from `dayTargets.cardio_minutes` (per-weekday via `day_plans`). |
| 6 | Hidden-metric link row | **GREEN** | Exists (`moreLinks`, `REEL_TODAY`). Behaviour changes with §5.5 (`openSection`). |
| 7 | Workouts list | **GREEN** data / **AMBER** interaction | `cardioEntries` is loaded for every day and `renderMetricRow` already draws the "310 kcal · 148 avg · … · Apple Watch" row and its "⋯" menu. The section currently renders only when `openSection === 'cardio'`, so making it permanent changes what the Cardio tile does (§5.5). |
| 8 | Measurements | **GREEN** | Unchanged: Log button, the 28-day reminder, the 2×3 grid, the mobile "⋯" sheet. |
| 9 | Progress photos row | **GREEN** | Unchanged (`PhotoSlots`, `photoInfo`). |
| 10 | Pinned action bar / 1280 two-column | **AMBER** | New `TodayActionBar`, about 60 lines, plus a keyboard-open hook, a toast lift and a bottom inset. See §5.3. The ≥1280 two-column layout is CSS grid on a page wrapper and **GREEN**. Breakpoint conflict: the verdict pins the bar "on phone widths only", but its matrix wants it "still OK" at 768. Designer to pick one rule. |

| State | Rating | Notes |
|---|---|---|
| Loading skeleton | **GREEN** | `pageLoading \|\| !tilesSettled` already holds the skeleton until visibility is known (`Log.jsx:1592, 2063`). Only the skeleton's shapes change: ring card, 4 meal rows, one tile row. |
| Offline PWA | **RED today → AMBER to build** | See §5.2. Nothing detects offline, and a failed read looks like an empty day. |
| Load error | **AMBER** | Same plumbing as offline: per-read error flags, a `Notice`, and the strip and bar stay usable. |
| Past day | **GREEN** | `dayTitle`, `isTodayView`, and `lastWeighIn` on today only already exist. The check-in link is already hidden on past days. |
| Solo client | **GREEN** | `activityVisibility` returns all three tiles for anyone not coached. `dayHint` and the check-in link already require a coach. There is no Coach tab for solo (NavBar). |
| Light theme | **GREEN** | Tokens only. The ring track and notch need the same ≥3:1 check the verdict asks for on TargetBar. |
| No target / calories hidden | **GREEN** | Already modelled in `todayCells`. The ring just isn't rendered when `hideCalories` is on, and has no notch when `pct == null`. |

## 3. Data model

**No migration and no grant change for the template as amended by the verdict.** Every figure is read today. Nothing new is stored. The only new reads are optional: the week strip's lower bound uses `profile.created_at`, which is already loaded, plus `history_imports.date_from`. The latter comes from a read that already exists in `fetchTargetHistory` (`targetHistory.js:131-134`) with one column added to its select. That makes it zero new requests.

**Weekly cardio target, if the coach wants one.** It depends on what "weekly" means. There are two options:

- **A. A weekly sum of the existing daily targets: no migration.** `targets.cardio_minutes` plus `day_plans` already defines a target for every weekday. The weekly target is `Σ resolveDay(plan, d).cardio_minutes` over the 7 dates (`weeklyAverage × 7` is already in `targetHistory.js`). Actual is a sum of `cardio_log` over the week, which means one extra range read or widening `fetchCardioEntries`. This is S work. But it is a running total, which the verdict rules is Progress territory, and coaches who think in "150 min a week, any days" can't express that with daily targets.
- **B. A real weekly target ("150 min this week, any days"): M to L work.**
  - Migration: `targets.cardio_weekly_minutes int null check (> 0)`, the same column on `target_versions`, and an updated version-writing trigger function (`20261101000000_target_versions.sql`) so history grades the week against its own version.
  - Readers to teach a weekly grade: `src/utils/clientStats.js`, `targetChecks.js`, `targetHistory.js` (`TARGET_KEYS` is per-day, so the weekly key must be kept out of `resolveDay`), `PlanTable`, `DayPlansEditor`/Profile targets UI, `Onboarding`, `ClientView`, `Dashboard`, `inviteList.js` (plan on invite).
  - Server: `_shared/targetHistory.ts` and `weekly-digest` read `cardio_minutes`, so 1 to 2 function deploys.
  - Erasure: already covered (`targets`, `target_versions` are in `delete-account`).
  - Prod probes after migrating: the new columns are visible to `authenticated` under the existing RLS, and the trigger writes a version row on change.

  Recommendation: don't build B until `gardnr-coach` confirms coaches actually set weekly cardio rather than daily. The verdict's daily target ships now. This agrees with `pm-review.md` Q1 and `coach-review.md` §4: backlog as `useful`, sized only once 3 coaches ask.

**Round-2 asks that arrived while I wrote this (`pm-review.md`, `coach-review.md`):**

- **"Same as yesterday" per meal (PM Q4, coach change F): no schema, no function. Confirmed, S.**
  - It reuses `fetchCopyEntries` / `copySelectedToToday` (`Log.jsx:1124-1165`), filtered by `meal`.
  - Prefetch yesterday's rows (relative to `selectedDate`) once per day load, so the row shows only when that meal has entries. That is one small extra read per day load.
  - Two catches. First, the existing copy drops `logged_meal_id`, so a copied logged meal arrives as loose foods. Mint a new `logged_meal_id` per copied container, as `repeatLoggedMeal` (`Log.jsx:986-1001`) does. Second, Undo has to delete the inserted ids, so the insert needs `.select('id')`.
- **Day note to the coach (coach change E): this one is NOT schema-free.** No day-level note exists anywhere. The only notes are check-in answers.
  - Don't put it on `day_complete`: un-marking deletes that row, which would delete the note, and the coach wants the note on unmarked past days too.
  - It needs a new table, `day_notes (user_id uuid references auth.users on delete cascade, logged_date date, note text check (char_length(note) <= 140), updated_at timestamptz, primary key (user_id, logged_date))`.
  - RLS copied from `day_complete`: owner `for all`, coach `select` for active `coach_clients`. Explicit grants to `authenticated` and `service_role`.
  - Add the table to `delete-account`'s explicit list for consistency (the cascade already covers it). That makes 1 migration and 1 `delete-account` deploy.
  - It is also consumer health data (free text about eating and illness), so `security-review` applies.
  - Prod probes: `has_table_privilege('authenticated','public.day_notes','insert')`, coach read under RLS, and an erasure dry run.
  - A note has no value until the coach can see it, so ClientView's day view (and maybe the check-in review) needs a read. **Size M, and it is coach-side work too.** My recommendation to the PM: its own slice after the template, not inside #12.

## 4. New components vs reuse

| Piece | Reuse or new | Budget | Notes |
|---|---|---|---|
| `CalorieRing` | **New**, SVG | ≤ 90 lines, 120px | Two `<circle>`s with `stroke-dasharray` (track `--color-border`, fill `--color-calories`). A third arc for the past-target part runs from 288° to `min(fill, 360°)` at `opacity: 0.4`. The notch is a 2px radial line in `--color-surface` at 80% (288°), the same "gap cut through the fill" trick TargetBar uses. Numeral via `useCountUp`, ring sweep tied to the same value. `role="img"` with an aria-label. |
| Shared scale | **New pure util** `src/utils/targetScale.js` | ≤ 25 lines + tests | Move `TARGET_AT = 0.8` / `MAX_PCT = 125` and the `{upTo, past}` split out of `TargetBar.jsx` (lines 31-37) so the bar and the ring cannot drift. TargetBar becomes a consumer, with identical output (vitest pins the numbers). It shares the logic only: the ring is not a bent TargetBar. |
| `MacroRow` | **New**, thin | ≤ 40 lines | Label left, "118 / 160 g" right, `TargetBar` under it, "No target" with no bar. It wraps the existing `TargetBar` and takes `todayCells`' macro objects unchanged. |
| `NutritionCard` | **New** composition | ≤ 60 lines | Ring + 3 `MacroRow`. It replaces TodayPanel's macros `<button>` (the card is no longer a control, per the verdict's a11y note). TodayPanel keeps tiles and link row. |
| `WeekStrip` | **New** | ≤ 120 lines | Uses `dateHelpers` (`parseLocalDateString`, `toLocalDateString`). Roving tabindex, `aria-current="date"`, `aria-pressed`. |
| Activity tiles, link row | **Reuse** `TodayPanel` `Tile`, `more` | 0 | Plus the 320 CSS rule and the order/copy edits in `todayCells`. |
| `MealsPanel` (summary rows) | **New** | ≤ 120 lines | Reuses `groupEntriesByMeal`, `MEALS`, `Button` (Mark day complete). |
| `MealSheet` (tap a meal row) | **New, undrawn** | TBD by ux.md | It is where per-food edit/delete, move, repeat, save and select go. It reuses `Modal sheet`, `ActionSheet`, `renderFoodEntry`/`renderLoggedMeal` logic. This is the biggest unknown in the template. |
| Log food destination | **Reuse or new, undrawn** | TBD | Today: inline form with search, scan, Quick add, Copy panel. The pinned "Log food" has to open something. A `Modal sheet tall` holding the existing form is the cheapest. |
| `TodayActionBar` | **New** | ≤ 60 lines, ≤ 64px | `Button muted md` + `Button primary md`. |
| `useKeyboardOpen` | **New hook** | ≤ 30 lines + test | See §5.3. |
| Workouts, Measurements, Photos | **Reuse** (extracted from Log.jsx) | 0 new | |

## 5. Risks

### 5.1 Performance (meals and Workouts always on one screen)

Low. No new queries: all day reads already run on every day load. The DOM gets smaller, not larger: 4 to 5 summary rows replace the inline food list, and Workouts is usually 0 to 3 rows. Rolling numbers: ring + 3 macros + weight = 5 `useCountUp` instances, each a 200ms rAF and only on change. The real cost is elsewhere. `Log` is one 3,000-line component with about 90 `useState`s, so every keystroke in the add-food form re-renders the whole page, the ring included, and KeptTabs keeps it mounted. The split in §5.4 fixes this with extracted, memoised sections. Watch `fetchFrequentFoods` / `fetchSavedMeals`, which run on every day change (`Log.jsx:401-403`) though they don't depend on the day. That's pre-existing and worth hoisting while splitting. No `web-perf` budget change is needed.

### 5.2 Offline in the PWA: what actually happens today

- **Shell:** the service worker precaches the app (`globPatterns`, `navigateFallback: '/index.html'`, `vite.config.js:125-150`), so the home-screen PWA opens offline. The Capacitor build loads `dist` from the bundle, so it opens offline too. The Supabase session is read from storage, so the user appears signed in.
- **Data:** there is no runtime caching for Supabase, so every read fails. `fetchEntries` and its siblings log and return. `Promise.allSettled` resolves, `pageLoading` goes false, and the page renders **an empty day**: "Not logged yet" on every meal and no tiles data. Targets fail open (`targetsSettled`), so tiles show "No target". Nothing tells the user they are offline. Only `PWAUpdatePrompt` listens to `online`, and only to check for a new build.
- **Writes:** inserts fail with the generic error toast. Nothing is queued.

To build: `useTodayData` returns `{ error }` per read, and `navigator.onLine` plus the `online`/`offline` events feed one `Notice` ("You're offline. Showing nothing until you're back" or the error copy). Rule: when a read failed, the section shows the notice, never "Not logged yet". **Don't** add offline caching or write queues in this feature. Showing a stale day as if it were current on a compliance screen is worse than saying "offline". If the founder wants offline logging, it is its own L feature (IndexedDB queue, conflict rules, `day_complete` semantics).

### 5.3 Pinned bar vs iOS safe area and keyboard (Capacitor WKWebView)

- **Safe area:** the tab bar already accounts for it (`.gnav-bottom`, `index.css:1758`, `max(0, safe-area-inset-bottom − 10px)`). The action bar sits on top of the tab bar, at `bottom: calc(69px + max(0px, calc(env(safe-area-inset-bottom) - 10px)))`, written in the same shape so the two can't drift (the comment at `index.css:1855` explains why). `capacitor.config.json` has `ios.contentInset: "never"`, so `env()` is live in the native build. Good.
- **Content inset:** add a body class (`has-today-bar`) that raises `main`'s bottom padding by the bar's height, the same pattern `has-chat-fab` uses (`ChatBubble.jsx:73-76`). This keeps Mark day complete and the photos row clear of the bar. Set the class in the bar's own effect, so it follows the component, and remove it when the Today tab is hidden under KeptTabs.
- **Toast:** `.ds-toast` is lifted to `76px` over the tab bar (`index.css:1869`). With the bar it would sit **on** Log food. The **undo toast for deletes** is the one that matters most. Add a `has-today-bar .ds-toast` lift.
- **Keyboard:** there is **no `@capacitor/keyboard` plugin** (`package.json`) and no keyboard-open handling anywhere in `src`. In WKWebView and iOS Safari, `position: fixed; bottom` elements ride up on the keyboard or float mid-screen while the visual viewport scrolls. Hide the bar with a small hook: `focusin`/`focusout` on text-like inputs (the reliable signal on iOS), plus `visualViewport.resize` (height < `innerHeight − 150`) as the second signal for Android Chrome. Don't add the Capacitor keyboard plugin for this. It needs a native rebuild and still leaves the PWA uncovered. Real-phone check goes on the end-of-project real-iPhone list (founder rule: no mid-work asks).
- **Where the keyboard opens:** the editors (steps, weight, cardio, measurements, the food form) are inline today. If Log food opens a sheet, the sheet covers the bar anyway, and the hook only matters for the inline editors.
- **No collision with the chat FAB:** it only mounts on the coach's ClientView.

### 5.4 Log.jsx size and how to split it

At 3,030 lines, Log.jsx is the largest page, and this template rewrites most of its render. Building the template inside the monolith would make review impossible. Split first, as a **pure refactor with no visual change**, then redesign piece by piece:

```
src/pages/Log.jsx                      → thin page: layout, which sections, the action bar
src/pages/today/useTodayData.js        → day load + loadSeq + per-read error flags + recent/targets/coach reads
src/pages/today/useFoodDiary.js        → entries, select mode, drag/move, logged meals, saved meals, suggestions
src/pages/today/FoodForm.jsx           → search, scan, quick add, copy panel (later inside the Log food sheet)
src/pages/today/NutritionCard.jsx      → (redesign slice) ring + macro rows
src/pages/today/MealsPanel.jsx         → (redesign slice) summary rows + Mark day complete
src/pages/today/WorkoutsSection.jsx, StepsEditor.jsx, WeightEditor.jsx, MeasurementsSection.jsx
src/components/WeekStrip.jsx, CalorieRing.jsx, TodayActionBar.jsx, src/hooks/useKeyboardOpen.js
```

Test fallout: `src/utils/reelPolishRules.test.js` asserts on **Log.jsx source text** (haptic opt-outs, the AI catch, the toast count). Each move breaks these tests unless they read the new files. Retarget them in the same commit. Don't loosen them. Run `change-impact` before touching `todayCells` and `activityVisibility`. Their only runtime caller is Log.jsx, but `landingContent.js:740`, `mockKit.jsx`, `flowDest.jsx` and the interactive demo/reels copy its strings and layout by hand.

### 5.5 `openSection`

Today `openSection` ('food' | 'cardio' | 'steps' | 'weight' | null) is a single accordion. Tiles are buttons with `aria-expanded` that toggle exactly one records section below, Workouts renders only when `'cardio'` is open, and `weightDirty`/`stepsDirty` (`Log.jsx:440-441`) depend on it to protect a half-typed value from an Apple Health refetch. The template makes Nutrition/Meals and Workouts permanent. A consequence:

- The Cardio tile can no longer toggle Workouts. It should scroll to Workouts and focus "+ Log workout" (an anchor, not `aria-expanded`). Steps and Weight still open their editor in place, or in a sheet. The designer decides which, and the ARIA changes from `aria-expanded` to a plain button or link to match.
- Replace `openSection` with `editing: null | 'steps' | 'weight' | 'cardio-form'`. `weightDirty`/`stepsDirty` key off `editing`, so the Apple Health guard still holds. The home-screen Quick Action path (`pendingAction`, `Log.jsx:475-495`) and `openFromLink` must be re-pointed. Both are tested behaviour.
- `aria-controls` ids (`log-food`, `log-cardio`, …) stay as section ids for the anchors.

### 5.6 Smaller risks

- **Feature regression by omission.** Quick add, Copy from day, Scan barcode, multi-select, coach suggestion slots and the iOS setup-guide row aren't in the template. Each needs an explicit keep/move/drop in ux.md, or the build will drop them silently.
- **Week strip lower bound vs imports** (§2.1).
- **Landing, demo and reel drift.** The landing mocks, the hosted interactive demo and the shipped reels show today's TodayPanel. They'll be out of date once this ships. Marketing to schedule a refresh; it isn't a blocker.
- **Uncommitted change on this branch:** `src/App.jsx:44` reads `BILLING_ENABLED = true // LOCAL PREVIEW ONLY - revert before commit`. Committing it would switch the coach paywall on. Whoever cuts the Today branch must not start from this working tree with that file staged.

## 6. Build slices (each can ship alone, in this order)

| Slice | What | Size | Depends on |
|---|---|---|---|
| 0 | Remove AI feedback (client side, §7) | S | none |
| 1 | Split Log.jsx, no visual change; `useTodayData` with per-read error flags | M | none |
| 2 | Offline / load-error Notice (uses slice 1's flags) | S | 1 |
| 3 | `targetScale` util + `CalorieRing` + `MacroRow` + `NutritionCard`; hideCalories and no-target states | S–M | 1 |
| 4 | Activity: order, weight copy, 320 2+1 rule, permanent Workouts, `openSection` → `editing` | M | 1 |
| 5 | `WeekStrip` on Log (DayStepper stays on ClientView) | S | 1 |
| 6 | Meals summary rows + `MealSheet` + Log food sheet | L | 1, ux.md for the sheets |
| 7 | `TodayActionBar` + `useKeyboardOpen` + toast lift + ≥1280 two-column | M | 6 (Log food needs its destination) |
| 6b | "Same as yesterday" per meal (inside the meal's "+ Add" sheet) | S | 6 |
| 8 (separate) | Day note to coach: `day_notes` migration + client line + ClientView read | M | its own spec; 1 migration, 1 `delete-account` deploy |

Slices 2 to 5 are independent of one another after slice 1. Slice 6 is the one to staff carefully, and the only one that can't start until ux.md draws the sheets. Slices 0 to 7 need no migration and no function deploy. Slice 8 does, which is why it sits outside #12. Slice 0's server half (§7) is a separate founder go-live step.

## 7. Ruling: remove AI feedback

**Remove it from Today in #12. Retire the server half as a separate founder step.** This matches `pm-review.md` Q3. The PM's correction is right: the feature is live for every solo user, not dead behind a paywall. One addition the PM's plan lacks is the `ai_cache` erasure gap below. It exists whether or not the function stays deployed, and it grows while the function runs, so it shouldn't wait for "later". Also per the PM: `Privacy.jsx` and `Profile.jsx` mention AI processing, and their copy changes in the same branch as the client removal.

The Today button is the only consumer of `nutrition-coach`, and nothing else in the app or server calls that function:

- `grep functions/v1/nutrition-coach` finds only `Log.jsx:1277`.
- `food-search/index.ts:52` mentions it only in a comment.

Clients never see it (`profile?.role !== 'client'`, `Log.jsx:2857`). Its audience is solo users, plus a coach who opens /log. `hasSoloPremium` is always true while `SOLO_BILLING_ENABLED = false`, so the gate does nothing. It also contradicts the "no interpretive sentences" direction.

**Client code (slice 0, no deploy):**
- `Log.jsx`: delete `feedback`, `feedbackDay` and the reset block (lines 141-148), `loading`/`setLoading` (149, used only by AI), `getAIFeedback` (1272-1292), `setFeedback('')` in `deleteEntry` (1265), the JSX (2856-2874), and the `SoloUpgrade` import (line 13, used only at 2864). Drop the `hasSoloPremium` prop from `Log` and from `App.jsx:180`.
- `Button.jsx`: the `ai` variant (lines 168-171, spinner colour at 191) has no other caller. Remove it, and the `ai` entry in `docs/design-system.md` if it is listed there. **Keep `--color-ai`**: ClientView's weekly-report eyebrow uses it (`ClientView.jsx:3300`).
- `reelPolishRules.test.js:72-75`: remove the AI-catch assertion and change the opt-out count from 4 to 3.
- `App.jsx:47-57`: the comment about the server twin `SOLO_BILLING_ENABLED` loses its subject. Trim it to say solo billing has no server twin any more. Leave `hasSoloPremium` itself: Dashboard and Profile still use it.

**Server (repo change, prod step for the founder):**
- Delete `supabase/functions/nutrition-coach/` and the `[functions.nutrition-coach]` block in `supabase/config.toml` (lines 2-11).
- `_shared/aiCache.ts` is used **only** by nutrition-coach. Delete it. `_shared/anthropic.ts` stays (weekly-report, call-prep). `rate_limits`/`check_rate_limit` stay (8 other functions).
- **The deployed function keeps running after the code is gone.** Until `supabase functions delete nutrition-coach` is run on prod, any signed-in user can still call it (Anthropic spend, capped at 30/h per user). That command is the real switch-off.

**Erasure gap found (pre-existing, health data):** `ai_cache` holds Haiku replies written from a user's food log. Those are derived consumer health data under WA MHMDA. The table has **no FK to `auth.users`** and is **not in `delete-account`'s deletion list** (`delete-account/index.ts:408-449`). It also has no purge job, so expired rows stay forever. Fix, in the same slice as the server removal: a migration `delete from public.ai_cache where fn like 'nutrition-coach:%'` followed by `drop table public.ai_cache` (nutrition-coach is its only writer). Reversible: the original create is `20260625000100_ai_cache.sql`. Prod probe afterwards: `select to_regclass('public.ai_cache')` returns null. If the team wants to keep the cache for later, add `ai_cache?user_id=eq.${uid}` to `delete-account` instead. That needs a `delete-account` deploy.

**Founder go-live order for the server half (nothing run by me):**
1. Merge slice 0 (client) first, so no build calls the function.
2. `supabase functions delete nutrition-coach --project-ref mlqaurxefttbqsrllbyj`.
3. `supabase db push` with the `ai_cache` purge-and-drop migration, then probe `select to_regclass('public.ai_cache')` (null expected). If the function stays deployed for now (the PM's plan), do the `delete-account` alternative instead and deploy that one function. A cache read or write that fails is only logged, so the function would survive a dropped table anyway.
4. Optional: remove the `ANTHROPIC_API_KEY` secret only if weekly-report and call-prep no longer need it. They do, so leave it.

## 8. Test plan (outline; full version in design.md)

- **vitest:**
  - `targetScale` (0, 80, 100, 125, 200%, negative), with TargetBar output unchanged.
  - `CalorieRing` arc maths, no notch when `pct == null`.
  - `todayCells` order and weight copy.
  - `activityVisibility` unchanged.
  - `useKeyboardOpen` (focusin/out, visualViewport).
  - `WeekStrip` bounds (future, before the lower bound, with an import window).
  - `useTodayData` error flags and the rule that a failed read never yields "Not logged yet".
  - Retargeted `reelPolishRules`.
- **Screenshots** (`scripts/shoot.mjs`), each in dark and light:
  - States: loading, empty first day, partial, complete, over-target, no targets, calories hidden, tiles n = 0/1/2/3, past day, check-in owed, solo, offline, load error.
  - Widths: 320, 375, 390, 768, 1280, 1512.
  - Data: 5-digit steps, a 6-item meal, lb.
- **Real iPhone, end-of-project pass:** pinned bar vs keyboard in the Capacitor build and the home-screen PWA, safe area on a notched device, the undo toast above the bar.

## apple-design skill review (2026-12-10)

Reviewer: solutions architect. Source read in full: `~/.claude/skill-library/plugins/emil-skills/skills/apple-design/SKILL.md` (287 lines, MIT). No code changed.

**Verdict:** keep the skill as a pinned library reference for slice 6's sheet gesture work. Don't add a motion library. Two small accessibility fixes can ship before the redesign. One of them is a reduced-motion bug in the row drag that exists today (below).

### 1. Spring library: no. Use a small in-house spring when slice 6 needs it

| Option | Gzip cost (published figures; confirm with `rollup-plugin-visualizer`, already a devDep) | Gives us what the skill asks for? |
|---|---|---|
| `motion/mini` `animate` | about 2.5 kB | **No.** It runs on WAAPI only, so a spring becomes a precomputed `linear()` easing. An interrupt restarts from the computed style, but the finger's velocity is not carried through a re-target. Velocity handoff (§5) and reversal blending (§3) are the reasons to take a spring at all. |
| `motion` hybrid `animate` | about 17 kB | Yes: a JS spring with velocity and interruption. |
| `motion/react` (`m` + `LazyMotion`) | about 5 kB up front + about 15 kB features; the full `<motion.div>` is about 34 kB | Yes, but it moves sheet state into a second animation idiom next to `usePresence` and the CSS keyframes. |
| In-house `src/utils/spring.js` | **about 1 kB** (≤ 80 lines) | Yes, for the one case we have: a 1D spring on `translateY`, damping ratio + response (Apple's parameters), initial velocity, started from the live on-screen value, run by rAF. Unit-testable in vitest with an injected clock. |

**Recommendation:** in-house, built inside slice 6 and only if ux.md calls for swipe-to-dismiss. Spring values: damping 1.0 and response 0.3 by default; 0.8 only after a flick. Today there is one gesture-driven surface (sheets). The row drag already has its own physics (dnd-kit). A 17 kB dependency for one `translateY` fails the "existing stack covers it" test. Revisit `motion` only if a second, 2D gesture surface appears.

**Reduced motion: the rule any JS animation must follow.** The global reduced-motion rule (`index.css` ~1978) zeroes CSS `animation`/`transition` only. It **does not reach rAF loops or WAAPI** (`element.animate`). So the spring util must call `prefersReducedMotion()` (`src/utils/motion.js`, which also honours the in-app override) and jump to the target when it is true. The same gap already exists in the row drag: see §3.

**CSP:** no impact either way. Neither option uses `eval`, `new Function` or injected `<style>`/`<script>`. Inline `element.style` writes and WAAPI are not governed by `style-src`. `vercel.json`'s CSP needs no edit, and `index.html` has no CSP meta.

### 2. Interruptible swipe-to-dismiss sheets in WKWebView: risks

Current state: `Modal` (`sheet`) and `ActionSheet` share `.sheet-backdrop`/`.sheet-panel`. They enter and exit with CSS keyframes (`index.css` ~2984-3006) and unmount after a timer (`usePresence`, `EXIT_MS` 200). Nothing is draggable, and a sheet that is closing can't be grabbed back. For a 200 ms tap-driven exit that is acceptable. It only matters once a finger drives the sheet.

- **Scroll inside the sheet vs drag to dismiss:** this is the main risk. `.modal-sheet-body` scrolls (`overflow-y: auto`), and a drag is ambiguous whenever the body is scrollable.
  - **Rule:** dismiss-drag starts from the header/grabber always, and from the body only if `body.scrollTop <= 0` **and** the first ~10 px of travel is downward.
  - Once the browser has claimed a pan, Pointer Events can't take it back. So body-drag needs a non-passive `touchmove` listener that calls `preventDefault()` once the dismiss is decided. `touch-action: none` goes on the grabber only, never the body, or the body won't scroll.
  - Also add `overscroll-behavior: contain` to `.modal-sheet-body`; it is missing today. Without it, an over-scroll at the top chains to `#root`, which is the scroller in the native shell (`index.css` ~2850).
- **Header-only drag on ActionSheet.** Its panel doesn't scroll, so the whole panel can be the handle. But `armed`/`counts()` exist so the lifting finger from the hold doesn't click (`ActionSheet.jsx`). Any drag code must leave that alone: a drag that *started* before the sheet opened (the hold finger) must never become a dismiss-drag.
- **iOS edge swipe back:**
  - **Capacitor app:** no conflict. WKWebView back/forward gestures are off by default and `capacitor.config.json` doesn't turn them on.
  - **Safari tab:** the left-edge swipe is system-owned and can't be cancelled from JS. A vertical sheet drag doesn't collide with it.
  - **Home-screen PWA:** behaviour varies by iOS version. Put it on the end-of-project real-iPhone list.
  - **Rule:** no horizontal swipe gestures in sheets (for example swipe-to-delete inside a sheet) without that check.
- **PullToRefresh:** no conflict, confirmed in code. PTR listens with native `addEventListener` on its own wrapper. Sheets are portalled to `document.body`, outside that wrapper, so native touch events from a sheet never reach PTR. The one shared resource is `#root`'s rubber-band, and `overscroll-behavior: contain` above covers it.
- **Keyboard-open sheets (Log food / Add food, slice 6-7):** there is no `@capacitor/keyboard` plugin. With the keyboard up, the visual viewport shrinks and pans while the fixed sheet stays in layout-viewport coordinates, so a drag maths off `getBoundingClientRect` can be off by the pan offset.
  - **Rule:** while `useKeyboardOpen()` (slice 7) is true, the body never starts a dismiss-drag. The grabber may, and its first move blurs the input (which drops the keyboard) before tracking starts.
  - Dismissing a sheet with unsaved typed input goes through `onBackdrop` (the dirty-form guard `Modal` already supports), never a silent close.
- **Reduced motion:** the drag stays 1:1 (it is direct manipulation, not decoration), but the release jumps to its end state instead of springing.
- **Size:**
  - `useSheetDrag` hook: about 120 lines, plus `spring.js` and tests. It plugs into `Modal` (sheet mode, ≤ 600 px only) and `ActionSheet` behind a prop, so nothing changes until a caller opts in.
  - The exit path changes from "CSS keyframe, then timer" to "spring to 100%, then unmount on settle". Keep the keyframes for the non-drag open/close, so tap paths are unchanged.
  - **M**. No migration, no function deploy.

### 3. The food-row drag already does the important parts

What `Log.jsx` (`DraggableItem` ~90, sensors ~270, handlers ~817-850, `DragOverlay` ~2331) does today:

- **1:1 tracking: yes.** dnd-kit moves the `DragOverlay` by the pointer delta on every move.
- **Grab offset: yes.** The overlay starts at the active node's rect and moves by delta, so it doesn't snap to the finger's centre.
- **Pointer capture: same effect, without the call.** `MouseSensor` binds move/up on the document. Touch events are implicitly captured to their start target. `setPointerCapture` would add nothing.
- **Hysteresis: yes.** `TouchSensor` uses delay 500 / tolerance 10. `LIFT_PX` 8 separates "hold opened the menu" from "lift and drag", which is the skill's "detect gestures in parallel, cancel the losers" (§10).
- **Velocity handoff / momentum projection: not applicable.** The drop target is where the finger *is*, a deliberate aim at a meal section. Projecting a flick would land items in meals the user didn't point at. Don't add it.

**What should change, and it is a bug today:** `<DragOverlay>` uses dnd-kit's default drop animation, which runs through **WAAPI** (`node_modules/@dnd-kit/core/dist/core.esm.js:3871`, `dragOverlay.node.animate(...)`). The global CSS reduced-motion rule doesn't reach it, so the drop glide still plays for users who set reduced motion (OS or in-app). Fix: `dropAnimation={prefersReducedMotion() ? null : undefined}` on the one `DragOverlay`. A few lines, size S, no visual change for anyone else. Optional polish, designer's call: a shorter drop (about 180 ms, `cubic-bezier(0.32,0.72,0,1)`, the sheet curve) so it matches the sheets. No spring is needed.

### 4. `prefers-reduced-transparency` / `prefers-contrast`

| Query | iOS Safari / WKWebView | Elsewhere | Change | Size |
|---|---|---|---|---|
| `prefers-reduced-transparency: reduce` | **Not supported.** WebKit doesn't expose iOS's Reduce Transparency setting, so the query never matches on iPhone, in the PWA or in the Capacitor build. | Chromium 118+ (desktop and Android) | `.gnav-bottom` uses an opaque `var(--color-surface)` with no `backdrop-filter`. The sheet scrim (`index.css` ~2961), `Modal`'s inline tile scrim (`blur(3px)`) and `mockKit.css` drop the blur. About 10 lines of CSS, harmless where it doesn't match. | **S** |
| `prefers-contrast: more` | **Supported** (Safari 14.1+); maps to iOS Increase Contrast, so it works in WKWebView and the PWA. | All current engines | One media block that overrides tokens in both themes: a stronger `--color-border`, a darker or lighter `--color-muted`, and a solid 1 px border on `.gnav-bottom` with 95%+ surface. Token-only, no component edits. Needs a dark/light screenshot pass at 375 and 1280 under emulated `prefers-contrast: more` (Playwright `contrast: 'more'`). | **S–M** |

Bridging iOS Reduce Transparency through a native plugin (`UIAccessibility.isReduceTransparencyEnabled`) isn't worth a native rebuild for one blurred bar. Note it in Phase 4 (WCAG) instead.

### 5. Where these fit

| Item | Slot | Depends on |
|---|---|---|
| `DragOverlay` reduced-motion fix (§3) | **Independent now.** One-line PR on main, or fold into slice 1 (the Log split touches that file anyway). | none |
| `.modal-sheet-body { overscroll-behavior: contain }` (§2) | **Independent now.** Fixes scroll chaining into `#root` in the app today, with or without drag. | none |
| `prefers-contrast: more` + `prefers-reduced-transparency` (§4) | **Independent.** Fits compliance Phase 4 (WCAG). Not a Today change, and touching tokens during slices 3-7 would invalidate their screenshot baselines, so land it before slice 3 or after slice 7, not in between. | designer sign-off on the token values |
| `spring.js` + `useSheetDrag` (§1-2) | **Slice 6**, built with `MealSheet` and the Log food sheet, and only if ux.md draws a grabber / swipe-to-dismiss. The keyboard rule needs slice 7's `useKeyboardOpen`, so either pull that hook forward into 6 or have the body never drag in 6 and relax it in 7. | ux.md sheets; `useKeyboardOpen` |
| Typography (§15) and translucent chrome (§12) | **Not adopted.** `gardnr-design` / `docs/design-system.md` own the type ramp and tracking. The top bar is solid on purpose (`index.css` ~1666: blur bled content and trapped the menu backdrop). The skill's "make toolbars translucent" advice is overruled there. | none |

None of this needs a migration, a function deploy or a native rebuild. The real-iPhone list gains three items: sheet drag vs inner scroll, sheet drag with the keyboard up, and edge-swipe in the home-screen PWA.

### 6. Risk from the skill itself

- **Content:** plain Markdown, no scripts, hooks, commands, URLs or install steps. Nothing executes. I read the full text and found no instructions beyond "Initial Response" boilerplate. MIT licence (`emil-skills/LICENSE`).
- **Pinning:** it is a library copy loaded on demand, not an `npx skills add` install, so no upstream update can change it silently. Keep it that way.
- **Dangling reference:** §11 points to `../animation-performance/SKILL.md`, which isn't in the pinned copy (`emil-skills/skills/` holds only `apple-design`). Harmless, but an agent following it will find nothing.
- **Scope collision (the real risk):** its trigger description is broad (typography, materials, "design foundations"). Promoted to an installed skill, it would auto-load on ordinary UI work and compete with `gardnr-design`. It contradicts house rules in places: translucent toolbars, tracking values, "add bounce after a flick" as a default feel. **Keep it library-only.** Load it for gesture/sheet work (slice 6), and state in the brief that `gardnr-design` wins on any conflict.
- **Unverifiable citation:** §16 cites "*Principles of Great Design*, WWDC 2026". Treat that section as the author's synthesis, not Apple guidance.
