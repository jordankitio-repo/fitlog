import { describe, it, expect } from 'vitest'
import { activityVisibility, recentReadsNeeded, countsAsCardio } from './activityVisibility'

const none = { cardio: false, steps: false, weight: false }
const macrosOnly = { calories: 2000, protein: 150, carbs: 200, fat: 60, cardio_minutes: null, steps: null, weight_goal: null }

describe('activityVisibility', () => {
  it('shows every tile to a solo or coach-less user, whatever the data', () => {
    expect(activityVisibility({ coached: false, targets: macrosOnly, recent: none, onDay: none }))
      .toEqual({ cardio: true, steps: true, weight: true })
    expect(activityVisibility({})).toEqual({ cardio: true, steps: true, weight: true })
  })

  it('hides all three for a coached client whose coach set calories and macros only and who logged none', () => {
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: none, onDay: none }))
      .toEqual({ cardio: false, steps: false, weight: false })
  })

  it('turns a tile on when the coach sets its target in the base row', () => {
    const v = activityVisibility({ coached: true, targets: { ...macrosOnly, cardio_minutes: 120, steps: 10000, weight_goal: 180 }, recent: none, onDay: none })
    expect(v).toEqual({ cardio: true, steps: true, weight: true })
  })

  it('counts a target set only on a day type as turned on every day', () => {
    const targets = { ...macrosOnly, day_plans: [{ name: 'Training', days: [1, 3], steps: 12000 }] }
    expect(activityVisibility({ coached: true, targets, recent: none, onDay: none }).steps).toBe(true)
  })

  it('counts the viewed day\'s target version', () => {
    expect(activityVisibility({ coached: true, targets: macrosOnly, dayTargets: { cardio_minutes: 30 }, recent: none, onDay: none }).cardio).toBe(true)
  })

  it('treats a 0 target as no target', () => {
    expect(activityVisibility({ coached: true, targets: { ...macrosOnly, steps: 0, weight_goal: 0 }, recent: none, onDay: none }))
      .toEqual({ cardio: false, steps: false, weight: false })
  })

  it('shows a tile the client logged in the last 14 days (any source, Apple Health included)', () => {
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: { ...none, cardio: true }, onDay: none }))
      .toEqual({ cardio: true, steps: false, weight: false })
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: { ...none, steps: true }, onDay: none }).steps).toBe(true)
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: { ...none, weight: true }, onDay: none }).weight).toBe(true)
  })

  it('shows a tile when the viewed day has an entry, so a past workout always shows', () => {
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: none, onDay: { ...none, cardio: true } }).cardio).toBe(true)
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: none, onDay: { ...none, weight: true } }).weight).toBe(true)
  })

  it('fails open: a read that did not happen or failed shows the tile', () => {
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: { cardio: null, steps: null, weight: null }, onDay: none }))
      .toEqual({ cardio: true, steps: true, weight: true })
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: undefined, onDay: none }))
      .toEqual({ cardio: true, steps: true, weight: true })
  })

  it('takes a target change with no client action (the rule reads targets only)', () => {
    const before = activityVisibility({ coached: true, targets: macrosOnly, recent: none, onDay: none })
    const after = activityVisibility({ coached: true, targets: { ...macrosOnly, cardio_minutes: 90 }, recent: none, onDay: none })
    expect(before.cardio).toBe(false)
    expect(after.cardio).toBe(true)
  })
})

describe('strength-only rows → cardio off', () => {
  it('a strength or yoga session does not count as cardio', () => {
    expect(countsAsCardio({ counts_as_cardio: false })).toBe(false)
    expect(countsAsCardio({ counts_as_cardio: true })).toBe(true)
    expect(countsAsCardio({ counts_as_cardio: null })).toBe(true)
    const onDay = { ...none, cardio: [{ counts_as_cardio: false }].some(countsAsCardio) }
    expect(activityVisibility({ coached: true, targets: macrosOnly, recent: none, onDay }).cardio).toBe(false)
  })
})

describe('recentReadsNeeded', () => {
  it('skips the cardio and steps reads a target already settles', () => {
    expect(recentReadsNeeded({ cardio_minutes: 30, steps: 8000 })).toEqual({ cardio: false, steps: false, weight: true })
    expect(recentReadsNeeded(macrosOnly)).toEqual({ cardio: true, steps: true, weight: true })
    expect(recentReadsNeeded(null)).toEqual({ cardio: true, steps: true, weight: true })
  })
})
