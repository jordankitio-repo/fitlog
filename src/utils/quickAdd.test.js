import { describe, it, expect } from 'vitest'
import { quickAddRow } from './quickAdd'
import { mealForHour } from './meals'

const item = { food: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0, serving_size: 118, serving_unit: 'g' }

describe('quickAddRow', () => {
  it("logs into the sheet's selected meal, not the meal for the hour", () => {
    // 12:40 is lunch by the hour; the sheet says dinner.
    const row = quickAddRow(item, { meal: 'dinner', date: '2026-12-09', userId: 'u1', hour: 12 })
    expect(mealForHour(12)).not.toBe('dinner')
    expect(row.meal).toBe('dinner')
  })

  it('falls back to the meal for the hour when the sheet has none', () => {
    const row = quickAddRow(item, { meal: '', date: '2026-12-09', userId: 'u1', hour: 8 })
    expect(row.meal).toBe(mealForHour(8))
  })

  it('carries the food, its macros and serving, the day and the user', () => {
    const row = quickAddRow(item, { meal: 'snack', date: '2026-12-09', userId: 'u1', hour: 15 })
    expect(row).toEqual({ ...item, meal: 'snack', logged_date: '2026-12-09', user_id: 'u1' })
  })
})
