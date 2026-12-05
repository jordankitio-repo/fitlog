import { describe, it, expect, afterAll, vi } from 'vitest'
import { attentionLevel, compareByAttention, summarizeRoster, gradeCompliance, gradeLogging, gradeCheckin } from './attentionLevel'

// Pin the wall clock (Date only; timers stay real) to a fixed local noon.
// These tests build "today", "N days ago" and "joined just now" from the
// clock in several places, some at collection time, so a run that crossed
// midnight between two reads compared two different days (flaky-tests
// 2026-12-05). Set at module scope so the describe-level reads see it too.
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 6, 15, 12) })
afterAll(() => { vi.useRealTimers() })

// Minimal stats factory — only the fields attentionLevel reads.
function stats(over = {}) {
  return {
    daysSinceLog: 0,
    checkIn: { adherence_rating: 8, reviewed_at: '2026-01-01' }, // reviewed = green
    complianceItems: [],
    lockInfo: { locked: false },
    ...over,
  }
}

const comp = (label, value, hasData = true) => ({ label, value, hasData })

describe('attentionLevel', () => {
  it('treats missing stats as green with no reasons', () => {
    expect(attentionLevel(null)).toEqual({ level: 'green', tone: 'green', reasons: [] })
  })

  it('is green when logging is current, checked in, and compliance is healthy', () => {
    const r = attentionLevel(stats({ complianceItems: [comp('Calories', 6)] }))
    expect(r.level).toBe('green')
    expect(r.reasons).toEqual([])
  })

  it('flags never-logged as red', () => {
    const r = attentionLevel(stats({ daysSinceLog: null, checkIn: null }))
    expect(r.level).toBe('red')
    expect(r.reasons[0]).toBe('Never logged')
  })

  it('flags a stale log (>=4 days) as red with a day count', () => {
    const r = attentionLevel(stats({ daysSinceLog: 5 }))
    expect(r.level).toBe('red')
    expect(r.reasons[0]).toBe('5 days no log')
  })

  it('flags a locked client as red', () => {
    const r = attentionLevel(stats({ lockInfo: { locked: true } }))
    expect(r.level).toBe('red')
    expect(r.reasons).toContain('Locked')
  })

  it('treats 2-3 days since log as yellow, not red', () => {
    const r = attentionLevel(stats({ daysSinceLog: 3 }))
    expect(r.level).toBe('yellow')
    expect(r.reasons).toContain('3 days no log')
  })

  it('flags a missing check-in as red, and an unreviewed one as yellow', () => {
    // red    not submitted — the client owes it
    // yellow submitted, unreviewed — the coach owes it
    // green  reviewed — the loop is closed
    const missing = attentionLevel(stats({ checkIn: null }))
    expect(missing.level).toBe('red')
    expect(missing.reasons).toContain('No check-in')

    const unreviewed = attentionLevel(stats({ checkIn: { adherence_rating: 8 } }))
    expect(unreviewed.level).toBe('yellow')
    expect(unreviewed.reasons).toContain('Awaiting your review')
  })

  // Compliance is reported in AGGREGATE now, matching the Compliance lens.
  // Per-metric reasons made the column show a different metric per client.
  it('reports compliance in aggregate, excluding metrics with no data', () => {
    const r = attentionLevel(stats({
      complianceItems: [comp('Calories', 2), comp('Protein', 0, false), comp('Steps', 5)],
    }))
    // Protein has no data, so it is out of the numerator AND the denominator.
    expect(r.reasons).toContain('7/14 days on target')
    expect(r.reasons).not.toContain('Calories 2/7 days')
    expect(r.level).toBe('yellow')
  })

  it('lets compliance reach RED on its own, without any logging problem', () => {
    // Logs every single day and hits almost nothing. This graded yellow before,
    // while a client four days quiet graded red — backwards.
    const r = attentionLevel(stats({
      daysSinceLog: 0,
      complianceItems: [comp('Calories', 1), comp('Protein', 1)],
    }))
    expect(r.level).toBe('red')
    expect(r.reasons[0]).toBe('2/14 days on target')
  })

  it('stays green when aggregate compliance is strong', () => {
    const r = attentionLevel(stats({ complianceItems: [comp('Calories', 6), comp('Protein', 5)] }))
    expect(r.level).toBe('green')
  })

  it('appends yellow reasons after red ones when both are present', () => {
    const r = attentionLevel(stats({ daysSinceLog: 6, checkIn: null }))
    expect(r.level).toBe('red')
    expect(r.reasons[0]).toBe('6 days no log')
    expect(r.reasons).toContain('No check-in')
  })
})

describe('compareByAttention', () => {
  it('orders red before yellow before green', () => {
    const red = stats({ daysSinceLog: 5 })
    const yellow = stats({ checkIn: null })
    const green = stats({ complianceItems: [comp('Calories', 6)] })
    const sorted = [green, red, yellow].sort(compareByAttention)
    expect(sorted).toEqual([red, yellow, green])
  })

  it('within a level, ranks the client with more problems higher', () => {
    // Both need targets, or the "one issue" client picks up "No targets set"
    // as a second reason and the two tie.
    const oneIssue = stats({ checkIn: null, complianceItems: [comp('Calories', 6)] })
    const twoIssues = stats({ checkIn: null, complianceItems: [comp('Calories', 1)] })
    const sorted = [oneIssue, twoIssues].sort(compareByAttention)
    expect(sorted).toEqual([twoIssues, oneIssue])
  })

  it('sorts null stats to the back as green', () => {
    const red = stats({ daysSinceLog: 9 })
    const sorted = [null, red].sort(compareByAttention)
    expect(sorted).toEqual([red, null])
  })
})

  it('grabs a grey compliance gap ahead of a yellow, but never ahead of a red', () => {
    // A dimension nobody can measure is worse than one measuring badly.
    const greyVsYellow = attentionLevel(stats({ checkIn: { adherence_rating: 8 } })) // unreviewed = yellow, no targets = grey
    expect(greyVsYellow.reasons[0]).toBe('No targets set')
    expect(greyVsYellow.tone).toBe('setup')

    const redWins = attentionLevel(stats({ daysSinceLog: 9 })) // red logging + grey compliance
    expect(redWins.reasons[0]).toBe('9 days no log')
    expect(redWins.tone).toBe('red')
  })

  it('surfaces missing targets, ranked below a red', () => {
    // Reasons are ordered worst tone first: red, then yellow, then grey setup.
    // A grey gap is the coach's onboarding to-do and must not outrank a client
    // who is actually slipping.
    const withRed = attentionLevel(stats({ checkIn: null }))
    expect(withRed.reasons[0]).toBe('No check-in')      // red beats grey
    expect(withRed.reasons).toContain('No targets set') // grey, listed after

    const onlySetup = attentionLevel(stats())
    expect(onlySetup.reasons[0]).toBe('No targets set')
    expect(onlySetup.level).toBe('yellow')
  })

  it('paints a setup gap grey while still ranking it as yellow', () => {
    // Severity and grade-ability are different questions: the coach still has
    // to act, so it must not sink to the bottom — but there is no grade to give.
    const a = attentionLevel(stats())  // healthy except: no targets
    expect(a.level).toBe('yellow')
    expect(a.tone).toBe('setup')
  })

  it('keeps tone === level when the top reason is a real client signal', () => {
    const y = attentionLevel(stats({ daysSinceLog: 2, complianceItems: [comp('Calories', 6)] }))
    expect(y.level).toBe('yellow')
    expect(y.tone).toBe('yellow')
    const r = attentionLevel(stats({ daysSinceLog: 9, complianceItems: [comp('Calories', 6)] }))
    expect(r.tone).toBe('red')
  })

  it('does not flag targets when the client has them', () => {
    const a = attentionLevel(stats({ complianceItems: [comp('Calories', 6)] }))
    expect(a.reasons).not.toContain('No targets set')
    expect(a.level).toBe('green')
  })

describe('summarizeRoster', () => {
  it('counts levels and the data-quality facts the per-client triage cannot', () => {
    const s = summarizeRoster({
      a: stats({ daysSinceLog: 5 }),                          // red: stale log
      b: stats({ checkIn: null }),                            // red: no check-in
      c: stats({ complianceItems: [comp('Calories', 6)] }),  // green: has targets, all healthy
    })
    expect(s.total).toBe(3)
    expect(s.atRisk).toBe(2)
    expect(s.review).toBe(0)
    expect(s.onTrack).toBe(1)
    expect(s.noTargets).toBe(2)
    expect(s.notLogging).toBe(1)
  })

  // This used to assert the blind spot rather than fix it: a client with no
  // targets was counted in `noTargets` AND graded green, so the roster called
  // them "on track" against nothing. Missing targets is a triage reason now.
  it('grades a client with no targets as review, not on-track', () => {
    const s = summarizeRoster({ a: stats() }) // healthy but complianceItems []
    expect(s.onTrack).toBe(0)
    expect(s.review).toBe(1)
    expect(s.noTargets).toBe(1)
  })

  it('counts unreviewed check-ins as "to review" (coverage)', () => {
    const s = summarizeRoster({
      a: stats({ checkIn: { adherence_rating: 8 } }),                          // submitted, not reviewed
      b: stats({ checkIn: { adherence_rating: 7, reviewed_at: '2026-06-15' } }), // reviewed
      c: stats({ checkIn: null }),                                             // none submitted
    })
    expect(s.checkInsToReview).toBe(1)
  })

  it('handles an empty roster', () => {
    expect(summarizeRoster({})).toMatchObject({
      total: 0, atRisk: 0, review: 0, onTrack: 0, noTargets: 0, notLogging: 0,
    })
  })
})

describe('paused clients', () => {
  it('are not graded, and are counted apart from at risk / attention / on track', () => {
    const paused = stats({ daysSinceLog: 12, pausedUntil: '2099-01-01' })
    expect(attentionLevel(paused).level).toBe('paused')
    const r = summarizeRoster({ a: paused, b: stats(), c: stats({ daysSinceLog: 9 }) })
    expect(r.paused).toBe(1)
    expect(r.atRisk + r.review + r.onTrack).toBe(2)
  })
})

describe('attention reasons do not repeat themselves', () => {
  it('drops "Nothing logged" when the logging grade already says it', () => {
    const t = attentionLevel({ daysSinceLog: null, complianceItems: [{ label: 'Calories', value: 0, logged: 0, hasData: false }], checkIn: null })
    expect(t.reasons).toEqual(['Never logged', 'No check-in'])
  })
})

describe('gradeCompliance with day-type targets', () => {
  it('a target that applies on some days is out of those days, not 7', () => {
    const r = gradeCompliance({ complianceItems: [
      { label: 'Calories', value: 7, logged: 7, days: 7, hasData: true },
      { label: 'Cardio', value: 3, logged: 3, days: 3, hasData: true },
    ] })
    expect(r).toMatchObject({ sum: 10, max: 10, tone: 'green' })
  })
  it('items without `days` still count 7', () => {
    expect(gradeCompliance({ complianceItems: [{ label: 'Calories', value: 6, logged: 6, hasData: true }] }).max).toBe(7)
  })
})

// ── First-week states (docs/features/first-week-states) ──────────────────────
describe('first week: grace', () => {
  const joinedAt = new Date().toISOString()
  const grace = (over = {}) => stats({ daysSinceLog: null, checkIn: null, inGrace: true, joinedAt, preFirstCheckin: true, firstCheckinDue: '2099-01-01', ...over })

  it('grades a grace client grey "Joined …" on logging (AC 1)', () => {
    const g = gradeLogging(grace())
    expect(g.tone).toBe('setup')
    expect(g.text.startsWith('Joined')).toBe(true)
    expect(g.text).toBe('Joined today')
  })

  it('formats the join day against `now`', () => {
    const now = new Date(2026, 11, 9, 12)
    expect(gradeLogging(grace({ joinedAt: new Date(2026, 11, 8, 20).toISOString() }), now).text).toBe('Joined yesterday')
  })

  it('is red "Never logged" once grace is over (AC 2)', () => {
    expect(gradeLogging(stats({ daysSinceLog: null, inGrace: false, joinedAt }))).toEqual({ text: 'Never logged', tone: 'red' })
  })

  it('a client with an own log is graded on logging as today (AC 3)', () => {
    expect(gradeLogging(stats({ daysSinceLog: 0, inGrace: false, joinedAt })).text).toBe('Logged today')
  })

  it('lock still outranks grace', () => {
    expect(gradeLogging(grace({ lockInfo: { locked: true } })).text).toBe('Locked')
  })

  it('a grace client is never At risk, counts under Needs attention (AC 5)', () => {
    const r = summarizeRoster({ a: grace({ complianceItems: [comp('Calories', 0, false)] }) })
    expect(r.atRisk).toBe(0)
    expect(r.review).toBe(1)
    expect(r.notLogging).toBe(0)
  })

  it('without grace the same client is At risk (today\'s behaviour)', () => {
    const r = summarizeRoster({ a: stats({ daysSinceLog: null, checkIn: null }) })
    expect(r.atRisk).toBe(1)
  })

  it('grace with targets: lead "Joined today", no fix', () => {
    const t = attentionLevel(grace({ complianceItems: [comp('Calories', 0, false)] }))
    expect(t.level).toBe('yellow')
    expect(t.tone).toBe('setup')
    expect(t.reasons).toEqual(['Joined today'])
    expect(t.fix).toBeUndefined()
  })
})

describe('first week: fixes stay visible', () => {
  it('post-grace never logged + no targets: lead "Never logged", fix targets (AC 10)', () => {
    const t = attentionLevel(stats({ daysSinceLog: null, complianceItems: [] }))
    expect(t.tone).toBe('red')
    expect(t.reasons[0]).toBe('Never logged')
    expect(t.fix).toBe('targets')
    expect(t.fixText).toBe('No targets set')
  })

  it('grace + no targets: lead "Joined …", fix targets (AC 11)', () => {
    const t = attentionLevel(stats({ daysSinceLog: null, checkIn: null, inGrace: true, joinedAt: new Date().toISOString(), preFirstCheckin: true, firstCheckinDue: '2099-01-01', complianceItems: [] }))
    expect(t.reasons[0]).toBe('Joined today')
    expect(t.reasons).toEqual(['Joined today', 'No targets set'])
    expect(t.fix).toBe('targets')
    expect(t.fixText).toBe('No targets set')
  })

  it('when the lead is itself the fix, fixText equals the lead', () => {
    const t = attentionLevel(stats({ complianceItems: [] }))
    expect(t.reasons[0]).toBe('No targets set')
    expect(t.fixText).toBe('No targets set')
  })
})

describe('first week: no early check-in grade', () => {
  const pre = (over = {}) => stats({ checkIn: null, preFirstCheckin: true, firstCheckinDue: '2026-12-12', complianceItems: [comp('Calories', 6)], ...over })

  it('the Check-in grade is grey "First check-in due …" while pre-first', () => {
    const g = gradeCheckin(pre(), new Date(2026, 11, 7, 12))
    expect(g).toMatchObject({ text: 'First check-in due Sat', tone: 'setup', preFirst: true })
  })

  it('renders "tomorrow" as the weekday to fit the 26-char limit', () => {
    expect(gradeCheckin(pre(), new Date(2026, 11, 11, 12)).text).toBe('First check-in due Sat')
    expect(gradeCheckin(pre(), new Date(2026, 11, 12, 12)).text).toBe('First check-in due today')
  })

  it('is not a reason and not a colour in Attention (AC 17)', () => {
    const t = attentionLevel(pre())
    expect(t.level).toBe('green')
    expect(t.reasons).toEqual([])
  })

  it('red "No check-in" returns once the first due day has passed (AC 17)', () => {
    const after = pre({ preFirstCheckin: false })
    expect(gradeCheckin(after)).toEqual({ text: 'No check-in', tone: 'red' })
    expect(attentionLevel(after).reasons).toContain('No check-in')
    expect(attentionLevel(after).level).toBe('red')
  })
})
