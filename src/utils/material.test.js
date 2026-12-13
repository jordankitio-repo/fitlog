// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { shouldUseGlass, readMaterialPrefs, applyMaterial, MATERIAL_ATTR } from './material'
import { useGlassMaterial } from '../hooks/useGlassMaterial'

describe('shouldUseGlass (B4 fallback)', () => {
  it('is glass by default on an active page', () => {
    expect(shouldUseGlass({ active: true })).toBe(true)
  })
  it('is solid when the page is not on screen', () => {
    expect(shouldUseGlass({ active: false })).toBe(false)
  })
  it('falls back to solid for each trigger', () => {
    expect(shouldUseGlass({ reducedTransparency: true })).toBe(false)
    expect(shouldUseGlass({ moreContrast: true })).toBe(false)
    expect(shouldUseGlass({ nativeReduceTransparency: true })).toBe(false)
  })
})

describe('readMaterialPrefs', () => {
  it('reads both media queries', () => {
    const win = { matchMedia: (q) => ({ matches: q.includes('contrast') }) }
    expect(readMaterialPrefs(win)).toEqual({ reducedTransparency: false, moreContrast: true })
  })
  it('treats a missing matchMedia as no preference', () => {
    expect(readMaterialPrefs({})).toEqual({ reducedTransparency: false, moreContrast: false })
  })
})

describe('applyMaterial', () => {
  it('sets and removes the attribute', () => {
    const root = document.createElement('html')
    applyMaterial(true, root)
    expect(root.getAttribute(MATERIAL_ATTR)).toBe('glass')
    applyMaterial(false, root)
    expect(root.hasAttribute(MATERIAL_ATTR)).toBe(false)
  })
})

// A minimal renderHook: React's own root and act, as the repo's other
// component tests do (no Testing Library here).
function renderHook(hook, { initialProps } = {}) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const result = { current: undefined }
  const host = document.createElement('div')
  const root = createRoot(host)
  function Probe(props) { result.current = hook(props); return null }
  act(() => root.render(createElement(Probe, initialProps)))
  return {
    result,
    rerender: (props) => act(() => root.render(createElement(Probe, props))),
    unmount: () => act(() => root.unmount()),
  }
}

describe('useGlassMaterial', () => {
  const realMM = window.matchMedia
  afterEach(() => { window.matchMedia = realMM; document.documentElement.removeAttribute(MATERIAL_ATTR) })

  function mockMM(matching) {
    const listeners = []
    window.matchMedia = vi.fn((q) => ({
      get matches() { return matching.has(q) },
      addEventListener: (_e, fn) => listeners.push(fn),
      removeEventListener: () => {},
    }))
    return { fire: () => listeners.forEach(fn => fn()) }
  }

  it('puts glass on <html> while active and takes it off when inactive', () => {
    mockMM(new Set())
    const { rerender, unmount } = renderHook(({ a }) => useGlassMaterial(a), { initialProps: { a: true } })
    expect(document.documentElement.getAttribute(MATERIAL_ATTR)).toBe('glass')
    rerender({ a: false })
    expect(document.documentElement.hasAttribute(MATERIAL_ATTR)).toBe(false)
    rerender({ a: true })
    unmount()
    expect(document.documentElement.hasAttribute(MATERIAL_ATTR)).toBe(false)
  })

  it('renders solid under Increase Contrast, and follows a live change', () => {
    const on = new Set(['(prefers-contrast: more)'])
    const mm = mockMM(on)
    const { result } = renderHook(() => useGlassMaterial(true))
    expect(result.current).toBe(false)
    expect(document.documentElement.hasAttribute(MATERIAL_ATTR)).toBe(false)
    on.clear()
    act(() => mm.fire())
    expect(result.current).toBe(true)
    expect(document.documentElement.getAttribute(MATERIAL_ATTR)).toBe('glass')
  })

  it('renders solid under reduced transparency', () => {
    mockMM(new Set(['(prefers-reduced-transparency: reduce)']))
    const { result } = renderHook(() => useGlassMaterial(true))
    expect(result.current).toBe(false)
  })
})

describe('glassRoute (one glass owner, App.jsx)', () => {
  it('is glass on Today and Progress for a client and a solo user', async () => {
    const { glassRoute } = await import('./material')
    for (const role of ['client', 'solo']) {
      expect(glassRoute({ path: '/', role })).toBe(true)
      expect(glassRoute({ path: '/log', role })).toBe(true)
    }
  })
  it('keeps the coach roster on / solid (B4: coach pages are not glass)', async () => {
    const { glassRoute } = await import('./material')
    expect(glassRoute({ path: '/', role: 'coach' })).toBe(false)
    expect(glassRoute({ path: '/log', role: 'coach' })).toBe(false)
  })
  it('is solid everywhere else, and with no role (landing, loading)', async () => {
    const { glassRoute } = await import('./material')
    expect(glassRoute({ path: '/profile', role: 'client' })).toBe(false)
    expect(glassRoute({ path: '/coach', role: 'client' })).toBe(false)
    expect(glassRoute({ path: '/client/abc', role: 'coach' })).toBe(false)
    expect(glassRoute({ path: '/', role: undefined })).toBe(false)
    expect(glassRoute({})).toBe(false)
  })
})
