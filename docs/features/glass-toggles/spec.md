# Glass toggles: one segmented control with the island's lens motion

Designer, 2026-12-15. Lean process: this spec, the engineer builds, one designer review.
Founder ask: the Progress W/M/Y selector is not liquid glass and does not glide; every
toggle on Today, Progress and Coach should follow the island's glass look and motion.

## Hard rules
- **The island does not change.** No edit to `src/components/NavBar.jsx`, `src/utils/islandSelector.js`
  (or its test), any `.gnav-*` rule, any `--island-*` token or the `gnav-lens-stretch` keyframe.
  We import and reuse them; we never touch them.
- Status stays plain coloured text; weight change stays grey; no new words (every label exists today).
- Glass is for controls only: the track sits inside a content card, so it gets **no backdrop-filter**.

## Inventory (in / out)
| Control | Where | Verdict | Why |
|---|---|---|---|
| Trends W/M/Y (`RangePicker.jsx`) | Progress (+ ClientView, coach) | **IN** | Choose-one view switch, always one selected. The founder's example. |
| Photo pose All/Front/Side/Back (`ProgressPhotos.jsx:458-463`) | Progress photos (+ ClientView) | **IN** | Choose-one view filter, always one selected, short labels. |
| Side by side / Slider (`ProgressPhotos.jsx:518-525`) | Progress photos (+ ClientView) | **IN** | Two-way view switch; becomes an icon segmented control. |
| Energy balance 2w/4w... (`EnergyBalanceRead.jsx:153`) | ClientView only | **IN** | Not on the three pages, but ClientView gets the new W/M/Y; two looks for one control on one page is a defect. One-line swap. |
| "Color bars by target" switch (`ui/Switch`) | Progress chart disclosure (+ Profile) | **IN, small** | It is literally a toggle. iOS 26 gives the switch knob the glass droplet; see §4. |
| Weekly check-in Yes/No and select answers (`Dashboard.jsx:1381, 1397`) | Progress check-in form | OUT | Form answers, not view switches: they start unanswered (a segmented control always has one selected), and coach-written options wrap at any length. Yes/No beside wrapping chips in the same form would be two looks. Stay `Pill`. |
| Pause reasons (`ClientSheets.jsx:40`) | Coach roster + ClientView sheets only | OUT | Coach-only, not on Today/Progress/Coach tab; long phrases that wrap. Stay chips. |
| Today `Pill`s (move to meal, log to slot) | Today + its sheets | OUT | One-tap actions, not toggles. |
| Mark day complete (`Log.jsx:2225`) | Today | OUT | A single action with a done state, not a choose-one. |
| Week strip (`today/WeekStrip.jsx`) | Today header | OUT | Already its own fixed glass chip with a rolling rail and its own shipped motion (day-change spec); it is a slider, not a segmented control. |
| Weight unit (`WheelSelect`), copy-day checkboxes | Today sheets | OUT | A picker and checkboxes, not toggles. |
| Coach tab (conversation, photo consent card, reports reader) | Coach | none found | Previous/Next and consent buttons are actions. Nothing to change. |
| Roster filter/sort lenses (`CoachDashboard.jsx:79, 712`) | Coach desktop roster | OUT | Not in the ask; the roster lens pattern has its own rules (design-system "lenses"). |

## 1. Look (iOS 26 segmented control)
- **Track:** a recessed capsule, no blur, no shadow, no border. Height 32, padding 2, radius 999.
  Glass pages: `--seg-bg` (move it from `progress.css` to the shared CSS: dark `rgba(255,255,255,.05)`,
  light `rgba(255,255,255,.40)`). Solid pages (and every page under Reduce Transparency):
  `color-mix(in srgb, var(--color-text) 6%, var(--color-surface))`; under `data-transparency="reduced"`
  add `1px solid var(--color-border-strong)`.
- **Thumb ("lens"):** the island's lens recipe (flat fill, 1px rim, brighter top rim, inner top highlight,
  depth shadow, no backdrop-filter) in a **neutral** tint, 28px tall, inset 2 from the track, radius 999
  (capsule in capsule = concentric). The green tint stays the island's alone: Apple's rule is colour on one
  or two controls per view, iOS 26's own segmented thumb is untinted, and a green thumb on three controls
  per card would compete with the green status text. **Founder choice at the show step:** pointing the
  `--seg-lens-*` tokens at `--island-lens-*` makes it green in one edit.
- New tokens (per theme, NOT per material, like the island, so nothing changes mid-glide):
  | Token | Light | Dark |
  |---|---|---|
  | `--seg-lens-bg` | `rgba(255,255,255,.92)` | `rgba(255,255,255,.14)` |
  | `--seg-lens-bg-lift` | `#ffffff` | `rgba(255,255,255,.20)` |
  | `--seg-lens-rim` | `rgba(16,24,40,.08)` | `rgba(255,255,255,.10)` |
  | `--seg-lens-rim-top` | `rgba(255,255,255,1)` | `rgba(255,255,255,.30)` |
  | `--seg-lens-highlight` | = light `--island-lens-highlight` | = dark `--island-lens-highlight` |
  | `--seg-lens-shadow` | `0 1px 3px rgba(16,24,40,.12)` | = dark `--island-lens-shadow` |
  Reduce Transparency: bg and lift opaque (light `var(--color-surface)`; dark the .14 tint flattened over
  `--color-surface`, written as a hex like the island's `#173b24`), every rim `--color-border-strong`,
  highlight and shadow none.
- **Labels:** `--text-xs`, unselected `--color-text-dim` medium, selected `--color-text` semibold. Each
  segment reserves its semibold width (hidden bold copy via `::after { content: attr(data-label) }`) so the
  weight change never shifts the lens. Icons 18px, same inks.
- **Segments are equal width** (inline-grid, `grid-auto-columns: 1fr`, so each is as wide as the widest),
  min 44 wide, 28 visible, hit area 44 tall via `::after { inset: -8px 0 }`. W/M/Y = 3 x 44 + 4 = 136px;
  poses ~ 4 x 56 + 4 = 228px; view switch 2 x 44 + 4 = 92px. All fit the 375 card (311px inner).

## 2. Motion (the island's, reused)
- First paint, and reappearing after the track had zero width (collapsed disclosure): **snap**, no glide.
- Selection change: the lens **glides** (`transform` + `width`, 380ms `var(--ease-glide)`) and its inner fill
  plays the island's **stretch** (`animation: gnav-lens-stretch 380ms ease-in-out`: scaleX 1 to 1.10 at 18%,
  settled by 60%), shape only, colour held. Label inks cross over in 260ms `var(--ease-glide)`.
- Holding the selected segment: **lift** (`scale: 1.05 1.07`, `--seg-lens-bg-lift`, 120ms ease-out in,
  260ms glide out), the island's values. Holding another segment: no lift; it glides on release.
- No drag-to-scrub (the island has none either).
- **Reduce Motion** (same selectors as the island: `@media (prefers-reduced-motion: reduce)` with
  `:root:not([data-motion="full"])`, plus `:root[data-motion="reduced"]`): snap, no stretch, no lift scale;
  the colour change stays and is instant.
- **Forced colours:** track `Canvas` + `1px solid CanvasText`; lens `forced-color-adjust: none; background:
  Canvas; box-shadow: inset 0 0 0 2px Highlight`; selected label `Highlight`, others `CanvasText`.

## 3. Component: `src/components/ui/Segmented.jsx` (+ `segmented.css`), exported from `ui/index.js`
- Props: `options [{ value, label, name?, icon? }]`, `value`, `onChange(value)`, `ariaLabel`, `className`.
  `name` is the accessible name when the label is short or an icon (W -> "Last 7 days").
- Geometry: `measureLens(segRect, trackRect, track.clientLeft, track.clientTop, 2)`, state through
  `nextSelector`, `stretchPlayed`, `isStretching`, imported unchanged from `utils/islandSelector.js`.
  `ResizeObserver` on the track; a zero-width track resets state to null (so it snaps when shown).
  The fill is keyed on the stretch count, exactly like NavBar.
- Stops click propagation (RangePicker's header rule moves into the component).
- Semantics: `role="radiogroup"` + `aria-label`; each segment a `<button role="radio" aria-checked>`.
  Roving tabindex: Tab lands on the checked segment; Left/Right/Up/Down move and select (wrapping),
  Home/End jump. Focus ring: `2px solid var(--color-primary)`, offset 1px, on the segment, above the lens.
  The lens is `aria-hidden`.
- One option only (e.g. a single pose): render it, inert, with the lens; no information is lost vs today.
- Call sites: `RangePicker.jsx` (becomes a thin wrapper; keep `className="trend-ranges"`, which
  `scripts/shoot-progress.mjs:85` clicks by), `ProgressPhotos.jsx` pose row (`ariaLabel="Pose"`) and view
  switch (`ariaLabel="Show as"`, icon options named "Side by side" / "Slider"), `EnergyBalanceRead.jsx`
  (`ariaLabel="Energy balance window"`, names "2 weeks"...).
- Delete what it replaces: the frosted segmented block in `src/pages/progress.css` (~170-208) and the
  `.trend-ranges` / `.pp-view-switch` rules in `src/index.css` (~3209-3218, ~4180-4193). Keep `.pp-pills`
  for layout only.

## 4. Switch (`ui/Switch.jsx`), app-wide
- Track colours unchanged (green on, `--color-border` off). Knob moves by `transform` on 260ms
  `var(--ease-glide)` (was `left 0.2s`). While pressed the knob becomes the droplet: 26px wide, grows
  toward the travel side, takes `--seg-lens-rim-top` and `--seg-lens-highlight`, scale 1.05; settles on
  release. Reduce Motion: instant, no droplet. Forced colours: knob `CanvasText` on a `Canvas` track with a
  `CanvasText` border. Needs a class (`.ds-switch`) for `:active`; inline styles move to CSS.

## Acceptance
1. W/M/Y, poses, view switch and energy window are one `Segmented`; no `Pill` with `aria-pressed` left on Progress.
2. Changing a segment: lens glides and stretches with the island's timing; first paint and re-open snap.
3. Reduce Motion: no glide, stretch or lift. Reduce Transparency (incl. the iOS `nativeReduceTransparency`
   bridge): opaque track and lens. Forced colours as §2.
4. Keyboard: Tab once into each group, arrows change the value, focus ring visible. VoiceOver reads
   "Last 7 days, radio button, 1 of 3, selected" (or WebKit's equivalent).
5. Contrast: unselected label on track >= 4.5:1, selected label on lens >= 4.5:1 at rest and lifted,
   lens edge vs track >= 3:1 (WCAG 1.4.11), in light/dark, glass/solid, measured at the worst scroll position.
6. Island untouched: `git diff main -- src/components/NavBar.jsx src/utils/islandSelector.js` is empty and
   no changed line in `src/index.css` mentions `gnav` or `island`. `islandSelector` tests pass unchanged.
7. Unit tests: keyboard selection, radiogroup roles, snap on first measure, stretch counter on change only.

## What I review (once, after the build)
- Progress at 375, light and dark, glass (client) and solid (Reduce Transparency on): Trends W/M/Y, photos
  with none / one / many sets, the "By target" switch. ClientView (coach, solid) at 375 and 1280.
- iOS simulator: Progress as a client, tap W/M/Y and poses (glide + stretch + lift visible, island unchanged
  while switching tabs), then again with Reduce Motion and Reduce Transparency on in iOS Settings.
- Today and the Coach tab: a quick look that nothing there changed.
