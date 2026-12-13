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
//                                            utils/nativeTransparency.js)
//
// Scope: Today only, for now (B4 "Coach pages are not glass until the founder
// says so"). The Today page turns the switch on while it is the tab on screen
// and off when it is not.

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
