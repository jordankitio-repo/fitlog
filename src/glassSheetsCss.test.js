// The CSS half of the Today glass upgrade (docs/features/today-glass-upgrade/
// design-spec.md). These are the rules that fail silently: nothing errors when
// a parent of a glass element fades, or when old Safari drops a declaration,
// the blur or the fill just quietly disappears on someone's phone.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const index = readFileSync('src/index.css', 'utf8')
const today = readFileSync('src/pages/today.css', 'utf8')
const glass = readFileSync('src/styles/glass.css', 'utf8')
const all = index + '\n' + today + '\n' + glass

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

describe('the island (docs/features/island-glass)', () => {
  const island = blocks.filter(b => b.sel.split(',').some(x => /\.gnav-bottom$/.test(x.trim())))

  it('every island backdrop-filter, none included, is prefixed first with the same value (AC 16)', () => {
    const withBlur = island.filter(b => /backdrop-filter/.test(b.body))
    // base, glass, data-transparency, forced colours
    expect(withBlur.length).toBeGreaterThanOrEqual(4)
    for (const { sel, body } of withBlur) {
      const w = body.match(/-webkit-backdrop-filter:\s*([^;]+);/)
      const u = body.match(/(^|[\s;])backdrop-filter:\s*([^;]+);/)
      expect(w, `${sel}: no -webkit- line`).not.toBeNull()
      expect(u, `${sel}: no unprefixed line`).not.toBeNull()
      expect(body.indexOf(w[0]), `${sel}: -webkit- must come first`).toBeLessThan(body.indexOf(u[0].trim()))
      expect(w[1].trim(), sel).toBe(u[2].trim())
      expect(w[1], `${sel}: literal, not var()`).not.toMatch(/var\(/)
    }
  })

  it('goes opaque on the app-wide signal alone, after the theme and glass rules (C1)', () => {
    const sel = ':root[data-transparency="reduced"] .gnav-bottom'
    const op = bodiesFor(s => s === sel)
    expect(op).toHaveLength(1)
    expect(op[0].body).toMatch(/-webkit-backdrop-filter:\s*none/)
    expect(op[0].body).toMatch(/background-color:\s*var\(--color-surface\)/)
    expect(op[0].body).toMatch(/border-color:\s*var\(--color-border-strong\)/)
    expect(op[0].body).toMatch(/border-top-color:\s*var\(--color-border-strong\)/)
    // Equal specificity (0,3,0): source order must put it last.
    const at = index.indexOf(sel + ' {')
    expect(at).toBeGreaterThan(index.indexOf(':root[data-theme="light"] .gnav-bottom {'))
    expect(at).toBeGreaterThan(index.indexOf(':root[data-material="glass"] .gnav-bottom {'))
    // No media-query copy (it lost to the light theme on specificity).
    expect(index).not.toMatch(/@media \(prefers-reduced-transparency[^{]*\{\s*\.gnav-bottom/)
    expect(index).not.toMatch(/@media \(prefers-contrast[^{]*\{\s*\.gnav-bottom/)
  })

  it('fades its material with the glide, only once live, and never transitions the blur (C2, A-3)', () => {
    // Not on the bare bar: a cold load of Today lands its material while the
    // splash fades out, and the fade ran on past it. NavBar adds .is-live
    // once the lens has glided.
    expect(bodiesFor(s => s === '.gnav-bottom').some(b => /transition/.test(b.body))).toBe(false)
    const live = bodiesFor(s => s === '.gnav-bottom.is-live')
    expect(live).toHaveLength(1)
    const t = live[0].body.match(/transition:([^;]+);/)[1]
    expect(t).toMatch(/background-color 380ms var\(--ease-glide\)/)
    expect(t).toMatch(/border-color 380ms var\(--ease-glide\)/)
    expect(t).toMatch(/box-shadow 380ms var\(--ease-glide\)/)
    for (const b of [...island, ...live]) expect(b.body, b.sel).not.toMatch(/transition[^;]*(filter|all)/)
  })

  it('a hold on a tab shows no link preview, callout or text selection (D-1, C-5)', () => {
    const bar = bodiesFor(s => s === '.gnav-bottom').map(b => b.body).join('\n')
    expect(bar).toMatch(/-webkit-touch-callout:\s*none/)
    expect(bar).toMatch(/-webkit-user-select:\s*none/)
    expect(bar).toMatch(/(^|[\s;])user-select:\s*none/)
    expect(bodiesFor(s => s === '.gnav-tab').map(b => b.body).join('\n')).toMatch(/-webkit-user-drag:\s*none/)
  })

  it('the lens is concentric with the bar: capsules, and no bar padding to break the inset', () => {
    const bar = bodiesFor(s => s === '.gnav-bottom').map(b => b.body).join('\n')
    expect(bar).toMatch(/border-radius:\s*999px/)
    expect(bar).not.toMatch(/(^|[\s;])padding:/)
    expect(bodiesFor(s => s === '.gnav-selector-fill')[0].body).toMatch(/border-radius:\s*999px/)
  })

  it('sets the tab content 1px high, so descenders clear the lens bottom rim (B-2)', () => {
    const tab = bodiesFor(s => s === '.gnav-tab').find(b => /min-height/.test(b.body)).body
    expect(tab).toMatch(/padding: 3px 4px 5px;/)
    expect(tab).toMatch(/min-height: 48px;/)
  })

  it('uses the shadow token and a top-lit edge in glass only (C5)', () => {
    expect(bodiesFor(s => s === '.gnav-bottom').some(b => /box-shadow:\s*var\(--shadow-island\)/.test(b.body))).toBe(true)
    expect((index.match(/--shadow-island:/g) || []).length).toBe(2)
    const top = island.filter(b => /var\(--glass-island-border-top\)/.test(b.body))
    expect(top.map(b => b.sel)).toEqual([':root[data-material="glass"] .gnav-bottom'])
  })

  it('does not scale the press under reduced motion (AC 13)', () => {
    expect(index).toMatch(/:root\[data-motion="reduced"\] \.gnav-tab:active \.gnav-tab-pill \{ transform: none; \}/)
    expect(index).toMatch(/:root:not\(\[data-motion="full"\]\) \.gnav-tab:active \.gnav-tab-pill \{ transform: none; \}/)
  })

  it('C9: the lens is tinted glass with NO backdrop-filter of its own', () => {
    // The island is a Backdrop Root: a blur on the lens would re-blur the bar.
    for (const { sel, body } of blocks) {
      if (/\.gnav-selector/.test(sel)) expect(body, sel).not.toMatch(/backdrop-filter|url\(#/)
      if (/\.gnav-selector/.test(sel)) expect(body, sel).not.toMatch(/gradient\(/)
    }
    // The tint is the fill's ::before layer (crossfaded with the clear glass
    // ::after by opacity, island-touch).
    const fill = bodiesFor(s => s === '.gnav-selector-fill::before')[0].body
    expect(fill).toMatch(/background-color:\s*var\(--island-lens-bg\)/)
    expect(fill).toMatch(/border-top-color:\s*var\(--island-lens-rim-top\)/)
    expect(fill).toMatch(/box-shadow:\s*var\(--island-lens-highlight\), var\(--island-lens-shadow\)/)
  })

  it('C9: eight lens tokens per theme, outside the glass switch, plus the opaque overrides', () => {
    const names = ['bg', 'bg-lift', 'rim', 'rim-top', 'rim-top-lift', 'highlight', 'shadow', 'ink']
    for (const sel of [':root', ':root[data-theme="light"]']) {
      const body = bodiesFor(s => s === sel).map(b => b.body).join('\n')
      for (const n of names) expect(body, `${sel} --island-lens-${n}`).toMatch(new RegExp(`--island-lens-${n}:`))
    }
    for (const { sel, body } of blocks) {
      if (/--island-lens-[\w-]+:/.test(body)) expect(sel).not.toMatch(/data-material/)
    }
    const op = bodiesFor(s => s === ':root[data-transparency="reduced"]')[0].body
    expect(op).toMatch(/--island-lens-bg: #173b24/)
    expect(op).toMatch(/--island-lens-bg-lift: #173b24/)
    expect(op).toMatch(/--island-lens-rim: var\(--color-border-strong\)/)
    expect(bodiesFor(s => s === ':root[data-transparency="reduced"][data-theme="light"]')[0].body).toMatch(/--island-lens-bg: #d0f1dc/)
    expect(index.indexOf(':root[data-transparency="reduced"] {')).toBeGreaterThan(index.indexOf(':root[data-theme="light"] {'))
  })

  it('C9: one active ink rule for both materials; --glass-island-active is retired', () => {
    expect(all).not.toMatch(/--glass-island-active/)
    const ink = blocks.filter(b => /\.gnav-tab\.active\s*$/.test(b.sel) && /(^|[\s;])color:/.test(b.body))
    expect(ink.some(b => /color:\s*var\(--island-lens-ink\)/.test(b.body))).toBe(true)
    // the other one is forced colours' Highlight
    expect(ink.every(b => /var\(--island-lens-ink\)|Highlight/.test(b.body))).toBe(true)
  })

  it('island-touch: a finger anywhere on the bar turns the lens to clear glass and swells it, on `scale`', () => {
    const held = bodiesFor(s => s === '.gnav-bottom.is-pressed .gnav-selector-fill')
    expect(held).toHaveLength(2) // the rule, and its forced-colours twin
    // Its own property, so it composes with the stretch's transform (C-3).
    expect(held[0].body).toMatch(/(^|[\s;])scale: var\(--lens-swell-x, 1\) var\(--lens-swell-y, 1\);/)
    expect(held[0].body).not.toMatch(/transform/)
    expect(held[0].body).toMatch(/transition-duration: 150ms/)
    // Clear glass by crossfade (opacity only, on the compositor): the tint
    // ::before fades out, the clear ::after fades in.
    expect(bodiesFor(s => s === '.gnav-selector-fill::after')[0].body).toMatch(/background-color: var\(--island-lens-clear-bg\)/)
    expect(bodiesFor(s => s === '.gnav-selector-fill::after')[0].body).toMatch(/box-shadow: var\(--island-lens-clear-shadow\)/)
    expect(bodiesFor(s => s === '.gnav-bottom.is-pressed .gnav-selector-fill::before')[0].body).toMatch(/opacity: 0;/)
    expect(bodiesFor(s => s === '.gnav-bottom.is-pressed .gnav-selector-fill::after')[0].body).toMatch(/opacity: 1;/)
    expect(bodiesFor(s => s === '.gnav-selector-fill')[0].body).toMatch(/transition: scale 260ms var\(--ease-glide\)/)
    // No swell under reduced motion, from the OS or the app setting.
    expect(index).toMatch(/:root\[data-motion="reduced"\] \.gnav-bottom\.is-pressed \.gnav-selector-fill \{ scale: none; \}/)
    expect(index).toMatch(/:root:not\(\[data-motion="full"\]\) \.gnav-bottom\.is-pressed \.gnav-selector-fill \{ scale: none; \}/)
  })

  it('island-touch: clear-glass tokens per theme, opaque under Reduce Transparency', () => {
    const names = ['clear-bg', 'clear-rim', 'clear-rim-top', 'clear-shadow']
    for (const sel of [':root', ':root[data-theme="light"]', ':root[data-transparency="reduced"]']) {
      const body = bodiesFor(s => s === sel).map(b => b.body).join('\n')
      for (const n of names) expect(body, `${sel} --island-lens-${n}`).toMatch(new RegExp(`--island-lens-${n}:`))
    }
    const op = bodiesFor(s => s === ':root[data-transparency="reduced"]')[0].body
    expect(op).toMatch(/--island-lens-clear-bg: #173b24/)
    expect(op).toMatch(/--island-lens-clear-shadow: 0 0 #0000/)
    expect(bodiesFor(s => s === ':root[data-transparency="reduced"][data-theme="light"]')[0].body).toMatch(/--island-lens-clear-bg: #d0f1dc/)
  })

  it('island-touch: the bar takes the drag and does not clip the swell; the page keeps its scroll', () => {
    const bar = bodiesFor(s => s === '.gnav-bottom').map(b => b.body).join('\n')
    expect(bar).toMatch(/touch-action: none/)
    expect(bar).not.toMatch(/overflow:\s*hidden/)
    // touch-action: none on the bar only
    for (const { sel, body } of blocks) {
      if (/touch-action:\s*none/.test(body) && /gnav/.test(sel)) expect(sel).toBe('.gnav-bottom')
    }
  })

  it('island-touch: the held glyph holds still, with no :has() anywhere on the island (iOS 15)', () => {
    expect(index.match(/\.gnav-tab\.active:active \.gnav-tab-pill \{ transform: none; \}/g)).toHaveLength(1)
    expect(index).toMatch(/\.gnav-bottom\.is-dragging \.gnav-tab:active \.gnav-tab-pill \{ transform: none; \}/)
    for (const { sel } of blocks) if (/gnav/.test(sel)) expect(sel).not.toMatch(/:has\(/)
  })

  it('the stretch is shape only: 18% peak, settled by 60%, no colour in travel (Q7, C-4)', () => {
    const kf = index.match(/@keyframes gnav-lens-stretch \{([\s\S]*?)\n\}/)[1]
    expect(kf).toMatch(/18%\s*\{ transform: scaleX\(1\.10\); \}/)
    expect(kf).toMatch(/60%, 100% \{ transform: scaleX\(1\); \}/)
    expect(kf).not.toMatch(/color/)
  })

  it('forced colours keeps the lens Canvas through the stretch, and beats the opaque bar rule (C-1, C-6)', () => {
    const fc = index.match(/@media \(forced-colors: active\) \{([\s\S]*?)\n\}/)[1]
    // The keyframes carry no colour, so nothing paints the lens green mid-glide.
    expect(index.match(/@keyframes gnav-lens-stretch \{([\s\S]*?)\n\}/)[1]).not.toMatch(/background|border|color/)
    expect(fc).toMatch(/\.gnav-selector-fill::before \{[^}]*forced-color-adjust: none;[^}]*background: Canvas;/)
    expect(fc).toMatch(/\.gnav-selector-fill::after \{ display: none; \}/)
    // data-transparency is always "reduced" under forced colours: (0,3,0), later in source.
    expect(fc).toMatch(/\.gnav-bottom,\s*:root\[data-transparency="reduced"\] \.gnav-bottom \{/)
    expect(index.indexOf('@media (forced-colors: active) {')).toBeGreaterThan(index.indexOf(':root[data-transparency="reduced"] .gnav-bottom {'))
  })

  it('the light lens rim is a white lit edge, like every other light glass edge (B-1)', () => {
    const light = bodiesFor(s => s === ':root[data-theme="light"]').map(b => b.body).join('\n')
    expect(light).toMatch(/--island-lens-rim: rgba\(255, 255, 255, 0\.60\);/)
  })

  it('keeps the global link hover rules off the tabs, at their old specificity', () => {
    // iOS keeps :hover on the last tapped element; these rules would stick to
    // the tab just tapped and override its colour timing and glass ink.
    expect(index).toMatch(/\ba:where\(:not\(\.gnav-tab\)\):hover \{/)
    expect(index).toMatch(/\bnav a:where\(:not\(\.gnav-tab\)\):hover \{/)
    expect(index).not.toMatch(/(^|\n)a:hover \{/)
    expect(index).not.toMatch(/(^|\n)nav a:hover \{/)
  })

  it('stretches only the lens fill, and never under reduced motion (Q2)', () => {
    expect(bodiesFor(s => s === '.gnav-selector-fill.is-stretching')[0].body).toMatch(/animation: gnav-lens-stretch 380ms/)
    expect(index).toMatch(/:root\[data-motion="reduced"\] \.gnav-selector-fill\.is-stretching \{ animation: none; \}/)
    expect(index).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*:root:not\(\[data-motion="full"\]\) \.gnav-selector-fill\.is-stretching \{ animation: none; \}/)
    for (const b of blocks) {
      if (/gnav-lens-stretch/.test(b.body)) expect(b.sel).toMatch(/\.gnav-selector-fill/)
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
