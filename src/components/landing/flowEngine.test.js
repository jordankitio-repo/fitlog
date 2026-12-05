import { describe, expect, it } from 'vitest'
import { FADE_MS, HOLDS, flowReducer, initialFlow, loopLength, nextDelay } from './flowEngine'

const on = { inView: true, pageVisible: true }
const tick = (s) => flowReducer(s, { type: 'tick' })

describe('flow step sequencing', () => {
  it('plays 0, 1, 2, result, fades, then starts again at 0', () => {
    let s = initialFlow(3, false)
    const seen = [s.step]
    for (let i = 0; i < 4; i++) { s = tick(s); seen.push(s.fading ? 'fade' : s.step) }
    s = tick(s)
    seen.push(s.step)
    expect(seen).toEqual([0, 1, 2, 3, 'fade', 0])
    expect(s.fading).toBe(false)
  })

  it('holds each step for its own time, and the fade for FADE_MS', () => {
    let s = initialFlow(3, false)
    const delays = []
    for (let i = 0; i < 5; i++) { delays.push(nextDelay(s, HOLDS.spot, on)); s = tick(s) }
    expect(delays).toEqual([...HOLDS.spot, FADE_MS])
  })

  it('loops in 12.95s for both landing flows: only the result hold grew (data-flow)', () => {
    expect(HOLDS.spot).toEqual([2600, 3400, 2600, 4000])
    expect(HOLDS.switch).toEqual([3000, 3000, 2600, 4000])
    expect(loopLength(HOLDS.spot)).toBe(12950)
    expect(loopLength(HOLDS.switch)).toBe(12950)
    // The destination's last beat (Flow B's row, 1650 + 300) ends well inside
    // the hold, leaving the final state on screen for 2s or more.
    expect(HOLDS.spot[3] - (1250 + 300)).toBeGreaterThanOrEqual(2000)
    expect(HOLDS.switch[3] - (1650 + 300)).toBeGreaterThanOrEqual(2000)
  })

  it('does not run before it is in view, off screen, or with the tab hidden', () => {
    const s = initialFlow(3, false)
    expect(nextDelay(s, HOLDS.spot, { inView: false, pageVisible: true })).toBeNull()
    expect(nextDelay(s, HOLDS.spot, { inView: true, pageVisible: false })).toBeNull()
    expect(nextDelay(s, HOLDS.spot, on)).toBe(HOLDS.spot[0])
  })

  it('resumes at the step it was on, not from the start', () => {
    let s = tick(tick(initialFlow(3, false)))
    expect(s.step).toBe(2)
    // Off screen: nothing scheduled, state untouched.
    expect(nextDelay(s, HOLDS.spot, { inView: false, pageVisible: true })).toBeNull()
    expect(nextDelay(s, HOLDS.spot, on)).toBe(HOLDS.spot[2])
    s = tick(s)
    expect(s.step).toBe(3)
  })

  it('choosing a step shows it and stops autoplay for good', () => {
    let s = flowReducer(initialFlow(3, false), { type: 'select', step: 1 })
    expect(s).toMatchObject({ step: 1, auto: false })
    expect(nextDelay(s, HOLDS.spot, on)).toBeNull()
    expect(tick(s)).toBe(s)
    s = flowReducer(s, { type: 'select', step: 9 })
    expect(s.step).toBe(3)
  })

  it('pause stops it and play resumes from the current step', () => {
    let s = tick(initialFlow(3, false))
    s = flowReducer(s, { type: 'pause' })
    expect(nextDelay(s, HOLDS.spot, on)).toBeNull()
    s = flowReducer(s, { type: 'play' })
    expect(s.step).toBe(1)
    expect(nextDelay(s, HOLDS.spot, on)).toBe(HOLDS.spot[1])
  })

  it('pausing during the loop fade lands on step 0, not a half-faded stage', () => {
    let s = initialFlow(3, false)
    for (let i = 0; i < 4; i++) s = tick(s)
    expect(s.fading).toBe(true)
    s = flowReducer(s, { type: 'pause' })
    expect(s).toMatchObject({ step: 0, fading: false, auto: false })
  })

  it('reduced motion starts on the result with autoplay off, and steps still switch', () => {
    let s = initialFlow(3, true)
    expect(s).toMatchObject({ step: 3, auto: false })
    expect(nextDelay(s, HOLDS.spot, on)).toBeNull()
    s = flowReducer(s, { type: 'select', step: 0 })
    expect(s.step).toBe(0)
    expect(nextDelay(s, HOLDS.spot, on)).toBeNull()
  })
})
