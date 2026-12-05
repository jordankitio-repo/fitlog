import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { isNativeApp } from '../utils/platform'
import { decideSwUpdate, markAutoReload, readLastAutoReload } from '../utils/swUpdate'

function sessionStore() {
  try { return window.sessionStorage } catch { return null }
}

// Handles a new deploy reaching this browser through the service worker.
//
// Signed in: an in-app "new version available" banner (there's no browser
// refresh button in a standalone PWA). Clicking Update activates the waiting
// service worker and reloads onto the latest deploy.
//
// Signed out (landing, /login, /join, legal pages): the new build is taken
// silently, straight away, or on the next route change if they have typed into
// a form. Without this a returning visitor kept the previous landing until every
// Safari tab was closed. The rules live in utils/swUpdate.js.
//
// Also polls for updates hourly and whenever the app regains focus, so a
// long-open page actually notices a new release.
export default function PWAUpdatePrompt({ signedIn = true }) {
  const { pathname } = useLocation()
  const [showPrompt, setShowPrompt] = useState(false)
  // useRegisterSW captures its callbacks once, on first render, so anything
  // they read that can change lives in a ref.
  const signedInRef = useRef(signedIn)
  const hasTypedRef = useRef(false)
  const deferredRef = useRef(false)
  const updateRef = useRef(null)

  useEffect(() => { signedInRef.current = signedIn }, [signedIn])

  useEffect(() => {
    const onInput = () => { hasTypedRef.current = true }
    document.addEventListener('input', onInput, true)
    return () => document.removeEventListener('input', onInput, true)
  }, [])

  const act = (hasTyped) => {
    const decision = decideSwUpdate({
      signedIn: signedInRef.current,
      needRefresh: true,
      isNative: isNativeApp(),
      hasTyped,
      lastAutoReloadAt: readLastAutoReload(sessionStore()),
    })
    deferredRef.current = decision === 'defer'
    if (decision === 'prompt') setShowPrompt(true)
    if (decision === 'reload') {
      markAutoReload(sessionStore())
      // Activates the waiting worker; its 'controlling' event reloads the page.
      updateRef.current?.(true)
      // If the worker never takes over, nothing reloads: offer the banner so
      // the visitor is not left on the old build with no way forward.
      setTimeout(() => setShowPrompt(true), 5000)
    }
  }

  const { updateServiceWorker } = useRegisterSW({
    onNeedRefresh() { act(hasTypedRef.current) },
    onRegisteredSW(swUrl, registration) {
      if (!registration) return
      const check = () => { registration.update().catch(() => {}) }
      check()                            // immediately on load
      setInterval(check, 30 * 60 * 1000) // every 30 min
      // iOS often resumes a backgrounded PWA without reloading, so re-check
      // whenever the app regains focus or the network comes back.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
      window.addEventListener('focus', check)
      window.addEventListener('online', check)
    },
  })
  useEffect(() => { updateRef.current = updateServiceWorker }, [updateServiceWorker])

  // A deferred update (they had typed) is taken on the next route change: by
  // then they have left the form. Signed in by then, they get the banner.
  useEffect(() => {
    if (deferredRef.current) act(false)
  }, [pathname])

  if (!showPrompt) return null

  return (
    <div
      role="status"
      style={{
        position: 'fixed', left: 12, right: 12, bottom: 12, zIndex: 3000,
        maxWidth: 420, margin: '0 auto',
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius)', padding: '12px 14px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <span style={{ flex: 1, fontSize: 'var(--text-base)', color: 'var(--color-text)' }}>
        A new version of Gardnr is available.
      </span>
      <button
        onClick={() => updateServiceWorker(true)}
        style={{
          background: 'var(--color-primary-fill)', color: 'var(--color-on-primary-fill)', border: 'none',
          borderRadius: 8, padding: '8px 14px', fontWeight: 700, fontSize: 'var(--text-base)', cursor: 'pointer',
        }}
      >
        Update
      </button>
      <button
        onClick={() => setShowPrompt(false)}
        aria-label="Dismiss"
        style={{
          background: 'transparent', color: 'var(--color-muted)', border: 'none',
          cursor: 'pointer', fontSize: 'var(--text-subhead)', lineHeight: 1, padding: '0 4px',
        }}
      >
        ×
      </button>
    </div>
  )
}
