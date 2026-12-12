# Reel polish: UX spec

Owner: designer. Written 2026-12-09 against `main` e734778 (working tree, branch `feat/reel-polish` not yet created). Inputs read: `spec.md` rev 2, `design.md` rev 1, `copy.md`, `team-log.md` (PM rulings C1-C7), `docs/design-system.md`, `docs/team/reel-design-ideas.md`. Skills used: `gardnr-design`, `onboarding` (first-run, empty states), `frontend-a11y` checks done by hand, `dataviz` not needed (no new chart). This file overrides every `[UX]` choice in `design.md`; data and feasibility stay with `design.md`.

Nothing was screenshotted: no app is running and I may not start one. Every visual claim below is read from code (file:line) and every screenshot-only item is **PENDING**, never PASS.

Rules held: status is plain coloured text (no pill, no dot); weight is grey and calm, never rolls; no interpretive sentence on a coach card; Today = today against goals, Progress = trends; no price, trial or card anywhere; no "premium" in copy; no emoji anywhere in the app after this build.

---

## 0. Decisions in one table (answers to the PM's eight asks)

| Ask | Ruling | Section |
|---|---|---|
| (a) Reel-5 audit + 30 gradients | 9 violations V1-V9 (8 fixed in this build, V8 deferred to billing go-live); 30 gradient lines classified: 2 fix (1 now, 1 deferred), 28 keep | §8 |
| (b) Today with 0, 1, 2, 3 activity tiles | Tiles fill the row (`n` equal columns, full width when n = 1), no gap, no placeholder | §1 |
| (c) Link row | One text row under the tiles (or under the macros card when n = 0), only links for hidden tiles, fixed order, no separators drawn in the DOM | §2 |
| (d) Weight sub-line | `Last Dec 6` for today only, empty on any other day or when no weigh-in in 14 days; never "Not logged" for a coached client | §3 |
| (e) Milestone | One line `{n} days logged`, no glyph, no second line, card shrinks to a 60px strip | §4 |
| (f) Saved meals sheet | `Modal sheet tall` (92dvh on a phone, unchanged centred tile above 600 px). Not `height=`: that would also fix a 680px tile on desktop | §5 |
| (g) "Built from" wrap | Segments never break mid-phrase; at 390 px and default text it is 2 lines with `check-in {date}` kept; `check-in {date}` drops only when text is enlarged (`html[data-text-grown]`). Never drop "marked complete" | §6 |
| (h) Sample coach Alex's targets in `todayM` | Calories and macros only. Maya's Today shows the macros card, no tiles, and the link row | §9 |

Also done: the 🔥 exception is removed from `docs/design-system.md` (rejected pattern 4, and the size-exception paragraph now lists two exceptions, not three).

---

## 1. Client Today: activity tiles (0, 1, 2 or 3)

**Flow (coached client, phone).** Entry: opens the app, lands on Today. They see the calories/macros card, then only the tiles their coach turned on (a target set, or the client has logged that kind of entry in the last 14 days, or the viewed day has one). Done: food logged against today's goals (the existing flow). A tile appearing is the disclosure: no popup, no email, no "new" marker. Solo users and clients with no coach see all three tiles as on `main` (including "Not logged").

**Layout.** `TodayPanel` already renders `.tp-panel` (macros card) then `.tp-tiles`.

```
n = 3 (390 px, content 358)           n = 2                      n = 1                   n = 0
+------------------------------+     +------------------------+  +---------------------+  +--------------------+
| CALORIES PROTEIN CARBS  FAT  |     | macros card            |  | macros card         |  | macros card        |
+------------------------------+     +------------------------+  +---------------------+  +--------------------+
+-------+ +-------+ +-------+        +----------+ +----------+    +---------------------+  Log a workout  Log steps  Log weight
|Cardio>| |Steps >| |Weight>|        |Steps   > | |Weight  > |    |Weight             > |
| 30min | | 8,214 | | 182.4 |        | 8,214    | | 182.4 lb |    | 182.4 lb            |
|of 120 | |of 10k | |At goal|        | of 10,000| | At goal  |    | At goal             |
+-------+ +-------+ +-------+        +----------+ +----------+    +---------------------+
```

- Grid: `.tp-tiles { grid-template-columns: repeat(var(--tp-n, 3), minmax(0, 1fr)); gap: var(--space-12) }` (`src/index.css:2700`), `TodayPanel` sets `--tp-n` to the tile count (1 to 3). The text-grown rule (`index.css:2701`, one column) stays and wins.
- n = 1: the tile is full width at every width. It keeps the stacked tile layout (head, value, foot); no new horizontal variant. On a 800px column that is a wide, low tile; if the shot looks stranded, the fallback is `max-width: 360px` left-aligned, decided at review, not now.
- n = 0: `.tp-tiles` is not rendered at all (no empty grid, no margin). The link row sits directly under the macros card.
- Tile tokens unchanged: `--color-surface`, `--color-border`, `--radius`, `--shadow-card`, `--space-12` padding (`--space-10` at max-width 420 px, `index.css:2733`), label `--text-md` semibold, value `--text-xl` (`--text-lg` at 420 px), sub `--text-xs` muted, bar `TargetBar` (cardio, steps only; weight has none). No new colour, size, radius or shadow.
- Never render a tile then remove it. The recent-entry read resolves under the existing skeleton (`Log.jsx:1968-1973`); the panel mounts once with its final count. The skeleton shows the macros card only (no tile placeholders), so the common first-run case (n = 0) does not jump. A failed read fails open: all tiles show.

**Size budget.** Tile height 108 px at 390 (`--text-lg` value), 122 px at 768 and up; the three tiles in a row stay equal height (grid stretch), so a Weight tile without a bar is the same height as Cardio. n = 1 tile height equals n = 3. Macros card unchanged. Total Today panel (macros + tiles + link row): n = 3, no link row = unchanged from `main`; n = 0 saves one tile row (about 120 px) and adds one 44 px link row.

**Widths** (content column is `max-width 800` with 16 px side padding, `App.jsx:271`): 375 and 390 give 343 to 358 px, tile 105 to 111 px at n = 3 (label "Cardio" or "Weight" 15 px semibold fits in the 91 px interior); 768 gives 736 px, tile 237 px at n = 3; 1280, 1440 and 1512 all give the same 800 px column. So 1280 = 1440 = 1512 for this screen, and I shoot 390, 768 and 1440.

**States.**

| State | What shows |
|---|---|
| Loading | Skeleton: macros card block only (no tiles, no link row) |
| Empty (day 1, coach set calories and macros only) | Macros card + link row of three links; no tile |
| Partial (coach set steps only) | Macros + Steps tile (full width) + links `Log a workout`, `Log weight` |
| Complete (all three on) | Three tiles, no link row |
| Error (read failed) | Fail open: three tiles, no link row |
| Returning, 14 days without a cardio entry and no cardio target | Cardio tile goes; `Log a workout` link returns |
| Returning, first entry just saved | Tile appears with the entry's value at once (read re-runs after the save); the link disappears; focus stays where the editor was |
| Text enlarged (`data-text-grown`) | One tile per row, links wrap one per line if needed |
| Dismissed | Not dismissible: it is derived from the coach's targets, nothing to dismiss |

---

## 2. The link row ("Log a workout · Log steps · Log weight")

**Purpose.** The only way to log a hidden thing from Today, in two taps.

- Shown only when at least one of the three tiles is hidden, listing only the hidden ones, always in the order **Log a workout, Log steps, Log weight**.
- Placement: directly under `.tp-tiles` (or under the macros card when n = 0). `margin-top: var(--space-4)` (the 44 px row's own padding makes the visual gap about 14 px).
- Element: `<div role="group" aria-label="{RP-LINKS-LABEL}" class="tp-more">` containing `<button type="button" class="tp-more-btn">`. They are buttons (they open a section), styled as text links. No card, no border, no icon, no chevron, no pill.
- Style: `font-size: var(--text-sm)` (13 px), `font-weight: var(--weight-medium)`, `color: var(--color-muted)` at rest, `var(--color-text-dim)` on hover and `var(--color-text)` while pressed (the type-only progression in design-system 471-483, but starting at muted, not faint: faint fails contrast), `text-decoration: underline; text-underline-offset: 3px` so the link does not rely on colour alone. `min-height: 44px; padding: 0 var(--space-4)`. Gap between links `var(--space-4) var(--space-16)` (row, column), `flex-wrap: wrap`, `align-items: center`. Separators are layout gap only; no "·" characters in the DOM, so a screen reader does not read them.
- Focus ring: `outline: 2px solid var(--color-primary); outline-offset: 2px` (same as `.tp-tile:focus-visible`, `index.css:2693`).
- Contrast, measured: muted on `--color-bg` 5.58:1 dark, 5.47:1 light; on surface 5.20:1 dark, 5.81:1 light. All pass 4.5:1 (normal text). The faint token (2.47:1 dark, 3.13:1 light on surface) is not used.
- Behaviour, and the rule that makes AC 6 true in two taps: `Log a workout` opens the Workouts section **with the entry form already expanded** (`openSection = 'cardio'` and `cardioExpanded = true`), because today the section opens on a "+ Log workout" button (`Log.jsx:2083`) and that would be a third tap. `Log steps` and `Log weight` open their editors directly (`Log.jsx:2093`, `:2112`), which are the same editors the tiles open. Tap 1 opens the form, tap 2 saves. The links carry `aria-expanded` and `aria-controls` like the tiles (`TodayPanel.jsx:48-54`). Engineer: this is the one behaviour change `design.md` §4 does not name.
- Size budget: one row, 44 px high, max three links. At 390 px with all three: about 95 + 65 + 72 px of text plus two 16 px gaps = 264 px, one line (358 available). Text-grown: wraps, one link per line, row grows by 44 px each.

| State | What shows |
|---|---|
| Loading | Not rendered |
| Empty (n = 0) | Three links |
| Partial | Only the hidden ones |
| Complete | Not rendered |
| Error | Not rendered (all tiles shown) |
| Section open from a link | Link stays; `aria-expanded="true"`; the form is below the row, as with a tile |
| Solo or coach-less user | Not rendered (all tiles show) |

---

## 3. Weight tile sub-line

For a coached client when the Weight tile is shown (weight goal set, or a weigh-in in the last 14 days, or one on the viewed day):

| Case | Value | Sub-line |
|---|---|---|
| Weigh-in on the viewed day, goal set | `182.4 lb` | existing: `At goal`, `3.2 to go`, `1.4 below goal` |
| Weigh-in on the viewed day, no goal | `182.4 lb` | `No goal` (unchanged) |
| Viewed day is **today**, no weigh-in today, last one within 14 days | `—` | `Last Dec 6` (`shortDate`, en-US, no year, no leading zero) |
| Viewed day is **today**, none in 14 days (goal set) | `—` | empty |
| Viewed day is **any other day**, no weigh-in that day | `—` | empty |
| Solo or coach-less user | `—` | `Not logged` (unchanged) |

- Why "today only": the 14-day read is anchored to today (`design.md` §2). Showing "Last Dec 6" while looking at Dec 3 would name a weigh-in that had not happened yet on that day. Empty is honest.
- Sub-line type is `--text-xs` muted, same as the other tiles. It never takes the success tone (that is `At goal` only). It never rolls (AC 13) and is never red or green (grey rule).
- Empty sub-line keeps the tile height: the `.tp-tile-foot` has `min-height: calc(var(--text-xs) * 1.5)` so the Weight tile is not shorter than a tile with a sub. No placeholder text.
- Length: `Last Dec 6` to `Last Sep 30` is 10 to 11 characters, about 66 px at 11 px type; the interior is 91 px at 390 (n = 3). Fits. Limit for the copy key: 12 characters.
- Screen reader: the tile is one button; when value is `—` and sub is empty it would read "Weight, em dash". Add a visually hidden `<span class="sr-only">` with `RP-WEIGHT-SR-EMPTY` ("No weigh-in in 14 days", 24 characters) so it reads "Weight, no weigh-in in 14 days". Rendered only in the empty case.
- States: loading (skeleton, no tile); error (tile shows `—`, sub as the case above); returning after a first weigh-in (tile shows the value and the goal sub).

---

## 4. Milestone card (client Progress page, `Dashboard.jsx:1132-1166`)

**Flow.** Entry: the client opens Progress on a day their current streak is 7, 14, 30, 60 or 90. Done: they read it and either dismiss it or ignore it. No haptic, no confetti, no sound, no full screen.

```
390 px (card 358 wide, 60 high)
+----------------------------------------------+
| 30 days logged                          [ x ] |
+----------------------------------------------+
```

- Frame unchanged: `background: linear-gradient(135deg, #1a1a1a, #1f2a1f)` (the sanctioned always-dark milestone surface, `Dashboard.jsx:98`; design-system line 86 keeps this gradient), `border: 1px solid #34d399`, `border-radius: var(--radius)`.
- **Padding changes** so a one-line card is not a 76 px slab: `var(--space-8) var(--space-8) var(--space-8) var(--space-20)`, `min-height: 60px`, `align-items: center`. The dismiss `IconButton` keeps its 44 px target (it fits inside 60 px).
- Text: one `<p>`, `font-size: var(--text-md)`, `font-weight: var(--weight-semibold)`, colour `ALWAYS_DARK.success` `#34d399`. Contrast measured on both ends of the gradient: 9.05:1 on `#1a1a1a`, 7.75:1 on `#1f2a1f`. Passes 4.5:1 in both themes (the surface is theme-independent).
- **No glyph.** No 🔥, no leaf, no medallion, no second line, at every milestone, solo or coached. `{n}` is 7, 14, 30, 60 or 90; the title is `{n} days logged` (14 to 15 characters, limit 16).
- The `eslint-disable` at `Dashboard.jsx:1148` and the "Decorative emoji" comment go (AC 9). The `2rem/2.5rem` emoji size exception is gone from the design system. The card uses ramp sizes only.
- Dismiss: `aria-label="Dismiss"` (as now). Dismiss hides the card for the session (`setMilestone(null)`, existing behaviour, no new storage).
- Streak strip sub-line (`Dashboard.jsx:235-236`): "Log today to keep it" goes; the empty string shows nothing and the strip keeps its height (the sub-line slot already collapses when empty).

| State | What shows |
|---|---|
| Not a milestone day | Nothing |
| Loading | Existing skeleton (no card) |
| Milestone day | The strip above |
| Dismissed | Gone until next load |
| Returning next day (streak 8) | Gone |
| Light theme | Identical (always-dark surface, pinned values) |

Widths: the card is full width of the column (343 to 358 px at phone, 736 px at 768, 800 px at 1280 and up); height 60 at every width.

---

## 5. Saved meals sheet (Today, `Log.jsx:2602`)

- `Modal` gets `sheet tall` (`maxWidth` default 520). Below 600 px it rises from the bottom at `92dvh` (`index.css:3189-3190`), top corners 16 px, full width, safe-area padding at the foot (existing `.sheet-panel`). Above 600 px it stays the centred, content-sized tile, exactly as today.
- **Not** `height="min(680px, 85vh)"` as in `design.md` §4: `height` also fixes the desktop tile at 680 px, so a client with two saved meals would see a mostly empty tall tile. `tall` fixes only the phone sheet.
- Why fixed on a phone: the list is short or long by client, and rows expand in place (log picker, rename) so the sheet would grow and shrink under the thumb. A fixed 92dvh leaves empty space under a short list; that is how iOS large sheets read, and it is better than a moving edge.
- Header: existing `Modal` header, title "Saved meals" (`--text-subhead`), 44 px close button, hairline under it. Body scrolls; header stays.
- States: loading (list is already in memory; no loading state); empty (the button that opens the sheet is only shown when there is at least one saved or suggested meal, `Log.jsx:2598`; no empty state needed); many (scrolls inside the body); dismissed (close, backdrop tap, Esc, existing focus return to the button); returning (same).
- Motion: the existing rise (320 ms) and fall (200 ms). Reduced motion: the app's global rule already neutralises it (`motion.js`, `index.css`); verify on shot.
- Size budget: header 76 px, body = rest of 92dvh (at 390 x 844: 777 px sheet, 701 px body).

---

## 6. "Built from" line (coach, ClientView, item 6)

Placement: one `<p>` directly above the draft in two places, never on a client screen (AC 17): above `ReportProse` in the call-prep brief card (`ClientView.jsx:3288` area, inside the tinted well at `:3278`), and above the "As {name} will see it" label of the weekly-report preview (`:3318`) and above the editor when editing. No box, no border, no icon, no fill (a bordered line in a card is a card in a card).

```
Built from 6 of 7 days with food · 4 marked complete · check-in Dec 8 · 2 weigh-ins     (>= 600 px, one line)

Built from 6 of 7 days with food · 4 marked complete ·                                  (390 px, two lines)
check-in Dec 8 · 2 weigh-ins
```

- Type: `var(--text-xs)` (11 px), `var(--color-muted)`, `.tnum`, `line-height: 1.5`, `margin: 0 0 var(--space-8)`. Contrast 5.20:1 dark, 5.81:1 light on the card surface.
- Four segments in this fixed order: `Built from {f} of {d} days with food`, `{k} marked complete`, `check-in {date}`, `{n} weigh-ins`. Each segment is a `white-space: nowrap` span so the line breaks between segments, never inside one. The separators ` · ` are `aria-hidden` spans.
- **Answer to (g).** At 390 px and default text the full line is about 540 px of text against about 318 px of space (a 2-line fit, break after segment 2). It stays whole. `check-in {date}` is the only segment that may go, only when `html[data-text-grown]` is on (enlarged text would make it 3 lines): `.bf-checkin { display: none }` under that selector, together with its leading separator. "{k} marked complete" and "{f} of {d} days with food" are never dropped. The check-in date is on screen in the check-in section header anyway. PENDING: measure at 390 and 375; if it reaches 3 lines at default text, extend the rule to `max-width: 420px`.
- Size budget: 1 line (16 px) at 600 px and up, 2 lines (32 px) at phone. Max 2 lines at default text, max 2 after the drop at enlarged text.
- Figures only: no adjective, no "good", no grade. Words and the singular/zero forms are marketing's (`RP-BF-*`, §12).

| State | What shows |
|---|---|
| Draft not generated | Nothing |
| Draft generating | Nothing (no fake steps, no delay) |
| Draft ready | The line |
| Zero weigh-ins | `no weigh-ins` segment (key `RP-BUILT-FROM-NONE`) |
| No check-in submitted | Segment 3 omitted (and its separator) |
| Report sent / dismissed | Line goes with the draft; never stored with the sent report |
| Client view of the report | Never |

---

## 7. Rolling totals and haptics (no new surface)

- Only the four macro values on the Today macros card roll (calories, protein, carbs, fat), 200 ms ease-out, tabular digits (already `.tnum`), no colour, weight or size change during or after. The bar takes its final value. The macros button keeps its `aria-label` built from the final strings (`TodayPanel.jsx:105`), so assistive tech never reads intermediates.
- Snap, no roll: first paint, date change, loading, reduced motion (OS setting or the app override). Roster, coach cards, weight, tiles: never.
- Haptics: no visual. Three moments (four call lines, `design.md` §3.3). Nothing to design.
- Verify on shot with a screen recording only when a running app exists (PENDING).

---

## 8. Reel-5 audit (spec item 7)

Method: code read of the four app screens (`CoachDashboard.jsx`, `ClientView.jsx`, `CheckinQueue.jsx`, `Reports.jsx`) and their CSS in `src/index.css`, plus `landing.css`, `featurePage.css`, `mockKit.css`, `installFlow.css`, `Landing.jsx`, `FeaturePage.jsx`. Grep for gradients, glows, emoji, `infinite`, badges and inline radius/border. Pixel checks (does it read as a violation at 1440 and 390, light and dark) are PENDING until `scripts/shoot.mjs` runs on a seeded app. Landing and feature pages are always-dark (`landing.css:3-4`), so they have no light column.

### 8.1 The seven rules against each screen

| Rule | CoachDashboard | ClientView | CheckinQueue | Reports | Landing | Feature pages |
|---|---|---|---|---|---|---|
| 1 No decorative gradient or glow | PASS (none on screen; `.pw-page` is the paywall, see V8) | PASS (`control-sheen` on `.gw-tile` is the control recipe, kept, §8.3) | PASS | PASS | **FAIL** V6 (`landing.css:277`) | PASS |
| 2 No emoji as icons | PASS (grep: none) | PASS | PASS | PASS (`Reports.jsx:242` is a comment) | PASS | PASS |
| 3 No meaningless badges | PASS (sort chips are `Pill` filters, `:712`; status is plain text) | PASS (`Due`/`New` on the check-in header carry status, `:3973-3984`, `ui/Badge.jsx` has no dot) | PASS (none) | PASS ("Unread" is plain primary-colour text, `Reports.jsx:53`, `index.css:900`) | PASS (dotted chips and eyebrow pill removed 2026-12-03, `landing.css:8-12`) | PASS |
| 4 No cards inside cards | **FAIL** V2 (`:1157-1166`) | **FAIL** V1 (`:3321`, `index.css:2236`); tinted wells kept, see below | PASS (hairline rows, `.ciq-row` `index.css:859`) | PASS (hairline rows, `.rep-row` `index.css:809`) | **FAIL** V5 (`.lp-rd-body`, `landing.css:446`) | PASS |
| 5 Related items grouped | PASS (rows share `--space-*` steps) | PASS | PASS | PASS | PASS | PASS |
| 6 Concentric radii | **FAIL** V4 (hand-rolled Copy button `:1220` has its own border and radius) and V7 (`.sheet-action` 10 px, `index.css:2994`, `:3009`, on the row menu `ActionSheet`, `:1040`) | **FAIL** V3 (`:134` chip radius 11 inside an 8 px tile, off the three-value scale) | PASS | PASS | PASS (frame 18/7/12, 30/6/24, 34/9/26 are concentric to within 1 px, `landing.css:281-291`, `:309-316`, `:496-500`) | PASS |
| 7 No looping decorative motion | PASS | PASS | PASS | PASS | PASS (loops play only on screen, founder decision 2026-12-04; reduced motion respected, `landing.css:76`, `:764`, `.lp-duo.is-static`) | PASS (`.lp-x-spin` plays only while a step runs) |

Loops found by grep (all `infinite` in `src/`): `index.css:1910` skeleton pulse, `:1956` brand loader breath, `:3041` pull-to-refresh spinner, `featurePage.css:403` flow spinner. All four are loading indicators, not decoration, and are not violations (spec item 7). No new `infinite` is allowed (AC 20).

Kept on purpose, so nobody re-opens them: the stat wells on ClientView (`:3278`, `:3293`, `:3490`, `:4355`, `:4385`) are tinted `--color-bg` blocks with no border, one level inside a Panel, with 12 to 20 px of gap that is larger than the 8 px outer radius, so the corners do not compete and a concentric inner radius would be zero. They are the system's way of grouping three numbers; flattening them would lose the grouping. `Pill` sort and filter chips (`:712`, `:3240`, `:3533`, `:3827`, `:4580`) are selectable controls, not badges. The `Due`/`New` header badge carries a state the coach acts on.

### 8.2 Violations, each with file:line and a ruling

| # | Where | What | Ruling |
|---|---|---|---|
| V1 | `src/pages/ClientView.jsx:3321`, `src/index.css:2236-2239` | `.cv-report-preview` draws its own 1 px border and surface inside the report section's Panel: a bordered card in a card. Design system: "the ONLY element that draws a border is Panel; nesting capped at 1". | **FIX.** Remove `border`, fill and padding (`padding: 0`): the preview already sits in the report's `--color-bg` well (`:3313`), so a `--color-bg` fill was invisible and left an unexplained indent. The "As {name} will see it" label marks the start. (Amended 2026-12-09 in design-review F2; the first ruling kept the fill.) |
| V2 | `src/pages/CoachDashboard.jsx:1157-1166` | "Already has a Gardnr account" box inside the invite panel: 1 px border plus `--color-bg` fill, a second bordered surface in a surface. | **FIX.** Drop `border`. Keep the `--color-bg` fill, `--radius`, `--space-16` padding. (Same pattern as the uniform tint at `ClientView.jsx:4518`.) |
| V3 | `src/pages/ClientView.jsx:134` | `.gw-icon` chip `borderRadius: 11` inside the 8 px Groundwork tile (`:133`) with 16 px padding. Off the three-value radius scale (design-system 988) and larger than its parent. | **FIX.** `borderRadius: 'var(--radius)'` (8 px; the 16 px of padding means it is not required to be concentric, but it must be on the scale). |
| V4 | `src/pages/CoachDashboard.jsx:1220` | The invite-link "Copy" button is hand-rolled (own border, own radius, own padding, `transparent` fill) where `Button` exists (design-system rejected pattern 5). | **FIX.** `<Button variant="muted" size="sm">`; keep the "Copied" text and success colour state. |
| V5 | `src/pages/landing.css:446-449` (`.lp-rd-body`) | The weekly-report mock draws a bordered box inside the bordered report panel: the mock repeats V1. | **FIX** with V1 so the mock stays true to the app: drop `border: 1px solid #232323`, and (amended 2026-12-09, design-review round 2 nit 6, to follow V1's amendment) also drop `background`, `border-radius` and `padding` so the lines sit flush under the label, as the app's preview now does. `.lp-rd-field` and `.lp-rd-stats` stay: an input mock needs its border, and the stats are a hairline-divided group, not a nested card. |
| V6 | `src/pages/landing.css:274-278` | `.lp-hero-shot::before, .lp-feature-shot::before`: a radial "faint neutral backlight" behind each shot. It is a glow, and the 2026-12-03 pass removed every other glow (`landing.css:8-12`). | **FIX.** Delete the `::before` rule. The frame's layered shadow (`:283-289`) carries the depth. PENDING shot at 1440 and 390 to confirm the hero still separates from the page. |
| V7 | `src/index.css:2994`, `:3009` | `.sheet-action` radius 10 px and cancel `0 0 10px 10px`: off the three-value scale; it is the row menu on the roster (`CoachDashboard.jsx:1040`). | **FIX.** `var(--radius)` and `0 0 var(--radius) var(--radius)`. The sheet panel's own 16 px top corners (`:2976`) are the iOS large-sheet shape, kept; proposed as a documented exception in `design-system.md` (owner decides; not edited here). |
| V8 | `src/index.css:2461-2465` (`.pw-page`) | `radial-gradient(... var(--color-primary-dim) ...)` behind the coach paywall: a decorative green glow, the reel-6 "delete the embellishment" case. | **FIX, DEFERRED** (PM ruling 5: `CoachPaywall.jsx` and its page are untouched while billing is off). When billing turns on, replace with `background: var(--color-bg)`. Logged so it is not forgotten. |
| V9 | `src/pages/Dashboard.jsx:1147-1149` | 🔥 on the milestone card, behind an `eslint-disable`. | **FIX** (spec item 2): remove; §4. Design-system exception already deleted. |

Counts: 9 violations (8 to fix in this build, V8 deferred). Not violations because they are loading or tests: 4 `infinite` loops above.

### 8.3 All 30 gradient lines, classified

The architect's count (16 + 13 + 1) is lines containing the word "gradient": 9 + 13 + 1 = 23 real declarations and 7 comment lines. Every one is classified.

**`src/index.css` (16)**

| Line | What | Verdict | Reason |
|---|---|---|---|
| 50 | comment: "barely-perceptible vertical gradient" | keep | Comment on the raised-control recipe; no code |
| 56-57 | comment: "Solid colours, not gradients..." | keep | Comment explaining why hover colours are solid |
| 62 | `--control-sheen` dark: white 3.5% to 0 | keep | Raised-control recipe (Vercel/Cloudflare, design-system). Not decorative: 3.5% is invisible alone and reads as a pressable surface. |
| 75 | `--control-sheen-accent`: white 16% to 0 | keep | Same recipe on the primary button |
| 99 | comment: inset surface | keep | Comment |
| 292 | `--control-sheen` light: white 30% to 0 | keep | Same recipe; light needs 30% to register on `#fbfcfb` |
| 717 | comment: "Clamped, never a fixed height under a gradient" | keep | Comment that says do not use one |
| 1270, 1272 | comment: fade is a mask, not a painted gradient | keep | Comment |
| 1297, 1300, 1303 | `mask-image` edge fades on `.scroll-strip` | keep | Alpha mask on content, no colour painted; shows only while there is overflow (`useOverflowFade`) |
| **2464** | `.pw-page` `radial-gradient(primary-dim)` | **fix, deferred** | V8: decorative glow on the paywall; PM ruling 5 |
| 3658, 3659 | `.wheel-scroll` top/bottom fade mask | keep | Functional wheel-picker affordance (items fade toward the edges), alpha mask |

**`src/pages/landing.css` (13)**

| Line | What | Verdict | Reason |
|---|---|---|---|
| 101 | `.lp-band` transparent to band tint to transparent | keep | Section band that blends into the page (2026-12-03 decision: hard cut-offs read as harsh); a tint of the page colour, not a colour effect |
| 171, 177 | `--lp-photo-mask-y/-x` | keep | Photo bleed mask; the landing photos fade into the page (founder photo style) |
| 197 | deadlift photo mask | keep | Same |
| **277** | `.lp-hero-shot::before` radial backlight | **fix** | V6: it is a glow; remove |
| 282 | `.lp-frame` bezel `#1b1f1c` to `#111412` | keep | Material of the drawn phone bezel (a device, not a UI surface); 4 percent step |
| 304, 305 | `.lp-hero-coach` bottom fade mask (+ `-webkit-`) | keep | Alpha mask; the window fades out under the phone |
| 497, 498 | `.lp-feature-shot.is-tall .lp-frame` bottom mask | keep | Same, desktop |
| 609, 610 | `.lp-hero-coach` bottom mask, phone | keep | Same, phone |
| 655 | coach photo mask, phone | keep | Photo bleed |

**`src/pages/featurePage.css` (1)**

| Line | What | Verdict | Reason |
|---|---|---|---|
| 124 | `.lp-duo-deskbox` two edge masks, intersected | keep | Clips the desk mock at its right and bottom edge; alpha mask |

Totals: 30 classified, 28 keep, 2 fix (1 now: `landing.css:277`; 1 deferred: `index.css:2464`). Also outside the count and kept: `Dashboard.jsx:98` (milestone gradient, the one sanctioned painted gradient, design-system 86) and `ChatBubble.jsx` (comments). The "no new decorative gradient in the diff" check (AC 20) is `git diff main -- src | grep '^+' | grep -E 'infinite|gradient'` returning only masks or none.

### 8.4 Screens x widths x themes

The code audit above holds in every cell because the violations are structural (a border, a radius, a rule), and the app screens are token-driven so a theme flip does not move them. Pixel confirmation is PENDING.

| Screen | 1440 light | 1440 dark | 390 light | 390 dark |
|---|---|---|---|---|
| CoachDashboard (roster, invite panel, row menu) | V2, V4, V7 PENDING shot | V2, V4, V7 PENDING shot | V2, V4, V7 PENDING shot | V2, V4, V7 PENDING shot |
| ClientView (check-in, report draft, Groundwork tiles) | V1, V3 PENDING shot | V1, V3 PENDING shot | V1, V3 PENDING shot | V1, V3 PENDING shot |
| CheckinQueue | PASS (code), PENDING shot | same | same | same |
| Reports | PASS (code), PENDING shot | same | same | same |
| Landing (always dark) | n/a (no light) | V5, V6 PENDING shot | n/a | V5, V6 PENDING shot |
| Feature pages (always dark) | n/a | V5 (report mock) PENDING shot | n/a | V5 PENDING shot |

After the fixes the same 24 cells are re-shot; the shoot list is §10.

---

## 9. Website mocks (spec item 8)

**(h) The sample coach.** In `featurePagesContent.js`, coach Alex Rivera sets **calories and macros only** (2,000 / 150g / 200g / 60g, matching `macros(zero, [...])` at `:612`). No cardio target, no steps target, no weight goal; Maya has logged nothing, ever (this is the first-meal state). Therefore her Today shows **no activity tiles**. Weight is not shown either: C1 shows Weight only with a goal or a weigh-in in the last 14 days, and she has neither. The mock renders the macros card, the "Log your first meal" card, and the link row.

- `featurePagesContent.js:610-614`: `tiles: []`; delete the `Cardio`, `Steps` and `notLogged` entries.
- `mockKit.jsx` `Tiles` and `TodayTop`: render `.lp-k-tiles` only when `tiles.length > 0`; otherwise render `.lp-k-more` (link row).
- `.lp-k-tiles` grid: `repeat(var(--k-n, 3), minmax(0, 1fr))` with the count set from `tiles.length`, so a mock with 1 or 2 tiles has no gap (`mockKit.css:339`). All other mocks (`:367`, `:370`, `:473`, `landingContent.js` ~640-655, the coach-side stats) have targets or are coach-side and keep every tile (AC 19): the coach always sees everything.
- `.lp-k-more` (canvas px on the 393 wide iPhone canvas, scaled with the phone): `display: flex; gap: 6px 16px; margin: 0 0 18px; font-size: 13px; color: var(--k-muted)` (`#888`, 5.20:1 on `#141414` and 5.58:1 on `#0a0a0a`), underlined, links `Log a workout`, `Log steps`, `Log weight`, row height 36 canvas px. Spans, not buttons (it is a picture, not interactive); the surrounding phone mock keeps whatever `aria-hidden` or `role="img"` handling it has today.
- Desktop and phone widths of the website: the phone mock is scaled as a whole (`--ps`), so 390 and 1440 show the same layout. Nothing else changes in `Landing.jsx`.

Also on the website: V5 (`.lp-rd-body` border) and V6 (hero glow) from §8.2. No pricing change (decision 2026-12-03; PM ruling 5).

---

## 10. The matrix (states x widths x themes x data)

Themes: every new surface in this feature is token-based (`--color-*`), so light and dark differ only by token value, except the milestone card (pinned always-dark), the landing and feature pages (always dark). Widths: 375 and 390 are one layout (phone), 768 is the first non-phone layout, 1280, 1440 and 1512 are one layout (800 px column for client screens; the coach screens use the 1180 px wide layout, `App.jsx:271`). Data: none, one, many.

Status of every cell: **PENDING screenshot** (no app is running). The rule column is what the spec says the cell must show.

| Surface | State | Data | Widths to shoot | Light | Dark | Rule the shot must show |
|---|---|---|---|---|---|---|
| Today tiles | n = 0 (coach set macros only) | none | 390, 768, 1440 | PENDING | PENDING | Macros card, link row of 3, no tile row, no gap |
| Today tiles | n = 1 (Weight only) | one | 390, 768, 1440 | PENDING | PENDING | One full-width tile, no empty columns |
| Today tiles | n = 1 (Steps only, target set) | one | 390, 1440 | PENDING | PENDING | Full-width Steps tile with bar, links `Log a workout`, `Log weight` |
| Today tiles | n = 2 (Cardio + Weight) | many | 390, 768, 1440 | PENDING | PENDING | Two equal columns, one link `Log steps` |
| Today tiles | n = 3 | many | 390, 768, 1440 | PENDING | PENDING | As `main`; no link row |
| Today tiles | solo user | many | 390, 1440 | PENDING | PENDING | Three tiles, Weight `Not logged` (unchanged) |
| Today tiles | loading | none | 390, 1440 | PENDING | PENDING | Macros skeleton only |
| Today tiles | text enlarged (n = 0, 2, 3) | many | 390 | PENDING | PENDING | One tile per row; links wrap |
| Weight sub | `Last Dec 6`, empty-today, empty-no-data, past day | one | 390, 1440 | PENDING | PENDING | Sub never `Not logged`; tile height equals siblings |
| Link row | focus, pressed, section open | one | 390 | PENDING | PENDING | Visible 2 px ring; `aria-expanded` true |
| Milestone | 7, 30, 90 | one | 390, 768, 1440 | PENDING | PENDING | 60 px strip, one line, no glyph; identical in both themes |
| Milestone | dismissed / not a milestone day | none | 390 | PENDING | PENDING | Absent |
| Saved meals | phone sheet, few items | few | 390 | PENDING | PENDING | Rises from bottom, 92dvh, close 44 px |
| Saved meals | phone sheet, many items (scroll) | many | 390 | PENDING | PENDING | Header fixed, body scrolls |
| Saved meals | desktop tile | few | 768, 1440 | PENDING | PENDING | Centred, content-sized, unchanged |
| Built-from | full, no check-in, zero weigh-ins | one | 390, 1440 | PENDING | PENDING | 2 lines at 390, 1 at 1440; figures only |
| Built-from | text enlarged | one | 390 | PENDING | PENDING | `check-in` segment dropped, 2 lines |
| Rolling totals | add, edit, delete, date change, reduced motion | one | 390 | PENDING | PENDING | 200 ms roll; no colour change; snap on date change and reduced motion (recording) |
| Mock `todayM` | first-meal, no tiles + link row | none | 390, 1440 (feature page) | n/a | PENDING | Matches the app at n = 0 |
| Reel-5 fixes V1-V7 | before and after | many | 390, 1440 | PENDING | PENDING | No bordered box inside a Panel; chip radius 8 px; hero without backlight |
| iOS app (Capacitor) | Today n = 0 and n = 3, milestone, sheet | many | device frame | PENDING | PENDING | Same as web phone |

Shoot count if run in full: 10 Today cells x 2-3 widths x 2 themes plus the rest = about 70 PNGs. Minimum useful set (what the review will ask for first): Today n = 0, 1, 2, 3 at 390 light and dark (8), milestone 30 at 390 dark and light (2), Saved meals sheet at 390 dark (1), built-from at 390 and 1440 dark (2), `todayM` mock at 390 (1): 14 shots.

---

## 11. Accessibility

**Focus order (client Today).** Day stepper, macros button, tiles in order Cardio, Steps, Weight (only those shown), then the link row in order Log a workout, Log steps, Log weight, then the opened section's form, then the food list. The link row follows the tiles in DOM order so tab order matches the visual order. A section opened from a link does not move focus, the same as the tiles (disclosure pattern: `aria-expanded`, content next in DOM order). Amended 2026-12-09 in design-review: the tiles never moved focus, so the earlier ask would have made the two openers behave differently. After saving, focus returns to the control that opened it; if that control unmounted (the link row after the tile appeared), focus goes to the new tile.

**Keyboard.** Links are buttons: Enter and Space activate. Tab and Shift+Tab only; no arrow-key roving needed (max three items). Saved meals sheet: focus trap, Esc closes, focus returns to the opener (existing `useFocusTrap`).

**Screen-reader labels.** Link group `aria-label` = `RP-LINKS-LABEL`. Each link has its visible text as its name (no hidden extra words). `aria-expanded` and `aria-controls` match the tiles. Tiles keep their existing read-out. Weight with no value reads "Weight, no weigh-in in 14 days". Milestone card: a plain `<p>` ("30 days logged"), not a live region (it is on the page when it loads, not an event); dismiss `aria-label="Dismiss"`. Built-from: one `<p>`, separators `aria-hidden`; reads "Built from 6 of 7 days with food, 4 marked complete, check-in Dec 8, 2 weigh-ins". Rolling macros: `aria-label` has final numbers only.

**Contrast (measured, WCAG 2.2 AA 4.5:1 for text under 24 px).** Link row and built-from line, muted on surface: 5.20:1 dark, 5.81:1 light; muted on page: 5.58:1 dark, 5.47:1 light. Milestone text `#34d399` on its gradient: 9.05:1 to 7.75:1. Mock link row `#888` on `#141414`: 5.20:1. Not used: faint (`--color-faint`) text, which fails (2.47:1 dark, 3.13:1 light on the surface). Focus ring `--color-primary` 2 px, offset 2 px, same as existing controls. Non-text: the link underline gives the affordance without colour.

**Target size.** Link buttons 44 px high (WCAG 2.5.8 needs 24; the app standard is 44). Milestone dismiss 44 px. Sheet close 44 px.

**Motion.** New motion is one thing: the 200 ms macro roll. Under reduced motion (OS or the app's `data-motion="reduced"`) it snaps. The milestone card, link row, tile count change and built-from line have no motion at all. No new `infinite` animation, no auto-playing anything (AC 20). The sheet's rise/fall exists and is neutralised by the global reduced-motion rule (verify on shot).

**Enlarged text (Dynamic Type).** `html[data-text-grown]`: tiles one per row (existing `index.css:2701`), link row wraps, built-from drops the check-in segment, milestone card min-height grows with its text (`min-height`, not `height`).

**Colour independence.** Nothing in this feature uses colour alone: the Weight sub never turns red or green (it is grey; `At goal` keeps its existing success tone plus the words), links are underlined, the milestone is words.

---

## 12. Copy keys (marketing writes the words; I own placement and length)

| Key | Where | Limit | Note |
|---|---|---|---|
| `RP-LINK-WORKOUT` | Link row | 14 | "Log a workout" (agreed, C3) |
| `RP-LINK-STEPS` | Link row | 12 | "Log steps" (existing, `Log.jsx:2107`) |
| `RP-LINK-WEIGHT` | Link row | 12 | "Log weight" |
| `RP-LINKS-LABEL` | Link group `aria-label` (SR only) | 24 | e.g. "Log something else" |
| `RP-WEIGHT-LAST` | Weight sub | 12 | `Last {date}`, date = `shortDate` |
| `RP-WEIGHT-SR-EMPTY` | Weight tile, SR only, empty case | 24 | "No weigh-in in 14 days" |
| `RP-MS-TITLE` | Milestone | 16 | `{n} days logged` (C4); delete `RP-MS-7`..`RP-MS-90` and `RP-MS-90-SOLO` (C5) |
| `RP-STREAK-SUB-MISSED` | Streak strip | 0 | empty string |
| `RP-BF-DAYS` | Built-from segment 1 | 38 | `Built from {f} of {d} days with food` |
| `RP-BF-COMPLETE` | Built-from segment 2 | 22 | `{k} marked complete` |
| `RP-BF-CHECKIN` | Built-from segment 3 | 20 | `check-in {date}`; omitted if no check-in; droppable (§6) |
| `RP-BF-WEIGH` | Built-from segment 4 | 14 | `{n} weigh-ins`, `1 weigh-in`, `no weigh-ins` |

Whole built-from line limit 90 characters (as ruled). `copy.md` rev 1 still lists `RP-TODAY-ADD-LINK`, `RP-MS-*` with second lines, and the `8 Dec` date format; marketing's rev 2 replaces them with the keys above.

---

## 13. Notes for the owners (answers and asks, nothing overridden silently)

1. **Architect.** (i) The workout link must open the form already expanded (§2); `design.md` §4 says it calls `onSelect('cardio')`, which lands on the "+ Log workout" button and makes AC 6 three taps, not two. (ii) Saved meals: `sheet tall`, not `height=` (§5). (iii) Weight "Last {date}" is today-only (§3), so the 14-day read needs no per-day variant. (iv) Skeleton shows no tiles (§1).
2. **PM.** AC 7 and AC 15 stay PENDING until the shoot in §10 runs. Add AC: V1-V7 fixed, V8 logged as deferred to the billing go-live. The reel-5 fixes touch `CoachDashboard.jsx`, `ClientView.jsx`, `landing.css` and `index.css` only.
3. **Marketing.** Keys in §12; the `Last {date}` and built-from segments need the singular and zero forms.
4. **Coach lead.** The link row and the weight rule follow C1 and C3; the milestone follows C4 and C5. Nothing here adds a daily weight prompt.
5. **Founder.** Design-system: the 🔥 exception is gone. One open proposal for you: document the 16 px phone-sheet top corners as a fourth radius exception (§8.2 V7); I did not edit the radius section.

---

## 14. Review (to be filled after the build)

`design-review.md` will mark PASS or FAIL per row of §1 to §9 and per cell of §10 with file:line evidence; screenshot-only cells stay PENDING until a running app exists and `scripts/shoot.mjs` is run.
