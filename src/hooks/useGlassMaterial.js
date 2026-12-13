import { useEffect, useState } from 'react'
import {
  applyMaterial, readMaterialPrefs, shouldUseGlass,
  REDUCED_TRANSPARENCY_QUERY, MORE_CONTRAST_QUERY,
} from '../utils/material'
import { watchNativeReduceTransparency } from '../utils/nativeReduceTransparency'

// Turns the glass material on for as long as `active` (a glass route is on
// screen) and the reader has not asked for less transparency or more
// contrast. Follows the OS settings live: flipping Increase Contrast while the
// app is open drops to solid at once. Returns whether glass is on, so the page
// can mount its ambient layer only then. One caller: the App shell.
export function useGlassMaterial(active) {
  const [prefs, setPrefs] = useState(() => readMaterialPrefs())

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const lists = [REDUCED_TRANSPARENCY_QUERY, MORE_CONTRAST_QUERY].map(q => window.matchMedia(q))
    const update = () => setPrefs(readMaterialPrefs())
    lists.forEach(l => l.addEventListener?.('change', update))
    return () => lists.forEach(l => l.removeEventListener?.('change', update))
  }, [])

  // iOS Reduce Transparency comes from the native shell, not a media query.
  const [nativeReduceTransparency, setNativeRT] = useState(false)
  useEffect(() => watchNativeReduceTransparency(setNativeRT), [])

  const on = shouldUseGlass({ active, ...prefs, nativeReduceTransparency })
  useEffect(() => {
    applyMaterial(on)
    return () => { applyMaterial(false) }
  }, [on])
  return on
}
