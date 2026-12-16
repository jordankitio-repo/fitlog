// The iOS app's charts: chart.js, restyled to Apple's chart conventions
// (Swift Charts / the Health app). iOS app ONLY. The web keeps its own options
// untouched (utils/progressChartOptions.js), by founder decision, Dec 15.
//
// Why not Swift Charts itself: a native chart is a UIKit layer on top of the
// WebView. It cannot scroll with the page without lag, the glass tab bar and
// sheets cannot blur it, and the tab slide cannot move it. So the app keeps
// chart.js and borrows Apple's conventions instead:
//   - press and drag to scrub, a thin rule on the chosen day, the figure in a
//     readout ABOVE the plot (no floating tooltip box);
//   - the value axis on the right, few ticks, faint horizontal rules only, no
//     axis lines;
//   - bars rounded at the top only;
//   - chart text in the app's own font;
//   - a short eased move when the range changes, none under Reduce Motion.
//
// chart.js draws to a canvas and cannot read CSS variables, so the literals
// below restate tokens by hand (design-system.md, Charts).
import { Chart } from 'chart.js'
import { color as chartColor, easingEffects } from 'chart.js/helpers'
import { EASE_GLIDE, DUR_ENTER } from './motion'

export const IOS_CHART = {
  // index.css `body` font stack. Restated: a canvas cannot read `inherit`.
  font: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  // --text-xs, the type ramp's floor: axis and legend text.
  tickSize: 11,
  // Fainter than CHART.grid (0.18): Swift Charts' rules sit just above the
  // background. Solid, never dashed (dashing means a threshold).
  grid: 'rgba(128, 128, 128, 0.12)',
  maxYTicks: 4,
  // The range change: the house curve and the house "content in" duration.
  rangeMs: DUR_ENTER,
  rangeEasing: 'gardnrGlide',
}

// ── The house curve, for chart.js ─────────────────────────────────────────────
// chart.js only takes a NAMED easing, so the house cubic-bezier is solved here
// and registered under a name. Parsed from EASE_GLIDE so the numbers live in
// one place (motion.js, which mirrors --ease-glide in index.css).
export function cubicBezier(x1, y1, x2, y2) {
  const bx = (t) => 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t ** 2 * (1 - t) + t ** 3
  const by = (t) => 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t ** 2 * (1 - t) + t ** 3
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    // Bisection: monotone in t for a valid CSS curve (x1, x2 in [0, 1]).
    let lo = 0
    let hi = 1
    let t = x
    for (let i = 0; i < 30; i++) {
      t = (lo + hi) / 2
      if (bx(t) < x) lo = t
      else hi = t
    }
    return by(t)
  }
}

const GLIDE = EASE_GLIDE.match(/-?[\d.]+/g).map(Number)
if (!easingEffects[IOS_CHART.rangeEasing]) {
  easingEffects[IOS_CHART.rangeEasing] = cubicBezier(...GLIDE)
}

// ── Options ──────────────────────────────────────────────────────────────────
// `ink`: the page's --color-muted (hooks/useChartInk). `reducedMotion`: from
// prefersReducedMotion(). `showLegend`: false for a single series, where the
// row label already names it.
//
// THE RANGE TRANSITION IS A NAMED UPDATE MODE. The root duration is 0, so
// the first draw (opening the row) and every ordinary re-render are instant;
// only an update in mode 'range' (ScrubChart passes updateMode="range") eases.
// Under Reduce Motion `animation: false` switches every transition off.
export function iosChartOptions({ ink, reducedMotion = false, showLegend = true } = {}) {
  const font = { family: IOS_CHART.font, size: IOS_CHART.tickSize }
  return {
    responsive: true,
    // The scrub is ScrubChart's own gesture, not chart.js hover: no events
    // reach chart.js, so there is no hover state and no tooltip box.
    events: [],
    animation: reducedMotion ? false : { duration: 0 },
    ...(reducedMotion ? {} : {
      transitions: {
        range: { animation: { duration: IOS_CHART.rangeMs, easing: IOS_CHART.rangeEasing } },
      },
    }),
    plugins: {
      legend: {
        display: showLegend,
        position: 'bottom',
        align: 'start',
        labels: {
          color: ink, font, boxWidth: 8, boxHeight: 8, padding: 12, usePointStyle: true, pointStyle: 'circle',
          // A dashed series (the 7-day average) is a dash in the key, not a
          // dot: the key draws what the plot draws.
          generateLabels: legendLabels,
        },
      },
      tooltip: { enabled: false },
      // Read by SCRUB_RULE_PLUGIN (components/ScrubChart.jsx).
      gardnrScrub: { color: ink },
    },
    scales: {
      x: {
        ticks: { color: ink, font, maxRotation: 0, autoSkip: true, autoSkipPadding: 16 },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        position: 'right',
        ticks: { color: ink, font, maxTicksLimit: IOS_CHART.maxYTicks, padding: 6 },
        grid: { color: IOS_CHART.grid, drawTicks: false },
        border: { display: false },
      },
    },
  }
}

function legendLabels(chart) {
  const base = Chart.defaults.plugins.legend.labels.generateLabels(chart)
  return base.map((item) => {
    const ds = chart.data.datasets[item.datasetIndex]
    if (!ds?.borderDash?.length) return item
    return { ...item, pointStyle: 'line', lineDash: ds.borderDash, strokeStyle: ds.borderColor, lineWidth: 2 }
  })
}

// ── Data ─────────────────────────────────────────────────────────────────────
// Bars: rounded at the top, square at the baseline. metricBarData is shared
// with the web and the coach view, so the iOS shape is applied here, on a
// copy. The radius follows the bar width metricBarData picks (28px at 12 bars
// or fewer, 12px above).
export function barTopRadius(points) {
  return points <= 12 ? 6 : 4
}

// `chartType` is the chart's own type: on a line chart nothing changes, and on
// a bar chart the target line (a `type: 'line'` dataset) is left alone.
// While scrubbing, the other bars fade and the chosen one stays solid, as in
// Health. The colour is resolved per bar from the chart's scrub index
// (ScrubChart updates the chart, not just draws it, as the finger moves).
export const SCRUB_DIM = 0.35

export function dimColor(c, k = SCRUB_DIM) {
  const parsed = typeof c === 'string' ? chartColor(c) : null
  if (!parsed?.valid) return c
  return parsed.alpha(parsed.rgb.a * k).rgbString()
}

export function iosChartData(data, chartType = 'bar') {
  if (chartType !== 'bar' || !data) return data
  const r = barTopRadius(data.labels?.length ?? 0)
  return {
    ...data,
    datasets: (data.datasets || []).map((ds) => {
      if (ds.type === 'line') return ds
      const fill = ds.backgroundColor
      return {
        ...ds,
        borderRadius: { topLeft: r, topRight: r, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: 'bottom',
        backgroundColor: (ctx) => {
          const i = ctx.dataIndex ?? 0
          const c = typeof fill === 'function' ? fill(ctx) : Array.isArray(fill) ? fill[i] : fill
          const sel = ctx.chart?.$gardnrScrub
          return sel == null || i === sel ? c : dimColor(c)
        },
      }
    }),
  }
}

// ── Scrub ────────────────────────────────────────────────────────────────────
// Which logged point is nearest the finger. `pixels[i]` is point i's x on the
// canvas, or null for a day with nothing logged: the scrub skips empty days
// the way Health does, so the readout never says "nothing".
export function nearestIndex(pixels, x) {
  let best = -1
  let bestD = Infinity
  for (let i = 0; i < pixels.length; i++) {
    const p = pixels[i]
    if (p == null || !Number.isFinite(p)) continue
    const d = Math.abs(p - x)
    if (d < bestD) { best = i; bestD = d }
  }
  return best
}

// Touch must not fight the page's vertical scroll. A press becomes a scrub
// after a short hold, or at once on a clearly horizontal drag; a clearly
// vertical one is a scroll and the chart lets it go.
export const SCRUB_SLOP = 8 // px of travel before intent is read
export const SCRUB_HOLD_MS = 180

export function scrubIntent({ dx, dy, pointerType = 'touch' }) {
  if (pointerType === 'mouse') return 'scrub'
  const ax = Math.abs(dx)
  const ay = Math.abs(dy)
  if (ax < SCRUB_SLOP && ay < SCRUB_SLOP) return 'wait'
  return ax > ay ? 'scrub' : 'scroll'
}

// ── The rule ─────────────────────────────────────────────────────────────────
// The rule (behind the marks) and, on a line, the chosen point (on top).
// Reads the index ScrubChart (components/ScrubChart.jsx) parks on the chart instance and the ink from
// options.plugins.gardnrScrub, so moving the finger is a draw(), not an
// update(): no options churn and no animation per frame.
export const SCRUB_RULE_PLUGIN = {
  id: 'gardnrScrub',
  beforeDatasetsDraw(chart, _args, opts) {
    const i = chart.$gardnrScrub
    if (i == null || !chart.scales?.x || !chart.chartArea) return
    const x = Math.round(chart.scales.x.getPixelForValue(i)) + 0.5
    const { top, bottom } = chart.chartArea
    const ctx = chart.ctx
    ctx.save()
    ctx.strokeStyle = opts?.color
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.lineTo(x, bottom)
    ctx.stroke()
    ctx.restore()
  },
  afterDatasetsDraw(chart) {
    const i = chart.$gardnrScrub
    if (i == null || chart.config.type !== 'line') return
    const pt = chart.getDatasetMeta(0)?.data?.[i]
    if (!pt || pt.skip) return
    const ctx = chart.ctx
    ctx.save()
    ctx.fillStyle = chart.data.datasets[0].borderColor
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  },
}

// ── Words ────────────────────────────────────────────────────────────────────
// Figures only (house rule: no interpretive sentences on data). US-only app.
const num = (v, digits = 0) => (digits > 0
  ? Number(v).toFixed(digits)
  : Math.round(Number(v)).toLocaleString('en-US'))

const withUnit = (text, unit) => (unit ? `${text} ${unit}` : text)

// The readout above the plot while scrubbing. On Y each point is a month's
// average, and the readout says so: "8,412 steps" alone would read as a day.
export function scrubReadout({ value, label, rangeKey, unit, digits = 0, kind = 'bar' }) {
  if (value == null) return null
  const date = rangeKey === 'Y' ? `${label} · ${kind === 'line' ? 'average' : 'daily average'}` : label
  return { value: withUnit(num(value, digits), unit), date }
}

// VoiceOver's name for the chart.
//   "Weight, last 30 days, 82.4 to 80.9 kg, 14 weigh-ins"
//   "Steps, last 7 days, average 8,412, 5 days logged"
// `unit` is left off when the metric's own name already says it (steps).
export function chartAriaLabel({ metric, rangeName, rangeKey, values, unit = '', digits = 0, kind = 'bar' }) {
  const logged = (values || []).filter((v) => v != null && Number.isFinite(Number(v))).map(Number)
  const span = String(rangeName || '').toLowerCase()
  const u = unit && unit.toLowerCase() !== String(metric).toLowerCase() ? unit : ''
  const head = `${metric}, ${span}`
  const n = logged.length
  if (n === 0) return `${head}, nothing logged`
  const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`
  if (kind === 'line') {
    const count = rangeKey === 'Y' ? plural(n, 'month logged', 'months logged') : plural(n, 'weigh-in', 'weigh-ins')
    if (n === 1) return `${head}, ${withUnit(num(logged[0], digits), u)}, ${count}`
    return `${head}, ${num(logged[0], digits)} to ${withUnit(num(logged[n - 1], digits), u)}, ${count}`
  }
  const avg = logged.reduce((a, b) => a + b, 0) / n
  const count = rangeKey === 'Y' ? plural(n, 'month logged', 'months logged') : plural(n, 'day logged', 'days logged')
  return `${head}, average ${withUnit(num(avg, digits), u)}, ${count}`
}
