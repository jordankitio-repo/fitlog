# Suggested meals: UX

Rev 2 · 2026-12-04 · Product designer. Rev 2 applies PM rulings: figureHelp line (Q15), aria limits 80 (Q16), 'Shows under' label. Built from `spec.md` rev 1, `team-log.md`, `research/verdict.md` and `research/designer.md`. Governing system: `docs/design-system.md` (rule numbers below, e.g. A4, C1, D3, refer to it). Founder decisions of 2026-12-04 are marked **[F]**.

The product word is **Suggested meals**. Never "meal plan", "plan" as a noun for these, "personalized", "custom", "prescribe" **[F]**. Every user-facing string in this doc is a placeholder in `code` with a copy key; marketing writes the final words in `copy.md` within the length limits in §8.

---

## 0. Decisions this doc makes (designer calls)

| # | Decision | Why |
|---|---|---|
| U1 | **Placement (team-log Q8):** the section's default position is directly after Targets in `REORDERABLE_KEYS` (`src/pages/ClientView.jsx:329`), key `suggestedMeals`. A coach with a saved order gets it appended at the end, because `mergeOrder` (`src/utils/cardOrder.js:6`) appends keys it has never seen. That is acceptable: the rail reaches it in one click. | It is the same "what I'm asking of this client" group as Targets. Re-ordering a coach's saved layout for them is worse than one extra rail item at the foot. |
| U2 | **Empty section is open, not collapsed.** Default `COLLAPSED_DEFAULTS.suggestedMeals = false`. Empty, the body is one muted line; the header carries **Add meal**. | `SectionHeader` hides its body *and* its `action` when collapsed (`src/components/SectionHeader.jsx`, `!collapsed && action`), so a collapsed section cannot show an empty line or a button. AC 1's "collapsed" is met as "compact": header + one line, 96px total. Logged for the PM in team-log. |
| U3 | **Inline suggestions follow the day being viewed** (PM's widening, accepted). The DayStepper already stops at today (`src/components/DayStepper.jsx:47`), so this only ever reaches today and the past. | Logging yesterday's forgotten lunch from the coach's meal is the most likely use on a past day. |
| U4 | **Empty slots appear only because of suggestions.** Today the diary renders only slots that hold entries (`groupEntriesByMeal`, `src/utils/meals.js`). A slot with zero entries and at least one matching suggestion now renders, in `MEALS` order, between the filled slots. A slot with neither still renders nothing. | Suggestions sit in the slot the client already logs into (verdict.md) without adding a new section to Today. |
| U5 | **On an empty day with suggestions, the dashed "Nothing logged yet" box is not rendered**; the suggestion slots stand in its place. With no matching suggestions it renders exactly as today. | Two "start here" surfaces stacked is the crowding designer.md §3a warns about. AC 16 holds: zero suggestions = no change. |
| U6 | **The client can see what is in a suggestion before logging it.** The name is a disclosure (the same ▸ pattern as a logged meal, `renderLoggedMeal`, `src/pages/Log.jsx:1658`) that lists the foods and amounts, read-only. | The amounts are the coach's guidance. Without this the client must log blind, then open the container to find out what they logged. Small widening, flagged to the PM. |
| U7 | **Log in the Saved meals modal keeps the existing "Log to:" slot picker** for both groups. "N more" opens that modal scrolled to the coach group. | One logging pattern inside one modal. A second, slot-preset mode would double the modal's states for one saved tap. |
| U8 | **Former coach (team-log Q2), adopted as the PM recommends:** inline rows show only the active coach's suggestions; a client with no active coach sees all suggestions they hold. The Saved meals modal lists everything held, in two groups (current coach, past coach). | The client keeps them read-only **[F]**, but a new coach's client should not be told "from your coach" over meals the new coach never wrote. |
| U9 | **Day-type tags (team-log Q1), adopted:** chips are the client's day-type names plus **Other days** (base days). None selected = every day. Tags whose name no longer exists are dropped at read time; if none remain the row reads `Every day`. | Matches `DayPlansEditor`'s own chip set (`src/components/DayPlansEditor.jsx:77-83`), so the coach meets the same names in the same order. |
| U10 | **The figure is coach-only.** The client never sees "Logged N of last 14 days" or any count. | Today/Progress scope rule: Today = today's goals and logging, Progress = trends only, no number on both. A 14-day count is a trend, and Progress is not getting one in v1. |

---

## 1. Flows

### 1a. Coach: add a suggestion from scratch (desktop, primary)

| Step | Where | What happens |
|---|---|---|
| Entry | ClientView → rail **Suggested meals**, or scroll to the section | Section shows the list, or the empty line. |
| 1 | Header action **Add meal** | Fixed-size modal opens (§3). Focus lands in Name. |
| 2 | Name, slot, day types | Slot has no default (required, a deliberate choice). Day types default to none = every day. |
| 3 | Food search → pick a result | Food row added with the result's default serving; amount editable. Search field clears and keeps focus for the next food. |
| 4 | **Save** | Validates (§3, errors). Row inserts; modal closes; the new row appears in its slot position in the list without reload; focus returns to **Add meal**. |
| **Done** | Section list | The row reads `Logged 0 of last 14 days`. The client sees it on their next load of Today. |

### 1b. Coach: "Suggest this meal" from something the client already ate

| Step | Where | What happens |
|---|---|---|
| Entry | ClientView → Nutrition log, any day, a slot heading that holds food | Type-only control **Suggest this meal** at the right of the slot heading (§4). |
| 1 | Press it | The same modal opens in "add" mode, pre-filled: every food in that slot with its logged amount, slot preset, name pre-filled only if the slot holds exactly one logged-meal container (its `logged_meal_name`), else empty with focus in Name. Nothing is saved yet (AC 5). |
| 2 | Edit, **Save** | As 1a step 4, but focus returns to the **Suggest this meal** control that opened it. |
| **Done** | The Suggested meals section has the new row. The Nutrition log is unchanged. |

### 1c. Coach: edit or delete

Row press → modal in edit mode (all fields filled, **Delete** in the footer). Save updates in place. Delete → `ConfirmDialog` (`danger-solid` confirm) → row removed, focus moves to the next row, or to **Add meal** if it was the last. Logged diary rows are untouched (AC 4); the confirm text says so. **Done:** list reflects the change; the client sees it on next load.

### 1d. Client: log a suggestion inline (phone, primary)

| Step | Where | What happens |
|---|---|---|
| Entry | Today tab, Nutrition, the day being viewed | An empty slot with matching suggestions shows up to 2 rows (§5). |
| 1 (optional) | Tap the name | Foods and amounts expand under it, read-only. |
| 2 | Tap **Log** | Button shows its loading state. One insert through `entriesFromItems` with the suggestion's link (AC 13). |
| **Done** | Same slot | The suggestion rows are replaced by the logged container (the slot now has an entry, AC 14). The slot total and TodayPanel update as for any logged food. A polite live region announces it (§7). |

### 1e. Client: log from the Saved meals modal

Entry: **N more** in a slot, or the existing **Saved meals** button. The modal lists the coach group first, then the client's own saved meals. **+ Log** → **Log to:** slot chips → logged into that slot on the day being viewed; modal closes (existing `logSavedMeal` behaviour, `src/pages/Log.jsx:732`). **Done:** the chosen slot shows the logged container.

### 1f. Client after leaving a coach (returning user) **[F]**

Nothing disappears. Inline rows keep appearing (U8: no active coach = all held suggestions). Label changes to the past-coach key. No edit, hide or delete controls exist anywhere for the client (AC 17). If they later join a new coach, inline rows switch to that coach's suggestions only; the old ones stay in the modal's past-coach group.

---

## 2. Coach: Suggested meals section (ClientView)

### Layout, desktop (rail present, ≥1024px)

Section card = the existing `sectionCardStyle` (`padding: var(--space-20) var(--space-24)`, comfortable) + `SectionHeader`. Rows inside it are records (A1: depth 1, no nested surfaces).

```
 Suggested meals  [Add meal]                                              ⌄
 ──────────────────────────────────────────────────────────────────────────
 Oats, whey and banana   Breakfast  Every day        412 kcal  Logged 9 of last 14 days    ›
 Chicken rice bowl       Lunch      Training day     540 kcal  Logged 4 of last 14 days    ›
 Turkey wrap             Lunch      Other days       430 kcal  Logged 0 of last 14 days    ›
 Greek yogurt bowl       Snack      Every day        310 kcal  Logged 1 of last 14 days    ›
```

Under the header, only when the section has at least one row, one help line: `coach.row.figureHelp` (`--text-sm`, `--weight-normal`, `--color-muted`, `margin: var(--space-8) 0 var(--space-12)`, 20px line, one line on desktop, wraps to at most 2 lines in the narrow layout). Plain definition of the figure, not an interpretation. Not a tooltip, not an icon: it is always visible, so touch and keyboard users get it too. Hidden when the section is empty, loading, or errored.

- **Grid declared once on the list container** (A4), not per row:
  `grid-template-columns: minmax(160px, 1fr) 96px 136px 88px 184px 16px; column-gap: var(--space-16)`.
  Fixed width at every column but the name. Rows use `subgrid` or the same template string from one constant; never `auto`.
- **Row** = a `<button>` with the `.rep-row` treatment (`src/index.css:807`): no border of its own beyond the hairline divider, `padding: var(--space-12) 0` (compact), hover `--color-surface-2`, `:focus-visible` ring, carries `ds-control`. Height 44px.
- **No column-header row.** Every cell is self-describing (`Lunch`, `Every day`, `540 kcal`, `Logged 4 of …`), so a header would only repeat it (C2, F3).
- **Sort is fixed:** `MEALS` order (Breakfast, Lunch, Dinner, Snack), then oldest first. Never by the figure: ranking by it would make the order a grade.

| Cell | Tokens |
|---|---|
| Name | `--text-base`, `--weight-medium`, `--color-text`; one line, ellipsis (`min-width: 0` on the cell, F10) |
| Slot (a name, not a label) | `--text-sm`, `--weight-normal`, `--color-muted` |
| Day types | `--text-sm`, `--color-muted`; joined with ", " (max 3 names: 2 day types + Other days); `Every day` when none; ellipsis |
| Calories | `--text-sm`, `.tnum`, right-aligned, `--color-text` numeral + muted `kcal` (same split as the Nutrition log's kcal) |
| Figure | `--text-sm`, `--weight-normal`, **`--color-text`**, `.tnum`. Plain text. No colour by value, no badge, pill, dot, bar, icon or sentence (AC 8, **[F]**). Same colour at N = 0 and N = 14. |
| Chevron | `<Icon name="right" size={14} />`, `--color-faint` (the one forward mark, D4) |

Header: `SectionHeader title={copy coach.section.title}` with `action={<Button variant="muted" size="sm">Add meal</Button>}`. `muted`, not `primary`: it opens work, it does not commit it; the modal's Save is the commit (D3 elevation ladder).

### Layout, narrow (section inner width < 760px, and every phone)

A collapsed table is not a list (F1): below 760px of **section inner width** (160px name + 520px fixed columns + 5 × 16px gaps; amended 2026-12-04, design review F1) (container query on the list, `container-type: inline-size`, the pattern `.cv-adherence-cq` already uses) the row is rebuilt, not reflowed:

```
 Chicken rice bowl                         540 kcal  ›
 Lunch · Training day
 Logged 4 of last 14 days
```

Line 1: name (`--text-base` medium, ellipsis) + calories (`.tnum`) + chevron. Line 2: slot · day types (`--text-sm` muted). Line 3: figure (`--text-sm`, `--color-text`, `.tnum`). `gap: var(--space-2)` between lines, row padding `var(--space-12) 0`. Height 88px (amended 2026-12-03, review V2: 12 + 21 + 2 + 20 + 2 + 20 + 12 = 89 at these tokens; three lines plus 24px padding cannot reach 76).

This kicks in at 1024–1100px with the rail (narrow main column) as well as at 768 and 375, so it is driven by the container, not by `hasRail`.

### Phone map (below the rail, <1024px)

- New destination row in `.cv-dest` (`src/pages/ClientView.jsx:4311`), in the coach's saved order like every other.
- Icon: `SECTION_ICONS.suggestedMeals` = the `utensils` path (`src/components/ui/Icon.jsx:106`), stroke `currentColor` 1.75.
- `destMeta('suggestedMeals')` carries a **fact** (F3): the count, `3` ; or `None`. Never a tone. Never the figure.
- Tapping it opens `/client/:id/suggestedMeals`, the section as its own page (no chevron toggle, F7), narrow row layout, **Add meal** in the header.

### Section size budget

| Data | Desktop height (1280) | Phone page |
|---|---|---|
| none | 96px measured (header 30 because Add meal is a 30px button; amended, V4); no help line | 96px + page header |
| one | 161px measured (header 30, row 45 incl. 1px hairline, help line 28; V4) | 88 + 40 help + header, about 200px |
| many (12) | about 661px (161 + 11 × 45.5; rows are 45 to 46 with sub-pixel rounding) | 12×88 = 1,056px + header + help (max 48px) |
| cap (30) | 29 rows measured 1,449px; at 30 rows about 1,495px plus one 20px cap line when shown. Acceptable at the cap only; the section collapses like any other. | Scrolls as a page |

Help line: max 20px desktop, 48px (2 lines + gap) narrow. Hard limit: no row exceeds 46px (desktop, 44 plus hairline) / 89px (narrow). Nothing in the section ever grows horizontally: long names and day-type lists truncate.

### States

| State | Render |
|---|---|
| **Loading** | Section header renders immediately (so the rail and the page do not shift); body is 2 `Skeleton` rows at 44px (narrow, < 760px inner: 88px, sized by the same container query as the rows; matrix 9a Loading cells check this height). Loaded in the page's existing parallel fetch, not a second waterfall. |
| **Empty (none)** | One line, `--text-sm` muted: `coach.section.empty`. Header **Add meal**. No `EmptyState` illustration (it would be the tallest thing in a section a macro-only coach never uses). |
| **One / many** | Help line `coach.row.figureHelp` under the header, then rows as above. |
| **At cap** (architect sets N, proposed 30) | **Add meal** disabled (`disabled` + `aria-describedby` the line); one `--text-sm` muted line above the list, below the help line: `coach.section.capReached`. "Suggest this meal" controls are disabled the same way. |
| **Load error** | One line `--text-sm` muted `coach.section.loadError` + `Button variant="ghost" size="sm"` **Try again**. Not red: it is not a client in trouble (B3). |
| **Tags dropped** (a day type was renamed/deleted, U9) | The row reads the surviving names, or `Every day`. No warning chrome; the change is visible in the cell. |
| **Collapsed by the coach** | Standard section collapse, remembered in `gardnr-cv-collapsed` across clients. Header only, no action (existing behaviour). |
| **Returning coach** | Same list. The figure is computed at view time against the coach's local today (AC 7), so it changes day to day with no stored state. |
| **Saved order exists** | Section appended at the end (U1). |
| **Relationship ended / coach lapsed** | Not reachable: ClientView is not available (AC 18 is enforced by RLS, not by this UI). |

---

## 3. Coach: Add / edit modal (fixed size)

`Modal` (`src/components/Modal.jsx`) with a **fixed** frame. The current `Modal` sizes to its content up to 85vh; this one must not move when foods are added or search results appear. Needs one new prop on the primitive (`height`), not a bespoke dialog (rejected pattern 5). Logged for the engineer/architect.

| Width | Frame |
|---|---|
| ≥ 600px viewport | Centred tile, **width 560px, height `min(680px, 85vh)`**. |
| < 600px | `sheet tall` (iOS large-height sheet, existing `.modal-sheet.is-tall`), full width. Fixed height for the same reason. |

Inside: header (existing, 61px) · body (scrolls, the only region that does) · footer (fixed, 72px, `border-top: 1px solid var(--color-border)`, `padding: var(--space-16) var(--space-20)`).

```
 ┌──────────────────────────────────────────────────────────┐
 │ Add suggested meal                                    ✕  │  title --text-subhead
 ├──────────────────────────────────────────────────────────┤
 │ Name                                                     │  Field label --text-sm medium
 │ [ Chicken rice bowl                              ] 17/60 │  Field, counter --text-xs muted
 │                                                          │
 │ Shows under                                              │
 │ (Breakfast) (Lunch●) (Dinner) (Snack)                    │  Pill ×4, single-select
 │                                                          │
 │ Days                                                     │
 │ (Training day) (Other days)                              │  Pill, multi-select
 │ None selected: shows every day.                          │  --text-xs muted (copy key)
 │                                                          │
 │ Foods                                                    │
 │ [ Search foods                                   ]      │  Field
 │   Chicken breast, cooked         165 kcal / 100 g     +  │  results, max 6
 │   ...                                                    │
 │ ──────────────────────────────────────────────────────── │
 │ Chicken breast, cooked     [150] g    248 kcal       ✕   │  food row
 │ White rice, cooked         [200] g    260 kcal       ✕   │
 │ Olive oil                  [ 5 ] g     44 kcal       ✕   │
 │ ──────────────────────────────────────────────────────── │
 │ Total   552 kcal · 49g P · 57g C · 11g F                 │  --text-sm .tnum
 ├──────────────────────────────────────────────────────────┤
 │ [Delete]                              [Cancel]  [Save]   │  danger sm · muted md · primary md
 └──────────────────────────────────────────────────────────┘
```

Body: `padding: var(--space-20)`; `gap: var(--space-24)` between field groups and `gap: var(--space-6)` label→control (A3: ≤ 12 within a group, ≥ 24 between).

| Element | Spec |
|---|---|
| Name | `Field`, required, `maxLength` = architect's cap (proposed 60), live counter `n/60` `--text-xs` muted, right-aligned. The only free text in the feature **[F]**: no notes, reason, condition or allergy field (AC 26). |
| Shows under (`coach.modal.slot`) | Visible label and radiogroup accessible name are both `coach.modal.slot`; the word "Slot" never reaches a user. 4 × `Pill` (30px, D2), `role="radiogroup"` with each `role="radio"` + `aria-checked`. No default; preset by "Suggest this meal". |
| Days | Shown only when the client has day types. `Pill` per name + **Other days**, multi-select, `aria-pressed`. Helper line `coach.modal.daysHelp`. Client with no day types: the whole group is absent (it would offer one meaningless chip). |
| Food search | Same `food-search` call and result markup as the client's add-food search (`searchFoods`, `src/pages/Log.jsx:858`), debounced the same. Results list: max 6, `--text-sm`, each a button (name, `kcal / serving` muted `.tnum`, `plus` icon). Picking one appends a food row and clears the field. **No barcode, no frequent foods** (spec §6). |
| Food row | Grid `minmax(0,1fr) 72px 40px 80px 32px`, `gap: var(--space-8)`, 44px tall, `.ds-row` hairline. Name `--text-base` (ellipsis); amount `Field` type number, `inputMode="decimal"`, min > 0; unit `--text-sm` muted; kcal `.tnum` `--text-sm`; remove `IconButton` `x` (rank 4). Macros scale with amount exactly as the client add-food form scales them. |
| Total | One line, `--text-sm`, `.tnum`: `kcal · P · C · F`. This is the meal's own sum (the same number the list row shows), not a day total and not compared with targets: no bar, no %, no colour. |
| Footer | Edit mode only: `Button variant="danger" size="sm"` **Delete**, left. Right: `muted md` **Cancel**, `primary md` **Save** (the one rank-1 control). |

**Size caps on content:** food rows max proposed 20 per suggestion (architect sets). At the cap the search field is disabled with `coach.modal.foodCap` under it.

### Modal states

| State | Render |
|---|---|
| **Add, blank** | Title `coach.modal.titleAdd`. Focus in Name. Save enabled (validation on press, not disabled-until-valid, so the reason is always shown). |
| **Add, pre-filled** (Suggest this meal) | Title `coach.modal.titleAdd`. Slot preset, foods copied with logged amounts, name per 1b. Focus: Name. |
| **Edit** | Title `coach.modal.titleEdit`. All fields filled. Delete shown. |
| **Search loading** | Results area: one `--text-sm` muted line `coach.modal.searching`. Fixed-height region (max 6 × 40 = 240px) so the food rows below do not jump. |
| **Search empty** | `coach.modal.noResults`. |
| **Search error** | `coach.modal.searchError` `--text-sm` muted; field stays usable. |
| **Validation error** | Inline under the offending group, `--text-xs`, `--color-error` (a form error the user fixes, not a client grade): `coach.modal.errName`, `errSlot`, `errFoods`, `errAmount`. Focus moves to the first invalid control. Modal does not resize: messages sit in the scrolling body. |
| **Saving** | Save shows `loading`; all inputs `disabled`; ✕ and Cancel still close (the request is idempotent per press). |
| **Save error** | Footer-left line (replacing Delete for that moment), `--text-sm` `--color-error`: `coach.modal.saveError`. Fields keep their values. |
| **Dirty dismiss** | Backdrop click does nothing while dirty. ✕ / Esc / Cancel while dirty → `ConfirmDialog` `coach.modal.discardTitle` / `discardConfirm`. Clean → closes at once. |
| **Delete confirm** | `ConfirmDialog`, `danger-solid` confirm: `coach.delete.title`, `coach.delete.body` (says already-logged meals stay in the diary), `coach.delete.confirm`. |
| **Day type list empty** | Days group absent (above). |

---

## 4. Coach: "Suggest this meal" control (Nutrition log)

- Where: the slot heading row in ClientView's Nutrition log (`src/pages/ClientView.jsx:3806-3809`), right side, **before** the slot kcal: `Suggest this meal` · `412 kcal`.
- Control: type-only `.ds-fixbtn` (`--color-faint` → `--color-text-dim` → `--color-text`, D2), `--text-sm`, `--weight-normal`, plus `ds-control`. Not a Button: four filled slots would put four raised buttons down one card (rank inflation, D3). Touch target 44px via padding cancelled by negative margin (the Log page's "+" pattern).
- Shown on Breakfast, Lunch, Dinner, Snack groups only; never on the "Other" bucket (no slot to preset).
- At ≤ 375 the heading reads `LUNCH … Suggest this meal  412 kcal`; at 343px content width this fits (`LUNCH` 44px + control ~118px + kcal ~60px). If a future label overflows, the control drops to its own line under the heading rather than truncating.
- Disabled at the cap (§2) with `aria-describedby` pointing at the cap line.
- `aria-label`: `coach.suggestThis.aria` with `{slot}` ("Suggest this Lunch as a meal" or marketing's equivalent).

---

## 5. Client: suggestions inside a Today slot (Log.jsx)

### Where they render

Inside the Nutrition card's diary list, as slot groups in `MEALS` order alongside the filled slots (U4), only when **all** hold:
1. the slot has no entries on the day being viewed (AC 14);
2. at least one suggestion matches (U9 filter: no tags, or a tag equal to that date's `day_type` from `targetsOnDay`, or **Other days** when `day_type` is null) and its author follows U8;
3. the diary is in its resting mode: not `selectMode`, not `nutritionExpanded` (add-food form open), not `showCopyPanel`. The same guard Quick add and the Saved meals button already use (`src/pages/Log.jsx:2268`, `:2333`).

The slot wrapper is the same `DroppableMeal`, so dragging a logged food into a suggestion-only slot moves it there (and the suggestions then stop showing, rule 1).

### Layout (375)

```
 BREAKFAST                                              ＋
   Oats, whey and banana                        412 kcal
 LUNCH   From your coach                                ＋     ← heading row, 28px
 ▸ Chicken rice bowl                            [ Log ]        ← row 59px
   540 kcal · 38g P · 70g C · 12g F
 ▸ Turkey wrap                                  [ Log ]
   430 kcal · 32g P · 45g C · 14g F
   1 more ›                                                    ← 32px
 DINNER
   ...
```

- **Heading row:** the existing slot heading (eyebrow, `--text-xs`, uppercase, `0.06em`, muted) and the existing `＋` (add food to this slot) unchanged. After the eyebrow, `gap: var(--space-8)`, the label `client.today.fromCoach` (or `fromPastCoach`, U8) in `--text-xs`, `--weight-normal`, `--color-muted`, **not** uppercase. No slot kcal (the slot holds nothing).
- **Row:** grid `16px minmax(0,1fr) auto`, `gap: var(--space-8)`, `padding: var(--space-8) 0`, `.ds-row` hairline, **59px** (amended, V3).
  - Disclosure: the name is a `<button aria-expanded>` with the ▸ chevron (rotate 90° open, `Reveal` for the body, which respects reduced motion). Name `--text-base`, `--weight-medium`, `--color-text`, one line, ellipsis.
  - Line 2: `--text-sm` muted `.tnum`: `540 kcal · 38g P · 70g C · 12g F`. **`kcal` is omitted when the coach hides calories** (`hide_calories`, `src/pages/Log.jsx:450`); macros stay, as they do on logged meals.
  - **Log:** `<Button variant="action" size="sm">` (30px), vertically centred on the two lines. `action`, not `primary`: it repeats down the list, so the green is revealed on hover/press, not standing (D3). No dot, badge, tint or icon on the row (AC 12).
- **Expanded:** foods listed under line 2, `--text-sm` muted, one line each `name · amount unit`, `padding-left: 24px`, `var(--space-2)` apart. Read-only. Adds 20px per food.
- **N more:** shown when matches > 2. Type-only `.ds-fixbtn`, `--text-sm`, text `client.today.more` with `{n}`, `Icon right 12`. Opens the Saved meals modal scrolled to the coach group (U7).
- Which 2 show: oldest first (the same fixed order as the coach list), so the inline pair does not change between loads.

### Size budget (client)

| | Phone 375 | ≥ 601px |
|---|---|---|
| One suggestion slot, 1 row | 28 + 59 = **87px** (row measured 59: name line + macros line + 16px padding + hairline exceed 56; V3) | same |
| One slot, max | 28 + 2×59 + 32 = **178px** | same |
| Worst case (4 empty slots, each ≥ 3 matches, empty day) | 4 × 178 = **712px**, replacing the 130px empty box (U5) | same |
| Horizontal | Never wider than the card; names truncate, the Log button never wraps or shrinks below 30px height | |
| Expanded row | +20px per food; at most one row open at a time is **not** enforced (each is independent, like logged meals) | |

### States (client inline)

| State | Render |
|---|---|
| **No suggestions held** | Nothing. No slot, no label, no empty state anywhere (AC 16). |
| **Held, none match this day type** | Nothing for that slot. |
| **Loading** | Nothing until the day's load settles: suggestions are fetched in the same `Promise.all` as entries (`src/pages/Log.jsx:367`) so slots appear in one paint with no pop-in. The existing `pageLoading` treatment applies. |
| **Partial** (some slots filled) | Filled slots render as today; empty ones with matches render rows. |
| **Complete** (all four slots filled) | No suggestion rows anywhere. |
| **Day marked complete** | Rows still show in empty slots (the client may still log; Complete Day is reversible). |
| **Logging** | That row's Log `loading`; the other Log buttons are disabled until it settles (amended 2026-12-04: accepted build deviation, prevents a double log). |
| **Logged** | Slot now has an entry → rows gone, logged container in place. Focus moves to that container's expand button. Live region announces `client.today.loggedAnnounce`. |
| **Log error** | Existing toast `Something went wrong. Try again.`; row stays; focus stays on Log. |
| **Past day** (U3) | Same behaviour, with that date's day type. |
| **Expanded** | Foods listed; collapses on tap; not remembered across days. |
| **Hidden calories** | No kcal on line 2 or in the expanded foods. |
| **Edited by the coach** | Next load shows the new version. Already-logged containers keep what was logged (foods copied at log time). |
| **Deleted by the coach** | Gone on next load. Logged containers stay (`on delete set null`, team-log Q6). |
| **Returning, after leaving coach** | Label switches to `fromPastCoach`; rows keep working (AC 18). |
| **New coach, holds old suggestions** | Inline shows only the new coach's (U8); old ones in the modal. |
| **Dismissed** | There is no dismiss in v1 (team-log Q3). The slot's rows go away by logging anything in that slot. |

---

## 6. Client: Saved meals modal, coach group

Existing modal (`src/pages/Log.jsx:2338`) gains groups above the client's own list.

```
 Saved meals                                             ✕
 ─────────────────────────────────────────────────────────
 FROM YOUR COACH                                          ← .ds-colhead
 Chicken rice bowl                              [+ Log]
 Lunch · 3 items · 540 cal · 38g P · 70g C · 12g F
 ...
 FROM A PAST COACH                                        ← only when held
 ...
 YOUR MEALS                                               ← only when a coach group shows
 Overnight oats                         ✎  [+ Log]  🗑
 ...
```

- Group label: `.ds-colhead` (`--text-xs`, uppercase, `0.08em`, medium, muted), `margin: var(--space-16) 0 var(--space-8)`, first one with no top margin. Keys `client.saved.groupCoach`, `groupPastCoach`, `groupOwn`. The own-meals label appears only when a coach group is also present, so a client with no suggestions sees the modal exactly as today (AC 16).
- Coach rows: the same row as a saved meal (current markup), **minus rename and delete** (read-only **[F]**), with the slot name prefixed to the meta line. **+ Log** → **Log to:** picker, unchanged.
- The **Saved meals** button (`src/pages/Log.jsx:2333`) renders when saved meals **or** held suggestions exist; its count is the sum.
- Opened from **N more**: scrolled so the coach group heading is at the top of the body; focus on the modal's first focusable row control inside that group.
- Empty-text line `No saved meals yet…` shows under **Your meals** only when the client has suggestions but no own saved meals (key unchanged, existing string).

States: none held (unchanged modal) · current coach only · past coach only · both · held + own · logging (row `+ Log` disabled, existing) · error (existing toast).

---

## 7. Accessibility

### Focus order

- **Coach section:** header title (if collapsible, the header toggle) → **Add meal** → rows top to bottom (each one tab stop) → next section.
- **Modal:** ✕ is not first; initial focus is Name. Order: Name → Shows under (one tab stop, arrow keys move within the radiogroup) → Days chips (each a tab stop) → Search → results → food rows (amount, remove) → Delete → Cancel → Save. Trap + Esc + restore via the existing `useFocusTrap`. On close, focus returns to the control that opened it (Add meal, the row, or Suggest this meal).
- **Client slot:** slot `＋` → for each row: disclosure → Log → **N more**.

### Keyboard

Row (coach): Enter/Space opens edit. 'Shows under' radiogroup: ←/→ and ↑/↓ change, Space selects. Search: ↓ into results, Enter adds the focused result and returns focus to the search field. Amount: Enter commits, does not submit the form. Modal: Esc = dismiss rule in §3. Ctrl/Cmd+Enter = Save (optional, not required).

### Screen-reader labels (copy keys in §8)

| Element | Accessible name / role |
|---|---|
| Coach row | button, `coach.row.aria`: "Edit {name}. {slot}, {days}, {kcal} kcal, logged {n} of last 14 days." |
| Add meal | button, visible text |
| Suggest this meal | button, `coach.suggestThis.aria` with `{slot}` |
| Shows-under chips | `role="radiogroup"` labelled by `coach.modal.slot` ("Shows under"); each `role="radio"` |
| Day chips | group labelled by the "Days" label; each `aria-pressed` |
| Food remove | `IconButton` `aria-label` `coach.modal.removeFood.aria` "{food}" |
| Amount | `<label>` visually hidden: "{food} amount in {unit}" |
| Validation | each message `id`'d and tied with `aria-describedby`; first error focused |
| Client row disclosure | `aria-expanded`, name "{name}, foods" |
| Log (inline) | `client.today.log.aria`: "Log {name} to {slot}" |
| N more | "{n} more suggested meals for {slot}" |
| Slot label | the heading row is a `role="group"` labelled "{Slot}, from your coach" |
| Logged announcement | `aria-live="polite"` region, once per log |

### Contrast

Only existing tokens; no new colour. Figure and names in `--color-text` (AA on panel in both themes). Muted meta uses `--color-muted` exactly as the Nutrition log does today. No metric token is used as text colour (design-system: metric tokens fail AA as text on light). `--color-error` only for form validation in the modal. Every control meets the 30px chip / 44px touch rule (D2).

### Motion

Disclosure chevron rotate 180ms and `Reveal` height, both disabled under `prefers-reduced-motion` (existing `src/utils/motion.js`). Modal: existing sheet rise / tile fade. No animation on the figure, no count-up, no row entry animation.

---

## 8. Copy placement and limits (marketing fills `copy.md`)

Placeholders in this doc are working words only. Rules for every key: no em dash (rejected pattern 0); none of "meal plan", "plan" (noun for this), "personalized", "custom", "prescribe/prescription" (AC 25); no interpretive sentence on coach data (no "rarely", "great", "behind"); sentence case.

| Key | Where | Max chars | Placeholder |
|---|---|---|---|
| `coach.section.title` | Section header, rail label, phone destination | 16 | Suggested meals **[F]** (fixed name) |
| `coach.section.add` | Header action button | 12 | Add meal |
| `coach.section.empty` | Empty one-liner | 80 | Meals you suggest show up in Lunch, Dinner and so on, on the client's Today tab. |
| `coach.section.capReached` | Cap line | 70 | 30 of 30 suggested meals. Delete one to add another. |
| `coach.section.loadError` | Load error | 50 | Couldn't load suggested meals. |
| `coach.row.everyDay` | Day-type cell, none selected | 12 | Every day |
| `coach.row.figure` | Figure cell, `{n}` 0–14 | 26 | Logged {n} of last 14 days **[F]** (same form at 0, team-log Q5) |
| `coach.row.figureHelp` | One muted line under the section header, only with at least one row | 90 | Counts days {client} logged this meal from your suggestion. Foods added by hand don't count. |
| `coach.row.aria` | Row accessible name | 140 | see §7 |
| `coach.suggestThis` | Nutrition log slot heading | 18 | Suggest this meal |
| `coach.suggestThis.aria` | its accessible name | 60 | Suggest this {slot} as a meal |
| `coach.modal.titleAdd` / `titleEdit` | Modal title | 24 each | Add suggested meal / Edit suggested meal |
| `coach.modal.name` / `slot` / `days` / `foods` | Field labels (`slot` = the 'Shows under' group's visible label and radiogroup name; copy.md owns the words) | 12 each | Name / Shows under / Days / Foods |
| `coach.modal.namePlaceholder` | Name field | 30 | e.g. Chicken rice bowl |
| `coach.modal.daysHelp` | Under day chips | 48 | None selected: shows every day. |
| `coach.modal.searchPlaceholder` | Search field | 24 | Search foods |
| `coach.modal.searching` / `noResults` / `searchError` | Results area | 40 each | Searching… / No foods found. / Search isn't working. Try again. |
| `coach.modal.foodCap` | Under search at cap | 50 | 20 foods is the most one meal can hold. |
| `coach.modal.total` | Total label | 8 | Total |
| `coach.modal.errName` / `errSlot` / `errFoods` / `errAmount` | Inline errors | 40 each | Give the meal a name. / Pick a slot. / Add at least one food. / Enter an amount above 0. |
| `coach.modal.save` / `cancel` / `delete` | Footer | 10 each | Save / Cancel / Delete |
| `coach.modal.saveError` | Footer error | 40 | Couldn't save. Try again. |
| `coach.modal.discardTitle` / `discardConfirm` | Discard dialog | 30 / 12 | Discard changes? / Discard |
| `coach.modal.removeFood.aria` | Remove food | 40 | Remove {food} |
| `coach.delete.title` / `body` / `confirm` | Delete dialog | 30 / 110 / 12 | Delete this suggested meal? / {Client} won't see it anymore. Meals already logged stay in their diary. / Delete |
| `coach.dest.none` | Phone destination fact | 8 | None |
| `client.today.fromCoach` | Slot heading label | 24 | From your coach |
| `client.today.fromPastCoach` | Slot heading label, no active coach | 24 | From a past coach |
| `client.today.log` | Inline Log button | 8 | Log |
| `client.today.log.aria` | its accessible name | 80 | Log {name} to {slot} |
| `client.today.more` | Overflow control | 16 | {n} more |
| `client.today.loggedAnnounce` | Live region | 80 | Logged {name} to {slot}. |
| `client.saved.groupCoach` / `groupPastCoach` / `groupOwn` | Modal group labels | 24 each | From your coach / From a past coach / Your meals |

Numbers, units and macro formats (`540 kcal · 38g P …`) are not copy; they reuse the existing formatters.

---

## 9. The matrix

**Widths:** 375 (phone), 768 (below the rail: ClientView phone map; Log desktop-style since `isMobile` is ≤ 600px), 1280 (rail, no side panel), 1512 (rail + side panel at ≥ 1440, narrower main column). Spec AC uses 390/1440; 375 and 1512 are the stricter neighbours, so a pass here covers them.
**Themes:** every cell is shot in **light and dark**.
**Data:** none · one · many. "Many" = coach 12 suggestions with 3 day-type mixes and a 60-char name; client 3+ matches in two slots.

Cell codes: `D` desktop grid row · `N` narrow rebuilt row · `P` phone section page · `T` centred modal tile · `S` tall sheet · `–` not applicable.

### 9a. Coach section

| State \ width | 375 | 768 | 1280 | 1512 | Data |
|---|---|---|---|---|---|
| Empty (no help line) | P | P | D | D | none |
| One (+ help line: 1 line D, up to 2 lines P·N) | P·N | P·N | D | D | one |
| Many (+ help line) | P·N | P·N | D | D (check 1512 main column ≥ 760 inner, else N) | many |
| Loading (no help line) | P | P | D | D | — |
| Load error (no help line) | P | P | D | D | — |
| At cap (help line above cap line) | P·N | – | D | – | many (30) |
| Tags dropped (`Every day`) | – | – | D | – | one |
| Collapsed | – | – | D | D | one |
| Phone destination row | `.cv-dest` | `.cv-dest` | – | – | none (`None`) · many (`12`) |

### 9b. Coach modal

| State \ width | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| Add blank | S | T | T | T |
| Add pre-filled (Suggest this meal, 4 foods) | S | – | T | – |
| Edit (20 foods, body scrolled, frame unchanged) | S | T | T | – |
| Search loading / results / empty | S | – | T | – |
| Validation errors (all four) | S | – | T | – |
| Save error | – | – | T | – |
| Client has no day types (Days absent) | S | – | T | – |
| Discard confirm · Delete confirm | S | – | T | – |

### 9c. "Suggest this meal" in the Nutrition log

| State \ width | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| Day with 4 filled slots + Other | ✓ | ✓ | ✓ | ✓ |
| Disabled at cap | ✓ | – | ✓ | – |

### 9d. Client Today inline

| State \ width | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| None held (no change from today: compare to main) | ✓ | – | ✓ | – |
| Empty day, one suggestion | ✓ | ✓ | ✓ | ✓ |
| Empty day, worst case (4 slots × 3) | ✓ | – | ✓ | – |
| Partial day (Breakfast logged, Lunch 2 + "1 more") | ✓ | ✓ | ✓ | ✓ |
| Complete day (no rows) | ✓ | – | ✓ | – |
| Row expanded | ✓ | – | ✓ | – |
| Logging (button loading) | ✓ | – | – | – |
| Just logged (container in place) | ✓ | – | ✓ | – |
| Hidden calories | ✓ | – | ✓ | – |
| Past day, other day type | ✓ | – | ✓ | – |
| Past coach label | ✓ | – | – | – |
| Add-food form open (rows hidden) | ✓ | – | – | – |

### 9e. Saved meals modal

| State \ width | 375 | 768 | 1280 |
|---|---|---|---|
| None held (unchanged) | ✓ | – | ✓ |
| Coach group + own meals | ✓ | ✓ | ✓ |
| Coach only (own empty line) | ✓ | – | – |
| Coach + past coach + own | ✓ | – | ✓ |
| Opened from "N more" (scrolled) | ✓ | – | – |
| "Log to:" picker open on a coach row | ✓ | – | – |

**Count:** 9a 29 · 9b 18 · 9c 6 · 9d 25 · 9e 10 = **88 cells × 2 themes = 176 screenshots**. `–` cells are layouts already proven by a sibling width (same component, same container class); a reviewer may add any. Screenshot cells with no running app are **PENDING**, not FAIL. Code-checkable parts of each state (tokens, guards, aria) are reviewed from source.

---

## 10. What this design adds and does not add

- **Adds:** one ClientView section (+ rail item, + phone destination), one modal (+ a `height` prop on `Modal`), one type-only control per slot heading on the coach's Nutrition log, suggestion slots in the client's diary, groups in the Saved meals modal.
- **Does not add:** anything to TodayPanel, Progress, the roster, first-run steps (AC 6), reports, call prep, notifications, landing, or any colour, badge, pill, dot, icon set entry or font size. No AI anywhere **[F]**.
