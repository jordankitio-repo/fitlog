// iOS Reduce Transparency, read from the native shell (AppearancePlugin in
// SceneDelegate.swift). WKWebView exposes no web signal for it, so the
// prefers-reduced-transparency query in material.js never fires on iPhone.
// This feeds `nativeReduceTransparency` in shouldUseGlass.
//
// A no-op in every browser and installed PWA: there the media query is the
// only signal we have.
import { registerPlugin } from '@capacitor/core'
import { isNativeApp } from './platform'

const Appearance = registerPlugin('Appearance')

// Calls onChange(enabled) once with the current setting, then on every change.
// Returns an unsubscribe. `native` and `plugin` are injectable for tests.
export function watchNativeReduceTransparency(onChange, { native = isNativeApp(), plugin = Appearance } = {}) {
  if (!native) return () => {}
  let stopped = false
  let handle = null
  const emit = (data) => { if (!stopped) onChange(Boolean(data?.enabled)) }

  Promise.resolve()
    .then(() => plugin.getReduceTransparency())
    .then(emit)
    .catch(() => {}) // an older app build without the method: stay on glass
  Promise.resolve()
    .then(() => plugin.addListener('reduceTransparencyChange', emit))
    .then((h) => { if (stopped) h?.remove?.(); else handle = h })
    .catch(() => {})

  return () => {
    stopped = true
    handle?.remove?.()
  }
}
