import { MEAL_LABEL } from './suggestedMeals'

// Where a saved meal (or a coach's suggested meal) lands when it is logged
// from the Saved meals sheet (founder decision 2026-12-10, round 3;
// design-verdict.md "Saved meals inside Add food").
//
//  - Opened from the PAGE ("Saved meals (n)", pinned bar): the shipped "Log
//    to:" picker. The row's Log flips to Cancel and offers the meal slots.
//  - Opened from INSIDE Add food: no picker. Log goes straight into the meal
//    the Add food sheet's Meal field shows NOW (not the entry point: a client
//    who switched the field to Lunch logs to Lunch), overriding a suggestion's
//    own slot; then both sheets close. The hint reads "Adding to {Meal}".
export const SAVED_FROM_PAGE = 'page'
export const SAVED_FROM_ADD_FOOD = 'addFood'

export function savedMealsMode(origin, formMeal) {
  if (origin === SAVED_FROM_ADD_FOOD) {
    const target = formMeal || 'other'
    return {
      picker: false,
      target,
      closeAddFood: true,
      hint: `Adding to ${MEAL_LABEL[target] ?? 'Other'}`,
    }
  }
  return { picker: true, target: null, closeAddFood: false, hint: null }
}
