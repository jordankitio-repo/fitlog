import { mealForHour } from './meals'

// The row a Quick add tile inserts. It lands in the Add food sheet's selected
// Meal (founder, 2026-12-11): the tiles live inside that sheet, so a client
// who sets Dinner and taps a tile at 12:40 means Dinner. Before this it used
// the meal for the current hour whatever the sheet said. The hour is only a
// fallback for a sheet with no meal chosen.
export function quickAddRow(item, { meal, date, userId, hour = new Date().getHours() }) {
  return {
    food: item.food,
    calories: item.calories,
    protein: item.protein,
    carbs: item.carbs,
    fat: item.fat,
    serving_size: item.serving_size,
    serving_unit: item.serving_unit,
    meal: meal || mealForHour(hour),
    logged_date: date,
    user_id: userId,
  }
}
