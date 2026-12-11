import { describe, it, expect } from 'vitest'
import { savedMealsMode, SAVED_FROM_PAGE, SAVED_FROM_ADD_FOOD } from './savedMealsTarget'

describe('savedMealsMode', () => {
  it('keeps the shipped "Log to:" picker when opened from the page', () => {
    expect(savedMealsMode(SAVED_FROM_PAGE, 'breakfast')).toEqual({ picker: true, target: null, closeAddFood: false, hint: null })
  })
  it('logs straight into the Add food sheet\'s meal, and closes both sheets', () => {
    const m = savedMealsMode(SAVED_FROM_ADD_FOOD, 'breakfast')
    expect(m.picker).toBe(false)
    expect(m.target).toBe('breakfast')
    expect(m.closeAddFood).toBe(true)
    expect(m.hint).toBe('Adding to Breakfast')
  })
  it('follows the Meal field as it is now, not the entry point', () => {
    expect(savedMealsMode(SAVED_FROM_ADD_FOOD, 'lunch')).toMatchObject({ target: 'lunch', hint: 'Adding to Lunch' })
    expect(savedMealsMode(SAVED_FROM_ADD_FOOD, 'snack').hint).toBe('Adding to Snack')
  })
  it('falls back to Other with no meal chosen', () => {
    expect(savedMealsMode(SAVED_FROM_ADD_FOOD, null)).toMatchObject({ target: 'other', hint: 'Adding to Other' })
  })
})
