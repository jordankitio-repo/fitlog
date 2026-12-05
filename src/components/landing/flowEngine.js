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
  // Flow A: list, record, nudge, destination = 12.6s (+ fade). The result
  // hold grew 2800 -> 4000 so the destination cards can play (data-flow ux §1.4).
  spot: [2600, 3400, 2600, 4000],
  // Flow B: paste, check, send, destination = 12.6s (+ fade). 3000 -> 4000,
  // not ux.md's 4200: that loop (13.15s) breaks the 10-13s motion guard.
  switch: [3000, 3000, 2600, 4000],
  // Feature pages (job #9, ux.md §2.6), phone + desktop. Each loop 10-13s.
  // who-needs-you-today: logs, 2 days, 4 days, result = 11.4s
  attention: [2600, 2800, 3000, 3000],
  // check-ins: fill, submit, compare, result = 11.6s
  checkins: [3000, 2800, 2800, 3000],
  // weekly-report: week, open, edit and send, result = 11.8s
  report: [3000, 3200, 2600, 3000],
  // switch: paste and send, accept, arrive, result = 12.0s. Step 1 is 3400,
  // not ux.md's 3000, so the connector that draws after "Send 2 invites"
  // (+2.6s) finishes before the step changes (build-notes deviation).
  invite: [3400, 2800, 2800, 3000],
  // web-app (job #10, ux.md §4.3): your link, Share, Add to Home Screen, Add,
  // result = 12.6s (+ fade). ux.md's [2400, 2600, 2600, 2400, 3200] is
  // 13.55s, over the shared motion guard's 13s cap, so each hold is trimmed
  // to just past its last beat (build-notes deviation).
  install: [2200, 2800, 2600, 2200, 2800],
}

// Which HOLDS entry drives each feature page's flow.
export const FEATURE_HOLDS = {
  'who-needs-you-today': 'attention',
  'check-ins': 'checkins',
  'weekly-report': 'report',
  switch: 'invite',
  'web-app': 'install',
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
