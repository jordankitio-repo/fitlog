import { describe, it, expect, afterAll, vi } from 'vitest'
import { rosterStatus, LENS_HEADERS, lensToneRank } from './rosterStatus'

// Pin the wall clock (Date only; timers stay real) to a fixed local noon.
// These tests build "today", "N days ago" and "joined just now" from the
// clock in several places, some at collection time, so a run that crossed
// midnight between two reads compared two different days (flaky-tests
// 2026-12-05). Set at module scope so the describe-level reads see it too.
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 6, 15, 12) })
afterAll(() => { vi.useRealTimers() })

const comp = (label, value, hasData = true) => ({ label, value, logged: 7, hasData })
const stats = (o = {}) => ({
  daysSinceLog: 0, checkIn: { adherence_rating: 8, energy_level: 7, reviewed_at: '2026-01-01' },
  complianceItems: [], lockInfo: { locked: false }, ...o,
})

describe('lensToneRank', () => {
  it('uses one order everywhere: red, grey, yellow, green', () => {
    for (const lens of ['attention', 'compliance', 'recent', 'checkin']) {
      expect(lensToneRank(lens, 'red')).toBeLessThan(lensToneRank(lens, 'setup'))
      expect(lensToneRank(lens, 'setup')).toBeLessThan(lensToneRank(lens, 'yellow'))
      expect(lensToneRank(lens, 'yellow')).toBeLessThan(lensToneRank(lens, 'green'))
    }
  })
})

describe('rosterStatus', () => {
  it('has a header for every lens', () => {
    expect(Object.keys(LENS_HEADERS).sort()).toEqual(['attention', 'checkin', 'compliance', 'recent'])
  })

  describe('compliance lens', () => {
    it('reports days on target out of the possible total', () => {
      const r = rosterStatus('compliance', stats({ complianceItems: [comp('Calories', 6), comp('Protein', 5)] }))
      expect(r.text).toBe('11/14 days on target')
      expect(r.tone).toBe('green')
    })
    it('greys out when there are no targets, and names what fixes it', () => {
      expect(rosterStatus('compliance', stats())).toEqual({ text: 'No targets set', tone: 'setup', fix: 'targets' })
    })
    it('offers no fix for "nothing logged" — only the client can resolve that', () => {
      const r = rosterStatus('compliance', stats({ complianceItems: [comp('Calories', 0, false)] }))
      expect(r.fix).toBeUndefined()
    })
    it('greys out when targets exist but nothing was logged against them', () => {
      const r = rosterStatus('compliance', stats({ complianceItems: [comp('Calories', 0, false)] }))
      expect(r).toEqual({ text: 'Nothing logged', tone: 'setup' })
    })
    it('grades down as the ratio falls', () => {
      expect(rosterStatus('compliance', stats({ complianceItems: [comp('Calories', 4)] })).tone).toBe('yellow')
      expect(rosterStatus('compliance', stats({ complianceItems: [comp('Calories', 1)] })).tone).toBe('red')
    })
  })

  describe('recent lens', () => {
    it('names the day and grades by staleness', () => {
      expect(rosterStatus('recent', stats({ daysSinceLog: 0 }))).toEqual({ text: 'Logged today', tone: 'green' })
      expect(rosterStatus('recent', stats({ daysSinceLog: 1 }))).toEqual({ text: 'Logged yesterday', tone: 'green' })
      expect(rosterStatus('recent', stats({ lockInfo: { locked: true } }))).toEqual({ text: 'Locked', tone: 'red' })
      expect(rosterStatus('recent', stats({ daysSinceLog: 2 }))).toEqual({ text: '2 days no log', tone: 'yellow' })
      expect(rosterStatus('recent', stats({ daysSinceLog: 6 }))).toEqual({ text: '6 days no log', tone: 'red' })
      expect(rosterStatus('recent', stats({ daysSinceLog: null }))).toEqual({ text: 'Never logged', tone: 'red' })
    })
  })

  describe('checkin lens', () => {
    it('separates not-submitted, awaiting review, and reviewed', () => {
      expect(rosterStatus('checkin', stats({ checkIn: null }))).toEqual({ text: 'No check-in', tone: 'red' })
      expect(rosterStatus('checkin', stats({ checkIn: { adherence_rating: 8 } }))).toEqual({ text: 'Awaiting your review', tone: 'yellow' })
      expect(rosterStatus('checkin', stats({ checkIn: { reviewed_at: '2026-09-01' } }))).toEqual({ text: 'Reviewed', tone: 'green' })
    })
  })

  describe('attention lens', () => {
    it('shows the most pressing reason, with the rest in the title', () => {
      const r = rosterStatus('attention', stats({ daysSinceLog: 5, checkIn: null, complianceItems: [comp('Calories', 6)] }))
      expect(r.text).toBe('5 days no log')
      expect(r.tone).toBe('red')
      expect(r.title).toContain('No check-in')
    })
    it('falls back to the log label when nothing is wrong', () => {
      const r = rosterStatus('attention', stats({ complianceItems: [comp('Calories', 6)] }))
      expect(r.text).toBe('Logged today')
      expect(r.tone).toBe('green')
    })
  })

  it('handles a client with no stats yet', () => {
    expect(rosterStatus('attention', null)).toEqual({ text: '—', tone: 'setup' })
  })
})

describe('a paused client', () => {
  it('reads "Paused until <day>" on every lens, ungraded', () => {
    for (const lens of ['attention', 'compliance', 'recent', 'checkin']) {
      const r = rosterStatus(lens, stats({ daysSinceLog: 9, pausedUntil: '2026-11-03' }))
      expect(r).toEqual({ text: 'Paused until Nov 3', tone: 'paused' })
    }
  })
  it('sorts after every graded client', () => {
    expect(lensToneRank('attention', 'paused')).toBeGreaterThan(lensToneRank('attention', 'green'))
  })
})

describe('rosterStatus: first week', () => {
  const joinedAt = new Date().toISOString()
  const grace = (o = {}) => stats({ daysSinceLog: null, checkIn: null, inGrace: true, joinedAt, preFirstCheckin: true, firstCheckinDue: '2099-01-01', ...o })

  it('Attention: grace + no targets leads "Joined today" with a fix line to targets', () => {
    const r = rosterStatus('attention', grace())
    expect(r).toMatchObject({ text: 'Joined today', tone: 'setup', fix: 'targets', fixText: 'No targets set', fixLine: true })
  })
  it('Attention: post-grace never logged + no targets leads red with a fix line', () => {
    const r = rosterStatus('attention', stats({ daysSinceLog: null, complianceItems: [] }))
    expect(r).toMatchObject({ text: 'Never logged', tone: 'red', fix: 'targets', fixLine: true })
  })
  it('Attention: no fix line when the lead is itself "No targets set"', () => {
    const r = rosterStatus('attention', stats({ complianceItems: [] }))
    expect(r.text).toBe('No targets set')
    expect(r.fixLine).toBe(false)
  })
  it('Attention: grace with targets is one grey line', () => {
    const r = rosterStatus('attention', grace({ complianceItems: [comp('Calories', 0, false)] }))
    expect(r).toMatchObject({ text: 'Joined today', tone: 'setup', fixLine: false })
  })
  it('Last logged lens shows "Joined …" grey', () => {
    expect(rosterStatus('recent', grace())).toMatchObject({ text: 'Joined today', tone: 'setup' })
  })
  it('Check-in lens shows "First check-in due …" grey', () => {
    const r = rosterStatus('checkin', grace())
    expect(r.tone).toBe('setup')
    expect(r.text.startsWith('First check-in due')).toBe(true)
  })
  it('Compliance lens keeps its own lead, no fix line', () => {
    const r = rosterStatus('compliance', grace())
    expect(r.text).toBe('No targets set')
    expect(r.fixLine).toBeUndefined()
  })
})
