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

  it('two whole iPhones and a connector, all hidden from assistive tech; the real icon, never a leaf', () => {
    act(() => root.render(el()))
    expect(stage().querySelectorAll('.lp-iphone')).toHaveLength(2)
    expect(stage().querySelectorAll('.lp-ios-island')).toHaveLength(2)
    expect(stage().querySelectorAll('.lp-ios-home')).toHaveLength(2)
    // A status bar on every screen: Safari's (in the app screen), the Home
    // Screen's and the opened app's.
    expect(stage().querySelectorAll('.lp-ios-status').length).toBeGreaterThanOrEqual(3)
    expect(stage().querySelector('.lp-w-link').getAttribute('aria-hidden')).toBe('true')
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
    expect(peek.querySelectorAll('img')).toHaveLength(0)
    expect(stage().querySelector('.lp-w-share .is-hit').textContent).toBe('Add to Home Screen')
  })

  it('nothing is keyed before it starts; then each step puts is-s<k> on the stage, and the acting phone flips to the Home Screen at Add', () => {
    act(() => root.render(el()))
    expect(stage().className).not.toMatch(/is-s\d/)
    expect(stage().dataset.act).toBe('a')
    io(true)
    expect(stage().classList.contains('is-s0')).toBe(true)
    const acts = ['a', 'a', 'a', 'b', 'both']
    for (let i = 0; i < 4; i++) {
      advance(holds[i])
      expect(stage().classList.contains(`is-s${i + 1}`)).toBe(true)
      expect(stage().dataset.act).toBe(acts[i + 1])
    }
    advance(holds[4])
    expect(stage().classList.contains('is-fading')).toBe(true)
    advance(350)
    expect(stage().classList.contains('is-s0')).toBe(true)
  })

  it('reduced motion: the result frame (is-static, is-s4), both phones bright, no control', () => {
    reduced = true
    act(() => root.render(el()))
    expect(host.querySelector('.lp-w').classList.contains('is-static')).toBe(true)
    expect(stage().classList.contains('is-s4')).toBe(true)
    expect(stage().dataset.act).toBe('both')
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
