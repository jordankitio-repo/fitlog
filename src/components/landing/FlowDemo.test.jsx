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
// The destination beside the phone: two small cards (data-flow).
const dest = () => host.querySelector('.lp-dest')
const stage = () => host.querySelector('.lp-flow-stage')
const text = (sel) => host.querySelector(sel).textContent
// Visible strings in the destination at its final state (the rest-only
// "You're all caught up." is hidden then).
const destStrings = () => [...dest().querySelectorAll('*')]
  .filter((el) => !el.closest('.lp-dest-caught') && [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()))
  .map((el) => el.textContent.trim())
const key = (type, k) => act(() => { surface().dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })) })

describe('flow spot: the destination is Hugo’s notices and email, not a second phone', () => {
  it('draws two bare card excerpts with the app’s exact strings, hidden from assistive tech', () => {
    mount('spot')
    expect(host.querySelectorAll('.lp-iphone')).toHaveLength(1)
    expect(host.querySelector('.lp-flow-peer, .lp-flow-link, .lp-m-hugo, .lp-flow-card')).toBeNull()
    expect(dest().getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.lp-dest-wires').getAttribute('aria-hidden')).toBe('true')
    // No device or app chrome around the cards, and no brand stand-in.
    expect(dest().querySelector('.lp-ios-status, .lp-ios-island, .lp-ios-home, .lp-k-head, .lp-k-tabs, .lp-k-scrim, img')).toBeNull()
    const groups = dest().querySelectorAll('.lp-dest-group')
    expect([...groups].map((g) => g.querySelector('.lp-dest-label').textContent)).toEqual([flows.spot.dest.bell.label, flows.spot.dest.mail.label])
    expect([...groups].map((g) => g.querySelector('.lp-dest-cue').textContent)).toEqual([flows.spot.dest.bell.cue, flows.spot.dest.mail.cue])
    // NotificationCenter.jsx:323,345,355,210; nudgeEmail.ts:57.
    expect(text('.lp-dest-nhead')).toBe('NotificationsDone')
    expect(text('.lp-dest-caught')).toBe('You’re all caught up.')
    expect(text('.lp-dest-ntitle')).toBe('Alex sent a reminder')
    expect(text('.lp-dest-nsub')).toBe('Log your meals today')
    expect(text('.lp-dest-nrow .lp-k-av')).toBe('AR')
    expect(text('.lp-dest .lp-m-banner-top')).toBe('Gardnr')
    expect(text('.lp-dest .lp-m-banner-sub')).toBe('Time to log your day')
    // No time stamp ("now") and no preview line on the banner.
    expect(dest().querySelector('.lp-ios-bprev')).toBeNull()
    expect(text('.lp-dest .lp-m-banner')).not.toMatch(/\bnow\b|\bif\b/i)
    // 11 with the avatar's initials (spec AC 3 says 10; build-notes deviation).
    expect(destStrings()).toHaveLength(11)
    expect(dest().querySelectorAll('*').length).toBeLessThanOrEqual(40)
  })
})

describe('flow switch: the destination is Maya’s targets and her row', () => {
  it('draws the Today macro card at 0 against her pasted targets, and a grey Joined today row', () => {
    mount('switch')
    expect(host.querySelectorAll('.lp-iphone')).toHaveLength(1)
    expect(host.querySelector('.lp-flow-peer, .lp-flow-link, .lp-flow-card')).toBeNull()
    const cells = [...dest().querySelectorAll('.lp-dest-mac')]
    expect(cells.map((c) => c.querySelector('.lp-dest-mcap').textContent)).toEqual(['Calories', 'Protein', 'Carbs', 'Fat'])
    expect(cells.map((c) => c.querySelector('.lp-dest-mval').textContent)).toEqual(['0', '0g', '0g', '0g'])
    expect(cells.map((c) => c.querySelector('.lp-dest-mof').textContent)).toEqual(['of 2,000', 'of 150g', 'of 200g', 'of 60g'])
    // Numbers stay in text colour: no metric classes on the card.
    expect(dest().querySelector('[class*="is-cal"], [class*="is-protein"], .lp-k-mfill')).toBeNull()
    const row = dest().querySelector('.lp-dest-rrow')
    expect(row.querySelector('b').textContent).toBe('Maya Ortiz')
    // Status is plain grey text (setup tone): no pill, no dot, no Nudge, never graded.
    const status = row.querySelector('.lp-m-status')
    expect(status.textContent).toBe('Joined today')
    expect(status.classList.contains('is-setup')).toBe(true)
    expect(row.textContent).not.toMatch(/Nudge|graded|No targets set/)
    expect(dest().querySelector('.lp-k-nudge, .lp-k-btn')).toBeNull()
    expect([...dest().querySelectorAll('.lp-dest-cue')].map((c) => c.textContent)).toEqual([flows.switch.dest.targets.cue, flows.switch.dest.roster.cue])
    // 4 cells x 3, 2 labels, 2 cues, initials, name, status. No history line:
    // nothing was imported (founder rule 2026-12-05).
    expect(row.textContent).not.toMatch(/History|Imported/)
    expect(destStrings()).toHaveLength(19)
    expect(dest().querySelectorAll('*').length).toBeLessThanOrEqual(40)
  })
})

describe.each(['spot', 'switch'])('flow %s', (kind) => {
  it('renders an ordered list of 3 steps (the result row hidden), a hidden screen and one summary', () => {
    mount(kind)
    const ol = host.querySelector('ol.lp-flow-steps')
    expect(ol.querySelectorAll('li')).toHaveLength(4)
    expect(ol.querySelectorAll('li:not([hidden])')).toHaveLength(3)
    expect([...ol.querySelectorAll('li:not([hidden]) .lp-flow-step-name')].map((e) => e.textContent)).toEqual(flows[kind].steps.map((st) => st.name))
    expect(host.querySelector('.lp-dev-screen').getAttribute('aria-hidden')).toBe('true')
    expect(dest().getAttribute('aria-hidden')).toBe('true')
    // Nothing in the destination can take focus; the phone is the one control.
    expect(dest().querySelectorAll('button, a, input, [tabindex]')).toHaveLength(0)
    expect(host.querySelectorAll('.lp-fr')).toHaveLength(3)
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
    expect(stage().classList.contains('is-at-result')).toBe(true)
    // The coach's phone holds its last frame; it never becomes the client's.
    expect(host.querySelector('.lp-fr.is-hold')).toBe(host.querySelectorAll('.lp-fr')[2])
    advance(holds[3])
    expect(stage().classList.contains('is-fading')).toBe(true)
    advance(350)
    expect(current()).toBe(0)
    // Back at rest for the next loop.
    expect(stage().classList.contains('is-at-result')).toBe(false)
    expect(host.querySelector('.lp-fr.is-hold')).toBeNull()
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
    // Choosing step 3 shows the phone's last frame; the destination stays at rest.
    expect(stage().classList.contains('is-at-result')).toBe(false)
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
    // Final state: the destination is at its result and the phone holds its last frame.
    expect(stage().classList.contains('is-at-result')).toBe(true)
    expect(host.querySelector('.lp-fr.is-hold')).toBe(host.querySelectorAll('.lp-fr')[2])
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
