import { describe, expect, it } from 'vitest'
import { LENS_INSET, isStretching, measureLens, nextSelector, stretchPlayed } from './islandSelector'

const rect = (left, top, width, height) => ({ left, top, width, height })

describe('measureLens (C3, C6 option B)', () => {
  it('takes the bar border off, so the lens centre is the tab centre', () => {
    // A 375px phone: bar at x 12, 351 wide, 1px border, 4 tabs of 87.25.
    const bar = rect(12, 700, 351, 50)
    const tab = rect(12 + 1 + 87.25, 701, 87.25, 48)
    const l = measureLens(tab, bar, 1, 1)
    // Absolute children are placed from the padding box (bar + border).
    const cx = bar.left + 1 + l.x + l.w / 2
    const cy = bar.top + 1 + l.y + l.h / 2
    expect(cx).toBeCloseTo(tab.left + tab.width / 2, 5)
    expect(cy).toBeCloseTo(tab.top + tab.height / 2, 5)
  })

  it('is the tab inset 3px: 42px tall, so 999px is a concentric 21px radius', () => {
    const l = measureLens(rect(13, 701, 81.25, 48), rect(12, 700, 327, 50), 1, 1)
    expect(LENS_INSET).toBe(3)
    expect(l).toEqual({ x: 3, y: 3, w: 75.25, h: 42 })
    // The capsule shapes are checked in glassSheetsCss.test.js.
  })
})

describe('nextSelector (glide and stretch)', () => {
  const lens = { x: 3, y: 3, w: 80, h: 42 }

  it('snaps on first paint: no glide, no stretch', () => {
    const s = nextSelector(null, { lens, index: 1 })
    expect(s).toMatchObject({ ...lens, index: 1, hidden: false, glide: false, stretch: 0 })
  })

  it('glides and stretches on a tab change, once per change', () => {
    let s = nextSelector(null, { lens, index: 0 })
    s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1 })
    expect(s).toMatchObject({ glide: true, stretch: 1 })
    s = nextSelector(s, { lens: { ...lens, x: 180 }, index: 2 })
    expect(s.stretch).toBe(2)
  })

  it('does not stretch on a re-measure of the same tab (resize)', () => {
    let s = nextSelector(null, { lens, index: 0 })
    s = nextSelector(s, { lens: { ...lens, w: 90 }, index: 0 })
    expect(s).toMatchObject({ glide: true, stretch: 0, w: 90 })
  })

  it('neither glides nor stretches under the launch splash', () => {
    let s = nextSelector(null, { lens, index: 0 })
    s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1, launching: true })
    expect(s).toMatchObject({ glide: false, stretch: 0, x: 90 })
  })

  it('hides on a route no tab owns, and reappears without a stretch', () => {
    let s = nextSelector(null, { lens, index: 0 })
    s = nextSelector(s, { lens: null, index: -1 })
    expect(s).toMatchObject({ hidden: true, x: 3 })
    s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1 })
    expect(s).toMatchObject({ hidden: false, glide: true, stretch: 0 })
  })

  it('stops stretching once the keyframe has played, so a remount does not replay it (C-2)', () => {
    let s = nextSelector(null, { lens, index: 0 })
    expect(isStretching(s)).toBe(false)
    s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1 })
    expect(isStretching(s)).toBe(true)
    s = stretchPlayed(s, s.stretch)
    expect(isStretching(s)).toBe(false)
    // re-measure after the bar remounts (viewport back under 600px)
    s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1 })
    expect(isStretching(s)).toBe(false)
    // hidden on a route no tab owns, then back: still nothing to replay
    s = nextSelector(nextSelector(s, { lens: null, index: -1 }), { lens: { ...lens, x: 90 }, index: 1 })
    expect(isStretching(s)).toBe(false)
    // the next real tab change stretches again
    s = nextSelector(s, { lens: { ...lens, x: 180 }, index: 2 })
    expect(isStretching(s)).toBe(true)
    // a late end of an older keyframe never rewinds `played`
    expect(stretchPlayed(stretchPlayed(s, s.stretch), 1).played).toBe(s.stretch)
    expect(stretchPlayed(null, 1)).toBe(null)
  })

  it('stays null when nothing has been placed and no tab owns the route', () => {
    expect(nextSelector(null, { lens: null, index: -1 })).toBe(null)
  })
})
