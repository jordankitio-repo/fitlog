# Today: day-change motion spec

Owner: designer. 2026-12-11. Founder asks: "rolling days under the glass", and a swipe must not "appear snappily". Glyph: "no border around it ... the outline of the glyph can turn green". Built from the WIP diff (WeekStrip.jsx, weekStrip.js, today.css, Log.jsx). Rules: `docs/design-system.md` (D2, B4, 11px floor, green = focus), architecture-review §3 (WAAPI and rAF must call `prefersReducedMotion()`).

## 0. Tokens (add to `index.css :root`, replace literals)

| Token | Value | Use |
|---|---|---|
| `--ease-glide` | `cubic-bezier(0.32, 0.72, 0, 1)` | house curve (sheets, push, onboarding). Rail roll, settle, content in, title |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | content out |
| `--dur-exit` | `140ms` | content out |
| `--dur-enter` | `280ms` | content in (transform); opacity runs 200ms |
| `--dur-color` | `150ms` | glyph colour, chip edge |

Delete `--ease-roll` (its 1.25 overshoot makes a date bounce past and come back; a picker lands, it does not spring). JS reads the same numbers from one `src/utils/motion.js` export, not from new literals.

## 1. Rail (PITCH 48, cell 44x56, rail max 528 = 11 cells)

- **Tap or key, n days:** roll `min(240 + 60·|n|, 480)` ms, `--ease-glide`. One day = 300ms, a week = 480ms. Starts on the press frame.
- **What is drawn during a roll:** the union of the old and new windows (`reach` each side of both), so no frame shows an undrawn edge. Trim to the new window after `transitionend`.
- **Long jump (|n| > 7, calendar, Home):** no roll. Cells fade out 100ms, track moves with no transition, cells fade in 180ms `--ease-glide`. Chip stays put. Set `FAR = 7`.
- **Drag:** 1:1 with the finger. Slop 8px, subtracted (`drag = dx − sign(dx)·8`) so the rail never jumps 8px when it engages. Write `transform` to the track ref in a rAF; no `setState` per move. Past today: resistance `1/3`.
- **Release:** target = `round(−(drag + v·100)/PITCH)`, v in px/ms over the last 80ms, clamped to ±7 days. Settle `clamp(|remaining px|·2.5, 200, 420)` ms, `--ease-glide`. Content starts its out-move at release, not during the drag.
- **Distance fade:** opacity only, `max(0.6, 1 − 0.13·dist)`; the 18% edge mask does the rest. **No scale**: scale 0.84 put the 11px weekday at 9.2px, under the floor.
- **Trackpad:** non-passive `wheel` listener (`addEventListener(..., { passive: false })`). When `|deltaX| > |deltaY|`, `preventDefault()`. One day per 48px of travel, at most one step per 120ms; momentum after reaching today is dropped. Rail gets `overscroll-behavior-x: contain`.

## 2. Content (`.today-cols`)

| Phase | Opacity | Transform | Duration, easing |
|---|---|---|---|
| Out (on press/release) | 1 → 0 | 0 → `−dir·24px` | `--dur-exit`, `--ease-exit` |
| Hold (fetches pending) | 0 | `−dir·24px` | until **all** of the day's fetches land |
| In | 0 → 1 (200ms) | `dir·24px` → 0 | `--dur-enter`, `--ease-glide` |

- `dir` = −1 going back (old day leaves right, new day arrives from the left, like the rail). 24px, not 32: the card stack is wide and 32 reads as a page change.
- In starts at `max(out end, data landed)`. A cached or fast day never waits past the out-move.
- **No stagger.** One surface moves as one. A 6-card stagger adds ~200ms to every swipe and is tiring on the 5th swipe in a row.
- **Slow load:** if data has not landed **400ms** after the press, show the Skeleton set in place (opacity 0 → 1, 150ms, no slide). Once shown it stays at least **300ms** (no flash). When data lands: skeleton out 120ms, content in as above.
- **Error:** the error state slides in as content does; the rail keeps the new day.
- **Rapid changes:** a press during Out or Hold updates `dir` and keeps holding; only the latest `loadSeq` slides in. A press during In: `commitStyles()`, cancel, start Out from the current values.
- **Layout:** during Hold, `.today-cols` keeps `min-height` = its last height so the page does not collapse and jump scroll. Cleared after In. `will-change: transform, opacity` only while animating; `fill: none` on In.
- **Stays still:** header, rail, glyph, pinned Log food bar, ambient layer, tab bar.

## 3. Title (`h1` + day-type line)

Swaps on the press frame (it follows the rail, not the data). In only: opacity 0 → 1 and `translateX(dir·8px)` → 0, 240ms, `--ease-glide`. No out-move. Today's existing 6px vertical rise is replaced.

## 4. Ring and macro figures

Arrive settled. On a day change the ring and macros **do not** count up or sweep: `useCountUp` already snaps on `resetKey` (the day), and the snap happens while the content is at opacity 0, so nobody sees it. Counting up from 0 on every swipe would claim something changed. The 200ms count-up stays for edits within a day. In-day count-up must not start until In has finished (on a day change it never runs).

## 5. Calendar glyph (44x44 hit, 18px icon)

| State | Glyph colour | Surface |
|---|---|---|
| Rest | `--color-text-dim` | none |
| Hover (`hover: hover` only) | `--color-text`, `--dur-color` ease | none |
| Pressed (`:active`) | `--color-primary`, instant in, `--dur-color` out | none |
| Open (picker showing) | `--color-primary` | none |
| Keyboard focus (`:has(input:focus-visible)`) | `--color-primary` | 36x36 well, `color-mix(in srgb, var(--color-text) 8%, transparent)` over the surface colour, `--radius` |

- **No outline, border or box-shadow, ever.** Pointer and touch users see only the glyph's stroke turn green.
- **Keyboard users** get the green stroke plus the soft well (the house rule: focus lights the surface, it does not flash a border). Measure ≥3:1 for the well-plus-green against rest in light, dark and glass.
- **Open** is a class `is-open` set on the input's `click`, cleared on `change`, `blur`, `cancel` and Escape. Not `:focus-within`, which keeps the glyph green after a mouse pick on desktop.

## 6. Rail focus (fixes clipping)

On `.day-rail:focus-visible`, the chip's own 1px edge turns `--color-primary` (`--dur-color`); the selected number turns green too. Nothing is drawn outside the chip, so `overflow` and the mask cannot clip it. No `outline-offset`.

## 7. Reduced motion (`prefersReducedMotion()`, OS or in-app override)

Rail: rolls become jumps, drag stays 1:1 (direct manipulation), release jumps. Content: opacity only, out 90ms, in 120ms, no translate. Title: no animation. Figures: snap (already). Skeleton rule unchanged. Colour changes stay (not motion). Replace Log.jsx's `matchMedia` check with `prefersReducedMotion()`.

## 8. Acceptance (designer QA re-check)

Must-fix, from my CHANGES verdict:
1. `.day-rail-chip` has no `backdrop-filter` (it blurs nothing; B4 keeps blur to the island and pinned surfaces). Glass bg + glass border only.
2. Rail focus indicator per §6, fully visible at 375 and 1512, light, dark, glass.
3. `FAR = 7` plus union drawing: frame-step a 7-day roll at 1512, no blank cell in any frame.
4. Wheel per §1: non-passive, ≤1 step/120ms, a hard two-finger swipe in Safari and Chrome (Mac) never navigates back.
5. Keys: ArrowLeft/ArrowDown −1, ArrowRight/ArrowUp +1, PageUp/PageDown ∓7/±7, End today, Home the earliest day with data (imported history included). `aria-valuemin` = that day's offset (architect: source it; fallback `profile.created_at`), not −3650.

Should-fix: memoise `days` on `(value, today, reach)`; rAF drag (§1); slop subtraction; no scale (§1); tokens (§0); clear the `blockClick` timer on unmount; at ≥768 the row is a fixed 576px (528 + 4 + 44) so the glyph sits at the rail's end, not at the far edge of the 1280 column. §5 glyph states, §2 content timings and §7 are acceptance items too.

Matrix to screenshot or frame-step: 375 / 768 / 1280 / 1512 × light / dark / glass × day with none / one / many entries, for: tap 1 day, drag-release, 7-day key jump, calendar jump, slow load (throttle to 800ms), reduced motion.
