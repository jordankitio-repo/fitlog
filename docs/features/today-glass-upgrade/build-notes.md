# Today · Liquid Glass upgrade: build notes

Engineer, 2026-12-13. Branch `feat/today-glass-upgrade`, on top of f31ee80. Built from `design-spec.md` §3, including founder decisions D1 to D3. Nothing was pushed or deployed. The app was not started.

Skills used: liquid-glass (SKILL.md, references/web.md), gardnr-design (`docs/design-system.md`), webapp-testing patterns (a static Playwright harness against the built CSS; no app running).

## What was built

- **Sheet skeleton (A10, §3.6).** Each overlay is now a still `.sheet-layer` holding a `.sheet-scrim` and the panel as siblings. The layer never animates, fades, filters or masks. This applies to:
  - Modal (sheet)
  - ActionSheet
  - ConfirmDialog (`.is-alert` + `.alert-panel`)
  - the NotificationCenter phone sheet

  The backdrop click moved to the scrim. ActionSheet's arming `pointerdown` sits on the layer. Panels still stop click propagation, as they did before.
- **Glass sheets (§3.2 to §3.4)**, only under `:root[data-material="glass"]`:
  - **Tokens:** `--glass-sheet-bg` .90, `--glass-sheet-full-bg` .94, `--glass-sheet-well`, `--glass-sheet-divider`, `--glass-sheet-fill-2` (plus `-rest` at alpha 0), `--glass-scrim`, `--radius-sheet` 24, `--sheet-inset`, `--sheet-offset`. All are rgba() literals.
  - **Panel:** glass fill, top-lit edge, `--shadow-dropdown` and the blur.
  - **Scoped tokens inside the panel:** `--color-bg`, `--color-border` and `--color-surface-2` are re-pointed there, so fields, dividers and ghost buttons follow with no per-component edits.
  - **Scrim:** dims only, no blur.
- **Shapes (§3.3):**
  - Phone half sheets float: inset 12, lifted by `--sheet-offset`, radius 24 on all four corners, full edge. The bottom paddings lose the safe area. With the keyboard up they ride on `--kb-inset`.
  - Full-height sheets (Add food, Saved meals) stay attached, with top corners 24 and the .94 fill.
  - Tiles get radius 24.
  - The alert gets radius 24 and padding 16.
- **Per surface:**
  - ActionSheet icons go faint → muted; destructive stays red.
  - Notification rows rest on `--notif-row-rest` (the fill's rgb at alpha 0, not `transparent`).
  - Photo-viewer arrows get the blur, keeping their .72 dimming fill.
- **Motion (§3.6):**
  - Phone floating rise travels `100% + lift`.
  - ConfirmDialog pops in and out in glass.
  - The photo viewer gets a 150 ms glass exit fade.
  - Under reduced motion (`prefers-reduced-motion` / `data-motion="reduced"`), glass sheets, dialogs and the viewer use the 180/150 ms fades. They outrank the global zeroing rule, and `data-motion="full"` still wins.
- **D2 zoom.** `utils/sourceZoom.js` holds the pure logic: keyframes, the gate, fps and health. `hooks/useSourceZoom.js` runs it.
  - Add food grows from the pinned Log food pill and Saved meals from the Saved meals pill. The photo viewer grows from the slot whose menu opened it. All three shrink back on close.
  - Duration 380 ms on `--ease-glide`. Content fades in from 40%. Close takes 200 ms (150 ms for the viewer).
  - It is a Web Animation on the overlay element itself, layered over the CSS rise. When it doesn't run, the shipped motion plays. It doesn't run when:
    - glass is off;
    - motion is reduced;
    - `Element.animate` is missing;
    - the source is missing, detached, zero-sized or off screen;
    - on close, the source has faded out (the keyboard hid the pins);
    - the device failed the frame-rate gate: two consecutive zooms under 50 fps (rAF-measured), stored in `localStorage` under `gardnr-zoom-health`.
  - Every other way in (a slot's "Add food", Re-log, Quick Actions, Saved meals inside Add food) rises as before. The pill refs are cleared when the sheet closes.
- **Status-bar scroll edge (S15).** A second element in AmbientLayer's portal: a 12 px blur with no fill, masked out over 16 px, phone only. `max-height: env(safe-area-inset-top) * 1000` keeps it at 0 height without a top safe area.
- **Island (A4).** An `rgba()` fill line now comes before the `color-mix()` line, in both themes. Fill only.

## Fixed in scope (both materials), flagged

1. **Add food's keyboard rule never matched (designer's question: yes, a real bug).** `tall` was dropped from Add food in ddd208b, a commit about Saved meals wrapping. Copy day lost it in the same commit, which was intended. Without `.is-tall`, `.modal-sheet.add-food-sheet.is-tall` in today.css never matched, so with the keyboard up the Add entry footer stayed under the keyboard. Restoring `tall` brings back the approved 92dvh large detent (design-verdict "Surface") and the keyboard rule. In solid this changes Add food from content-sized to 92dvh on a phone.
2. **The photo viewer opened under the Progress photos sheet on Today.** It sat at z 2000 under the sheet's 4000. It is now at 4000, and DOM order puts it on top. On the Progress page this only matters against the PWA update prompt (3000), which the viewer now covers.

## Found: the build strips half of every blur pair (glass fixed, solid flagged)

Vite 8 minifies CSS with Lightning CSS. Lightning CSS treats `-webkit-backdrop-filter` and `backdrop-filter` as one property and keeps only the later declaration's form:
- **Unprefixed first:** the unprefixed line is dropped from `dist/`, so Chromium and Firefox get no blur.
- **`var()` last:** the prefixed line is rewritten to `var()` too, which old iOS drops.

The only form that survives both ways is the prefixed line first, with the same literal in both lines. I checked this in `dist/`.
- Every glass blur now uses that form, including f31ee80's island, pins and select bar, which were shipping prefixed-only. `glassSheetsCss.test.js` holds the source to it.
- **Not changed, so solid stays identical to main:** the solid island (`.gnav-bottom`) and the solid sheet scrim. In production they ship prefixed-only, so Chromium and Android never got their blur. Open question 1.

## Deviations from the spec

- **New motion is gated to glass.** ConfirmDialog's pop, the reduced-motion fades and the viewer's exit fade only run in glass. The brief requires solid to match main, and §3.6 doesn't gate them. A one-selector change opens them app-wide if wanted.
- **The solid panel still fades with the scrim.** As the scrim's child, the panel used to inherit its fade.
  - Phone: the panel now runs that same fade itself, which is exact.
  - Tile: it gets a `filter: opacity()` fade, which multiplies with the pop's opacity the way a parent's did. It fills `backwards` only, so no filter stays on a resting panel.
  - Glass panels drop both.
- **The scrim sits behind the panel with `z-index: -1` inside the layer**, so the panel needs no `position` of its own. That keeps the containing block of anything absolutely placed inside it unchanged.
- **The centred (non-sheet) Modal is unchanged.** Nothing on Today uses it.
- **`--glass-sheet-fill-2-rest` is an extra token** for the S12 "same rgb at alpha 0" rule.
- **Floating max-height** is `min(85dvh − offset, 100dvh − lift − safe-top − 16)`, so a floating sheet lifted by the keyboard never runs off the top.

## Test and build output

- `npx vitest run --exclude ".claude/**"`: **94 files, 1246 passed, 2 skipped.** New tests:
  - `src/utils/sourceZoom.test.js`: keyframes, radius compensation, the gate, fps, health.
  - `src/components/glassSheets.test.jsx`: the skeleton, scrim dismissal, ActionSheet arming, ConfirmDialog solid vs glass exit, and zoom gating (glass, solid, reduced motion, no origin, degraded, no `animate`).
  - `src/glassSheetsCss.test.js`: the layer never animates, the build-safe blur form, rgba tokens, the island fallback order, glass scoping, the reduced-motion exceptions, the viewer's z-index, the scroll edge.
- **eslint** on every changed file: 0 errors. The 3 warnings in Log.jsx were already on f31ee80.
- **`npm run build`**: passes. The chunk-size warning was already there.
- **Solid-path pixel check.** A static harness loads the built CSS of f31ee80 and of this branch into a hand-made Today plus each overlay (half, tall, action, alert, none) at 390 and 1280, in dark and light:
  - WebKit: **0 differing pixels in all 20 cases.**
  - Chromium: at most 1/255 (2/255 on the light alert). That is compositing rounding; the panel now composites in its own layer rather than its parent's.
- **Glass screenshots** (WebKit; 390, 320, 1280; dark and light; plus mid-rise and mid-zoom frames) are in `/private/tmp/claude-501/s/903702631404/scratchpad/glass-qa/shots/`. The panel is still blurred mid-rise, so A10 holds.

**Frame rate.** 390×844 @3x, a 390×776 glass panel, measured with rAF, five runs each:

| Engine | CPU | Zoom fps | Plain rise fps |
|---|---|---|---|
| Chromium | 1× | 60, 60, 60, 60, 60 | 60 ×5 |
| Chromium | 4× | 60, 59.9, 59.9, 60, 60.1 | 57.2, 60, 60.1, 60.1, 60.1 |
| Chromium | 6× | 60.1, 60.1, 60, 60, 59.9 | 57.3, 60, 60, 60, 60 |
| WebKit (Mac) | 1× | 57.1, 60.8, 60.3, 60.6, 60.4 | 61, 59.5, 61.2, 59.9, 61.3 |

These numbers are a lower bound on cost, not an iPhone measurement:
- the harness has no React render on open;
- Playwright WebKit can't be CPU-throttled;
- the desktop GPU flatters `backdrop-filter`.

The on-device gate exists for this reason. It still needs the spec's oldest-iOS-sim and mid-Android checks.

## Open questions

1. **Solid blur in Chromium (architect / designer).** Should the solid island and solid sheet scrim be reordered so Chromium and Android get the blur main always meant them to have? It is a one-line reorder each. I left it because it changes the solid path.
2. **New motion app-wide? (designer).** Should ConfirmDialog's motion and the reduced-motion fades apply in solid and on every page?
3. **Designer-owned doc changes are still pending:** B4 rule 4 ("sheets stay SOLID") now contradicts the code, plus the glass token table, the radius entry (`--radius-sheet` 24) and the new build-safe blur rule.
4. **The long-press hint (A21)** at `Log.jsx:1966` is still passed and never rendered. Flagged to the PM, not fixed.

## Go-live checklist (from spec §6)

- [ ] Designer QA matrix, §6.2: every surface × width × theme × material × data, against the running branch (Sonnet IC).
- [ ] Oldest iOS simulator: island opaque in solid (A4), sheets fall back cleanly, ambient flat (A20). Zoom fps on S1, and on two stacked panels (S11 over S5) closing.
- [ ] Mid Android (or Chrome with 4× CPU on the real app): S1 rise and zoom fps.
- [ ] Accessibility: focus order, Esc closes the top overlay only, focus returns to the opener, VoiceOver dialog names unchanged, forced colours → solid.
- [ ] Real-phone list (end of work): scroll edge under the status bar in the native app and standalone PWA; keyboard on floating Workout, Steps, Weight and Measurements; Add food footer on the keyboard; viewer zoom from a slot.
- [ ] Founder sees it running before any go-live question.
