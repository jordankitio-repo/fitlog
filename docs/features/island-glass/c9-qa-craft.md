# Island glass C9: glass craft and consistency review (key B)

Designer (craft QA, key B), 2026-12-13. Build under test: code 0b93cb0 (HEAD b775750), branch `feat/today-glass-upgrade`, local only. No app code edited, nothing committed.

Evidence folder: `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/B/`. Every evidence file named below is in that folder.

## Verdict: PASS WITH FIXES

- **No blocker.** Every steady state passes WCAG contrast. That covers 60 rest and held rows (320/375/430 × light/dark × glass at scroll top, mid and max, and solid at top and max). It also covers the opaque, forced-colours and reduced-motion variants.
- **The lens reads as tinted Liquid Glass** in both themes and on both bars. The dark tint at its floor (.16 rest / .22 lifted) is clearly green, not muddy.
- **Two majors, each a one-line CSS change:**
  - B-1: the light rim is a dark-green outline with a hard seam.
  - B-2: the label sits on the lens's bottom edge. In forced colours, the label's backplate cuts the Highlight ring.
- **Q7 is decided (B-3).** Neither accept the dip nor retime the colour. Take the colour out of the stretch keyframes. Every glide frame then passes at every width, and AC 9 and the founder's 18% / 60% stretch stay as they are.
- **Both designer defaults stay** (section 6).
- **Six nits.** B-4 to B-7 are doc corrections. B-8 and B-9 are pre-existing and not part of C9.

| ID | Severity | Finding | Owner |
|---|---|---|---|
| B-1 | major | Light lens rim is a dark-green stroke with a hard seam at the shoulders | engineer (token), designer (docs) |
| B-2 | major | Label on the lens's bottom edge: descenders touch the rim, and the forced-colours ring is cut | engineer |
| B-3 | minor | Q7: the stretch keeps its shape and loses its colour | engineer, designer (docs) |
| B-4 | nit | Dark depth shadow is invisible, but the docs require it visible | designer |
| B-5 | nit | Light lens shadow is the only light shadow in green ink; undocumented | designer |
| B-6 | nit | Opaque dark lens is the .22 tint flattened; the comments say rest tint | engineer (comment), designer |
| B-7 | nit | Design-system D note: peak-lift text, a glued sentence, solid-bar lens reason | designer |
| B-8 | nit, pre-existing | B4 says sheets stay solid; they are glass | designer |
| B-9 | nit, pre-existing | Pinned Log food renders 8px, not the capsule its CSS asks for, and has the only edge that is not top-lit | PM, founder |

## Method

- **Browser.** GPU Chromium through Playwright, with `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`, at DPR 3.
  - Viewports: 320×700, 375×812, 430×932.
  - The OS scheme and the app theme (`gardnr-theme`) were set for each run.
  - Local stack, client Ava. Her tabs are Progress, Today, Coach and Profile.
  - Glass means Today (`/log`). Solid means Progress (`/`).
- **The blur is really drawn** (`blurcheck.json`).
  - With the island's `backdrop-filter` taken off, fine detail in the bar rises 7 to 10 times. Mean |Laplacian| of luminance goes from 0.40 to 3.38 in light and from 0.058 to 0.42 in dark.
  - Its pixels move by 6.5 to 9.9 levels on average.
  - So every glass number here is a real-blur number.
- **Contrast: two renders per state.**
  - Render A is the page as it is. Render B hides the tab glyphs (`visibility: hidden`, no transition), so it shows the exact pixel behind every glyph pixel.
  - Glyph core means the pixels that moved at least 60% of the way from backdrop to ink.
  - I report the 10th percentile (p10) of the per-pixel WCAG ratios, and the minimum where it matters.
  - This is the measure §9.5 asks for: contrast against the lens pixels directly behind the glyph.
  - Key A reports medians over the label box, so my motion numbers read lower than A's. We agree on where the dips happen and why.
- **Deterministic frames.**
  1. CDP `Animation.setPlaybackRate(0.02)`.
  2. Trigger the tab change or press, then wait 1.5 s.
  3. Pause every animation in `document.getAnimations()` and set its `currentTime` to T minus that animation's own start offset.
  - Frames run from 0 to 120 ms every 10 ms, then 140, 160, 190, 230 and 280 ms.
  - Every motion number below uses this method.
- **Lens anatomy.**
  - Luminance ratios and OKLab ΔE×100 between the lens body, the bar, the top rim, the inner highlight, the side and bottom rim, and the shadow band.
  - Seam: colour sampled round the lens's right cap, 0.5px inside the edge. The shoulder seam is the ΔE between −51° and −39° (−90° is the top).
- **Variants** are CSS injected into the running page. Accessibility modes use CDP `Emulation.setEmulatedMedia` for `prefers-reduced-transparency`, and Playwright's `forcedColors` and `reducedMotion`.
- **Temp data:** five `nutrition_log` rows tagged "QA-B" made a populated day. All five were deleted by id, and 0 are left.
- **Dev server:** port 5242 was started for each capture batch and stopped after it. The port is free.

## 1. Does the lens read as tinted Liquid Glass?

Yes, in both themes and on both bars. The shipped lens is in `sheet-lens-375-v2.png` and `f-375-bottom-pair.png`. `sheet-final-375.png` shows it with B-1 and B-3 applied; its dark rest rows look the same as shipped, because neither fix touches them.

| Lens measure | Light | Dark |
|---|---|---|
| Body vs bar | glass 1.12–1.17 (ΔE 5.8–7.4); solid 1.17 (7.4) | glass 1.35–1.54 (ΔE 8.5–11.9); solid 1.29–1.32 (9.7–10.6) |
| Top rim vs body | 1.17–1.43; lifted 1.30–1.59 | 2.20–2.65; lifted 3.0–3.97 |
| Inner highlight vs body | 1.02–1.11 (solid 1.03–1.05, barely there) | 1.09–1.22 |
| Side and bottom rim vs body | 1.25–1.32, **darker** than the body, so it reads as an outline | 1.65–1.96, brighter, so it reads as a lit edge |
| Shadow band vs bar | 1.08–1.22, visible | 1.00–1.17, typically 1.05, invisible |
| Held lift | tint .20 → .28, top rim .85 → 1 | .16 → .22, .30 → .45, clearly visible |

**The dark floor is tinted, not muddy.**
- On the solid bar the body is rgb(20,47,30): OKLCH L .278, C .046, h 154. That is about 55% of the chroma the gamut allows at that lightness and hue.
- On glass, the ambient green lifts the body to C .072–.103.

**What weakens the read is in light only:** the green side and bottom rim (B-1). In dark the shadow does nothing (B-4), but the lit rim carries the edge.

## 2. Consistency with Today's glass family

Computed styles at 375 (`family.json`; `f-375-{light,dark}-{top,mid,sheet}.png`):

| Element | Fill (light / dark) | Edge (light / dark) | Shadow | Radius | Own blur |
|---|---|---|---|---|---|
| Glass card | white .55 / rgba(26,26,26,.45) | white, top-lit: .50 sides, .95 top / .06, .15 | none | 8 | none |
| Week strip selected day (chip) | card fill | card edge, top-lit | `--shadow-card` | 8 | none |
| Pinned Log food | rgba(20,83,45,.80) / rgba(22,101,52,.80), plus `--control-sheen` | white, **uniform**: .50 / .14 | none | **8** (the CSS asks for 999px) | 20px |
| Island (glass) | white .34 / rgba(20,20,20,.30) | white, top-lit: .50 / .90 and .12 / .22 | `--shadow-island` | 999 | 20px |
| **Lens** | green .20 / .16 | **green** sides rgba(22,101,52,.18) / rgba(74,222,128,.28); white top .85 / .30 | inset highlight, plus `0 1px 4px` rgba(20,83,45,.20) / rgba(0,0,0,.35) | 999 (r 21) | none |
| Sheet (glass, full height) | rgba(251,252,251,.94) / rgba(20,20,20,.94) | card edge, top-lit | `--shadow-dropdown` | 24 | 20px |

The Saved meals pin did not render for this account, because it has no saved meals.

**Shared language:**
- every edge is set per side;
- tints are flat (no gradients);
- nothing blurs inside a blurred parent;
- the capsule lens sits concentric inside the capsule bar.

**Mismatches, and my ruling on each:**
1. **Rim hue.** Every other glass edge in the family is white, but the lens's sides are green.
   - Light: the rim is darker than the body and meets the white top at a hard join. The shoulder seam is ΔE 21.5 on glass and 12.8 on solid, against the island's own 4.2 and 0. Fix: B-1.
   - Dark: the green rim is brighter than the body, so it reads as lit glass. Its seam (8.6 glass, 13.8 solid) is no worse than a white .16 rim (9.0, 15.1). Keep dark as built.
2. **Inset highlight.** The lens is the only glass element with one. It is the D1 raised-control language, though: `--control-shadow` carries `inset 0 1px 0` white. Keep.
3. **Light shadow ink.** The lens's light shadow is green, rgba(20,83,45,.20). Every other light shadow uses the cool ink rgba(16,24,40,·). Keep it, because tinted glass casts a tinted shadow, and document it (B-5).
4. **Dark shadow** is invisible: B-4.
5. **Light top-rim ladder.** The top rims step lens .85 < island .90 < card .95. Keep: the lift needs room to reach 1.
6. **Selected ink.** The week strip's selected weekday uses `--color-primary`; the island's active ink is `--island-lens-ink`. This is deliberate and recorded in §9.2: the ink is chosen against the tinted lens. Keep.
7. **Pre-existing: the Log food pin** renders at 8px directly above a 999px capsule, and its edge is the only uniform one in the family. See B-9.
8. **Pre-existing: sheets.** B4 says sheets stay solid, but they are glass. See B-8.

## 3. Rule checks

| Rule | Result | Evidence |
|---|---|---|
| No blur-on-blur | **PASS.** The lens has `backdrop-filter: none` in all 60 rows and in every frame. The fine detail inside the lens is the island's blur: 0.64, against 3.96 with the island blur off (light, top). A 20px blur added to the lens would move its pixels by 11–14 levels in light, so a lens filter is not harmless | `rest.json` (`fill.bf`), `blurcheck.json`, `index.css:2017-2023`, `glassSheetsCss.test.js:152-161` |
| Concentric corners | **PASS.** Bar 999px, 50 tall. Lens 999px, 42 tall, r 21 = 25 − 1 − 3. At rest the lens is 4px from the bar's outer edge at the top and bottom, and at the end tabs. Held (1.05 × 1.07): 2.53 vertical; end tabs 2.31 (320), 1.97 (375), 1.63 (430). Slightly uneven, but nothing clips | `rest.json`, `press-*.json` |
| Colour only on the selection | **PASS.** Green appears only in the lens and the active ink. The bar and the inactive tabs are neutral. The CountBadge red is status and unchanged | `sheet-lens-375-v2.png` |
| Reduced transparency / Increase Contrast | **PASS** in both themes, on Today and Progress, at rest, held and at the peak. <br>• `data-transparency="reduced"` is set and `data-material` cleared. <br>• Bar: opaque #fbfcfb / #141414, border-strong edge, no blur. <br>• Lens: flat #d0f1dc / #173b24, border-strong rim, no highlight or shadow, no colour lift when held (the scale lift stays), flat at the peak. <br>• Ink 7.50 / 7.14 | `a11y.json` `rt-*`, `a-rt-*.png` |
| Forced colours | **Rest and held: the ring is cut under the label (B-2).** <br>**Glide as built: FAIL.** The lens is rgb(208,241,220) at 0, 68 and 120 ms, which confirms C-1. <br>**Glide with B-3: PASS**, Canvas in every frame | `a11y.json` `fc-*`, `a-fc-*.png`, `fcring.json`, `sheet-fc-ring.png` |
| Reduced motion | **PASS.** `animation: none`, transitions zeroed (1e-05s), no held scale, and the colour lift to .22 is instant | `a11y.json` `rm-*`, `a-rm-dark-held.png` |

## 4. Motion, frame-stepped

- **Stretch.** scaleX reaches 1.0999 at about 70 ms (18% of 380) and is back to 1 at 228 ms (60%). The lens lands at 380 ms.
  - The peak falls mid-travel, so the Q6 timing holds.
  - The tint lift during travel cannot be seen at the peak. `sheet-peak-375.png` shows as-built and shape-only frames side by side, and they look the same.
- **Press lift in** (120 ms ease-out, dark glass, 375):

  | T (ms) | 15 | 30 | 60 | 90 | 120 |
  |---|---|---|---|---|---|
  | scale | 1.0099 × 1.0139 | 1.0189 × 1.0265 | 1.034 × 1.048 | 1.045 × 1.063 | 1.05 × 1.07 |

  - Tint .16 → .22 and top rim .30 → .45 move in step with the scale.
  - Light has the same geometry, with tint .20 → .28 and top rim .85 → 1.
- **Release** (260 ms `--ease-glide`):

  | T (ms) | 30 | 60 | 100 | 260 |
  |---|---|---|---|---|
  | scale | 1.034 × 1.047 | 1.013 × 1.018 (74% back) | 1.0045 × 1.0063 | none |

  - A soft settle with no overshoot.
- **The glyph under the lens holds still** (the pill transform stays none throughout).
- **Inactive press:** the pill goes to .971 at T30, .949 at T60 and .94 at T90. The lens does not move.
- **Colour arrival** (C4, unchanged).
  - Light: the ink is exactly #14532d at 230 ms. The eased tail is within one 8-bit level from there.
  - Dark: exact at 280 ms, one level short at 230.
  - AC 9 holds in intent. No change proposed.
- **Solid-to-solid glides never dip.** Progress → Profile in dark stays at 5.28 or above arriving and 5.24 or above leaving. The dip needs glass on one side of the glide.
- **Key C's C-3 is real.** Holding the active tab during its own stretch loses the lift, then it snaps in. It stays C's finding. B-3 keeps C's fix, which moves the lift to the individual `scale` property.

## 5. Q7: the dark stretch-peak frame (decision)

Worst p10 in dark over 0–280 ms:
- **Arriving** is Progress → Today: the label turning green as the lens arrives.
- **Leaving** is Today → Progress: the label fading to grey as the lens leaves.

| Variant (injected) | Arriving 320 / 375 / 430 | Leaving 320 / 375 / 430 | Frames under 4.5 | AC 9 |
|---|---|---|---|---|
| As built | **4.13** / **4.37** / **4.49** | **4.14** / **4.19** / 4.61 | Arriving: 50–80 ms at 320, 60 ms at 375 and 430. Leaving: 60–70 ms at 320 and 375 | holds |
| Arriving colour retimed to 200 ms | 4.79 / 4.86 / 4.90 | **4.14** / **4.19** / 4.61 | leaving, 60–70 ms | fails: full ink by 160 ms |
| Arriving colour retimed to 240 ms | 4.65 / 4.80 / 4.90 | **4.14** / **4.19** / 4.61 | leaving, 60–70 ms | fails: full ink by 190 ms |
| Stretch shape only (B-3) | 4.59 / 4.86 / 4.90 | 4.68 / 4.67 / 5.20 | none | holds |

- With the shape-only stretch at 375 and 430, the worst arriving frame is T=0: the grey label before the change. The label never drops below where it started.
- **Light needs nothing.** As built, arriving stays at 5.38 or above and leaving at 5.13 or above. Shape-only at 375: 5.44 and 5.45.
- **Icons** stay at 4.0 or above in every variant (the floor is 3).
- **Single pixels of 2.2–3.0** at 50–70 ms appear in every variant, shape-only included.
  - They are the moving 1px rim crossing glyph edges. Key A saw the same.
  - This is inherent to an edge in motion, not a legibility state.
- **Tint lift removed, rim lift kept:** the glyph numbers are identical to shape-only.
- **At the 70 ms peak frame with B-1 and B-3 together** (`final.json`, 375):
  - dark: arriving 5.09, leaving 5.39;
  - light: 6.00 and 5.98;
  - rest and held are unchanged.

Sources: `motion-dark-{320,375,430}-base_c200_c240_nolift-*.json`, `motion2-*.json`, `final.json`, `sheet-peak-375.png`.

**Decision: neither accept the dip nor retime the colour. The stretch keeps its shape and loses its colour (B-3).**
1. **Accepting the dip** leaves both labels under 4.5:1, for up to about 40 ms at 320. The build notes and the team log name only the arriving label, but the leaving label dips just as far.
2. **Retiming the arriving colour fixes only half.** The leaving dip stays, and AC 9 ("colour arrives with the lens") breaks.
3. **One cause explains both dips.** At about 70 ms, a half-faded label sits on the .22 lift tint instead of the .16 rest tint. Take the lift out of travel and:
   - every frame passes at every width;
   - AC 9 holds;
   - the founder's stretch (1.10, 18% / 60%, 380 ms) is untouched.
4. **Nothing visible is lost.** The lift cannot be seen in travel (`sheet-peak-375.png`). It stays where people do see it: on the held tab.
5. **It also removes the cause of C-1 and C-4.**
   - C-1: forced colours paints the lens green in every glide.
   - C-4: the stretch runs off the compositor.
   - So C's two-animation split is not needed. C's `scale` change for C-3 still is.
6. **C's alternative, a rim-only lift:** it gives the same glyph numbers as shape-only. It is still a colour animation, though, so C-1 and C-4 remain. Shape-only is simpler at equal contrast.

## 6. The two designer defaults

**Only the held active tab lifts: keep.**
- The lens marks where you are. Lifting it while another tab is pressed would point at the page you are leaving (§9.7).
- iOS's droplet follows a finger along the bar. That is drag-to-switch, which the founder ruled out.
- Every press still gets an answer: the inactive pill presses to .94 in 90 ms, and the lens glides on release.
- The held state only looks as designed once C-5 / D-1 is fixed (the iOS link preview and text selection on a long hold).
- C-7 (no `:has()` on iOS 15.0–15.3) only removes the lift.
- Neither of those changes the default.

**The same lens on the glass and the solid bar: keep.**
- The lens looks almost the same on both materials:
  - light: 1.12–1.17 against the bar on glass, 1.17 on solid;
  - dark: 1.35–1.54 on glass, 1.29–1.32 on solid.
  - Every floor passes on both.
- One lens and one ink means nothing changes mid-glide between Today and the other tabs. C2 fades only the bar.
- On a solid page it is a tinted control with a lit top edge (the D1 control language), not page glass. It has no blur and nothing is frosted. B-7 writes this down, so "glass is for the whole page" is not read as ruling it out.
- A lens per material would add 16 token values and a colour change in the middle of the C2 crossfade.

## 7. Tokens and rules in `docs/design-system.md`

**Recorded correctly:**
- The eight `--island-lens-*` values per theme (`index.css:54-62`, `317-324`) match the table (`design-system.md:1037-1048`), including the dark floor notes.
- The opaque overrides (`index.css:357-369`) match lines 1049-1051.
- `--glass-island-active` is gone from `src/`. The only mention left is the test that asserts it is absent.
- `--shadow-island` matches lines 1174-1181.
- B4 layer 3 has the "no backdrop-filter of its own" rule (lines 276-277).
- The D note describes the lens (lines 828-839).

**To fix:**
- the D note's "lifts its tint and rim at that peak" (B-3);
- the dark shadow (B-4);
- the light shadow ink (B-5);
- the opaque dark value (B-6);
- the glued account-menu sentence and the reason for the solid-bar lens (B-7);
- sheets (B-8, pre-existing).

**The same drift is in `design-spec.md` §9**, which I own:
- §9.2 line 321: the ".22" comment;
- §9.4 lines 416-420: "Green 22% glass", "black depth shadow", "tint +8 points" (dark is +6) and "Gliding ... same lift";
- §9.6 lines 448 and 451.

Those edits are part of B-3, B-4 and B-6.

## Findings

### B-1 (major): the light lens rim is a dark-green outline with a hard seam

**Evidence.**
- `--island-lens-rim` in light is rgba(22,101,52,.18) (`index.css:319`). That puts a dark-green 1px stroke on the left, right and bottom, under a white .85 top.
- The stroke is darker than the body it frames (1.25–1.32 against the body). It reads as an outline drawn round a pill, not as light caught in an edge. Every other glass edge in the family is white (section 2).
- Where the white top meets the green sides, CSS joins them at 45° on the curve. The shoulder seam is ΔE 21.5 on glass and 12.8 on solid, against the island's own 4.2 and 0 (`variants-light.log`).
- It shows at 1× (`f-375-bottom-pair.png`) and is obvious zoomed in (`sheet-rim-light.png`, rows 1 and 3).
- With `rgba(255,255,255,.60)` injected:
  - the seam drops to 4.7 on glass and 1.9 on solid, level with the bar's own;
  - labels are unchanged: 6.18 on glass and 7.23 on solid at rest, 5.97 and 6.79 held;
  - the edge is then carried by the tint (1.16–1.17 against the bar) and the shadow (1.17–1.18), and it reads as glass (`sheet-rim-light.png` rows 2 and 4, `sheet-final-375.png`).
- Dark stays as built. Its green rim is a lit edge, brighter than the body, and a white .16 rim measured no better (`variants-dark.log`).

**Fix.** In `src/index.css:319`:
```css
  --island-lens-rim: rgba(255, 255, 255, 0.60);
```
- Use the same value in the light column of `docs/design-system.md:1043` and in design-spec §9.2.
- No test changes: the tests check token names, not values.

### B-2 (major): the label sits on the lens's bottom edge

**Evidence.**
- **The ink is not centred in the lens.** Clear space from the 1px rim to the nearest ink is 4.67px at the top (the icon) but only 0.67px at the bottom (the descenders). That holds at all three widths, on glass and solid (`geom.json`).
- **Descenders touch the rim.** The 'g' of Progress and the 'y' of Today touch it (`zoom-descender.png`). Those same descender pixels are the 4.11 and 4.30 single-pixel minimums in the 320 dark solid rows (`rest.json`; p10 there is 7.88 / 8.28).
- **In forced colours the ring is cut under the label.** This happens at rest, on every tab, in both OS contrast themes.
  - The label box ends exactly 2px from the lens edge, which is where the 2px Highlight ring begins.
  - The label's forced-colours backplate covers half of the ring beneath it: only 49–50% of the ring's bottom band under the label is left (`fcring.json`; `sheet-fc-ring.png` rows 1 and 3; `zoom-fc-a-fc-asbuilt-rest.png`).
  - The ring reads as broken under the active label.
- **Raising the content 1px fixes both** (`padding: 3px 4px 5px`; see `geom.json`, `fcring.json`, and `sheet-geom-375.png` rows 2 and 4):
  - clear space becomes 3.67px at the top and 1.67px at the bottom;
  - 99–100% of the ring is intact;
  - the bar stays 50px and the tab 48px.
- **Why 1px, not 2px.** A 2px raise gives the same ring result but sets the icon-and-label block visibly high in the inactive tabs.

**Fix.** In `src/index.css:1972`:
```css
  padding: 3px 4px 5px;   /* content 1px high: descenders clear the lens's bottom rim and the forced-colours ring */
```
- **Side effect on the badge.** The CountBadge is anchored to the pill, so it rises 1px as well.
  - Its top moves from bar + 4 to bar + 3, which is still inside the 1px border and unclipped.
  - Relative to the lens it goes from tangent to the top edge (key A's A-2) to 1px above it.
  - If A-2 is taken, apply its nudge after this change, then re-measure `lensTop` with a 9+ badge on an active Coach tab.

### B-3 (minor): Q7, the stretch keeps its shape and loses its colour

**Evidence.** The section 5 table, plus forced colours with the fix injected (`a-fc-shape-*.png`: Canvas in every frame).

**Fix.** In `src/index.css:2068-2077`, replacing the comment at 2071-2072 as well:
```css
.gnav-selector-fill.is-stretching {
  animation: gnav-lens-stretch 380ms ease-in-out;
}
/* Shape only (Q7): the glass keeps its colour in travel. A tint lift at the
   peak sat under a half-faded label (dark, 4.13:1 at 320) and cannot be
   seen at speed; the lift belongs to the held tab. Transform-only, so it
   runs on the compositor, and forced colours keeps the lens Canvas. */
@keyframes gnav-lens-stretch {
  0%        { transform: scaleX(1); }
  18%       { transform: scaleX(1.10); }
  60%, 100% { transform: scaleX(1); }
}
```
- **Keep C4's colour timing** as it is: 300 ms arriving, 160 ms leaving.
- **Take key C's C-3 change with it.** It puts the lift on the individual `scale` property, which composes with the stretch's `transform`:
  - `scale: 1.05 1.07` at `index.css:2045`;
  - `transition: scale 260ms …` at 2036;
  - `scale: none` in the reduced-motion lift overrides (2084, 2089) and the forced-colours one (2140).
- **Drop C-1's `gnav-lens-tint` animation** and its forced-colours `animation-name` rule. With this change they have nothing left to do.
- **Test,** `src/glassSheetsCss.test.js:198-201`:
  - assert `18%\s*\{ transform: scaleX\(1\.10\); \}`;
  - keep the 60% / 100% line;
  - add `expect(kf).not.toMatch(/color/)`.
- **Docs, in the same change:**
  - `design-system.md:836-837`: change "and lifts its tint and rim at that peak" to "; the glass keeps its colour in travel".
  - design-spec §9.3: the comment at 373-374 and the keyframes.
  - design-spec §9.4 Gliding row, line 420: "Stretch to 1.10 at 18%, settled by 60%; no colour change in travel".
  - design-spec §9.6 glide row, line 451: "Stretch peaks near 70 ms and settles by about 230 ms; the lens colour is constant through the glide".
  - `build-notes.md:125`, and the peak rows and paragraph at 154-157.

### B-4 (nit): the dark depth shadow does nothing, but the docs require it visible

**Evidence.**
- The dark shadow band measures 1.00–1.17 against the bar, typically 1.05 (`rest.json` profiles).
- Raised to `0 2px 6px rgba(0,0,0,.60)`, it still reaches only 1.185 on glass and 1.072 on solid (`variants-dark.log`). A dark shadow on a near-black ground cannot do much more.
- The edge comes from the lit rim instead: side and bottom rim 1.65–1.96 against the body, top 2.20–2.65.

**Fix.**
- Keep the dark `--island-lens-shadow`. It is harmless and helps over bright ambient colour.
- Correct design-spec §9.4 line 417: "black depth shadow (invisible on a near-black bar; the lit rim carries the edge)".
- Correct design-spec §9.6 line 448: change "depth shadow visible in dark" to "in dark, the side and bottom rim at least 1.6:1 brighter than the body".
- Add the same sentence under the design-system token table, after line 1051.

### B-5 (nit): the light lens shadow is the only light shadow in green ink

**Evidence.**
- Light `--island-lens-shadow` is `0 1px 4px rgba(20,83,45,.20)` (`index.css:323`).
- Every other light shadow uses rgba(16,24,40,·) (`index.css:314-316`, `330-332`).
- It works: 1.08–1.22 against the bar.

**Fix.** Keep the value. Add to design-system Shadows (lines 1174-1181): "`--island-lens-shadow` is the one light shadow in a green ink (rgba(20,83,45,.20)): coloured glass casts a tinted shadow. Do not copy it to neutral surfaces."

### B-6 (nit): the opaque dark lens is the lift tint flattened, but the comments say rest tint

**Evidence.**
- `#173b24` is .22 green flattened over #141414. The shipped dark rest tint is .16, which flattens to `#163020`.
- Light `#d0f1dc` is .20, its rest tint.
- The comment at `index.css:352-356` says "the tint flattened".
- Keeping #173b24 is the right call. At #163020:
  - the lens would separate from the bar at 1.30 instead of 1.48;
  - the border-strong rim would vanish against the lens (1.01 instead of 1.15);
  - the ink would gain little it needs (8.16 instead of 7.14).

**Fix.** Change no values. Rewrite the comment at `index.css:352-356`:

> Light: the rest tint (.20) flattened over --color-surface. Dark: the lift tint (.22) flattened, deliberately above the .16 rest: at .16 the strong rim vanishes (1.01:1) and the lens barely leaves the bar.

Add the same note to design-spec §9.2 line 321 and `design-system.md:1049-1051`.

### B-7 (nit): the design-system D note

**Evidence** (`design-system.md:828-842`):
- (a) "lifts its tint and rim at that peak" (line 837) changes with B-3.
- (b) "In an account menu, the one action you cannot undo…" (840-842) is a different rule glued onto the end of the lens paragraph. It predates C9.
- (c) Nothing explains why a tinted lens on solid pages is not the "lone glass element on a solid page" that lines 93-96 reject.

**Fix.**
- (a) As in B-3.
- (b) Start a new paragraph at "In an account menu".
- (c) Add to the D note: "On solid pages the lens is a tinted control with a lit top edge and no blur of its own, not page glass, so B4's whole-page rule does not apply to it."

### B-8 (nit, pre-existing, not C9): B4 says sheets stay solid, but they are glass

**Evidence.**
- `design-system.md:279` says "Sheets, modals and dialogs stay SOLID".
- The code has `--glass-sheet-bg` .90 and `--glass-sheet-full-bg` .94 (`index.css:419-426`, `456-461`), a 20px blur, radius 24 and a top-lit edge (computed, `family.json`).
- This is already listed as pending in `docs/features/today-glass-upgrade/build-notes.md:109`.

**Fix.** Rewrite B4 layer 4 for glass sheets: when they apply, the fill tokens, radius 24, the top-lit edge and the scrim. Add the `--glass-sheet-*` tokens and `--radius-sheet` to the token tables. Owner: designer.

### B-9 (nit, pre-existing, not C9): the pinned Log food is 8px and has the family's only uniform edge

**Evidence.**
- `src/pages/today.css:552` asks for `border-radius: 999px`. Button's inline `borderRadius: var(--radius)` wins (`src/components/Button.jsx:40`, applied at 218), so the computed radius is 8px (`family.json`).
- The today-glass-upgrade spec calls it "the pinned glass pill" (`docs/features/today-glass-upgrade/design-spec.md:308`).
- Its glass edge (`src/pages/today.css:567-573`) is a uniform white, .50 light / .14 dark. It is the only glass edge that is not top-lit.
- In the bottom stack, an 8px pin now sits directly above a 999px capsule and lens (`f-375-bottom-pair.png`).

**Fix.** The founder decides, because either option changes the shipped Today look.
- **Option 1: capsules.**
  - Add `style={{ borderRadius: 999 }}` to both Buttons (`src/pages/Log.jsx:2163`, `2168`). Button spreads `style` after its base at :218, so this wins.
  - Top-light them: add `--glass-pinned-border-top`, rgba(255,255,255,.90) in light and rgba(255,255,255,.22) in dark (the island's values).
  - Add `border-top-color: var(--glass-pinned-border-top) !important;` in `src/pages/today.css:567-573`.
- **Option 2: keep 8px** and delete the dead `border-radius: 999px` at `src/pages/today.css:552`.

Owner: the PM, with the founder.

## Ruling on key A's A-1 fix (a luminance stabiliser on the lens)

**Not accepted.** A-1 proposes `backdrop-filter: blur(20px) saturate(180%) brightness(1.10 / 0.88)` on `.gnav-selector-fill`. That breaks four things:
- B4 layer 3 (`design-system.md:276-277`);
- §9.1;
- the lens comment at `index.css:2017-2023`;
- the test at `glassSheetsCss.test.js:152-156`.

It is also not harmless. Inside the island's Backdrop Root, a lens blur moves the lens's pixels by 11–14 levels in light (`blurcheck.json`).

On contrast, by the §9.5 method (the pixels directly behind each glyph), my max-scroll rows hold up:
- the lowest glyph pixel at rest is 5.11 or above in dark glass and 5.91 or above in light glass;
- held, it is 4.58 or above.

A's 4.22–4.47 are background pixels anywhere in the label box, with saturated tags behind the bar, and I did not reproduce that content. If the PM wants A's case covered, the levers inside the rules are the island's own fill (`--glass-island-bg`) or a measured step in the lens tint. A lens filter is not one of them.

## State matrix (C9 lens, active label p10 unless noted)

| State | Light | Dark | Evidence |
|---|---|---|---|
| Rest, glass (Today), 320–430, top / mid / max | PASS 5.94–6.98 | PASS 5.18–6.53 | `rest.json` |
| Rest, solid (Progress) | PASS 7.23–7.49 | PASS 7.74–8.28 (single descender pixels 4.11 / 4.30 at 320: B-2) | `rest.json` |
| Held, glass | PASS 5.69–6.62 | PASS 4.64–5.78 (tightest: 320, max scroll) | `rest.json` |
| Held, solid | PASS 6.79–6.97 | PASS 6.83–7.45 | `rest.json` |
| Icons, all of the above | PASS, 5.67 or above | PASS, 4.60 or above | `rest.json` |
| Inactive labels, all of the above | PASS, 5.30 or above | PASS, 4.91 or above | `rest.json` |
| Glide into or out of glass, 0–280 ms | PASS, 5.13 or above (320, 375) | **FAIL in motion** as built (4.13–4.49 arriving, 4.14–4.19 leaving); PASS with B-3 | `motion*.json` |
| Glide, solid to solid | not measured | PASS, 5.24 or above | `motion-dark-*.json` |
| Inactive press | PASS | PASS | `press-*.json` |
| Reduced transparency / Increase Contrast | PASS 7.50 | PASS 7.14 | `a11y.json` |
| Forced colours, rest and held (column = OS contrast theme) | Ring cut under the label: B-2 | Ring cut under the label: B-2 | `fcring.json` |
| Forced colours, glide | FAIL as built (C-1), PASS with B-3 | FAIL as built (C-1), PASS with B-3 | `a11y.json` |
| Reduced motion | not separately measured (the rules are theme-free) | PASS | `a11y.json` |
| 768 / 1280 / 1512 | n/a: the island exists only at 600px and below | n/a | |

## Checks not done

- **iOS simulator and device (WKWebView).** Key D covered `:active`, the live Reduce Transparency toggle and the long-hold callout. The founder's real-device pass still owes the stretch feel at 60/120Hz, haptics and Reduce Motion through the Settings toggle.
- **Firefox and WebKit forced colours.** Playwright WebKit draws no blur.
- **A-1's content.** I did not reproduce key A's saturated-tag content behind the bar.
- **Widths for some variants.**
  - Opaque, forced-colours and reduced-motion variants: 375 only. Key A ran reduced transparency at all three widths.
  - The light glide was measured at 320 and 375, not 430.
- **Fixes run in a build.** B-1, B-2 and B-3 were checked as injected CSS, not in a build.
  - B-1 and B-3 were checked together at 375 only (`final.json`).
  - B-2 was checked for geometry and the ring at all widths, but not for contrast. Moving the label away from the rim can only remove rim-crossing pixels.
- **The badge with B-2.** It was computed from the pill anchor, not captured.

## Evidence index

All files are in `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/B/`.

| What | Files |
|---|---|
| Rest and held | `rest.json`; crops `r-*` |
| Glide (base, colour retimes, no-lift) | `motion-dark-{320,375,430}-base_c200_c240_nolift-*.json`; frames `m-*` |
| Glide (shape-only) | `motion2-dark-{320,430}-shape.json`, `motion2-dark-375-nolift_shape.json`, `motion2-light-375-base_shape.json`, `motion2-light-320-base.json`; frames `n-*`; `sheet-peak-375.png` |
| Press | `press-{dark,light}.json`; frames `p-*` |
| Accessibility | `a11y.json`; `a-*`; `sheet-a11y.png`; `fcring.json`, `fcr-*`, `sheet-fc-ring.png`, `zoom-fc-a-fc-asbuilt-rest.png` |
| Family | `family.json`; `f-375-*` |
| Rim and shadow variants | `variants-{light,dark}.log/.json`; `v-375-*`; `sheet-rim-{light,dark}.png` |
| Geometry | `geom.json`; `g-*`; `sheet-geom-375.png`; `zoom-descender.png` |
| Blur check | `blurcheck.json`; `bc-*` |
| Fixes combined | `final.json`; `fin-*`; `sheet-final-375.png` |
