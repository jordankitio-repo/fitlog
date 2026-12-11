import { addDays, parseLocalDateString, toLocalDateString } from './dateHelpers'

// The Today week strip's dates (Today redesign). Weeks run Monday to Sunday,
// as the frames draw them. All dates are local YYYY-MM-DD strings.

// The Monday of the week holding `iso`.
export function weekStartOf(iso) {
  const d = parseLocalDateString(iso)
  const back = (d.getDay() + 6) % 7 // Mon 0 .. Sun 6
  return toLocalDateString(addDays(d, -back))
}

// The seven days from `startIso`, each with what the strip draws:
//   weekday 'Mon', num 8, future (not pressable: aria-disabled), today, selected.
// Days before the account existed are NOT disabled: the shipped DayStepper
// reaches any past day, and a migrated client's imported history predates
// signup (architecture-review.md §2.1), so a lower bound would hide data.
export function weekDays(startIso, { today, selected }) {
  const start = parseLocalDateString(startIso)
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i)
    const iso = toLocalDateString(d)
    return {
      iso,
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      long: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      future: iso > today,
      today: iso === today,
      selected: iso === selected,
    }
  })
}

// Step a week start by whole weeks. Never past the week holding today.
export function shiftWeek(startIso, weeks, today) {
  const next = toLocalDateString(addDays(parseLocalDateString(startIso), weeks * 7))
  const cap = weekStartOf(today)
  return next > cap ? cap : next
}
