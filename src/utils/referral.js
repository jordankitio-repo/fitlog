// Referral tracking, browser side (docs/features/referral-tracking/design.md).
//
// A coach's link is `${origin}/?ref=<code>`. Whoever opens it gets the code
// stored here, in this browser, for 30 days (the most recent link wins), and
// the `ref` parameter is stripped from the address bar before React or Sentry
// load (src/referralCapture.js). A coach signup within the window sends the
// code as one more signup-metadata field; handle_new_user records the
// attribution server-side. Any signup clears it.
//
// Every function takes its browser dependencies as arguments with defaults,
// so the rules are unit-tested without a DOM. Storage can be missing or throw
// (private mode, blocked site data): that always means "no code", never an
// exception.

export const REFERRAL_STORAGE_KEY = 'gardnr.referral'
export const REFERRAL_TTL_MS = 30 * 24 * 60 * 60 * 1000
// Lowercase Crockford base32, 10 characters. Same as the SQL check.
export const REFERRAL_CODE_PATTERN = /^[0-9a-hjkmnp-tv-z]{10}$/

function defaultStorage() {
  try { return typeof window !== 'undefined' ? window.localStorage : null } catch { return null }
}

export function normalizeReferralCode(raw) {
  if (typeof raw !== 'string') return null
  const code = raw.trim().toLowerCase()
  return REFERRAL_CODE_PATTERN.test(code) ? code : null
}

// Reads `ref` from the URL. A valid code overwrites whatever is stored (most
// recent wins, and reopening the same link restarts the window). A malformed
// one is ignored and does not overwrite a valid stored code. Either way `ref`
// is removed from the URL, keeping every other parameter and the hash.
export function captureReferral({
  location = typeof window !== 'undefined' ? window.location : null,
  history = typeof window !== 'undefined' ? window.history : null,
  storage = defaultStorage(),
  now = Date.now(),
} = {}) {
  if (!location) return
  let url
  try { url = new URL(location.href) } catch { return }
  if (!url.searchParams.has('ref')) return

  const code = normalizeReferralCode(url.searchParams.get('ref'))
  if (code) {
    try { storage?.setItem(REFERRAL_STORAGE_KEY, JSON.stringify({ code, at: now })) } catch { /* blocked */ }
  }

  url.searchParams.delete('ref')
  try {
    history?.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`)
  } catch { /* noop */ }
}

// The stored code while it is under 30 days old; otherwise removes it and
// returns null.
export function readReferral({ storage = defaultStorage(), now = Date.now() } = {}) {
  let raw
  try { raw = storage?.getItem(REFERRAL_STORAGE_KEY) ?? null } catch { return null }
  if (raw == null) return null
  let parsed
  try { parsed = JSON.parse(raw) } catch { parsed = null }
  const code = normalizeReferralCode(parsed?.code)
  const at = Number(parsed?.at)
  if (code && Number.isFinite(at) && now - at < REFERRAL_TTL_MS) return code
  clearReferral({ storage })
  return null
}

export function clearReferral({ storage = defaultStorage() } = {}) {
  try { storage?.removeItem(REFERRAL_STORAGE_KEY) } catch { /* blocked */ }
}

// Signup metadata for auth.signUp. The code rides along only on a coach
// signup: a solo signup never carries one (AC 9).
export function buildSignupMetadata({ role, fullName, ref }) {
  const data = { role, full_name: fullName }
  if (role === 'coach' && ref) data.ref = ref
  return data
}

export function referralLink(origin, code) {
  return `${origin}/?ref=${code}`
}
