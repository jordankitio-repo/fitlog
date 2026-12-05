// The native-build guards. Small surface, but the cost of each one being wrong
// is specific and large, so each is pinned:
//
//   isCoachOnNative   wrong-true  -> a coach is locked out of their own app
//                     wrong-false -> the Stripe paywall renders inside the
//                                    App Store build, which is the 15-30% cut
//   hidesPaymentUI    wrong-false -> same cut, by the Solo route
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const isNativePlatform = vi.fn()
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => isNativePlatform() } }))

const { isNativeApp, isCoachOnNative, hidesPaymentUI, isIOSUserAgent, isIOSWeb } = await import('./platform.js')

describe('platform guards', () => {
  beforeEach(() => { isNativePlatform.mockReset() })
  afterEach(() => { vi.clearAllMocks() })

  describe('in a browser (including an installed PWA)', () => {
    beforeEach(() => { isNativePlatform.mockReturnValue(false) })

    it('is not the native app', () => {
      expect(isNativeApp()).toBe(false)
    })

    // The whole point: the web app keeps working exactly as it did. A coach on
    // the web is a coach, and the billing screens are theirs to use.
    it('leaves the coach alone', () => {
      expect(isCoachOnNative('coach')).toBe(false)
    })

    it('leaves payment UI alone', () => {
      expect(hidesPaymentUI()).toBe(false)
    })
  })

  describe('inside the App Store build', () => {
    beforeEach(() => { isNativePlatform.mockReturnValue(true) })

    it('is the native app', () => {
      expect(isNativeApp()).toBe(true)
    })

    it('refuses a coach', () => {
      expect(isCoachOnNative('coach')).toBe(true)
    })

    // The gate is the ROLE, not the route. Everyone else is a client of some
    // kind and the app is theirs.
    it('admits every non-coach role', () => {
      for (const role of ['client', 'solo', null, undefined, '']) {
        expect(isCoachOnNative(role), `role ${String(role)} was refused`).toBe(false)
      }
    })

    it('hides payment UI', () => {
      expect(hidesPaymentUI()).toBe(true)
    })
  })
})

// Client setup guide (design.md §8 test 6). One iOS rule, shared with the
// input-zoom guard. Device detection only, no in-app-browser sniffing.
describe('isIOSUserAgent / isIOSWeb', () => {
  const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
  const IPAD = 'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'
  const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
  const GMAIL_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 GSA/340.0'

  it('recognises iPhone, iPad and iPadOS reporting as a Mac with touch', () => {
    expect(isIOSUserAgent(IPHONE, 5)).toBe(true)
    expect(isIOSUserAgent(IPAD, 5)).toBe(true)
    expect(isIOSUserAgent(MAC, 5)).toBe(true)
  })
  it('an in-app browser on iPhone still counts as iOS', () => {
    expect(isIOSUserAgent(GMAIL_IOS, 5)).toBe(true)
  })
  it('a trackpad Mac, Android and nothing are not iOS', () => {
    expect(isIOSUserAgent(MAC, 0)).toBe(false)
    expect(isIOSUserAgent(ANDROID, 5)).toBe(false)
    expect(isIOSUserAgent('', 0)).toBe(false)
    expect(isIOSUserAgent(undefined, undefined)).toBe(false)
  })

  describe('isIOSWeb', () => {
    afterEach(() => { vi.restoreAllMocks() })
    it('is true for an iPhone browser', () => {
      isNativePlatform.mockReturnValue(false)
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
      expect(isIOSWeb()).toBe(true)
    })
    it('is false inside the native app, even on an iPhone', () => {
      isNativePlatform.mockReturnValue(true)
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
      expect(isIOSWeb()).toBe(false)
    })
    it('is false on Android', () => {
      isNativePlatform.mockReturnValue(false)
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID)
      expect(isIOSWeb()).toBe(false)
    })
  })
})
