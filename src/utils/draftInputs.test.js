import { describe, it, expect } from 'vitest'
import { draftInputs, draftInputsLine, draftInputsSegments } from './draftInputs'

const day = (date, o = {}) => ({ date, weight: null, totalCalories: 0, totalProtein: 0, meals: [], ...o })
const week = [
  day('2026-12-02', { totalCalories: 1900, meals: ['Oats'], weight: '182.4 lb' }),
  day('2026-12-03', { totalCalories: 2100, meals: ['Eggs'] }),
  day('2026-12-04', { totalCalories: 90, meals: ['Coffee'] }), // partial day
  day('2026-12-05'),
  day('2026-12-06', { totalCalories: 1800, meals: ['Rice'], weight: '181.8 lb' }),
  day('2026-12-07', { totalCalories: 2000, meals: ['Fish'] }),
  day('2026-12-08', { totalCalories: 1950, meals: ['Salad'] }),
]
const complete = ['2026-12-02', '2026-12-03', '2026-12-06', '2026-12-07', '2026-11-30']

describe('draftInputs', () => {
  it('counts the rows sent to the model: food days, marked complete, weigh-ins, check-in', () => {
    const x = draftInputs({ weekData: week, checkIn: { created_at: '2026-12-08T15:00:00' }, completeDates: complete })
    expect(x).toEqual({ daysWithFood: 6, days: 7, markedComplete: 4, weighIns: 2, checkInDate: '2026-12-08' })
    expect(draftInputsLine(x)).toBe('Built from 6 of 7 days with food · 4 marked complete · check-in Dec 8 · 2 weigh-ins')
  })

  it('counts a 90 kcal day as a day with food but not as marked complete', () => {
    const x = draftInputs({ weekData: [day('2026-12-04', { totalCalories: 90 })], completeDates: [] })
    expect(x.daysWithFood).toBe(1)
    expect(x.markedComplete).toBe(0)
  })

  it('ignores complete marks outside the window and counts duplicates once', () => {
    const x = draftInputs({ weekData: week, completeDates: ['2026-11-30', '2026-12-02', '2026-12-02'] })
    expect(x.markedComplete).toBe(1)
  })

  it('reads call-prep\'s shape, which has no meal list', () => {
    const cp = [{ date: '2026-12-08', weight: null, totalCalories: 0, totalProtein: 30 }, { date: '2026-12-09', weight: null, totalCalories: 0, totalProtein: 0 }]
    expect(draftInputs({ weekData: cp }).daysWithFood).toBe(1)
  })

  it('leaves the check-in out when there is none, and words zero and one plainly', () => {
    const none = draftInputs({ weekData: week.map(d => ({ ...d, weight: null })) })
    expect(draftInputsLine(none)).toBe('Built from 6 of 7 days with food · 0 marked complete · no weigh-ins')
    const one = draftInputs({ weekData: [week[0]], completeDates: ['2026-12-02'] })
    expect(draftInputsLine(one)).toBe('Built from 1 of 1 day with food · 1 marked complete · 1 weigh-in')
  })

  it('names the segments so the line breaks between them, check-in third', () => {
    const x = draftInputs({ weekData: week, checkIn: { created_at: '2026-12-08T15:00:00' }, completeDates: complete })
    expect(draftInputsSegments(x).map(s => s.key)).toEqual(['days', 'complete', 'checkin', 'weigh'])
  })

  it('carries figures only: no adjective or grade', () => {
    const line = draftInputsLine(draftInputs({ weekData: week, completeDates: complete }))
    expect(line).not.toMatch(/good|great|poor|low|high|strong|weak|compliance|adherence|slipping/i)
  })
})
