// @vitest-environment jsdom
//
// island-touch: iOS 26's tab bar. A finger on the bar turns the lens to glass
// (.is-pressed); sliding past 8px drags it, the ink follows the tab under it
// and release goes there; a cancel goes nowhere; a tap stays the link's own
// click. The geometry is unit-tested in utils/islandSelector.test.js; this
// pins the wiring.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ticks = []
vi.mock('../supabase', () => ({ supabase: { auth: { signOut: () => Promise.resolve() } } }))
vi.mock('../hooks/useMediaQuery', () => ({ useMediaQuery: () => true }))
vi.mock('../hooks/useCoachUnread', () => ({ useCoachUnread: () => 0 }))
vi.mock('./NotificationCenter', () => ({ default: () => null }))
vi.mock('./FeedbackButton', () => ({ default: () => null }))
vi.mock('./Avatar', () => ({ default: () => null }))
vi.mock('./Logo', () => ({ default: () => null }))
vi.mock('../utils/haptics', () => ({
  hapticSelectionStart: () => ticks.push('start'),
  hapticSelectionChanged: () => ticks.push('changed'),
  hapticSelectionEnd: () => ticks.push('end'),
}))

const { default: NavBar } = await import('./NavBar')

// A 375px phone: the bar at x 12, 351 wide with a 1px border, four tabs of
// 87.25 (Progress, Today, Coach, Profile).
const BAR = { left: 12, top: 700, width: 351, height: 50 }
const TAB_W = 87.25
function layout() {
  const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
    if (this.classList.contains('gnav-bottom')) return rect(BAR.left, BAR.top, BAR.width, BAR.height)
    if (this.classList.contains('gnav-tab')) {
      const i = Array.from(this.parentNode.querySelectorAll('.gnav-tab')).indexOf(this)
      return rect(BAR.left + 1 + TAB_W * i, BAR.top + 1, TAB_W, 48)
    }
    return rect(0, 0, 0, 0)
  })
  Object.defineProperty(HTMLElement.prototype, 'clientLeft', { configurable: true, get() { return this.classList.contains('gnav-bottom') ? 1 : 0 } })
  Object.defineProperty(HTMLElement.prototype, 'clientTop', { configurable: true, get() { return this.classList.contains('gnav-bottom') ? 1 : 0 } })
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return this.classList.contains('gnav-bottom') ? BAR.width - 2 : 0 } })
}
// The centre of tab i, in clientX.
const tabX = (i) => BAR.left + 1 + TAB_W * i + TAB_W / 2

let host, root, path
function Where() { path = useLocation().pathname; return null }

function pointer(type, el, clientX, extra = {}) {
  const Ctor = window.PointerEvent || window.MouseEvent
  const e = new Ctor(type, { bubbles: true, cancelable: true, clientX, clientY: BAR.top + 25, button: 0, ...extra })
  for (const [k, v] of Object.entries({ pointerId: 1, isPrimary: true, pointerType: 'touch', ...extra })) {
    if (e[k] !== v) Object.defineProperty(e, k, { value: v })
  }
  act(() => { el.dispatchEvent(e) })
  return e
}
const bar = () => host.querySelector('.gnav-bottom')
const tabs = () => Array.from(host.querySelectorAll('.gnav-tab'))
const inked = () => tabs().findIndex(t => t.classList.contains('active'))
const current = () => tabs().findIndex(t => t.getAttribute('aria-current') === 'page')

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  globalThis.ResizeObserver = class { observe() {} disconnect() {} }
  ticks.length = 0
  layout()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(
    <MemoryRouter initialEntries={['/log']}>
      <NavBar profile={{ role: 'client' }} />
      <Where />
    </MemoryRouter>,
  ))
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
  for (const k of ['clientLeft', 'clientTop', 'clientWidth']) delete HTMLElement.prototype[k]
  delete globalThis.ResizeObserver
})

describe('island touch (iOS 26 tab bar)', () => {
  it('a finger on the bar turns the lens to glass, and lifting it settles back', () => {
    expect(current()).toBe(1)
    pointer('pointerdown', tabs()[1], tabX(1))
    expect(bar().className).toMatch(/\bis-pressed\b/)
    expect(bar().className).not.toMatch(/\bis-dragging\b/)
    pointer('pointerup', tabs()[1], tabX(1))
    expect(bar().className).not.toMatch(/\bis-pressed\b/)
    expect(path).toBe('/log')
  })

  it('gives the lens its swell factors: 5px on every side', () => {
    const lens = host.querySelector('.gnav-selector')
    expect(Number(lens.style.getPropertyValue('--lens-swell-y'))).toBeCloseTo(52 / 42, 4)
    expect(Number(lens.style.getPropertyValue('--lens-swell-x'))).toBeCloseTo((TAB_W - 6 + 10) / (TAB_W - 6), 4)
  })

  it('a slide under 8px is still a tap: no drag, the link keeps its click', () => {
    pointer('pointerdown', tabs()[1], tabX(1))
    pointer('pointermove', tabs()[1], tabX(1) + 8)
    expect(bar().className).not.toMatch(/\bis-dragging\b/)
    pointer('pointerup', tabs()[1], tabX(1) + 8)
    expect(ticks).toEqual([])
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    act(() => { tabs()[3].dispatchEvent(click) })
    expect(path).toBe('/profile')
  })

  it('drags the lens under the finger, inks the tab under it, ticks per tab, and goes there on release', () => {
    pointer('pointerdown', tabs()[1], tabX(1))
    pointer('pointermove', tabs()[1], tabX(1) + 20)
    expect(bar().className).toMatch(/\bis-dragging\b/)
    expect(inked()).toBe(1)
    const lens = host.querySelector('.gnav-selector')
    // by the travel past the 8px drag threshold, from rest
    expect(lens.style.transform).toBe(`translate(${tabX(1) + 20 - 8 - BAR.left - 1 - (TAB_W - 6) / 2}px, 3px)`)
    pointer('pointermove', bar(), tabX(2))
    expect(inked()).toBe(2)
    pointer('pointermove', bar(), tabX(3))
    expect(inked()).toBe(3)
    // the open page has not changed yet
    expect(current()).toBe(1)
    expect(ticks).toEqual(['start', 'changed', 'changed'])
    const up = pointer('pointerup', bar(), tabX(3))
    expect(path).toBe('/profile')
    expect(ticks.at(-1)).toBe('end')
    expect(bar().className).not.toMatch(/\bis-pressed\b/)
    // The click the release may still fire on the link it began on is swallowed.
    expect(up).toBeTruthy()
    const click = () => act(() => { tabs()[1].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) })
    click()
    expect(path).toBe('/profile')
    // Only that one: the next click (a keyboard Enter, a VoiceOver double-tap)
    // opens its tab.
    click()
    expect(path).toBe('/log')
  })

  it('a keyboard click after the swallow window opens its tab', () => {
    pointer('pointerdown', tabs()[1], tabX(1))
    pointer('pointermove', bar(), tabX(3))
    pointer('pointerup', bar(), tabX(3))
    expect(path).toBe('/profile')
    const now = performance.now()
    vi.spyOn(performance, 'now').mockReturnValue(now + 2000)
    act(() => { tabs()[2].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) })
    expect(path).toBe('/coach')
  })

  it('clamps the dragged lens to the bar', () => {
    pointer('pointerdown', tabs()[3], tabX(3))
    pointer('pointermove', bar(), 2000)
    const lens = host.querySelector('.gnav-selector')
    expect(lens.style.transform).toBe(`translate(${TAB_W * 3 + 3}px, 3px)`)
    pointer('pointermove', bar(), -500)
    expect(lens.style.transform).toBe('translate(3px, 3px)')
  })

  it('a cancelled drag settles back and goes nowhere', () => {
    pointer('pointerdown', tabs()[1], tabX(1))
    pointer('pointermove', bar(), tabX(3))
    expect(inked()).toBe(3)
    pointer('pointercancel', bar(), tabX(3))
    expect(path).toBe('/log')
    expect(inked()).toBe(1)
    expect(bar().className).not.toMatch(/\bis-pressed\b/)
    expect(ticks.at(-1)).toBe('end')
  })

  it('a drag released back on the open tab stays put', () => {
    pointer('pointerdown', tabs()[1], tabX(1))
    pointer('pointermove', bar(), tabX(2))
    pointer('pointermove', bar(), tabX(1) + 5)
    pointer('pointerup', bar(), tabX(1) + 5)
    expect(path).toBe('/log')
    expect(inked()).toBe(1)
  })

  it('keeps the tabs as links for keyboard and screen readers', () => {
    expect(tabs().every(t => t.tagName === 'A' && t.getAttribute('href'))).toBe(true)
    expect(bar().getAttribute('aria-label')).toBe('Primary')
  })
})
