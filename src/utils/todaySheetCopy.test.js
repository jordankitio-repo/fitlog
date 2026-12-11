import { describe, it, expect } from 'vitest'
import { SHEET_COPY, sheetCopy, submitLabel, copySubmitLabel, emptyDayTitle } from './todaySheetCopy'

describe('todaySheetCopy', () => {
  it('has a create and an edit label for every form sheet', () => {
    for (const sheet of ['addFood', 'workout', 'steps', 'weight', 'measurements']) {
      expect(SHEET_COPY[`${sheet}.submit`]).toMatch(/^Log /)
      expect(SHEET_COPY[`${sheet}.update`]).toMatch(/^Update /)
    }
  })

  it('submitLabel: marketing verbs, create vs edit', () => {
    expect(submitLabel('addFood', false)).toBe('Log food')
    expect(submitLabel('addFood', true)).toBe('Update food')
    expect(submitLabel('workout', false)).toBe('Log workout')
    expect(submitLabel('workout', true)).toBe('Update workout')
    expect(submitLabel('steps', true)).toBe('Update steps')
    expect(submitLabel('weight', true)).toBe('Update weight')
    expect(submitLabel('measurements', false)).toBe('Log measurements')
    expect(submitLabel('measurements', true)).toBe('Update measurements')
  })

  it('fills placeholders and leaves unknown ones in place', () => {
    expect(sheetCopy('copyDay.submit.past.many', { n: 3, day: 'Mon, Dec 8' })).toBe('Log 3 items to Mon, Dec 8')
    expect(sheetCopy('copyDay.submit.past.many', { n: 3 })).toBe('Log 3 items to {day}')
  })

  it('returns the key for an unknown key', () => {
    expect(sheetCopy('nope.missing')).toBe('nope.missing')
  })

  it('copySubmitLabel: today names no day; a past day uses the day label', () => {
    expect(copySubmitLabel(1, true, 'Today')).toBe('Log 1 item')
    expect(copySubmitLabel(3, true, 'Today')).toBe('Log 3 items')
    expect(copySubmitLabel(1, false, 'Mon, Dec 8')).toBe('Log 1 item to Mon, Dec 8')
    expect(copySubmitLabel(3, false, 'Mon, Dec 8')).toBe('Log 3 items to Mon, Dec 8')
  })

  it('emptyDayTitle: "today" only on today', () => {
    expect(emptyDayTitle(true, 'Today')).toBe('Nothing logged yet today')
    expect(emptyDayTitle(false, 'Mon, Dec 8')).toBe('Nothing logged on Mon, Dec 8')
  })

  it('carries no em dash (rejected pattern 0)', () => {
    for (const s of Object.values(SHEET_COPY)) expect(s).not.toMatch(/—/)
  })
})
