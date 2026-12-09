import { setsAnyDay } from './targetHistory'

// Which activity tiles a client's Today shows (docs/features/reel-polish).
//
// A coached client sees Cardio, Steps and Weight only once they mean
// something: the coach set that target (the target IS the "turn on", there is
// no separate setting), the client has logged that kind of entry in the last
// 14 days (any source: typed, Apple Health, import), or the viewed day has one.
// Before that, a tile reading "No target" or "Not logged" every day is reading
// with nothing to do, on the screen a new client opens most. Solo users and
// clients with no active coach see everything, as before.
//
// `recent` is { cardio, steps, weight } from the 14-day reads: true / false,
// or null when the read did not happen or failed. null shows the tile (fail
// open: never hide something a client may need because a request failed).
// `onDay` is { cardio, steps, weight }: the viewed day already has one.
// Cardio counts only sessions that count as cardio (counts_as_cardio not
// false): a strength-only log must not turn on a Cardio tile reading 0 min.
const positive = (v) => v !== '' && v != null && Number.isFinite(Number(v)) && Number(v) > 0
const isOn = (v) => v !== false

export function activityVisibility({ coached, targets, dayTargets, recent, onDay } = {}) {
  if (!coached) return { cardio: true, steps: true, weight: true }
  const on = (key) => setsAnyDay(targets, key) || positive(dayTargets?.[key])
  return {
    cardio: on('cardio_minutes') || isOn(recent?.cardio ?? null) || Boolean(onDay?.cardio),
    steps: on('steps') || isOn(recent?.steps ?? null) || Boolean(onDay?.steps),
    weight: positive(targets?.weight_goal) || isOn(recent?.weight ?? null) || Boolean(onDay?.weight),
  }
}

// Which 14-day reads are worth making: only the ones a target does not
// already settle, so most coached clients with targets make none.
export function recentReadsNeeded(targets) {
  return {
    cardio: !setsAnyDay(targets, 'cardio_minutes'),
    steps: !setsAnyDay(targets, 'steps'),
    weight: true, // also gives the Weight tile its "Last {date}"
  }
}

// A cardio_log row that counts toward cardio minutes (Log.jsx's own filter).
export const countsAsCardio = (row) => row?.counts_as_cardio !== false
