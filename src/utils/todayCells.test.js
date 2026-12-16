import { describe, it, expect } from 'vitest'
import { todayCells } from './todayCells'

const totals = { calories: 1609, protein: 129, carbs: 169, fat: 47 }
const targets = { calories: 1850, protein: 140, carbs: 165, fat: 60, cardio_minutes: 35, steps: 9000, weight_goal: 69.5, weight_goal_unit: 'kg' }

describe('todayCells', () => {
  it('reads each macro against its target, short enough for a quarter of a phone', () => {
    const { macros } = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null })
    expect(macros.map(m => m.key)).toEqual(['calories', 'protein', 'carbs', 'fat'])
    expect(macros[0]).toMatchObject({ value: '1,609', sub: 'of 1,850', pct: 87 })
    expect(macros[1]).toMatchObject({ value: '129g', sub: 'of 140g' })
  })

  it('drops calories when the coach hides them', () => {
    const { macros } = todayCells({ totals, targets, hideCalories: true, cardioMinutes: 0, steps: null, weight: null })
    expect(macros.map(m => m.key)).toEqual(['protein', 'carbs', 'fat'])
  })

  it('says when there is no target rather than leaving the sub blank', () => {
    const { macros, activity } = todayCells({ totals, targets: null, cardioMinutes: 0, steps: null, weight: null })
    expect(macros.every(m => m.sub === 'No target' && m.pct === null)).toBe(true)
    expect(activity.find(a => a.key === 'cardio').sub).toBe('No target')
  })

  it('shows a missing reading as a dash; with a target its ring shows the empty track (pct 0)', () => {
    const { activity } = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null })
    const steps = activity.find(a => a.key === 'steps')
    const weight = activity.find(a => a.key === 'weight')
    expect(steps).toMatchObject({ value: '—', pct: 0 })
    // no target: no ring at all
    const none = todayCells({ totals, targets: { ...targets, steps: null }, cardioMinutes: 0, steps: null, weight: null })
    expect(none.activity.find(a => a.key === 'steps').pct).toBe(null)
    expect(weight).toMatchObject({ value: '—', sub: 'Not logged' })
  })

  it('grades weight against the goal in the goal unit, within 1 counting as there', () => {
    const near = todayCells({ totals, targets, cardioMinutes: 0, steps: 0, weight: { weight: 70.2, unit: 'kg' } })
    expect(near.activity[2]).toMatchObject({ sub: 'At goal', subTone: 'success' })
    const far = todayCells({ totals, targets, cardioMinutes: 0, steps: 0, weight: { weight: 160, unit: 'lbs' } })
    // 160 lbs is 72.6 kg: 3.1 kg to goal against a 69.5 kg goal, in the
    // GOAL's unit (copy.md #4).
    expect(far.activity[2]).toMatchObject({ sub: '3.1 kg to goal', subTone: null })
  })

  it('keeps the default output unchanged when no filter or coach is given', () => {
    const base = todayCells({ totals, targets: null, cardioMinutes: 0, steps: null, weight: null })
    const explicit = todayCells({ totals, targets: null, cardioMinutes: 0, steps: null, weight: null, show: { cardio: true, steps: true, weight: true }, coached: false })
    expect(explicit).toEqual(base)
    expect(base.activity.map(a => [a.key, a.sub])).toEqual([['cardio', 'No target'], ['steps', 'No target'], ['weight', 'Not logged']])
  })

  it('carries each macro as a number and suffix so the panel can roll it', () => {
    const { macros } = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null })
    expect(macros.map(m => [m.num, m.suffix])).toEqual([[1609, ''], [129, 'g'], [169, 'g'], [47, 'g']])
  })

  it('drops the tiles the filter hides, keeping Cardio, Steps, Weight order', () => {
    const { activity } = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, show: { cardio: true, steps: false, weight: true } })
    expect(activity.map(a => a.key)).toEqual(['cardio', 'weight'])
    const none = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, show: { cardio: false, steps: false, weight: false } })
    expect(none.activity).toEqual([])
  })

  it('never says "Not logged" about the scale to a coached client', () => {
    const last = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, coached: true, lastWeighIn: '2026-12-06' })
    expect(last.activity[2]).toMatchObject({ value: '—', sub: 'Last Dec 6' })
    expect(last.activity[2].srSub).toBeUndefined()
    const empty = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, coached: true, lastWeighIn: null, isToday: true, recentWeight: false })
    expect(empty.activity[2]).toMatchObject({ value: '—', sub: '', srSub: 'No weigh-in in 14 days' })
    // A weigh-in on the day still reads against the goal.
    const weighed = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: { weight: 70.2, unit: 'kg' }, coached: true, lastWeighIn: '2026-12-06' })
    expect(weighed.activity[2]).toMatchObject({ sub: 'At goal' })
  })

  it('a coached past day with no weigh-in has no screen-reader sub', () => {
    const past = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, coached: true, lastWeighIn: null, isToday: false, recentWeight: false })
    expect(past.activity[2]).toMatchObject({ value: '—', sub: '' })
    expect(past.activity[2].srSub).toBeUndefined()
  })

  it('a failed 14-day weight read adds no screen-reader sub', () => {
    const failed = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, coached: true, lastWeighIn: null, isToday: true, recentWeight: null })
    expect(failed.activity[2]).toMatchObject({ value: '—', sub: '' })
    expect(failed.activity[2].srSub).toBeUndefined()
    // Not yet read, and a weigh-in found in the window, say nothing either.
    const notRead = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, coached: true, isToday: true })
    expect(notRead.activity[2].srSub).toBeUndefined()
    const found = todayCells({ totals, targets, cardioMinutes: 0, steps: null, weight: null, coached: true, lastWeighIn: '2026-12-06', isToday: true, recentWeight: true })
    expect(found.activity[2].srSub).toBeUndefined()
  })
})

describe('todayCells: Today redesign', () => {
  const totals = { calories: 1480, protein: 118, carbs: 140, fat: 48 }
  it('says "{n} {unit} to goal" on either side of the goal, never "below"', () => {
    const t = { weight_goal: 80, weight_goal_unit: 'kg' }
    const cut = todayCells({ totals, targets: t, cardioMinutes: 0, steps: null, weight: { weight: 81.4, unit: 'kg' } })
    const bulk = todayCells({ totals, targets: t, cardioMinutes: 0, steps: null, weight: { weight: 77.5, unit: 'kg' } })
    expect(cut.activity.find(a => a.key === 'weight').sub).toBe('1.4 kg to goal')
    expect(bulk.activity.find(a => a.key === 'weight').sub).toBe('2.5 kg to goal')
  })
  it('hands the Nutrition card each bare target, or null', () => {
    const { macros } = todayCells({ totals, targets: { calories: 2100, protein: 160 }, cardioMinutes: 0, steps: null, weight: null })
    expect(macros.find(m => m.key === 'calories').target).toBe(2100)
    expect(macros.find(m => m.key === 'protein').target).toBe(160)
    expect(macros.find(m => m.key === 'fat').target).toBeNull()
  })
})
