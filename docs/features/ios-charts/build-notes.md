# iOS charts: build notes

Founder decision, Dec 15: Apple-style charts in the iOS app only. Keep
chart.js and restyle it to Swift Charts / Health conventions; no native
Swift Charts layer (architect + designer: a UIKit layer over the WebView
lags on scroll, cannot be blurred by the glass island or sheets, and cannot
ride the tab slide). Web, PWA and mobile web are unchanged. Lean process:
built, tested and committed locally; designer review next.

## What was built

The four Progress charts (calories, cardio, steps bars; weight line with the
premium 7-day average) render through `ScrubChart` when `isNativeApp()`.
Everywhere else Dashboard renders the same `<Bar>` / `<Line>` with the same
options as before.

On iOS:
1. **Scrub.** Press and hold (180 ms) or drag sideways (8 px, more across than
   down) to scrub. A 1px rule in the page's muted ink follows the finger,
   snapping to the nearest LOGGED day (empty days are skipped, as Health does).
   The value and date show in a fixed-height readout row above the plot.
   Release clears it. Selection haptics: start on the first pick, changed per
   day crossed, end on release. A vertical swipe is left to the page
   (`touch-action: pan-y`); once a scrub has started, a non-passive
   `touchmove` holds the page still.
2. **Value axis on the right**, at most 4 ticks, muted ink.
3. **Faint solid horizontal rules only**; no x gridlines, no axis lines.
4. **Bars rounded at the top only** (`borderSkipped: 'bottom'`; 6px on W/Y's
   wide bars, 4px on M's narrow ones). Applied to a copy of the dataset, so
   `metricBarData` (shared with web and the coach view) is untouched.
5. **Inter** for axis and legend text, at `--text-xs` (11px).
6. **Range change** eases over `DUR_ENTER` (280 ms) on the house curve
   (`EASE_GLIDE`, solved and registered with chart.js as `gardnrGlide`). Only
   the range update eases: the first draw and ordinary re-renders are instant.
   Reduce Motion (OS or the in-app override): no animation at all.
7. **VoiceOver**: the canvas keeps `role="img"` and gets a figures-only label,
   e.g. "Weight, last 30 days, 72.2 to 70.4 kg, 27 weigh-ins", "Steps, last 30
   days, average 9,409, 27 days logged". Year counts months. The readout row is
   `aria-hidden` (the label already carries the figures).

Kept as they were: per-metric colours, "Color bars by target" grading and its
target line, weight colour (line green, trend mark grey), the 7-day average
(dropped on Y), the single-weigh-in case (no chart, row not pressable), empty
states, light/dark and glass ink (`useChartInk`).

## Files

- `src/utils/progressChartOptions.js` (new): the web options, moved verbatim
  out of Dashboard. Frozen.
- `src/utils/progressChartOptions.test.js` (new): pins the web options object.
- `src/utils/iosChart.js` (new): iOS options builder, bar-top data copy, house
  curve, scrub picker and intent, readout and VoiceOver text, the rule plugin.
- `src/utils/iosChart.test.js` (new)
- `src/components/ScrubChart.jsx` (new): the iOS chart, readout and gesture.
- `src/components/ScrubChart.test.jsx` (new): gesture wiring (drag, hold,
  vertical swipe, haptics order, aria label).
- `src/pages/Dashboard.jsx`: web options come from the frozen builder; the four
  charts pick `ScrubChart` on native.
- `src/pages/progress.css`: `.ios-chart*` rules (tokens only).

## Tests and build

- `npx vitest run`: 114 files, 1474 passed, 2 skipped (new: 34 tests across
  the three new test files).
- `npx eslint` on the changed files: clean (one pre-existing
  `react-hooks/exhaustive-deps` warning in Dashboard, not from this change).
- `npm run build`: passes.

## Verified

- WebKit (Playwright) at 375, light and dark, native forced in the script only
  (`window.CapacitorCustomPlatform = { name: 'ios' }` via `addInitScript`):
  all four charts at rest and mid-scrub; readout clears on release; no page
  errors. Screenshots in `scratchpad/charts-ios/ios-*.png`.
- Web unchanged: same script without the flag, `web-*.png` (legend on top,
  y-title on the left, chart.js tooltip, no aria label: as before).
- Range change: 18 distinct canvas frames for M to W with motion, 1 frame under
  Reduce Motion.
- No plot shift between idle and scrubbing (measured 0px after a fix: the
  readout row is a fixed height, not a minimum).
- iOS simulator (iPhone 18 Pro, light): Steps and Weight charts, press-and-hold
  scrub shows the rule and readout, release clears; a vertical swipe starting
  on the chart scrolls the page.

## Not verified

- Haptics: the simulator has no haptic engine. Call order is covered by the
  component test; feel it on a real phone (real-phone pass list).
- A sideways drag on the simulator: axe can only press and release, not move.
  The drag path is covered by WebKit (mouse) and the component test (touch).
- Dark mode on the simulator (checked in WebKit only).
- VoiceOver reading the label aloud on a device.

## Deviations (for the designer)

- **No rotated y-axis title on iOS.** The unit moves to a small caption above
  the right-hand axis ("kcal", "min", "steps", "kg"), which is where Swift
  Charts puts it. The metric is named by the row. Web keeps its titles.
- **Legend below the plot**, start-aligned, small circles; hidden when there is
  one series (the row already names it).
- **Readout is a fixed row above the plot, left-aligned**, not a callout that
  follows the finger. Calmer, never collides with the axis, no layout jump.
- **Year readout says what the point is**: "Nov · daily average" (bars),
  "Nov · average" (weight), so a monthly mean never reads as a day. Wording is
  mine; marketing may want to own it.
- **Duration 280 ms** (`DUR_ENTER`, the house "content in" token) rather than a
  new 250 ms literal.
- **Own picker instead of chart.js `interaction: index`.** chart.js would land
  on empty days through the target line's points; the picker skips them.
  Same behaviour as the brief (nearest along x, no intersect needed).
- The rule draws behind the bars (on top of nothing) and, on weight, the chosen
  weigh-in gets a 5px dot.

## Go-live checklist

- Designer review: 375 light/dark, sim, both charts types, Reduce Motion.
- Real-phone pass: haptics feel, drag versus scroll, VoiceOver label.
- No migrations, no functions. Ships with the next app build.
