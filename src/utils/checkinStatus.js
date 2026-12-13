// The check-in card's status on Progress, as plain coloured text (C1).
//
//   Requested  amber: the coach asked off schedule, an ask, not a miss
//   To do      muted until the due day, error red on or after it (founder
//              pick E2, Progress redesign 2026-12-12: a check-in that is not
//              due yet is not overdue, and red before the day reads as a miss)
//   (none)     submitted, or nothing owed yet
//
// `dueDate` and `today` are local YYYY-MM-DD strings, so they compare as text.
export function checkinStatus({ requested = false, submitted = false, notYetOwed = false, dueDate = null, today } = {}) {
  if (requested) return { label: 'Requested', color: 'var(--color-warning)' }
  if (submitted || notYetOwed) return null
  const due = !dueDate || (today && today >= dueDate)
  return { label: 'To do', color: due ? 'var(--color-error)' : 'var(--color-muted)' }
}
