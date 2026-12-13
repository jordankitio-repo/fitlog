import { useLayoutEffect, useRef } from 'react'
import {
  ZOOM_IN_MS, ZOOM_OUT_MS, ZOOM_EASE_IN, ZOOM_EASE_OUT,
  rectUsable, cornerRadius, zoomKeyframes, contentKeyframes, zoomAllowed,
  readZoomEnv, recordZoomRun, startFrameMeter,
} from '../utils/sourceZoom'

// Grows an overlay out of the control that opened it, and back into it on
// close (D2; utils/sourceZoom.js has the why and every fallback).
//
//   open      the overlay's open prop
//   closing   true while it plays its exit (usePresence's `closing`)
//   origin    a ref whose .current is the source element at the moment the
//             overlay opens, or null for "opened from somewhere else"
//   targetRef the overlay's own element (the glass panel, the viewer)
//
// The CSS motion (rise, pop, fade) always runs; while the zoom runs its Web
// Animation sits on top of it in the effect stack and wins. If the zoom is
// not allowed, or the source cannot be measured, nothing is started and the
// shipped motion is what the reader sees. No React state: the decision is
// made and acted on in one layout effect, before the first paint.
export function useSourceZoom({ open, closing, origin, targetRef, holdOpacityOut = true, outMs = ZOOM_OUT_MS }) {
  const from = useRef(null)
  const anims = useRef([])

  useLayoutEffect(() => {
    if (!open) return
    anims.current.forEach(a => a.cancel())
    anims.current = []
    from.current = null
    const target = targetRef.current
    const src = origin?.current || null
    if (!target || !src || !src.isConnected || !zoomAllowed(readZoomEnv())) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    const a = src.getBoundingClientRect()
    const b = untransformedRect(target)
    if (!rectUsable(a, vw, vh) || !rectUsable(b, vw, vh)) return
    from.current = src
    const frames = zoomKeyframes(a, b, { fromRadius: radiusOf(src, a), toRadii: radiiOf(target, b) })
    const opts = { duration: ZOOM_IN_MS, easing: ZOOM_EASE_IN, fill: 'backwards' }
    const main = target.animate(frames, opts)
    anims.current = [main, ...Array.from(target.children).map(c => c.animate(contentKeyframes(), opts))]
    const meter = startFrameMeter()
    main.finished.then(() => recordZoomRun(meter.stop()), () => meter.stop())
  }, [open, origin, targetRef])

  useLayoutEffect(() => {
    if (!closing) return
    const target = targetRef.current
    const src = from.current
    const list = anims.current
    const usable = target && src && src.isConnected && sourceVisible(src) && rectUsable(src.getBoundingClientRect(), window.innerWidth, window.innerHeight)
    if (!usable) {
      // Back to the shipped exit (the CSS fall / fade).
      list.forEach(a => a.cancel())
      anims.current = []
      return
    }
    const running = list[0] && list[0].playState === 'running'
    if (running) {
      // Closed mid-zoom: play it back from where it is, inside the exit time.
      const t = Number(list[0].currentTime) || 0
      const rate = Math.max(1, t / outMs)
      list.forEach(x => { x.playbackRate = -rate })
      return
    }
    const a = src.getBoundingClientRect()
    const b = untransformedRect(target)
    const [start, end] = zoomKeyframes(a, b, { fromRadius: radiusOf(src, a), toRadii: radiiOf(target, b), holdOpacity: holdOpacityOut })
    const opts = { duration: outMs, easing: ZOOM_EASE_OUT, fill: 'forwards' }
    anims.current = [target.animate([end, start], opts)]
  }, [closing, targetRef, outMs, holdOpacityOut])
}

// The element's laid-out rect without its CSS animation's transform (at the
// first frame a rise is translateY(100%), a pop scale(.96)).
function untransformedRect(el) {
  const prev = el.style.animation
  el.style.animation = 'none'
  const r = el.getBoundingClientRect()
  el.style.animation = prev
  return r
}

function radiusOf(el, rect) {
  return cornerRadius(getComputedStyle(el).borderTopLeftRadius, rect.width, rect.height)
}

function radiiOf(el, rect) {
  const cs = getComputedStyle(el)
  return [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius]
    .map(v => cornerRadius(v, rect.width, rect.height))
}

// A pin that faded out for the keyboard (.today-bar.is-hidden) is not a
// place to shrink back into.
function sourceVisible(el) {
  return parseFloat(getComputedStyle(el).opacity || '1') >= 0.5
}
