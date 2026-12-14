import { describe, it, expect } from 'vitest'
import { hidesTopBar } from './pageChrome'

describe('hidesTopBar (phone title row owns the bell and avatar)', () => {
  it('hides the bar on Today for every role on a phone', () => {
    expect(hidesTopBar({ isMobile: true, path: '/log', role: 'client' })).toBe(true)
    expect(hidesTopBar({ isMobile: true, path: '/log', role: 'solo' })).toBe(true)
  })
  it('hides the bar on Progress for client and solo', () => {
    expect(hidesTopBar({ isMobile: true, path: '/', role: 'client' })).toBe(true)
    expect(hidesTopBar({ isMobile: true, path: '/', role: 'solo' })).toBe(true)
  })
  it('keeps the bar on the coach roster at /', () => {
    expect(hidesTopBar({ isMobile: true, path: '/', role: 'coach' })).toBe(false)
  })
  it('keeps the bar before the profile has loaded', () => {
    expect(hidesTopBar({ isMobile: true, path: '/', role: undefined })).toBe(false)
  })
  it('never hides the bar on desktop or on other pages', () => {
    expect(hidesTopBar({ isMobile: false, path: '/', role: 'client' })).toBe(false)
    expect(hidesTopBar({ isMobile: false, path: '/log', role: 'client' })).toBe(false)
    expect(hidesTopBar({ isMobile: true, path: '/profile', role: 'client' })).toBe(false)
  })
  it('hides the bar on the Coach tab for client and solo on a phone (Coach redesign)', () => {
    for (const path of ['/coach', '/coach/reports', '/reports/abc']) {
      expect(hidesTopBar({ isMobile: true, path, role: 'client' })).toBe(true)
      expect(hidesTopBar({ isMobile: true, path, role: 'solo' })).toBe(true)
      expect(hidesTopBar({ isMobile: true, path, role: 'coach' })).toBe(false)
      expect(hidesTopBar({ isMobile: true, path, role: undefined })).toBe(false)
      expect(hidesTopBar({ isMobile: false, path, role: 'client' })).toBe(false)
    }
    expect(hidesTopBar({ isMobile: true, path: '/reports', role: 'client' })).toBe(false)
  })
})
