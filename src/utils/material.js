// The page material (design-system B4, Liquid Glass, founder decision
// 2026-12-11). Glass is ONE switch on <html>: `data-material="glass"`. Every
// glass value in index.css lives under that attribute, so removing it renders
// the shipped solid design exactly as before.
//
// The fallback is the attribute removed, never a third look. It is triggered by:
//   - prefers-reduced-transparency: reduce  (Chromium only; WebKit ignores it)
//   - prefers-contrast: more                (Safari / WKWebView honour it: iOS
//                                            Increase Contrast)
// iOS Reduce Transparency has no web signal. The architect ruled a Capacitor
// bridge (UIAccessibility.isReduceTransparencyEnabled) not worth a native
// rebuild for now (architecture-review.md, apple-design §4); it goes to the
// WCAG phase. `nativeReduceTransparency` is the seam it would plug into.
//
// Scope: Today only, for now (B4 "Coach pages are not glass until the founder
// says so"). The Today page turns the switch on while it is the tab on screen
// and off when it is not.

export const MATERIAL_ATTR = 'data-material'
export const GLASS = 'glass'

export const REDUCED_TRANSPARENCY_QUERY = '(prefers-reduced-transparency: reduce)'
export const MORE_CONTRAST_QUERY = '(prefers-contrast: more)'

// Pure: should this page render glass, given the reader's settings?
export function shouldUseGlass({ active = true, reducedTransparency = false, moreContrast = false, nativeReduceTransparency = false } = {}) {
  if (!active) return false
  return !(reducedTransparency || moreContrast || nativeReduceTransparency)
}

// Reads the two media queries. Missing matchMedia (old test env) means no
// preference expressed, so glass.
export function readMaterialPrefs(win = typeof window !== 'undefined' ? window : undefined) {
  const mq = (q) => {
    try { return Boolean(win?.matchMedia?.(q)?.matches) } catch { return false }
  }
  return {
    reducedTransparency: mq(REDUCED_TRANSPARENCY_QUERY),
    moreContrast: mq(MORE_CONTRAST_QUERY),
  }
}

// Writes the switch. Returns the value written ('glass' or null).
export function applyMaterial(on, root = typeof document !== 'undefined' ? document.documentElement : undefined) {
  if (!root) return null
  if (on) { root.setAttribute(MATERIAL_ATTR, GLASS); return GLASS }
  root.removeAttribute(MATERIAL_ATTR)
  return null
}
