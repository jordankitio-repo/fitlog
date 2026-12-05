// @vitest-environment jsdom
// The web-app page's install demo (job #10, ux.md §4): the shared motion
// guards, then the sequencing it acts out and what reduced motion shows.
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import InstallFlow from './InstallFlow'
import { HomePhone, SafariPhone } from './installFrames'
import { FEATURE_HOLDS, HOLDS } from './flowEngine'
import { runFlowGuards } from './flowGuards'
import { flows } from '../../pages/landingContent'
import { featureMocks, featurePages } from '../../pages/featurePagesContent'

const labels = { pause: flows.pause, play: flows.play }
const holds = HOLDS[FEATURE_HOLDS['web-app']]
const el = () => (
  <InstallFlow
    flow={featurePages['web-app'].flow} mock={featureMocks['web-app']} labels={labels}
    holds={holds} Safari={SafariPhone} Home={HomePhone}
  />
)

runFlowGuards({
  name: 'web-app',
  render: (r) => r.render(el()),
  holds,
  control: (h) => h.querySelector('.lp-w-stage'),
  labels,
})

describe('install sequencing', () => {
  let host, root, io, reduced
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    vi.useFakeTimers()
    reduced = false
    globalThis.IntersectionObserver = class { constructor(cb) { io = (v) => act(() => cb([{ isIntersecting: v }])) } observe() {} disconnect() {} }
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
  const stage = () => host.querySelector('.lp-w-stage')
  const advance = (ms) => act(() => { vi.advanceTimersByTime(ms) })

  it('one whole iPhone at every width (Safari, then the Home Screen over it), no connector, hidden from assistive tech; the real icon, never a leaf', () => {
    act(() => root.render(el()))
    expect(stage().querySelectorAll('.lp-iphone')).toHaveLength(1)
    expect(stage().querySelectorAll('.lp-ios-island')).toHaveLength(1)
    expect(stage().querySelectorAll('.lp-ios-home')).toHaveLength(1)
    const screen = stage().querySelector('.lp-iphone .lp-ios')
    expect(screen.querySelector(':scope > .lp-w-scr:not(.lp-w-home)')).not.toBeNull()
    expect(screen.querySelector(':scope > .lp-w-home')).not.toBeNull()
    expect(stage().querySelector('.lp-w-link')).toBeNull()
    expect(stage().hasAttribute('data-act')).toBe(false)
    expect(stage().querySelector('.lp-dev-screen').getAttribute('aria-hidden')).toBe('true')
    // A status bar on every screen: Safari's (in the app screen), the Home
    // Screen's and the opened app's.
    expect(stage().querySelectorAll('.lp-ios-status').length).toBeGreaterThanOrEqual(3)
    const imgs = [...stage().querySelectorAll('img')].map((i) => i.getAttribute('src'))
    expect(imgs).toContain('/apple-touch-icon.png')
    for (const src of imgs) expect(['/apple-touch-icon.png', '/logo-icon.svg']).toContain(src)
    expect(stage().textContent).not.toMatch(/sample data/i)
  })

  it('the frames carry Apple’s sheet labels and the real sign-in screen', () => {
    act(() => root.render(el()))
    const t = stage().textContent
    for (const s of ['Share', 'Add to Home Screen', 'Open as Web App', 'Add', 'gardnr.fit', 'Sign in', 'Forgot password?', 'Email me a sign-in code instead', 'Gardnr']) expect(t).toContain(s)
  })

  it('step 3 presses View More: the sheet as it opens ends in View More, marked as the hit, before the expanded lists', () => {
    act(() => root.render(el()))
    const peek = stage().querySelector('.lp-w-peek')
    expect(peek).not.toBeNull()
    expect(peek.querySelector('.is-hit').textContent).toBe('View More')
    expect(peek.textContent).toContain('Options')
    // No other app's icon is drawn; the only image is Gardnr's own site tile
    // (the shipped apple-touch-icon), as iOS shows it in the share sheet.
    const peekImgs = [...peek.querySelectorAll('img')]
    expect(peekImgs).toHaveLength(1)
    expect(peekImgs[0].getAttribute('src')).toBe('/apple-touch-icon.png')
    expect(peekImgs[0].classList.contains('lp-w-thumb')).toBe(true)
    expect(stage().querySelector('.lp-w-share .is-hit').textContent).toBe('Add to Home Screen')
  })

  it('nothing is keyed before it starts; then each step puts is-s<k> on the stage', () => {
    act(() => root.render(el()))
    expect(stage().className).not.toMatch(/is-s\d/)
    io(true)
    expect(stage().classList.contains('is-s0')).toBe(true)
    for (let i = 0; i < 4; i++) {
      advance(holds[i])
      expect(stage().classList.contains(`is-s${i + 1}`)).toBe(true)
    }
    advance(holds[4])
    expect(stage().classList.contains('is-fading')).toBe(true)
    advance(350)
    expect(stage().classList.contains('is-s0')).toBe(true)
  })

  it('reduced motion: the result frame (is-static, is-s4), no control', () => {
    reduced = true
    act(() => root.render(el()))
    expect(host.querySelector('.lp-w').classList.contains('is-static')).toBe(true)
    expect(stage().classList.contains('is-s4')).toBe(true)
    expect(stage().getAttribute('role')).toBeNull()
    expect(host.querySelectorAll('.lp-w-steps .is-done, .lp-w-steps .is-result.is-active')).toHaveLength(5)
  })

  it('each step button reads its label and caption; the visible caption follows the step', () => {
    act(() => root.render(el()))
    const btns = [...host.querySelectorAll('.lp-w-steps button')]
    const { flow } = featurePages['web-app']
    expect(btns.map((b) => b.textContent)).toEqual([...flow.steps.map((s, i) => `${i + 1}${s.name}${s.caption}`), `${flow.result.label}${flow.result.caption}`])
    act(() => btns[3].click())
    expect(host.querySelector('.lp-w-cap-name').textContent).toBe('Add')
    expect(btns[3].getAttribute('aria-current')).toBe('step')
  })
})
