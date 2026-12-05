// First-week states: the rules that stop the app misreporting a brand-new
// client. Pure (no React, no Supabase); every function takes `now` so tests
// pin time. One module, so the roster, the client record, both bells and the
// client's Today row cannot disagree about who is new or when a check-in is owed.
//
// docs/features/first-week-states/design.md §3.
import {
  toLocalDateString, addDays, parseLocalDateString, checkinPeriod, DEFAULT_CHECKIN_WEEKDAY,
} from './dateHelpers'
import { coversPeriod } from './checkinLookup'
import { TARGET_KEYS, setsAnyDay } from './targetHistory'

// ── Grace ────────────────────────────────────────────────────────────────────
// A client in their first 48 hours who has not logged yet is not graded on
// logging: nothing to grade. Grace ends at whichever comes first, 48h by the
// clock or the first own log (founder default).
export const GRACE_MS = 48 * 60 * 60 * 1000

// joinedAt: coach_clients.created_at, the FULL timestamp (not the date split
// the lock state uses). lastOwnLogDate: the client_last_log_dates RPC's date,
// which already excludes imported history, or null.
export function inGrace({ joinedAt, lastOwnLogDate, now = new Date() } = {}) {
  const t = Date.parse(joinedAt ?? '')
  if (!Number.isFinite(t)) return false // unknown join: today's grading
  if (now.getTime() - t >= GRACE_MS) return false
  if (!lastOwnLogDate) return true
  // "Own log since joining" = dated on or after the day BEFORE the join day.
  // The slack day covers a client west of the coach logging that evening.
  const floor = toLocalDateString(addDays(new Date(t), -1))
  return lastOwnLogDate < floor
}

// ── Check-in schedule ────────────────────────────────────────────────────────
// The due day of the period that contains the join; if the join falls inside
// that period's due window (its last 3 days), the next period's due day.
export function firstCheckinDue({ joinedAt, intervalWeeks = 1, weekday = DEFAULT_CHECKIN_WEEKDAY } = {}) {
  const t = Date.parse(joinedAt ?? '')
  if (!Number.isFinite(t)) return null
  const p = checkinPeriod(intervalWeeks || 1, new Date(t), weekday ?? DEFAULT_CHECKIN_WEEKDAY)
  return toLocalDateString(p.dueWindow ? addDays(p.end, p.intervalWeeks * 7) : p.end)
}

// One rule for the coach grade and Nudge gate, the client bell and the client
// Today row.
//   preFirst   no check-in on record and the first due day has not passed
//   dueWindow  in the period's due window, and that period is not before the first
//   due        the client owes one now (not paused, none this period, dueWindow)
//   dueDate    the current period's due day
export function checkinSchedule({ joinedAt, intervalWeeks, weekday, latest, paused = false, now = new Date() } = {}) {
  const wd = weekday ?? DEFAULT_CHECKIN_WEEKDAY
  const period = checkinPeriod(intervalWeeks || 1, now, wd)
  const today = toLocalDateString(now)
  const firstDue = firstCheckinDue({ joinedAt, intervalWeeks, weekday: wd })
  const dueDate = toLocalDateString(period.end)
  const reachedFirst = !firstDue || dueDate >= firstDue
  const current = coversPeriod(latest, period)
  const dueWindow = Boolean(period.dueWindow && reachedFirst)
  return {
    period,
    firstDue,
    preFirst: Boolean(firstDue) && !latest && today <= firstDue,
    dueWindow,
    due: !paused && !current && dueWindow,
    dueDate,
  }
}

// ── Day formats ──────────────────────────────────────────────────────────────
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthDay = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

// Whole local calendar days from `now` to the day `d` falls on.
function dayDiff(d, now) {
  const a = parseLocalDateString(toLocalDateString(now))
  const b = parseLocalDateString(toLocalDateString(d))
  return Math.round((b - a) / 86400000)
}

// today | yesterday | Tue (2-6 days ago) | Dec 20
export function formatJoinDay(joinedAt, now = new Date()) {
  const t = Date.parse(joinedAt ?? '')
  if (!Number.isFinite(t)) return ''
  const d = new Date(t)
  const diff = dayDiff(d, now)
  if (diff >= 0) return 'today' // clock skew: a join stamped seconds ahead
  if (diff === -1) return 'yesterday'
  if (diff >= -6) return WEEKDAY_SHORT[d.getDay()]
  return monthDay(d)
}

// today | tomorrow | Tue (2-6 days ahead) | Dec 20. `{ tomorrow: false }`
// renders the weekday instead of "tomorrow" (coach.checkin.firstDue only, to
// stay inside its 26-character limit).
export function formatDueDay(dateStr, now = new Date(), { tomorrow = true } = {}) {
  if (!dateStr) return ''
  const d = parseLocalDateString(dateStr)
  const diff = dayDiff(d, now)
  if (diff === 0) return 'today'
  if (diff === 1 && tomorrow) return 'tomorrow'
  if (diff >= 1 && diff <= 6) return WEEKDAY_SHORT[d.getDay()]
  return monthDay(d)
}

// ── Client: targets sentence ─────────────────────────────────────────────────
// Which variant of the Progress empty card's sentence to show. Claims fail
// closed: a read failure or an unknown writer never says the coach acted.
//   targets      the targets row, null for none, undefined while loading
//   latestSetBy  set_by of the latest target_versions row (null if none)
export function firstDayTargetsKey({ targets, latestSetBy, uid, failed } = {}) {
  if (failed) return 'noTargets'
  if (targets === undefined) return null
  if (!targets || !TARGET_KEYS.some((k) => setsAnyDay(targets, k))) return 'noTargets'
  const writer = latestSetBy ?? targets.updated_by ?? null
  if (!writer) return 'noTargets'
  return writer === uid ? 'ownTargets' : 'coachSet'
}

// ── Client: Mark day complete hint ───────────────────────────────────────────
// everCompleted: any day_complete row exists. null = unknown (loading or a
// failed read): no hint.
export function showDayCompleteHint({ role, activeCoachId, everCompleted, hasEntries } = {}) {
  return role === 'client' && Boolean(activeCoachId) && everCompleted === false && Boolean(hasEntries)
}

// ── First days ───────────────────────────────────────────────────────────────
// Is the join less than `days` days ago? The roster's History line shows only
// in a client's first 14 days (client-setup-guide spec Q2). joinedAt is the
// full coach_clients.created_at timestamp; unknown reads as "no".
export function inFirstDays(joinedAt, days, now = new Date()) {
  const t = Date.parse(joinedAt ?? '')
  if (!Number.isFinite(t)) return false
  const age = now.getTime() - t
  return age < days * 86400000 // a join a moment "ahead" (clock skew) is new
}
