// @vitest-environment jsdom
//
// ios-charts: the Progress charts' scrub in the iOS app. A sideways drag (or a
// short hold) picks the nearest logged day, the readout above the plot shows
// its figure and date, haptics tick per day crossed, release clears it; a
// vertical swipe is left to the page. The geometry and words are unit-tested
// in utils/iosChart.test.js; this pins the wiring.
import { act, forwardRef, useImperativeHandle } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const ticks = []
vi.mock('../utils/haptics', () => ({
  hapticSelectionStart: () => ticks.push('start'),
  hapticSelectionChanged: () => ticks.push('changed'),
  hapticSelectionEnd: () => ticks.push('end'),
}))

// A fake chart.js instance: point i sits at x = 10 + 40i on a canvas whose
// left edge is at clientX 0.
const draws = []
const seen = {}
const fakeChart = {
  canvas: { getBoundingClientRect: () => ({ left: 0, top: 0 }) },
  scales: { x: { getPixelForValue: (i) => 10 + 40 * i } },
  draw() { draws.push(this.$gardnrScrub) },
  update() { draws.push(this.$gardnrScrub) },
}
const FakeChart = (kind) => forwardRef(function Fake(props, ref) {
  useImperativeHandle(ref, () => fakeChart)
  Object.assign(seen, { kind, ...props })
  return <canvas role="img" aria-label={props['aria-label']} />
})
vi.mock('react-chartjs-2', () => ({ Bar: FakeChart('bar'), Line: FakeChart('line') }))

const { default: ScrubChart } = await import('./ScrubChart')

const DATA = {
  labels: ['Dec 9', 'Dec 10', 'Dec 11', 'Dec 12'],
  datasets: [{ label: 'Steps', data: [8000, null, 9500, 7200] }],
}

let host, root
beforeEach(() => {
  ticks.length = 0
  draws.length = 0
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => { root.render(<ScrubChart type="bar" data={DATA} ink="#888" rangeKey="W" metric="Steps" unit="steps" />) })
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
})

function pointer(type, clientX, clientY = 50, extra = {}) {
  const el = host.querySelector('.ios-chart-plot')
  const Ctor = window.PointerEvent || window.MouseEvent
  const e = new Ctor(type, { bubbles: true, cancelable: true, clientX, clientY })
  for (const [k, v] of Object.entries({ pointerId: 1, isPrimary: true, pointerType: 'touch', ...extra })) {
    if (e[k] !== v) Object.defineProperty(e, k, { value: v })
  }
  act(() => { el.dispatchEvent(e) })
}
const readout = () => host.querySelector('.ios-chart-readout').textContent

describe('ScrubChart', () => {
  it('names the chart for VoiceOver with figures only', () => {
    expect(host.querySelector('canvas').getAttribute('aria-label')).toBe('Steps, last 7 days, average 8,233, 3 days logged')
  })

  it('hands chart.js the iOS options, the range update mode and rounded bar tops', () => {
    expect(seen.options.scales.y.position).toBe('right')
    expect(seen.updateMode).toBe('range')
    expect(seen.data.datasets[0].borderSkipped).toBe('bottom')
    expect(seen.plugins.map((p) => p.id)).toEqual(['gardnrScrub'])
  })

  it('a sideways drag scrubs logged days, ticks per day, and release clears it', () => {
    expect(readout()).toBe('')
    pointer('pointerdown', 12)
    pointer('pointermove', 30) // sideways past the slop: scrub starts, nearest logged = index 0
    expect(readout()).toBe('8,000 stepsDec 9')
    pointer('pointermove', 45) // over empty index 1: the nearest LOGGED day is still 0 (35px vs 45px)
    expect(readout()).toBe('8,000 stepsDec 9')
    pointer('pointermove', 85) // nearest logged is index 2 (x 90)
    expect(readout()).toBe('9,500 stepsDec 11')
    pointer('pointerup', 85)
    expect(readout()).toBe('')
    expect(ticks).toEqual(['start', 'changed', 'end'])
    expect(draws).toEqual([0, 2, null])
  })

  it('a short hold without movement starts the scrub', () => {
    vi.useFakeTimers()
    pointer('pointerdown', 130)
    expect(readout()).toBe('')
    act(() => { vi.advanceTimersByTime(200) })
    expect(readout()).toBe('7,200 stepsDec 12')
    pointer('pointercancel', 130)
    expect(readout()).toBe('')
  })

  it('a vertical swipe is a scroll: no scrub, no haptics', () => {
    vi.useFakeTimers()
    pointer('pointerdown', 50, 50)
    pointer('pointermove', 52, 80)
    act(() => { vi.advanceTimersByTime(400) })
    pointer('pointermove', 90, 82)
    pointer('pointerup', 90, 82)
    expect(readout()).toBe('')
    expect(ticks).toEqual([])
  })

  it('shows the unit over the axis whether or not a day is chosen', () => {
    expect(host.querySelector('.ios-chart-unit').textContent).toBe('steps')
  })
})
