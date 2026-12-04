// Two-step sign-in, enforced by the database (migration 20261202000000).
//
// The claim: once a user has a verified authenticator, a session that has only
// passed the password step (aal1) gets NOTHING from the API (not tables, not
// RPCs, not their private photos) until it passes the code step (aal2). And
// users without an authenticator are untouched.
//
// Every refusal is checked against data that is really there, so a test that
// "passes" because the table was empty cannot.
import { Buffer } from 'node:buffer'
import { createHmac } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { admin, makeUser, cleanupUsers, today } from './helpers.js'
import { localEnv } from './env.js'

const { url, anonKey } = localEnv()
const FUNCTIONS_URL = `${url}/functions/v1`

// RFC 6238 TOTP, so the test can act as the authenticator app.
function base32(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const c of s.replace(/=+$/, '').toUpperCase()) bits += A.indexOf(c).toString(2).padStart(5, '0')
  const out = []
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2))
  return Buffer.from(out)
}
export function totp(secret, at = Date.now()) {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / 30)))
  const h = createHmac('sha1', base32(secret)).update(counter).digest()
  const o = h[h.length - 1] & 0xf
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]
  return String(n % 1e6).padStart(6, '0')
}

// Enrol and verify an authenticator on `user.client` (which becomes aal2).
async function turnOn(user) {
  const { data, error } = await user.client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'test' })
  if (error) throw error
  const { error: vErr } = await user.client.auth.mfa.challengeAndVerify({ factorId: data.id, code: totp(data.totp.secret) })
  if (vErr) throw vErr
  return { factorId: data.id, secret: data.totp.secret }
}

// A second, password-only session for the same account: aal1.
async function freshSession(user) {
  const c = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } })
  const { error } = await c.auth.signInWithPassword({ email: user.email, password: 'Test-Passw0rd!1' })
  if (error) throw error
  return c
}

describe('two-step sign-in is enforced by the database', () => {
  let alice, bob, half
  const created = []

  beforeAll(async () => {
    alice = await makeUser('solo', 'mfa-on')
    bob = await makeUser('solo', 'mfa-off')
    created.push(alice, bob)
    for (const u of [alice, bob]) {
      const { error } = await admin.from('weight_log').insert({ user_id: u.id, weight: 80, unit: 'kg', logged_date: today, weighed_at: '08:00:00' })
      if (error) throw error
    }
    await admin.storage.from('progress-photos').upload(`${alice.id}/mfa-test.jpg`, Buffer.from([0xff, 0xd8, 0xff, 0xd9]), { contentType: 'image/jpeg' })
    alice.mfa = await turnOn(alice)
    half = await freshSession(alice)
  })
  afterAll(async () => {
    await admin.storage.from('progress-photos').remove([`${alice.id}/mfa-test.jpg`])
    await cleanupUsers(created)
  })

  it('the verified session reads its own data', async () => {
    const { data, error } = await alice.client.from('weight_log').select('id').eq('user_id', alice.id)
    expect(error).toBeNull()
    expect(data.length).toBe(1)
  })

  it('a password-only session is refused on a table, with mfa_required', async () => {
    const { data, error } = await half.from('weight_log').select('id').eq('user_id', alice.id)
    expect(data).toBeNull()
    expect(error?.message).toBe('mfa_required')
  })

  it('and on writes', async () => {
    const { error } = await half.from('weight_log').insert({ user_id: alice.id, weight: 70, unit: 'kg', logged_date: today, weighed_at: '09:00:00' })
    expect(error?.message).toBe('mfa_required')
    const { count } = await admin.from('weight_log').select('id', { count: 'exact', head: true }).eq('user_id', alice.id)
    expect(count).toBe(1)
  })

  it('and on RPCs, which skip RLS', async () => {
    const { error } = await half.rpc('mfa_satisfied')
    expect(error?.message).toBe('mfa_required')
  })

  it('and on their private photos in storage', async () => {
    const { data } = await half.storage.from('progress-photos').createSignedUrl(`${alice.id}/mfa-test.jpg`, 60)
    expect(data?.signedUrl).toBeFalsy()
    const ok = await alice.client.storage.from('progress-photos').createSignedUrl(`${alice.id}/mfa-test.jpg`, 60)
    expect(ok.data?.signedUrl).toBeTruthy()
  })

  it('passing the code step opens the same session', async () => {
    const { data: f } = await half.auth.mfa.listFactors()
    const { error } = await half.auth.mfa.challengeAndVerify({ factorId: f.totp[0].id, code: totp(alice.mfa.secret) })
    expect(error).toBeNull()
    const { data } = await half.from('weight_log').select('id').eq('user_id', alice.id)
    expect(data.length).toBe(1)
  })

  it('a user without an authenticator is untouched', async () => {
    const { data, error } = await bob.client.from('weight_log').select('id').eq('user_id', bob.id)
    expect(error).toBeNull()
    expect(data.length).toBe(1)
  })
})

// ── recovery-codes, over HTTP ───────────────────────────────────────────────
async function edgeRuntimeUp() {
  try {
    const res = await fetch(`${FUNCTIONS_URL}/recovery-codes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: anonKey }, body: '{}',
    })
    return res.status === 401
  } catch {
    return false
  }
}
const serving = await edgeRuntimeUp()

async function callFn(token, body) {
  const res = await fetch(`${FUNCTIONS_URL}/recovery-codes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => ({})) }
}
const tokenOf = async (c) => (await c.auth.getSession()).data.session.access_token

describe.skipIf(!serving)('recovery-codes (HTTP)', () => {
  let carol, codes
  const created = []
  beforeAll(async () => {
    carol = await makeUser('coach', 'mfa-rec')
    created.push(carol)
    carol.mfa = await turnOn(carol)
  })
  afterAll(() => cleanupUsers(created))

  it('makes ten codes for a verified session', async () => {
    const r = await callFn(await tokenOf(carol.client), { action: 'create' })
    expect(r.status).toBe(200)
    codes = r.body.codes
    expect(codes).toHaveLength(10)
    expect(new Set(codes).size).toBe(10)
    const { data } = await admin.from('mfa_recovery_codes').select('code_hash').eq('user_id', carol.id)
    expect(data).toHaveLength(10)
    expect(data.some(d => codes.includes(d.code_hash))).toBe(false) // never stored as typed
  })

  it('refuses to make codes for a password-only session', async () => {
    const half = await freshSession(carol)
    const r = await callFn(await tokenOf(half), { action: 'create' })
    expect(r.status).toBe(403)
    expect(r.body.error).toBe('mfa_required')
  })

  it('other functions refuse a password-only session too', async () => {
    const half = await freshSession(carol)
    const res = await fetch(`${FUNCTIONS_URL}/request-step-up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${await tokenOf(half)}` },
      body: JSON.stringify({ purpose: 'delete_account' }),
    })
    expect(res.status).toBe(403)
  })

  it('a wrong code does nothing', async () => {
    const half = await freshSession(carol)
    const r = await callFn(await tokenOf(half), { action: 'redeem', code: 'aaaaa-aaaaa' })
    expect(r.status).toBe(400)
    const { data } = await admin.auth.admin.mfa.listFactors({ userId: carol.id })
    expect(data.factors.filter(f => f.status === 'verified')).toHaveLength(1)
  })

  it('a right code, typed loosely, removes the authenticator and opens the account', async () => {
    const half = await freshSession(carol)
    const typed = `  ${codes[3].toUpperCase().replace('-', ' ')} `
    const r = await callFn(await tokenOf(half), { action: 'redeem', code: typed })
    expect(r.status).toBe(200)
    const { data } = await admin.auth.admin.mfa.listFactors({ userId: carol.id })
    expect(data.factors.filter(f => f.status === 'verified')).toHaveLength(0)
    const { count } = await admin.from('mfa_recovery_codes').select('id', { count: 'exact', head: true }).eq('user_id', carol.id)
    expect(count).toBe(0)
    const { error } = await half.from('profiles').select('id').eq('id', carol.id)
    expect(error).toBeNull()
  })
})
