// Step sequencing for the landing flow demos (FlowDemo.jsx), kept pure so it
// can be unit-tested without timers or a DOM.
//
// A flow has `n` steps (0..n-1) and a result (step === n). Autoplay holds
// each step for its time in `holds` (length n + 1), then after the result it
// fades (FADE_MS) and starts again at step 0.
//
// The visitor is in charge once they act: choosing a step shows that frame and
// stops autoplay for the rest of the page view (it never resumes by itself).
// Pause stops it too; Play resumes from the step on screen, not from the start.
//
// prefers-reduced-motion starts at the result with autoplay off, and steps
// still change on click (a user-triggered change is allowed).

export const FADE_MS = 350

export const HOLDS = {
  // Flow A: list, record, nudge, result = 11.4s (+ fade)
  spot: [2600, 3400, 2600, 2800],
  // Flow B: paste, check, send, result = 11.6s (+ fade)
  switch: [3000, 3000, 2600, 3000],
}

export function initialFlow(n, reduced) {
  return { n, step: reduced ? n : 0, fading: false, auto: !reduced }
}

export function flowReducer(s, a) {
  switch (a.type) {
    case 'tick':
      if (!s.auto) return s
      if (s.fading) return { ...s, step: 0, fading: false }
      if (s.step < s.n) return { ...s, step: s.step + 1 }
      return { ...s, fading: true }
    case 'select':
      return { ...s, step: Math.max(0, Math.min(s.n, a.step)), fading: false, auto: false }
    case 'pause':
      // Pausing during the loop fade lands on step 0 rather than freezing a
      // half-faded stage.
      return s.fading ? { ...s, step: 0, fading: false, auto: false } : { ...s, auto: false }
    case 'play':
      return { ...s, auto: true }
    default:
      return s
  }
}

// How long to wait before the next tick, or null when nothing should run.
export function nextDelay(s, holds, { inView, pageVisible }) {
  if (!s.auto || !inView || !pageVisible) return null
  return s.fading ? FADE_MS : holds[s.step]
}

// Total length of one loop, for the record (spec AC 14).
export function loopLength(holds) {
  return holds.reduce((t, h) => t + h, 0) + FADE_MS
}
