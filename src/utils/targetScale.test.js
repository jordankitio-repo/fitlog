import { describe, it, expect } from 'vitest'
import { splitTarget, ringArcs, TARGET_AT, MAX_PCT } from './targetScale'

describe('splitTarget', () => {
  it('puts the target on the notch at 80%', () => {
    expect(TARGET_AT).toBe(0.8)
    expect(MAX_PCT).toBe(125)
    expect(splitTarget(100)).toEqual({ upTo: 0.8, past: 0 })
  })
  it('reads under, at and over as different shapes', () => {
    expect(splitTarget(0)).toEqual({ upTo: 0, past: 0 })
    expect(splitTarget(80).upTo).toBeCloseTo(0.64)
    const over = splitTarget(110)
    expect(over.upTo).toBe(0.8)
    expect(over.past).toBeCloseTo(0.08)
  })
  it('caps at 125% of target and floors negatives', () => {
    expect(splitTarget(125)).toEqual({ upTo: 0.8, past: expect.closeTo(0.2) })
    expect(splitTarget(200)).toEqual(splitTarget(125))
    expect(splitTarget(-20)).toEqual({ upTo: 0, past: 0 })
  })
  it('has no split without a target', () => {
    expect(splitTarget(null)).toBeNull()
    expect(splitTarget(undefined)).toBeNull()
  })
})

describe('ringArcs', () => {
  const C = 100
  it('fills from 12 o\'clock up to the notch, then runs past it', () => {
    const a = ringArcs(110, C)
    expect(a.fill).toEqual({ len: 80, start: 0 })
    expect(a.past.start).toBe(80)
    expect(a.past.len).toBeCloseTo(8)
    expect(a.notchDeg).toBe(288)
  })
  it('closes the circle at 125% and never beyond', () => {
    const a = ringArcs(400, C)
    expect(a.fill.len + a.past.len).toBeCloseTo(100)
  })
  it('draws no arc and no notch without a target', () => {
    expect(ringArcs(null, C)).toBeNull()
  })
})
