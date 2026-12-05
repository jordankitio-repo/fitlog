import { describe, it, expect } from 'vitest'
import {
  inFirstDays,
  GRACE_MS, inGrace, firstCheckinDue, checkinSchedule, formatJoinDay, formatDueDay,
  firstDayTargetsKey, showDayCompleteHint,
} from './firstWeek'
import { checkinPeriod, toLocalDateString, addDays } from './dateHelpers'
import { firstWeekCopy } from './firstWeekCopy'

// Local times. Dec 6 2026 is a Sunday; with the default Saturday due day the
// weekly period is Sun Dec 6 - Sat Dec 12, due window Thu 10 - Sat 12.
const at = (d, h = 10, m = 0) => new Date(2026, 11, d, h, m)
const iso = (d, h = 10, m = 0) => at(d, h, m).toISOString()
const HOUR = 60 * 60 * 1000

describe('inGrace', () => {
  const joined = iso(6, 10)
  it('is true for a client joined 1h ago with no log', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: null, now: at(6, 11) })).toBe(true)
  })
  it('ends at 48h with no log', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: null, now: new Date(at(6, 10).getTime() + GRACE_MS) })).toBe(false)
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: null, now: new Date(at(6, 10).getTime() + 49 * HOUR) })).toBe(false)
  })
  it('is still true one minute before 48h', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: null, now: new Date(at(6, 10).getTime() + GRACE_MS - 60000) })).toBe(true)
  })
  it('ends at the first own log', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: '2026-12-06', now: at(6, 12) })).toBe(false)
  })
  it('imported-only history (the RPC returns null) does not end grace', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: null, now: at(7, 9) })).toBe(true)
  })
  it('an own log from well before joining (coach switch) does not end grace', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: '2026-12-01', now: at(6, 12) })).toBe(true)
  })
  it('an own log the day before joining ends grace (timezone slack)', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: '2026-12-05', now: at(6, 12) })).toBe(false)
  })
  it('a join stamped slightly in the future is still grace', () => {
    expect(inGrace({ joinedAt: joined, lastOwnLogDate: null, now: at(6, 9, 59) })).toBe(true)
  })
  it('a missing or bad join timestamp falls back to today\'s grading', () => {
    expect(inGrace({ joinedAt: null, lastOwnLogDate: null, now: at(6) })).toBe(false)
    expect(inGrace({ joinedAt: 'nope', lastOwnLogDate: null, now: at(6) })).toBe(false)
  })
  it('uses the full timestamp, not the date: 47h after a late-night join is still grace', () => {
    const late = iso(6, 23, 30)
    expect(inGrace({ joinedAt: late, lastOwnLogDate: null, now: at(8, 22, 30) })).toBe(true)
  })
})

describe('firstCheckinDue', () => {
  it('weekly: a join early in the period is due that period', () => {
    expect(firstCheckinDue({ joinedAt: iso(6), intervalWeeks: 1, weekday: 6 })).toBe('2026-12-12')
    expect(firstCheckinDue({ joinedAt: iso(9), intervalWeeks: 1, weekday: 6 })).toBe('2026-12-12')
  })
  it('weekly: a join inside the due window moves to the next period', () => {
    expect(firstCheckinDue({ joinedAt: iso(10), intervalWeeks: 1, weekday: 6 })).toBe('2026-12-19')
    expect(firstCheckinDue({ joinedAt: iso(12), intervalWeeks: 1, weekday: 6 })).toBe('2026-12-19')
  })
  it('defaults to weekly and Saturday', () => {
    expect(firstCheckinDue({ joinedAt: iso(7) })).toBe('2026-12-12')
  })
  it('biweekly: join at the bucket start is due at the bucket end', () => {
    const p = checkinPeriod(2, at(6), 6)
    const join = new Date(p.start); join.setHours(10)
    expect(firstCheckinDue({ joinedAt: join.toISOString(), intervalWeeks: 2, weekday: 6 })).toBe(toLocalDateString(p.end))
  })
  it('biweekly: join inside the due window is due one full period later', () => {
    const p = checkinPeriod(2, at(6), 6)
    const join = addDays(p.end, -1); join.setHours(10)
    expect(firstCheckinDue({ joinedAt: join.toISOString(), intervalWeeks: 2, weekday: 6 })).toBe(toLocalDateString(addDays(p.end, 14)))
  })
  it('a non-default due weekday (Tuesday): both cases', () => {
    // Tuesday due: periods run Wed-Tue; Wed Dec 9 - Tue Dec 15, window Sun-Tue.
    expect(firstCheckinDue({ joinedAt: iso(9), intervalWeeks: 1, weekday: 2 })).toBe('2026-12-15')
    expect(firstCheckinDue({ joinedAt: iso(13), intervalWeeks: 1, weekday: 2 })).toBe('2026-12-22')
  })
  it('is null without a join timestamp', () => {
    expect(firstCheckinDue({ joinedAt: undefined })).toBeNull()
  })
})

describe('checkinSchedule', () => {
  const base = { joinedAt: iso(6), intervalWeeks: 1, weekday: 6 }
  it('is pre-first through the first due day, not the day after', () => {
    expect(checkinSchedule({ ...base, now: at(7) }).preFirst).toBe(true)
    expect(checkinSchedule({ ...base, now: at(12, 20) }).preFirst).toBe(true)
    expect(checkinSchedule({ ...base, now: at(13, 8) }).preFirst).toBe(false)
  })
  it('is not pre-first once any check-in exists', () => {
    const latest = { week_of: '2026-12-06', created_at: iso(8) }
    expect(checkinSchedule({ ...base, latest, now: at(9) }).preFirst).toBe(false)
  })
  it('owes nothing in the join period\'s window when the join was inside it', () => {
    const s = checkinSchedule({ joinedAt: iso(10), intervalWeeks: 1, weekday: 6, now: at(11) })
    expect(s.preFirst).toBe(true)
    expect(s.dueWindow).toBe(false)
    expect(s.due).toBe(false)
    expect(s.firstDue).toBe('2026-12-19')
  })
  it('is due in the first due window', () => {
    const s = checkinSchedule({ ...base, now: at(10) })
    expect(s.due).toBe(true)
    expect(s.dueDate).toBe('2026-12-12')
    expect(s.preFirst).toBe(true) // both: coach waits until the day passes
  })
  it('is not due early in the period', () => {
    expect(checkinSchedule({ ...base, now: at(8) }).due).toBe(false)
  })
  it('is not due once this period\'s check-in is in, or while paused', () => {
    const latest = { week_of: '2026-12-06', created_at: iso(10) }
    expect(checkinSchedule({ ...base, latest, now: at(11) }).due).toBe(false)
    expect(checkinSchedule({ ...base, paused: true, now: at(11) }).due).toBe(false)
  })
  it('behaves as before when the join is unknown', () => {
    const s = checkinSchedule({ intervalWeeks: 1, weekday: 6, now: at(10) })
    expect(s.firstDue).toBeNull()
    expect(s.preFirst).toBe(false)
    expect(s.due).toBe(true)
  })
})

describe('formatJoinDay', () => {
  const now = at(13, 15) // Sunday Dec 13
  it('today, yesterday, weekday, then month and day', () => {
    expect(formatJoinDay(iso(13, 1), now)).toBe('today')
    expect(formatJoinDay(iso(12, 23), now)).toBe('yesterday')
    expect(formatJoinDay(iso(11), now)).toBe('Fri')
    expect(formatJoinDay(iso(7), now)).toBe('Mon')
    expect(formatJoinDay(iso(6), now)).toBe('Dec 6')
  })
  it('reads a skewed future join as today', () => {
    expect(formatJoinDay(iso(13, 16), now)).toBe('today')
  })
})

describe('formatDueDay', () => {
  const now = at(13, 15) // Sunday Dec 13
  it('today, tomorrow, weekday at 2 and 6 days, month and day at 7', () => {
    expect(formatDueDay('2026-12-13', now)).toBe('today')
    expect(formatDueDay('2026-12-14', now)).toBe('tomorrow')
    expect(formatDueDay('2026-12-15', now)).toBe('Tue')
    expect(formatDueDay('2026-12-19', now)).toBe('Sat')
    expect(formatDueDay('2026-12-20', now)).toBe('Dec 20')
  })
  it('{ tomorrow: false } renders the weekday', () => {
    expect(formatDueDay('2026-12-14', now, { tomorrow: false })).toBe('Mon')
  })
})

describe('firstDayTargetsKey', () => {
  const uid = 'client-1'
  const coach = 'coach-1'
  const set = { calories: 2000, protein: 150, updated_by: coach }
  it('withholds while loading', () => {
    expect(firstDayTargetsKey({ targets: undefined, uid })).toBeNull()
  })
  it('fails closed on a read error', () => {
    expect(firstDayTargetsKey({ targets: set, latestSetBy: coach, uid, failed: true })).toBe('noTargets')
  })
  it('no row, or a row with no targets, is noTargets', () => {
    expect(firstDayTargetsKey({ targets: null, uid })).toBe('noTargets')
    expect(firstDayTargetsKey({ targets: { calories: 0, protein: null, updated_by: coach }, uid })).toBe('noTargets')
  })
  it('coach-written latest version is coachSet', () => {
    expect(firstDayTargetsKey({ targets: set, latestSetBy: coach, uid })).toBe('coachSet')
  })
  it('client-written latest version is ownTargets', () => {
    expect(firstDayTargetsKey({ targets: { ...set, updated_by: uid }, latestSetBy: uid, uid })).toBe('ownTargets')
  })
  it('coach set them, then onboarding\'s goal weight stamped updated_by = client: still coachSet', () => {
    expect(firstDayTargetsKey({ targets: { ...set, updated_by: uid }, latestSetBy: coach, uid })).toBe('coachSet')
  })
  it('falls back to updated_by only when no version row exists', () => {
    expect(firstDayTargetsKey({ targets: set, latestSetBy: null, uid })).toBe('coachSet')
    expect(firstDayTargetsKey({ targets: { ...set, updated_by: uid }, latestSetBy: null, uid })).toBe('ownTargets')
  })
  it('no writer at all makes no claim', () => {
    expect(firstDayTargetsKey({ targets: { calories: 2000 }, latestSetBy: null, uid })).toBe('noTargets')
  })
})

describe('showDayCompleteHint', () => {
  const ok = { role: 'client', activeCoachId: 'c', everCompleted: false, hasEntries: true }
  it('shows for a coached client who has never completed a day', () => {
    expect(showDayCompleteHint(ok)).toBe(true)
  })
  it('hides once any day is complete, or while unknown', () => {
    expect(showDayCompleteHint({ ...ok, everCompleted: true })).toBe(false)
    expect(showDayCompleteHint({ ...ok, everCompleted: null })).toBe(false)
  })
  it('never for a coach, a client with no coach, or an empty day', () => {
    expect(showDayCompleteHint({ ...ok, role: 'coach' })).toBe(false)
    expect(showDayCompleteHint({ ...ok, activeCoachId: null })).toBe(false)
    expect(showDayCompleteHint({ ...ok, hasEntries: false })).toBe(false)
  })
})

// Post-review fix: the client's Progress check-in line, for a client who
// joined on Friday Dec 4 inside the Sat Dec 5 due window.
describe('client Progress first check-in line', () => {
  it('names the next period\'s due day, not tomorrow', () => {
    const now = at(4, 15)
    const s = checkinSchedule({ joinedAt: iso(4, 9), intervalWeeks: 1, weekday: 6, now })
    expect(s.preFirst && !s.due).toBe(true)
    expect(s.firstDue).toBe('2026-12-12')
    expect(firstWeekCopy.client.progress.checkinFirstDue(formatDueDay(s.firstDue, now)))
      .toBe('First check-in due Dec 12.')
  })
})

// Client setup guide: the roster's History line, first 14 days only.
describe('inFirstDays', () => {
  const join = '2026-12-01T10:00:00Z'
  const at = (ms) => new Date(Date.parse(join) + ms)
  const DAY = 86400000
  it('day 0 and day 13.9 are inside', () => {
    expect(inFirstDays(join, 14, at(0))).toBe(true)
    expect(inFirstDays(join, 14, at(13.9 * DAY))).toBe(true)
  })
  it('day 14 is outside', () => {
    expect(inFirstDays(join, 14, at(14 * DAY))).toBe(false)
  })
  it('an unknown join is outside', () => {
    expect(inFirstDays(null, 14)).toBe(false)
    expect(inFirstDays('not a date', 14)).toBe(false)
  })
})
