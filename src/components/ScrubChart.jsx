import { useEffect, useMemo, useRef, useState } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import {
  iosChartOptions, iosChartData, nearestIndex, scrubIntent, scrubReadout, chartAriaLabel,
  SCRUB_HOLD_MS, SCRUB_RULE_PLUGIN,
} from '../utils/iosChart'
import { rangeByKey } from '../utils/chartRange'
import { prefersReducedMotion } from '../utils/motion'
import { hapticSelectionStart, hapticSelectionChanged, hapticSelectionEnd } from '../utils/haptics'

// A Progress chart in the iOS app, drawn to Apple's conventions (see
// utils/iosChart.js for the why). Web never renders this: Dashboard picks it
// only when isNativeApp().
//
// The scrub: press and hold, or drag sideways, and a thin rule follows the
// finger across the logged days; the figure and its date sit in the readout
// row above the plot. Release clears it, as Health does. A vertical swipe is
// left to the page, so the chart never traps a scroll.

const PLUGINS = [SCRUB_RULE_PLUGIN]

export default function ScrubChart({ type = 'bar', data, ink, rangeKey, metric, unit = '', digits = 0 }) {
  const chartRef = useRef(null)
  const plotRef = useRef(null)
  const gesture = useRef({ id: null, x0: 0, y0: 0, x: 0, pointerType: 'touch', timer: null, scrubbing: false, index: null })
  const [sel, setSel] = useState(null)

  const reducedMotion = prefersReducedMotion()
  const datasets = data?.datasets || []
  // A key only for a line with more than one series (Weight and its 7-day
  // average). On the bars the second series is the target line, already
  // named by the "Color bars by target" row above, and one dot could not
  // stand for bars graded green, amber and orange.
  const showLegend = type === 'line' && datasets.length > 1
  const options = useMemo(
    () => iosChartOptions({ ink, reducedMotion, showLegend }),
    [ink, reducedMotion, showLegend],
  )
  const iosData = useMemo(() => iosChartData(data, type), [data, type])
  const values = datasets[0]?.data || []
  const labels = data?.labels || []
  const ariaLabel = chartAriaLabel({ metric, rangeName: rangeByKey(rangeKey).name, rangeKey, values, unit, digits, kind: type })

  const drawIndex = (index) => {
    const chart = chartRef.current
    if (!chart) return
    chart.$gardnrScrub = index
    // Bars fade around the chosen one (a resolved colour, so an update);
    // a line only redraws its rule and dot.
    if (type === 'bar') chart.update('none')
    else chart.draw()
  }

  const pickAt = (clientX) => {
    const chart = chartRef.current
    if (!chart?.scales?.x || !chart.canvas) return -1
    const left = chart.canvas.getBoundingClientRect().left
    const pixels = values.map((v, i) => (v == null ? null : chart.scales.x.getPixelForValue(i)))
    return nearestIndex(pixels, clientX - left)
  }

  const select = (clientX) => {
    const g = gesture.current
    const index = pickAt(clientX)
    if (index < 0 || index === g.index) return
    const first = g.index == null
    g.index = index
    drawIndex(index)
    setSel(index)
    if (!first) hapticSelectionChanged()
  }

  const begin = () => {
    const g = gesture.current
    clearTimeout(g.timer)
    g.timer = null
    if (g.scrubbing) return
    g.scrubbing = true
    try { plotRef.current?.setPointerCapture?.(g.id) } catch { /* pointer already gone */ }
    hapticSelectionStart()
    select(g.x)
  }

  const finish = () => {
    const g = gesture.current
    clearTimeout(g.timer)
    g.timer = null
    g.id = null
    if (!g.scrubbing) return
    g.scrubbing = false
    g.index = null
    drawIndex(null)
    setSel(null)
    hapticSelectionEnd()
  }

  const onPointerDown = (e) => {
    if (!e.isPrimary) return
    const g = gesture.current
    Object.assign(g, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, pointerType: e.pointerType })
    if (e.pointerType === 'mouse') { begin(); return }
    clearTimeout(g.timer)
    g.timer = setTimeout(begin, SCRUB_HOLD_MS)
  }

  const onPointerMove = (e) => {
    const g = gesture.current
    if (e.pointerId !== g.id) return
    g.x = e.clientX
    if (g.scrubbing) { select(e.clientX); return }
    const intent = scrubIntent({ dx: e.clientX - g.x0, dy: e.clientY - g.y0, pointerType: g.pointerType })
    if (intent === 'scrub') begin()
    else if (intent === 'scroll') { clearTimeout(g.timer); g.timer = null; g.id = null }
  }

  // Once scrubbing, the page must not scroll under the finger. touch-action
  // (pan-y) already keeps a sideways drag off the page; this holds a drag that
  // drifts vertically mid-scrub. It has to be a non-passive native listener:
  // React's touch handlers are passive.
  useEffect(() => {
    const el = plotRef.current
    if (!el) return undefined
    const hold = (e) => { if (gesture.current.scrubbing && e.cancelable) e.preventDefault() }
    el.addEventListener('touchmove', hold, { passive: false })
    return () => el.removeEventListener('touchmove', hold)
  }, [])

  useEffect(() => () => clearTimeout(gesture.current.timer), [])

  const readout = sel != null
    ? scrubReadout({ value: values[sel], label: labels[sel], rangeKey, unit, digits, kind: type })
    : null

  const Chart = type === 'line' ? Line : Bar
  return (
    <div className="ios-chart">
      {/* Fixed height whether or not a day is chosen, so the plot never jumps.
          Hidden from VoiceOver: the canvas's own label carries the figures. */}
      <div className="ios-chart-head" aria-hidden="true">
        <span className="ios-chart-readout tnum">
          {readout && (
            <>
              <span className="ios-chart-readout-value">{readout.value}</span>
              <span className="ios-chart-readout-date">{readout.date}</span>
            </>
          )}
        </span>
        {unit && <span className="ios-chart-unit">{unit}</span>}
      </div>
      <div
        ref={plotRef}
        className="ios-chart-plot"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        <Chart ref={chartRef} data={iosData} options={options} plugins={PLUGINS} updateMode="range" aria-label={ariaLabel} />
      </div>
    </div>
  )
}
