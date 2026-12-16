import { describe, expect, it } from 'vitest'
import { keyTarget, nextSegLens, SEG_LENS_INSET } from './segmented'
import { isStretching } from './islandSelector'

const rect = (left, top, width, height) => ({ left, top, width, height })
// W / M / Y: a 136px track (3 x 44 + 2 + 2), segments 44 x 28 inside it.
const track = rect(100, 50, 136, 32)
const seg = (i) => rect(100 + 2 + i * 44, 52, 44, 28)
const at = (prev, i, key, trackWidth = 136) =>
  nextSegLens(prev, { trackWidth, segRect: seg(i), trackRect: track, key })

describe('keyTarget (radio group keys)', () => {
  it('Right and Down go forward, wrapping at the end', () => {
    expect(keyTarget('ArrowRight', 0, 3)).toBe(1)
    expect(keyTarget('ArrowDown', 1, 3)).toBe(2)
    expect(keyTarget('ArrowRight', 2, 3)).toBe(0)
  })
  it('Left and Up go back, wrapping at the start', () => {
    expect(keyTarget('ArrowLeft', 2, 3)).toBe(1)
    expect(keyTarget('ArrowUp', 0, 3)).toBe(2)
  })
  it('Home and End jump to the ends', () => {
    expect(keyTarget('Home', 2, 4)).toBe(0)
    expect(keyTarget('End', 0, 4)).toBe(3)
  })
  it('leaves every other key to the browser', () => {
    for (const k of ['Tab', 'Enter', ' ', 'a', 'Escape']) expect(keyTarget(k, 1, 3)).toBeNull()
  })
  it('with nothing selected, arrows start from the first segment', () => {
    expect(keyTarget('ArrowRight', -1, 3)).toBe(1)
  })
  it('one option: every arrow stays on it; none at all is a no-op', () => {
    expect(keyTarget('ArrowRight', 0, 1)).toBe(0)
    expect(keyTarget('ArrowLeft', 0, 1)).toBe(0)
    expect(keyTarget('ArrowRight', 0, 0)).toBeNull()
  })
})

describe('nextSegLens (snap vs glide, spec §2)', () => {
  it('the lens is the segment itself: the track padding is the 2px inset', () => {
    expect(SEG_LENS_INSET).toBe(0)
    const s = at(null, 1, 'M')
    expect(s).toMatchObject({ x: 46, y: 2, w: 44, h: 28 })
  })

  it('takes the track border off (Reduce Transparency adds a 1px border)', () => {
    const s = nextSegLens(null, { trackWidth: 138, segRect: rect(103, 53, 44, 28), trackRect: rect(100, 50, 138, 34), clientLeft: 1, clientTop: 1, key: 'W' })
    expect(s).toMatchObject({ x: 2, y: 2 })
  })

  it('snaps on first measure: no glide, no stretch', () => {
    const s = at(null, 0, 'W')
    expect(s.glide).toBe(false)
    expect(s.stretch).toBe(0)
    expect(isStretching(s)).toBe(false)
  })

  it('a selection change glides and stretches once', () => {
    const s = at(at(null, 0, 'W'), 2, 'Y')
    expect(s.glide).toBe(true)
    expect(s.stretch).toBe(1)
    expect(isStretching(s)).toBe(true)
  })

  it('a resize of the same selection glides but does not stretch', () => {
    const s0 = at(null, 0, 'W')
    const s1 = nextSegLens(s0, { trackWidth: 150, segRect: rect(102, 52, 48, 28), trackRect: rect(100, 50, 150, 32), key: 'W' })
    expect(s1.glide).toBe(true)
    expect(s1.stretch).toBe(0)
  })

  it('a segment added in front of the selected one moves the lens without a stretch', () => {
    // The pose row gaining "All": Front was index 0, is index 1 now, same value.
    const s = at(at(null, 0, 'front'), 1, 'front')
    expect(s.x).toBe(46)
    expect(s.stretch).toBe(0)
  })

  it('a zero-width track resets to null, so the lens snaps when it shows again', () => {
    const s0 = at(at(null, 0, 'W'), 1, 'M')
    const hidden = at(s0, 1, 'M', 0)
    expect(hidden).toBeNull()
    const back = at(hidden, 2, 'Y')
    expect(back.glide).toBe(false)
    expect(back.stretch).toBe(0)
  })

  it('no selected segment hides the lens where it is', () => {
    const s = nextSegLens(at(null, 0, 'W'), { trackWidth: 136, segRect: null, trackRect: track, key: 'nope' })
    expect(s.hidden).toBe(true)
  })
})
