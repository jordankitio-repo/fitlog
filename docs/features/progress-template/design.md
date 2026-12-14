# Progress page template: design spec, size budget and frame index

Designer, 2026-12-12. Scope is the PM inventory (`inventory.md`, 12 sections, 43 controls, D1 to D17). **Look only**: every shipped section, control and conditional row is drawn; nothing is added, removed or reshaped. Figma file Ge7GpgAfxHFatUtykrkroN, page **"Progress – templates"** (the Today page is not touched).

Skills used: gardnr-design (`docs/design-system.md`, B4 glass, A5 type, C1 status text), figma-use.

## 0. Defaults taken for the PM's open questions (noted on the canvas too)

| Q | Default drawn | Founder may overrule |
|---|---|---|
| Q1 | Coach-side client record is out of scope (its own template later) | yes |
| Q2 | Phone title row = `Progress  [bell] (avatar)`, no slim top bar. Engineer one-liner: `noTopBar` for `/` in `NavBar.jsx:57` | yes |
| Q3 | No load-error / offline frames (BACKLOG item) | yes |
| Q4 | Loading skeleton redrawn to the current sections | yes |
| Q5 | Chart legend drawn static (legend-tap-hides-dataset logged as a BACKLOG bug) | yes |
| Q6 | Check-in card stays on Progress | yes |
| Q7 | Heatmap tooltip drawn as desktop hover only (touch equivalent in BACKLOG) | yes |

## 1. Look decisions (designer, look only; each is logged in team-log.md)

1. **Material**: the Today Liquid Glass direction, card border D (B4). Page = `--ambient-bg` + fixed ambient discs. Every Panel = glass card (`--glass-card-bg`, 1px `--glass-card-border`, top edge `--glass-card-border-top` as an inner shadow in Figma, radius 8). Island = shipped glass island. Sheets, dialogs, the viewer and the calendar = **solid** (`--color-surface`, scrim), never glass.
2. **Title row first.** On the phone the title row carries the bell and avatar, so it is chrome and never moves. The shipped order put the milestone and notices above the h1; the template keeps their order relative to each other but places them directly **under** the title row. Same rule Today uses (check-in and setup rows under the title).
3. **Identity strip on the backdrop** (it has no card): label `--text-xs` upper 0.08em in `--color-text-dim` (shipped `--color-faint` fails B4 rule 2), numeral `--text-xl` semibold `--color-text` + `.tnum`, unit `--text-base` `--color-text-dim` (shipped muted fails B4 rule 1), sub-line `--text-xs` `--color-text-dim`. Leaf / tree glyph 18px `--color-primary`. Cell dividers 1px `--color-border` at 50%.
4. **Check-in badge** ("To do" red, "Requested" amber) drawn as plain coloured status text (`--text-sm` semibold, C1) beside the title, not the tinted Badge capsule. Founder rule: status is plain coloured text.
5. **Trend rows** inside the Trends glass card have no fill of their own (the shipped `.trend-rowbtn` `--color-surface` fill would be a solid surface stacked inside a glass card, A1 and B4). Hover = `--color-surface-2` at 40% (desktop only). The direction mark (28px disc, metric hue at 16%, chevron at full) is unchanged for Calories, Cardio and Steps. Weight is the exception (decision 6).
6. **Weight**: grey everywhere (fix round 2026-12-12, coach review 1; replaces the earlier "disc in the weight hue"). The weight row's direction mark is a `--color-surface-2` disc with a `--color-muted` chevron, in every Trends frame. The weight hue appears only on the chart line. The sub "+0.6 kg" and the photo summary "-0.8 kg · 31 days apart" are `--color-muted`, never red/green.
7a. **Glass-only text-dim (answer to architect item 12).** The `--color-text-dim` labels and units on the identity strip, the consistency labels and the missing-pose "—" are a glass rule: they exist because `--color-faint`/`--color-muted` fail B4 on the backdrop. With glass off (solid, `prefers-contrast: more`, reduced transparency) the page renders exactly as shipped. Same for the grip: `--color-muted` under the glass scope, shipped `--color-faint` in solid.
7b. **Light calorie grading (coach review 2).** Light-theme bars, heatmap cells and legend swatches use the `--compliance-*` tokens, not the glass status-text colours (those are text tokens; #92400e and #9a3412 both read brown at bar width). Light `--compliance-under` moves from #f59e0b to **#eab308** (pulled toward yellow) so 60-89% and >110% (#ea580c) separate by hue at 12px bars and 15px / 4px heatmap cells. Good #16a34a, low #991b1b unchanged. Token change only, light theme only. The <60% colour was founder pick E1, decided B (7g).
7c. **Notices as one group (coach review 9).** Milestone + notices sit 8 apart as one group under the title row; the group is 16 from the strip. The milestone card keeps its sanctioned gradient and drops the full green border.
7d. **Locked (coach review 3).** "Progress view paused" sits in the notice slot under the title row, above the strip.
7e. **Single-date photo (coach review 8).** One tile at the side-by-side size, 157 x 209, left-aligned, the date and "One date so far" line under it.
7f. **All grid pose rows (coach review 7).** Shipped `PhotoSetGrid` labels every row with a `ds-colhead` ("FRONT", `--text-xs` medium, 0.08em, muted, 4 above the row); the template now draws it.
7g. **Founder decisions 2026-12-12 (section E, all B).**
- **E1 (under 60%):** deeper amber, not error red. `--compliance-low` becomes **#a1855a** in dark (was #f87171) and **#a16207** in light (was #991b1b). It applies to calorie bars, heatmap cells, legend swatches and the consistency summary "Under" number (ComplianceSummary uses `wellUnder`). `--color-error` itself is unchanged.
- **E2 ("To do" tone):** the check-in "To do" is `--color-muted` until the due day, then `--color-error` once it is due or overdue (as shipped). "Requested" stays amber. Every drawn "To do" is a "Due Fri" case, so every one is drawn muted.
- **E3 (desktop):** from 1024 wide, Trends and Progress photos sit side by side as two equal columns, gap 16, top-aligned. The check-in card stays full width above them, and the solo consistency card stays full width below. Photo tiles share the column at 3:4. Below 1024 (768 included) the page stays a single column.
7. Spacing on the page: 8 / 16 / 32 only. 16 side gutters on phone. Title row to strip 16, strip to first card 32, card to card 16, card padding 16, rows inside a card 8 (trend rows keep their shipped 2px gap + 12px vertical padding).

## 2. Frame specs and size budgets

Phone frames are 390 wide unless the row says otherwise. No phone chrome (no status bar, no Dynamic Island), the same as the Today FULL frames: faithful chrome or none.

### Shared pieces

| Piece | Spec | Budget |
|---|---|---|
| Title row | h1 "Progress" `--text-xl` semibold -2%, bell 38x38 (shipped NotificationCenter glyph 20), avatar 30 (monogram `--text-xs`) | 358 x 38, top inset 16 |
| Notice (nudge / measurements / coach-ended) | Glass card + flat `--color-primary-dim` tint (warning-dim for coach-ended), icon 16, text `--text-base` `--color-text`, X 20 glyph in a 44 hit area; "Update" = muted sm button | 358 x 72 to 88 (text wraps to 2 to 3 lines at 390; 4 at 320) |
| Milestone card | Always dark, the one sanctioned gradient (green → deep green), full green border, "{n} days logged" `--text-subhead` semibold white, X | 358 x 56 |
| Identity strip | 3 equal cells, label 13 + 6 + numeral 31 + 6 + sub 13 | 358 x 69 (50 with no sub-line) |
| Island | Shipped glass island, Progress active. Client: Progress / Today / Coach (unread count) / Profile. Solo: Progress / Today / Profile | 366 x 56, 12 side inset, 32 from the frame bottom |
| Desktop top bar | Solid `--color-surface`, 1px bottom border, 56 tall, 16 padding: real logo-icon 26 + "Gardnr" `--text-subhead` bold primary; right: pill links Progress (active, primary-dim) · Today · Coach, bell, Feedback, avatar 34 | full width x 56 |

### Cards (390)

| Card | Contents (shipped) | Budget at 390 |
|---|---|---|
| Check-in (C) | Title "{Weekly} check-in" `--text-body` medium + status text + collapse chevron; status line `--text-base` muted; "Fill out" sm (primary when owed, ghost when not) / "Edit" ghost; optional COACH'S NOTE eyebrow (success) + comment `--text-base` 1.6 | 358 x 126 (x 210 with a coach's note) |
| Trends | Title "Trends" (InfoTip trigger; desktop adds "i") + W/M/Y chips 29x20 (M active); rows Calories / Cardio / Steps / Weight: mark 28, label `--text-base` medium, sub `--text-sm` muted, value `--text-md` semibold (phone; `--text-lg` desktop), chevron 14 | 358 x 300 (4 rows x 59 + 3 x 2 + header 24 + 8 + 2 x 16) |
| Trends, one row open | Row + chart 180 tall, legend top, y-axis title, "By target" switch row for Calories / Cardio / Steps | + 248 for Calories (switch 28 + legend 20 + chart 180 + 20), + 220 for Weight |
| Progress photos | Title; pose pills (Pill, 30 tall); side by side: 2 tiles 3:4 (157 x 209 at 390) with weight chip top-right + date field 44 under each; summary `--text-sm` muted + view switch (2 x 32); "Save before/after" muted sm | 358 x 449. Empty: 358 x 132. One date: 358 x 330 |
| Logging consistency (S) | Title + collapse; subtitle `--text-sm` muted; strip WEEKDAYS / WEEKENDS / BEST WEEK (stacked under 620 px with hairlines, numeral graded); 13-week heatmap (month labels, S M T W T F S, 4 px cells, legend); summary strip Days logged / Avg of target / On target / Over / Under | 358 x 690 |
| First-run | Glass + primary-dim tint, heading `--text-subhead` semibold, body `--text-base`, "Log your first meal" primary md; solo adds "Set your targets" muted | 358 x 168 (solo 208) |
| Progress view paused | Glass + warning-dim tint, amber glyph, heading `--text-body` semibold, body `--text-base`, footer `--text-sm` muted | 358 x 172 |
| Reorder grip (S) | 16 px grip glyph, top-right of each card header, muted; hit 44 | in the card header, no extra height |

### Page budgets

| Frame | Budget (390) | First screen (844, island on top) |
|---|---|---|
| Client typical | ≈ 1,290 tall | Title, strip, check-in, Trends (all 4 rows) are on the first screen; photos start at ≈ 650 |
| Solo typical | ≈ 1,870 tall | Title, strip, Trends, the top of photos |
| Max everything | ≈ 2,400 | Milestone + 2 notices push Trends to ≈ 560 |
| Loading skeleton | 844 | Title (real), strip skeleton 69, 3 card skeletons in the current shapes (check-in 126, Trends 300, photos 449) |
| 320 | Long copy wraps: notices 4 lines, check-in status 3 lines, strip labels wrap to 2 lines with the numerals on one baseline (scoped `.ds-statstrip.is-wrap`, identity strip only), consistency summary wraps 3 + 2 with numbers on one baseline, trend value never wraps | ≈ +80 over 390 |
| 768 | Desktop bar; one column 720 wide; photo compare capped 640 | — |
| 1280 | Desktop bar; one column 1180 wide (max), padding 24 | — |

### Behind the buttons (row C)

| ID | Frame(s) | Surface and budget |
|---|---|---|
| D1 | Reference only: global notification panel (not drawn in Today either; flagged) | — |
| D2 | InfoTip: Trends method text below the anchor at 320 (clamped 8 from both edges), WEEKDAYS tip above the anchor | Bubble max 280 wide, `--text-sm`, solid surface, `--shadow-dropdown`, 8 radius |
| D3 | Trend row expanded: Calories graded M + tooltip; Calories plain (By target off); Cardio W; Steps Y; Weight M (7-day avg); Weight Y (monthly, no avg); empty window; 1 weigh-in static | Card crop 358 wide, chart 180 |
| D4 | Check-in form: legacy blank (To do); custom questions (Requested; rating, yes/no, number+unit, text, select, required *); editing a submitted one with coach's note and filled photo slots; submitted success line; collapsed with status | Card crop, form fields 44, text areas 88, photo slots 3 across |
| D5 / D6 | Reuse Today: Photo options sheet 85:284, Delete confirm 85:347 (same PhotoSlots component). Desktop centred variant drawn | — |
| D7 | Viewer: single (no arrows), several (arrows), zoomed 2x, first (prev disabled), 1280 | Solid black, full screen |
| D8 | System photo picker: annotation only | — |
| D9 | Photo date calendar: phone sheet (hugs content), desktop modal 1280; month with photo days dotted, chosen day filled, today ringed, arrows disabled at the ends | Sheet ≈ 420 tall at 390 |
| D10 | Photo compare states: loading, error, empty, one date, side by side, slider, All grid, no weigh-in near a date | Card crop 358 |
| D11 | Before/after export JPEG (white, as `beforeAfterImage.js` draws it) + Save button loading + share sheet annotation | Image drawn at 540 wide |
| D12 | Notice dialog (solid, single OK) + the full string list | Dialog 326 wide at 390 |
| D13 | Reuse Today photo sheet (section 85:471) | — |
| D14 | Heatmap hover tooltip (desktop) | Tooltip 6 radius (data-mark exception) |
| D15 | Reorder: card lifted (shadow-dropdown, 2% scale), drop gap | Phone crop |
| D16 | Pull to refresh: pulling (spinner partially drawn) and refreshing | Phone crop 390 x 300 |
| D17 | Reference only: desktop account menu (global) | — |

## 3. Frame index (filled in after drawing)

See section 4 below.

## 4. Frame index (Figma file Ge7GpgAfxHFatUtykrkroN, page "Progress – templates" 105:2)

Canvas notes: 105:3, 105:4, 105:5 (Q defaults, legend, rules).

### Row A · Page (section 105:6), 4 frames
| Node | Frame | Note |
|---|---|---|
| 105:7 | Client typical · 390 · dark | Reference state: title row with bell + avatar, notices under it, strip, check-in, Trends, photos (no consistency card: solo only), island with the Coach badge |
| 105:195 | Client typical · 390 · light | Same, light glass tokens |
| 105:382 | Solo typical · 390 · dark | No coach: Coach tab gone, tabs FILL, no check-in card |
| 105:770 | Solo typical · 390 · light | Same, light |

### Row B · States (section 106:2), 26 frames (dark / light)
| Dark | Light | State | Note |
|---|---|---|---|
| 106:3 | 106:726 | First run | No data, the cards' own empty lines |
| 106:84 | 106:806 | First week | Partial windows, the strip counts low |
| 106:217 | 106:938 | Locked | Trends hidden; check-in and photos stay. Paused card in the notice slot above the strip |
| 106:356 | 106:1076 | Coach-unlocked | Unlock reflected, no extra chrome |
| 106:546 | 106:1265 | Calories hidden | Coach hid calories: row and chart removed |
| 107:2 | 107:988 | Solo first run | Solo empty |
| 107:82 | 107:1067 | Solo offboarded | Former client, history kept |
| 107:479 | 107:1463 | Max everything | Longest strings, 9+ badges, all cards full |
| 107:748 | 107:1731 | No targets | Ungraded rows, no target lines |
| 108:2 | 108:774 | Loading | Skeleton redrawn (Q4) |
| 108:91 | 108:862 | Range W · calories | Week range |
| 108:317 | 108:1087 | Range Y · weight | Year range, grey weight change |
| 108:541 | 108:1310 | lbs weight | Imperial units |

### Row C · Behind the buttons (section 110:138), 50 nodes (43 frames + 7 reference cards)
| Node | Item | Note |
|---|---|---|
| 110:250 / 110:369 | D3 Calories M graded + tooltip, dark / light | Chart detail with a tooltip |
| 110:480 | D3 Calories plain | No grading |
| 110:575 | D3 Cardio W | Week |
| 110:675 | D3 Steps Y | Year |
| 110:763 | D3 empty window | No data in the range |
| 110:786 / 110:808 | D2 Trends InfoTip, dark / light | Phone: the label is the trigger |
| 110:823 | D2 WEEKDAYS InfoTip | |
| 110:959 | D14 heatmap tooltip | Desktop only (Q7) |
| 110:996 / 110:1032 | D15 reorder, dark / light | |
| 110:1052 / 110:1073 | D16 pull to refresh: pulling / refreshing | |
| 112:69 / 112:149 | D4 legacy check-in form, dark / light | Sliders, obstacles, notes, photos |
| 112:255 | D4 custom questions (required) | Red asterisk, ratings, yes/no, number, text, select |
| 112:341 | D4 editing + coach note | |
| 112:370 | D4 success | Success line in green text |
| 112:385 | D4 collapsed | |
| 112:401 / 112:416 / 112:431 | D10 compare: loading / error / empty | |
| 112:454 | D10 one date only | |
| 112:520 / 112:718 | D10 slider, dark / light | |
| 112:585 | D10 no weigh-in on a date | Date only, no weight |
| 112:652 | D10 save button loading | |
| 113:3 | REF D1 notification panel | Global; not in the Today template either (flagged) |
| 113:7 | REF D5 phone action sheet | = Today 85:284 |
| 113:11 | REF D6 delete confirm | = Today 85:347 |
| 113:15 | REF D8 system photo picker | OS surface |
| 113:19 | REF D13 Today photo sheet | = Today section 85:471 |
| 113:23 | REF D17 desktop account menu | Global |
| 113:28 | D5 action sheet desktop 1280 | Centred solid tile, Delete in error red |
| 113:55 / 113:74 | D12 notice dialog 390, dark / light | Single OK, solid |
| 113:92 | D12 string list | All 10 shipped strings |
| 113:106 | D7 viewer single | No arrows |
| 113:120 | D7 viewer several (middle) | |
| 113:140 | D7 viewer first | Previous disabled at 35% |
| 113:160 | D7 viewer zoomed 2x | |
| 113:180 | D7 viewer desktop 1280 | |
| 113:201 / 113:323 | D9 calendar After · December, dark / light | Chosen day filled, today ringed, photo days dotted, Next disabled |
| 113:444 | D9 calendar Before · September | Previous disabled (first month) |
| 113:566 | D9 calendar desktop 1280 | Centred, max 360 |
| 113:686 | D11 exported JPEG | White, theme-independent, "Gardnr" text footer as shipped |
| 113:700 | REF D11 share sheet / download | OS surface |

### Row D · Widths (section 109:2), 12 frames
| Dark | Light | Frame |
|---|---|---|
| 109:3 | 109:1714 | Client 320 (strip labels wrap to 2 lines) |
| 109:191 | 109:1901 | Client 768 |
| 109:378 | 109:2087 | Client 1280 (desktop top bar unchanged; E3 B two columns, height 1042) |
| 109:565 | 109:2273 | Solo 320 (consistency summary wraps 3 + 2, one baseline) |
| 109:950 | 109:2657 | Solo 768 |
| 109:1332 | 109:3038 | Solo 1280 (E3 B two columns, consistency full width below, height 1469) |

The 390 width is row A.

### Added in the fix round (2026-12-12)
| Node | Frame | Note |
|---|---|---|
| 119:3 | D4 custom questions (required) · light | PM 11; section C |
| 119:109 | D14 heatmap tooltip · light | PM 11; section C |

### Section E · Founder picks (119:244), 17 frames, DECIDED 2026-12-12: E1 B, E2 B, E3 B (labels read "Chosen" / "Not chosen")
| Node | Option | Note |
|---|---|---|
| 119:247 / 119:366 | E1 A / B · calories chart · dark | A: <60% in #f87171 · B: deeper amber #a1855a |
| 119:485 / 119:604 | E1 A / B · calories chart · light | A: #991b1b · B: #a16207 |
| 119:723 / 119:933 | E1 A / B · heatmap · dark | Same colours as the charts |
| 119:1143 / 119:1353 | E1 A / B · heatmap · light | |
| 119:1564 / 119:1586 | E2 A / B · "To do" before due · dark | A red · B `--color-muted` |
| 119:1608 / 119:1630 | E2 A / B · light | |
| 119:1653 | E3 A · desktop single column | As 109:378 |
| 119:1844 | E3 B · Trends + photos side by side from 1024, check-in full width | |
| 119:2036 | E3 C · single column, Trends rows capped at 720 | Fallback |

Frames edited in place in the fix round (ids unchanged): every Trends frame (weight mark), every light frame with grading (435 rects), 106:217 / 106:938 (paused card moved), 109:565 / 109:2273 (summary 3 + 2, frame +41), all summary strips (one baseline), 107:479 / 107:1463 (notice group, milestone border, 9+ on bell and Coach, pose labels, frame +19), 106:84 / 106:806 / 112:454 (single photo 157 x 209, chip 73.0 kg), 110:996 / 110:1032 (lift opacity 1), every grip (muted), annotations under 106:3, 107:82, 107:988, 112:341, 112:385, 113:140.

## 5. Premium layout spec (Penpot redraw, 2026-12-12)

Founder direction, 2026-12-12: no page title, and the page should read professional and premium. Still look only: every shipped section, control and conditional row stays. Sources: `docs/design-system.md` (A2 densities, A3 spacing, A5 type and weight ramp, B4 glass), impeccable's Operate-mode floor (precision and restraint over expression; no eyebrow above a heading; glass as a material, not decoration), and the round-2 founder feedback. `frontend-design` and `hallmark` are landing-page skills, and gardnr-design wins in-app, so they were read for principle only.

**1. Top of the page.**
- No "Progress" h1 on any frame. The island tab label still says Progress, unchanged.
- Phone: one 40-tall chrome row with the bell and avatar right-aligned, top inset 12.
- Desktop: the solid top bar, unchanged.
- The streak card leads the page. Notices (milestone, nudge, measurements, coach-ended) and the paused card sit between the chrome row and the streak card as one group, 8 apart.

**2. Rhythm (A3: ≤12 within a group, ≥24 between groups).**
- Lead cluster (chrome row, notices, streak card): 12 apart.
- Every panel after it: 24 apart. This was 16; the extra air is what separates the page into readable groups.
- Inside a card: header to body 12, items 8, card padding 16 (phone) and 20 (desktop).
- Trend rows: 2 apart, 12 vertical padding (shipped).

**3. Type (ramp steps only; no 12px and no 17px).**
- Streak numerals: `--text-display` 32, semibold, tabular.
- Card headings: `--text-body` 16, medium (A5 panel heading). This was 15 semibold.
- Trend values: `--text-body` 16, semibold, tabular. Desktop: `--text-lg` 20.
- Row labels: `--text-base` 14, medium. Subs and meta: `--text-sm` 13, regular, muted.
- Eyebrows and labels: `--text-xs` 11.
- Notice body: 14, regular, line height 1.5. Milestone and first-run headings: `--text-subhead` 18, semibold.
- Weights are 400 / 500 / 600 only; no 700 in UI text.

**4. Numeral and unit share one baseline.**
- "12 days", "72.4 kg" and "1,840" are one text run with mixed sizes, aligned on the text baseline, never box-bottom.
- In Penpot each pair is one text layer.
- Engineer: one inline run (`display: inline`, or `align-items: baseline`), never `flex-end`.

**5. Streak card.**
- One green see-through glass card: glass card base plus a primary tint (dark 14%, light 16%).
- Three equal columns, padding 16/12.
- Label row: icon 13 in `--color-primary`, then the label in sentence case, `--text-xs` 11 medium, `--color-text-dim`. At 390 it fits on one line; at 320 it may wrap to 2 lines.
- Numeral 32 semibold, unit 13 muted, on one baseline.
- Sub-line ("You're on a roll"): 11 dim.

**6. Tinted cards.** Every tinted surface uses the same see-through family: the glass base plus a flat 14–16% tint in its own tone. That covers the streak card, milestone, nudge, measurements, coach-ended, first-run and paused cards. No gradient, no opaque fill, no edge bar. The milestone loses its always-dark gradient (founder round 2, item 1).

**7. Segmented controls.**
- W/M/Y, the pose pills and the view switch are frosted pills.
- Unselected: dark white 5%, light white 40%.
- Selected: dark white 16%, light white 92% plus a hairline shadow, with text in `--color-text` semibold.
- No stroke (founder round 2, item 3).

**8. What changed vs the Figma version, and why.**
- The title is gone and the lead cluster is the chrome row, notices, then streak card, which is now one tinted card instead of a strip on the backdrop.
- Panel gap is 24, not 16 (A3).
- Heading weights dropped to 500 (A5: weight is the weakest axis; the page read heavy).
- Off-ramp sizes (12 and 17) are gone.
- Numeral and unit are one baseline run.
- Pills are frosted. All tints are one family. "Save comparison" replaces "Save before/after".

**9. Penpot limits.**
- The Penpot plugin API has no background blur. Glass frost is drawn as a translucent fill over the ambient layer. Cards in code have no backdrop-filter either, so this matches the build.
- The island is drawn at dark 55% / light 60% as a stand-in for its 20px backdrop blur.
- Inter is used throughout.
- Tabular figures can't be toggled in the API; they are noted in the spec.

**10. Taken from the research brief (`research/premium-layout.md`).** Founder decisions win where the brief conflicts with them: frosted content cards, tinted see-through cards, and an icon in front of every streak label all stay. No date caption goes under the removed title, because the shipped page has none there.
- **Streak tiers.** Three equal columns, all numerals 32. Current streak is semibold `--color-text`. Longest streak and Days logged are medium `--color-text-dim`. That gives one lead figure without breaking "three equal columns". Display numerals carry -0.02em tracking. A broken streak is never red.
- **Segmented controls.** W/M/Y is one frosted track with three equal-width segments (HIG segmented control). The pose pills keep their own content-width pills, because they are a filter row with variable labels.
- **Chrome row.** The bell and avatar each sit in a 34px frosted circle, as one small control cluster in the top-right, outside the card flow.
- **Card weights.** Two only. Hero is the tinted streak card. Standard is the frosted card: check-in, Trends, photos and consistency. Notices are tinted in their own tone, and that tone carries meaning.
- **Glass and text.** Regular-weight frost (dark 45%, light 55%) behind all text. Labels on tints use `--color-text-dim`, not muted. The solid fallback is unchanged (B4).

## 6. Penpot frame index (file "Gardnr – templates", page "Progress – templates")

The Figma Starter limit stopped work there, so the template is being redrawn in Penpot. It follows section 5 and round-2 founder feedback items 1–4: tinted see-through cards, "Save comparison", frosted pills, and the streak card leading the page with no title. The redraw is still in progress.

| Row (board) | Frame | Penpot id | Note |
|---|---|---|---|
| A · Page | client typical · 390 · dark | 0cd5c865-d62c-806e-8009-163eaeb138a7 | Reference. Exported and self-checked |
| A · Page | client typical · 390 · light | 0cd5c865-d62c-806e-8009-163eb420aa6b | Exported and self-checked |
| A · Page | solo typical · 390 · dark | (see the board; built after the A check) | Consistency card with E1 B colours |
| A · Page | solo typical · 390 · light | 0cd5c865-d62c-806e-8009-163ef20bfb9d | Exported and self-checked |
| B · States | client first run · 390 · dark | 0cd5c865-d62c-806e-8009-1641558e02c1 | |
| B · States | client first run · 390 · light | 0cd5c865-d62c-806e-8009-1641575d2803 | Exported and self-checked |

B states also complete (checked 2026-12-13: island present, flex auto height) and on the board at x = 40 + 470·j (dark y 140, light y 2640): client first week, client locked, client coach-unlocked (48h), client calories hidden, solo first run, solo offboarded, client max everything, client no targets, loading skeleton, range W · calories open (all dark + light). Built 2026-12-13: loading skeleton dark c7e3a2e8-61e5-8043-8009-174910ab66aa / light …1749133420fa; range W dark …174915ad08e8 / light …17491d862109.

Still to draw: B range Y · weight open and B lbs · weight open (a build call was running when the tab suspended again on 2026-12-13, so either may be partial: check that its last child is the island slot before reusing it), then C, D, E, the QA pass and the per-row exports.

Builder source for restore after a tab reload: `docs/features/progress-template/penpot/lib-core.js` (paste the whole file into one execute_code call; it defines storage.L, storage.S, storage.Blist, storage.Bitems; `storage.L.runRow('B', storage.Bitems, 4)` skips frames that already exist).

### 6a. Title block returns (founder change 2026-12-13; supersedes "remove the Progress title" in section 5)
- Every page frame opens with a title block, top-left, modelled on the iOS Fitness "Summary" header:
  - "Progress" at 32/600, tracking -0.6, line-height 1.15, text colour.
  - Date line 2 below it, 15/400 muted, for example "Sunday, Dec 13".
- Phone: on the right of the same row, a frosted 36 bell (badge at 22,-3), then a large round 44 avatar (surface-2 fill, thin white edge, initials 15/600). Bell and avatar are 12 apart and vertically centred on the block.
- Desktop: the title and date sit top-left of the content column. There is no bell or avatar in the block, and the top bar is unchanged.
- The block is the first child of the lead cluster, 16 above the next item (cluster gap 12 plus bottomMargin 4). It replaces the 40-tall chrome row.
- Engineer note: build the date with the device locale's long weekday, short month and day, e.g. `toLocaleDateString(undefined, {weekday:'long', month:'short', day:'numeric'})`. Use an h1 for "Progress". Island tab label unchanged.
- Builder: `L.titleRow` and `L.page` in `penpot/lib-core.js` are updated.
- Ambient wash: Penpot's layer blur did not export, so the discs came out hard-edged. They are now radial-gradient ellipses: the colour at full blob opacity in the centre, 45% at 0.4, transparent at the edge. Each is 1.5x the old disc size on phone and 2.4x on desktop, with no blur. Engineer: the shipped CSS blur is unaffected; this is a Penpot-only stand-in.
- Row A was re-rendered with the title block and the new wash on 2026-12-13:
  - client dark d38d0269-0f65-80eb-8009-175671906690
  - client light …17568cf21309
  - solo dark …1756b480839d
  - solo light …1756d2198458
  - Both client frames were exported and self-checked.
- Row B still has the old chrome row and hard discs, so it needs a full rebuild.
