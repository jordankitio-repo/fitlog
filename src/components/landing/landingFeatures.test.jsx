// @vitest-environment jsdom
// Page-level checks for the Features menu and flow demos (spec.md AC 5, 8,
// 21-25, 32): every menu target exists on the page, copy fits its limits,
// and the claims rules hold.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import Landing from '../../pages/Landing'
import { featureMenu, flows, history, liveMenuGroups, mock, more, nav } from '../../pages/landingContent'

const here = dirname(fileURLToPath(import.meta.url))
let host, root

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(<MemoryRouter><Landing /></MemoryRouter>))
})
afterAll(() => { act(() => root.unmount()); host.remove() })

describe('Features menu targets', () => {
  it('every menu href resolves to an element on the page', () => {
    const hrefs = [...document.querySelectorAll('#lp-features-menu a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toHaveLength(9)
    for (const h of hrefs) expect(document.getElementById(h.slice(1)), h).not.toBeNull()
  })

  it('each target has a heading to land focus on', () => {
    for (const it of liveMenuGroups(featureMenu).flatMap((g) => g.items)) {
      const el = document.getElementById(it.href.slice(1))
      expect(el.querySelector('h2, h3'), it.href).not.toBeNull()
    }
  })

  it('has the two flow sections and no per-item #loop section', () => {
    expect(document.querySelector('section#how ol.lp-flow-steps')).not.toBeNull()
    expect(document.querySelector('section#switch ol.lp-flow-steps')).not.toBeNull()
    expect(document.getElementById('loop')).toBeNull()
    expect(document.getElementById('f-meals')).toBeNull()
  })

  it('the top bar has no plain "Features" link any more; the footer keeps one', () => {
    expect(document.querySelector('nav .lp-nav-links a[href="#features"]')).toBeNull()
    expect(document.querySelector('footer a[href="#features"]')).not.toBeNull()
  })
})

// ux.md §7 limits.
const within = (s, n) => expect(s.length, s).toBeLessThanOrEqual(n)

describe('copy limits', () => {
  it('menu', () => {
    within(nav.features, 10)
    // Gated items are not rendered, so only live ones are held to the limit.
    for (const g of liveMenuGroups(featureMenu)) {
      within(g.label, 10)
      for (const it of g.items) { within(it.name, 26); within(it.line, 46) }
    }
  })
  it('flows', () => {
    for (const f of [flows.spot, flows.switch]) {
      within(f.eyebrow, 24); within(f.h2, 60); within(f.lede || '', 160); within(f.srSummary, 300)
      within(f.result.label, 28)
      for (const st of f.steps) { within(st.name, 24); within(st.detail, 72) }
    }
    within(flows.spot.result.inApp, 40); within(flows.spot.result.email, 40)
    // spec AC 15 names "Pause animation" (15) over ux.md's 14.
    within(flows.pause, 15); within(flows.play, 15)
  })
  it('more rows and history', () => {
    within(more.h3, 60)
    for (const r of more.items) { within(r.name, 28); within(r.copy, 140) }
    within(history.name, 28); within(history.copy, 160)
  })
})

describe('claims', () => {
  const copy = JSON.stringify({ nav, featureMenu: liveMenuGroups(featureMenu), flows, mock, more, history })

  it('no em dashes in the new copy', () => {
    expect(copy).not.toMatch(/—/)
  })

  it('no price, trial, card, offline, push, app store, meal plans or competitor names', () => {
    expect(copy).not.toMatch(/\$|\btrial\b|\bcard\b|credit|offline|\bpush\b|app store|meal plan|suggested meals|kahunas|trainerize|everfit|calcoach|myfitnesspal|cronometer|truecoach/i)
  })

  it('nudge copy never promises the email; history says the client imports; Flow B does not say graded', () => {
    expect(flows.spot.result.email).toMatch(/\bif\b|unless/i)
    expect(history.copy).toMatch(/^Clients/)
    expect(flows.switch.result.label).not.toMatch(/grade/i)
    expect(JSON.stringify(flows.switch)).not.toMatch(/graded/i)
    expect(more.items.find((r) => r.id === 'f-trends').copy).not.toMatch(/average|moving/i)
  })

  it('no app colour tokens (var(--color-*)) in any landing file', () => {
    const files = [
      '../../pages/Landing.jsx', '../../pages/landing.css', '../../pages/landingContent.js',
      'FeaturesMenu.jsx', 'FlowDemo.jsx', 'flowFrames.jsx', 'icons.jsx', 'flowEngine.js',
    ]
    for (const f of files) expect(readFileSync(join(here, f), 'utf8'), f).not.toMatch(/var\(--color-/)
  })
})

// spec.md AC 28: the new landing CSS (Features menu onwards) only animates
// opacity and transform. Fails on any transition or keyframe that names
// another property (colour, background, width, height, top, filter...).
describe('motion is compositor-only in the new landing CSS', () => {
  const css = readFileSync(join(here, '../../pages/landing.css'), 'utf8')
  const start = css.indexOf('FEATURES MENU (top bar)')
  const fresh = css.slice(start).replace(/\/\*[\s\S]*?\*\//g, '')
  const ok = new Set(['opacity', 'transform', 'none'])
  const splitTop = (v) => {
    const out = []; let depth = 0; let cur = ''
    for (const ch of v) {
      if (ch === '(') depth++
      if (ch === ')') depth--
      if (ch === ',' && depth === 0) { out.push(cur); cur = '' } else cur += ch
    }
    return [...out, cur].map((x) => x.trim()).filter(Boolean)
  }

  it('finds the new section', () => { expect(start).toBeGreaterThan(0) })

  it('every transition names only opacity or transform', () => {
    const decls = [...fresh.matchAll(/(?:^|[;{\s])transition(?:-property)?\s*:\s*([^;}]+)/g)].map((m) => m[1])
    expect(decls.length).toBeGreaterThan(5)
    for (const d of decls) {
      for (const part of splitTop(d.replace(/!important/, ''))) {
        expect(ok.has(part.split(/\s+/)[0]), `transition: ${d}`).toBe(true)
      }
    }
  })

  it('every keyframe set changes only opacity or transform', () => {
    const blocks = [...fresh.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\})\s*\}/g)]
    expect(blocks.length).toBeGreaterThan(0)
    for (const [, name, body] of blocks) {
      for (const [, prop] of body.matchAll(/([\w-]+)\s*:/g)) {
        expect(['opacity', 'transform'], `@keyframes ${name}: ${prop}`).toContain(prop)
      }
    }
  })
})
