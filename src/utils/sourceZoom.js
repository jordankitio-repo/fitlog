// The source zoom (today-glass-upgrade spec §3.5, founder decision D2): Add
// food grows out of the Log food pill, Saved meals out of the Saved meals pill,
// and the photo viewer out of the slot it was opened from. iOS 26's zoom
// transition, approximated with the Web Animations API on the overlay's own
// element (never a parent of a glass element: liquid-glass web.md §4).
//
// It is an EXTRA, never the only way in. Every condition below falls back to
// the shipped motion (the sheet's rise, the viewer's fade), which the CSS
// plays anyway: the zoom only overrides it while it runs.
//   - glass is off (the solid design keeps the shipped motion exactly);
//   - reduced motion (the CSS swaps movement for a fade);
//   - no Element.animate;
//   - the source is gone, zero-sized or off screen;
//   - this device dropped under MIN_FPS on SLOW_RUNS_TO_FALL_BACK zooms in a
//     row (the spec's frame-rate gate, measured on the device itself).
//
// Pure functions first (unit tested), then the thin DOM readers the hook uses.

import { prefersReducedMotion } from './motion'
import { isGlassOn } from './material'

export const ZOOM_IN_MS = 380
export const ZOOM_OUT_MS = 200
// --ease-glide, the house curve the sheets rise on.
export const ZOOM_EASE_IN = 'cubic-bezier(0.32, 0.72, 0, 1)'
// The shipped sheet fall curve.
export const ZOOM_EASE_OUT = 'cubic-bezier(0.4, 0, 1, 1)'
// The overlay's content fades in from 40% as it grows (D2).
export const CONTENT_FROM = 0.4
export const MIN_FPS = 50
export const SLOW_RUNS_TO_FALL_BACK = 2
export const HEALTH_KEY = 'gardnr-zoom-health'

const round = (n) => Math.round(n * 1000) / 1000
// A scale is multiplied by the target's size (up to ~800px), so it keeps more
// places: at 3 decimals the grown shape missed the source by a fifth of a px.
const fine = (n) => Math.round(n * 1e6) / 1e6

// A rect worth zooming from or to: has area and is at least partly on screen.
export function rectUsable(r, vw, vh) {
  if (!r) return false
  return r.width >= 1 && r.height >= 1 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh
}

// One corner's rendered radius in px, from a computed value ("999px", "8px",
// "24px 24px", "50%"), clamped the way CSS clamps it: never past half the box.
export function cornerRadius(value, width, height) {
  const first = String(value || '0').trim().split(/\s+/)[0]
  const n = parseFloat(first)
  if (!Number.isFinite(n) || n <= 0) return 0
  const px = first.endsWith('%') ? (n / 100) * Math.min(width, height) : n
  return Math.min(px, width / 2, height / 2)
}

// The two keyframes that carry an element from `from` (the source's rect) to
// `to` (its own laid-out rect). transform-origin is the top-left corner, so
// the translate is the corner-to-corner offset and the scale is per axis.
// Corners are written in the element's own (unscaled) space so that, once
// scaled, they render as the SOURCE's corners at the start (a pill stays a
// pill) and as the element's own at the end. `toRadii` is [tl, tr, br, bl].
// `holdOpacity` pins opacity at 1 so a CSS fade underneath (the tile's pop,
// the viewer's fade) cannot dim the growing shape.
export function zoomKeyframes(from, to, { fromRadius = 0, toRadii = [0, 0, 0, 0], holdOpacity = true } = {}) {
  const sx = from.width / to.width
  const sy = from.height / to.height
  const dx = from.left - to.left
  const dy = from.top - to.top
  const r = Math.min(fromRadius, from.width / 2, from.height / 2)
  const startCorner = `${round(r / sx)}px ${round(r / sy)}px`
  const names = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']
  const start = { transformOrigin: '0 0', transform: `translate(${round(dx)}px, ${round(dy)}px) scale(${fine(sx)}, ${fine(sy)})` }
  const end = { transformOrigin: '0 0', transform: 'translate(0px, 0px) scale(1, 1)' }
  names.forEach((name, i) => {
    const R = toRadii[i] || 0
    start[name] = startCorner
    end[name] = `${round(R)}px ${round(R)}px`
  })
  if (holdOpacity) { start.opacity = 1; end.opacity = 1 }
  return [start, end]
}

// The content inside the growing shape.
export function contentKeyframes() {
  return [{ opacity: CONTENT_FROM }, { opacity: 1 }]
}

// Whether the zoom may run at all, before any rect is read.
export function zoomAllowed({ glass = false, reducedMotion = false, canAnimate = false, degraded = false } = {}) {
  return glass && !reducedMotion && canAnimate && !degraded
}

// Frames per second from requestAnimationFrame timestamps (ms). Fewer than
// three frames says nothing (null): the tab was hidden or the run was cut.
export function fpsOf(times) {
  if (!times || times.length < 3) return null
  const span = times[times.length - 1] - times[0]
  if (!(span > 0)) return null
  return ((times.length - 1) * 1000) / span
}

// The device's running verdict. A slow run counts; a good run resets the
// count; SLOW_RUNS_TO_FALL_BACK in a row turns the zoom off on this device
// (one cold first open is not a verdict). Once off it stays off.
export function nextZoomHealth(prev, fps) {
  const base = { slow: 0, off: false, ...(prev || {}) }
  if (fps == null) return base
  const slow = fps < MIN_FPS ? base.slow + 1 : 0
  return { slow, off: base.off || slow >= SLOW_RUNS_TO_FALL_BACK, fps: Math.round(fps) }
}

// ---- DOM readers (not unit tested beyond jsdom smoke) ----------------------

function storage() {
  try { return typeof window !== 'undefined' ? window.localStorage : null } catch { return null }
}

export function readZoomHealth() {
  try { return JSON.parse(storage()?.getItem(HEALTH_KEY) || 'null') || { slow: 0, off: false } } catch { return { slow: 0, off: false } }
}

export function recordZoomRun(fps) {
  const next = nextZoomHealth(readZoomHealth(), fps)
  try { storage()?.setItem(HEALTH_KEY, JSON.stringify(next)) } catch { /* private mode: no verdict kept */ }
  return next
}

export function readZoomEnv(doc = typeof document !== 'undefined' ? document : undefined) {
  const root = doc?.documentElement
  return {
    glass: isGlassOn(root),
    reducedMotion: prefersReducedMotion(),
    canAnimate: typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function',
    degraded: readZoomHealth().off,
  }
}

// Counts animation frames until stopped. Its verdict is void if the page was
// hidden at any point (rAF stops, which is not jank).
export function startFrameMeter(win = typeof window !== 'undefined' ? window : undefined) {
  if (!win?.requestAnimationFrame) return { stop: () => null }
  const times = []
  let hidden = false
  let id = win.requestAnimationFrame(function tick(t) {
    if (win.document?.hidden) hidden = true
    times.push(t)
    id = win.requestAnimationFrame(tick)
  })
  return {
    stop() {
      win.cancelAnimationFrame(id)
      return hidden ? null : fpsOf(times)
    },
  }
}
