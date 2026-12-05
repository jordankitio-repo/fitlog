import { describe, it, expect } from 'vitest'
import { sumImports, historyLine } from './historySummary'

// Founder rule 2026-12-05: nothing when none; record shows figures, roster one word.
describe('historyLine', () => {
  it('none renders nothing on both surfaces (record and roster)', () => {
    expect(historyLine({ foodDays: 0, weighIns: 0 })).toBe(null)
    expect(historyLine({ foodDays: 0, weighIns: 0 }, { short: true })).toBe(null)
    expect(historyLine({})).toBe(null)
  })
  it('food only', () => {
    expect(historyLine({ foodDays: 84, weighIns: 0 })).toBe('84 days imported')
    expect(historyLine({ foodDays: 84, weighIns: 0 }, { short: true })).toBe('Imported')
  })
  it('weigh-ins only', () => {
    expect(historyLine({ foodDays: 0, weighIns: 20 })).toBe('20 weigh-ins imported')
    expect(historyLine({ foodDays: 0, weighIns: 20 }, { short: true })).toBe('Imported')
  })
  it('both', () => {
    expect(historyLine({ foodDays: 84, weighIns: 20 })).toBe('84 days · 20 weigh-ins imported')
    expect(historyLine({ foodDays: 84, weighIns: 20 }, { short: true })).toBe('Imported')
  })
  it('singulars', () => {
    expect(historyLine({ foodDays: 1, weighIns: 1 })).toBe('1 day · 1 weigh-in imported')
    expect(historyLine({ foodDays: 1, weighIns: 0 })).toBe('1 day imported')
    expect(historyLine({ foodDays: 0, weighIns: 1 })).toBe('1 weigh-in imported')
  })
  it('groups thousands', () => {
    expect(historyLine({ foodDays: 1240, weighIns: 410 })).toBe(`${(1240).toLocaleString()} days · 410 weigh-ins imported`)
  })
  it('a failed or pending read shows nothing', () => {
    expect(historyLine(null)).toBe(null)
    expect(historyLine(undefined, { short: true })).toBe(null)
  })
  it('no line carries a "History:" label', () => {
    for (const sum of [{ foodDays: 84, weighIns: 20 }, { foodDays: 84, weighIns: 0 }, { foodDays: 0, weighIns: 20 }]) {
      expect(historyLine(sum)).not.toMatch(/History/)
      expect(historyLine(sum, { short: true })).not.toMatch(/History/)
    }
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
