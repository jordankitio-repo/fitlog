import { describe, expect, it } from 'vitest'
import {
  rectUsable, cornerRadius, zoomKeyframes, contentKeyframes, zoomAllowed,
  fpsOf, nextZoomHealth, MIN_FPS, SLOW_RUNS_TO_FALL_BACK, CONTENT_FROM,
} from './sourceZoom'

const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height })

describe('rectUsable', () => {
  it('needs area and some of it on screen', () => {
    expect(rectUsable(rect(10, 700, 180, 44), 390, 844)).toBe(true)
    expect(rectUsable(rect(10, 700, 0, 44), 390, 844)).toBe(false)
    expect(rectUsable(rect(10, 900, 180, 44), 390, 844)).toBe(false)
    expect(rectUsable(rect(-200, 10, 180, 44), 390, 844)).toBe(false)
    expect(rectUsable(null, 390, 844)).toBe(false)
  })
})

describe('cornerRadius', () => {
  it('clamps a pill to half its short side, as CSS renders it', () => {
    expect(cornerRadius('999px', 180, 44)).toBe(22)
  })
  it('reads the first value of a two-value corner and percentages', () => {
    expect(cornerRadius('24px 24px', 390, 776)).toBe(24)
    expect(cornerRadius('50%', 100, 80)).toBe(40)
  })
  it('treats nonsense and zero as square', () => {
    expect(cornerRadius('', 10, 10)).toBe(0)
    expect(cornerRadius('0px', 10, 10)).toBe(0)
    expect(cornerRadius(undefined, 10, 10)).toBe(0)
  })
})

describe('zoomKeyframes', () => {
  // Log food pill at the bottom right, Add food sheet attached at 92dvh.
  const pill = rect(203, 724, 171, 44)
  const sheet = rect(0, 68, 390, 776)
  const [start, end] = zoomKeyframes(pill, sheet, { fromRadius: 22, toRadii: [24, 24, 0, 0] })

  it('starts exactly on the source: corner offset + per-axis scale from the top-left', () => {
    expect(start.transformOrigin).toBe('0 0')
    const m = start.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([-\d.]+), ([-\d.]+)\)/)
    const [dx, dy, sx, sy] = m.slice(1).map(Number)
    expect(dx).toBe(203)
    expect(dy).toBe(656)
    // The scaled sheet covers the pill's rect.
    expect(sheet.width * sx).toBeCloseTo(pill.width, 1)
    expect(sheet.height * sy).toBeCloseTo(pill.height, 1)
  })

  it('ends untransformed on its own corners', () => {
    expect(end.transform).toBe('translate(0px, 0px) scale(1, 1)')
    expect(end.borderTopLeftRadius).toBe('24px 24px')
    expect(end.borderBottomRightRadius).toBe('0px 0px')
  })

  it('writes the start corners so they RENDER as the pill (a pill stays a pill)', () => {
    const [rx, ry] = start.borderTopLeftRadius.split(' ').map(parseFloat)
    const sx = pill.width / sheet.width
    const sy = pill.height / sheet.height
    expect(rx * sx).toBeCloseTo(22, 1)
    expect(ry * sy).toBeCloseTo(22, 1)
    // ...and never past half the unscaled box (CSS would clamp it anyway).
    expect(ry).toBeLessThanOrEqual(sheet.height / 2 + 0.01)
  })

  it('holds opacity at 1 by default so a CSS fade underneath cannot dim it', () => {
    expect(start.opacity).toBe(1)
    expect(end.opacity).toBe(1)
    const [s2, e2] = zoomKeyframes(pill, sheet, { holdOpacity: false })
    expect(s2).not.toHaveProperty('opacity')
    expect(e2).not.toHaveProperty('opacity')
  })

  it('animates only transform, corners and (held) opacity: no filter, no blur', () => {
    for (const k of [start, end]) {
      for (const key of Object.keys(k)) expect(key).toMatch(/^(transform|transformOrigin|border\w+Radius|opacity)$/)
    }
  })
})

describe('contentKeyframes', () => {
  it('fades the content in from 40%', () => {
    expect(contentKeyframes()).toEqual([{ opacity: CONTENT_FROM }, { opacity: 1 }])
    expect(CONTENT_FROM).toBe(0.4)
  })
})

describe('zoomAllowed (the fallback gate)', () => {
  const ok = { glass: true, reducedMotion: false, canAnimate: true, degraded: false }
  it('runs only in glass, with motion, with WAAPI, on a device that has kept up', () => {
    expect(zoomAllowed(ok)).toBe(true)
    expect(zoomAllowed({ ...ok, glass: false })).toBe(false)
    expect(zoomAllowed({ ...ok, reducedMotion: true })).toBe(false)
    expect(zoomAllowed({ ...ok, canAnimate: false })).toBe(false)
    expect(zoomAllowed({ ...ok, degraded: true })).toBe(false)
    expect(zoomAllowed()).toBe(false)
  })
})

describe('fpsOf', () => {
  it('counts intervals over the span', () => {
    const t = Array.from({ length: 24 }, (_, i) => i * (1000 / 60))
    expect(fpsOf(t)).toBeCloseTo(60, 5)
  })
  it('says nothing about too few frames', () => {
    expect(fpsOf([0, 16])).toBeNull()
    expect(fpsOf([])).toBeNull()
    expect(fpsOf([5, 5, 5])).toBeNull()
  })
})

describe('nextZoomHealth (the frame-rate gate)', () => {
  it('one slow run is not a verdict; consecutive slow runs turn the zoom off', () => {
    let h = nextZoomHealth(null, MIN_FPS - 10)
    expect(h.off).toBe(false)
    for (let i = 1; i < SLOW_RUNS_TO_FALL_BACK; i++) h = nextZoomHealth(h, MIN_FPS - 10)
    expect(h.off).toBe(true)
  })
  it('a good run resets the count', () => {
    let h = nextZoomHealth(null, 30)
    h = nextZoomHealth(h, 60)
    expect(h.slow).toBe(0)
    h = nextZoomHealth(h, 30)
    expect(h.off).toBe(false)
  })
  it('once off it stays off, and a void measurement changes nothing', () => {
    const off = { slow: 2, off: true }
    expect(nextZoomHealth(off, 120).off).toBe(true)
    expect(nextZoomHealth({ slow: 1, off: false }, null)).toEqual({ slow: 1, off: false })
  })
})
