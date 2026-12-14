// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { shouldUseGlass, readMaterialPrefs, applyMaterial, MATERIAL_ATTR, shouldReduceTransparency, applyTransparency, initTransparencyWatcher, TRANSPARENCY_ATTR } from './material'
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
    expect(shouldUseGlass({ forcedColors: true })).toBe(false)
    expect(shouldUseGlass({ noBackdrop: true })).toBe(false)
    expect(shouldUseGlass({ nativeReduceTransparency: true })).toBe(false)
  })
})

describe('readMaterialPrefs', () => {
  it('reads all three media queries', () => {
    const win = { matchMedia: (q) => ({ matches: q.includes('contrast') || q.includes('forced') }) }
    expect(readMaterialPrefs(win)).toEqual({ reducedTransparency: false, moreContrast: true, forcedColors: true, noBackdrop: false })
  })
  it('treats a missing matchMedia as no preference', () => {
    expect(readMaterialPrefs({})).toEqual({ reducedTransparency: false, moreContrast: false, forcedColors: false, noBackdrop: false })
  })
})

describe('supportsBackdrop', () => {
  it('accepts the prefixed property alone (Safari 15-17)', () => {
    const win = { CSS: { supports: (p) => p === '-webkit-backdrop-filter' } }
    expect(readMaterialPrefs({ ...win }).noBackdrop).toBe(false)
  })
  it('falls back to solid when neither form is supported', () => {
    const win = { CSS: { supports: () => false } }
    expect(readMaterialPrefs(win).noBackdrop).toBe(true)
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

describe('shouldReduceTransparency (island-glass C1, AC 3)', () => {
  it('is off when every signal is off', () => {
    expect(shouldReduceTransparency()).toBe(false)
    expect(shouldReduceTransparency({})).toBe(false)
  })
  it('is on for each of the four signals', () => {
    expect(shouldReduceTransparency({ reducedTransparency: true })).toBe(true)
    expect(shouldReduceTransparency({ moreContrast: true })).toBe(true)
    expect(shouldReduceTransparency({ forcedColors: true })).toBe(true)
    expect(shouldReduceTransparency({ nativeReduceTransparency: true })).toBe(true)
  })
  it('is never set by missing backdrop-filter support', () => {
    expect(shouldReduceTransparency({ noBackdrop: true })).toBe(false)
    expect(shouldReduceTransparency(readMaterialPrefs({ CSS: { supports: () => false } }))).toBe(false)
  })
})

describe('applyTransparency', () => {
  it('sets and removes data-transparency="reduced"', () => {
    const root = document.createElement('html')
    expect(applyTransparency(true, root)).toBe('reduced')
    expect(root.getAttribute(TRANSPARENCY_ATTR)).toBe('reduced')
    expect(applyTransparency(false, root)).toBe(null)
    expect(root.hasAttribute(TRANSPARENCY_ATTR)).toBe(false)
  })
})

describe('initTransparencyWatcher', () => {
  function fakeWin(matching, { backdrop = true } = {}) {
    const listeners = new Set()
    return {
      listeners,
      fire: () => listeners.forEach(fn => fn()),
      CSS: { supports: () => backdrop },
      matchMedia: (q) => ({
        get matches() { return matching.has(q) },
        addEventListener: (_e, fn) => listeners.add(fn),
        removeEventListener: (_e, fn) => listeners.delete(fn),
      }),
    }
  }

  it('writes the attribute at once, synchronously on init', () => {
    const root = document.createElement('html')
    initTransparencyWatcher({ win: fakeWin(new Set(['(prefers-contrast: more)'])), root })
    expect(root.getAttribute(TRANSPARENCY_ATTR)).toBe('reduced')
  })

  it('main.jsx calls it before the first render', () => {
    const main = readFileSync('src/main.jsx', 'utf8')
    expect(main.indexOf('initTransparencyWatcher(')).toBeGreaterThan(-1)
    expect(main.indexOf('initTransparencyWatcher(')).toBeLessThan(main.indexOf('createRoot('))
  })

  it('leaves it off with no preference, even without backdrop-filter support', () => {
    const root = document.createElement('html')
    initTransparencyWatcher({ win: fakeWin(new Set(), { backdrop: false }), root })
    expect(root.hasAttribute(TRANSPARENCY_ATTR)).toBe(false)
  })

  it('follows a live media-query change, and stops on unsubscribe', () => {
    const on = new Set()
    const win = fakeWin(on)
    const root = document.createElement('html')
    const off = initTransparencyWatcher({ win, root })
    expect(root.hasAttribute(TRANSPARENCY_ATTR)).toBe(false)
    on.add('(prefers-reduced-transparency: reduce)')
    win.fire()
    expect(root.getAttribute(TRANSPARENCY_ATTR)).toBe('reduced')
    on.clear()
    win.fire()
    expect(root.hasAttribute(TRANSPARENCY_ATTR)).toBe(false)
    off()
    expect(win.listeners.size).toBe(0)
  })

  it('follows iOS Reduce Transparency from the native bridge, on any page', () => {
    let push = null
    let stopped = 0
    const watchNative = (cb) => { push = cb; return () => { stopped++ } }
    const root = document.createElement('html')
    const off = initTransparencyWatcher({ win: fakeWin(new Set()), root, watchNative })
    expect(root.hasAttribute(TRANSPARENCY_ATTR)).toBe(false)
    push(true)
    expect(root.getAttribute(TRANSPARENCY_ATTR)).toBe('reduced')
    push(false)
    expect(root.hasAttribute(TRANSPARENCY_ATTR)).toBe(false)
    off()
    expect(stopped).toBe(1)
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
    expect(glassRoute({ path: '/client/abc', role: 'coach' })).toBe(false)
    expect(glassRoute({ path: '/', role: undefined })).toBe(false)
    expect(glassRoute({})).toBe(false)
  })
  it('is glass on the Coach tab for clients only (founder, Coach redesign round 5)', async () => {
    const { glassRoute } = await import('./material')
    for (const path of ['/coach', '/coach/reports', '/reports/abc-123']) {
      expect(glassRoute({ path, role: 'client' })).toBe(true)
      expect(glassRoute({ path, role: 'solo' })).toBe(false)
      expect(glassRoute({ path, role: 'coach' })).toBe(false)
      expect(glassRoute({ path, role: undefined })).toBe(false)
    }
    expect(glassRoute({ path: '/reports', role: 'client' })).toBe(false)
    expect(glassRoute({ path: '/reports/a/b', role: 'client' })).toBe(false)
  })
})
