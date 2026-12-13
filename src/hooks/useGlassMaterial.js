import { useEffect, useState } from 'react'
import {
  applyMaterial, readMaterialPrefs, shouldUseGlass,
  REDUCED_TRANSPARENCY_QUERY, MORE_CONTRAST_QUERY, FORCED_COLORS_QUERY,
} from '../utils/material'
import { watchNativeReduceTransparency } from '../utils/nativeTransparency'

// Turns the glass material on for as long as `active` (the Today tab is on
// screen) and the reader has not asked for less transparency, more contrast or
// forced colours. Follows the OS settings live: flipping Increase Contrast or
// (in the iPhone app) Reduce Transparency while the app is open drops to solid
// at once. Returns whether glass is on, so the page can mount its ambient
// layer only then.
export function useGlassMaterial(active) {
  const [prefs, setPrefs] = useState(() => readMaterialPrefs())
  const [nativeReduceTransparency, setNativeReduceTransparency] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const lists = [REDUCED_TRANSPARENCY_QUERY, MORE_CONTRAST_QUERY, FORCED_COLORS_QUERY].map(q => window.matchMedia(q))
    const update = () => setPrefs(readMaterialPrefs())
    lists.forEach(l => l.addEventListener?.('change', update))
    return () => lists.forEach(l => l.removeEventListener?.('change', update))
  }, [])

  useEffect(() => watchNativeReduceTransparency(setNativeReduceTransparency), [])

  const on = shouldUseGlass({ active, ...prefs, nativeReduceTransparency })
  useEffect(() => {
    applyMaterial(on)
    return () => { applyMaterial(false) }
  }, [on])
  return on
}
