import { describe, it, expect, vi } from 'vitest'

vi.mock('./theme', () => ({ resolveTheme: () => 'light' }))
const { metricBarData } = await import('./metricBarChart')

describe('metricBarData on light (design QA fix 5)', () => {
  it('edges only the 60-89% bars, so #eab308 clears 3:1 against the card', () => {
    const history = [
      { date: 'a', calories: 2000 }, // 100%: on target
      { date: 'b', calories: 1500 }, // 75%: under, edged
      { date: 'c', calories: 900 },  // 45%: low
      { date: 'd', calories: null },
    ]
    const d = metricBarData({ history, valueKey: 'calories', label: 'Calories', target: 2000, fallback: () => 'x', bidirectional: true })
    expect(d.datasets[0].borderWidth).toEqual([0, 1, 0, 0])
    expect(d.datasets[0].backgroundColor[1]).toBe('rgba(234,179,8, 1)')
  })
  it('draws no edge on the plain (ungraded) chart', () => {
    const d = metricBarData({ history: [{ date: 'b', calories: 1500 }], valueKey: 'calories', label: 'Calories', target: 2000, fallback: () => 'x', plain: true })
    expect(d.datasets[0].borderWidth).toEqual([0])
  })
})
