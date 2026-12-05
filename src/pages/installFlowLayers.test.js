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
})
