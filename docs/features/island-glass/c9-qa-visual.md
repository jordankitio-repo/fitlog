# C9 tinted glass lens: independent visual QA (key A)

Build under test: code 0b93cb0 (HEAD b775750), branch feat/today-glass-upgrade, local only.
Method: GPU Chromium (`--use-angle=metal --enable-gpu --ignore-gpu-blocklist`), DPR 2, `isMobile`, rendered-pixel WCAG contrast (sharp, relative luminance), local Supabase, client Ava (4 tabs). Baseline build for regression = 3e8f0d3 on a second dev server. Frame-stepping used `document.getAnimations()` paused with `currentTime` set per frame (10 ms steps 0-420, then 2 ms steps 30-120 for the dark peak). Populated day: tagged food rows plus 12 tagged unread messages (all deleted; re-checked at the end: 0 `nutrition_log` and 0 `messages` rows matching "QA-A"). Dev servers are stopped.

This run resumed after a network outage. Captures and JSON from the first run were reused (scripts s1 to s9, `lib.mjs`). Nothing was re-captured. I re-read every JSON and re-viewed the key frames before writing this. Everything is in `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/A/`.

## Verdict

No blockers. Every acceptance number passes at rest and held in all 24 width x theme x material x scroll combinations, using the median-pixel method. One major (A-1): when coloured content sits behind the glass bar, the worst local pixels behind the active label fall below 4.5:1 at rest. Q7 data is in section 2.

## 1. Contrast (rest and held)

Active label is measured against the lens pixels beside it. Pass bars: active label 4.5, active icon 3, inactive labels 4.5 (against the island). Columns are active label / active icon.

| Width | Theme | Island | Scroll | Rest | Held | Inactive min |
|---|---|---|---|---|---|---|
| 320 | light | glass (Today) | top / max | 6.45 / 6.22, 6.03 / 6.08 | 6.18 / 5.91, 5.77 / 5.83 | 6.14 / 5.38 |
| 320 | dark | glass | top / max | 5.77 / 5.33, 5.20 / 5.27 | 5.18 / 4.79, **4.65** / 4.72 | 5.82 / 5.03 |
| 375 | light | glass | top / max | 6.55 / 6.45, 6.14 / 6.19 | 6.28 / 6.12, 5.89 / 5.94 | 6.29 / 5.46 |
| 375 | dark | glass | top / max | 5.97 / 5.67, 5.30 / 5.44 | 5.27 / 5.09, 4.74 / 4.87 | 6.10 / 5.19 |
| 430 | light | glass | top / max | 6.71 / 6.69, 6.22 / 6.25 | 6.35 / 6.35, 5.96 / 5.99 | 6.40 / 5.56 |
| 430 | dark | glass | top / max | 6.07 / 6.10, 5.38 / 5.52 | 5.37 / 5.40, 4.81 / 4.94 | 6.40 / 5.39 |
| 320/375/430 | light | solid (Progress) | top and max | 7.44 to 7.49 | 6.96 to 6.98 | 5.76 |
| 320/375/430 | dark | solid | top and max | 8.17 to 8.28 | 7.24 to 7.45 | 5.24 to 5.28 |

Lowest held value anywhere: 4.65 (320, dark glass, max scroll), a 0.15 margin. Source: `s1.json`, `s1.log`; captures `{320,375,430}-{light,dark}-{glass,solid}-{top,max}-{rest,held}.png`.

Opaque states (CDP `Emulation.setEmulatedMedia`; `html[data-transparency="reduced"]` confirmed set, `data-material` cleared, bar `backdrop-filter: none`, lens `backdrop-filter: none`):

| Mode | Widths | Result |
|---|---|---|
| prefers-reduced-transparency: reduce | 320/375/430, both themes, glass and solid tabs | PASS. Light: bar rgb(251,252,251), lens rgb(208,241,220), rim border-strong. Label 7.50 rest and held, inactive 5.81. Dark: bar rgb(20,20,20), lens rgb(23,59,36). Label 7.14, inactive 5.20 |
| prefers-contrast: more | 375, both themes, glass and solid | PASS. Identical numbers to reduced-transparency, so the same attribute path is taken |
| forced-colors: active | 375, both themes, glass and solid | PASS. Lens `box-shadow: inset 0 0 0 2px <Highlight>`, border 0, bg Canvas, ink = Highlight, held transform `none`. Label 11.31 light, 8.73 dark. Bar is Canvas with a 1px CanvasText border, no blur |

Captures: `reduceT-*`, `contrastMore-*`, `forced-*`. Data: `s2.json`, `s2.log`.

## 2. Q7 data: dark stretch-peak frames (for the craft reviewer, no decision)

Transition: Progress to Today, dark, glass destination. The worst frame is always t = 58 ms (0-100 ms, 2 ms steps). The arriving label's ink is rgb(97,190,131) at that moment (the 300 ms colour transition is about 55% done). The lens overlap with the label is about 45%, so the pixels behind the text are mid-fill (the lens is only partly under the label). Value is median-pixel contrast of the label region (`lblMed`), identical to ink-vs-lens contrast.

| Width | Scroll | Worst | Frame | Lens fill behind label |
|---|---|---|---|---|
| 320 | top | 4.40 | 58 ms | rgb(20,76,38) |
| 320 | max | **4.36** | 58 ms | rgb(18,77,35) |
| 375 | top | 4.47 | 58 ms | rgb(18,75,38) |
| 375 | max | **4.36** | 58 ms | rgb(16,77,36) |
| 430 | top | 4.53 | 58 ms | rgb(17,74,37) |
| 430 | max | 4.42 | 58 ms | rgb(16,76,36) |

- The same table from the 10 ms sweep: 4.41 / 4.48 / 4.54 at 60 ms (top). The 2 ms sweep is the precise one.
- Below 4.5:1 for about 10-14 ms (frames 56 to about 68) at 320 and 375, and for about 4 ms at 430 top. Recovers to 4.67 by 70 ms and 5.04 by 100 ms. Before the dip, the label sits at 5.2 to 6.4 over the dark bar (0-50 ms at 375), because the label brightens before the lens arrives.
- Light glass: worst 5.41 (320, Progress to Today). No dip. Light solid destination: worst 6.57. Dark solid destination (Today to Progress): worst 6.66.
- Icon over the same frames: lowest 4.40, so it stays above 3:1 (4.19 at 40 ms in the 10 ms sweep).
- Inactive labels while the glide runs: lowest 4.69 (dark, leaving glass). Never below 4.5.
- Single-frame outliers in `s4.log` (for example "2.1 @ 80 ms" at 375 light, Today to Progress) are not contrast failures. They come from the lens's specular rim line crossing the label box (frame `sweep-375-light-Today-to-Progress-t080.png`); the median reading in the same frame is 6.83. Ignore the `minLabel` column and read `lblMed`.

Data: `s4sweep.json`, `s4b.json`, `s4b.log`, frames `fine-{320,375,430}-dark-{top,max}-t030..t120.png`.

## 3. Geometry

| Check | Result | Evidence (`s3geo.json`, 24 rows: 3 widths x 2 themes x 4 tabs) |
|---|---|---|
| Bar height 50 | PASS | all rows |
| Lens height 42 | PASS | all rows |
| Lens centred on tab, rest (dx, dy) | PASS, 0 and 0 on all 24 rows | lens widths 67.5 / 81.25 / 95 at 320 / 375 / 430 |
| Corners concentric | PASS. Bar radius 999px, lens radius 999px, inset 3px plus 1px bar border | `padT = padB = 3` |
| Lifted lens (1.05 x 1.07) unclipped | PASS. Lifted size 70.88 / 85.31 / 99.75 by 44.94. Clearance to the tab: top and bottom 1.53, sides 1.31 (320), 0.97 (375), 0.63 (430). Clearance to the bar: top and bottom 1.53, sides at least 0.63 on edge tabs | `held.cl*`, `held.barCl*`; captures `geo-*-held.png` |

The 0.63 px side clearance at 430 is tight but positive.

## 4. Motion (frame-stepped)

| Check | Result | Evidence |
|---|---|---|
| Glide 380 ms on `--ease-glide` | PASS. `transform` transition on `.gnav-selector.is-gliding`, 380 ms, cubic-bezier(.32,.72,0,1) | `s4sweep.json` `tm` |
| Stretch peaks mid-travel, back to 1 before landing | PASS. Keyframes 0, .18 (scaleX 1.10), .60, 1.0; peak 1.0999 at 70 ms; scaleX = 1.000 from 220 ms. Lens is still 2 px short of its final x at 220 ms and lands by 380 ms. scaleY is 1 throughout | `s4sweep.json` |
| Arriving label colour vs lens arrival | Colour transition is 300 ms on the active tab, the lens is 380 ms. Label reaches about 90% of its final colour by 100 ms, when the lens fully covers it (overlap 1.00). The label leads the lens by about 50 ms (see Q7) | sweep frames |
| Press in 120 ms / release 260 ms | PASS. Active press: bg, border-top and transform at 120 ms ease-out. Release: 260 ms on the glide curve. Lift = matrix(1.05,0,0,1.07) | `s5.json` `activeDown/Up` |
| Inactive tab press .94 | PASS. Pill matrix(.94) at 90 ms ease-out in, 260 ms out. Lens does not lift (`lens: none`) | `s5.json` |
| Reduced motion | PASS. Transitions drop to 0.01 ms, lens x jumps (90.25 to 3) in one frame, label colour changes in the same frame, `fillAnim: none`, held `transform: none`, inactive press `none` | `s5.json` `rm*` |
| No glide or stretch on first paint | PASS on `/log` (dark and light) and `/`: neither `is-gliding` nor `is-stretching` was ever set. See A-3 for the bar fade | `s5.json` `first-*` |

## 5. Unread badge (12 unread, shows "9+")

| Check | Result |
|---|---|
| Not clipped at 320 and 375, both themes, glass (inactive) and solid (inactive, active, active held) | PASS. Badge 26.5 x 16, 3 px clear of the bar top, at least 12.75 px clear of the tab's right edge (320), 19.6 px (375). Lens extends 9.75 / 16.6 px beyond the badge's right edge, 11.4 / 18.7 px when held. Badge z-index 1, above the lens |
| `aria-label` | PASS. "Coach, 12 unread" in every capture |
| Colour | Light rgb(185,28,28), dark rgb(248,113,113), unchanged |

Glass-active Coach does not exist (glass is Today only). Captures `badge-{320,375}-*.png`, `badge-sheet-320.png`; data `s6.json`. See A-2 for the tangent edge.

## 6. Regressions vs 3e8f0d3

| Check | Result |
|---|---|
| Today and Progress page pixels, bar hidden, 375 light and dark, scroll top and max | PASS. Pixel diff 0 of 1,170,000 on 7 of 8 pairs; the eighth has a maximum channel delta of 3 (below the 12 threshold). Scroll heights equal (2006 and 986) |
| Bottom padding clears the island | PASS. main `padding-bottom` 129 px (Today) and 69 px (Progress), same as baseline; bar top 722 |
| Toast clears the island | PASS. 70 px clear above the bar at 320 and 375, both themes (`toast-*.png`, `s8.json`) |
| Chat button | NOT VERIFIED. The test account has no `.chat-launcher` on these pages (`chat: null` in both builds) |

## Findings

### A-1 · major · Worst local pixels behind the glass label fall under 4.5:1 at rest when coloured content is behind the bar
- Evidence: `s9.json`. For each rest state I took the 98th-percentile lightest or darkest backdrop pixel inside the active label box, against the ink colour. Median passes everywhere (5.28 to 6.61). Worst pixel: 320 dark max **4.22**; 320 light top 4.47; 320 light max **4.24**; 375 light max **4.39**; 375 dark max 4.67; 375 light top 4.60; 320 dark top 4.75. Icons stay at or above 4.76 (limit 3). `s1` shows held at max scroll is already 4.65 on the median in 320 dark, so the held worst-pixel value would be lower still (not measured). The conditions are my tagged food rows, which put saturated colour behind the bar at max scroll.
- Why it matters: the lens tint is 16 to 20% over a blurred backdrop. A saturated tag behind it shifts the label background by about 20 luminance steps.
- Proposed fix (needs craft reviewer sign-off against Q7): add a luminance stabiliser on the lens only. Light: `backdrop-filter: blur(20px) saturate(180%) brightness(1.10)` on `.gnav-selector-fill` under `[data-material="glass"]`. Dark: `brightness(0.88)`. Re-run `s9.mjs`; target worst pixel >= 4.5 at rest and held. If that is rejected, raise `--island-lens-bg` light from .20 to .24. Do not change the dark tint, which is already at the spec floor.
- needs_founder: no.

### A-2 · minor · Badge is tangent to the lens top edge
- Evidence: `s6.json`, `lensTop: 0` at rest and 1.47 px when held (lens rises above the badge top). In `badge-sheet-320.png` the badge's bar-colour halo cuts a small notch out of the lens's top rim, and the lens top edge is hidden behind the badge in both themes.
- Fix: nudge the badge down 1 px (`top: 1px` on the badge anchor) or drop the halo width from 2 px to 1.5 px where the badge overlaps the lens. Not clipped; purely a craft issue.
- needs_founder: no.

### A-3 · nit · Bar fill and edge fade for 380 ms on a cold load of Today
- Evidence: `s5.json` `first-/log-dark` and `first-/log-light`: transitions on `.gnav-bottom` (background-color and the four border colours, 380 ms) and on `.gnav-tab` colour (160 ms) run after load. Not seen on `/` (solid). Cause: `data-material="glass"` is set after the first paint. No glide or stretch occurs, so the "no glide on first paint" criterion passes.
- Fix: suppress the bar transition until the first route change, for example by setting `data-material` before first render (it is already written by `utils/material.js` for the transparency signal) or by gating the transition on a class added after mount.
- needs_founder: no.

### A-4 · nit · Q7 (information only)
- 4.36 at worst, 4.36 to 4.53 in dark glass at the stretch peak (section 2). Below 4.5 for roughly 4 to 14 ms. No decision made here. The restoring lever is the same as A-1 (dark lens brightness) or delaying the label colour 40 ms.
- needs_founder: no.

## Not covered
- Held worst-pixel measurement (A-1 was taken at rest only).
- Badge at 430. Forced colours and prefers-contrast at 320 and 430 (375 only; reduced-transparency was run at all three).
- Chat button (no launcher for this account).
- Glass lens over the single-colour "Log food" button: it reads lower in contrast against the lens (visible in `320-dark-glass-max-rest.png`), but this was not separately measured.
- WebKit (it draws no backdrop blur) and real devices.
