import { describe, it, expect, vi, afterEach } from 'vitest'
import loginSource from '../pages/Login.jsx?raw'
import {
  CODE_SIGNIN_LABEL, GUIDE, SOURCES, PROFILE_GUIDE, TODAY_SETUP, JOIN_DEAD,
  setupPlatform, showSetupRow, readSetupRowDismissed, writeSetupRowDismissed, SETUP_ROW_KEY,
} from './setupGuideCopy'
import {
  CODE_SIGNIN_LABEL as EMAIL_CODE_LABEL, EMAIL_GUIDE, setupGuideEmailHtml,
} from '../../supabase/functions/_shared/setupGuideEmail.ts'

// design.md §8 test 1. Native wins over everything, then standalone, then iOS.
describe('setupPlatform', () => {
  it('native wins over standalone and ios', () => {
    expect(setupPlatform({ native: true, standalone: true, ios: true })).toBe('native')
  })
  it('standalone wins over ios', () => {
    expect(setupPlatform({ native: false, standalone: true, ios: true })).toBe('standalone')
  })
  it('an iOS browser tab is ios', () => {
    expect(setupPlatform({ native: false, standalone: false, ios: true })).toBe('ios')
  })
  it('anything else is other', () => {
    expect(setupPlatform({ native: false, standalone: false, ios: false })).toBe('other')
    expect(setupPlatform()).toBe('other')
  })
})

// AC 9: every condition failing alone hides the row; all true shows it.
describe('showSetupRow', () => {
  const ok = { role: 'client', platform: 'ios', dismissed: false, isToday: true, loading: false }
  it('shows when every condition holds', () => {
    expect(showSetupRow(ok)).toBe(true)
  })
  it.each([
    ['a coach', { role: 'coach' }],
    ['a solo user', { role: 'solo' }],
    ['no role yet', { role: undefined }],
    ['the native app', { platform: 'native' }],
    ['the home-screen app', { platform: 'standalone' }],
    ['a non-iOS browser', { platform: 'other' }],
    ['dismissed on this device', { dismissed: true }],
    ['a past day', { isToday: false }],
    ['the page still loading', { loading: true }],
  ])('hides for %s', (_, change) => {
    expect(showSetupRow({ ...ok, ...change })).toBe(false)
  })
})

// AC 10: a per-device browser flag that never throws.
describe('setup row dismiss flag', () => {
  afterEach(() => { vi.restoreAllMocks(); try { localStorage.removeItem(SETUP_ROW_KEY) } catch { /* */ } })

  it('reads false until written, then true', () => {
    expect(readSetupRowDismissed()).toBe(false)
    writeSetupRowDismissed()
    expect(readSetupRowDismissed()).toBe(true)
    expect(localStorage.getItem(SETUP_ROW_KEY)).toBe('1')
  })
  it('holds no user id in its key', () => {
    expect(SETUP_ROW_KEY).toBe('gardnr-setup-row-dismissed')
  })
  it('reads false and writes without throwing when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    expect(readSetupRowDismissed()).toBe(false)
    expect(() => writeSetupRowDismissed()).not.toThrow()
  })
})

// design.md §8 test 2 and AC 1-3, 25-26: the email copy is the app copy.
describe('email copy parity', () => {
  it('pins the sign-in label in both trees and on the Login screen', () => {
    expect(CODE_SIGNIN_LABEL).toBe('Email me a sign-in code instead')
    expect(EMAIL_CODE_LABEL).toBe(CODE_SIGNIN_LABEL)
    expect(loginSource).toContain('{CODE_SIGNIN_LABEL}')
    expect(loginSource).not.toContain('>\n          Email me a sign-in code instead')
  })

  it('every shared string equals its app twin', () => {
    expect(EMAIL_GUIDE.step0).toEqual({ title: GUIDE.step0.title, detail: GUIDE.step0.detail })
    expect(EMAIL_GUIDE.step1).toEqual({ title: GUIDE.step1.title, detailEmail: GUIDE.step1.detailEmail })
    expect(EMAIL_GUIDE.step2).toEqual({
      title: GUIDE.step2.title, ios: GUIDE.step2.ios, android: GUIDE.step2.android, signInAgainLink: GUIDE.step2.signInAgainLink,
    })
    expect(EMAIL_GUIDE.step3).toEqual(GUIDE.step3)
    expect(EMAIL_GUIDE.label).toEqual(GUIDE.label)
    expect(EMAIL_GUIDE.heading).toBe(GUIDE.email.heading)
  })

  const html = setupGuideEmailHtml()
  const text = html.replace(/<[^>]+>/g, ' ')

  it('renders four numbered steps, in order, in one list', () => {
    expect(html.match(/<ol/g)).toHaveLength(1)
    expect(html.match(/<li/g)).toHaveLength(4)
    const at = [GUIDE.step0.title, GUIDE.step1.title, GUIDE.step2.title, GUIDE.step3.title].map((t) => html.indexOf(t))
    expect(at.every((i) => i >= 0)).toBe(true)
    expect([...at].sort((a, b) => a - b)).toEqual(at)
  })

  it('carries iOS and Android Home Screen wording and names the code link', () => {
    expect(html).toContain(GUIDE.step2.ios)
    expect(html).toContain(GUIDE.step2.android)
    expect(html).toContain(`"${CODE_SIGNIN_LABEL}"`)
    expect(html).toContain('sign in once more')
  })

  it('marks history optional, totals and weigh-ins only, in Profile › Data', () => {
    expect(html).toContain('(optional)')
    expect(html).toContain('Daily food totals and weigh-ins only')
    expect(html).toContain('Profile › Data')
  })

  it('has no placeholders, links or images', () => {
    expect(html).not.toContain('${')
    expect(html).not.toMatch(/\{[a-zA-Z]+\}/)
    expect(html).not.toMatch(/<a |<img|background/i)
  })

  it('stays under 120 words', () => {
    expect(text.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(120)
  })
})

// AC 25-26 and rule 0, over every string this feature ships.
describe('claims and wording', () => {
  const strings = []
  const walk = (v) => {
    if (typeof v === 'string') strings.push(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk([GUIDE, SOURCES, PROFILE_GUIDE, TODAY_SETUP, JOIN_DEAD, EMAIL_GUIDE, setupGuideEmailHtml()])

  it.each([
    /offline/i, /without signal/i, /notification/i, /\bpush\b/i, /app store/i,
    /\$\d/, /\bprice\b/i, /\btrial\b/i, /\bcard\b/i, /—/,
    /kahunas|trainerize|everfit|truecoach|calcoach/i,
  ])('no string matches %s', (re) => {
    expect(strings.filter((s) => re.test(s))).toEqual([])
  })

  it('hedges MyFitnessPal and carries the start-fresh fallback', () => {
    expect(PROFILE_GUIDE.mfpHedge).toContain('may require Premium')
    expect(PROFILE_GUIDE.mfpHedge).toContain('Check in their app')
    expect(PROFILE_GUIDE.fallback).toBe('No export? Start fresh: 2 weeks of weigh-ins is enough.')
  })

  it('keeps each source to four steps of 70 characters or fewer', () => {
    for (const s of SOURCES) {
      expect(s.steps.length).toBeLessThanOrEqual(4)
      for (const step of s.steps) expect(step.length).toBeLessThanOrEqual(70)
    }
  })

  it('keeps step 4 on Profile distinct from HistoryImport\'s own "Bring your history"', () => {
    expect(PROFILE_GUIDE.step3Title).not.toMatch(/bring your history/i)
  })

  it('fits the Today row on one line at 375 (34 characters)', () => {
    expect(TODAY_SETUP.row.length).toBeLessThanOrEqual(34)
  })
})
