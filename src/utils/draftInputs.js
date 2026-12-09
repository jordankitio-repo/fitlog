import { shortDate, toLocalDateString } from './dateHelpers'

// What an AI draft was built from, as figures (reel polish, coach side only).
// One muted line above the weekly-report draft and the call-prep brief, so a
// coach can see at a glance how much of the week the draft rests on. Counted
// from the exact `weekData` the page sends to the model (imports included),
// plus the Complete Day marks for the same dates, read client-side. Figures
// only: no adjective, no grade, no takeaway (that is the coach's job).
//
// A day "with food" is any day with calories or protein (call-prep's weekData
// has no meal list), so a lone 90 kcal coffee counts; "marked complete" is the
// client's own Complete Day mark, the honest count of usable days.
export function draftInputs({ weekData = [], checkIn = null, completeDates = [] } = {}) {
  const dates = new Set(weekData.map((d) => d.date))
  const daysWithFood = weekData.filter((d) =>
    Number(d.totalCalories) > 0 || Number(d.totalProtein) > 0 || (Array.isArray(d.meals) && d.meals.length > 0)).length
  const markedComplete = new Set(completeDates.filter((d) => dates.has(d))).size
  const weighIns = weekData.filter((d) => d.weight != null).length
  const checkInDate = checkIn?.created_at ? toLocalDateString(new Date(checkIn.created_at)) : null
  return { daysWithFood, days: weekData.length, markedComplete, weighIns, checkInDate }
}

// The line's four segments, in order (copy.md RP-BUILT-FROM, ux.md §6). The
// check-in segment is absent when there is no check-in. Kept as segments so
// the line breaks between them, never inside one.
export function draftInputsSegments({ daysWithFood: f, days: d, markedComplete: k, weighIns: n, checkInDate }) {
  return [
    { key: 'days', text: `Built from ${f} of ${d} ${d === 1 ? 'day' : 'days'} with food` },
    { key: 'complete', text: `${k} marked complete` },
    ...(checkInDate ? [{ key: 'checkin', text: `check-in ${shortDate(checkInDate)}` }] : []),
    { key: 'weigh', text: n === 0 ? 'no weigh-ins' : n === 1 ? '1 weigh-in' : `${n} weigh-ins` },
  ]
}

export const draftInputsLine = (x) => draftInputsSegments(x).map((s) => s.text).join(' · ')
