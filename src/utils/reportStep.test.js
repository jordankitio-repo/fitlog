// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { stepDir, scrollReaderToTop } from './reportStep'

// Newest first, as the reader loads a client's reports.
const siblings = [{ id: 'w6' }, { id: 'w5' }, { id: 'w4' }]

describe('stepDir', () => {
  it('an older report comes from the left (-1), back in time like Today', () => {
    expect(stepDir(siblings, 'w5', 'w4')).toBe(-1)
    expect(stepDir(siblings, 'w6', 'w4')).toBe(-1)
  })
  it('a newer report comes from the right (1)', () => {
    expect(stepDir(siblings, 'w5', 'w6')).toBe(1)
  })
  it('no slide when either end is unknown or nothing moves', () => {
    expect(stepDir(siblings, 'w5', 'gone')).toBe(0)
    expect(stepDir(siblings, null, 'w4')).toBe(0)
    expect(stepDir([], 'w5', 'w4')).toBe(0)
    expect(stepDir(undefined, 'w5', 'w4')).toBe(0)
    expect(stepDir(siblings, 'w5', 'w5')).toBe(0)
  })
})

describe('scrollReaderToTop', () => {
  it('scrolls the nearest scrolling ancestor (the pushed page or the sheet body)', () => {
    const scroller = document.createElement('div')
    scroller.style.overflowY = 'auto'
    const mid = document.createElement('div')
    const el = document.createElement('div')
    mid.appendChild(el); scroller.appendChild(mid); document.body.appendChild(scroller)
    expect(scrollReaderToTop(el)).toBe(scroller)
    scroller.remove()
  })
  it('falls back to the document when nothing between scrolls (the desktop pane)', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    expect(scrollReaderToTop(el)).toBe(document.scrollingElement || document.documentElement)
    el.remove()
  })
})
