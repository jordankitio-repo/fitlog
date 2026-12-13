# Island glass: design review

Designer, 2026-12-13. Build `679ebf7..a8ee74c` on `feat/today-glass-upgrade`, checked against `design-spec.md` (C1 to C8, option B, Q2 stretch) and `spec.md` (18 ACs). I ran my own captures on a local dev server, which I started and stopped myself. The temporary data has been deleted: 5 meals on today and 12 unread coach messages for the seeded client. Evidence is in `/private/tmp/claude-501/s/080491667922/scratchpad/island-qa/`.

**Verdict: PASS WITH FIXES.** One fix is applied in this review (light glass fill). One fix is required, and it needs a founder nod because it changes a value the founder decided (stretch timing). Three checks are owed on the iOS sim.

## Method note (read first)

**Playwright's default headless Chromium does not draw the island's blur.** The island is a rounded `overflow: hidden` element, and in default headless Chromium the text behind it stays crisp. Playwright WebKit draws no backdrop blur at all: the on/off pixel diff was 0.00.
- `probe-c-headless.png` and `probe-c-angle.png` show the same bare page captured both ways. On a GPU (`--use-angle=metal --enable-gpu --ignore-gpu-blocklist`), the 20px blur wipes the text out, as it does on iOS.
- So the engineer's C8 trigger ("meal names legible through the bar", `island-build/sheet-c8-dark.png`) and Q5 ("meal text through the light bar") were capture artefacts. Text does not show through the bar on a real device.
- Contrast measured without the blur is also not the shipped value. Every number below was measured on GPU Chromium.
- Recorded in `docs/team/discoveries.md` (2026-12-13, designer).

## Results by AC and state

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Opaque under Reduce Transparency and Increase Contrast, both themes, every tab | **PASS.** `data-transparency="reduced"`, `backdrop-filter: none`, fill rgb(251,252,251) / rgb(20,20,20), border `--color-border-strong`, shadow kept | `index.css:2039-2045`; `s-rt-*`, `s-cm-*` |
| 2 | iOS Reduce Transparency toggled live | **OWED (sim)** | `main.jsx:44` (bridge is unit-tested only) |
| 3 | Signal written before render, never from missing blur support | PASS (unit tests, code read) | `utils/material.js` `shouldReduceTransparency` |
| 4 | Forced colours | **PASS.** Canvas bar, CanvasText labels, Highlight label inside a 2px Highlight ring, no blur, no shadow | `index.css:2051-2068`; `s-fc-light-today`, `s-fc-dark-today` |
| 5 | Material fades with the glide, blur constant | PASS. Fill, edge and shadow tween; blur is `blur(20px) saturate(1.8)` in every frame | `g-375-*-ship-today-progress-*` |
| 6 | Lens centred on its tab | **PASS.** dx = dy = 0 in all 80 rest captures (4 tabs, 320/375/430, both themes) and for solo (3 tabs) and coach (2 tabs) at 320 and 375 | `rest.json`, `states.json` |
| 7 | Height 50, offsets unchanged | PASS. 50 everywhere | `rest.json` |
| 8 | Label clear of selector | N/A under B (the label sits inside the lens) | — |
| 9 | Colour arrives with the lens | PASS. The new label is at full ink by 280-300ms | glide frames |
| 10 | Press .94, label and lens unmoved | PASS with a mouse (`matrix(0.94…)`). The tab ink stayed muted while hovered, so the hover exclusion works. **WKWebView `:active` is OWED (sim)** | `index.css:1962-1966`; `press-held-dark.png` |
| 11 | Top-lit edge in glass only | PASS | `index.css:2029` |
| 12 | `--shadow-island` in both themes, visible on dark solid | PASS | `index.css:49, 303`; `r-375-dark-progress-top-island.png` |
| 13 | Reduced motion: one-frame change, no stretch, no press scale | PASS. OS setting and `data-motion="reduced"` give no animations and a 1e-5s duration; `data-motion="full"` brings back the glide and the stretch | `index.css:2007-2012` |
| 14 | Labels ≥4.5:1, icons ≥3:1, every width × theme × material, every 120px of scroll, populated day | **PASS after the Q5 fix.** Worst inactive label 4.69 (dark 320, y840); worst active label on the lens 4.91 (dark 320). Before the fix, light 320 was **4.48, a FAIL** | `rest.json`, `q5-light.json` |
| 15 | C8 recorded | Triggered for the wrong reason (artefact, see the method note), but **the .30 stands on contrast**: dark .18 measured 4.15 on GPU, .30 measures 4.69 | `q5-dark.json` |
| 16 | Build keeps the blur lines | Engineer's check accepted (`dist/` inspected) | build-notes |
| 17 | Out of scope untouched | PASS. Routes, labels, icons and ARIA are unchanged. "Coach, 12 unread" and "9+" are unclipped at 320 and 375, both themes, glass and solid | `s-badge-*` |
| 18 | Design system updated | PASS. The light fill row has been updated by this review | `design-system.md:1017` |

## Deviations judged

1. **Dark fill .18 → .30: KEEP.** The trigger evidence was wrong, but the AC 14 floor needs the change anyway (4.15 → 4.69). It still reads as glass. It is lighter than the cards (.45) and the pins (.72), so the layering order holds. The comment and the B4 row now give the contrast reason.
2. **`--glass-island-active` (#4ade80 dark, #14532d light): KEEP.** Re-checked on GPU with `--color-primary` on the lens: 3.75 (dark 320) and 4.17 (light 320). Both fail, so the token is needed. #14532d is already the pinned-accent green, so it is not new to the palette. #4ade80 is new, but it is the green-400 step of the primary ramp and is confined to one documented slot. The ink shifts slightly when you move between Today (glass) and the other tabs (solid). That shift is accepted: it fades with the C2 glide.
3. **Label gap 1px: KEEP.** Under B the icon and label are centred in the 42px lens. 3px was option A's fix.
4. **Lens radius 999px: KEEP.** It computes to 21 and keeps the radius scale at three values.
5. **Forced colours as a 2px Highlight ring: KEEP.** It is better than my spec: a wash under a Highlight label would have cut its contrast.
6. **Hover rules skip `.gnav-tab`: KEEP.** `:where()` holds the old specificity. I checked that the hovered island tab keeps its own ink.
7. **Blur on the solid island in production Chromium and Android: ACCEPTED, and intended.** The source always asked for it (F3). WebKit already ships it, so Android now matches iOS. It costs one 50px fixed element, and the 82% fill carries legibility if a device drops the blur. One follow-up: the solid-mode contrast rows were measured with the blur on, so they hold.

## Q5 decision: light fill raised, applied

`--glass-island-bg` light **.22 → .34** (`index.css:414`, B4 row `design-system.md:1017`).
- Why: the inactive Progress label over the green ambient disc measured **4.48:1** at 320 on GPU, which breaks the floor.
- Measured candidates (worst, 320 / 375):

| Light fill | 320 | 375 |
|---|---|---|
| .22 | 4.48 | 5.15 |
| .34 | 4.87 | 5.47 |
| .40 | 5.08 | 5.63 |
| .45 | 5.27 | 5.78 |

- I chose .34, the smallest value with margin. It still reads as glass (`sh-q5gpu.png`).
- The ghosting the engineer reported is the headless artefact, not a real defect.
- `glassSheetsCss`, `material` and `islandSelector` tests pass after the change.

## Required fix (founder nod): stretch timing

The stretch peaks at 40% of the time, but under `--ease-glide` the lens has already covered **92%** of its travel by then (Progress→Profile at 152ms: centre 285 of 306). So the lens arrives and then swells and shrinks in place. At t=190 it is still 7.6px wider than its tab while barely moving. That reads as the wobble the go-live checklist warns about, not as liquid travel. Compare `sh-stretch-sbs.png`: left is as shipped, right is the fix.

```css
@keyframes gnav-lens-stretch {
  0%   { transform: scaleX(1); }
  18%  { transform: scaleX(1.10); }
  60%  { transform: scaleX(1); }
  100% { transform: scaleX(1); }
}
```

- With this change the peak falls at about 70ms, which is mid-travel at top speed. The lens is back to its own width by about 230ms, before it lands.
- The change goes in `index.css:2003-2007`. No test pins the 40%.
- The founder's Q2 answer was "peak at 40%", a number that came from my spec. I have not applied the change, and it is logged in `team-log.md` as Q6.

## Owed on the iOS sim (founder device pass)

- **AC 2:** Reduce Transparency, then Increase Contrast, toggled with the app open on Progress and on Today. The island goes opaque without a reload and comes back when the setting is turned off.
- **AC 10:** with a tab held, `:active` fires in WKWebView and the pill sits at .94.
- **Cold start:** on a client, no glide or stretch is visible under the splash redirect.
- **Stretch feel:** at 60/120Hz, after the timing fix.
