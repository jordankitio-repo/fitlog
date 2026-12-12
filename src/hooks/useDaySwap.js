import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  prefersReducedMotion, EASE_GLIDE, EASE_EXIT, DUR_EXIT, DUR_ENTER, DUR_ENTER_FADE,
  DUR_EXIT_REDUCED, DUR_ENTER_REDUCED, CONTENT_SHIFT, SKELETON_DELAY, SKELETON_MIN, DUR_SKELETON_OUT,
} from '../utils/motion'

// The Today content's day change (docs/features/today-template/day-change-motion.md §2).
//
//   Out   on the press (or a drag's release): the day on screen eases out the
//         way the rail rolled, 140ms.
//   Hold  invisible, in place, until ALL of the new day's reads have landed
//         (its records refill piecemeal, so none of that is ever seen). The
//         column keeps its height so the page does not collapse and jump.
//   In    from the other side, 280ms (opacity 200ms), starting at the later
//         of the out's end and the data landing: a fast day never waits.
//
// A slow day (nothing after 400ms) shows the cards' shapes in place; once
// shown they stay 300ms so they never flash. A press during Out or Hold just
// keeps holding (the latest day and direction slide in); a press during In
// starts the Out from wherever the In had got to. One surface, no stagger.
// Web Animations rather than a class: the In starts from the far side, which
// a CSS transition back from the Out position cannot do. Nothing is left on
// the element afterwards (fill none on the In).
//
// `day` the selected day, `dir` -1 back in time / 1 forward, `landed` the
// day's reads are all on screen, `gate` (utils/dayGate) is held for the Out,
// so no read for the new day changes the content while it is still visible.
// Returns the skeleton state: false, 'in' or 'out' (fading away).
export function useDaySwap(ref, { day, dir, landed, gate }) {
  const s = useRef({ day, phase: 'idle', anims: [], skelShown: false, skelAt: 0, timer: 0, skelTimer: 0 })
  const live = useRef(null)
  live.current = { dir, landed }
  const [skel, setSkel] = useState(false)

  useEffect(() => {
    const st = s.current
    return () => { clearTimeout(st.timer); clearTimeout(st.skelTimer); gate?.release() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function swapAnims(next) {
    const st = s.current
    const old = st.anims
    st.anims = next
    old.forEach(a => a.cancel()) // after the next ones exist: no frame between
  }

  function startIn() {
    const st = s.current
    const el = ref.current
    if (!el?.animate) { st.phase = 'idle'; return }
    const reduce = prefersReducedMotion()
    const anims = [el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: reduce ? DUR_ENTER_REDUCED : DUR_ENTER_FADE, easing: EASE_GLIDE,
    })]
    if (!reduce) {
      anims.push(el.animate(
        [{ transform: `translateX(${live.current.dir * CONTENT_SHIFT}px)` }, { transform: 'none' }],
        { duration: DUR_ENTER, easing: EASE_GLIDE },
      ))
    }
    swapAnims(anims)
    st.phase = 'in'
    Promise.all(anims.map(a => a.finished)).then(() => {
      if (st.anims !== anims) return
      st.anims = []
      st.phase = 'idle'
      el.style.minHeight = ''
      el.style.willChange = ''
    }, () => { /* cancelled by a newer change */ })
  }

  function tryIn() {
    const st = s.current
    if (st.phase !== 'hold' || !live.current.landed) return
    clearTimeout(st.skelTimer)
    if (st.skelShown) {
      const wait = st.skelAt + SKELETON_MIN - performance.now()
      if (wait > 0) { clearTimeout(st.timer); st.timer = setTimeout(tryIn, wait); return }
      st.skelShown = false
      setSkel('out')
      clearTimeout(st.timer)
      st.timer = setTimeout(() => setSkel(false), DUR_SKELETON_OUT)
    }
    startIn()
  }

  // The day changed: start the Out (or keep holding).
  useLayoutEffect(() => {
    const st = s.current
    if (st.day === day) return
    st.day = day
    const el = ref.current
    if (!el?.animate) return
    // The skeleton clock runs from the latest press.
    clearTimeout(st.skelTimer)
    if (!st.skelShown) {
      st.skelTimer = setTimeout(() => {
        if (st.phase !== 'out' && st.phase !== 'hold') return
        st.skelShown = true
        st.skelAt = performance.now()
        setSkel('in')
      }, SKELETON_DELAY)
    }
    if (st.phase === 'out' || st.phase === 'hold') return
    const reduce = prefersReducedMotion()
    let from = { opacity: 1, transform: 'none' }
    if (st.phase === 'in') { // carry on from where the In had got to
      const cs = getComputedStyle(el)
      from = { opacity: cs.opacity, transform: cs.transform }
    } else {
      el.style.minHeight = `${el.offsetHeight}px`
    }
    el.style.willChange = 'transform, opacity'
    const out = el.animate(
      [from, { opacity: 0, transform: reduce ? 'none' : `translateX(${-dir * CONTENT_SHIFT}px)` }],
      { duration: reduce ? DUR_EXIT_REDUCED : DUR_EXIT, easing: EASE_EXIT, fill: 'forwards' },
    )
    swapAnims([out])
    st.phase = 'out'
    gate?.hold()
    out.onfinish = () => {
      if (st.anims[0] !== out) return
      st.phase = 'hold'
      gate?.release() // the content is hidden: the new day's reads may land
      tryIn()
    }
  }, [day]) // eslint-disable-line react-hooks/exhaustive-deps

  // The day's reads landed: slide it in if the Out is done.
  useLayoutEffect(() => { if (landed) tryIn() }, [landed]) // eslint-disable-line react-hooks/exhaustive-deps

  return skel
}
