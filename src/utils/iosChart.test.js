import { describe, it, expect, vi } from 'vitest'
import { easingEffects } from 'chart.js/helpers'
import {
  iosChartOptions, iosChartData, barTopRadius, nearestIndex, scrubIntent, scrubReadout, chartAriaLabel,
  cubicBezier, IOS_CHART, SCRUB_RULE_PLUGIN, SCRUB_SLOP, dimColor,
} from './iosChart'
import { progressChartOptions } from './progressChartOptions'
import { metricBarData } from './metricBarChart'
import { DUR_ENTER } from './motion'

const INK = 'rgb(136, 136, 136)'

describe('iosChartOptions', () => {
  const o = iosChartOptions({ ink: INK })

  it('hands no events to chart.js: the scrub is our own gesture, and there is no tooltip box', () => {
    expect(o.events).toEqual([])
    expect(o.plugins.tooltip.enabled).toBe(false)
    expect(o.plugins.gardnrScrub).toEqual({ color: INK })
  })

  it('puts the value axis on the right with at most four ticks', () => {
    expect(o.scales.y.position).toBe('right')
    expect(o.scales.y.ticks.maxTicksLimit).toBe(4)
    expect(o.scales.y.ticks.color).toBe(INK)
  })

  it('draws faint solid horizontal rules only, and no axis lines', () => {
    expect(o.scales.x.grid.display).toBe(false)
    expect(o.scales.y.grid.color).toBe(IOS_CHART.grid)
    expect(o.scales.y.grid.borderDash).toBeUndefined()
    expect(o.scales.x.border.display).toBe(false)
    expect(o.scales.y.border.display).toBe(false)
  })

  it('sets chart text in the app font at the type floor', () => {
    for (const font of [o.scales.x.ticks.font, o.scales.y.ticks.font, o.plugins.legend.labels.font]) {
      expect(font.family).toMatch(/^'Inter'/)
      expect(font.size).toBe(11)
    }
  })

  it('eases only a range change, on the house curve, and draws everything else at once', () => {
    expect(o.animation).toEqual({ duration: 0 })
    expect(o.transitions.range.animation).toEqual({ duration: DUR_ENTER, easing: 'gardnrGlide' })
    expect(typeof easingEffects.gardnrGlide).toBe('function')
  })

  it('has no motion at all under Reduce Motion', () => {
    const r = iosChartOptions({ ink: INK, reducedMotion: true })
    expect(r.animation).toBe(false)
    expect(r.transitions).toBeUndefined()
  })

  it('hides the legend for a single series and puts it under the plot otherwise', () => {
    expect(iosChartOptions({ ink: INK, showLegend: false }).plugins.legend.display).toBe(false)
    expect(o.plugins.legend.display).toBe(true)
    expect(o.plugins.legend.position).toBe('bottom')
  })

  it('leaves the web options alone', () => {
    const before = JSON.stringify(progressChartOptions(INK))
    iosChartOptions({ ink: INK })
    expect(JSON.stringify(progressChartOptions(INK))).toBe(before)
  })
})

describe('house curve', () => {
  it('solves the cubic-bezier: pinned ends, fast start, monotone', () => {
    const f = cubicBezier(0.32, 0.72, 0, 1)
    expect(f(0)).toBe(0)
    expect(f(1)).toBe(1)
    expect(f(0.25)).toBeGreaterThan(0.5)
    let prev = 0
    for (let x = 0.05; x <= 1; x += 0.05) {
      const y = f(x)
      expect(y).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = y
    }
  })
  it('matches a linear curve exactly', () => {
    const lin = cubicBezier(0, 0, 1, 1)
    expect(lin(0.3)).toBeCloseTo(0.3, 5)
  })
})

describe('iosChartData', () => {
  const fallback = (a) => `metric(${a})`
  const history = Array.from({ length: 7 }, (_, i) => ({ date: `d${i}`, steps: 8000 + i }))

  it('rounds bar tops only and squares the baseline', () => {
    const d = iosChartData(metricBarData({ history, valueKey: 'steps', label: 'Steps', target: 10000, fallback }), 'bar')
    expect(d.datasets[0].borderRadius).toEqual({ topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 })
    expect(d.datasets[0].borderSkipped).toBe('bottom')
  })

  it('keeps the target line and every colour as they were', () => {
    const src = metricBarData({ history, valueKey: 'steps', label: 'Steps', target: 10000, fallback })
    const d = iosChartData(src, 'bar')
    expect(d.datasets[1]).toBe(src.datasets[1])
    // Every bar keeps its colour while nothing is chosen.
    const fill = d.datasets[0].backgroundColor
    const chart = { $gardnrScrub: null }
    src.datasets[0].backgroundColor.forEach((c, i) => expect(fill({ chart, dataIndex: i })).toBe(c))
    // The shared dataset is not mutated: the web and coach view use it too.
    expect(src.datasets[0].borderRadius).toBe(4)
  })

  it('fades the other bars while one is chosen, as Health does', () => {
    const src = metricBarData({ history, valueKey: 'steps', label: 'Steps', target: 10000, fallback })
    const fill = iosChartData(src, 'bar').datasets[0].backgroundColor
    const chart = { $gardnrScrub: 2 }
    expect(fill({ chart, dataIndex: 2 })).toBe(src.datasets[0].backgroundColor[2])
    expect(fill({ chart, dataIndex: 0 })).toBe(dimColor(src.datasets[0].backgroundColor[0]))
    expect(dimColor("rgba(10, 20, 30, 0.8)")).toBe("rgba(10, 20, 30, 0.28)")
    expect(dimColor('not a colour')).toBe('not a colour')
  })

  it('narrows the radius with the bars and leaves a line chart untouched', () => {
    expect(barTopRadius(7)).toBe(6)
    expect(barTopRadius(30)).toBe(4)
    const line = { labels: ['a'], datasets: [{ label: 'Weight', data: [80] }] }
    expect(iosChartData(line, 'line')).toBe(line)
  })
})

describe('scrub', () => {
  it('picks the nearest LOGGED point, skipping empty days', () => {
    expect(nearestIndex([10, null, 50, 70], 28)).toBe(0)
    expect(nearestIndex([10, null, 50, 70], 32)).toBe(2)
    expect(nearestIndex([null, null], 5)).toBe(-1)
  })

  it('waits inside the slop, scrubs on a sideways drag, lets a vertical one scroll', () => {
    expect(scrubIntent({ dx: 3, dy: 2 })).toBe('wait')
    expect(scrubIntent({ dx: SCRUB_SLOP + 4, dy: 2 })).toBe('scrub')
    expect(scrubIntent({ dx: 2, dy: SCRUB_SLOP + 4 })).toBe('scroll')
    expect(scrubIntent({ dx: 0, dy: 0, pointerType: 'mouse' })).toBe('scrub')
  })

  it('reads out the figure and the day', () => {
    expect(scrubReadout({ value: 8412, label: 'Dec 12', rangeKey: 'W', unit: 'steps' }))
      .toEqual({ value: '8,412 steps', date: 'Dec 12' })
    expect(scrubReadout({ value: 80.94, label: 'Dec 12', rangeKey: 'M', unit: 'kg', digits: 1, kind: 'line' }))
      .toEqual({ value: '80.9 kg', date: 'Dec 12' })
    expect(scrubReadout({ value: null, label: 'Dec 12', rangeKey: 'W' })).toBeNull()
  })

  it('says a year point is a monthly average', () => {
    expect(scrubReadout({ value: 1850, label: 'Nov', rangeKey: 'Y', unit: 'kcal' }).date).toBe('Nov · daily average')
    expect(scrubReadout({ value: 81, label: 'Nov', rangeKey: 'Y', unit: 'kg', digits: 1, kind: 'line' }).date).toBe('Nov · average')
  })

  it('the rule plugin draws only while a day is chosen', () => {
    const ctx = { save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn() }
    const chart = { ctx, scales: { x: { getPixelForValue: (i) => i * 10 } }, chartArea: { top: 0, bottom: 100 } }
    SCRUB_RULE_PLUGIN.beforeDatasetsDraw(chart, {}, { color: INK })
    expect(ctx.stroke).not.toHaveBeenCalled()
    chart.$gardnrScrub = 3
    SCRUB_RULE_PLUGIN.beforeDatasetsDraw(chart, {}, { color: INK })
    expect(ctx.moveTo).toHaveBeenCalledWith(30.5, 0)
    expect(ctx.lineTo).toHaveBeenCalledWith(30.5, 100)
    expect(ctx.lineWidth).toBe(1)
    expect(ctx.strokeStyle).toBe(INK)
  })
})

describe('chartAriaLabel (figures only)', () => {
  it('weight: first to last, and the weigh-in count', () => {
    expect(chartAriaLabel({ metric: 'Weight', rangeName: 'Last 30 days', rangeKey: 'M', values: [82.4, null, 81.6, 80.9], unit: 'kg', digits: 1, kind: 'line' }))
      .toBe('Weight, last 30 days, 82.4 to 80.9 kg, 3 weigh-ins')
  })
  it('weight: a single weigh-in', () => {
    expect(chartAriaLabel({ metric: 'Weight', rangeName: 'Last 7 days', rangeKey: 'W', values: [null, 80.9], unit: 'kg', digits: 1, kind: 'line' }))
      .toBe('Weight, last 7 days, 80.9 kg, 1 weigh-in')
  })
  it('bars: the average over logged days, and the count; no unit where the name says it', () => {
    expect(chartAriaLabel({ metric: 'Steps', rangeName: 'Last 7 days', rangeKey: 'W', values: [8000, null, 8824, null, 8412], unit: 'steps' }))
      .toBe('Steps, last 7 days, average 8,412, 3 days logged')
    expect(chartAriaLabel({ metric: 'Calories', rangeName: 'Last 7 days', rangeKey: 'W', values: [1850], unit: 'kcal' }))
      .toBe('Calories, last 7 days, average 1,850 kcal, 1 day logged')
  })
  it('a year counts months, not days', () => {
    expect(chartAriaLabel({ metric: 'Cardio', rangeName: 'Last 12 months', rangeKey: 'Y', values: [30, 32], unit: 'min' }))
      .toBe('Cardio, last 12 months, average 31 min, 2 months logged')
  })
  it('nothing logged says so', () => {
    expect(chartAriaLabel({ metric: 'Steps', rangeName: 'Last 7 days', rangeKey: 'W', values: [null, null] }))
      .toBe('Steps, last 7 days, nothing logged')
  })
  it('never carries a judgement word', () => {
    const label = chartAriaLabel({ metric: 'Weight', rangeName: 'Last 30 days', rangeKey: 'M', values: [82, 80], unit: 'kg', digits: 1, kind: 'line' })
    expect(label).not.toMatch(/good|great|down|up|lost|gained|on track|improv/i)
  })
})
