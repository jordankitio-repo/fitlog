import { describe, it, expect, afterAll, vi } from 'vitest'
import { resolveLockState } from './lockState'

// Pin the wall clock (Date only; timers stay real) to a fixed local noon.
// These tests build "today", "N days ago" and "joined just now" from the
// clock in several places, some at collection time, so a run that crossed
// midnight between two reads compared two different days (flaky-tests
// 2026-12-05). Set at module scope so the describe-level reads see it too.
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 6, 15, 12) })
afterAll(() => { vi.useRealTimers() })

// Helper: returns a YYYY-MM-DD string offset by N days from today
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}


describe('resolveLockState', () => {

  describe('active - not enough lapse to lock', () => {
    it('returns active when logged today', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(0),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('active')
    })

    it('returns active when logged yesterday', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(1),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('active')
    })

    it('returns active when logged 2 days ago', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(2),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('active')
    })
  })

  describe('locked - lapse >= 3 days, within auto-unlock window', () => {
    it('locks at exactly 3 days', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(3),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(true)
      expect(result.reason).toBe('locked')
      expect(result.days).toBe(3)
    })

    it('locks at 5 days', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(5),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(true)
      expect(result.reason).toBe('locked')
    })

    it('locks at 9 days (one day before auto-unlock)', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(9),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(true)
      expect(result.reason).toBe('locked')
    })
  })

  describe('auto-unlocked - lapse >= 10 days', () => {
    it('auto-unlocks at exactly 10 days', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(10),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('auto-unlocked')
    })

    it('auto-unlocks at 30 days (long ghost)', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(30),
        connectionCreatedAt: daysAgo(60),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('auto-unlocked')
    })
  })

  describe('coach-unlocked - within 48hr grace window', () => {
    it('suppresses lock when coach cleared after last log', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(5),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: new Date().toISOString(), // cleared just now
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('coach-unlocked')
    })

    it('grace expires after 48hrs - re-locks', () => {
      const expiredClear = new Date()
      expiredClear.setHours(expiredClear.getHours() - 49)
      const result = resolveLockState({
        lastNutritionDate: daysAgo(5),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: expiredClear.toISOString(),
      })
      expect(result.locked).toBe(true)
      expect(result.reason).toBe('locked')
    })

    it('does not suppress if cleared before last log (stale clear)', () => {
      const staleClear = new Date()
      staleClear.setDate(staleClear.getDate() - 10) // cleared 10 days ago
      const result = resolveLockState({
        lastNutritionDate: daysAgo(4), // logged after the clear, then lapsed again
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: staleClear.toISOString(),
      })
      expect(result.locked).toBe(true)
      expect(result.reason).toBe('locked')
    })
  })

  describe('never logged - uses connectionCreatedAt as baseline', () => {
    it('active when connection is new (2 days old)', () => {
      const result = resolveLockState({
        lastNutritionDate: null,
        connectionCreatedAt: daysAgo(2),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('active')
    })

    it('locks when connection is 5 days old and never logged', () => {
      const result = resolveLockState({
        lastNutritionDate: null,
        connectionCreatedAt: daysAgo(5),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(true)
      expect(result.reason).toBe('locked')
    })

    it('auto-unlocks when connection is 10+ days old and never logged', () => {
      const result = resolveLockState({
        lastNutritionDate: null,
        connectionCreatedAt: daysAgo(10),
        lockClearedAt: null,
      })
      expect(result.locked).toBe(false)
      expect(result.reason).toBe('auto-unlocked')
    })
  })

  describe('days field accuracy', () => {
    it('reports correct days since last log', () => {
      const result = resolveLockState({
        lastNutritionDate: daysAgo(4),
        connectionCreatedAt: daysAgo(30),
        lockClearedAt: null,
      })
      expect(result.days).toBe(4)
    })
  })
})

describe('a paused client', () => {
  function daysAhead(n) { return daysAgo(-n) }
  it('is never locked during the pause, however long since they logged', () => {
    const r = resolveLockState({ lastNutritionDate: daysAgo(6), connectionCreatedAt: daysAgo(60), lockClearedAt: null, pausedUntil: daysAhead(3) })
    expect(r).toMatchObject({ locked: false, reason: 'paused' })
  })
  it('gets the coach-unlock grace when the pause ends, not an instant lock', () => {
    const r = resolveLockState({ lastNutritionDate: daysAgo(5), connectionCreatedAt: daysAgo(60), lockClearedAt: null, pausedUntil: daysAgo(1) })
    expect(r).toMatchObject({ locked: false, reason: 'coach-unlocked' })
  })
  it('a pause that ended long ago no longer protects them', () => {
    const r = resolveLockState({ lastNutritionDate: daysAgo(8), connectionCreatedAt: daysAgo(60), lockClearedAt: null, pausedUntil: daysAgo(5) })
    expect(r.locked).toBe(true)
  })
})

describe('the lapse counts from the later of the last own log and the join', () => {
  it('a migrated client whose import ended 5 days before joining today is not locked', () => {
    const r = resolveLockState({ lastNutritionDate: daysAgo(5), connectionCreatedAt: daysAgo(0), lockClearedAt: null })
    expect(r).toMatchObject({ locked: false, reason: 'active', days: 0 })
  })
  it('a client switching coaches, own last log 5 days ago, joined today, is not locked', () => {
    const r = resolveLockState({ lastNutritionDate: daysAgo(5), connectionCreatedAt: new Date().toISOString(), lockClearedAt: null })
    expect(r).toMatchObject({ locked: false, reason: 'active', days: 0 })
  })
  it('joined 4 days ago and never logged is locked, as today', () => {
    const r = resolveLockState({ lastNutritionDate: null, connectionCreatedAt: daysAgo(4), lockClearedAt: null })
    expect(r).toMatchObject({ locked: true, reason: 'locked', days: 4 })
  })
  it('a pre-join log does not shorten the clock: joined 4 days ago, last log 8 days ago, locks at 4', () => {
    const r = resolveLockState({ lastNutritionDate: daysAgo(8), connectionCreatedAt: daysAgo(4), lockClearedAt: null })
    expect(r).toMatchObject({ locked: true, days: 4 })
  })
  it('reads a full join timestamp as a local calendar date', () => {
    const joined = new Date(); joined.setDate(joined.getDate() - 4); joined.setHours(23, 30, 0, 0)
    const r = resolveLockState({ lastNutritionDate: null, connectionCreatedAt: joined.toISOString(), lockClearedAt: null })
    expect(r.days).toBe(4)
  })
})
