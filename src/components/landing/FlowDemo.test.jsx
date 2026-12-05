// @vitest-environment jsdom
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FlowDemo from './FlowDemo'
import { HOLDS } from './flowEngine'
import { runFlowGuards } from './flowGuards'
import { flows, mock } from '../../pages/landingContent'

const labels = { pause: flows.pause, play: flows.play }
let host, root, observers, reduced

class FakeIO {
  constructor(cb) { this.cb = cb; observers.push(this) }
  observe() {}
  disconnect() {}
  fire(isIntersecting) { act(() => this.cb([{ isIntersecting }])) }
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers()
  observers = []
  reduced = false
  globalThis.IntersectionObserver = FakeIO
  window.matchMedia = (q) => ({ matches: q.includes('reduce') ? reduced : false, media: q, addEventListener() {}, removeEventListener() {} })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
  delete globalThis.IntersectionObserver
})

const mount = (kind = 'spot') => act(() => root.render(
  <FlowDemo kind={kind} flow={flows[kind]} mock={mock[kind]} labels={labels} />,
))
const current = () => [...host.querySelectorAll('.lp-flow-step-btn')].findIndex((b) => b.getAttribute('aria-current') === 'step')
const curFrame = () => [...host.querySelectorAll('.lp-fr')].findIndex((f) => f.classList.contains('is-cur'))
const advance = (ms) => act(() => { vi.advanceTimersByTime(ms) })
const surface = () => host.querySelector('.lp-dev')
// The result beside the phone: Hugo's phone for Flow A, a card for Flow B.
const resultEl = () => host.querySelector('.lp-flow-card, .lp-flow-peer')
const key = (type, k) => act(() => { surface().dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })) })

describe('flow spot: the result is Hugo\u2019s phone', () => {
  it('draws his app with the coach\u2019s reminder and the nudge email banner, hidden from assistive tech', () => {
    mount('spot')
    expect(host.querySelector('.lp-flow-card')).toBeNull()
    const peer = host.querySelector('.lp-flow-peer')
    expect(peer.getAttribute('aria-hidden')).toBe('true')
    // Exactly the app's strings (NotificationCenter.jsx:210, nudgeEmail.ts:57).
    expect(peer.querySelector('.lp-m-alert-title').textContent).toBe('Alex sent a reminder')
    expect(peer.querySelector('.lp-m-alert-sub').textContent).toBe('Log your meals today')
    expect(peer.querySelector('.lp-m-banner-top').textContent).toContain('Gardnr')
    // A Mail-like icon, never an invented brand tile.
    expect(peer.querySelector('.lp-ios-mailicon')).not.toBeNull()
    expect(peer.querySelector('.lp-m-banner-sub').textContent).toBe('Time to log your day')
    // The "if" lives in the caption, never on the banner.
    expect(peer.querySelector('.lp-m-banner').textContent).not.toMatch(/\bif\b/i)
    expect(peer.querySelector('.lp-flow-peer-cap').textContent).toContain(flows.spot.result.detail)
    // No more floating "Nudge sent" card with In the app / Email boxes.
    expect(host.querySelector('.lp-m-msg')).toBeNull()
    // Below 1024 the one phone shows the same screen as its result frame.
    expect(host.querySelectorAll('.lp-fr')[3].querySelector('.lp-m-hugo')).not.toBeNull()
  })

  it('the second phone is dim and empty until the result, then live', () => {
    mount('spot')
    observers[0].fire(true)
    const peer = () => host.querySelector('.lp-flow-peer')
    expect(peer().classList.contains('is-live')).toBe(false)
    expect(peer().querySelector('.lp-fr').classList.contains('is-live')).toBe(false)
    act(() => host.querySelectorAll('.lp-flow-step-btn')[3].click())
    expect(peer().classList.contains('is-live')).toBe(true)
    expect(peer().querySelector('.lp-fr').classList.contains('is-live')).toBe(true)
  })
})

describe.each(['spot', 'switch'])('flow %s', (kind) => {
  it('renders an ordered list of 3 steps plus the result, a hidden screen and one summary', () => {
    mount(kind)
    const ol = host.querySelector('ol.lp-flow-steps')
    expect(ol.querySelectorAll('li')).toHaveLength(4)
    expect(host.querySelector('.lp-dev-screen').getAttribute('aria-hidden')).toBe('true')
    expect(resultEl().getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.lp-flow-link').getAttribute('aria-hidden')).toBe('true')
    const summary = document.getElementById(ol.getAttribute('aria-describedby'))
    expect(summary.className).toBe('lp-sr')
    expect(summary.textContent.length).toBeLessThanOrEqual(300)
    // No visible "Sample data" tag (founder, 2026-12-04); the footer says it once.
    expect(host.querySelector('.lp-dev-tag')).toBeNull()
    // Device rule (founder, 2026-12-04): both phones are whole iPhones (status
    // bar with time and three glyphs, Dynamic Island, home indicator), never a
    // lone "9:41"; the brand is the real Logo artwork; the result dot is a check.
    for (const ph of host.querySelectorAll('.lp-iphone')) {
      expect(ph.querySelector('.lp-ios-island')).not.toBeNull()
      expect(ph.querySelector('.lp-ios-home')).not.toBeNull()
    }
    for (const bar of host.querySelectorAll('.lp-ios-status')) expect(bar.querySelectorAll('.lp-ios-icons svg')).toHaveLength(3)
    expect(host.querySelector('.lp-dev-bar')).toBeNull()
    for (const img of host.querySelectorAll('.lp-k-brand img')) expect(img.getAttribute('src')).toBe('/logo-icon.svg')
    expect(host.querySelector('.lp-flow-step.is-result .lp-flow-num svg polyline, .lp-flow-step.is-result .lp-flow-num svg path')).not.toBeNull()
  })

  it('waits until in view, then steps through with the matching frame, and loops', () => {
    mount(kind)
    const holds = HOLDS[kind]
    advance(20000)
    expect(current()).toBe(0) // not in view yet: nothing ran
    observers[0].fire(true)
    expect(curFrame()).toBe(0)
    advance(holds[0])
    expect(current()).toBe(1)
    expect(curFrame()).toBe(1)
    expect(host.querySelectorAll('.lp-flow-step.is-done')).toHaveLength(1)
    advance(holds[1])
    advance(holds[2])
    expect(current()).toBe(3)
    expect(resultEl().classList.contains('is-live')).toBe(true)
    expect(host.querySelector('.lp-fr.is-hold')).toBe(host.querySelectorAll('.lp-fr')[2])
    advance(holds[3])
    expect(host.querySelector('.lp-flow-stage').classList.contains('is-fading')).toBe(true)
    advance(350)
    expect(current()).toBe(0)
  })

  it('pauses off screen and resumes at the same step', () => {
    mount(kind)
    observers[0].fire(true)
    advance(HOLDS[kind][0])
    expect(current()).toBe(1)
    observers[0].fire(false)
    advance(30000)
    expect(current()).toBe(1)
    observers[0].fire(true)
    advance(HOLDS[kind][1])
    expect(current()).toBe(2)
  })

  it('has no visible Pause/Play button; the phone is a focusable control named for its action', () => {
    mount(kind)
    expect(host.querySelector('.lp-flow-toggle')).toBeNull()
    expect([...host.querySelectorAll('button')].some((b) => /animation/i.test(b.textContent))).toBe(false)
    const dev = surface()
    expect(dev.getAttribute('role')).toBe('button')
    expect(dev.tabIndex).toBe(0)
    expect(dev.getAttribute('aria-hidden')).toBeNull()
    expect(dev.getAttribute('aria-label')).toBe(flows.pause)
    expect(dev.getAttribute('aria-pressed')).toBeNull()
  })

  it('clicking the phone pauses and plays, and the name follows', () => {
    mount(kind)
    observers[0].fire(true)
    act(() => surface().click())
    expect(surface().getAttribute('aria-label')).toBe(flows.play)
    advance(60000)
    expect(current()).toBe(0)
    act(() => surface().click())
    expect(surface().getAttribute('aria-label')).toBe(flows.pause)
    advance(HOLDS[kind][0])
    expect(current()).toBe(1)
  })

  it('Enter and Space on the phone toggle it, and Space does not scroll the page', () => {
    mount(kind)
    observers[0].fire(true)
    surface().focus()
    expect(document.activeElement).toBe(surface())
    key('keydown', 'Enter')
    expect(surface().getAttribute('aria-label')).toBe(flows.play)
    const down = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    act(() => { surface().dispatchEvent(down) })
    expect(down.defaultPrevented).toBe(true)
    expect(surface().getAttribute('aria-label')).toBe(flows.play) // acts on keyup
    key('keyup', ' ')
    expect(surface().getAttribute('aria-label')).toBe(flows.pause)
    advance(HOLDS[kind][0])
    expect(current()).toBe(1)
  })

  it('a visitor pause holds when the flow scrolls out and back in', () => {
    mount(kind)
    observers[0].fire(true)
    advance(HOLDS[kind][0])
    expect(current()).toBe(1)
    act(() => surface().click())
    observers[0].fire(false)
    advance(30000)
    observers[0].fire(true)
    advance(60000)
    expect(current()).toBe(1)
    expect(surface().getAttribute('aria-label')).toBe(flows.play)
  })

  it('clicking a step shows it and stops autoplay; the phone then offers Play', () => {
    mount(kind)
    observers[0].fire(true)
    expect(surface().getAttribute('aria-label')).toBe(flows.pause)
    act(() => host.querySelectorAll('.lp-flow-step-btn')[2].click())
    expect(current()).toBe(2)
    expect(curFrame()).toBe(2)
    advance(60000)
    expect(current()).toBe(2)
    expect(surface().getAttribute('aria-label')).toBe(flows.play)
    observers[0].fire(false)
    observers[0].fire(true)
    advance(60000)
    expect(current()).toBe(2)
    act(() => surface().click())
    advance(HOLDS[kind][2])
    expect(current()).toBe(3)
  })

  it('reduced motion: final state, all steps done, the phone is not a control, clicks still switch', () => {
    reduced = true
    mount(kind)
    observers[0]?.fire(true)
    expect(current()).toBe(3)
    expect(host.querySelectorAll('.lp-flow-step.is-done')).toHaveLength(3)
    expect(surface().getAttribute('role')).toBeNull()
    expect(surface().hasAttribute('tabindex')).toBe(false)
    expect(surface().getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.lp-flow').classList.contains('is-static')).toBe(true)
    expect(resultEl().classList.contains('is-live')).toBe(true)
    advance(60000)
    expect(current()).toBe(3)
    act(() => host.querySelectorAll('.lp-flow-step-btn')[0].click())
    expect(curFrame()).toBe(0)
  })
})

// Job #9: the shared motion guard suite (flowGuards.js) also runs against the
// landing's flows. The assertions above are unchanged from job #8.
runFlowGuards({ name: 'landing spot', render: (r) => r.render(<FlowDemo kind="spot" flow={flows.spot} mock={mock.spot} labels={labels} />), holds: HOLDS.spot, control: (h) => h.querySelector('.lp-dev'), labels })
runFlowGuards({ name: 'landing switch', render: (r) => r.render(<FlowDemo kind="switch" flow={flows.switch} mock={mock.switch} labels={labels} />), holds: HOLDS.switch, control: (h) => h.querySelector('.lp-dev'), labels })
