import { FEATURE_SLUGS, featurePath } from '../../pages/featureSlugs'

// ── Analytics containment ───────────────────────────────────────────────────
// (Moved from Landing.jsx unchanged for job #9; the allowlist grew by the four
// public feature pages, nothing else.)
//
// Gardnr is a consumer health app (FTC Health Breach Notification Rule, WA My
// Health My Data). Reporting authenticated paths like /client/<id> or /log to
// an analytics vendor is the GoodRx/BetterHelp fact pattern. Our privacy policy
// states this analytics "does not run on signed-in or health-data routes" — the
// two guards below are what make that sentence true. Do not remove either.
//
// Guard 1 — `route`/`path` on <Analytics>. Mounting the component inside a
// marketing page is NOT sufficient on its own: @vercel/analytics `inject()`
// appends its script to document.head from an effect with no cleanup, so the
// script OUTLIVES this component. Left bare, it keeps auto-tracking history
// changes for the rest of the SPA session — straight into the authenticated
// app. Passing `route` sets `data-disable-auto-track` on the script tag, so it
// never patches the history API and only reports what we explicitly send.
// Each marketing page passes its own path (MarketingAnalytics.jsx), so a pageview records that page.
//
// Guard 2 — `beforeSend`. A path allowlist, applied to every outgoing event, in
// case guard 1 ever regresses. It fails closed: no parseable URL, no send.
export const MARKETING_PATHS = new Set(['/', '/login', ...FEATURE_SLUGS.map(featurePath)])

export function beforeSendMarketingOnly(event) {
  try {
    // NOTE: '/' is also the signed-in dashboard. That is safe only because
    // auto-tracking is off and nothing inside the app calls track() — so no
    // event ever originates there. The paths that carry health data
    // (/log, /profile, /client/<id>) are refused here regardless.
    return MARKETING_PATHS.has(new URL(event.url).pathname) ? event : null
  } catch {
    return null
  }
}

