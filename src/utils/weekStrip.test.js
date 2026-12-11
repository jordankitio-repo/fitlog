import { describe, it, expect } from 'vitest'
import { weekStartOf, weekDays, shiftWeek } from './weekStrip'

describe('weekStartOf', () => {
  it('finds the Monday of the week', () => {
    expect(weekStartOf('2026-12-09')).toBe('2026-12-07') // Wed -> Mon
    expect(weekStartOf('2026-12-07')).toBe('2026-12-07') // Mon
    expect(weekStartOf('2026-12-13')).toBe('2026-12-07') // Sun belongs to the week before
  })
  it('crosses a month and a year', () => {
    expect(weekStartOf('2027-01-01')).toBe('2026-12-28')
  })
})

describe('weekDays', () => {
  const days = weekDays('2026-12-07', { today: '2026-12-09', selected: '2026-12-08' })
  it('lists Monday to Sunday', () => {
    expect(days.map(d => d.weekday)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
    expect(days.map(d => d.num)).toEqual([7, 8, 9, 10, 11, 12, 13])
  })
  it('marks future days, today and the selected day', () => {
    expect(days.filter(d => d.future).map(d => d.num)).toEqual([10, 11, 12, 13])
    expect(days.find(d => d.today).num).toBe(9)
    expect(days.find(d => d.selected).num).toBe(8)
  })
  it('never disables a past day (imports predate signup)', () => {
    const old = weekDays('2025-01-06', { today: '2026-12-09', selected: '2026-12-09' })
    expect(old.some(d => d.future)).toBe(false)
  })
})

describe('shiftWeek', () => {
  it('steps by whole weeks', () => {
    expect(shiftWeek('2026-12-07', -1, '2026-12-09')).toBe('2026-11-30')
  })
  it('never moves past the week holding today', () => {
    expect(shiftWeek('2026-12-07', 1, '2026-12-09')).toBe('2026-12-07')
  })
})
