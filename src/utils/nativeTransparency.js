import { registerPlugin } from '@capacitor/core'
import { isNativeApp } from './platform'

// iOS Reduce Transparency, read from the native shell (AppearancePlugin,
// SceneDelegate.swift). WebKit exposes no web signal for it, so in a browser
// this reports false and never calls back: the media queries in material.js
// are all a browser has.
const Appearance = registerPlugin('Appearance')

// Calls onChange(enabled) once with the current value, then on every change.
// Returns an unsubscribe function. Never throws: an older app build without
// the method simply leaves glass to the media queries.
export function watchNativeReduceTransparency(onChange, { native = isNativeApp(), plugin = Appearance } = {}) {
  if (!native) return () => {}
  let live = true
  let handle = null
  plugin.reduceTransparency?.()
    .then(r => { if (live) onChange(Boolean(r?.enabled)) })
    .catch(() => {})
  Promise.resolve(plugin.addListener?.('reduceTransparencyChange', r => { if (live) onChange(Boolean(r?.enabled)) }))
    .then(h => { if (live) handle = h; else h?.remove?.() })
    .catch(() => {})
  return () => { live = false; handle?.remove?.() }
}
