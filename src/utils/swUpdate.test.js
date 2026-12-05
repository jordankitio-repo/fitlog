import { describe, expect, it } from 'vitest'
import {
  AUTO_RELOAD_GUARD_MS, AUTO_RELOAD_KEY, decideSwUpdate, markAutoReload, readLastAutoReload,
} from './swUpdate'

const NOW = 1_800_000_000_000

describe('decideSwUpdate', () => {
  it('does nothing without a new build, signed in or out (offline-ready is first install)', () => {
    for (const signedIn of [true, false]) {
      expect(decideSwUpdate({ signedIn, needRefresh: false, now: NOW })).toBe('none')
      expect(decideSwUpdate({ signedIn, needRefresh: false, lastAutoReloadAt: NOW - 1, now: NOW })).toBe('none')
    }
  })

  it('prompts a signed-in user and never reloads under them', () => {
    expect(decideSwUpdate({ signedIn: true, needRefresh: true, now: NOW })).toBe('prompt')
    expect(decideSwUpdate({ signedIn: true, needRefresh: true, lastAutoReloadAt: NOW - 1, now: NOW })).toBe('prompt')
    expect(decideSwUpdate({ signedIn: true, needRefresh: true, hasTyped: true, now: NOW })).toBe('prompt')
  })

  it('reloads a signed-out visitor straight onto the new build', () => {
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, now: NOW })).toBe('reload')
  })

  it('waits for the next route change when a signed-out visitor has typed', () => {
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, hasTyped: true, now: NOW })).toBe('defer')
  })

  it('falls back to the prompt when it already reloaded moments ago (no loop)', () => {
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, lastAutoReloadAt: NOW - 5_000, now: NOW })).toBe('prompt')
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, hasTyped: true, lastAutoReloadAt: NOW - 5_000, now: NOW })).toBe('prompt')
  })

  it('reloads again once the guard window has passed (a later deploy)', () => {
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, lastAutoReloadAt: NOW - AUTO_RELOAD_GUARD_MS, now: NOW })).toBe('reload')
    // A clock that went backwards is not "recent".
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, lastAutoReloadAt: NOW + 10_000, now: NOW })).toBe('reload')
  })

  it('keeps the prompt in the native app', () => {
    expect(decideSwUpdate({ signedIn: false, needRefresh: true, isNative: true, now: NOW })).toBe('prompt')
  })
})

describe('auto-reload guard storage', () => {
  const mem = () => {
    const m = new Map()
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) }
  }

  it('round-trips the timestamp', () => {
    const s = mem()
    expect(readLastAutoReload(s)).toBe(null)
    markAutoReload(s, NOW)
    expect(s.getItem(AUTO_RELOAD_KEY)).toBe(String(NOW))
    expect(readLastAutoReload(s)).toBe(NOW)
  })

  it('treats unreadable or junk storage as no record', () => {
    const throwing = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
    expect(readLastAutoReload(throwing)).toBe(null)
    expect(() => markAutoReload(throwing, NOW)).not.toThrow()
    expect(readLastAutoReload({ getItem: () => 'nope' })).toBe(null)
    expect(readLastAutoReload(undefined)).toBe(null)
  })
})
