import { describe, expect, it } from 'vitest'
import { DRAG_THRESHOLD, LENS_INSET, LENS_SWELL, dragLensBy, dragLensX, isDrag, isStretching, lensSwell, measureLens, nearestTab, nextSelector, settleInPlace, stretchPlayed, tabLinks, tabSlideDir } from './islandSelector'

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

describe('touch: drag the lens across the bar (island-touch)', () => {
  // A 375px phone, client tabs: bar at x 12, 351 wide, 1px border, 349 inner,
  // four tabs of 87.25, so every lens is 81.25 wide.
  const geo = { barLeft: 12, clientLeft: 1, innerWidth: 349, w: 81.25 }
  const centres = [0, 1, 2, 3].map(i => 87.25 * i + 87.25 / 2)

  it('a press becomes a drag only past 8px sideways', () => {
    expect(DRAG_THRESHOLD).toBe(8)
    expect(isDrag(8)).toBe(false)
    expect(isDrag(-8)).toBe(false)
    expect(isDrag(8.5)).toBe(true)
    expect(isDrag(-12)).toBe(true)
  })

  it('centres the lens under the finger', () => {
    const x = dragLensX(12 + 1 + 200, geo)
    expect(x + geo.w / 2).toBeCloseTo(200, 5)
  })

  it('clamps the lens to the first and last tab rest positions', () => {
    expect(dragLensX(0, geo)).toBe(LENS_INSET)
    expect(dragLensX(-50, geo)).toBe(LENS_INSET)
    const last = measureLens(rect(12 + 1 + 87.25 * 3, 701, 87.25, 48), rect(12, 700, 351, 50), 1, 1)
    expect(dragLensX(1000, geo)).toBeCloseTo(last.x, 5)
  })

  it('never inverts the clamp when the lens is wider than the bar', () => {
    expect(dragLensX(100, { ...geo, innerWidth: 50 })).toBe(LENS_INSET)
  })

  it('picks the tab whose centre is nearest the lens centre', () => {
    expect(nearestTab(10, centres)).toBe(0)
    expect(nearestTab(87.25 * 1.4, centres)).toBe(1)
    expect(nearestTab(87.25 * 2.6, centres)).toBe(2)
    expect(nearestTab(400, centres)).toBe(3)
    // exactly between two tabs: the left one
    expect(nearestTab(87.25, centres)).toBe(0)
    expect(nearestTab(50, [])).toBe(-1)
  })

  it('the lens resting on a tab is nearest that tab', () => {
    centres.forEach((c, i) => {
      const x = dragLensX(12 + 1 + c, geo)
      expect(nearestTab(x + geo.w / 2, centres)).toBe(i)
    })
  })
})

describe('touch: the held lens swells (island-touch)', () => {
  it('grows 5px on every side: 42 tall becomes 52, 1px past the 50px bar', () => {
    expect(LENS_SWELL).toBe(5)
    const s = lensSwell(81.25, 42)
    expect(42 * s.y).toBeCloseTo(52, 2)
    expect(81.25 * s.x).toBeCloseTo(91.25, 2)
    expect(s.y).toBeGreaterThanOrEqual(1.15)
    expect(s.y).toBeLessThanOrEqual(1.25)
  })

  it('a wide lens (a coach has two tabs) grows by the same px, not the same ratio', () => {
    const s = lensSwell(168.5, 42)
    expect(168.5 * s.x).toBeCloseTo(178.5, 2)
    expect(s.x).toBeLessThan(1.07)
  })

  it('is no swell at all for an unmeasured lens', () => {
    expect(lensSwell(0, 42)).toEqual({ x: 1, y: 1 })
    expect(lensSwell(undefined, undefined)).toEqual({ x: 1, y: 1 })
  })
})

describe('touch: settling after a drag (island-touch)', () => {
  const lens = { x: 3, y: 3, w: 80, h: 42 }

  it('replays the stretch when the lens travelled back to its own tab', () => {
    const s = nextSelector(null, { lens, index: 0 })
    const settled = settleInPlace(s, 150)
    expect(settled).toMatchObject({ glide: true, stretch: s.stretch + 1, x: 3 })
    expect(isStretching(settled)).toBe(true)
  })

  it('only glides when the lens barely moved (an end tab dragged outward)', () => {
    const s = nextSelector(null, { lens, index: 0 })
    expect(settleInPlace(s, 3)).toBe(s)
    expect(settleInPlace(s, 7)).toBe(s)
  })

  it('leaves a hidden or missing lens alone', () => {
    const hidden = nextSelector(nextSelector(null, { lens, index: 0 }), { lens: null, index: -1 })
    expect(settleInPlace(hidden, 200)).toBe(hidden)
    expect(settleInPlace(null, 200)).toBe(null)
    const s = nextSelector(null, { lens, index: 0 })
    expect(settleInPlace(s, NaN)).toBe(s)
  })
})


describe('dragLensBy (island-touch: the lens moves by the finger, no jump)', () => {
  const geo = { innerWidth: 340, w: 81 }
  it('moves by the travel past the drag threshold, from rest (no hop when the drag starts)', () => {
    expect(dragLensBy(100, 8, geo)).toBe(100)
    expect(dragLensBy(100, 25, geo)).toBe(117)
    expect(dragLensBy(100, -40, geo)).toBe(68)
  })
  it('clamps to the end tabs', () => {
    expect(dragLensBy(10, -50, geo)).toBe(3)
    expect(dragLensBy(250, 100, geo)).toBe(340 - 3 - 81)
  })
})

describe('tab slide direction (tab-slide)', () => {
  it('follows the lens: right is 1, left is -1', () => {
    expect(tabSlideDir('/log', '/coach', 'client')).toBe(1)
    expect(tabSlideDir('/log', '/', 'client')).toBe(-1)
    expect(tabSlideDir('/', '/coach', 'client')).toBe(1)
    expect(tabSlideDir('/', '/log', 'solo')).toBe(1)
  })
  it('the report reader lights Coach, so leaving it for Today slides left', () => {
    expect(tabSlideDir('/reports/abc', '/log', 'client')).toBe(-1)
    expect(tabSlideDir('/coach', '/coach/reports', 'client')).toBe(0)
  })
  it('does not slide without a lit tab on both ends, or for a coach', () => {
    expect(tabSlideDir('/profile', '/log', 'client')).toBe(0)
    expect(tabSlideDir('/log', '/profile', 'client')).toBe(0)
    expect(tabSlideDir('/', '/client/x', 'coach')).toBe(0)
    expect(tabSlideDir('/log', '/coach', 'solo')).toBe(0)
  })
  it('lists Profile on no role', () => {
    for (const r of ['client', 'solo', 'coach']) expect(tabLinks(r).some(l => l.to === '/profile')).toBe(false)
  })
})
