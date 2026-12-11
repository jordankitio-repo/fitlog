// Today's form sheets: the submit labels and the empty-day line, in one place.
//
// Build QA 2026-12-11 items 4 (one verb family across the sheets) and 18 (a
// past empty day said "today"), worded by marketing. A wording change is an
// edit to the strings below and nothing else: JSX never carries these
// literals, it calls submitLabel, copySubmitLabel or emptyDayTitle.
//
// Keys follow design-verdict.md: addFood.submit / addFood.update, the
// workout/steps/weight/measurements submit keys, today.empty.title.

export const SHEET_COPY = {
  // docs/features/today-template/copy.md, "Sheet verbs + empty day
  // (2026-12-11)": "Log {thing}" to create, "Update {thing}" to edit.
  'addFood.submit': 'Log food',
  'addFood.update': 'Update food',
  'workout.submit': 'Log workout',
  'workout.update': 'Update workout',
  'steps.submit': 'Log steps',
  'steps.update': 'Update steps',
  'weight.submit': 'Log weight',
  'weight.update': 'Update weight',
  'measurements.submit': 'Log measurements',
  'measurements.update': 'Update measurements',
  // Copy from another day. Into today: no day named. Into a past day: the
  // page's own day label ({day} = dayTitle, "Mon, Dec 8").
  'copyDay.submit.today.one': 'Log {n} item',
  'copyDay.submit.today.many': 'Log {n} items',
  'copyDay.submit.past.one': 'Log {n} item to {day}',
  'copyDay.submit.past.many': 'Log {n} items to {day}',
  'today.empty.title': 'Nothing logged yet today',
  'today.empty.title.past': 'Nothing logged on {dayTitle}',
}

// The string for `key` with {name} placeholders filled from `vars`. An
// unknown key returns the key itself, so a typo shows on screen and in tests.
export function sheetCopy(key, vars = {}) {
  const s = SHEET_COPY[key]
  if (s == null) return key
  return s.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m))
}

// A form sheet's primary label: create or edit.
export function submitLabel(sheet, editing) {
  return sheetCopy(`${sheet}.${editing ? 'update' : 'submit'}`)
}

// Copy from another day's primary: how many rows, and the day only when it
// is not today. `dayTitle` is the page title's label for the selected day.
export function copySubmitLabel(n, isToday, dayTitle) {
  const key = `copyDay.submit.${isToday ? 'today' : 'past'}.${n === 1 ? 'one' : 'many'}`
  return sheetCopy(key, { n, day: dayTitle })
}

// The empty diary's title: "today" only on today.
export function emptyDayTitle(isToday, dayTitle) {
  return isToday ? sheetCopy('today.empty.title') : sheetCopy('today.empty.title.past', { dayTitle })
}
