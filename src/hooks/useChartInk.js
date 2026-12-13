import { useSyncExternalStore } from 'react'
import { CHART } from '../utils/chartTheme'

// The chart's axis, legend and y-title ink, as the page's own --color-muted.
//
// chart.js draws to a canvas and cannot read a CSS variable, so CHART.tick is
// a literal (#888) chosen to read on both solid cards. On a glass card that
// fails: dark #888 is 3.74:1 on the frost, which is why glass retunes
// --color-muted to #acacac (B4), and light #888 is about 3.3:1. This reads the
// resolved token instead, and follows a theme or material flip live. The
// literal stays the fallback (no DOM, or the token unset).
export function readChartInk(root = typeof document !== 'undefined' ? document.documentElement : null) {
  if (!root || typeof getComputedStyle !== 'function') return CHART.tick
  const v = getComputedStyle(root).getPropertyValue('--color-muted').trim()
  return v || CHART.tick
}

// Re-read whenever <html> flips theme or material (or its inline style). The
// value is cached between flips: getComputedStyle forces a style pass, and
// Progress re-renders on every keystroke in its check-in form.
let cached = null
function subscribe(onChange) {
  if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return () => {}
  const obs = new MutationObserver(() => { cached = readChartInk(); onChange() })
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-material', 'style'] })
  return () => obs.disconnect()
}

export function useChartInk() {
  return useSyncExternalStore(subscribe, () => (cached ??= readChartInk()), () => CHART.tick)
}
