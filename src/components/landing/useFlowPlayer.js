import { useEffect, useReducer, useRef, useState } from 'react'
import { flowReducer, initialFlow, nextDelay } from './flowEngine'

// The playback half of a flow demo, shared by the landing's FlowDemo (one
// phone) and the feature pages' DuoFlow (phone + desktop). Moved out of
// FlowDemo.jsx unchanged (job #9, design.md §1):
//
//  - one setTimeout at a time, cleared on every change and on unmount; no
//    rAF loop, no interval;
//  - nothing runs until the stage is 35% in view; it pauses off screen and
//    while the tab is hidden, and resumes at the step it was on;
//  - prefers-reduced-motion (read once) starts at the result with autoplay
//    off; steps still switch on click;
//  - the device (or the whole stage) is the play/pause control: tap, click,
//    Enter or Space. Its accessible name says what it will do. A visitor's
//    pause holds through scrolling away and back.

export function useInView(threshold) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return undefined }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView]
}

export function usePageVisible() {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden')
  useEffect(() => {
    const on = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  return visible
}

export const prefersReduced = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

export function useFlowPlayer(n, holds) {
  const [reduced] = useState(prefersReduced)
  const [s, dispatch] = useReducer(flowReducer, null, () => initialFlow(n, reduced))
  const [stageRef, inView] = useInView(0.35)
  const pageVisible = usePageVisible()

  useEffect(() => {
    const delay = nextDelay(s, holds, { inView, pageVisible })
    if (delay == null) return undefined
    const t = setTimeout(() => dispatch({ type: 'tick' }), delay)
    return () => clearTimeout(t)
  }, [s, holds, inView, pageVisible])

  const toggle = () => dispatch({ type: s.auto ? 'pause' : 'play' })
  const select = (step) => dispatch({ type: 'select', step })
  // Running = the engine is actually ticking. Inner beats (CSS keyed on the
  // step) wait for it, so nothing plays out before the visitor sees it.
  const running = s.auto && inView && pageVisible

  // Spread on the element that is the control. Reduced motion: not a control
  // at all (no role, not focusable, hidden from assistive tech).
  const controlProps = (labels) => (reduced ? { 'aria-hidden': 'true' } : {
    role: 'button',
    tabIndex: 0,
    // The name changes with the state, so no aria-pressed as well (a toggle
    // whose label flips should not also report "pressed").
    'aria-label': s.auto ? labels.pause : labels.play,
    onClick: toggle,
    onKeyDown: (e) => {
      if (e.key === 'Enter') { e.preventDefault(); toggle() }
      else if (e.key === ' ') e.preventDefault() // no page scroll; acts on keyup like a button
    },
    onKeyUp: (e) => { if (e.key === ' ') { e.preventDefault(); toggle() } },
  })

  return { s, reduced, stageRef, inView, running, toggle, select, controlProps }
}
