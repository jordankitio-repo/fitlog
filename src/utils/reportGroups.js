// Month groups for the reports list (Coach tab redesign, templates C1-C3).
//
// The phone list draws one card per month with the month's label above it, so
// the flat row model from byMonth (label, report, report, label, ...) is folded
// into [{ key, label, reports }]. Built on byMonth, not beside it, so the label
// text and the year rule stay in one place.
import { byMonth } from './reportFeed'

export function monthGroups(reports, now = new Date()) {
  const groups = []
  for (const row of byMonth(reports || [], now)) {
    if (row.kind === 'label') groups.push({ key: row.key, label: row.label, reports: [] })
    else groups[groups.length - 1].reports.push(row.report)
  }
  return groups
}
