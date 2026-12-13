// Builds a chart.js bar dataset for a "more is better" metric (cardio, steps):
// each day's bar is colored by how it did against target — green at/over
// target, amber partial, deep amber well under — with a dashed target line. Unlike
// calories there's no "over" penalty (exceeding the target is just green).
// When no target is set, bars fall back to the metric's own color.
import { CHART } from './chartTheme'

// Theme-aware, because these are FILLS on a card whose colour flips. The four
// literals here used to be the dark-mode status values only — measured against
// the light card they come out at 1.87 / 1.62 / 2.69 / 2.20 against a 3:1 floor
// for marks, i.e. the bars washed out in light mode. Same bug as Log's macro
// numerals and the compliance heatmap: a dark-first hue used on a light ground.
// chart.js can't read a CSS variable, so the theme is resolved in JS instead.
import { resolveTheme } from './theme'

//
// The bars are the SAME scale as the heatmap and the summary, so they take
// the --compliance-* values (index.css), restated here because a canvas
// cannot read a variable. Keep the two in step by hand. `low` (<60%) is a
// deep amber, not red (founder pick E1, Progress redesign 2026-12-12); light
// `under` is #eab308 so it separates from `over` by hue at bar width.
const LIGHT = { green: '22,163,74', amber: '234,179,8', low: '161,98,7', orange: '234,88,12' }
const DARK  = { green: '52,211,153', amber: '251,191,36', low: '161,133,90', orange: '251,146,60' }
const ramp = () => (resolveTheme() === 'light' ? LIGHT : DARK)

const GREEN = (a) => `rgba(${ramp().green}, ${a})`
const AMBER = (a) => `rgba(${ramp().amber}, ${a})`
const LOW = (a) => `rgba(${ramp().low}, ${a})`
const ORANGE = (a) => `rgba(${ramp().orange}, ${a})`

// Same 90 / 60 thresholds the rest of the app uses for "on target". For
// one-directional metrics (cardio, steps) more is better, so there's no upper
// bound. For bidirectional ones (calories) going over the target is a deviation
// (orange), matching the calorie compliance band elsewhere.
function color(pct, a, bidirectional) {
  if (bidirectional && pct > 110) return ORANGE(a)
  return pct >= 90 ? GREEN(a) : pct >= 60 ? AMBER(a) : LOW(a)
}

// Bar width has to follow the RANGE, not sit at one constant.
//
// The cap was a flat 12px, chosen so a sparse 30-day series did not balloon
// into fat bars. Applied to the year view it did the opposite: four monthly
// columns across a 2,000px card rendered as hairlines with vast gaps, which
// reads as a broken chart rather than as four months. A short series wants
// wide bars and a long one wants narrow ones — the same amount of ink either
// way. 12 points is the W and Y ceiling; M's 30 stay slim.
function barThickness(points) {
  return points <= 12 ? 28 : 12
}

export function metricBarData({ history, valueKey, dateKey = 'date', label, target, fallback, plain = false, bidirectional = false }) {
  // plain = revert to the flat metric color (no target coloring, no target line).
  // An empty day (a window padded by padToWindow) draws no bar, but chart.js
  // still paints the LEGEND swatch from the first entry's colour -- graded, an
  // empty first day scored 0% and turned the swatch red. It takes the metric's
  // own hue, which is what the swatch is there to name.
  // A row's own `target` (chartRange.bucketHistory with targetFor: the plan in
  // force that day) wins over the flat `target`, so a plan change mid-range
  // grades each bar against the plan that applied to it.
  // A series that carries per-row targets never falls back to the flat one.
  const perRow = history.some((d) => d.target !== undefined)
  const targetOf = (d) => (perRow ? d.target ?? null : target)
  const graded = !plain && history.some((d) => targetOf(d))
  const barColor = (d, a) => {
    const value = d[valueKey]
    const t = targetOf(d)
    return value == null ? fallback(a) : t && !plain ? color((value / t) * 100, a, bidirectional) : fallback(a)
  }
  const datasets = [{
    label,
    data: history.map((d) => d[valueKey]),
    // Solid fill, NO stroke. A border drawn round a mark is ink that isn't data;
    // the gap between bars is the mechanism that separates them. The old
    // 0.7-alpha fill plus a full-strength 1px outline also read muddy, because
    // every bar was two tones of the same hue.
    backgroundColor: history.map((d) => barColor(d, 1)),
    borderWidth: 0,
    borderRadius: 4,
    maxBarThickness: barThickness(history.length),
  }]
  if (graded) {
    datasets.push({
      type: 'line',
      label: 'Target',
      // Stepped, so the day a plan changed reads as a step; spanGaps carries it
      // across the padded empty days, which have no plan attached.
      data: history.map((d) => targetOf(d) || null),
      stepped: true,
      spanGaps: true,
      borderColor: CHART.targetLine,
      borderDash: [4, 4],
      borderWidth: 1,
      pointRadius: 0,
      fill: false,
      tension: 0,
    })
  }
  return { labels: history.map((d) => d[dateKey]), datasets }
}
