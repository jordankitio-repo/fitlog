import { useEffect, useState } from 'react'

// Is the on-screen keyboard (probably) up? For the pinned Saved meals / Log
// food bar on Today, which must hide while it is (architecture-review §5.3):
// in WKWebView and iOS Safari a fixed bottom element rides up on the keyboard.
// There is no @capacitor/keyboard plugin, so two web signals:
//   1. focus on a text-like field (the reliable one on iOS), and
//   2. the visual viewport shrinking by more than 150px (Android Chrome).
// Fields inside a dialog do not count: a sheet already covers the bar.
const TEXT_TYPES = new Set(['text', 'search', 'email', 'number', 'tel', 'url', 'password', ''])

export function isTextField(el) {
  if (!el || el.closest?.('[role="dialog"]')) return false
  if (el.tagName === 'TEXTAREA' || el.isContentEditable) return true
  return el.tagName === 'INPUT' && TEXT_TYPES.has((el.getAttribute('type') || '').toLowerCase())
}

export function useKeyboardOpen() {
  const [focused, setFocused] = useState(false)
  const [shrunk, setShrunk] = useState(false)
  useEffect(() => {
    const onIn = (e) => setFocused(isTextField(e.target))
    const onOut = () => setFocused(false)
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    const vv = window.visualViewport
    const onResize = () => setShrunk(vv.height < window.innerHeight - 150)
    vv?.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
      vv?.removeEventListener('resize', onResize)
    }
  }, [])
  return focused || shrunk
}
