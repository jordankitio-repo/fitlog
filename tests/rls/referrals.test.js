// Referral tracking (migration 20261203000500, docs/features/referral-tracking).
//
// The claims:
//   - every coach has exactly one random code; solo and client profiles have
//     none, and a coach who stops being one loses theirs (AC 1, 2);
//   - nobody signed in, and nobody anonymous, can read or write either table,
//     or call the code-minting functions (AC 11, AC 16);
//   - handle_new_user attributes a NEW COACH signup carrying a valid code, and
//     nothing else, and never fails the signup (AC 6 server side, 9, 10);
//   - my_referral() returns the caller's own side only, never the referrer
//     (spec 18);
//   - deleting either account removes the rows by cascade (AC 14).
//
// Every refusal is checked against rows that really exist (admin read first),
// so a test that "passes" because a table was empty cannot.
import { createClient } from '@supabase/supabase-js'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { admin, makeUser, cleanupUsers } from './helpers.js'
import { localEnv } from './env.js'

const { url, anonKey } = localEnv()
const PASSWORD = 'Test-Passw0rd!1'
const CODE = /^[0-9a-hjkmnp-tv-z]{10}$/

// A signup the way Login.jsx / redeem-invite make one: the auth user is
// created with metadata, and handle_new_user writes the profile from it.
async function signup(label, metadata) {
  const email = `rls.ref.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.test`
  const { data, error } = await admin.auth.admin.createUser({
    email, password: PASSWORD, email_confirm: true, user_metadata: metadata,
  })
  if (error) throw new Error(`createUser(${label}): ${error.message}`)
  const client = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } })
  const { error: sErr } = await client.auth.signInWithPassword({ email, password: PASSWORD })
  if (sErr) throw new Error(`signIn(${label}): ${sErr.message}`)
  return { id: data.user.id, email, label, client }
}

async function codeOf(id) {
  const { data, error } = await admin.from('referral_codes').select('code').eq('coach_id', id)
  if (error) throw error
  return data
}

async function referralOf(id) {
  const { data, error } = await admin.from('referrals').select('*').eq('referred_id', id)
  if (error) throw error
  return data
}

describe('referral tracking', () => {
  const created = []
  let coachA, coachB, solo, client
  let codeA

  beforeAll(async () => {
    coachA = await makeUser('coach', 'ref-coach-a')
    coachB = await makeUser('coach', 'ref-coach-b')
    solo = await makeUser('solo', 'ref-solo')
    client = await makeUser('client', 'ref-client')
    created.push(coachA, coachB, solo, client)
    codeA = (await codeOf(coachA.id))[0]?.code
  })

  afterAll(async () => { await cleanupUsers(created) })

  describe('codes (AC 1, 2)', () => {
    it('every coach has exactly one code matching the pattern, and codes differ', async () => {
      const a = await codeOf(coachA.id)
      const b = await codeOf(coachB.id)
      expect(a).toHaveLength(1)
      expect(b).toHaveLength(1)
      expect(a[0].code).toMatch(CODE)
      expect(b[0].code).toMatch(CODE)
      expect(a[0].code).not.toBe(b[0].code)
    })

    it('solo and client profiles have none', async () => {
      expect(await codeOf(solo.id)).toHaveLength(0)
      expect(await codeOf(client.id)).toHaveLength(0)
    })

    it('a coach signup through the trigger gets a code at signup', async () => {
      const c = await signup('fresh-coach', { role: 'coach', full_name: 'Fresh Coach' })
      created.push(c)
      expect(await codeOf(c.id)).toHaveLength(1)
    })

    it('a coach who stops being a coach loses the code; the code is stable otherwise', async () => {
      const c = await makeUser('coach', 'ref-role-change')
      created.push(c)
      const before = (await codeOf(c.id))[0].code
      await admin.from('profiles').update({ full_name: 'Renamed' }).eq('id', c.id)
      await admin.from('profiles').update({ role: 'coach' }).eq('id', c.id)
      expect((await codeOf(c.id))[0].code).toBe(before)
      await admin.from('profiles').update({ role: 'solo' }).eq('id', c.id)
      expect(await codeOf(c.id)).toHaveLength(0)
    })
  })

  describe('the API is closed (AC 11, AC 16)', () => {
    let referee

    beforeAll(async () => {
      referee = await signup('closed-referee', { role: 'coach', full_name: 'Closed Referee', ref: codeA })
      created.push(referee)
      // Rows exist, so a refusal below is a refusal and not an empty table.
      expect(await referralOf(referee.id)).toHaveLength(1)
      expect(await codeOf(coachA.id)).toHaveLength(1)
    })

    const anon = () => createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } })

    for (const who of ['referrer', 'referee', 'anon']) {
      it(`${who} cannot select, insert, update or delete either table`, async () => {
        const c = who === 'referrer' ? coachA.client : who === 'referee' ? referee.client : anon()

        for (const table of ['referral_codes', 'referrals']) {
          const sel = await c.from(table).select('*')
          expect(sel.error, `${who} select ${table}`).toBeTruthy()
          expect(sel.data ?? []).toHaveLength(0)
        }

        const insCode = await c.from('referral_codes').insert({ coach_id: coachB.id, code: 'zzzzzzzzzz' })
        expect(insCode.error).toBeTruthy()
        const insRef = await c.from('referrals').insert({ referred_id: coachB.id, referrer_id: coachA.id })
        expect(insRef.error).toBeTruthy()

        const updCode = await c.from('referral_codes').update({ code: 'zzzzzzzzzz' }).eq('coach_id', coachA.id)
        expect(updCode.error).toBeTruthy()
        const updRef = await c.from('referrals').update({ referrer_id: coachB.id }).eq('referred_id', referee.id)
        expect(updRef.error).toBeTruthy()

        const delCode = await c.from('referral_codes').delete().eq('coach_id', coachA.id)
        expect(delCode.error).toBeTruthy()
        const delRef = await c.from('referrals').delete().eq('referred_id', referee.id)
        expect(delRef.error).toBeTruthy()

        // Nothing moved.
        expect((await codeOf(coachA.id))[0].code).toBe(codeA)
        expect(await codeOf(coachB.id)).toHaveLength(1)
        const rows = await referralOf(referee.id)
        expect(rows).toHaveLength(1)
        expect(rows[0].referrer_id).toBe(coachA.id)
        expect(await referralOf(coachB.id)).toHaveLength(0)
      })

      it(`${who} cannot call the code-minting functions`, async () => {
        const c = who === 'referrer' ? coachA.client : who === 'referee' ? referee.client : anon()
        const ensure = await c.rpc('ensure_referral_code', { p_coach: solo.id })
        expect(ensure.error).toBeTruthy()
        const mint = await c.rpc('new_referral_code')
        expect(mint.error).toBeTruthy()
        expect(await codeOf(solo.id)).toHaveLength(0)
      })
    }

    it('anon gets nothing from my_referral()', async () => {
      const { data, error } = await anon().rpc('my_referral')
      expect(error || data == null).toBeTruthy()
    })
  })

  describe('attribution at signup (AC 6, 9, 10)', () => {
    it('a new coach with a valid code is attributed to its owner', async () => {
      const c = await signup('attr-coach', { role: 'coach', full_name: 'Attr Coach', ref: codeA.toUpperCase() })
      created.push(c)
      const rows = await referralOf(c.id)
      expect(rows).toHaveLength(1)
      expect(rows[0].referrer_id).toBe(coachA.id)
      expect(rows[0].created_at).toBeTruthy()
    })

    const cases = [
      ['a solo signup', { role: 'solo', full_name: 'Solo', ref: null }],
      ['an invited client (no role)', { full_name: 'Client', ref: null }],
      ['an unknown code', { role: 'coach', full_name: 'Unknown', ref: '0000000000' }],
      ['a malformed code', { role: 'coach', full_name: 'Malformed', ref: 'not-a-code!' }],
    ]
    for (const [name, meta] of cases) {
      it(`${name} is created and records nothing`, async () => {
        const m = { ...meta, ref: meta.ref === null ? codeA : meta.ref }
        const c = await signup(name.replace(/\W+/g, '-'), m)
        created.push(c)
        const { data: profile } = await admin.from('profiles').select('id').eq('id', c.id).maybeSingle()
        expect(profile?.id).toBe(c.id)
        expect(await referralOf(c.id)).toHaveLength(0)
      })
    }

    it("a deleted coach's code is created and records nothing", async () => {
      const gone = await makeUser('coach', 'ref-gone')
      const goneCode = (await codeOf(gone.id))[0].code
      await admin.auth.admin.deleteUser(gone.id)
      expect(await codeOf(gone.id)).toHaveLength(0)
      const c = await signup('gone-code', { role: 'coach', full_name: 'Gone Code', ref: goneCode })
      created.push(c)
      expect(await referralOf(c.id)).toHaveLength(0)
    })

    it('an existing user signing in records nothing', async () => {
      const { error } = await solo.client.auth.signInWithPassword({ email: solo.email, password: PASSWORD })
      expect(error).toBeNull()
      expect(await referralOf(solo.id)).toHaveLength(0)
    })
  })

  describe('my_referral() (spec 18, AC 16)', () => {
    it('returns the referrer their own code and nothing about who they referred', async () => {
      const { data, error } = await coachA.client.rpc('my_referral')
      expect(error).toBeNull()
      expect(Object.keys(data).sort()).toEqual(['code', 'referred', 'referred_at'])
      expect(data.code).toBe(codeA)
      expect(data.referred).toBe(false)
      expect(data.referred_at).toBeNull()
    })

    it('tells the referee that and when they were referred, never by whom', async () => {
      const c = await signup('mine-referee', { role: 'coach', full_name: 'Mine Referee', ref: codeA })
      created.push(c)
      const { data, error } = await c.client.rpc('my_referral')
      expect(error).toBeNull()
      expect(data.referred).toBe(true)
      expect(data.referred_at).toBeTruthy()
      const text = JSON.stringify(data)
      expect(text).not.toContain(coachA.id)
      expect(text).not.toContain(codeA)
      expect(text).not.toContain(coachA.email)
    })

    it('gives a solo user no code', async () => {
      const { data, error } = await solo.client.rpc('my_referral')
      expect(error).toBeNull()
      expect(data).toEqual({ code: null, referred: false, referred_at: null })
    })
  })

  describe('erasure by cascade (AC 14)', () => {
    it('deleting the referee removes their attribution', async () => {
      const c = await signup('erase-referee', { role: 'coach', full_name: 'Erase Referee', ref: codeA })
      expect(await referralOf(c.id)).toHaveLength(1)
      await admin.auth.admin.deleteUser(c.id)
      expect(await referralOf(c.id)).toHaveLength(0)
      expect(await codeOf(c.id)).toHaveLength(0)
    })

    it("deleting the referrer removes their code and every attribution naming them", async () => {
      const referrer = await makeUser('coach', 'erase-referrer')
      const code = (await codeOf(referrer.id))[0].code
      const c = await signup('erase-ref-of', { role: 'coach', full_name: 'Erase Ref Of', ref: code })
      created.push(c)
      expect(await referralOf(c.id)).toHaveLength(1)
      await admin.auth.admin.deleteUser(referrer.id)
      expect(await codeOf(referrer.id)).toHaveLength(0)
      const { data } = await admin.from('referrals').select('*').eq('referrer_id', referrer.id)
      expect(data).toHaveLength(0)
      expect(await referralOf(c.id)).toHaveLength(0)
    })
  })
})
