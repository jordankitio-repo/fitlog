// First: referral capture strips `?ref=` before Sentry and React load (ES
// modules evaluate in import order). docs/features/referral-tracking/design.md D11.
import './referralCapture'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/glass.css'
import { Sentry } from './sentry'
import App from './App.jsx'
import { initThemeWatcher } from './utils/theme'
import { initMotion } from './utils/motion'
import { initSystemTextScale, initTextScale } from './utils/textScale'
import { initIosInputZoomGuard } from './utils/iosInputZoom'
import { initTransparencyWatcher } from './utils/material'
import { watchNativeReduceTransparency } from './utils/nativeReduceTransparency'
import { isNativeApp } from './utils/platform'
import { SplashScreen } from '@capacitor/splash-screen'

// The native shell scrolls differently from a browser: the body must not
// scroll or the fixed tab bar drifts with the content. See `.native-app` in
// index.css. Set before render so the shell is never painted scrollable.
if (isNativeApp()) document.documentElement.classList.add('native-app')

// iOS's launch screen stays up (capacitor.config.json: launchAutoHide false)
// until the page has painted its own splash, which is the same picture. Taken
// down sooner, the web view's first, empty frame showed between the two and
// the mark blinked out and back. Two frames: the second runs after a paint.
if (isNativeApp()) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    SplashScreen.hide({ fadeOutDuration: 0 }).catch(() => {})
  }))
}

initThemeWatcher()
// The inline script in index.html has already applied all three before first
// paint. These re-apply from the same storage and, for theme and motion,
// subscribe to the OS setting so a change there lands without a reload.
initMotion()
initTextScale()
initSystemTextScale()
initIosInputZoomGuard()
// The app-wide Reduce Transparency / Increase Contrast signal the island reads
// (island-glass C1). Before render, so the bar is never painted translucent
// for a reader who asked for opaque.
initTransparencyWatcher({ watchNative: watchNativeReduceTransparency })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Sentry.ErrorBoundary
      fallback={
        <p style={{ padding: 24, textAlign: 'center', color: 'var(--color-muted)' }}>
          Something went wrong. Please refresh the page.
        </p>
      }
    >
      <App />
    </Sentry.ErrorBoundary>
  </StrictMode>,
)
