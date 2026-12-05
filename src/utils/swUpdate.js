// What to do when the service worker reports a new build (or first install).
//
// Signed in: show the "new version available" prompt, as before. Reloading
// under someone half-way through a log would lose it, so they choose when.
//
// Signed out (landing, /login, /join, legal pages): take the new build without
// asking. A visitor has nothing to lose, and the prompt-only behaviour meant a
// returning visitor kept seeing the previous landing until every Safari tab was
// closed (the waiting worker never activates on its own in 'prompt' mode).
// Two exceptions keep that safe:
//   - they have typed into a field (the /join or /login form): wait for their
//     next route change instead of wiping what they typed;
//   - we already reloaded for an update moments ago: show the prompt rather
//     than reload again, so a worker that fails to take over can never loop.
//
// The native app ships its web bundle inside the binary and never uses the
// service worker; if one ever reports in there, it gets the prompt, unchanged.

export const AUTO_RELOAD_KEY = 'gardnr-sw-auto-reload-at'
// Long enough to cover a reload and the new worker's update check after it.
export const AUTO_RELOAD_GUARD_MS = 60 * 1000

/**
 * @returns {'none' | 'prompt' | 'reload' | 'defer'}
 *   none   nothing to do (no new build, or first install: offline-ready)
 *   prompt show the update banner
 *   reload activate the new worker and reload now
 *   defer  reload on the next route change
 */
export function decideSwUpdate({
  signedIn,
  needRefresh,
  isNative = false,
  hasTyped = false,
  lastAutoReloadAt = null,
  now = Date.now(),
}) {
  // offlineReady alone (first install) needs nothing: the page already IS the
  // build the worker just cached.
  if (!needRefresh) return 'none'
  if (signedIn || isNative) return 'prompt'
  const recentlyReloaded =
    Number.isFinite(lastAutoReloadAt) && now - lastAutoReloadAt >= 0 && now - lastAutoReloadAt < AUTO_RELOAD_GUARD_MS
  if (recentlyReloaded) return 'prompt'
  return hasTyped ? 'defer' : 'reload'
}

// sessionStorage can throw (private mode, blocked storage). Unreadable means
// "no record", which is safe: the worst case is the prompt never shows as a
// fallback, and a working worker takes over on the first reload anyway.
export function readLastAutoReload(storage) {
  try {
    const raw = storage?.getItem(AUTO_RELOAD_KEY)
    const n = raw == null ? NaN : Number(raw)
    return Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}

export function markAutoReload(storage, now = Date.now()) {
  try { storage?.setItem(AUTO_RELOAD_KEY, String(now)) } catch { /* ignore */ }
}
