import { describe, it, expect } from 'vitest'
import { progressChartOptions, withYTitle, progressWeightChartOptions } from './progressChartOptions'
import { CHART } from './chartTheme'

// The web's Progress charts must not change (founder, Dec 15: Apple-style
// charts are for the iOS app only). This is the object Dashboard.jsx built
// inline before the iOS work, copied by hand. If this test fails, the web
// changed: that needs the founder, not a fixture update.
const INK = CHART.tick
const WEB_BEFORE = {
  responsive: true,
  animation: false,
  plugins: {
    legend: {
      display: true,
      labels: { color: INK, boxWidth: 12, padding: 12, font: { size: 11 } },
    },
    tooltip: {
      backgroundColor: CHART.tooltipBg,
      borderColor: CHART.tooltipBorder,
      borderWidth: 1,
      titleColor: CHART.tooltipTitle,
      bodyColor: CHART.tooltipBody,
      padding: 10,
      cornerRadius: 6,
      displayColors: false,
    },
  },
  scales: {
    x: { ticks: { color: INK, maxRotation: 0, autoSkip: true, autoSkipPadding: 12 }, grid: { color: CHART.grid } },
    y: { ticks: { color: INK }, grid: { color: CHART.grid } },
  },
}

describe('web Progress chart options (frozen)', () => {
  it('base options are exactly what the web had', () => {
    expect(progressChartOptions(INK)).toStrictEqual(WEB_BEFORE)
  })

  it('the three bar charts add only a y-axis title', () => {
    const base = progressChartOptions(INK)
    for (const text of ['Calories (kcal)', 'Cardio (min)', 'Steps']) {
      expect(withYTitle(base, text, INK)).toStrictEqual({
        ...WEB_BEFORE,
        scales: { ...WEB_BEFORE.scales, y: { ...WEB_BEFORE.scales.y, title: { display: true, text, color: INK } } },
      })
    }
  })

  it('the weight chart adds a unit tooltip and a unit y-axis title', () => {
    const w = progressWeightChartOptions(progressChartOptions(INK), 'kg', INK)
    const { callbacks, ...tooltip } = w.plugins.tooltip
    expect(tooltip).toStrictEqual(WEB_BEFORE.plugins.tooltip)
    expect(callbacks.label({ dataset: { label: 'Weight' }, parsed: { y: 80.4 } })).toBe('Weight: 80.4 kg')
    expect(w.plugins.legend).toStrictEqual(WEB_BEFORE.plugins.legend)
    expect(w.scales.x).toStrictEqual(WEB_BEFORE.scales.x)
    expect(w.scales.y).toStrictEqual({ ...WEB_BEFORE.scales.y, title: { display: true, text: 'Weight (kg)', color: INK } })
    expect(w.responsive).toBe(true)
    expect(w.animation).toBe(false)
  })

  it('carries none of the iOS-only settings', () => {
    const o = progressChartOptions(INK)
    expect(o.events).toBeUndefined()
    expect(o.transitions).toBeUndefined()
    expect(o.scales.y.position).toBeUndefined()
    expect(o.plugins.tooltip.enabled).toBeUndefined()
  })
})
