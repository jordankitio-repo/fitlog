import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

// The opened app (sign-in) must sit under the iPhone's own chrome: status bar,
// Dynamic Island and home indicator stay visible, as on a real iPhone
// (founder rule: a phone mock is a whole iPhone or none).
const css = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const z = (src, sel) => {
  const m = src.match(new RegExp(`\\${sel}\\s*\\{[^}]*z-index:\\s*(\\d+)`))
  if (!m) throw new Error(`no z-index for ${sel}`)
  return Number(m[1])
}

describe('install demo layers', () => {
  const kit = css('./mockKit.css')
  const flow = css('./installFlow.css')
  it('keeps the opened app below the status bar, island and home indicator', () => {
    const open = z(flow, '.lp-w-open')
    expect(open).toBeLessThan(z(kit, '.lp-ios-status'))
    expect(open).toBeLessThan(z(kit, '.lp-ios-island'))
    expect(open).toBeLessThan(z(kit, '.lp-ios-home'))
  })
  it('lays the Home Screen over Safari’s sheets, still under the island and home indicator', () => {
    const home = z(flow, '.lp-w-home')
    expect(home).toBeGreaterThan(z(flow, '.lp-w-sheet'))
    expect(home).toBeGreaterThan(z(flow, '.lp-w-peek'))
    expect(home).toBeLessThan(z(kit, '.lp-ios-island'))
    expect(home).toBeLessThan(z(kit, '.lp-ios-home'))
  })
  it('has one iPhone at every width: no second phone, connector or acting-phone dim', () => {
    expect(flow).not.toMatch(/lp-w-link|lp-w-p[ab]\b|data-act/)
  })
})
