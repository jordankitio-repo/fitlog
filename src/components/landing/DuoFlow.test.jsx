// @vitest-environment jsdom
// The feature pages' two-sided flow (job #9): the shared motion guards for
// all four flows, then the sequencing each page acts out (ux.md §3).
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DuoFlow from './DuoFlow'
import {
  AttentionDesk, AttentionPhone, CheckinsDesk, CheckinsPhone, ReportDesk, ReportPhone, SwitchDesk, SwitchPhone,
} from './featureFrames'
import { FEATURE_HOLDS, HOLDS } from './flowEngine'
import { runFlowGuards } from './flowGuards'
import { flows } from '../../pages/landingContent'
import { featureMocks, featurePages } from '../../pages/featurePagesContent'
// The four two-sided pages; the web-app page's install flow has its own
// suite (InstallFlow.test.jsx).
import { MORE_SLUGS as FEATURE_SLUGS } from '../../pages/featureSlugs'

const labels = { pause: flows.pause, play: flows.play }
const FRAMES = {
  'who-needs-you-today': [AttentionPhone, AttentionDesk],
  'check-ins': [CheckinsPhone, CheckinsDesk],
  'weekly-report': [ReportPhone, ReportDesk],
  switch: [SwitchPhone, SwitchDesk],
}
const el = (slug) => {
  const [Phone, Desk] = FRAMES[slug]
  return (
    <DuoFlow
      flow={featurePages[slug].flow} mock={featureMocks[slug]} labels={labels}
      holds={HOLDS[FEATURE_HOLDS[slug]]} Phone={Phone} Desk={Desk}
    />
  )
}

for (const slug of FEATURE_SLUGS) {
  runFlowGuards({
    name: slug,
    render: (r) => r.render(el(slug)),
    holds: HOLDS[FEATURE_HOLDS[slug]],
    control: (h) => h.querySelector('.lp-duo-stage'),
    labels,
  })
}

describe('two-device sequencing', () => {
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
  })
  const stage = () => host.querySelector('.lp-duo-stage')
  const link = () => host.querySelector('.lp-duo-link span')
  const advance = (ms) => act(() => { vi.advanceTimersByTime(ms) })

  it.each(FEATURE_SLUGS)('%s: a phone, a connector and a desktop, all hidden from assistive tech, with no Sample data tag', (slug) => {
    act(() => root.render(el(slug)))
    expect(host.querySelector('.lp-duo-phone .lp-dev-screen').getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.lp-duo-link').getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.lp-duo-deskbox').getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelectorAll('.lp-dev-tag')).toHaveLength(0)
    // Device rule (founder, 2026-12-04): a whole iPhone or none, a whole
    // browser window or none; the real Logo only.
    const phone = host.querySelector('.lp-duo-phone')
    expect(phone.querySelector('.lp-ios-island')).not.toBeNull()
    expect(phone.querySelector('.lp-ios-home')).not.toBeNull()
    for (const bar of phone.querySelectorAll('.lp-ios-status')) expect(bar.querySelectorAll('svg')).toHaveLength(3)
    const desk = host.querySelector('.lp-duo-desk')
    expect(desk.querySelectorAll('.lp-k-lights i')).toHaveLength(3)
    expect(desk.querySelector('.lp-k-url').textContent).toBe('gardnr.fit')
    expect(desk.querySelector('.lp-k-dnav img').getAttribute('src')).toBe('/logo-icon.svg')
    expect(desk.querySelector('.lp-k-dnav .lp-k-brand').textContent).toBe('Gardnr')
    const ol = host.querySelector('ol[aria-label="Steps"]')
    expect(ol.querySelectorAll('li')).toHaveLength(4)
    const summary = document.getElementById(ol.getAttribute('aria-describedby'))
    expect(summary.className).toBe('lp-sr')
    expect(summary.textContent).toBe(featurePages[slug].flow.srSummary)
  })

  it.each(FEATURE_SLUGS)('%s: the connector draws only on crossings, from the sending side, and stays at the result', (slug) => {
    const m = featureMocks[slug]
    const holds = HOLDS[FEATURE_HOLDS[slug]]
    act(() => root.render(el(slug)))
    expect(link()).toBeNull() // not started: nothing drawn
    io(true)
    for (let step = 0; step <= 3; step++) {
      expect(stage().dataset.step).toBe(String(step))
      const c = m.cross[step]
      if (!c) expect(link(), `step ${step}`).toBeNull()
      else {
        expect(link().classList.contains(`is-${c.dir}`)).toBe(true)
        expect(link().classList.contains(step === 3 ? 'is-stay' : 'is-draw')).toBe(true)
      }
      expect(stage().dataset.act).toBe(step === 3 ? 'both' : m.act[step])
      expect(stage().classList.contains(`is-s${step}`)).toBe(true)
      for (let k = 1; k <= 3; k++) expect(stage().classList.contains(`is-a${k}`)).toBe(k <= step)
      if (step < 3) advance(holds[step])
    }
    expect(m.cross[3]).toMatchObject({ stay: true })
  })

  it('who-needs: days pass without the connector, Gia goes 5 → 2 → 1 in Attention order, status green → amber → red', () => {
    const m = featureMocks['who-needs-you-today']
    expect(m.cross[1]).toBeNull()
    expect(m.cross[2]).toBeNull()
    expect(m.order.map((o) => o.indexOf('GF') + 1)).toEqual([5, 2, 1, 1])
    expect(m.gia.map((g) => g.tone)).toEqual(['green', 'amber', 'red'])
    expect(m.gia.map((g) => g.status)).toEqual(['Logged today', '2 days no log', '4 days no log'])
    act(() => root.render(el('who-needs-you-today')))
    io(true)
    const gia = () => host.querySelector('.lp-x-row.is-gia')
    const dayLabel = () => host.querySelector('.lp-duo-day').textContent
    expect(gia().style.getPropertyValue('--y')).toBe('4')
    expect(dayLabel()).toBe('Day 1')
    advance(HOLDS.attention[0])
    expect(gia().style.getPropertyValue('--y')).toBe('1')
    expect(dayLabel()).toBe('2 days later')
    advance(HOLDS.attention[1])
    expect(gia().style.getPropertyValue('--y')).toBe('0')
    expect(dayLabel()).toBe('4 days later')
  })

  it('switch: grey "Joined today", never a grade colour or "graded"', () => {
    reduced = true
    act(() => root.render(el('switch')))
    expect(host.textContent).not.toMatch(/graded/i)
    const sam = host.querySelector('.lp-x-srow.is-sam .lp-m-status')
    expect(sam.textContent).toBe('Joined today')
    expect(sam.className).toContain('is-setup')
  })

  it('weekly report: the draft is neutral bars, the only sentence is the coach’s, and it ends on "Report sent to client."', () => {
    act(() => root.render(el('weekly-report')))
    const m = featureMocks['weekly-report']
    expect(host.querySelector('.lp-x-coach').textContent.trim()).toBe(m.coachLine)
    expect(host.querySelectorAll('.lp-x-barline').length).toBeGreaterThan(5)
    expect(host.querySelector('.lp-x-toast').textContent).toBe('Report sent to client.')
    expect(host.textContent).toContain('Unread')
    expect(host.textContent).not.toMatch(/##/)
  })

  it('reduced motion: both devices show the result, every step done, connector drawn', () => {
    reduced = true
    act(() => root.render(el('check-ins')))
    expect(stage().dataset.step).toBe('3')
    expect(stage().dataset.act).toBe('both')
    expect(host.querySelectorAll('.lp-duo-step.is-done')).toHaveLength(3)
    expect(link().classList.contains('is-stay')).toBe(true)
    expect(host.querySelector('.lp-duo').classList.contains('is-static')).toBe(true)
  })
})
