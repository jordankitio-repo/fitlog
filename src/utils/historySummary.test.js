import { describe, it, expect } from 'vitest'
import { sumImports, historyLine } from './historySummary'

// AC 20-21: figures only; "none" only when the read worked and found nothing.
describe('historyLine', () => {
  it('none', () => {
    expect(historyLine({ foodDays: 0, weighIns: 0 })).toBe('History: none')
    expect(historyLine({ foodDays: 0, weighIns: 0 }, { short: true })).toBe('History: none')
  })
  it('food only', () => {
    expect(historyLine({ foodDays: 84, weighIns: 0 })).toBe('History: 84 days imported')
    expect(historyLine({ foodDays: 84, weighIns: 0 }, { short: true })).toBe('History: 84 days')
  })
  it('weigh-ins only', () => {
    expect(historyLine({ foodDays: 0, weighIns: 31 })).toBe('History: 31 weigh-ins imported')
    expect(historyLine({ foodDays: 0, weighIns: 31 }, { short: true })).toBe('History: 31 weigh-ins')
  })
  it('both', () => {
    expect(historyLine({ foodDays: 84, weighIns: 31 })).toBe('History: 84 days · 31 weigh-ins imported')
    expect(historyLine({ foodDays: 84, weighIns: 31 }, { short: true })).toBe('History: 84 days · 31 weigh-ins')
  })
  it('singulars', () => {
    expect(historyLine({ foodDays: 1, weighIns: 1 })).toBe('History: 1 day · 1 weigh-in imported')
  })
  it('groups thousands', () => {
    expect(historyLine({ foodDays: 1240, weighIns: 410 })).toBe(`History: ${(1240).toLocaleString()} days · 410 weigh-ins imported`)
  })
  it('a failed or pending read shows nothing, never "none"', () => {
    expect(historyLine(null)).toBe(null)
    expect(historyLine(undefined, { short: true })).toBe(null)
  })
  it('the longest realistic line fits the 48-character budget', () => {
    expect(historyLine({ foodDays: 1240, weighIns: 410 }).length).toBeLessThanOrEqual(48)
  })
})

describe('sumImports', () => {
  it('sums several imports per user and keeps users apart', () => {
    const out = sumImports([
      { user_id: 'a', food_days: 60, weigh_ins: 20 },
      { user_id: 'a', food_days: 24, weigh_ins: 11 },
      { user_id: 'b', food_days: 0, weigh_ins: 5 },
    ])
    expect(out).toEqual({ a: { foodDays: 84, weighIns: 31 }, b: { foodDays: 0, weighIns: 5 } })
  })
  it('treats missing counts as zero and ignores rows without a user', () => {
    expect(sumImports([{ user_id: 'a', food_days: null }, { food_days: 9 }])).toEqual({ a: { foodDays: 0, weighIns: 0 } })
    expect(sumImports(null)).toEqual({})
  })
})
