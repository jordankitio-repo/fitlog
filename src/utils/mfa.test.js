import { describe, it, expect, vi } from 'vitest'

vi.mock('../supabase', () => ({ supabase: {} }))
const { groupSecret, recoveryCodesText } = await import('./mfa')
const { mfaBlocked } = await import('../../supabase/functions/_shared/mfa.ts')

const jwt = (claims) => `h.${btoa(JSON.stringify(claims)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.s`

describe('mfaBlocked (edge functions)', () => {
  const on = { factors: [{ status: 'verified' }] }
  it('blocks an aal1 session when an authenticator is verified', () => {
    expect(mfaBlocked(jwt({ aal: 'aal1' }), on)).toBe(true)
  })
  it('lets an aal2 session through', () => {
    expect(mfaBlocked(jwt({ aal: 'aal2' }), on)).toBe(false)
  })
  it('ignores an unverified (half-set-up) authenticator', () => {
    expect(mfaBlocked(jwt({ aal: 'aal1' }), { factors: [{ status: 'unverified' }] })).toBe(false)
  })
  it('does not block a user without one, or a garbled token for one', () => {
    expect(mfaBlocked(jwt({ aal: 'aal1' }), { factors: [] })).toBe(false)
    expect(mfaBlocked('nonsense', {})).toBe(false)
    expect(mfaBlocked('nonsense', on)).toBe(true)
  })
})

describe('recovery code helpers', () => {
  it('groups a setup key in fours', () => {
    expect(groupSecret('ABCDEFGHIJKLMNOP')).toBe('ABCD EFGH IJKL MNOP')
  })
  it('writes the codes file with the account and every code', () => {
    const t = recoveryCodesText(['aaaaa-bbbbb', 'ccccc-ddddd'], 'a@b.c')
    expect(t).toContain('Account: a@b.c')
    expect(t).toContain('aaaaa-bbbbb\nccccc-ddddd')
  })
})
