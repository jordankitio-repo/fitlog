// Today's form sheets: the submit labels and the empty-day line, in one place.
//
// Build QA 2026-12-11 items 4 (one verb family across the sheets) and 18 (a
// past empty day says "today") are with marketing. Their answer is applied by
// editing the strings below and nothing else: JSX never carries these
// literals, it calls sheetCopy(key, vars) or submitLabel(sheet, editing).
//
// Keys follow design-verdict.md: addFood.submit / addFood.update, the
// workout/steps/weight/measurements submit keys, today.empty.title.

export const SHEET_COPY = {
  'addFood.submit': 'Add entry',
  'addFood.update': 'Update entry',
  'workout.submit': 'Log session',
  'workout.update': 'Update session',
  'steps.submit': 'Log steps',
  'steps.update': 'Update',
  'weight.submit': 'Log weight',
  'weight.update': 'Update',
  'measurements.submit': 'Log measurements',
  'measurements.update': 'Update',
  // Copy from another day. {n} items, {day} = "today" or the target date.
  'copy.submit.one': 'Add {n} item to {day}',
  'copy.submit.many': 'Add {n} items to {day}',
  'copy.day.today': 'today',
  'today.empty.title': 'Nothing logged yet today',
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

// Copy from another day's primary: how many rows, into which day.
export function copySubmitLabel(n, isToday, date) {
  const day = isToday ? sheetCopy('copy.day.today') : date
  return sheetCopy(n === 1 ? 'copy.submit.one' : 'copy.submit.many', { n, day })
}
