import { describe, expect, it } from 'vitest'
import { DEST, FLOW_DEST, destGeometry, wirePath } from './flowDestGeometry'

// The destination's geometry is fixed (no runtime measuring): the line ends
// are computed from the same heights landing.css gives each piece.
describe('destination geometry (data-flow ux §2.2, §3.2)', () => {
  it('Flow A: line 1 runs level from Hugo’s Nudge button to the reminder row', () => {
    const g = destGeometry('spot')
    expect(g.from).toBe(413)
    expect(g.top).toBe(321)
    expect(g.to[0]).toBe(413)
    expect(g.to[1]).toBeGreaterThan(g.to[0])
  })

  it('Flow B: the column fits inside the stage; line 2 ends near Done', () => {
    const g = destGeometry('switch')
    expect(g.top + g.total).toBeLessThanOrEqual(DEST.stage)
    expect(g.top).toBeGreaterThanOrEqual(24)
    expect(Math.abs(g.to[1] - FLOW_DEST.switch.from)).toBeLessThanOrEqual(8)
  })

  it('both columns fit inside the 632 stage at >= 1200', () => {
    for (const kind of ['spot', 'switch']) {
      const g = destGeometry(kind)
      expect(g.top + g.total).toBeLessThanOrEqual(DEST.stage)
      for (const y of g.to) expect(y).toBeLessThan(DEST.stage)
    }
  })

  it('a wire is a cubic from the phone edge to the card edge, level at both ends', () => {
    expect(wirePath(413, 547)).toBe('M0 413 C40 413 40 547 80 547')
  })
})
