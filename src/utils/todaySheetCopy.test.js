import { describe, it, expect } from 'vitest'
import { SHEET_COPY, sheetCopy, submitLabel, copySubmitLabel } from './todaySheetCopy'

describe('todaySheetCopy', () => {
  it('has a create and an edit label for every form sheet', () => {
    for (const sheet of ['addFood', 'workout', 'steps', 'weight', 'measurements']) {
      expect(SHEET_COPY[`${sheet}.submit`]).toBeTruthy()
      expect(SHEET_COPY[`${sheet}.update`]).toBeTruthy()
    }
  })

  it('submitLabel picks the edit label only when editing', () => {
    expect(submitLabel('addFood', false)).toBe(SHEET_COPY['addFood.submit'])
    expect(submitLabel('addFood', true)).toBe(SHEET_COPY['addFood.update'])
    expect(submitLabel('weight', true)).toBe(SHEET_COPY['weight.update'])
  })

  it('fills placeholders and leaves unknown ones in place', () => {
    expect(sheetCopy('copy.submit.many', { n: 3, day: 'today' })).toBe('Add 3 items to today')
    expect(sheetCopy('copy.submit.many', { n: 3 })).toBe('Add 3 items to {day}')
  })

  it('returns the key for an unknown key', () => {
    expect(sheetCopy('nope.missing')).toBe('nope.missing')
  })

  it('copySubmitLabel: singular, plural, today vs a date', () => {
    expect(copySubmitLabel(1, true, '2026-12-09')).toBe('Add 1 item to today')
    expect(copySubmitLabel(2, false, '2026-12-09')).toBe('Add 2 items to 2026-12-09')
  })

  it('carries no em dash (rejected pattern 0)', () => {
    for (const s of Object.values(SHEET_COPY)) expect(s).not.toMatch(/—/)
  })
})
