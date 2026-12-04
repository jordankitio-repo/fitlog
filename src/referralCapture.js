// Runs before everything else (first import in main.jsx), so a `?ref=` code is
// stored and stripped from the address bar before Sentry records the page-load
// URL or React renders. The iOS shell never receives referral links.
import { captureReferral } from './utils/referral'
import { isNativeApp } from './utils/platform'

if (!isNativeApp()) captureReferral()
