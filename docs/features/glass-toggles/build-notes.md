# Glass toggles: build notes

Engineer, 2026-12-15. Built from `spec.md` (designer), lean process.

## What was built
- **`ui/Segmented`** (`src/components/ui/Segmented.jsx` + `segmented.css`), exported from `ui/index.js`.
  Recessed capsule track (32 tall, 2px padding, `--seg-bg`), one neutral glass lens (the island's recipe,
  new `--seg-lens-*` tokens per theme), equal 1fr segments (min 44 wide, 28 visible, 44 tall hit area),
  label reserves its semibold width with a hidden bold copy. Radiogroup + radios, roving tabindex,
  arrows/Home/End select and move focus, wrapping. Clicks stop at the group.
- **Motion** reuses `measureLens`, `nextSelector`, `stretchPlayed`, `isStretching` from
  `utils/islandSelector.js` (unchanged) through a small pure wrapper `utils/segmented.js`
  (`keyTarget`, `nextSegLens`). Snap on first paint and after a zero-width track, glide 380ms, stretch via
  the island's `gnav-lens-stretch` keyframe keyed on the stretch count, lift on holding the selected
  segment (sibling selector, no `:has()`). Reduce Motion, Reduce Transparency (`data-transparency`,
  which carries the iOS native bridge) and forced colours as the spec says.
- **Call sites:** `RangePicker.jsx` (thin wrapper, keeps `className="trend-ranges"`), `ProgressPhotos.jsx`
  pose row (`ariaLabel="Pose"`) and view switch (`ariaLabel="Show as"`, icon options named
  "Side by side" / "Slider"), `EnergyBalanceRead.jsx` (`ariaLabel="Energy balance window"`, names
  "2 weeks" ...).
- **`ui/Switch`:** look moved to `switch.css` (`.ds-switch`), knob moves by transform on 260ms glide,
  droplet while pressed (26 wide, grows toward its travel side, lens top rim + highlight, scale 1.05).
  Reduce Motion: no droplet. Forced colours: CanvasText knob, Canvas track, CanvasText border.
- **Deleted:** the frosted segmented block in `src/pages/progress.css`, the `.trend-ranges` and
  `.pp-view-switch` rules in `src/index.css`. `.pp-pills` stays for layout.

## Files touched
- New: `src/components/ui/Segmented.jsx`, `src/components/ui/segmented.css`, `src/components/ui/switch.css`,
  `src/utils/segmented.js`, `src/utils/segmented.test.js`, `src/components/ui/Segmented.test.jsx`,
  `src/components/ui/segmentedCss.test.js`
- Changed: `src/components/ui/Switch.jsx`, `src/components/ui/index.js`, `src/components/RangePicker.jsx`,
  `src/components/ProgressPhotos.jsx`, `src/components/EnergyBalanceRead.jsx`, `src/index.css` (deletions
  only), `src/pages/progress.css` (deletions only)

## Test and build
- `npx vitest run`: 110 files, 1397 passed, 2 skipped (38 new tests).
- `npx eslint` on every changed file: clean.
- `npx vite build`: passes.
- Island check: `git diff main -- src/components/NavBar.jsx src/utils/islandSelector.js src/utils/islandSelector.test.js`
  is empty; no changed line in `src/index.css` mentions `gnav` or `island`.
- Headless Chromium on the built CSS: W/M/Y track 136 x 32, segments 44 each; pose row (All, Front, Side,
  Back) 200 x 32, segments 49 each.

## Deviations
1. **Lens inset 0, not 2.** The spec's call `measureLens(seg, track, clientLeft, clientTop, 2)` would make a
   24 x 40 lens inside a 28 x 44 segment. Its own numbers (track 32 = 2 + 28 + 2, lens 28 tall, W/M/Y 136px)
   need the track padding to be the inset, so the lens is the segment rect (`SEG_LENS_INSET = 0`).
2. **`ds-control` on segments and the switch.** Without it, the blanket `button:not(.ds-control):hover/:active`
   rules in `index.css` add a brightness filter and a 0.97 press scale and replace the ink/knob transitions.
3. **Lens state is keyed on the selected value, not the index**, so the pose row gaining "All" in front of the
   selected pose moves the lens without a stretch. Same `nextSelector`, different key.
4. **Hover/press ink on unselected segments** (`--color-text-dim` to `--color-text`): design-system D2 asks
   every control for a hover and pressed state; the spec named none.
5. Reduce Transparency dark lens: `.14` white over `#141414` flattened to `#353535`.
6. Build CSS order: component CSS lands in a `ui-*.css` chunk linked before `index.css`. Nothing here depends
   on winning a tie with `index.css`.

## Not done here (for the designer review)
- Contrast (acceptance 5) is not measured; please check especially the dark Reduce Transparency lens edge
  (`--color-border-strong` on `#353535` over the solid track).
- VoiceOver wording and the iOS simulator pass (acceptance 4, glide/lift on device) not run: no servers or
  simulator touched in this build.

## Go-live checklist
The spec has no go-live checklist (front-end only, no migrations or functions). Founder sees it running before
any go-live; merge with the other page branches per the "merge all at once" rule.
