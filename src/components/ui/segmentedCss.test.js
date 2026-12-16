// The CSS half of the glass toggles (glass-toggles spec). These fail
// silently in a browser, so they are pinned here.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const seg = strip(readFileSync('src/components/ui/segmented.css', 'utf8'))
const sw = strip(readFileSync('src/components/ui/switch.css', 'utf8'))
const index = readFileSync('src/index.css', 'utf8')

describe('segmented.css', () => {
  it('no :has() (iOS 15) and no backdrop-filter (the track sits in a card)', () => {
    expect(seg + sw).not.toMatch(/:has\(/)
    expect(seg).not.toMatch(/backdrop-filter/)
  })

  it('the switch knob turns to clear glass while a finger is on it, by an opacity crossfade', () => {
    expect(sw).toMatch(/\.ds-switch\.is-pressed \.ds-switch-knob \{ scale: 1\.5;/)
    expect(sw).toMatch(/\.ds-switch\.is-pressed \.ds-switch-knob::before \{ opacity: 0;/)
    expect(sw).toMatch(/\.ds-switch\.is-pressed \.ds-switch-knob::after \{ opacity: 1;/)
    // nothing on the switch needs :active (the iPhone's web view rarely applies it to a tap)
    expect(sw).not.toMatch(/:active/)
  })

  it('reuses the island stretch keyframe, which still exists, and never redefines it', () => {
    expect(seg).toMatch(/\.seg-lens-fill\.is-stretching \{ animation: gnav-lens-stretch 380ms ease-in-out; \}/)
    expect(index).toMatch(/@keyframes gnav-lens-stretch/)
    expect(seg + sw).not.toMatch(/@keyframes/)
  })

  it('never touches the island: no gnav selector and no island token is set', () => {
    expect(seg + sw).not.toMatch(/\.gnav/)
    expect(seg + sw).not.toMatch(/--island-[\w-]+\s*:/)
  })

  it('a finger on the track swells the lens and crossfades it to clear glass (opacity only)', () => {
    expect(seg).toMatch(/\.seg\.is-pressed \.seg-lens-fill \{[^}]*scale: var\(--seg-swell-x, 1\) var\(--seg-swell-y, 1\)/)
    expect(seg).toMatch(/\.seg\.is-pressed \.seg-lens-fill::before \{ opacity: 0;/)
    expect(seg).toMatch(/\.seg\.is-pressed \.seg-lens-fill::after \{ opacity: 1;/)
    expect(seg).toMatch(/\.seg\.is-dragging \.seg-lens \{ transition: none; \}/)
  })

  it('Reduce Motion: no stretch and no lift scale, by both the media query and the override', () => {
    for (const root of [':root:not\\(\\[data-motion="full"\\]\\)', ':root\\[data-motion="reduced"\\]']) {
      expect(seg).toMatch(new RegExp(`${root} \\.seg-lens-fill\\.is-stretching \\{ animation: none; \\}`))
      expect(seg).toMatch(new RegExp(`${root} \\.seg\\.is-pressed \\.seg-lens-fill \\{ scale: none; \\}`))
      expect(sw).toMatch(new RegExp(`${root} \\.ds-switch\\.is-pressed \\.ds-switch-knob \\{ scale: none; \\}`))
    }
  })

  it('Reduce Transparency: opaque lens, muted rims, no highlight or shadow, a bordered track', () => {
    const block = seg.match(/:root\[data-transparency="reduced"\],\s*:root\[data-transparency="reduced"\]\[data-material\] \{([^}]*)\}/)[1]
    expect(block).toMatch(/--seg-lens-bg: #353535/)
    expect(block).toMatch(/--seg-lens-rim: var\(--color-muted\)/)
    expect(block).toMatch(/--seg-lens-highlight: 0 0 #0000/)
    expect(block).toMatch(/--seg-lens-shadow: 0 0 #0000/)
    expect(block).not.toMatch(/rgba/)
    expect(seg).toMatch(/:root\[data-transparency="reduced"\] \.seg \{ border: 1px solid var\(--color-border-strong\); \}/)
  })

  it('forced colours: a Highlight ring on Canvas', () => {
    const fc = seg.slice(seg.indexOf('@media (forced-colors: active)'))
    expect(fc).toMatch(/forced-color-adjust: none/)
    expect(fc).toMatch(/box-shadow: inset 0 0 0 2px Highlight/)
  })

  it('the replaced rules are gone from index.css', () => {
    expect(index).not.toMatch(/\.trend-ranges\s*(button)?\s*\{/)
    expect(index).not.toMatch(/\.pp-view-switch[^{]*\{/)
  })
})
