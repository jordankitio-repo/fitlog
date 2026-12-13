// The CSS half of the Today glass upgrade (docs/features/today-glass-upgrade/
// design-spec.md). These are the rules that fail silently: nothing errors when
// a parent of a glass element fades, or when old Safari drops a declaration,
// the blur or the fill just quietly disappears on someone's phone.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const index = readFileSync('src/index.css', 'utf8')
const today = readFileSync('src/pages/today.css', 'utf8')
const all = index + '\n' + today

// Every rule block as { sel, body }, at any nesting depth (media blocks are
// unwrapped; their inner rules are matched like top-level ones).
function rules(css) {
  const out = []
  const re = /([^{}]+)\{([^{}]*)\}/g
  let m
  while ((m = re.exec(css))) out.push({ sel: m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim(), body: m[2] })
  return out
}
const blocks = rules(all)
const bodiesFor = (pred) => blocks.filter(b => pred(b.sel))

describe('backdrop roots (liquid-glass web.md §4)', () => {
  it('the sheet layer never animates, fades, filters or masks: it holds glass panels', () => {
    const layer = bodiesFor(sel => /(^|,)\s*\.sheet-layer(\.[\w-]+)*\s*$/.test(sel.split(',').pop()) && !/\s/.test(sel.trim().replace(/^:root\[[^\]]+\]\s*/, '')))
    expect(layer.length).toBeGreaterThan(0)
    for (const { sel, body } of layer) {
      expect(body, sel).not.toMatch(/animation|opacity|(^|[^-])filter|mask|will-change|clip-path|mix-blend/)
    }
  })

  it('no rule anywhere animates the layer (only its children move)', () => {
    for (const { sel, body } of blocks) {
      if (!/animation/.test(body)) continue
      const last = sel.split(',').map(s => s.trim())
      for (const s of last) expect(s, s).not.toMatch(/\.sheet-layer(\.[\w-]+)*$/)
    }
  })

  it('the scrim is a sibling with its own fade, and dims without blur in glass', () => {
    const glassScrim = bodiesFor(sel => sel === ':root[data-material="glass"] .sheet-scrim')
    expect(glassScrim).toHaveLength(1)
    expect(glassScrim[0].body).toMatch(/background:\s*var\(--glass-scrim\)/)
    expect(glassScrim[0].body).toMatch(/-webkit-backdrop-filter:\s*none/)
    expect(glassScrim[0].body).toMatch(/(^|\s)backdrop-filter:\s*none/)
  })

  it('the old parent-scrim class is gone', () => {
    expect(index).not.toMatch(/\.sheet-backdrop\b/)
  })
})

describe('old Safari (iOS deployment target 15)', () => {
  // Lightning CSS (the build's minifier) merges the two lines into one
  // property and keeps only the later one's form: unprefixed first loses the
  // unprefixed line (no blur in Chromium/Firefox); var() last turns the
  // prefixed line into var() (dropped by old iOS Safari). index.css "Glass
  // blur in the build".
  it('every glass blur: prefixed line first, both lines, the same literal value', () => {
    const glass = blocks.filter(b => /^:root\[data-material="glass"\]/.test(b.sel) && /backdrop-filter:\s*(?!none)/.test(b.body))
    expect(glass.length).toBeGreaterThanOrEqual(6)
    for (const { sel, body } of glass) {
      const w = body.match(/-webkit-backdrop-filter:\s*([^;]+);/)
      const u = body.match(/(^|[\s;])backdrop-filter:\s*([^;]+);/)
      expect(w, `${sel}: no -webkit- line`).not.toBeNull()
      expect(u, `${sel}: no unprefixed line`).not.toBeNull()
      expect(body.indexOf(w[0]), `${sel}: -webkit- must come first`).toBeLessThan(body.indexOf(u[0].trim()))
      expect(w[1].trim(), sel).toBe(u[2].trim())
      expect(w[1], `${sel}: literal, not var()`).not.toMatch(/var\(/)
    }
  })

  it('the new sheet tokens are rgba(), never color-mix() (dropped before Safari 16.2)', () => {
    const tokenLines = all.split('\n').filter(l => /--(glass-sheet[\w-]*|glass-scrim):/.test(l))
    expect(tokenLines.length).toBeGreaterThanOrEqual(14)
    for (const l of tokenLines) {
      expect(l).toMatch(/rgba\(/)
      expect(l).not.toMatch(/color-mix/)
    }
  })

  it('the island has an rgba() fill BEFORE its color-mix() line, in both themes', () => {
    for (const sel of ['.gnav-bottom', ':root[data-theme="light"] .gnav-bottom']) {
      const b = bodiesFor(s => s === sel).find(x => /color-mix/.test(x.body))
      expect(b, sel).toBeTruthy()
      const rgba = b.body.search(/background-color:\s*rgba\(/)
      const mix = b.body.search(/background-color:\s*color-mix\(/)
      expect(rgba, sel).toBeGreaterThan(-1)
      expect(rgba, sel).toBeLessThan(mix)
    }
  })
})

describe('glass only under the switch', () => {
  it('every glass sheet token and panel material sits under :root[data-material="glass"]', () => {
    for (const { sel, body } of blocks) {
      if (/var\(--glass-sheet|var\(--glass-scrim|var\(--radius-sheet|var\(--sheet-inset/.test(body)) {
        for (const s of sel.split(',')) expect(s.trim(), s).toMatch(/^:root\[data-material="glass"\]/)
      }
    }
  })
})

describe('reduced motion', () => {
  it('glass sheets fade instead of cutting, outranking the global zeroing rule', () => {
    const rm = index.slice(index.indexOf('/* Reduced motion (prefers-reduced-motion, or data-motion="reduced")'))
    expect(rm).toMatch(/:root\[data-material="glass"\]:not\(\[data-motion="full"\]\) \.sheet-panel[\s\S]*?animation: sheet-fade-in 180ms ease-out both !important/)
    expect(rm).toMatch(/:root\[data-material="glass"\]\[data-motion="reduced"\] \.sheet-closing \.sheet-panel[\s\S]*?animation: sheet-fade-out 150ms ease-in both !important/)
  })
})

describe('the photo viewer', () => {
  it('sits on the overlay layer, so it is not painted under the sheet that opened it', () => {
    const z = (sel) => Number(bodiesFor(s => s === sel)[0].body.match(/z-index:\s*(\d+)/)[1])
    expect(z('.pp-view')).toBeGreaterThanOrEqual(z('.sheet-layer'))
  })

  it('its glass arrows blur; its close button (over black) does not', () => {
    const arrow = bodiesFor(s => s === ':root[data-material="glass"] .pp-view-arrow')
    expect(arrow).toHaveLength(1)
    expect(arrow[0].body).toMatch(/-webkit-backdrop-filter: blur\(20px\) saturate\(180%\)/)
    expect(all).not.toMatch(/\.pp-view-close[^{]*\{[^}]*backdrop-filter/)
  })
})

describe('the status bar scroll edge (S15)', () => {
  it('is a masked blur with no fill, never rendered without a top safe area', () => {
    const edge = bodiesFor(s => s === ':root[data-material="glass"] .scroll-edge-top')
    expect(edge).toHaveLength(1)
    const b = edge[0].body
    expect(b).not.toMatch(/background/)
    expect(b).toMatch(/max-height:\s*calc\(env\(safe-area-inset-top, 0px\) \* 1000\)/)
    expect(b).toMatch(/-webkit-mask-image/)
    expect(b).not.toMatch(/animation|transition/)
  })
})
