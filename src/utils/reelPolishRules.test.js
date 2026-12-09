// Source-level checks for the reel-polish rules (spec AC 8, 9, 13, 14, 20,
// 22): things a unit test of one function cannot see, held for good.
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { REEL_TODAY, milestoneTitle } from './reelPolishCopy'

// Relative to the repo root, where vitest runs (as textScale.test.js reads).
const SRC = 'src'
function files(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? files(p) : /\.(jsx?|css)$/.test(n) ? [p] : []
  })
}
const all = files(SRC).filter((p) => !p.endsWith('.test.js'))
const read = (p) => readFileSync(p, 'utf8')
const rel = (p) => p.slice(SRC.length + 1)

describe('reel polish: copy', () => {
  it('uses copy.md words verbatim', () => {
    expect(REEL_TODAY.workoutLink).toBe('Log a workout')
    expect(REEL_TODAY.stepsLink).toBe('Log steps')
    expect(REEL_TODAY.weightLink).toBe('Log weight')
    expect(milestoneTitle(30)).toBe('30 days logged')
    for (const n of [7, 14, 30, 60, 90]) expect(milestoneTitle(n).length).toBeLessThanOrEqual(16)
  })

  it('puts no grading word on the client\'s new strings', () => {
    const words = [...Object.values(REEL_TODAY), milestoneTitle(7)].join(' ')
    expect(words).not.toMatch(/compliance|adherence|slipping|premium/i)
  })
})

describe('reel polish: source rules', () => {
  it('has no identity or streak-loss line left in src (AC 8)', () => {
    const banned = ['This is who you are now', "You've changed your life", 'Log today to keep it', 'Seriously impressive', "You're building a habit"]
    const hits = all.filter((p) => banned.some((b) => read(p).includes(b))).map(rel)
    expect(hits).toEqual([])
  })

  it('has no emoji exception left for the milestone (AC 9)', () => {
    const dash = read(join(SRC, 'pages/Dashboard.jsx'))
    expect(dash).not.toContain(String.fromCodePoint(0x1F525))
    expect(dash).not.toMatch(/emoji exception/)
  })

  it('rolls only the Today macros: useCountUp is used by TodayPanel alone (AC 13)', () => {
    const users = all.filter((p) => !p.endsWith('useCountUp.js') && /import[^\n]*\buseCountUp\b/.test(read(p))).map(rel)
    expect(users).toEqual(['components/TodayPanel.jsx'])
  })

  it('fires haptics from exactly four lines for three moments (AC 14)', () => {
    const calls = all.flatMap((p) => read(p).split('\n')
      .filter((l) => /\bhaptic(Success|Error)\(\)/.test(l) && !/^\s*(\/\/|\*)/.test(l) && !/export const/.test(l))
      .map(() => rel(p)))
    expect(calls.sort()).toEqual(['pages/Dashboard.jsx', 'pages/Dashboard.jsx', 'pages/Log.jsx', 'pages/Log.jsx'])
  })

  it('gives no error tap for Today error toasts that are not a failed write (AC 14)', () => {
    const log = read(join(SRC, 'pages/Log.jsx'))
    // showToast is the one error-tap line on Today, and it honours an opt-out.
    expect(log).toMatch(/if \(type === 'error' && haptic\) hapticError\(\)/)
    const optOut = (needle) => {
      const line = log.split('\n').find((l) => l.includes(needle) && l.includes('showToast('))
      expect(line, needle).toBeDefined()
      expect(line, needle).toContain('{ haptic: false }')
    }
    optOut("Couldn\\'t sync with Apple Health")
    optOut('is already in your saved meals')
    optOut("data.error || 'Something went wrong. Please try again.'")
    const aiCatch = log.slice(log.indexOf("console.error('AI feedback error:'"))
    expect(aiCatch.split('\n')[1]).toContain('{ haptic: false }')
    // Exactly those four opt out; every other error toast is a failed save or delete.
    expect(log.match(/'error', null, \{ haptic: false \}\)/g)).toHaveLength(4)
  })

  it('keeps every coach screen free of haptics and rolling figures', () => {
    for (const f of ['pages/CoachDashboard.jsx', 'pages/ClientView.jsx', 'pages/CheckinQueue.jsx']) {
      const s = read(join(SRC, f))
      expect(s).not.toMatch(/haptic|useCountUp/)
    }
  })

  it('leaves billing alone (AC 22)', () => {
    const hits = all.filter((p) => /BILLING_ENABLED\s*=/.test(read(p)))
    for (const p of hits) expect(read(p)).toMatch(/BILLING_ENABLED\s*=\s*false/)
  })
})
