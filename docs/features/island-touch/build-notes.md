# Island touch: build notes

Founder ask, 2026-12-15 (chosen option): "While your finger is on the bar, the
highlight turns into clear glass and swells (like the new switch knob). You can
slide it across tabs and it settles on the tab you let go on."

Branch `feat/head-utils-match`, committed locally. Not pushed, not deployed.

## What was built

- **Press.** A finger (or mouse) down anywhere on the bar sets `.is-pressed`
  on the bar. The lens turns from the tinted green to clear glass and swells,
  150ms ease-out. Release settles it back on the fill's 260ms glide curve.
- **Drag.** More than 8px sideways turns the press into a drag (`.is-dragging`).
  The bar then captures the pointer. The lens is centred under the finger,
  clamped between the first and last tab's resting spots. The tab under the
  lens takes the selected ink (colour and weight). `aria-current` stays on the
  page that is actually open until release.
- **Release.** The lens settles on the nearest tab and the app goes there. The
  route change gives it the usual glide and stretch. If the release is on the
  tab it started from, it glides back and replays the stretch (only if the
  lens moved more than 4px, so an end tab dragged outward does not wobble).
  The click the release may still fire on the link is swallowed.
- **Cancel** (the system takes the touch): settle back, no navigation.
- **Tap.** A press that does not slide stays the tab link's own click. So a tap
  on another tab is today's glide and stretch plus the brief glass. Re-tapping
  the open tab does exactly what it did before: the link's same-page click.
  There is no scroll-to-top today, and none was added.
- **Haptics.** In the iOS app only: a selection tick each time the lens crosses
  into another tab (`UISelectionFeedbackGenerator` via `@capacitor/haptics`:
  start on drag, changed per tab, end on release or cancel). Does nothing on
  the web.
- **Reduce Motion.** No swell and no stretch. The lens still follows the
  finger and snaps on release (the global rule zeroes the transitions).
- **Reduce Transparency / Increase Contrast.** The held lens stays the opaque
  green lens with the strong rim (the clear-glass tokens are overridden in the
  `data-transparency="reduced"` blocks). It still swells, like the switch knob
  does under the same setting, and still follows and snaps.
- **Forced colours.** The held lens stays Canvas with the Highlight ring, no
  swell.
- Keyboard and screen readers: tabs are still plain links; nothing listens to
  keys. Coach and client tab sets, badges, hidden lens on routes no tab owns,
  the launch-splash snap and the `.is-live` material fade are untouched.

## Values chosen

| What | Value | Why |
| --- | --- | --- |
| Drag threshold | 8px sideways | From the brief. A press under it is a tap. |
| Swell | 5px on every side | 42px lens becomes 52 tall on the 50px bar: 1px past the bar, never clipped. Scale y 1.238 (inside 1.15 to 1.25). Same px on the width, so a coach's wide two-tab lens does not grow past the screen edge. |
| Swell timing | 150ms ease-out in, 260ms glide out | Brief, and the switch knob's 160ms. |
| Drag follow | `transform 120ms ease-out` | Smooths the jump to under the finger when a drag starts; short enough not to trail. Instant under Reduce Motion. |
| Ink during drag | `color 120ms` | The ink keeps up with the lens. |
| Clear glass, dark | fill white 16%, rim white 45% (top 85%), inner top highlight, lower glow, shadow 0 4px 12px black 35% | The switch knob's material at the island's size. |
| Clear glass, light | fill white 35%, rim white 90% (top 100%), lower glow, 0.5px dark hairline, shadow 0 4px 12px 18% | White on a near-white bar is invisible, so the hairline and shadow carry the edge. |
| Click swallow window | 600ms after a drag release | Long enough for iOS's delayed click; any new press clears it. |

## Deviations from the brief

- **No backdrop blur on the held lens.** The switch knob uses
  `blur(1.5px) saturate(160%)`. The island is a Backdrop Root (it has its own
  `backdrop-filter`), so a blur on the lens only re-blurs the bar's own fill
  (glass on glass, liquid-glass `web.md` section 4). The island-glass rule
  "no backdrop-filter on the lens, ever" and its CSS test stay in force. The
  clear look comes from the wash, rim, highlights and shadow.
- **The bar no longer clips (`overflow: hidden` removed).** Needed so the 1px
  swell past the bar is never cut off. Checked: nothing else reaches the
  bar's edge (the lens rests 4px in, the pills are transparent, the Coach
  badge sits inside).
- **The old hold-lift used `:has()`.** It is replaced by the JS `.is-pressed`
  class, which now works on iOS 15 too. The `:has()` rules and their
  `@supports` wrapper are gone; the matching CSS tests in
  `src/glassSheetsCss.test.js` were rewritten for the new rules. The
  `--island-lens-bg-lift` and `--island-lens-rim-top-lift` tokens are kept
  (tested, and still the opaque values under Reduce Transparency) but no rule
  reads them now.
- **Haptics on coach screens.** `utils/haptics.js` said "never on coach
  screens". The tab bar is the exception (a coach's bar ticks too), because
  it is the system control's own behaviour. Noted in that file.

## Files touched

- `src/components/NavBar.jsx`: pointer handlers, press/drag state, ink index.
- `src/utils/islandSelector.js`: `DRAG_THRESHOLD`, `isDrag`, `LENS_SWELL`,
  `lensSwell`, `dragLensX`, `nearestTab`, `settleInPlace`.
- `src/utils/haptics.js`: `hapticSelectionStart / Changed / End`.
- `src/index.css`: clear-glass tokens (dark, light, Reduce Transparency),
  `touch-action: none` on the bar, no clipping, `.is-pressed` and
  `.is-dragging` rules, reduced-motion and forced-colours versions.
- Tests: `src/utils/islandSelector.test.js` (added), `src/utils/haptics.test.js`
  (added), `src/components/NavBarTouch.test.jsx` (new),
  `src/glassSheetsCss.test.js` (the `:has()` lift tests replaced).

## Checks

- `npx vitest run`: 110 files, 1423 passed, 2 skipped.
- `npx eslint` on every changed file: clean.
- `npx vite build`: built.
- Static WebKit screenshots of the built CSS at 375px, 3x (rest, held, dragged;
  dark and light; Reduce Transparency): the held lens measures 52px, 1px past
  the bar top and bottom, not clipped.

## Not done here

- Not tried on the simulator or a real phone (founder runs the simulator).
  Worth checking there: the drag feel and the 120ms follow, the haptic ticks
  (real iPhone only, the simulator has no haptics), that a vertical swipe
  starting on the bar does not scroll the page (intended) and that the page
  scrolls normally everywhere else, and VoiceOver double-tap on a tab.
- No designer review yet.
