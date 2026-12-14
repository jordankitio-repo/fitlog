// The page material (design-system B4, Liquid Glass, founder decision
// 2026-12-11). Glass is ONE switch on <html>: `data-material="glass"`. Every
// glass value in index.css lives under that attribute, so removing it renders
// the shipped solid design exactly as before.
//
// The fallback is the attribute removed, never a third look. It is triggered by:
//   - prefers-reduced-transparency: reduce  (Chromium only; WebKit ignores it)
//   - prefers-contrast: more                (Safari / WKWebView honour it: iOS
//                                            Increase Contrast)
//   - forced-colors: active                 (Windows high contrast; the UA
//                                            keeps our alpha and our blur, so
//                                            glass must step aside itself)
//   - no backdrop-filter support            (glass bars would be bare tint)
//   - iOS Reduce Transparency, in the app   (no web signal exists; read from
//                                            AppearancePlugin through
//                                            utils/nativeReduceTransparency.js)
//
// Scope: the client and solo tab pages, Today (/log) and Progress (/). B4:
// "Coach pages are not glass until the founder says so", and `/` is the
// coach's roster for a coach, so the role is part of the test. ONE owner
// turns the switch: the App shell (App.jsx), from `glassRoute`, so two kept
// tabs never hand the attribute to each other.

export const MATERIAL_ATTR = 'data-material'
export const GLASS = 'glass'

export const REDUCED_TRANSPARENCY_QUERY = '(prefers-reduced-transparency: reduce)'
export const MORE_CONTRAST_QUERY = '(prefers-contrast: more)'
export const FORCED_COLORS_QUERY = '(forced-colors: active)'

// Pure: should this page render glass, given the reader's settings?
export function shouldUseGlass({ active = true, reducedTransparency = false, moreContrast = false, forcedColors = false, noBackdrop = false, nativeReduceTransparency = false } = {}) {
  if (!active) return false
  return !(reducedTransparency || moreContrast || forcedColors || noBackdrop || nativeReduceTransparency)
}

// Reads the three media queries. Missing matchMedia (old test env) means no
// preference expressed, so glass.
export function readMaterialPrefs(win = typeof window !== 'undefined' ? window : undefined) {
  const mq = (q) => {
    try { return Boolean(win?.matchMedia?.(q)?.matches) } catch { return false }
  }
  return {
    reducedTransparency: mq(REDUCED_TRANSPARENCY_QUERY),
    moreContrast: mq(MORE_CONTRAST_QUERY),
    forcedColors: mq(FORCED_COLORS_QUERY),
    noBackdrop: !supportsBackdrop(win),
  }
}

// backdrop-filter, prefixed or not. No CSS.supports (old test env) counts as
// supported, so tests and SSR keep the default.
export function supportsBackdrop(win) {
  const supports = win?.CSS?.supports
  if (typeof supports !== 'function') return true
  try {
    return supports.call(win.CSS, 'backdrop-filter', 'blur(1px)') || supports.call(win.CSS, '-webkit-backdrop-filter', 'blur(1px)')
  } catch { return true }
}

// Writes the switch. Returns the value written ('glass' or null).
export function applyMaterial(on, root = typeof document !== 'undefined' ? document.documentElement : undefined) {
  if (!root) return null
  if (on) { root.setAttribute(MATERIAL_ATTR, GLASS); return GLASS }
  root.removeAttribute(MATERIAL_ATTR)
  return null
}

// Whether the glass switch is on right now. For components that change
// BEHAVIOUR with the material (a dialog kept on screen for a glass-only exit),
// not for styling: styling reads the attribute in CSS.
export function isGlassOn(root = typeof document !== 'undefined' ? document.documentElement : undefined) {
  return root?.getAttribute?.(MATERIAL_ATTR) === GLASS
}

// ---- The app-wide transparency signal (island-glass C1) -------------------
// `data-material` is per page (Today only). `data-transparency="reduced"` is
// app-wide: it is how chrome that is on screen on EVERY page (the island)
// hears that the reader asked for less transparency or more contrast, on
// Progress, Coach and Profile as well as on Today. CSS keys the opaque
// island on this attribute alone (no media-query copy: it lost to the light
// theme rule on specificity, island-glass/spec.md change 1).
export const TRANSPARENCY_ATTR = 'data-transparency'
export const REDUCED = 'reduced'

// Pure: is the reader asking for opaque chrome? The same four signals that
// turn the page glass off. Missing backdrop-filter support is deliberately
// NOT one of them: that is a browser limit, not a reader's preference, and
// the island's fill already carries legibility without the blur.
export function shouldReduceTransparency({ reducedTransparency = false, moreContrast = false, forcedColors = false, nativeReduceTransparency = false } = {}) {
  return Boolean(reducedTransparency || moreContrast || forcedColors || nativeReduceTransparency)
}

// Writes the signal. Returns the value written ('reduced' or null).
export function applyTransparency(reduced, root = typeof document !== 'undefined' ? document.documentElement : undefined) {
  if (!root) return null
  if (reduced) { root.setAttribute(TRANSPARENCY_ATTR, REDUCED); return REDUCED }
  root.removeAttribute(TRANSPARENCY_ATTR)
  return null
}

// Mounted once, in main.jsx before the first render, so the island is never
// painted translucent for a reader who asked for opaque (iOS Reduce
// Transparency is the exception: it arrives from the native bridge a tick
// after start-up, there is no synchronous way to read it). Follows the media
// queries and the native setting live. Returns an unsubscribe function.
export function initTransparencyWatcher({
  win = typeof window !== 'undefined' ? window : undefined,
  root = typeof document !== 'undefined' ? document.documentElement : undefined,
  watchNative,
} = {}) {
  let native = false
  const write = () => applyTransparency(shouldReduceTransparency({ ...readMaterialPrefs(win), nativeReduceTransparency: native }), root)
  write()
  const lists = win?.matchMedia
    ? [REDUCED_TRANSPARENCY_QUERY, MORE_CONTRAST_QUERY, FORCED_COLORS_QUERY].map(q => { try { return win.matchMedia(q) } catch { return null } }).filter(Boolean)
    : []
  lists.forEach(l => l.addEventListener?.('change', write))
  const stopNative = watchNative ? watchNative((on) => { native = on; write() }) : () => {}
  return () => {
    lists.forEach(l => l.removeEventListener?.('change', write))
    stopNative?.()
  }
}

// Pure: does this route render on glass? Today and Progress for the tracked
// roles, and the Coach tab for clients (founder, Coach redesign round 5:
// "glass on the Coach tab, for clients only"). A coach on `/` is the roster
// (solid). No role (no profile yet, or signed out on the landing) is never
// glass. The Coach tab is mounted at /coach, /coach/reports (the archive up)
// and /reports/:id (a report from a link), and all three are the same page.
export const GLASS_PATHS = ['/', '/log']
export function isCoachTabPath(path = '') {
  return path === '/coach' || path === '/coach/reports' || /^\/reports\/[^/]+$/.test(path)
}
export function glassRoute({ path, role } = {}) {
  if (!role || role === 'coach') return false
  if (isCoachTabPath(path)) return role === 'client'
  return GLASS_PATHS.includes(path)
}
