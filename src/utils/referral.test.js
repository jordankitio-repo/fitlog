import { describe, it, expect, vi } from 'vitest'
import {
  REFERRAL_STORAGE_KEY,
  REFERRAL_TTL_MS,
  normalizeReferralCode,
  captureReferral,
  readReferral,
  clearReferral,
  buildSignupMetadata,
  referralLink,
} from './referral'

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial))
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)) },
    removeItem: k => { map.delete(k) },
    _map: map,
  }
}

function throwingStorage() {
  const boom = () => { throw new Error('blocked') }
  return { getItem: boom, setItem: boom, removeItem: boom }
}

function fakeHistory() {
  return { state: { idx: 3 }, replaceState: vi.fn() }
}

const CODE_A = 'k7m2q9xd3p'
const CODE_B = 'a1b2c3d4e5'
const T0 = 1_780_000_000_000

describe('normalizeReferralCode', () => {
  it('accepts a valid code', () => {
    expect(normalizeReferralCode(CODE_A)).toBe(CODE_A)
  })
  it('lowercases and trims', () => {
    expect(normalizeReferralCode('  K7M2Q9XD3P ')).toBe(CODE_A)
  })
  it.each([
    ['9 chars', 'k7m2q9xd3'],
    ['11 chars', 'k7m2q9xd3pp'],
    ['contains i', 'k7m2q9xd3i'],
    ['contains l', 'k7m2q9xd3l'],
    ['contains o', 'k7m2q9xd3o'],
    ['contains u', 'k7m2q9xd3u'],
    ['empty', ''],
    ['punctuation', 'k7m2q9xd3!'],
  ])('rejects %s', (_, raw) => {
    expect(normalizeReferralCode(raw)).toBeNull()
  })
  it('rejects null and non-strings', () => {
    expect(normalizeReferralCode(null)).toBeNull()
    expect(normalizeReferralCode(undefined)).toBeNull()
    expect(normalizeReferralCode(1234567890)).toBeNull()
  })
})

describe('captureReferral', () => {
  it('stores {code, at} and strips ref, keeping other params and the hash', () => {
    const storage = memoryStorage()
    const history = fakeHistory()
    captureReferral({
      location: { href: 'https://www.gardnr.fit/pricing?utm=x&ref=K7M2Q9XD3P&b=2#faq' },
      history, storage, now: T0,
    })
    expect(JSON.parse(storage.getItem(REFERRAL_STORAGE_KEY))).toEqual({ code: CODE_A, at: T0 })
    expect(history.replaceState).toHaveBeenCalledWith(history.state, '', '/pricing?utm=x&b=2#faq')
  })

  it('leaves no stray "?" when ref was the only parameter', () => {
    const history = fakeHistory()
    captureReferral({ location: { href: `https://www.gardnr.fit/?ref=${CODE_A}` }, history, storage: memoryStorage(), now: T0 })
    expect(history.replaceState).toHaveBeenCalledWith(history.state, '', '/')
  })

  it('most recent link wins (AC 8)', () => {
    const storage = memoryStorage()
    captureReferral({ location: { href: `https://x.test/?ref=${CODE_A}` }, history: fakeHistory(), storage, now: T0 })
    captureReferral({ location: { href: `https://x.test/?ref=${CODE_B}` }, history: fakeHistory(), storage, now: T0 + 1000 })
    expect(readReferral({ storage, now: T0 + 2000 })).toBe(CODE_B)
  })

  it('reopening the same link restarts the window', () => {
    const storage = memoryStorage()
    captureReferral({ location: { href: `https://x.test/?ref=${CODE_A}` }, history: fakeHistory(), storage, now: T0 })
    captureReferral({ location: { href: `https://x.test/?ref=${CODE_A}` }, history: fakeHistory(), storage, now: T0 + REFERRAL_TTL_MS - 10 })
    expect(readReferral({ storage, now: T0 + REFERRAL_TTL_MS + 10 })).toBe(CODE_A)
  })

  it('a malformed ref is stripped but does not overwrite a stored valid code (AC 10)', () => {
    const storage = memoryStorage()
    captureReferral({ location: { href: `https://x.test/?ref=${CODE_A}` }, history: fakeHistory(), storage, now: T0 })
    const history = fakeHistory()
    captureReferral({ location: { href: 'https://x.test/?ref=nope' }, history, storage, now: T0 + 1 })
    expect(readReferral({ storage, now: T0 + 2 })).toBe(CODE_A)
    expect(history.replaceState).toHaveBeenCalledWith(history.state, '', '/')
  })

  it('a malformed ref with nothing stored stores nothing', () => {
    const storage = memoryStorage()
    captureReferral({ location: { href: 'https://x.test/?ref=' }, history: fakeHistory(), storage, now: T0 })
    expect(storage.getItem(REFERRAL_STORAGE_KEY)).toBeNull()
  })

  it('no ref: no write and no replaceState', () => {
    const storage = memoryStorage()
    const history = fakeHistory()
    captureReferral({ location: { href: 'https://x.test/login?mode=signup&role=coach' }, history, storage, now: T0 })
    expect(storage.getItem(REFERRAL_STORAGE_KEY)).toBeNull()
    expect(history.replaceState).not.toHaveBeenCalled()
  })

  it('throwing storage never throws, and still strips the URL', () => {
    const history = fakeHistory()
    expect(() => captureReferral({ location: { href: `https://x.test/?ref=${CODE_A}` }, history, storage: throwingStorage(), now: T0 })).not.toThrow()
    expect(history.replaceState).toHaveBeenCalled()
  })

  it('missing storage never throws', () => {
    expect(() => captureReferral({ location: { href: `https://x.test/?ref=${CODE_A}` }, history: fakeHistory(), storage: null, now: T0 })).not.toThrow()
  })
})

describe('readReferral', () => {
  const stored = (at, code = CODE_A) => memoryStorage({ [REFERRAL_STORAGE_KEY]: JSON.stringify({ code, at }) })

  it('returns a fresh code (AC 6)', () => {
    expect(readReferral({ storage: stored(T0), now: T0 + 1000 })).toBe(CODE_A)
  })

  it('still returns it at 30 days minus 1 ms', () => {
    expect(readReferral({ storage: stored(T0), now: T0 + REFERRAL_TTL_MS - 1 })).toBe(CODE_A)
  })

  it('at 30 days returns null and removes the key (AC 7)', () => {
    const storage = stored(T0)
    expect(readReferral({ storage, now: T0 + REFERRAL_TTL_MS })).toBeNull()
    expect(storage.getItem(REFERRAL_STORAGE_KEY)).toBeNull()
  })

  it('corrupt JSON returns null and removes the key', () => {
    const storage = memoryStorage({ [REFERRAL_STORAGE_KEY]: '{not json' })
    expect(readReferral({ storage, now: T0 })).toBeNull()
    expect(storage.getItem(REFERRAL_STORAGE_KEY)).toBeNull()
  })

  it('a stored invalid code returns null', () => {
    expect(readReferral({ storage: stored(T0, 'bad'), now: T0 })).toBeNull()
  })

  it('nothing stored returns null', () => {
    expect(readReferral({ storage: memoryStorage(), now: T0 })).toBeNull()
  })

  it('throwing storage returns null', () => {
    expect(readReferral({ storage: throwingStorage(), now: T0 })).toBeNull()
  })
})

describe('clearReferral', () => {
  it('removes the key (AC 12)', () => {
    const storage = memoryStorage({ [REFERRAL_STORAGE_KEY]: JSON.stringify({ code: CODE_A, at: T0 }) })
    clearReferral({ storage })
    expect(storage.getItem(REFERRAL_STORAGE_KEY)).toBeNull()
  })
  it('throwing storage never throws', () => {
    expect(() => clearReferral({ storage: throwingStorage() })).not.toThrow()
  })
})

describe('buildSignupMetadata', () => {
  it('a coach with a code carries ref', () => {
    expect(buildSignupMetadata({ role: 'coach', fullName: 'Sam', ref: CODE_A }))
      .toEqual({ role: 'coach', full_name: 'Sam', ref: CODE_A })
  })
  it('a solo signup never carries ref, even with a code present (AC 9)', () => {
    expect(buildSignupMetadata({ role: 'solo', fullName: 'Sam', ref: CODE_A }))
      .toEqual({ role: 'solo', full_name: 'Sam' })
  })
  it('a coach without a code carries no ref', () => {
    expect(buildSignupMetadata({ role: 'coach', fullName: 'Sam', ref: null }))
      .toEqual({ role: 'coach', full_name: 'Sam' })
  })
})

describe('referralLink', () => {
  it('is the origin plus ?ref=<code>, 40 characters or fewer on prod', () => {
    const link = referralLink('https://www.gardnr.fit', CODE_A)
    expect(link).toBe('https://www.gardnr.fit/?ref=k7m2q9xd3p')
    expect(link.length).toBeLessThanOrEqual(40)
  })
})
