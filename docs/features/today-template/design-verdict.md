# Today tab template: design verdict on Direction 7 (B + 5)

Designer, 2026-12-10. Reviewed: Figma Ge7GpgAfxHFatUtykrkroN, page "Today – templates", direction 7 (empty full scroll, logged full scroll, logged first viewport 390x844), against parents B and 5.
Read against: `docs/design-system.md` (in full), the log-scope rule (Today = today vs today's goals; Progress = trends; no number on both), `src/components/TodayPanel.jsx`, `src/utils/todayCells.js`, `src/utils/activityVisibility.js`, `src/pages/Log.jsx`, `src/pages/Dashboard.jsx` + `src/components/TrendsPanel.jsx` + `src/utils/chartRange.js`.

## 1. Verdict: APPROVE WITH CHANGES

The skeleton is right and better than what ships today: header, week strip, one Nutrition card, the meals listed always (no disclosure needed to see what you ate), activity tiles, and a pinned "Log food" in thumb reach. That order serves compliance: the client sees what is left today and logs in one tap, and the coach gets more complete days.

It cannot go to build as drawn. Two parts break founder rules (the week bars, weight "since Fri"). One quietly changes the data model (weekly cardio). One drops the action the coach depends on most ("Mark day complete"). And the drawing covers 2 of roughly 40 cells in the matrix.

## 2. Ruling on the Today vs Progress overlap: DROP the 7-day bars from Today

Both mini charts go: the calories one in the Nutrition card and the steps one in the Steps tile. They are not moved, because Progress already has them.

- **It is a straight duplicate.** Progress's Trends card (`Dashboard.jsx:1000-1030`, `TrendsPanel.jsx`) draws calories, cardio and steps as bar charts over a range control. Its `W` range is "Last 7 days" (`chartRange.js:22`). The Today bars are the same series over the same window. That is the case the scope rule names ("a number shown on one should not be repeated on the other"), and it is C6 ("count how many times a metric appears before adding a surface that shows it again").
- **It is direction over time, and that belongs on Progress by definition.** A row of seven bars against a dashed target answers "how has my week gone", which is Progress's question. Today answers "what is left today".
- **It costs the screen its job.** The calories chart is about 125px of the Nutrition card (measured off the 390x844 frame: the card runs from about y190 to y445 and the chart is its lower ~45%). Removing it moves the meals list and "Mark day complete" up by that much. In the logged first viewport, Dinner "+ Add" is currently cut off behind the pinned bar. Without the chart the whole meals list fits above the fold.
- **The steps chart is also why Steps got a full-width tile.** Take the chart away and Steps is the same kind of reading as Cardio and Weight. F2 then puts the three in one row (see change 9).
- **Optional, for Progress and not Today:** if the founder likes the look of the 7-bar view, the conversation belongs on Progress. One option is defaulting Trends to `W` instead of `M` (`DEFAULT_RANGE`). That is the PM's call, not part of this template.

Also on the wrong side of the line: Weight "↓ 0.3 since Fri" (change 5). It is a delta against an earlier weigh-in. The founder removed exactly this kind of thing from the Log in commit 6775edf. Grey does not rescue it: the arrow is grey, but it is still on the wrong tab.

## 3. Required changes

Numbered so the Figma pass can tick them off.

1. **Nutrition card: delete the "LAST 7 DAYS · CALORIES" chart, its eyebrow, its dashed-target legend and its divider.** The card becomes ring + three macro rows only. Size budget: card height ≤ 176px at 390 wide (padding `--space-16` all round, ring 120px).
2. **Steps tile: delete the 7-day mini bars.** It is now a reading like the other two: label, value, "of 10,000", and a `TargetBar` under it.
3. **Macro bars must be `TargetBar`, not fill-to-end tracks.** The target is a notch at 80% of the track, and the same hue at lower opacity runs past it (C6). As drawn, a client at 160/160 g protein and one at 220/160 g render the same full stripe. Bar height and radius follow the shipped TargetBar (pill radius `999px`).
4. **The calorie ring needs a defined over-target shape. Same semantics as TargetBar, never red.** Target = a notch at 80% of the circle. Fill runs past it in `--color-calories` at reduced opacity, up to the full circle (125% of target), then stops. The numeral stays `--color-text`. "of 2,100 kcal" stays muted. No "over" word and no tone (B3: over means opposite things for a cut and a bulk). If the ring cannot carry this cleanly, fall back to a fourth TargetBar row for calories. Draw both and pick on the drawing.
5. **Weight tile: delete "↓ 0.3 since Fri".** The sub follows the shipped `todayCells` logic:
   - goal set: "0.7 kg to goal", or "At goal" in `--color-success`
   - no goal, logged today: nothing beyond the reading and its unit
   - coached, not logged today: "Last Dec 6" (today view only)
   - solo, not logged: "Not logged"

   No arrow and no delta on Today. Direction lives on Progress, in grey per the founder rule.
6. **Cardio tile: daily target, not "38 of 120 this week".** `targets.cardio_minutes` is a per-day target (graded per day in `targetHistory.js`, with per-weekday `day_plans`). "This week" invents a weekly sum the data model does not hold, and it reports a running total, which is Progress territory. Show "38 min · of 40 min" from today's day target, with a TargetBar. If the founder wants a weekly cardio target, that is a scope question for the PM and a data question for the architect, not something to settle in a template (see Open questions).
7. **Drop the small cardio ring.** One ring per screen, as the hero calories mark. Cardio, Steps and Weight are tiles with a TargetBar, matching the shipped `TodayPanel` Tile. Two ring vocabularies plus bars is three ways of saying "progress to target".
8. **Remove the coloured ticks before "Steps", "Cardio" and "Weight".** A short metric-coloured vertical bar next to a label is the legend-dot pattern (C1: "same for legend dots beside a number"), and it sits a step away from rejected pattern 1, the coloured left edge. Labels are neutral (`--text-xs` upper, muted, `--weight-medium`, as in TodayPanel's Cell). The metric hue lives only on the bar and ring fills.
9. **Activity layout follows progressive disclosure, as one row (F2).** Tiles render only where `activityVisibility()` says so:
   - 3 visible: three tiles in one row (the shipped `tp-tiles`, `--tp-n: 3`)
   - 2 visible: two halves
   - 1 visible: one full-width tile
   - 0 visible: no Activity heading at all

   Hidden metrics stay reachable through the shipped link row ("Log a workout · Log steps · Log weight", `REEL_TODAY` keys), muted type-only controls under the tiles. No tile ever reads "No target" every day for a coached client whose coach has not turned it on. Draw n = 0, 1, 2, 3.
10. **Every activity tile is the control, with a chevron. Delete the green "+ Add steps / + Log workout / + Log weight" links in the empty state.** As drawn, only Steps has a chevron (D3: a navigable row gets a direction cue, consistently). The empty state puts three green links on screen next to the filled green "Log food": that is rank inflation, four greens competing. Empty tile = label, "—" or "0 min", the target line, and the chevron. Tapping it opens the editor, as today.
11. **Restore "Mark day complete" as the footer of the meals panel.** It is the coach's strongest compliance signal (`day_complete`, Log.jsx:2830-2852). Keep the shipped behaviour:
    - `muted` at rest, `primary` once complete ("Day marked complete. Tap to undo")
    - full width on phone
    - the first-week hint under it until first use

    Missing it is a regression, not a simplification.
12. **"Saved meals" must be `muted`, not an outline button.** `outline` was deleted from the system (D3). Pinned bar, one row: Saved meals (`muted`, `md` 39px) + Log food (`primary`, `md`), `--space-12` gap, `--space-12` vertical padding, on `--color-bg` with a top `--color-border` hairline. Budget ≤ 64px. The scroll content gets a bottom inset of bar + tab bar + safe area, so the last row (and Mark day complete) can always scroll clear of it. The bar hides while the keyboard is open. It is pinned on phone widths only (see change 16).
13. **Per-meal "+ Add" is not green at rest.** It repeats down the list (up to four unlogged slots), so it is a type-only control: `--color-faint` → `--color-text-dim` → `--color-text` (D2/D3). Hit area is 44px tall. The one green on the page is Log food.
14. **"Not logged yet" uses `--color-muted`, not faint.** It is information (F3), so it needs 4.5:1 in both themes, and faint will not clear that in light.
15. **Restore the check-in-due pointer** (`today-due`, Log.jsx:2086-2092). It is the one other thing owed today, so its slot is between the week strip and Nutrition, today only, gone once submitted. Its absence from the template means the template was drawn without it, not that it was dropped.
16. **Week strip rules:**
    - future days are not pressable: `aria-disabled`, no hover, muted numerals (Log already caps at `max={today}`)
    - days before the account existed are the same
    - earlier weeks are reached by swiping the strip, plus prev/next week IconButtons at ≥768
    - the selected day keeps the 8px radius (a destination, D6), not a capsule
    - the title reads the day ("Mon, Dec 8") when not on today, as Log.jsx:1625 does
17. **Calories hidden (`hideCalories`): the ring goes.** The card is three TargetBar macro rows. Draw it: it is a real coach setting, and the template has no answer for it.
18. **No targets set (coached client whose coach has not set any, or solo with none):** the ring shows the eaten total with "No target" (F3) and no notch. The macros read "118 g · No target" with no bar. Grey, not amber (B1: a setup gap is not a slip).
19. **Bind the frame to system tokens before handoff.** Confirm in Figma that every fill, text style and radius is a design-system variable, not a local hex:
    - title `--text-xl` semibold
    - section headings `--text-body` medium
    - data numerals `--text-title` semibold `.tnum` (the ring numeral may be `--text-display`)
    - eyebrows `--text-xs` upper 0.08em
    - radius `--radius` 8px on cards and controls, `999px` on bars only

    The 1,480 and 7,240 in the frames look like 700 weight; A5 reserves 700 for display numerals only.

### Size budget (390x844, dark, logged, after changes)

| Block | Budget |
|---|---|
| Title + date | 64px |
| Week strip | 64px |
| Check-in pointer (when owed) | 32px |
| Nutrition heading + card | 28 + 176px |
| Meals panel (4 rows at 52px + Mark day complete footer) | ~270px |
| Activity heading + one row of tiles | 28 + 112px |
| Pinned bar | 64px |
| Tab bar | existing |

Target: Nutrition and the full meals list are above the fold at 390x844. Activity starts within one short scroll. Measurements and photos keep their sections below Activity, and the template must show where they go.

## 4. Optional nice-to-haves

- A "Copy yesterday's [meal]" shortcut on an unlogged meal row, inside its "+ Add" action sheet. Repeat eating is the main reason clients stop logging. Saved meals covers some of it, and this covers the rest with no new screen. PM to scope.
- The ring count-up uses the shipped `useCountUp`, so ring and numeral move together. It snaps under `prefers-reduced-motion` and on day change.
- Haptic tick on Mark day complete in the Capacitor build.
- Desktop (≥1280): Nutrition and meals in the left column, Activity tiles stacked in a fixed-width right column. Fixed width only, never a resizable side panel.

## 5. Missing states that must be drawn before build

The drawn set is dark · 390 · {empty, logged}. Everything below is undrawn. Each needs dark and light.

**State**
- loading skeleton: tiles must not appear and then vanish (the `tilesSettled` rule)
- first-ever day (no history, strip days before signup disabled, first-week Mark-day-complete hint)
- partial (drawn) and complete (all meals plus day marked complete)
- over-target day (calories and two macros past target, per changes 3 and 4)
- error: a load failed. Use a Notice, and keep the strip and pinned bar usable.
- offline PWA
- past day selected
- check-in owed
- returning user mid-day

**Activity visibility**
- n = 0, 1, 2 and 3 tiles
- calories hidden
- no targets at all
- solo client (all three tiles, no Coach tab, no check-in pointer, no first-week hint)

**Width**
- 320: three tiles in one row must hold "10,000". If they cannot, they fall to 2 + 1 and the third becomes full width, never a hole.
- 375 and 390
- 768 (PWA on iPad): content capped, pinned bar still OK
- 1280 and 1512 web: not pinned, the Log food + Saved meals pair sits in the Nutrition section header

**Data**
- none, one (a single meal, a single macro)
- many: 6+ items in a meal, so the food list truncates with an ellipsis on one line; 5 meal slots
- 4-digit and 5-digit values: 3,850 kcal; 12,450 steps; 104.6 kg
- lb units

**Theme check:** in light, metric fills on `#fbfcfb` (calories 1.62:1) carry no meaning alone. The numeral and its "of" line carry the number, so the ring and bars are decorative under WCAG 1.4.11. The ring track and the TargetBar notch still need ≥3:1 against the card, so measure them.

## Accessibility (for the ux.md that follows)

- **Focus order:** title → week strip (one tab stop, arrow keys move between days, `aria-current="date"` on today, `aria-pressed` on the selected day) → check-in pointer → Nutrition (static, not a button now that meals always show) → each meal row and its Add → Mark day complete → activity tiles → link row → Saved meals → Log food → tab bar.
- **Ring:** `role="img"`, `aria-label="Calories 1,480 of 2,100"`. The macro rows have text equivalents. Tiles carry the shipped aria-labels and `srSub`.
- **Touch targets:** all ≥44px.
- **Motion:** count-up and ring sweep only; both off under reduced motion.

## Copy keys (marketing fills, I own placement and length)

| Key | Limit |
|---|---|
| `today.nutrition.heading` | ≤ 12 chars |
| `today.meals.empty.title` | ≤ 20 |
| `today.meals.empty.body` | ≤ 60, one line at 375 |
| `today.meal.notLogged` | ≤ 16 |
| `today.meal.add` | ≤ 6 |
| `today.cta.logFood` | ≤ 12 |
| `today.cta.savedMeals` | ≤ 12 |
| `today.dayComplete.*` | existing keys, unchanged |
| `today.links.*` | existing `REEL_TODAY` keys, unchanged |

No em dash in any string (rule 0). "—" is allowed only as an empty value.

## Open questions

- **PM (scope) + architect (data), 2026-12-10:** a weekly cardio target ("of 120 this week") is not in the data model. My proposal: ship the daily target (change 6) and log the weekly idea to the backlog for a coach-practice check (`gardnr-coach`). Reason: it adds a target type and a weekly aggregate to Today, which by its own rule compares only with today's goals.
- **PM, 2026-12-10:** should Progress default to the `W` range, if the founder liked the 7-bar look? That is a Progress decision and out of scope here.

## Final check (round 2)

Designer, 2026-12-10. Checked the redraw (section "Today template · ring · state matrix") against the 19 changes, the size budget and the missing-states list above.

**Frames seen (14):** A Empty 28:7, A Over target + grid (export), A Day complete + measurements due 28:555, B Logged (export), B Loading 28:1082, B First-ever day 28:1142, B Past day 28:1506, B Load error 28:1885, C 0 tiles 28:1952, C Calories hidden 28:2484, C No targets 28:2669, C Solo client 28:2846, D 320 (export), D 1280 (export). Plus one `get_variable_defs` call on B Logged 28:888.
**Not seen (call budget):** A Logged 28:148, B Empty 28:747, B Day complete 28:1315, B Offline 28:1687, C 1 tile 28:2118, C 2 tiles 28:2296, D 375 28:3227, D 768 28:3421. Their findings below are inferred from the sibling frames, not checked.

### Verdict: CHANGES REQUIRED (two fixes, both small)

The redraw meets the brief almost everywhere. The calorie ring works: it carries the over-target shape cleanly (A Over target: notch, lighter tint past it, neutral numeral, no "over" word), so the bar fallback is not needed. The restored sections sit in the shipped order and the size budget holds. Two things stop it being called done: the calories-hidden frame still shows kcal, and nothing in the frame is bound to a variable.

### The 19 changes

1. Met. The card is ring + three macro rows, about 138px tall at 390 (budget 176).
2. Met. The Steps tile is now a reading with a TargetBar.
3. Met. Notch at about 80%, same hue lighter past it; 175/160 g protein reads differently from 152/160 g.
4. Met. The ring has a notch, a lighter tint past target, numeral in `--color-text` and muted "of 2,100 kcal". No tone and no word.
5. Met. "0.7 kg to goal", "Last Dec 6" (coached, not logged), "Not logged" (first day). No arrow and no delta.
6. Met. "of 40 min" from the day target.
7. Met. One ring per screen.
8. Met. The labels are neutral; metric hue appears only on fills.
9. Met where seen. n=3 is one row, n=0 drops the heading and shows the link row, and 320 falls to 2 + 1 with Weight full width. n=1 and n=2 not seen.
10. Met. Every tile has a chevron and there are no green links in the empty state. Empty tiles read "—", "0 min" or "Last Dec 6".
11. Met. Muted at rest; primary with check "Day marked complete. Tap to undo"; full width; hint under it, gone once used. Nit: the hint should use the coach's first name when known (`firstWeekCopy.client.today.dayCompleteHint(coachFirst)`, Log.jsx ~2850).
12. Met. Saved meals `muted` + Log food `primary`, bar 64px (y708 to 772 in the 844 frames). It moves into the header at 1280.
13. Met. Grey "+ Add".
14. Met. "Not logged yet" reads as muted, not faint.
15. Met. The pointer sits between the strip and Nutrition, and is absent on past day, first-ever day and solo.
16. Met. Future days muted, pre-signup Mon muted on the first-ever day, prev/next at 1280, 8px selected radius, title "Mon, Dec 8" on a past day. Nit: the subtitle "Monday" under "Mon, Dec 8" repeats the title. Drop it or leave the line empty.
17. **Partial.** The ring is gone and the three macro rows are right, but every meal row still shows "420 kcal" and the workout detail still shows "310 kcal". Shipped `hideCalories` hides kcal everywhere on the page (Log.jsx:1892, 1951-1952, 1995, 2278, 2483, 2616, 2721, 2766).
18. Met. "No target" in the ring, no notch, "118 g · No target" with no bar, grey. Tiles reading "No target" are legitimate here because each has a reading today (`activityVisibility` `onDay`).
19. **Missed.** `get_variable_defs` on B Logged returns `{}`, so no fill, text style or radius is bound to a variable. Visually the weights now look right (the ring numeral is no longer 700).

### Restored sections

- **Placement: right.** Workouts, then Measurements, then the Progress photos row, all below Activity, matching Log.jsx order. The photos row has no heading of its own (Log.jsx:2976-2989 renders it as its own row after Measurements), so the frames match. At 1280 the three sit in the fixed right column under Activity, which follows the desktop note in section 4.
- **Workouts: right.** Each session shows minutes, a detail line and a more menu, including a non-cardio session ("Not cardio · Logged by you") and the Apple Watch import. Then the muted sm "+ Log workout". The empty state reads "No workouts yet." The detail line wraps to two lines at 320 and 375, which is fine.
- **Measurements: right.**
  - Most days: the heading and a muted "Log".
  - Due: the reminder in a primary-dim fill with a clock icon, under the heading.
  - Measuring day: a 2×3 grid with the "…" more menu, the mobile control in Log.jsx:2888.
- **Progress photos: right.** "Last set Dec 1" when there is a set, "Front, side and back" before the first, with a chevron.
- **Size budget, logged, 390x844: holds.** Measured on B Logged (export at 0.869 scale) and A Over target (0.831):
  - Nutrition card ≈138px.
  - Meals panel ≈304px, about 34px over the ~270 budget because of the hint line. That is acceptable, since the hint goes after first use.
  - The hint's bottom sits at ≈677px, under the pinned bar's top edge at 708. **Nutrition and the full meals list, Mark day complete included, are above the fold.**
  - The Activity heading lands at ≈712, so it starts within one short scroll, as budgeted.
- **Pinned bar vs last row: clear.** In every full-scroll frame the Progress photos row ends about 50px above the bar's hairline (B Logged: 1191 vs 1245), so the bottom inset is drawn. The engineer must still set the inset from bar + tab bar + safe area, not a fixed number.

### AI feedback ruling

**Leave it out of the client template: yes.** Log.jsx:2857 gates it on `profile?.role !== 'client'`, so a client never sees it. It does not belong on the client Today.

**Do not ask the PM to remove it from the app on the "dead plan" ground: that premise is wrong.** `SOLO_BILLING_ENABLED = false` (App.jsx:57), and `hasSoloPremium` is therefore always true (App.jsx:537-541). Solo users today get a working, free "Get AI feedback" button. They never see the SoloUpgrade prompt.

- **What is actually dead:** only the `SoloUpgrade` branch at Log.jsx:2863-2865, and only while the flag stays off.
- **What follows for the template:** the "Solo client" frame (28:2846) is the one place this matters. It omits a button that ships to solo users.
- **What the PM should decide:** whether solo AI feedback stays a product feature at all. It is free prose interpretation on the solo user's own day, which the coach-card rule does not cover. If it stays, the solo frame needs an `ai`-variant sm button under the meals panel, after Mark day complete, as shipped. If it goes, the PM removes the button, the feedback card and the server path together (the server twin is `SOLO_BILLING_ENABLED` in nutrition-coach). Either way, the dead `SoloUpgrade` branch can go.

### Blockers (fix before "done")

1. **Calories hidden (28:2484):** remove kcal from every meal row and from the workout detail line.
   - Meal row: the right-hand value becomes the meal's protein ("32 g") or nothing. Do not leave a blank column. If there is no value, the chevron moves up to the label line.
   - Workout detail: drops the "310 kcal ·" segment.

   Why it blocks: this is a coach safety setting, and a template that leaks calories will be built that way.
2. **Bind the frame to variables (change 19).** Bind colour, text style and radius on the reference frames at minimum, B Logged and A Over target. Then the engineer reads tokens, not hexes. If the founder declines the Figma pass, the alternative is to put the token mapping from change 19 into `ux.md` as the binding source, with the rule "never copy a hex from the Figma frame". Note that as a founder decision in `team-log.md`.

### Nits (do not block)

- **0 tiles:** the link row's "Log a workout" now duplicates the Workouts section's "+ Log workout" one block below. Drop it from the link row whenever the Workouts section renders.
- **Past day:** drop the subtitle "Monday" under "Mon, Dec 8".
- **First-week hint:** use the coach's first name, as shipped.
- **Empty row (A Empty):** the Weight tile is shorter than Steps and Cardio. Tiles in a row stretch to equal height.
- **1280:** the right column's "Activity" heading lines up with the week strip, not with "Nutrition". Align the right column's top to the Nutrition heading.
- **Light-theme contrast (theme check above):** the ring track and the TargetBar track use `--color-border` #e4e6e4 on `--color-surface` #fbfcfb, about 1.2:1, so the empty ring almost disappears in light. This is inherited from the shipped TargetBar, not new here. The numerals carry the value, so it is not a WCAG fail. Logged to the design-system backlog, not this template.
- **Matrix coverage left for the build's design review:**
  - 1512 width
  - 3,850 kcal, 104.6 kg and lb units
  - 6+ items in a meal and 5 meal slots
  - the frames listed as not seen above (B Offline, n=1 and n=2, 768) need one look before build. That is a screenshot run, not a redraw.

## Founder ask: merge Activity and Workouts (2026-12-10)

Designer, 2026-12-10. Read against: frame 32:51 and sheet 32:1740 (as described in the ask), `Log.jsx:1586-1620` (visibility, link row), `Log.jsx:2122-2185` (Workouts), `Log.jsx:2878-2896` (Measurements header), `activityVisibility.js`, and the coach's note on the same ask (`coach-review.md`, end).

### Verdict: APPROVE WITH CHANGES (and push back on the label)

The merge is right. Workouts already feed the Cardio tile, and a second heading one block below the tiles costs a heading's height and asks the client which of two places to look. It stays look-only: nothing is added and nothing is lost, as long as every session stays a visible, editable row. One fact to correct first: in shipped code the Workouts list is not always on screen. It opens behind the Cardio tile (`openSection === 'cardio'`, Log.jsx:2126). The template drew it as a standing section. The merge puts it in a third place, so the rules below apply.

**Founder clarification folded in (2026-12-10):** Activity mirrors Nutrition. The tiles are the chart. Directly under them, in the same card, comes the list of sessions that fed them, with no "Workouts" heading, the way the food diary sits under the ring. The coach's three asks are all accepted:
- label "Log workout"
- one full row per session
- "No workouts yet" when the list is empty

### Decisions for the redraw

1. **Sessions go under the tiles, in the same Activity card. Not behind the Cardio tile.**
   - One full row per session, using the shipped `renderMetricRow`: title, minutes on the right, detail line with source ("Apple Watch" / "Logged by you"), the "…" more menu (phone) or pencil/trash (≥768) for edit and delete.
   - Behind the Cardio tile is rejected. A strength session has `counts_as_cardio = false`: it adds nothing to the Cardio tile, and for a coached client without a cardio target the Cardio tile may not render at all (`activityVisibility`). Hidden behind cardio, a lifting session would be unreachable or mislabelled. The coach agrees (`coach-review.md`: rows stay a full list).
   - Order: tiles row, then a `--color-border` hairline, then session rows. There is no "Workouts" sub-heading, the same as the diary under the ring. Rows are 52px. The rows carry no total (the Cardio tile already has it, Log.jsx:2125 rule).
   - Tapping the Cardio tile opens the same session form as the header button (decision 2). It is that tile's editor, as Steps and Weight open theirs (change 10).
   - Editing a row opens the same form in place of that row, prefilled, with "Update session". Cancel restores the row.
2. **Label: "Log workout", not "Add activity".** I side with the coach over the founder's wording, for three reasons:
   - The section also holds Steps and Weight. "Add activity" beside the "Activity" heading reads as "add to anything in here", but the button only adds a session. It can't add steps or a weigh-in.
   - Every other create verb on Today is "Log" (Log food, Log steps, Log weight, Log measurements). "Add" is the per-meal row action. Mixing them makes two words for one act.
   - "Log workout" is the shipped string (`today.workouts.add`), so no copy is reopened. Clients call a lifting session "my workout" (coach, practitioner consensus).

   Exact wording: the button is "Log workout" with a leading plus *icon* (not a typed "+"), plus `aria-label="Log a workout"`. The form title is "New workout", or the session's name when editing. Submit is "Log session" / "Update session". The heading stays "Activity". Limit for the button: ≤ 12 characters. Marketing owns the final words (`today.workouts.add`). If the founder still wants "Add activity" after reading this, it fits the slot, and marketing changes the key.
3. **Header button: muted, `sm`, the same component as Measurements' "Log". It is not a second green control.**
   - Use `Button variant="muted" size="sm"`, right-aligned in the heading row (`flex: 1` on the h2, as Measurements does). Hit area ≥44px via padding; the row height does not grow.
   - Give both section-header actions the same leading plus icon so they read as one pattern. Measurements' button becomes plus + "Log" (its `aria-label="Log measurements"` per copy.md). This is a look-only change.
   - The one green on the page stays "Log food". While the form is open, the header button hides, as "+ Log workout" does today (Log.jsx:2181). The form's own "Log session" is `primary`, because that is the only green on screen while you type.
4. **Progressive disclosure still holds.** The Activity section renders when at least one tile is visible OR the viewed day has at least one session. Otherwise it does not render. Cases:

   | Case | What shows |
   |---|---|
   | Solo or no active coach | Activity heading + "Log workout" · 3 tiles · session rows, or "No workouts yet." · no link row |
   | Coached, 1 to 3 tiles visible | Heading + button · n tiles (one row; 320 falls to 2 + 1) · session rows · link row lists only hidden Steps/Weight. "Log a workout" is dropped from it: the header button replaces it |
   | Coached, Cardio tile hidden, a strength session today | Heading + button · the visible tiles (Steps/Weight, if any) · the strength row. Cardio tile stays hidden (`countsAsCardio`) |
   | Coached, 0 tiles, a session today | Heading + button · session rows only · link row "Log steps · Log weight" |
   | Coached, 0 tiles, no session | No Activity heading, no button. Link row alone: "Log a workout · Log steps · Log weight" (shipped `REEL_TODAY`). "Log a workout" opens the session form inline where the section would be |
   | Loading / not settled | Skeleton only. Neither the heading nor the button renders before `tilesSettled`, so nothing appears and then vanishes |
   | Past day | Same rules with that day's `onDay`. The button logs to the viewed day, as shipped |

   No session rows: show "No workouts yet." (shipped `today.workouts.empty`) as one line in the row slot. Style: `--text-sm`, `--color-muted`, 32px tall, under the hairline. I first proposed dropping it; I withdraw that. The founder's layout mirrors Nutrition, and the diary under the ring already shows "Not logged yet" for an empty slot, so the empty line is the same pattern. The coach asked for it too. It appears only when the section renders, so a coached client with nothing turned on still sees no section.
5. **Calories hidden (`hideCalories`).** Nothing in this section changes, because the shipped Workouts row and form are not gated on `hideCalories` (Log.jsx:2131 and the "Calories burned" field, ~2163). The founder declined hiding workout kcal (team-log, coach ask B), and the scope rule keeps shipped behaviour. So the row stays "310 kcal · Apple Watch" and the form keeps "Calories burned". **This withdraws the workout half of round-2 blocker 1.** The meal-row half stands. Tiles carry no kcal, so they are unaffected. Whether `hideCalories` *should* hide burned kcal is a behaviour question for the PM after the redesign, not part of it (logged).
6. **Size budget (390, logged, 3 tiles + 2 sessions):**
   - heading row 32 (h2 + sm button)
   - tiles 112
   - hairline + 2 × 52 rows = 105
   - card padding 32
   - total ≈ 281px

   Each extra session adds 52. With the form open, add ≈ 230px (Activity wheel + 3-field grid + actions), which scrolls inside the page, never a resizable panel. At 1280 the card stays in the fixed right column.
7. **Focus order inside the section:** Activity heading → Log workout → tiles (left to right) → each session row's more menu → link row (when present). When the form opens, focus moves to the Activity field. On Cancel or save, focus returns to the button, or to the edited row's more menu. The new row is announced through the existing toast.
8. **Matrix to draw for this section** (dark + light each):
   - 3 tiles + 0, 1 and 4 sessions
   - 0 tiles + 1 strength session
   - 0 tiles + none (link row only)
   - form open (new and edit)
   - calories hidden
   - widths 320, 375, 768 and 1280

   Widths: 320 has the button plus "Activity" on one line, and must not wrap. At 1280 the right column shows pencil/trash on rows.

## Founder asks: barcode, header, Log label, saved meals in Add food (2026-12-10)

Designer, 2026-12-10. Read against: frame 32:51, Add food sheet 32:1582, Saved meals sheet 32:1673, `Log.jsx:481` (scan deep link), `:927-938` (`logSavedMeal`), `:1032-1038` (`addToMeal`), `:2509-2530` (form scan row), `:2695-2786` (Saved meals modal and "Log to:" picker), `:2796` (page Scan barcode), `NavBar.jsx:135-150`, `NotificationCenter.jsx:425-442`, `ui/CountBadge.jsx`, `index.css:2144`.

| Ask | Verdict |
|---|---|
| 1. Drop page-level Scan barcode | APPROVE |
| 2. Drop the slim top bar, bell + avatar beside "Today" | APPROVE WITH CHANGES |
| 3. "+ Log" on Activity and Measurements | APPROVE (I withdraw "Log workout") |
| 4. Saved meals inside Add food | APPROVE WITH CHANGES |

### 1. Scan barcode off the page toolbar: APPROVE

Scanning is not lost: the form's own "Scan barcode" (`Log.jsx:2509`) stays, so this is a duplicate path removed, not a feature.
- **Redraw:** the diary's toolbar row holds only `Copy day` (Button `muted` `sm`, copy icon, left-aligned), then "Mark day complete" as drawn.
- **Must keep:** the `action=scan` deep link (`Log.jsx:481`) now opens the Add food sheet with the scanner already open. The "Enter barcode #" ghost button (`:2510`) stays in the sheet (see ask 4 for its place). The sheet's empty hint "Search a food or scan a barcode." (`:2430`) stays.

### 2. Top bar removed, bell + avatar in the page header: APPROVE WITH CHANGES

The template already draws no top bar. Removing it gives back 56px plus the safe-area inset. The logo goes on phone. That is allowed: no stand-in mark replaces it. The brand stays on the desktop bar, the app icon and the splash.

**Exact placement (≤600px, NavBar's `isMobile` breakpoint):**
```
| Today                         [bell] (av) |   row 44px, items centred on the TITLE line
| Tue, Dec 9                                |   date stays under the title, left column only
| Mon Tue Wed ...                       [cal]|
```
- The header row is a flex row. The h1 "Today" (28px) is on the left with `flex: 1`. On the right sits a cluster with `gap: var(--space-8)`:
  - the shipped `NotificationCenter` bell (`.gnav-util--icon`, 38×38)
  - the avatar link to `/profile` (Avatar 30px inside a 44×44 hit area, `aria-label="Your profile"`)
- Order: bell, then avatar, the same as the shipped bar. The cluster aligns to the title's line box, not to the two-line title + date block.
- Page padding is 16px each side. On native, the header row takes `padding-top: env(safe-area-inset-top)`.

**320px check:**
- Content is 288px wide. "Today" at 28px is about 76px. The cluster is 38 + 8 + 44 = 90px. About 122px stays free.
- The worst past-day title, "Wednesday", is about 150px, which leaves about 48px. It fits with no wrap and no truncation.
- The "9+" badge is 24×16 at `top/right: -2px` on the bell wrapper. It overhangs 2px into the 8px gap, so it never touches the avatar's hit area. It also overhangs 2px above.
- So the header row must not set `overflow: hidden`.

**Changes required:**
- **Badge ring:** CountBadge draws `2px solid var(--color-surface)`, which matched the bar. On the page the ground is `--color-bg`, so pass `style={{ borderColor: 'var(--color-bg)' }}`. Otherwise a grey halo shows in dark mode.
- **Offsets (architect):** every `56px + safe-area` offset must be re-based once the bar is gone: `index.css:614, 2898, 2921-2922, 3455` (push panel). Probe sticky elements at 320 and 390.
- **Accepted trade-off:** the bell scrolls away with the header (iOS large-title pattern). It is not sticky. Coach messages still badge on the island's Coach tab, which is unchanged.
- **Breakpoint:** 768, 1280 and 1512 keep the shipped desktop top bar. The cluster is phone-only.

**Every page? YES.** It is one NavBar change, so it is global by construction. Leaving the bar on the other tabs would make the bell jump between pages. Each phone page puts the same cluster on its h1 row: Progress, Coach and the coach-role screens.
- **Exception:** Profile shows the bell only. An avatar linking to the page you are on is a dead control.
- Any phone screen without an h1 row (for example, a full-screen thread) needs one look before build. List it in ux.md.

### 3. "+ Log" on Activity and Measurements: APPROVE

The founder has decided, and my round-1 reasons were about word choice, not usability. A short "Log" beside the heading "Activity" is unambiguous enough, because the form that opens is titled "New workout".
- **Redraw:** both header buttons are Button `muted` `sm` with a leading plus *icon* (not a typed "+") and the label "Log". `aria-label="Log a workout"` and `aria-label="Log measurements"`. These matter because two visible "Log" buttons must be told apart by screen readers.
- **Copy:** marketing changes `today.workouts.add` to "Log". The empty-state link row keeps "Log a workout" (`REEL_TODAY`), because there it has no heading beside it.
- The form title stays "New workout". Submit stays "Log session". Neither is green until the form is open (one-green rule holds).

### 4. Saved meals inside Add food: APPROVE WITH CHANGES

This reuses shipped behaviour. `logSavedMeal(m, mealKey)` already falls back to the form's `meal` (`Log.jsx:931`), and the "Log to:" picker is shipped. No new feature.

**Add food sheet (32:1582), row under Meal/Food:**
```
[barcode-icon Scan barcode]  [utensils-icon Saved meals (8)]
Enter barcode #                                       <- ghost, own line, shipped
```
- Both buttons are `muted` `sm` with 8px gap. Label: "Saved meals" + the muted count "(n)", as on the page button (`:2698`). The count is coach suggestions plus the client's own meals.
- At 320 (288 content) the two buttons are about 132 + 8 + 140 = 280px, so they fit on one line. "Enter barcode #" always takes the next line.
- **Hide "Saved meals"** when there are 0 saved meals and 0 suggestions (the shipped rule, `:2696`). Also hide it while the sheet edits an existing entry (`editingEntry`), because there is nothing to add to.
- The sheet's only green stays "Add entry".

**Which mode the Saved meals sheet opens in:**

| Opened from | Log does | Title / hint |
|---|---|---|
| Page "Saved meals (8)" | Shipped picker. The row's button flips to "Cancel", and the row expands with `Log to:` + chips **Breakfast · Lunch · Dinner · Snack · Other** (`pillBtnStyle`, `--text-xs`, wraps at 320) | Title "Saved meals", no hint |
| Inside Add food, from **any** entry ("+ Add food to this meal", slot "+ Add", or page "Log food") | Logs straight into the Add food sheet's current **Meal** field value. No picker | Title "Saved meals". The hint line under the title is "Adding to Breakfast" (`--text-sm`, `--color-muted`, one line, ≤ 24 chars). Key `today.savedMeals.addingTo` |

- **Rule (stricter than the ask, on purpose):** the target is the Meal field that is on screen, not the entry point. Opened from "Log food", the field already shows a meal the client can see and change. Asking again would contradict it. If the client changes Meal to Lunch and then opens Saved meals, it says "Adding to Lunch" and logs there.
- **Coach suggestions** in the targeted sheet also log into the target meal, overriding the suggestion's own slot. They still carry `suggested_meal_id`, so the coach's count works.
- **Logging from "+ Add food to this meal"** puts the saved meal into that slot as its own logged-meal container. It is not merged into the container you tapped. That is shipped `logSavedMeal` behaviour (a new `loggedMealId`). Draw it that way in Lunch.
- **Targeted row button:** still the muted "Log". `aria-label="Log {name} to {Meal}"`. While pending it is disabled at 50% (shipped).

**After logging a saved meal from inside Add food: both sheets close.** The saved meal *was* the food being added, and leaving a half-empty Add food form open invites a duplicate entry.
- Focus lands on the new container in its meal, using the `pendingMealFocus` pattern.
- The live region announces "Logged {name} to Breakfast" (existing `loggedAnnounce`).
- Dismissing Saved meals without logging (×, swipe or Esc) returns to the Add food sheet with its fields intact. Focus goes back to "Saved meals".
- On error: shipped toast, and both sheets stay open.
- **Stacking:** Saved meals opens *over* Add food, which stays mounted under a second backdrop. Esc closes the top sheet only. The architect confirms `Modal` supports a nested sheet and focus trap.

**Changes to the Saved meals template (32:1673):**
- Draw the picker state on one row (for example, "Chicken rice bowl" expanded with "Cancel" + `Log to:` chips).
- Draw a second frame for the targeted state with "Adding to Breakfast".
- **Restore the shipped detail line** in place of the template's bare "560 kcal": "{Meal} · {n} items · {cal} cal · {P}g P · {C}g C · {F}g F" (`:2717-2719`; cal is dropped under `hideCalories`). It is what the client chooses by, so dropping it loses shipped information.
- Keep the row "Log" buttons muted. There are many rows and no single submit, so none is green.

**Matrix additions** (dark + light, 320 and 390):
- Add food: with and without the Saved meals button
- Saved meals: picker open; targeted with 0 coach suggestions, with 1, and with many
- logging pending
- error
- header cluster with 0, 1 and "9+" unread, Today vs "Wednesday" title

## Founder ask: diary footer on one line (2026-12-10)

Frames: "FULL · Logged full" 32:51 (toolbar 32:239, Mark 32:249), "FULL · Solo AI" 32:964 (toolbar 32:1141, Mark 32:1151, AI 32:1154). Code read: `Log.jsx:2790-2875`, `Button.jsx` (`sm` = 30px, `padding 6px 12px`, `--text-sm` 13px, 1px border), `Icon.jsx` (no `copy` or `sparkle` glyph yet).

### Verdict: APPROVE WITH CHANGES

One row, no new line. It fits at 320 only if the solo row goes icon-only for AI and Copy and the done label gets shorter. Label widths below are Inter 13px medium estimates plus 26px chrome (24 padding + 2 border). The design review measures them at 320 before "done".

| Label | Text | Button |
|---|---|---|
| Mark day complete | ~116 | **142** |
| Day complete (+ check icon 16 + gap 8) | ~78 | **128** |
| Copy day (text only) | ~53 | **80** |
| Cancel | ~45 | 71, held at 80 (`min-width`) so the row does not jump |
| Icon-only | | **44 x 44** |

Diary content width: 390 → 318, 375 → 303, 320 → 248. Gap `--space-8`.

### Redraw decisions

1. **Order (left to right).**
   - Coached: `Copy day` · `Mark day complete`.
   - Solo: `AI` · `Copy` · `Mark day complete`.
   - Mark is always last. It is the end-of-day action and sits under the right thumb.
2. **Height and tap target.**
   - Phone (< 768): every button in this row is 44px tall, set as a row override on the `sm` type size, not a new Button size. 44 is visible, not a hidden hit area, because the row is the card's footer.
   - 768 and up: shipped `sm` 30px, mouse pointer.
3. **Coached row, all phone widths.** `Copy day` is text only (no icon), 80px. Mark takes the rest (`flex: 1 1 auto`, `min-width: 142px`):
   - 390: Copy day 80 + 8 + Mark **230**
   - 375: 80 + 8 + **215**
   - 320: 80 + 8 + **160**

   This replaces round 3's "Copy day with copy icon". With the icon (104px), Mark gets 136 at 320, under its 142 floor.
4. **Solo row, all phone widths.** AI and Copy are icon-only, 44 x 44, and Mark takes the rest:
   - 390: 44 + 8 + 44 + 8 + Mark **214**
   - 375: **199**
   - 320: **144** (2px over the 142 floor). If the 320 measurement comes in over 144, Mark's padding drops to `0 var(--space-8)` on that row (134 needed). The label never truncates or wraps.

   Labelled AI does not fit at any phone width. "AI feedback" (98) at 390 leaves Mark 124, under 142. So the rule is the same at every phone width, with no breakpoint flip.
5. **Icon-only details.**
   - **AI:** `ai` variant, so the border and glyph use `--color-ai`. The new `sparkle` glyph goes in `Icon.jsx` (same 2px stroke as the Feather set). `aria-label="Get AI feedback"`, reusing the shipped string.
     - Loading: the spinner replaces the glyph at a fixed 44px. `aria-label="Analyzing"` and `aria-busy="true"`. "Analyzing..." is shipped; drop the dots in the label.
   - **Copy:** `muted`, with the new Feather `copy` glyph. `aria-label="Copy day"` and `aria-expanded` set from the panel state.
     - Open: the glyph becomes the shipped `x`, with `aria-label="Cancel"`. The panel itself is unchanged.
   - **Tooltip:** a `title` attribute on both, for pointer users at 768 and up only.
6. **768 / 1280 / 1512.**
   - Every button shows its label at natural width, left-aligned, gap `--space-8`:
     - Get AI feedback (~124, with the `sparkle` icon)
     - Copy day (~104, with the `copy` icon)
     - Mark day complete (142)
   - Mark does not stretch on desktop (shipped `fullWidth={isMobile}`).
7. **Mark is the widest, by flex-grow, on phone only.** It is the coach's compliance signal and the only control here a coach sees the result of. On desktop it is natural width, because a stretched bar outweighs the panel (shipped reasoning, `Log.jsx:2836`).
8. **Done state.**
   - Visible label: check icon + **"Day complete"** (12 chars, 128px). It fits every phone cell: 160 coached at 320, 144 solo at 320.
   - Variant: `primary`, as shipped.
   - Accessible name: `aria-label="Day complete. Tap to undo"`. It contains the visible text, which satisfies WCAG 2.5.3 label-in-name.
   - Also set `aria-pressed="true"`. At rest, `aria-pressed="false"` with the visible name.
   - The shipped long string "Day marked complete. Tap to undo" (32 chars, ~263px) fits no phone cell. It is retired as a visible label at every width, so there is one string per state. It also drops "Tap" on desktop, where it was wrong.
   - The live region announces on toggle (NEW keys `today.dayComplete.announceOn` / `announceOff`, marketing words, ≤ 30 chars each). Undo stays one tap, as shipped.
9. **Copy changes for marketing (`copy.md`).** The words are marketing's; these are the slots and limits.
   - `today.dayComplete.done` → **Day complete**. CHANGED, limit 12 chars (128px at 320 solo).
   - NEW `today.dayComplete.doneAria` → **Day complete. Tap to undo**. Screen reader only. Must start with the visible label.
   - NEW `today.ai.loadingAria` → **Analyzing**. Screen reader only.
   - Unchanged, reused as aria-labels: `Mark day complete`, `Copy day`, `Get AI feedback`, `Cancel`.
   - If marketing rejects "Day complete", any replacement must stay ≤ 12 chars or it breaks the 320 solo cell.
10. **Hint "{First} sees when you mark your day complete."**
    - It stays directly under the row: full row width, left-aligned, the shipped `.day-complete-hint` style (`--text-xs`, `--color-muted`, `max-width 48ch`). It wraps to 2 lines at 320.
    - It is not an extra line. It ships today, is coached-only and disappears after first use.
    - `aria-describedby` stays on Mark. Solo never shows it (role gate), so the solo row is the card's last line.
11. **AI feedback result.**
    - Placement: inside the diary card, directly under the row. A `--color-border` top hairline separates it, with `--space-12` above and below, and no nested card. Today it is a separate `cardStyle` box after the section (`Log.jsx:2869`), and a bordered box inside the card is a nested surface the system removes.
    - Text: `--text-sm`, `--color-text`, line-height 1.6, full content width, no truncation.
    - Under it, a `Clear` ghost button (44px on phone, left-aligned).
    - The region is `role="status"`, `aria-live="polite"`. Focus stays on the AI button when the result arrives. Clear returns focus to the AI button.
    - Height: unbudgeted, because the prose length is server-side. Clearing collapses it to 0.
12. **Empty day (0 entries).** As shipped, AI and Mark are hidden, so the row holds Copy day alone: labelled "Copy day", 80px on phone, left-aligned, even for solo users. Icon-only applies only when three buttons share a phone row.
13. **Focus order:** AI → Copy → Mark → (hint, not focusable) → Clear. Each is one tab stop. Enter and Space activate. The focus ring is the shipped Button focus style, and the card must not clip it.
14. **Motion:** no width animation between rest and done. The label swaps in place, and Mark's width is set by flex, so the row never reflows. The spinner respects `prefers-reduced-motion` (static glyph + `aria-busy`).
15. **Dead branch:** `SoloUpgrade` (`Log.jsx:2863-2865`) is not drawn. If billing is ever switched on, it gets its own pass.

### Figma redraw list

- 32:239 / 32:249: one 44px row, `Copy day` 80 + `Mark day complete` fill. Remove the separate Mark block.
- 32:1141 / 32:1151 / 32:1154: one 44px row, AI 44 + Copy 44 + Mark fill. Remove the standalone AI block, and draw the result in place under the row.

### Matrix to add

Draw each cell at 320 / 375 / 390 / 1280, in dark and light:
- coached rest, coached done, coached rest with hint
- solo rest, solo done, solo AI loading, solo with result, solo copy panel open (x icon)
- empty day (Copy day alone)

## apple-design skill review (2026-12-10)

Designer. Read `emil-skills/apple-design/SKILL.md` in full against `docs/design-system.md`, `src/index.css` and the scope rule (look only, no new features, island untouched). Remit: visual, motion, accessibility.

### Verdict per item

| Item | Verdict | One line of reasoning |
|---|---|---|
| Springs + interruptible sheets | **KEEP WITH CHANGES: only together with swipe-down, otherwise a CSS fix** | With no gesture in scope, a spring only buys interruptibility. The real bug is that the `to`-only `sheet-*-out` keyframes (index.css:2984-2995) start from the resting transform, so a close tapped mid-open jumps. CSS transitions on an open/closing class retarget from the live value and fix that without a library. |
| Velocity handoff, momentum projection, rubber-banding | **KEEP WITH CHANGES: tied to swipe-down** | All three only exist at the moment a drag is released. Without swipe-down there is no release to hand off, so they are dead code in a look-only redesign. |
| Press feedback on pointer-down | **KEEP, already shipped. Reject the skill's recipe** | The house press is the surface sink (`--control-shadow-active` + 0.5px, design-system D-section). The skill's `scale(0.97)` is the exact second press animation removed at index.css:1648-1650. iOS `:active` already fires because `iosInputZoom.js:76` registers a document `touchstart`, so this is a check in the real-phone pass, not a build item. |
| 1:1 drag of food rows between meals | **KEEP AS SHIPPED, nothing to build** | Already 1:1 via dnd-kit `DragOverlay` with the grab offset kept (Log.jsx:79-97, 272, 2331). Rebuilding it would be new behaviour. Whether drag survives inside the MealSheet is the open "diary actions" question, not this skill's. |
| prefers-reduced-transparency + prefers-contrast | **KEEP WITH CHANGES, as a separate small a11y fix** | Correct the premise: toasts have no blur. The blur surfaces are the island (20px, 82% surface, index.css:1768), the sheet scrim (3px, :2961), Modal (3px) and ConfirmDialog (2px). See the fix spec below. |
| -2% tracking at 20px and up | **KEEP the Figma result (28px title, ring numeral). REVISE the rule to "≥ 28px"** | h1 already ships at -0.02em (index.css:1446), so the title matches code. But h2 at 20px ships at -0.01em (:1454), so "20 and up" would contradict the code. See the tracking table below. |
| Translucent pinned strip + scroll-edge fade (§12) | **DISCARD** | Three reasons, from our own record and the skill's. The top nav was made solid after its frosted bar bled content through (index.css:1666). A translucent strip sitting directly on the translucent island is the skill's own "never stack translucent on translucent". The scroll-edge fade is a gradient that has to know its backdrop, which C5 rejected (design-system.md ~311). |
| Default to the system font | **DISCARD** | Inter is deliberate, and A5 calibrates the weight ramp on Inter. |
| Eight WWDC principles | **DISCARD** | They duplicate the product lens and the first rule. They add vocabulary, not decisions. |
| Swipe-down to dismiss sheets | **Recommend: OUT of the redesign, its own small slice right after** | It is a new interaction (no sheet drags today; only PushPanel's edge-swipe back, PushPanel.jsx:62), so the scope rule excludes it. Also strike "swipe" from Saved meals' dismiss list above (§4, ~line 393). It was never shipped. |

### Spring values (only if swipe-down is approved; phone sheets only)

- No library unless the architect wants one. `motion` isn't a dependency today, and PushPanel already writes drag offsets straight to the DOM. A ~60-line critically damped spring util fits that precedent. Feasibility is the architect's call.
- **Open (no gesture):** damping 1.0, response 0.32s, matching today's 320ms rise. On desktop, keep the shipped scale-pop keyframes, because no gesture means no reason to change them.
- **Release, snap back open:** damping 1.0, response 0.30s, starting at the finger's velocity (px/s). No bounce: an upward overshoot would show a gap under a bottom-flush sheet, and the house tone is calm.
- **Release, dismiss:** damping 1.0, response 0.25s, starting at the finger's velocity.
- **Decide dismiss vs snap back:** project with decelerationRate **0.99** (short travel, so the snappier rate). Dismiss if the projected y is more than 50% of the sheet's height.
- **Drag up past fully open:** rubber-band with constant 0.55 against the sheet's height.
- **Gesture rules:**
  - The drag starts only from the grabber, or from content scrolled to `scrollTop === 0`, after 10px of vertical hysteresis.
  - Add food's results list must scroll, not dismiss.
  - Esc, × and scrim tap stay as they are.

### Reduced-motion fallback

- CSS: the global rule (index.css:1978) plus the `data-motion` override already zero every keyframe and transition. Sheets then appear in place, which is the house standard (no slide, no added cross-fade).
- JS springs bypass that rule. Every spring must check `prefersReducedMotion()` from `src/utils/motion.js`, which honours the in-app override as well as the OS setting. When it returns true, set the end value directly with no travel.
- A drag under reduced motion still tracks 1:1. It is user-driven, not vestibular. On release, the sheet closes or snaps back instantly.
- The ring count-up and the spinner already follow the existing rule (§4 above, footer item 14).

### Reduced transparency / contrast fix spec (separate slice, not the redesign)

- **`prefers-reduced-transparency: reduce`:**
  - The island becomes solid `var(--color-surface)` with `backdrop-filter: none`.
  - The scrims drop the blur and keep the dim.
  - The default render is unchanged, so the island is not redesigned. It is still a `.gnav-bottom` edit, so the founder should know.
  - Caveat: WebKit does not support this query as far as I know, so iOS clients get nothing until it does. Check caniuse at build time. Do not add a settings toggle, which would be a feature.
- **`prefers-contrast: more`:**
  - The island, `.sheet-panel` and Panel borders go to a measured ≥ 3:1 border.
  - `--color-border-strong` is not enough: #2a2a2a vs #242424 on dark is near invisible. Use `--color-text-dim`, or add a `--color-border-contrast` token, measured in both themes.
  - The island background goes solid.

### Tracking table (yes, it belongs in docs/design-system.md, A5)

Tracking depends on size, and the code already does this informally. Write it down as three steps:

| Size | Tracking |
|---|---|
| ≥ 28px (`--text-xl`, `--text-display`) | -0.02em |
| 20–24px (`--text-lg`, `--text-title`) | -0.01em |
| body | 0 |
| uppercase eyebrows | 0.08em, as shipped |

- `.cvp-big` (32px at -0.01em, index.css:2253) is the one drift. Fix it when the table lands.
- Doc edit: designer, in a later pass. Not made here.

### Other conflicts in the skill (do not import)

- §12 materials:
  - The white top-edge `rgba(255,255,255,.4)` breaks the raw-colour lint and our token borders.
  - Animating blur radius on enter is costly and would touch the island.
  - "Build nav/toolbars as translucent layers" is glass-as-decoration, which we reverted.
- §11 motion blur on fast motion: discard. Nothing on Today moves fast enough to need it.
- §13 haptics: `haptics.js` already limits itself to success and error. Add no new haptics in a look-only pass.
- §15 rem spacing for Dynamic Type: out of scope. Spacing tokens stay as they are.

Skills used: apple-design (under review), gardnr-design rules via docs/design-system.md.

## Liquid Glass direction (2026-12-11)

Founder decision: team-log.md, 2026-12-11. Frames 63:2 (light) and 63:308 (dark). This section does not reopen the island, iPhone refraction, the blur cost or the rule overrides. It covers contrast, rollout and the doc changes.

### How this was measured

- The values came from the frames themselves (fills, strokes, effects, text colours), read with a script that made no edits.
- The backdrop is rebuilt as five discs blurred with a Gaussian of σ 38px. Against Figma's own render of `ambient backdrop` (63:302 / 63:615) it is off by 0.9/255 on average. Composited cards match the Figma render of 63:2 / 63:308 to within ±1/255.
- **Worst case = any position.** The backdrop is fixed and the page scrolls (see Rollout), so every card and heading can sit over every blob. Each value below is the minimum over x 16–374, y 0–756 (the whole viewport above the island). It is not the spot where the frame happens to draw the element.
- The worst spot is the green blob peak in both themes, not the pink wash. Composite under a card: `#cdefd9` light, `#153621` dark. Bare backdrop: `#91dcac` light, `#144f2a` dark.
- I also measured each blob at full opacity (the ceiling for the larger desktop blobs). Every fix below still passes there.

### 1. Contrast results

Targets: 4.5:1 for text, 3:1 for bars and icons.

**Light (card = white 55%)**

| Element | Colour | Worst | Result | Fix |
|---|---|---|---|---|
| Meta lines, eyebrows, "Add food to this meal", "of 2,100 kcal" on a card | `--color-muted` #5f6469 | 4.85 | pass, 0.35 margin | `--color-muted` → **#50555a** in glass mode: **6.11** |
| Status green ("Day complete", Done) on a card | `--color-success` #15803d | **4.07** | FAIL | `--color-success` → **#166534**: **5.79** |
| Amber status on a card | `--color-warning` #b45309 | **4.08** | FAIL | → **#92400e**: **5.76** |
| Over-target text on a card | `--color-over` #c2410c | **4.20** | FAIL | → **#9a3412**: **5.93** |
| Red status on a card | `--color-error` #b91c1c | 5.25 | pass | none |
| Protein bar over the pink wash | #b91c1c | 5.43 (5.25 anywhere) | pass | none |
| Carbs / fat / steps / cardio bars | #a16207 / #c2410c / #6d28d9 / #1d4ed8 | 4.00 / 4.20 / 5.77 / 5.44 | pass | none |
| Bar fill vs its track (#e4e6e4, kept solid) | protein | 5.16 | pass | none |
| Weekday labels on the backdrop | #5f6469 | **3.73** | FAIL | **`--color-text-dim`** #3b3f45: **6.62** |
| Future-day numerals on the backdrop | `--color-faint` #8a9097 | **2.01** | FAIL | `--color-text-dim` at `--weight-normal`: **6.62** |
| Selected day on the backdrop | #166534 | **4.46** | FAIL | Selected chip gets the glass card fill: **5.79** |
| "Select" chip (white 60%) | #5f6469 | 4.97 | pass | becomes a glass-card chip (consistency): 6.11 with the new muted |
| "Weekly check-in", setup row | `--color-text-dim` | 6.62 | pass | none |
| Section headings, "+ Log" | `--color-text` | 11.11 | pass | none |
| Island tab labels (white 22%) | #5f6469 / active #166534 | **4.09** / 4.88 | FAIL / pass | new muted #50555a: **5.15** |
| Log food (#176633 **80%**, white label) | #ffffff | **4.47** over a white row behind it, 4.59 over a card | FAIL (thin) | Fill → **#14532d at 80%**: **5.33** with anything behind it |
| Saved meals (white **72%**, label `--color-text`) | #16181c | 9.59 over an unblurred #16181c glyph behind it, 16.91 over a card | pass | none |

**Dark (card = #1a1a1a 45%)**

| Element | Colour | Worst | Result | Fix |
|---|---|---|---|---|
| Meta lines, eyebrows, "Add food to this meal" on a card | `--color-muted` #888 | **3.74** | FAIL | `--color-muted` → **#acacac** in glass mode: **5.84** |
| Status green / red / amber on a card | #34d399 / #f87171 / #fbbf24 | 6.89 / 4.79 / 7.94 | pass | none |
| Protein bar over the pink wash | #f87171 | 5.43 (4.79 anywhere) | pass | none |
| Steps / cardio bars | #a855f7 / #3b82f6 | 3.35 / 3.60 | pass, thin | none. Do not lower dark card opacity below 45% without re-measuring |
| Weekday labels on the backdrop | #888 | **2.70** | FAIL | **`--color-text-dim`** #cfcfcf: **6.15** |
| Future-day numerals on the backdrop | `--color-faint` #555 | **1.28** | FAIL | `--color-text-dim` at `--weight-normal`: **6.15** |
| Selected day on the backdrop | #22c55e | **4.20** | FAIL | Selected chip gets the glass card fill: **5.82** |
| "Select" chip (white 8%) | #888 | **2.24** | FAIL | Chip gets the glass card fill + new muted: **5.84** |
| Island tab labels (#141414 18%) | #888 / active #22c55e | **3.28** / 5.10 | FAIL / pass | new muted #acacac: **5.12** |
| **Log food** (#21c45e **80%**, white label) | #ffffff | **3.09** over the backdrop, 2.04 over a #f0f0f0 glyph | FAIL | Fill → **#166534 at 80%**: **4.66** even over an unblurred #f0f0f0 glyph, 6.0+ over a card. (#15803d at 80% gets only 3.63 over a glyph) |
| Saved meals (#171717 **72%**, label #f0f0f0) | #f0f0f0 | **6.67** directly over an unblurred #f0f0f0 glyph behind it, 14.96 over a card | pass | The label holds. The ghost of the row behind it is 2.37:1 against the plain button, which is why it shows. Fix: the pinned buttons carry the island's `backdrop-filter: blur(20px) saturate(180%)`. With the blur, the ghost drops to an estimated 25% ink smear, and the label reads 12.61. The founder's 72% stays |

**Pinned buttons at the founder's 72% / 80% (update 2026-12-11).** Measured against the worst thing that can scroll under them, not just the backdrop: an unblurred glyph of the lightest (dark) or darkest (light) text on the page.

| | Saved meals 72% | Log food 80% |
|---|---|---|
| Light | white fill, #16181c label: 9.59 worst. Pass | #14532d fill, white label: 5.33. The frame's #176633 gets 4.47 (FAIL) |
| Dark | #171717 fill, #f0f0f0 label: 6.67 worst. Pass | #166534 fill, white label: 4.66. The frame's #21c45e gets 2.04–3.19 (FAIL) |

- `backdrop-filter: blur(20px) saturate(180%)` is required on both pinned buttons, same as the island.
  - Without it, the dark Saved meals label still passes, but the row behind reads through as a 2.37:1 ghost, which is what the founder saw.
  - With it, behind-text smears to a tone.
- The GLASS refraction is decoration on top of that blur, and iPhone doesn't get it anyway.

**Why text colour is the lever, not blob or card opacity (measured):**

- **Lowering the blobs doesn't work.**
  - Scaling every blob to 40% still leaves dark `#888` at 4.50 on the backdrop and light `#5f6469` at 4.60. That is most of the look gone for barely-passing text.
  - Cutting only the top-left green blob stalls at 3.43 in dark, because the carbs blob takes over as the worst spot.
- **Raising card opacity doesn't work either.**
  - Dark muted needs **80%** cards to reach 4.51. That is a solid card with a tint, so the direction is lost.
  - Light success needs more than 85%.
- **Changing four text tokens costs nothing visible** and passes everywhere, including the desktop ceiling.

**Rules that fall out of this (also written into docs/design-system.md B4):**

1. **No muted or faint text directly on the backdrop.** Text with no card behind it is `--color-text` or `--color-text-dim` only. In both themes that covers the weekday labels, the future-day numerals and the setup row.
2. **`--color-faint` is never readable text in glass mode.** It is only for disabled controls, which WCAG 1.4.3 exempts.
   - Future days stay `aria-disabled`, as in verdict item 16.
   - What separates future from past is now weight: past and today are `--color-text` semibold, future is `--color-text-dim` normal.
3. **A small control or chip that sits on the backdrop takes the glass card fill.** Never a thinner white. That covers Select, the selected day, "+ Log" and the setup row's ×.
4. **Card opacity is a floor.** Card opacity is not to go below 55% light / 45% dark. Blob opacities are not to rise above the table in B4. Either change needs a re-measure.

**Not a contrast issue, but wrong in the frames:**

- **The ring centre is a solid disc** (63:55 `#fbfcfb`, 63:368 `#141414`). On frost it reads as an opaque coin. Build the ring as a stroked SVG arc with no centre fill.
- **The TargetBar notch** (2px, solid card colour) can stay solid. It is a 2×6px tick.

### 2. Rollout spec

**Backdrop: fixed to the viewport, not scrolling.**

- One `position: fixed; inset: 0; z-index: -1` layer per page, behind everything, painted once.
- **Why fixed:**
  - The contrast guarantee above holds for any scroll position.
  - A scrolling backdrop runs out after one screen. In the frames the wash ends at y ≈ 1060, so a long page has plain background from Activity down.
  - A fixed layer never repaints on scroll.
- **Figma:**
  - Set the `ambient backdrop` frame to 390×844 with Scroll behaviour → Position: Fixed, in each FULL frame.
  - Below 844 the static canvas shows `--ambient-bg` only. That is expected.
- **Build as stacked `radial-gradient`s, not blurred divs.**
  - Disc radius R = 160px at 375–430 wide. Each blob's alpha falls off as `op × [0.98 at 0.52R, 0.84 at 0.76R, 0.50 at R, 0.16 at 1.24R, 0.02 at 1.48R, 0 at 1.71R]`. That curve is a σ 38 blurred disc.
  - Centres, as a % of the viewport (w × h): green (20.5%, 11.8%), carbs (94.9%, 32.0%), protein (25.6%, 68.7%), fat (94.9%, 86.5%), green (48.7%, 107.8%).
  - **768 and up:** R = `clamp(160px, 21vw, 280px)`, same % centres, same opacities.
  - No `filter: blur` and no animation, ever. The layer is static, so reduced motion needs nothing.
- **Cards get no `backdrop-filter` in the build.**
  - Measured: a 15px backdrop blur over the already-soft wash changes a card's colour by at most 1.4/255 (light) and 1.3/255 (dark).
  - The fill alone gives the frosted look and costs nothing on older phones. This settles the founder's "blur cost" item for cards.
  - Real blur is only needed where page content passes under a surface: the island, the pinned buttons, and a sticky select bar.

**Per FULL frame:**

| Frame | Changes |
|---|---|
| All six | Page fill → `--ambient-bg` + the fixed backdrop. Every Panel → glass card (`--glass-card-bg`, 1px `--glass-card-border`, radius 8). Island → glass island. Saved meals / Log food → pinned glass. Weekday labels and future numerals → text-dim (rule 1). Selected day and Select → glass-card chip (rule 3). Ring centre fill removed. |
| 32:51 Logged full | "From your coach" stays a row inside the Meals card with no fill of its own (A1). Its eyebrow uses the new muted. Its "Log" button keeps the control recipe. Copy day / Mark day complete keep the control fill (white 60% / 8%) on top of the card. |
| 32:346 Select mode | Select bar (#1a1a1a solid) → **glass card** while it is in the flow (it is, at y 393). If the build makes it sticky over content: `--glass-pinned-bg` + `--glass-blur`. "Group as meal" stays `--color-primary-fill`. |
| 32:539 First meal | The empty Meals card is a glass card. "Log your first meal" stays `--color-primary-fill`. The empty state is the frame that is most backdrop and least card, so check rule 1 on it first. |
| 32:692 Calories hidden | Re-measure reminder: glass card with the `--color-primary-dim` tint layered on top (`background: linear-gradient(var(--color-primary-dim), var(--color-primary-dim)), var(--glass-card-bg)`). Measured: text 12.77 / 9.33, muted 5.41 / 4.68 (light / dark). No colour edge, no green border (B2). |
| 32:964 Solo AI | Same as 32:51. The AI and Copy icon-only buttons in the footer are controls on a card, so they need 3:1. `--color-ai` must be measured on the card composite `#153621` (dark) / `#cdefd9` (light) before sign-off. |
| 32:1246 Light logged | Light values throughout. Log food = #14532d at 80%. |

**Sheets: stay solid.**

- Applies to Log food, Saved meals, MealSheet, New workout, Measurements, every Modal and ConfirmDialog.
- They use `--color-surface` and the shipped scrim (dim + 3px blur).
- **Why solid:**
  - A sheet sits over arbitrary content (food names, numerals), not over the smooth wash. No translucent value can guarantee 4.5:1 there.
  - Forms need the D0 ramp (control lighter than panel), and that breaks on a translucent panel.
  - The pinned buttons are a different case. They are small, carry one short label each, and are measured above at 72% / 80% with real text passing behind them. A sheet carries whole forms.
- No ambient layer inside a sheet.

**Desktop (768 / 1280 / 1512):**

- The ambient layer sits under the content area.
- The desktop top bar stays solid (`index.css:1666`: frosting it bled content and trapped the menu backdrop).
- Coach pages are out of this direction until the founder says otherwise. The roster is the reference screen, and nothing here touches it.

**Reduced transparency / Increase Contrast: one switch, back to the shipped solid design.**

- All glass values live under `:root[data-material="glass"]`. The fallback removes the attribute, so it renders the solid FULL frames exactly as they are.
- **What sets it to solid:**
  - `prefers-reduced-transparency: reduce`. Chromium only; WebKit ignores it (architecture-review.md §4).
  - `prefers-contrast: more`. Safari and WKWebView do honour this; it is iOS Increase Contrast.
  - A Capacitor read of `UIAccessibility.isReduceTransparencyEnabled` in the iOS app.
- **What solid means:**
  - No ambient layer; the page uses `--color-bg`.
  - Cards are `--color-surface` + `--color-border`.
  - The island is solid `--color-surface`.
  - Pinned buttons are 100% opaque.
  - No `backdrop-filter` anywhere.
  - Text tokens go back to the shipped values (muted #5f6469 = 5.81 on #fbfcfb, #888 = 5.20 on #141414).
- **Increase Contrast** also gets the ≥3:1 borders from the reduced transparency / contrast fix spec in this file.
- Open for PM (team-log): the Safari PWA on iPhone has no signal for Reduce Transparency at all.

### 3. Matrix to cover before "satisfied"

| Axis | Values |
|---|---|
| States | glass · solid fallback × (logged full, select mode, first meal, calories hidden, solo AI, past day, sheet open over the glass page) |
| Widths | 375, 768, 1280, 1512 |
| Themes | light, dark |
| Data | none (first meal), one meal, many (long page, scrolled to the bottom so the cards sit over the bottom green blob) |
| Scroll | top (header on the green peak) and mid-page (the Nutrition card over the pink wash) |

Each cell gets a screenshot plus the four worst-case readings: muted on a card, text-dim on the backdrop, island label, and protein bar.

### 4. Doc changes made

`docs/design-system.md`:
- "What IS wanted": the gradient line now names its two sanctioned uses.
- New **B4, the ambient layer and glass**, with the rules above.
- Glass tokens added to the colour token table.
- The ambient hues added to Deliberate literals.

Skills used: gardnr-design (`docs/design-system.md`). Figma read-only (no edits).

## Card border (2026-12-11)

Founder ask: "there's a white/grey border on the tiles, how does that look". Comparison built in Figma on page "Today – templates", to the right of the FULL frames. The FULL frames were not touched.

| Variant | Dark node | Light node |
|---|---|---|
| A · current uniform stroke (white 8% / 70%) | 78:2 | 78:1607 |
| B · top-lit gradient stroke (dark 22% → 6% at 35% → 2%; light 95% → 45% → 20%) | 78:323 | 78:1921 |
| C · no stroke | 78:644 | 78:2235 |
| D · faint hairline + bright top edge (dark 6% / top ≈15%; light 50% / top ≈95%) | 78:965 | 78:2549 |
| E · D + 0 1px 2px shadow (dark); ink 8% hairline + top white + ink shadow (light) | 78:1286 | 78:2863 |

**Measured** (luminance contrast of the 1px edge vs the backdrop 2px outside, from the Figma renders; Nutrition card on the green peak, Meals, Steps / Cardio tiles, Activity sessions):

| | Card fill vs backdrop | A top / sides / bottom | B | C | D | E |
|---|---|---|---|---|---|---|
| Dark | **1.03–1.11** | 1.07–1.25 / 1.14–1.27 / 1.14–1.25 | **1.72–2.03** / 1.08–1.21 / **1.03–1.06** | 1.00 (fill only) | 1.38–1.62 / 1.07–1.20 / 1.06–1.18 | = D |
| Light | 1.11–1.23 | 1.16–1.33 / 1.18–1.39 / 1.16–1.41 | ≈ A | 1.00 (fill only) | 1.19–1.38 / 1.16–1.35 / 1.14–1.37 | **1.00–1.17 / 1.02–1.06** |

**What it shows:**
- **Dark needs a stroke.** The card fill differs from the backdrop by only 1.03–1.11:1. With C, the Weight tile over the dark lower backdrop and the Nutrition card's left edge on the green peak disappear; the tiles become floating text.
- **A in dark is the "grey border".** A uniform 8% line on all four sides reads as an outline, not an edge. Three tiles side by side draw six parallel vertical lines in 358px, which is busy.
- **B is the most Apple-like at the top, and it fails at the bottom.** Bottom edges fall to 1.03–1.06, so tile bottoms dissolve into the dark backdrop. It is also a gradient border, which the system bans, and needs a mask or pseudo-element in CSS.
- **D keeps B's lit top (about 80% of B's top contrast) and the full silhouette**, with sides fainter than A, so the side-by-side tiles calm down. It is plain CSS.
- **E's 1px drop shadow adds nothing** on a dark backdrop (+0.03 at the bottom). In light, the ink hairline is worse than no rim: the card edge drops to the backdrop value (1.00–1.06) and the card looks like flat paper.
- **Light is fine as it is**, because the white rim is lighter than the fill and reads as a lit edge everywhere, including the pale base. D only lowers the sides a little and brightens the top, so both themes share one recipe.
- **Nested:** the Activity tiles are siblings, not nested, so they take the card edge. Meal sections inside the Meals card are rows and keep the row divider, never their own edge or frost (A1; Apple: never stack translucent on translucent).

**Recommendation (both themes = D):**

```css
:root[data-material="glass"] .panel {
  border: 1px solid var(--glass-card-border);        /* inside the box, 1px */
  border-top-color: var(--glass-card-border-top);
}
```

| | Dark | Light |
|---|---|---|
| `--glass-card-border` (left, right, bottom) | `rgba(255,255,255,.06)` | `rgba(255,255,255,.50)` |
| `--glass-card-border-top` | `rgba(255,255,255,.15)` | `rgba(255,255,255,.95)` |
| Weight / alignment | 1px, inside (CSS border) | same |
| Shadow | none | none |

- Figma equivalent (what 78:965 / 78:2549 use): solid stroke at the side value, 1px, INSIDE, plus an Inner shadow x 0, y 1, blur 0, spread 0, white 10% (dark) / 90% (light). Composite top ≈ 15% / 95%.
- Applies to every Panel and every glass-card chip (Select, selected day, "+ Log"). Island and pinned buttons keep their own border tokens.
- Solid fallback / Increase Contrast: unchanged; `--color-border` (or the ≥3:1 border under Increase Contrast), and no top colour.
- Not applied to the FULL frames. Once the founder agrees, it goes on all six.

Skills used: gardnr-design (docs/design-system.md), apple-design (§12 materials: lit top edge, no stacked translucency, prefers-contrast border), figma-use.

## Add food sheet redesign (2026-12-11)

Designer. The founder asked for a redesign of the Add food sheet after a phone screenshot of the shipped sheet on `feat/today-redesign`. **Look only** (memory `redesign_look_only`): every shipped feature stays, none is added. Figma: page "Today – templates", row "ADD FOOD · redesign (2026-12-11)" below the FULL frames. Existing frames (32:1582, 39:52 and the rest) are untouched.

### Verdict on the founder's six points

| Point | Agree? | What the redesign does |
|---|---|---|
| Search is no heavier than anything else | Yes | Food search moves to its own full-width row (350 px instead of 222), 44 tall, 16 px text, search glyph on the left (the iOS search-field convention), focused with the 2 px green ring when the sheet opens (shipped `revealWhenReady`). Meal moves to the line above it. |
| Barcode buttons on two rows in two styles | Yes | "Scan barcode" stays a muted button, paired with "Saved meals (n)" on one row (the founder's round-3 placement). "Enter barcode #" leaves its own row: it becomes a type-only control at the right end of the **Food** label line, because typing a barcode is another way to fill Food. Its field opens directly under Food. |
| Inputs are big empty boxes with no placeholders | Yes | Serving shows `100` as its placeholder, which is the truth (a blank serving saves as 100, `Log.jsx:1219, :1227`). Each macro box carries its unit inside (`kcal`, `g`), so an empty box still says what goes in it. No fake digits. Macros sit on one row of four (Calories wider), so the boxes are smaller. |
| Actions stranded mid-sheet | Yes | Cancel and Add entry move into the sheet's pinned foot. This uses the shipped `Modal` `footer` prop (`Modal.jsx`, `.modal-footer`), already used by SuggestedMealModal and CheckinQueue. Add entry is the filled one and stretches; Cancel stays ghost. |
| Quick add buried at the bottom | Yes | With the body compacted (above), Quick add's six tiles fit on the first screen at 390x844 without scrolling (budget below). It keeps its place after the form, so the form never jumps when a food is picked. |
| "cal" here, "kcal" elsewhere | Yes, but the words are marketing's | The frames show `kcal` on result rows and Quick add tiles. The diary, Today and the Saved meals detail line all say kcal. Marketing confirms the change in copy.md (keys below). |

### Feature inventory and where each feature went

From `src/pages/Log.jsx` (the `Modal` at :2515 and the functions it calls), `BarcodeScanner.jsx`, `Modal.jsx` and `utils/savedMealsTarget.js`.

| # | Shipped feature (code) | Where it lives now |
|---|---|---|
| 1 | Sheet title "Add food"; the food's name while editing (:2515) | Unchanged, header. 18 px semibold, truncates on one line |
| 2 | Close X, 44 px (Modal header) | Unchanged |
| 3 | Meal select, defaulting by the hour or to the slot tapped (:2523, `mealForHour`, `openAddFoodFor`) | First body row: "Meal" label **above** a full-width select, like every other field (label 4 px over a 44 px field). Frames 1–7, 9. *Corrected 2026-12-11 (Build QA item 1): this row first said "label to the left of the select (148 px)", the only inline label in the app.* |
| 4 | "Adding to {logged meal}" line, which replaces Meal when adding into a logged-meal container (:2517) | The same first row, so "where it goes" always sits in one place. Frame 8 |
| 5 | Food field: search by name (debounced, 2+ chars) and also the manual name (:2528, `handleFoodInput`) | Full-width row under Meal, label "Food", left search glyph, placeholder "Search a food" |
| 6 | "Food name is required." with a red border (:2539) | Under the Food field, red border on the field |
| 7 | Results list: "Searching…", "No matches. Enter it manually below.", rows of name plus `{cal} cal · {P}g P · {C}g C · {F}g F / 100g` (cal dropped when calories are hidden, P dropped at 0), max-height 244 and scrolls (:2543-2577) | Directly under Food, same content and rules. Rows are 14 px medium over 13 px muted. Frames 2, 4, 6 |
| 8 | Picking a result fills name, 100 g and macros (`selectFoodResult`) | Unchanged. Frame 3 |
| 9 | Scan barcode opens the full-screen scanner over the sheets (:2583, :2708) | "Add from" row, left half. The scanner overlay is unchanged and out of scope |
| 10 | Saved meals (n): only with saved meals, not when editing, not when adding to a logged meal; opens the Saved meals sheet aimed at this sheet's meal, and both close after a log (:2584, `logFromSaved`) | "Add from" row, right half, same rules. With none, Scan keeps its half width and the right half stays empty (frames 7–9) |
| 11 | "Enter barcode #" / "Hide barcode entry" toggle (:2591) | Right end of the Food label line. Same two labels |
| 12 | Barcode number field (numeric, autofocus, Enter submits) + Lookup, disabled while empty (:2595) | Under the Food field when open. Lookup is now **muted**, 44 px tall (the field's height, D-rules), so the sheet's one green stays Add entry. Frame 5 |
| 13 | "Product not found." / "Lookup failed.", and the fill cleared (:2611, `clearLookupFill`) | Under the barcode row; under the Add-from row when the lookup came from a scan. Frame 5 |
| 14 | Barcode hit with per-serving data: label "Servings", unit select hidden, "1 serving = {label}" (:2613, :2638) | Same, in the Serving group. Frame 5b |
| 15 | Serving amount + unit select g / oz / ml / cup / tbsp / tsp, rescaling the macros (`rescaleServing`) | Serving row: amount fills the row, unit select 96 px |
| 16 | Calories / Protein / Carbs / Fat (:2633) | One row of four with units inside; 2x2 below 360 px |
| 17 | "Calories is required." / "Calories must be a positive number." with a red border (:2640, `handleSubmit`) | Under the macro row (a 102 px cell is too narrow for the sentence), red border on Calories. Frame 4 |
| 18 | Cancel (ghost) + Add entry / Update entry (primary, loading, double-tap guard) (:2641) | Pinned footer, same variants and loading state |
| 19 | Quick add: up to 6 frequent foods, foldable heading remembered in localStorage, tile = name (truncated) + `{cal} cal · {P}g P` + green plus, 50% while pending, hidden when editing or adding to a logged meal (:2648) | After the form, behind a hairline. Heading in the A5 eyebrow style (11 px, medium, 0.08em). Tiles are 2 columns, 48 px. Folded: frame 9 |
| 20 | Re-log from a row or the long-press sheet: the sheet opens prefilled, with scaling base (`prefillFromEntry`) | Same layout as frame 3 (title "Add food", Add entry) |
| 21 | Edit: title = food, Update entry, no Saved meals, no Quick add; Scan and Enter barcode # still show (`startEdit`) | Frame 7. Nothing else is hidden or added |
| 22 | Openers: pinned Log food, slot "+ Add food to this meal", "+ Add food to {logged meal}", Re-log, Edit, first-meal button, home-screen Quick Actions `add-food` and `scan` | Unchanged. All open the same sheet |
| 23 | Toasts: "Couldn't save that food. Try again." / "Couldn't add that. Try again." | Unchanged (shipped Toast) |
| 24 | Closing resets the form, the scanner and barcode entry (`closeAddFood`); the sheet slides down; focus returns to the opener | Unchanged |
| 25 | Desktop (601+): the same sheet as a centred tile, 520 max (Modal `sheet`) | Unchanged. The layout below just has more width |

Nothing was removed. The only control that changes rank is Lookup, from primary to muted, because two filled greens in one panel breaks D3's "max one per panel".

### Spec

**Purpose.** Let a client log one food in as few taps as possible: one tap from Quick add, scan then Add entry, or search, pick, adjust the serving, then Add entry. Coaches judge compliance on this.

**Surface.** A solid sheet (B4: `--color-surface`, shipped scrim). It is never glass, even when Today is in glass mode. 92dvh on phones (`.modal-sheet.is-tall`); a centred 520 px tile at 601 px and up. The header is the shipped Modal header. The body scrolls (`overscroll-behavior: contain`, from the separate fix). The footer is pinned (Modal `footer`).

**Layout, top to bottom (390):**

```
┌──────────────────────────────────────────┐
│                 ────                     │ grab
│ Add food                              ✕  │ header 57, hairline
├──────────────────────────────────────────┤
│ Meal                                     │ 17 label line
│ [ Lunch                              ▾ ] │ 44, full width
│                                          │ 16
│ Food                    Enter barcode #  │ 17 label line
│ [ 🔍 Search a food                     ] │ 44, full width
│ ┌ results / barcode entry, when open ──┐ │ (8 gap)
│                                          │ 16
│ [ ▥ Scan barcode ] [ 🔖 Saved meals (8)] │ 30, halves
│                                          │ 16
│ Serving                                  │
│ [ 100                     ] [ g     ▾ ]  │ 65
│ Calories  Protein   Carbs     Fat        │
│ [   kcal] [    g ] [    g ] [    g ]     │ 65
│ ──────────────────────────────────────── │ 16
│ QUICK ADD ▾                              │
│ [Greek yogurt, plain +] [Chicken bre… +] │ 3 rows x 48
├──────────────────────────────────────────┤
│ [ Cancel ] [         Add entry         ] │ footer 39 + safe area
└──────────────────────────────────────────┘
```

**Tokens.**
- Surfaces: sheet `--color-surface`. Inputs, muted buttons and Quick add tiles use the control recipe (`controlStyle`, `--control-*`, D0/D1). *Corrected 2026-12-11 (Build QA item 23):* text fields and selects are **wells**, `--color-bg` (`controlStyle`, app-wide), darker than the sheet in both themes; muted buttons and Quick add tiles are **raised**, `--control-bg` (white in light, as D0 requires). The first version of this line said all controls were white in light, and the Figma frames painted fields, buttons and tiles alike in `color/s2`. The frames now use `color/bg` for fields, a new `color/control` variable (dark `#161616`, light `#ffffff`) for buttons and tiles, and `color/s2` for the ghost Cancel. The results list is `--color-bg` with `--color-border` (shipped).
- Text: labels `--text-sm` `--color-muted`. Input values `--text-body` (16 px, which also stops iOS from zooming the field) in `--color-text`. Placeholders and unit suffixes in `--color-muted`. The "Enter barcode #" control is `--text-sm` `--weight-medium` `--color-text-dim`, so it reads as a control and not a label (D2 type-only progression on hover and press). Result name `--text-base` medium. Result meta `--text-sm` muted. Tile name `--text-sm` medium. Tile meta `--text-xs` muted. Eyebrow `--text-xs` medium, uppercase, 0.08em.
- Colour: the one fill is `--color-primary-fill` with `--color-on-primary-fill` (Add entry / Update entry). Focus ring `--color-primary`, 2 px. Errors `--color-error` (border and text). The Quick add plus is `--color-primary` (shipped).
- Spacing: 4 (label to field), 8 (inside a group: field to results, tile to tile, button to button), 16 (between groups, body padding top and bottom, footer padding). Gutter 20 (shipped `.modal-sheet-body`). Radius 8 everywhere, 12 on the sheet's top corners (shipped `.sheet-panel`).
- Sizes: fields 44 tall. Add-from buttons `sm` (30, with a 44 hit area). Footer buttons `md` (39). Close 44.

**Breakpoint rules.**
- Below 360: the Add-from pair stacks (each full width), because "Scan barcode" + "Saved meals (8)" need 287 px and 320 gives 280. Macros go 2x2.
- 360 to 600: as drawn.
- 601 and up: centred tile, 480 px content. Macros stay one row (Calories 145, others 103). Quick add stays 2 columns.

### Size budget

| | 390x844 (budget) | Measured in Figma |
|---|---|---|
| Sheet (92dvh) | 776 | 776 |
| Grab + header | 69 | 69 |
| Footer (16 + 39 + 16 + 34 safe area) | 105 | 105 |
| **Body viewport** | **602** | 601 |
| Empty-state content (frame 1) | ≤ 602, Quick add fully on screen | 591 (16 + 64 + 16 + 64 + 16 + 30 + 16 + 136 + 16 + 201 + 16). 11 px spare (was 571 with the inline Meal label) |
| Results list | max 244 (shipped), so the 5th row is cut and signals that it scrolls | Figma shows 5 rows uncut. The build keeps 244 |
| Keyboard up (QWERTY 291 + accessory 44) | sheet = 844 − 68 − 336 = 440; body 291; footer 72 (no safe area) | Frame 6 |

- At 375x667 (no home indicator): body viewport 473, so Quick add's heading and first tile row show and the rest scroll.
- At 1440x780 desktop: the tile is capped at 85dvh = 663, so the body viewport is 534. The empty state scrolls about 37 px (the last tile row sits under the footer hairline). Accepted. The alternative, three Quick add columns, truncates names at about 100 px.

### States (every one drawn in dark and light at 390 unless marked)

| State | Frame (dark / light) | Notes |
|---|---|---|
| 1 Empty on open | 86:427 / 87:4 | Search focused, Quick add + Saved meals visible |
| 2 Typing, results | 86:560 / 87:137 | "Searching…" is the first row until results land (shipped) |
| 3 Food picked (also Re-log) | 86:709 / 87:286 | 150 g, macros rescaled |
| 4 Manual entry + validation error | 86:842 / 87:419 | "No matches…" row, Calories required |
| 5 Barcode entry, not found | 86:979 / 87:556 | Fill cleared, toggle reads "Hide barcode entry" |
| 5b Barcode found, per serving | 86:1118 / 87:695 | "Servings", no unit select, "1 serving = 68 g" |
| 6 Keyboard up | 86:1248 / 87:825 | Footer rides on the keyboard |
| 7 Edit entry | 86:1351 / 87:928 | Update entry, no Saved meals, no Quick add |
| 8 Adding to a logged meal | 86:1430 / 87:1007 | "Adding to Chicken rice bowl" |
| 9 Returning, Quick add folded, 0 saved meals | 86:1506 / 87:1083 | Remembered fold |
| 320 densest (barcode not found + Saved + Quick add) | 86:1590 (320x568 viewport, dark) / 87:1167 (light, sheet unrolled to show the whole scroll) | Stacked Add-from, 2x2 macros |

Not drawn, with their rule written here:
- **Loading:** "Searching…" row (frame 2's slot). Add entry shows the shipped Button spinner and is disabled. A Quick add tile is at 50% and disabled while it saves.
- **Save error:** the shipped toast. The sheet stays open with every value kept.
- **Dismissed:** the sheet slides down, the form is cleared, focus returns to the opener.
- **Scanner:** the shipped full-screen overlay. Not redesigned.

### Matrix (state x width x theme x data)

| | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| Layout | as 390; at 667 tall, Quick add scrolls in | centred tile 520 | same tile | same tile |
| Keyboard state | footer on keyboard | iPad keyboard: same rule | n/a | n/a |
| Add-from | halves | halves | halves | halves |
| Macros | 1 row | 1 row | 1 row | 1 row |

- **Themes:** dark and light are drawn for every state. Contrast was computed from `src/index.css`:

  | Pair | Dark | Light |
  |---|---|---|
  | muted label / sheet | 5.20 | 5.81 |
  | muted placeholder / input | 4.91 | 5.98 (white control) |
  | muted / results bg | 5.58 | 5.47 |
  | "Enter barcode #" (text-dim) | 11.82 | 10.30 |
  | error text / sheet | 6.66 | 6.29 |
  | white on Add entry fill | 5.02 | 7.13 |
  | focus ring / sheet | 8.08 | 6.93 |

  All clear 4.5:1 (text) and 3:1 (focus ring and borders).
- **Data:**
  - Quick add: 0 renders no section; 1 is one tile in the left column; 6 is the maximum (shipped `slice(0, 6)`).
  - Saved meals: 0 leaves Scan barcode alone in its half; 1 to 99 fit, since "(12)" adds about 10 px.
  - Results: 0 shows "No matches…"; 1 is one row; many scroll inside 244.
  - Calories hidden by the coach: result and tile meta drop kcal (shipped), and the Calories field stays (shipped, see open questions).
  - Longest copy: a 2-line result name wraps (rows are min-height, not fixed). Tile names truncate (shipped). The title truncates.
- **Glass:** never. The sheet is solid in glass mode too (B4).

### Accessibility

- **Focus order** = visual order: Close, Meal, the "Enter barcode #" button, Food, results (or barcode field, then Lookup), Scan barcode, Saved meals, Serving, unit, Calories, Protein, Carbs, Fat, Quick add heading, tiles, Cancel, Add entry.
  - The toggle sits outside the Food `<label>` (a button inside a label is invalid). Use `<label for>`.
  - On open, focus goes to Food (shipped). In edit mode, focus goes to the sheet title.
- **Keyboard:**
  - Esc closes the top sheet only (shipped focus trap).
  - Enter in the barcode field runs Lookup (shipped).
  - Arrow keys move through results if they are built as a combobox. If not, Tab works because each row is a button.
- **Screen reader:**
  - Food is `role="combobox"`, `aria-expanded`, `aria-controls` pointing at the results list.
  - The results count and "Searching…" go in a polite live region.
  - Errors use `aria-invalid` + `aria-describedby`; lookup errors use `role="alert"`.
  - Quick add tile label: "Add {food}, {kcal} kcal" (shipped "Add {food}" plus the figure).
  - The disclosure keeps `aria-expanded`.
  - Saved meals keeps `aria-haspopup="dialog"`.
  - Unit suffixes are `aria-hidden`; the field label carries the unit ("Calories, kcal").
- **Failed submit:** focus moves to the first invalid field (Food, then Calories). This is an a11y correction (WCAG 3.3.1 pattern, ui-ux-pro-max `focus-management`), not a feature. The PM can veto it.
- **Targets:** every control has a 44 px hit area (sm buttons and the type-only toggle extend invisibly).
- **Motion:** the shipped sheet rise and fall, zeroed under reduced motion (index.css global rule). Results appear in place with no animation. The Quick add fold uses the shipped `Reveal`, which honours reduced motion.

### Copy keys (marketing fills copy.md; I own placement and length)

Lengths are for 320, the tightest width.

| Key | Shipped text | Max length |
|---|---|---|
| `addFood.title` | Add food | 22 (truncates) |
| `addFood.meal.label` | Meal | 6 |
| `addFood.addingTo` | Adding to {name} | name truncates |
| `addFood.food.label` | Food | 8 |
| `addFood.food.placeholder` | Search a food | 24 |
| `addFood.barcode.open` / `.close` | Enter barcode # / Hide barcode entry | 20 (shares the line with the Food label) |
| `addFood.barcode.placeholder` | Enter barcode number | 22 |
| `addFood.barcode.lookup` | Lookup | 8 |
| `addFood.scan` | Scan barcode | 16 |
| `addFood.savedMeals` | Saved meals ({n}) | 14 + count |
| `addFood.serving` / `.servings` | Serving / Servings | 10 |
| `addFood.servingNote` | 1 serving = {label} | one line, wraps |
| `addFood.macro.*` | Calories, Protein, Carbs, Fat | 9 |
| `addFood.unit.kcal` / `.g` | kcal / g | 4 |
| `addFood.results.searching` / `.none` | Searching… / No matches. Enter it manually below. | 48, wraps |
| `addFood.result.meta` | `{kcal} kcal · {P}g P · {C}g C · {F}g F / 100g` | 1 line at 390, wraps at 320 |
| `addFood.quickAdd.heading` | QUICK ADD | 14 |
| `addFood.quickAdd.meta` | `{kcal} kcal · {P}g P` | 20 |
| `addFood.cancel` | Cancel | 10 |
| `addFood.submit` / `.update` | Add entry / Update entry | 18 |
| `addFood.error.*` | Food name is required. / Calories is required. / Calories must be a positive number. / Product not found. / Lookup failed. | 1–2 lines |

"cal" → "kcal" in `addFood.result.meta` and `addFood.quickAdd.meta` is the one wording change the frames show. Marketing decides.

### Decisions and reasons

1. **Search full width, Meal on its own line above it.** Search is the main path after Quick add, and a 222 px field next to a select read as one of two equal fields. Meal-first matches the food-logging convention (MyFitnessPal and Lose It open on the meal) and gives "Adding to {meal}" the same slot.
2. **"Enter barcode #" on the Food label line, not its own row.** It fills Food, so it belongs to Food. This removes the second barcode row without adding a third button to the Add-from row, which would not fit 390 (about 405 px of labels in 350). The round-3 founder placement of Scan + Saved meals side by side is kept exactly.
3. **Units inside the macro boxes, `100` as Serving's placeholder.** These say what goes in each box using only true values. A "0" placeholder would look like a value and contradict "Calories is required."
4. **Macros on one row.** This saves 73 px, which is what puts Quick add on the first screen. F2 holds: the four are still one group.
5. **Pinned footer.** Add entry is reachable in every state, including with the keyboard up. It reuses the shipped Modal footer and adds no new component.
6. **Quick add stays after the form.** Putting it above the form would make the form jump on every pick. The budget gets it on screen without moving it.
7. **Lookup demoted to muted.** One filled green per panel (D3).
8. **Quick add tiles are muted Buttons**, not hand-rolled boxes (D2 "A control is a Button"). They gain hover and press for free.

### Open questions (also in team-log.md)

- **Founder / PM · Quick add logs to the hour's meal, not the sheet's Meal** (`quickAddFood`, `Log.jsx:723` uses `mealForHour`). With Meal now the first thing in the sheet, a client who sets Dinner and taps a tile at 12:40 gets it in Lunch. The code comment says "into this sheet's meal", so this is probably a bug. But changing it is behaviour, so it needs your scope call. Not drawn as changed.
- **Founder · "Enter barcode #" moves** from its own row to the Food label line. This is a placement change to something drawn in round 3, so please OK it.
- **Architect · keyboard.** Frame 6 needs the sheet's bottom to follow `visualViewport` while the keyboard is up, so the footer sits on the keyboard. There is no `@capacitor/keyboard` and `contentInset` is `never`, so a fixed 92dvh sheet leaves the footer under the keyboard today. Please confirm the approach (a `--kb-inset` var from `visualViewport`, the same signal `useKeyboardOpen` already reads).
- **PM · calories hidden.** The Calories field stays visible and required when the coach hides calories (shipped). Out of scope; noted for after the redesign, next to the burned-kcal question.
- **Marketing · "cal" → "kcal"** in result rows and Quick add tiles.

Skills used:
- gardnr-design (docs/design-system.md, read in full incl. B4)
- figma-use
- apple-design (sheets, 44 pt targets, keyboard avoidance; its translucent-sheet advice is rejected by B4)
- ui-ux-pro-max §8 Forms & Feedback (visible labels, error under the field, focus-management, input height ≥ 44, keep input on error)

## Build QA (2026-12-11)

Designer. A consistency pass on the running build (`feat/today-redesign`, localhost:5200, seeded client b.osei, Wed Dec 9 logged, Fri Dec 11 empty). The founder found the Add food "Meal" label inline while every other field has its label above. My own verdict drew it that way (feature table row 3), the engineer built it faithfully, and the build-vs-Figma review could not catch it because Figma was wrong too. This pass checks the sheets **against each other and against `docs/design-system.md`**, not against Figma.

**How it was measured.** Playwright (`channel: 'chromium'`) captured 126 screenshots: the page (empty, logged, select mode and its three sub-menus), Add food (empty, results, error), Saved meals (from the page, from Add food, picker, rename), Copy from another day (open, entries, selected, no entries), and the Workout, Steps, Weight and Measurements sheets. Each was taken at 390x844 and 320x568, plus 1512x982 for the page, in dark and light. The same run dumped every field's label placement, box, fill, radius and font, and every button's box and fill (`measures.json`). Script, shots and JSON are in `/private/tmp/claude-501/s/133662375470/scratchpad/today/qa/` (`qa.mjs`, `shots/`, `measures.json`); the scratchpad can be cleared, so rerun `qa.mjs` to regenerate. Shot names below are relative to `shots/`. Solo vs coached: only the coached seed account was reachable, so the solo diary footer (AI button) is not covered.

Severity: **High** = breaks a design-system rule or a 44 px target, visible to the founder in one glance. **Medium** = a visible inconsistency between sibling surfaces. **Low** = a polish or wording mismatch.

| # | Surface · state | Inconsistency (evidence) | Exact fix | Sev | In my frames? |
|---|---|---|---|---|---|
| 1 | Add food · every state, every width | "Meal" sits to the left of a 148 px select; every other field in every sheet has its label above (`measures.json`: Meal `placement: left`; Food, Serving, macros, Workout, Steps, Measurements, Copy `above`). `light-390-af-1-empty.png`, `dark-1512-af-1-empty.png` | `src/pages/today.css:333-334`: `.af-meal { display: flex; flex-direction: column; gap: var(--space-4); }` and drop the 148 px width so the select is full width (`.af-meal .af-meal-select { width: 100%; }`). Markup already uses `<label for>`. Body grows 20 px; the empty state still fits (591 of 602). | High | **Yes** (row 3 + all 20 frames). Fixed in Figma. |
| 2 | Workout, Steps, Weight, Measurements, select-bar name fields · open | Fields are 42 px; Add food's are 44 px (`.af-input` sets 44). Same `controlStyle`, two heights. `dark-390-workout.png` vs `dark-390-af-1-empty.png` | One height app-wide: add `minHeight: 44` to `controlStyle` (`src/components/ui/controlStyle.js`) and delete the local 44 px override in `today.css:323-326`. 44 is also the touch floor. | Medium | No (not drawn) |
| 3 | All form sheets · action row | Four patterns for one job. Add food: pinned Modal `footer`, `md` 39 px, ghost Cancel + stretched primary. Workout, Measurements: inline `sm` 30 px, right-aligned Cancel + primary. Steps, Weight: inline `sm`, Delete left, primary right, no Cancel. Copy: `md` full-width primary inside the body. D: "`md` for the one submit of a form or dialog"; four sheets submit with `sm`. The inline rows sit 16 px from the bottom edge with no safe-area inset. `light-390-weight.png`, `light-390-workout.png`, `dark-390-meas.png`, `dark-390-copy-3-selected.png` | Every form sheet uses the `Modal` `footer` prop, as Add food does: `md` buttons, primary `flex: 1`. Workout and Measurements: ghost Cancel + primary. Steps and Weight: `danger` Delete (when a record exists) + primary. Copy: footer appears when ≥1 row is selected, holding the primary. `Log.jsx:2957-2965, 2981-2984, 3002-3005, 3023-3026, 2926-2930`. | High | No |
| 4 | All form sheets · submit labels | Verbs differ: "Add entry"/"Update entry", "Log session"/"Update session", "Log steps"/"Update", "Log weight"/"Update", "Log measurements"/"Update", "Add 1 item to today". The page button that opens Add food says "Log food". | Words are marketing's. Placement ask: one verb family across sheets ("Log {thing}" to create, "Update {thing}" to edit), and "Add entry" is the outlier against "Log food". Keys: `addFood.submit`, `addFood.update`, workout/steps/weight/measurements submit keys. | Medium | Partly: my Add food frames kept "Add entry" without checking the siblings |
| 5 | Saved meals · both entry points | Meta says "443 cal"; Add food tiles, the diary, Today and Copy all say kcal. `light-390-saved-3-picker.png` | `Log.jsx:2784, 2838`: `` ` · ${…} kcal` ``. Marketing already agreed kcal for Add food. | Medium | No (I listed the Saved meals line as kcal without checking it) |
| 6 | Copy from another day · entries | Macro line "P: 33g · C: 44g · F: 15g"; the diary, Saved meals and Add food use "33g P · 44g C · 15g F". `dark-390-copy-3-selected.png` | `Log.jsx:2920`: `{e.protein}g P · {e.carbs}g C · {e.fat}g F` | Low | No |
| 7 | Workout, Steps, Measurements · open | Units in parentheses in the label ("Duration (min)", "Distance (mi)", "Neck (in)"); Add food puts the unit inside the box (`kcal`, `g`). "Calories burned" has no unit at all. At 320 the Workout labels wrap to two lines and the three fields no longer align (Avg heart rate sits 38 px higher). `dark-320-workout.png`, `dark-390-meas.png` | Reuse `.af-unit-box` + `.af-unit-suffix` (`min`, `kcal`, `bpm`, `mi`, `in`/`cm`) with the unit `aria-hidden` and in the field's `aria-label`; labels lose the parentheses. Give the Workout row `align-items: end` so a wrapped label never shifts a field. | Medium | No |
| 8 | Weight · open | The only field in the app with no visible label (`aria-label="Weight"` only, `Log.jsx:2996`); its unit select is 80 px where Serving's is 96. `light-390-weight.png` | `fieldLabel('Weight', …)` with the Serving row layout: amount fills, unit select 96 px (`.af-serving` pattern). The "Weighed 7:15 AM" line stays above as the sheet's note. | Medium | No |
| 9 | Measurements · open | Unit toggle is hand-rolled (`pillBtnStyle`, 24 px tall, 11 px/600, radius 8): under 44 px, not a `Button`/`Pill` (D2), and the selected unit is filled green next to the filled "Log measurements", two greens in one panel (D3). "Unit:" is an inline label with a colon. `dark-390-meas.png` | Replace with a labelled unit select like Serving and Weight (`fieldLabel('Unit', <WheelSelect>)`, 96 px), on the first row. `Log.jsx:3012-3017`. | High | No |
| 10 | Measurements · open | Placeholder is an em dash "—" in six empty boxes (rejected pattern 0; the page itself uses "–" only for a skipped value). Grid gap is 10 px and the stack gap 12 px, off the 8/16 rhythm. The sheet is `tall` (92dvh), so ~700 px of empty sheet sits under the form. `dark-390-meas.png` | No placeholder (the unit suffix from item 7 says what goes in). `gap: var(--space-8)` in the grid, `var(--space-16)` between groups (`Log.jsx:3011, 3018`). Drop `tall` on this Modal (`Log.jsx:3010`). | Medium | No |
| 11 | Page · select mode, Move to…; diary row Move; "or into:" | Meal chips are hand-rolled (`pillBtnStyle`: 24 px, radius 8, 11 px/600) and "Back" is an 18 px green text link; the Saved meals "Log to:" picker does the same job with `Pill` (30 px, 999 px). "Move to:" is `--text-xs`, "Log to:" `--text-sm`. `light-390-select-2-move.png` vs `light-390-saved-3-picker.png` | Use `Pill` for the meal chips and a muted `sm` Button for Back (as the Save and Group menus already do). Prompt text `--text-sm` muted. `Log.jsx:1952-1955, 2027-2030, 2220-2225, 2246-2250`. | High (24 px targets) | No |
| 12 | Page · select mode, Save as meal / Group as new meal | Name fields have a placeholder only ("Name this meal") where every other field has a label above; a 42 px field sits on one row with 30 px buttons (D: a button beside a field takes the field's height). `light-390-select-3-save.png` | `fieldLabel('Meal name', input)`, then the buttons on their own row under it (`sm`), or keep them beside it at 44 px. `Log.jsx:2213-2218, 2238-2242`. | Medium | No |
| 13 | Page · select mode, actions | Delete is `muted` (`Log.jsx:2265`); Steps and Weight's Delete is `danger`. The mixed-meal error is `--text-xs` (`:2232`); Add food's errors are `--text-sm`. | `variant="danger"`; error `fontSize: var(--text-sm)` (or the `.af-error` class). | Low | No |
| 14 | Page · select mode, bar head | "Select all" and the move menu's "Back" are green type-only links; the Nutrition head's "Cancel" next to them is the grey type-only progression (D2: faint → dim → text). `light-390-select-2-move.png` | `.select-bar-all` and Back use the `.diary-add` grey progression, no `--color-primary` (`selectLinkStyle`, `Log.jsx:1708-1711`). | Low | No |
| 15 | Saved meals · rename, delete | Rename and delete hit areas are 28x24 (`measures.json`), under 44; the page rows' actions are 44 (`moreBtnStyle`). The rename field is 30 px tall at `--text-sm` with 4/8 padding, the only shrunken field in the app. `light-390-saved-4-rename.png` | Give `.saved-icon` a 44 px hit area (an `::after` inset, as `.af-from-btn` does). Rename input: plain `controlStyle` (44 px, `--text-body`), no padding override (`Log.jsx:2832`). | High (targets) | No |
| 16 | Copy from another day · entries | "Select all" is a ghost `sm` button (30 px) bottom-aligned beside the 44 px Day field; the select bar's "Select all" is a type-only control. Same action, two styles. `dark-390-copy-2-entries.png` | Make it the type-only `.diary-add` control at the right end of a list head line above the rows (the Add food "Enter barcode #" pattern), out of the field's row. `Log.jsx:2887-2895`. | Medium | No |
| 17 | Copy · no entries; Saved meals · none; Activity · none | Three empty lines, three styles: "No entries for this day." `--text-sm`; "No saved meals yet…" `--text-base`; "No workouts yet." in a card. `dark-390-copy-4-noentries.png` | In-sheet empty line = `--text-base` `--color-muted`, `margin: 0`, where the list would start (match Saved meals). `Log.jsx:2898`. | Low | No |
| 18 | Page · empty day that is not today | "Nothing logged yet today" is hardcoded (`Log.jsx:2275`), so a past empty day says "today". Read from code; the seed has no past empty day in view. | Marketing: a day-neutral line ("Nothing logged yet") or the day's name. Key `today.empty.title`. | Low | No |
| 19 | Add food · light | Figma painted fields, Add-from buttons and tiles all in `color/s2` (`#eef0ee`), and the ghost Cancel in the sheet colour. The build has grey wells (`#f4f5f4`), white raised buttons and tiles (`#ffffff`), and an `#eef0ee` ghost Cancel. | Design-side only: frames corrected (see the call in item 23). | Medium | **Yes**. Fixed in Figma. |
| 20 | Workout, Steps, Weight, Measurements, Saved meals, Copy · 1512 | Same findings as 2, 3, 7-10, 15, 16 inside the centred 520 px tile; nothing width-specific beyond them. `dark-1512-*.png`, `light-1512-*.png` | As above. | n/a | n/a |
| 21 | Page · all states | Section heads, eyebrows ("BREAKFAST", tile labels), "+ Log" chips (30 px, same style on Activity and Measurements), card radius 8 and the 8/16 page rhythm are consistent at 390, 320 and 1512 in both themes. `dark-390-page-logged.png`, `light-390-page-empty.png` | None. | Pass | n/a |
| 22 | Add food · all states | Apart from item 1: one primary per panel (Lookup is muted), 44 px fields, 16 px values, eyebrow on Quick add, errors under the field, kcal everywhere, footer pattern. | None. | Pass | n/a |
| 23 | Light-mode field colour · every sheet | **The call: keep grey.** Text fields and selects are wells on `--color-bg` (`controlStyle`, `#f4f5f4` light / `#0a0a0a` dark); buttons and tiles are raised on `--control-bg` (`#ffffff` / `#161616`). Reasons: (a) the dark theme already draws fields darker than the sheet, so grey makes light match dark; (b) `controlStyle` is the one field style across ClientView, Profile and every sheet, so white here would make Today's sheets the odd ones out; (c) a white field on the `#fbfcfb` sheet is 1.01:1 against its surround, identified by a hairline only, and becomes the same white box as the "Scan barcode" button beside it, so "type here" and "press this" stop looking different. D0's "raised control is lighter" is about things you press; a field is a thing you fill. | Build: no change. Figma: done (fields `color/bg`, buttons and tiles new `color/control`, ghost `color/s2`). Doc: add one line to D0 in `docs/design-system.md` ("Fields are wells: `--color-bg`, darker than the panel in both themes; only pressable controls take `--control-bg`"). I have not edited the doc in this pass. | Medium | **Yes** (my verdict claimed white controls in light) |

**Fix order for the engineer:** 1, 3, 9, 11, 15 (High), then 2, 5, 7, 8, 10, 12, 16, then the Lows. Items 4 and 18 go to marketing first.

**Already in my own frames (so the design side learns):** item 1 (Meal inline, verdict row 3 and all 20 Add food frames), item 19 and the verdict's tokens line (fields and buttons drawn as one fill; light fields drawn white in my reasoning), and item 4 in part (I kept "Add entry" without comparing the other sheets' verbs). Items 2, 3, 5-18 were never in the Add food frames: those sheets were outside the redesign's scope, and I never put Add food next to them.

**Figma changes (page 5:2, row "ADD FOOD · redesign"):**
- Meal row is now vertical, 4 px gap, select full width, in all 20 frames that have it: 86:444, 87:21, 86:577, 87:154, 86:726, 87:303, 86:859, 87:436, 86:996, 87:573, 86:1135, 87:712, 86:1275, 87:852, 86:1368, 87:945, 86:1523, 87:1100, 86:1607, 87:1184. Frames 8 (86:1430, 87:1007) show "Adding to {meal}" in that slot and are unchanged.
- Fills in all 22 frames (86:427, 87:4, 86:560, 87:137, 86:709, 87:286, 86:842, 87:419, 86:979, 87:556, 86:1118, 87:695, 86:1248, 87:825, 86:1351, 87:928, 86:1430, 87:1007, 86:1506, 87:1083, 86:1590, 87:1167): every `input` bound to `color/bg`, every `btn/*` except Add entry / Update entry and every `tile/*` bound to the new `color/control`, `btn/Cancel` bound to `color/s2`.
- New variables: `color/control` in "Gardnr tokens · Dark" (VariableID:96:2, `#161616`) and "Gardnr tokens · Light" (VariableID:96:3, `#ffffff`).

**What let the Meal label through, and what I check from now on.** I reviewed the sheet only against my own frames and the spec, so an error in the frames was invisible by construction, and I never laid the new sheet beside its siblings. From now on, before any "satisfied" and before the founder sees a build, I run this cross-surface pass: every form field's label placement, field and button heights, button variants and the sheet header/footer pattern, compared across every sheet the feature touches and the app's existing sheets, with the measurement dump (`qa.mjs`), not only a frame-by-frame compare.

Skills used: gardnr-design (`docs/design-system.md`, D0-D6, E, F, spacing and radius), figma-use + figma-generate-design (frame edits), webapp-testing pattern via Playwright (capture run delegated to a Sonnet IC).

## Re-check (2026-12-11)

Designer. Checked the engineer's fixes (e7d76bf..4f72a23) and marketing's copy on the running build (localhost:5200, local Supabase, b.osei, Wed Dec 9 logged, Fri Dec 11 empty). I re-ran `qa.mjs` unchanged except for the output folder: 132 shots, 0 failures. Each surface was shot at 390x844, 320x568 and 1512x982 in dark and light, and the measurement dump was taken again. Folder: `/private/tmp/claude-501/s/133662375470/scratchpad/today/qa/recheck/` (`shots/`, `measures.json`, `extra/` for the no-entries day and the 320 "Update" fit, `shots-fix/` for the Saved meals re-shoot after my fix).

**Verdict: PASS.** I fixed the one new regression and one broken test myself. Three Lows are left for the engineer. None of them blocks.

### Build QA items

| # | Status | Evidence |
|---|---|---|
| 1 | Fixed | Meal label sits `above` a 44 px full-width select at all 3 widths, both themes (`measures.json`, `dark-390-af-1-empty.png`) |
| 2 | Fixed | Every field in every sheet is 44 tall: Meal, Food, Serving, macros, Workout x4, Steps x2, Weight + unit, Measurements x7, Copy Day, Meal name, rename |
| 3 | Fixed | Workout, Steps, Weight, Measurements, Copy and Add food all use the Modal footer: 72 px, padding 16/20 + safe area, `md` 39 px buttons, primary stretches. Cancel is ghost; Delete is `danger` (neutral at rest, red on press, D table) |
| 4 | Fixed | Log/Update {thing}: "Log food", "Log workout", "Update steps", "Update weight", "Log measurements". Copy says "Log 1 item" / "Log 1 item to Wed, Dec 9" and fits at 320 (`light-320-copy-5-pastday.png`) |
| 5 | Fixed | Saved meals meta uses kcal |
| 6 | Fixed | Copy macro line is "33g P · 45g C · 15g F" |
| 7 | Fixed | Units sit inside the box (min, kcal, bpm, mi, in/cm). Labels have no parentheses. At 320 "Calories burned" wraps and the three fields still share one baseline (`light-320-workout.png`) |
| 8 | Fixed | Weight has a visible label; unit select is 96 px (`light-390-weight.png`) |
| 9 | Fixed | Measurements unit is a labelled 96 px select; no green chip |
| 10 | Fixed | No em-dash placeholders. Gaps are 8 in the grid and 16 between groups. The sheet is sized to its form (485 px tall at 1512, `light-1512-meas.png`) |
| 11 | Fixed | Move to / Log to / or into chips are `Pill` (30 px, 999 radius). Back is a muted `sm` Button. Prompts are `--text-sm` |
| 12 | Fixed | "Meal name" label sits above a 44 px field; buttons are on their own row (`dark-390-select-3-save.png`) |
| 13 | Fixed | Select-mode Delete is `danger`; the mixed-meal error uses `.af-error` |
| 14 | Fixed | Select all is grey (172/172/172 dark), the same progression as Cancel beside it |
| 15 | Fixed | Rename and delete are 44x44; the rename field is plain `controlStyle` |
| 16 | Fixed | Copy "Select all" is type-only, at the right end of a head line above the rows, 44 px press area |
| 17 | Fixed | No-entries line is 14 px, muted, margin 0 (`extra/*-320-copy-noentries.png`) |
| 18 | Fixed (unit test only) | `emptyDayTitle` returns "Nothing logged on {dayTitle}" for a past day; the seed has no past empty day in view. Today still reads "Nothing logged yet today" (`dark-390-page-empty.png`) |
| 19 | n/a | Figma only, done earlier |
| 20 | Fixed | 1512 has nothing beyond the items above |
| 21, 22 | Pass | Unchanged |
| 23 | Done | I added the "Fields are wells" line under D0 in `docs/design-system.md` in this pass |

### The engineer's three deviations

- **Profile DOB stays 30 px: accept.** It shares a row with 30 px Pills, and D says a field beside a button takes one height. Profile is outside this redesign. It goes on the Profile page's own backlog, not this branch.
- **Select-mode placeholders dropped: accept, and I prefer it.** A placeholder that repeats the label is noise. No other field in the Today sheets has one, apart from Add food's "Search a food", which carries an instruction.
- **Weight's unit select has no visible label, like Serving's: accept.** A unit select directly beside its amount reads as that amount's unit. It keeps `aria-label="Unit"`, and it bottom-aligns to the field (`.af-serving`, `align-items: flex-end`). Measurements is the one place the unit select gets a visible "Unit" label, which is correct there: it stands alone on its row and governs six fields.

### New in this pass

| # | Surface | Finding | Fix | Sev | Who |
|---|---|---|---|---|---|
| R1 | Saved meals · 390 and 320, both entry points | The 44 px icons (item 15) narrowed the text column, so the meta broke inside a figure ("44g / C"). Seen in `shots/light-390-saved-3-picker.png` | Non-breaking spaces inside each figure ("1 item", "443 kcal", "33g P"), `Log.jsx:2806, 2860`. Re-shot: lines now break only after a "·" (`shots-fix/light-390-saved-3-picker.png`, `shots-fix/dark-320-saved-3-picker.png`) | Medium | **Fixed, ddd208b** |
| R2 | Tests | 4f72a23 shortened `measurements.update` to "Update" and broke `todaySheetCopy.test.js` (`/^Update /`): 1 failed of 1158 | The assertion accepts the bare fallback: `/^Update( \|$)/` | n/a | **Fixed, 161268b** |
| R3 | Page · select mode, Move to… | Back is inline after the five round Pills, so it reads as a sixth destination. In Save and Group, Back sits on its own button row (`light-390-select-2-move.png`) | Wrap the Pills in their own flex row and put Back in a row under it, matching Save/Group (`Log.jsx`, the `moveMenu` branch) | Low | Engineer |
| R4 | Page · select bar head | `.select-bar-all` keeps `min-height: 32px` (`today.css:270`), under the 44 floor; Copy's Select all is 44 | `min-height: 44px; margin: calc(-1 * var(--space-6)) 0;` so the press area grows without moving the head line | Low | Engineer |
| R5 | Saved meals · dark | The rename pencil is `--color-faint` (#555 on #141414, about 2.5:1), under the 1.4.11 3:1 floor for a meaningful icon. This comes from the app-wide `.ds-iconbtn` default, not from this branch | System-level: give `.ds-iconbtn` `--color-muted` at rest, or keep faint and accept it as decorative. Not for this branch. Logged for the next design-system pass | Low | Designer (system) |

**Accepted as marketing's call:** the Measurements edit label is the bare "Update" (Cancel + "Update measurements" overflowed at 320 by 10 px). It is the one edit label without its noun. It fits at 182 px with room to spare (`extra/*-320-meas-update-label.png`), and the sheet title says "Measurements" directly above it.

**Cross-sheet consistency (fresh pass):** every field has its label above, except Serving's and Weight's units (see the deviations) and the in-place Saved meals rename (aria-label, an edit in place, accepted). Every field is 44 px. Every form sheet has the same 72 px footer with 39 px `md` buttons. Every in-sheet chip is a 30 px Pill. Every type-only control uses the grey progression. Units sit inside the box everywhere. Macro lines read "Ng P · Ng C · Ng F" and energy reads kcal across the diary, Add food, Saved meals and Copy. Gaps follow the 8/16 rhythm. Nothing else is new.

Skills used: gardnr-design (`docs/design-system.md` D0-D2, button table), webapp-testing pattern via Playwright (`qa.mjs` re-run).
