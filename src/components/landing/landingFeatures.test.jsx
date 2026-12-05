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
import { FEATURE_SLUGS, featurePath } from '../../pages/featureSlugs'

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
  // Job #9 (spec AC 4): every href resolves, either to an element on this
  // page or to a known feature page.
  it('every menu href resolves to an element on the page or a feature page', () => {
    const hrefs = [...document.querySelectorAll('#lp-features-menu a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toHaveLength(10)
    for (const h of hrefs) {
      if (h.startsWith('#')) expect(document.getElementById(h.slice(1)), h).not.toBeNull()
      else expect(FEATURE_SLUGS.map(featurePath), h).toContain(h)
    }
    expect(hrefs.filter((h) => h.startsWith('/features/'))).toHaveLength(5)
  })

  it('each anchor target has a heading to land focus on', () => {
    for (const it of liveMenuGroups(featureMenu).flatMap((g) => g.items).filter((i) => i.href.startsWith('#'))) {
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

  // Founder, 2026-12-04: no "Sample data" label on any product image; one
  // quiet footer line instead. Screen-reader summaries may still say it.
  it('no visible "Sample data" label; the footer says the names and numbers are examples, once', () => {
    const clone = host.cloneNode(true)
    clone.querySelectorAll('.lp-sr').forEach((n) => n.remove())
    expect(clone.textContent).not.toMatch(/sample data/i)
    expect(host.querySelectorAll('figcaption')).toHaveLength(0)
    const notes = [...host.querySelectorAll('footer .lp-footer-note')]
    expect(notes.map((n) => n.textContent)).toEqual(['Names and numbers in product images are examples.'])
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
      expect(f.result).toBeUndefined()
      for (const st of f.steps) { within(st.name, 24); within(st.detail, 72) }
      for (const slot of Object.values(f.dest)) { within(slot.label, 28); within(slot.cue, 36) }
      expect(f.srSummary.endsWith('Sample data.')).toBe(true)
    }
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
    expect(flows.spot.dest.mail.cue).toMatch(/\bif\b/i)
    expect(flows.spot.srSummary).toMatch(/\bif\b/i)
    // The notice goes when he logs OR after 48h (clientStats.js:177,226).
    expect(flows.spot.dest.bell.cue).toMatch(/48 hours/)
    expect(history.copy).toMatch(/^Clients/)
    expect(JSON.stringify(flows.switch.dest)).not.toMatch(/grade/i)
    // No realtime feed on the roster: the cue names when Alex sees the row.
    expect(flows.switch.dest.roster.cue).toBe('When Alex opens Clients')
    expect(flows.switch.srSummary).not.toMatch(/on her phone/i)
    const dest = JSON.stringify({ a: flows.spot.dest, b: flows.switch.dest, s: [flows.spot.srSummary, flows.switch.srSummary], h: mock.spot.hugo, t: mock.switch.targets, j: mock.switch.joined })
    expect(dest).not.toMatch(/\blive\b|instant|real.?time|\bnow\b|automatically|push/i)
    expect(JSON.stringify(flows.switch)).not.toMatch(/graded/i)
    expect(more.items.find((r) => r.id === 'f-trends').copy).not.toMatch(/average|moving/i)
  })

  it('no app colour tokens (var(--color-*)) in any landing file', () => {
    const files = [
      '../../pages/Landing.jsx', '../../pages/landing.css', '../../pages/landingContent.js',
      'FeaturesMenu.jsx', 'FlowDemo.jsx', 'flowFrames.jsx', 'flowDest.jsx', 'icons.jsx', 'flowEngine.js',
      // job #9
      '../../pages/FeaturePage.jsx', '../../pages/featurePage.css', '../../pages/featurePagesContent.js',
      'DuoFlow.jsx', 'featureFrames.jsx', 'LandingChrome.jsx', 'useFlowPlayer.js',
      // true-to-ui: the shared devices and app pieces
      'mockKit.jsx', '../../pages/mockKit.css',
    ]
    for (const f of files) expect(readFileSync(join(here, f), 'utf8'), f).not.toMatch(/var\(--color-/)
  })
})

// spec.md AC 28: the new landing CSS (Features menu onwards) only animates
// opacity and transform. Fails on any transition or keyframe that names
// another property (colour, background, width, height, top, filter...).
// Job #9 (spec AC 30): the feature pages' CSS (featurePage.css, all of it)
// is held to the same rule.
const landingCss = readFileSync(join(here, '../../pages/landing.css'), 'utf8')
describe.each([
  ['the new landing CSS', landingCss.slice(landingCss.indexOf('FEATURES MENU (top bar)')), landingCss.indexOf('FEATURES MENU (top bar)')],
  ['featurePage.css', readFileSync(join(here, '../../pages/featurePage.css'), 'utf8'), 1],
])('motion is compositor-only in %s', (_name, section, start) => {
  const fresh = section.replace(/\/\*[\s\S]*?\*\//g, '')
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

// true-to-ui: the drawn devices and app pieces are static. Every beat lives
// in landing.css / featurePage.css, which the suite above holds to
// opacity/transform; the kit itself animates nothing.
describe('mockKit.css', () => {
  const kit = readFileSync(join(here, '../../pages/mockKit.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  it('declares no transition and no animation', () => {
    expect(kit).not.toMatch(/(?:^|[;{\s])(transition|animation)[\w-]*\s*:/)
    expect(kit).not.toMatch(/@keyframes/)
  })
  it('draws the real Logo artwork, never a stand-in glyph', () => {
    const jsx = readFileSync(join(here, 'mockKit.jsx'), 'utf8')
    expect(jsx).toContain("'/logo-icon.svg'")
    for (const f of ['mockKit.jsx', 'flowFrames.jsx', 'featureFrames.jsx', 'FlowDemo.jsx', 'DuoFlow.jsx', 'icons.jsx']) {
      expect(readFileSync(join(here, f), 'utf8'), f).not.toMatch(/['"]leaf['"]/)
    }
  })
})

// Review round 2 (design-review.md): the figures inside a mock agree with
// each other, as they would on the real screen.
describe('mock figures agree with themselves', () => {
  const num = (t) => Number(String(t).replace(/[^\d.]/g, ''))

  it('Hugo’s Days logged tiles are counted from his drawn grid', () => {
    const r = mock.spot.record
    const days = r.heat.slice(0, -1) // the last cell is tomorrow ("not yet")
    expect(r.heat).toHaveLength(13 * 7)
    const logged = (s) => [...s].filter((c) => 'goar'.includes(c)).length
    const tile = (label) => r.adTiles.find(([k]) => k === label)
    expect(days.slice(-6)).toBe('nnnnnn') // "6 days no log"
    expect(num(tile('7 days')[1])).toBe(logged(days.slice(-7)))
    expect(num(tile('30 days')[1])).toBe(logged(days.slice(-30)))
    const weekdays = [...days].filter((_, i) => i % 7 !== 0 && i % 7 !== 6).join('')
    const weekends = [...days].filter((_, i) => i % 7 === 0 || i % 7 === 6).join('')
    expect(tile('Weekdays logged').slice(1, 3)).toEqual([String(logged(weekdays)), `/${weekdays.length}`])
    expect(tile('Weekends logged').slice(1, 3)).toEqual([String(logged(weekends)), `/${weekends.length}`])
    const weeks = Array.from({ length: 13 }, (_, w) => logged(days.slice(w * 7, w * 7 + 7)))
    expect(num(tile('Best week')[1])).toBe(Math.max(...weeks))
    const onTarget = [...days.slice(-28)].filter((c) => c === 'g').length
    expect(r.status).toContain(`${onTarget}/28 days on target`)
    // Phone labels (ClientView.jsx `compact`), never the desktop ones.
    expect(r.adTiles.map(([k]) => k)).toEqual(['Streak', '7 days', '30 days', 'Weekdays logged', 'Weekends logged', 'Best week'])
  })

  it('Maya’s targets are her pasted row, nothing logged yet', () => {
    const row = mock.switch.pasted.find((l) => l.startsWith('Maya Ortiz')).split(',').slice(2).map(Number)
    expect(row).toEqual([2000, 150, 200, 60])
    const subs = mock.switch.targets.map(([, , t]) => Number(t.replace(/[^\d]/g, '')))
    expect(subs).toEqual(row)
    // todayCells.js format: toLocaleString and the unit (g for macros).
    expect(mock.switch.targets.map(([, , t]) => t)).toEqual(['2,000', '150g', '200g', '60g'])
    expect(mock.switch.targets.map(([, v]) => v)).toEqual(['0', '0g', '0g', '0g'])
    expect(mock.switch.joined.status).toBe('Joined today')
  })

  it('the Clients tab keeps its view chips, search and sort', () => {
    for (const k of ['spot', 'switch']) {
      expect(mock[k].chips).toEqual(['Attention', 'Compliance', 'Last logged', 'Check-in'])
      expect(mock[k].search).toBe('Search clients')
    }
    expect(host.querySelectorAll('.lp-k-lens').length).toBeGreaterThan(0)
  })

  it('the streak marks appear only on the streak strip, and the brand is the Logo', () => {
    const frames = readFileSync(join(here, 'featureFrames.jsx'), 'utf8')
    const flow = readFileSync(join(here, 'flowFrames.jsx'), 'utf8')
    expect(flow).not.toMatch(/streakLeaf|streakTree/)
    expect(frames.match(/streakLeaf/g)).toHaveLength(1) // the strip's mark list
    const kit = readFileSync(join(here, 'mockKit.jsx'), 'utf8')
    expect(kit).toMatch(/className="lp-k-brand"><Logo/)
    expect(kit).toMatch(/className="lp-k-brand is-desk"><Logo/)
  })
})
