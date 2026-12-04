// Suggested meals (20261204000000_suggested_meals). Client-owned, coach-
// authored, read-only to the client; the coach reads and writes only rows
// they wrote, only while the relationship is active. design.md §8 cases 1-13.
//
// Needs the local stack (npm run test:rls). Not run in the build cycle that
// wrote it: PENDING until the founder runs it.
import { createHmac } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { createClient } from '@supabase/supabase-js'
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { admin, makeUser, relate, cleanupUsers, today } from './helpers.js'
import { localEnv } from './env.js'

const { url, anonKey } = localEnv()

const item = (over = {}) => ({ food: 'Rice', calories: 260, protein: 5, carbs: 57, fat: 0, serving_size: 200, serving_unit: 'g', ...over })
const row = (clientId, coachId, over = {}) => ({
  user_id: clientId, coach_id: coachId, meal: 'lunch', name: 'Rice bowl', items: [item()], ...over,
})

let coach, client, other, nextCoach, solo
const all = []

async function cleanup() {
  const ids = all.map((u) => u.id)
  await admin.from('nutrition_log').delete().in('user_id', ids)
  await admin.from('suggested_meals').delete().or(`user_id.in.(${ids.join(',')}),coach_id.in.(${ids.join(',')})`)
}

beforeAll(async () => {
  coach = await makeUser('coach', 'sm-coach')
  client = await makeUser('client', 'sm-client')
  other = await makeUser('coach', 'sm-other')
  nextCoach = await makeUser('coach', 'sm-next')
  solo = await makeUser('solo', 'sm-solo')
  all.push(coach, client, other, nextCoach, solo)
  await relate(coach.id, client.id)
}, 60000)

afterAll(async () => { await cleanup(); await cleanupUsers(all) })

describe('while the coach is active', () => {
  let id
  it('3. the coach inserts, reads, updates and deletes their own rows', async () => {
    const ins = await coach.client.from('suggested_meals').insert(row(client.id, coach.id)).select('id').single()
    expect(ins.error).toBeNull()
    id = ins.data.id
    const read = await coach.client.from('suggested_meals').select('id').eq('user_id', client.id)
    expect(read.data.map((r) => r.id)).toEqual([id])
    const up = await coach.client.from('suggested_meals').update({ name: 'Bigger bowl' }).eq('id', id).select('name')
    expect(up.data).toEqual([{ name: 'Bigger bowl' }])
    const tmp = await coach.client.from('suggested_meals').insert(row(client.id, coach.id, { name: 'Temp' })).select('id').single()
    const del = await coach.client.from('suggested_meals').delete().eq('id', tmp.data.id).select('id')
    expect(del.data).toHaveLength(1)
  })

  it('1. the client reads their own rows', async () => {
    const { data, error } = await client.client.from('suggested_meals').select('id, name').eq('user_id', client.id)
    expect(error).toBeNull()
    expect(data).toEqual([{ id, name: 'Bigger bowl' }])
  })

  it('2. the client cannot insert, update or delete', async () => {
    const ins = await client.client.from('suggested_meals').insert(row(client.id, coach.id, { name: 'Mine' }))
    expect(ins.error).not.toBeNull()
    await client.client.from('suggested_meals').update({ name: 'Hacked' }).eq('id', id)
    await client.client.from('suggested_meals').delete().eq('id', id)
    const { data } = await admin.from('suggested_meals').select('name').eq('id', id).single()
    expect(data.name).toBe('Bigger bowl')
  })

  it('5. owner and author cannot be changed', async () => {
    const a = await coach.client.from('suggested_meals').update({ user_id: solo.id }).eq('id', id)
    expect(a.error).not.toBeNull()
    const b = await coach.client.from('suggested_meals').update({ coach_id: other.id }).eq('id', id)
    expect(b.error).not.toBeNull()
  })

  it.each([
    ['a free-text key in items', { items: [item({ note: 'for diabetes' })] }],
    ['21 foods', { items: Array.from({ length: 21 }, () => item()) }],
    ['a string calorie', { items: [item({ calories: '260' })] }],
    ['no foods', { items: [] }],
    ['a 61-char name', { name: 'x'.repeat(61) }],
    ['a padded name', { name: ' Bowl ' }],
    ['a sixth slot', { meal: 'pre_workout' }],
    ['three day types', { day_types: ['A', 'B', 'C'] }],
  ])('6. rejects %s', async (_, over) => {
    const { error } = await coach.client.from('suggested_meals').insert(row(client.id, coach.id, over))
    expect(error).not.toBeNull()
  })

  it('10. an unrelated coach reads nothing and cannot write', async () => {
    const r = await other.client.from('suggested_meals').select('id').eq('user_id', client.id)
    expect(r.data).toEqual([])
    const w = await other.client.from('suggested_meals').insert(row(client.id, other.id))
    expect(w.error).not.toBeNull()
  })

  it('10b. a coach cannot write as another coach', async () => {
    const w = await other.client.from('suggested_meals').insert(row(client.id, coach.id))
    expect(w.error).not.toBeNull()
  })

  it('11. anon reads nothing', async () => {
    const anon = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } })
    const { data } = await anon.from('suggested_meals').select('id')
    expect(data ?? []).toEqual([])
  })

  it('12. deleting a suggestion keeps the logged food and nulls the link', async () => {
    const s = await coach.client.from('suggested_meals').insert(row(client.id, coach.id, { name: 'Linked' })).select('id').single()
    const log = await client.client.from('nutrition_log').insert({
      user_id: client.id, food: 'Rice', calories: 260, logged_date: today, meal: 'lunch', suggested_meal_id: s.data.id,
    }).select('id').single()
    expect(log.error).toBeNull()
    // The coach reads the link through the existing active-only policy.
    const seen = await coach.client.from('nutrition_log').select('suggested_meal_id').eq('id', log.data.id).single()
    expect(seen.data.suggested_meal_id).toBe(s.data.id)
    await coach.client.from('suggested_meals').delete().eq('id', s.data.id)
    const { data } = await admin.from('nutrition_log').select('food, suggested_meal_id').eq('id', log.data.id).single()
    expect(data).toEqual({ food: 'Rice', suggested_meal_id: null })
  })
})

describe('4. the cap is per client and author', () => {
  it('the 31st row for one pair is refused; another coach is not blocked', async () => {
    const capClient = await makeUser('client', 'sm-cap')
    all.push(capClient)
    await relate(coach.id, capClient.id)
    const rows = Array.from({ length: 30 }, (_, i) => row(capClient.id, coach.id, { name: `Meal ${i}` }))
    expect((await coach.client.from('suggested_meals').insert(rows)).error).toBeNull()
    const over = await coach.client.from('suggested_meals').insert(row(capClient.id, coach.id, { name: 'One more' }))
    expect(over.error?.message).toContain('suggested_meals_cap')
    // A second coach for the same client (admin-seeded, as a later coach would
    // be) is not counted against the first coach's 30.
    await admin.from('coach_clients').update({ status: 'offboarded' }).eq('coach_id', coach.id).eq('client_id', capClient.id)
    await relate(nextCoach.id, capClient.id)
    const mine = await nextCoach.client.from('suggested_meals').insert(row(capClient.id, nextCoach.id))
    expect(mine.error).toBeNull()
  }, 30000)
})

describe('after the relationship ends', () => {
  let id
  beforeAll(async () => {
    const { data } = await admin.from('suggested_meals').insert(row(client.id, coach.id, { name: 'Before leaving' })).select('id').single()
    id = data.id
    await admin.from('coach_clients').update({ status: 'offboarded' }).eq('coach_id', coach.id).eq('client_id', client.id)
  })

  it('8. the former coach reads nothing and cannot write', async () => {
    expect((await coach.client.from('suggested_meals').select('id').eq('user_id', client.id)).data).toEqual([])
    await coach.client.from('suggested_meals').update({ name: 'Changed' }).eq('id', id)
    await coach.client.from('suggested_meals').delete().eq('id', id)
    const { data } = await admin.from('suggested_meals').select('name').eq('id', id).single()
    expect(data.name).toBe('Before leaving')
    expect((await coach.client.from('suggested_meals').insert(row(client.id, coach.id))).error).not.toBeNull()
  })

  it('8b. the client still reads them and can still log one', async () => {
    const { data } = await client.client.from('suggested_meals').select('id').eq('id', id)
    expect(data).toHaveLength(1)
    const log = await client.client.from('nutrition_log').insert({
      user_id: client.id, food: 'Rice', calories: 260, logged_date: today, meal: 'lunch', suggested_meal_id: id,
    })
    expect(log.error).toBeNull()
  })

  it('9. a new coach reads none of the former coach\'s rows and cannot change them', async () => {
    await relate(nextCoach.id, client.id)
    expect((await nextCoach.client.from('suggested_meals').select('id').eq('user_id', client.id)).data).toEqual([])
    await nextCoach.client.from('suggested_meals').update({ name: 'Mine now' }).eq('id', id)
    await nextCoach.client.from('suggested_meals').delete().eq('id', id)
    const { data } = await admin.from('suggested_meals').select('name').eq('id', id).single()
    expect(data.name).toBe('Before leaving')
  })
})

describe('7. two-step sign-in', () => {
  // RFC 6238 TOTP so the test can act as the authenticator app (as twoFactor.test.js).
  function base32(s) {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let bits = ''
    for (const c of s.replace(/=+$/, '').toUpperCase()) bits += A.indexOf(c).toString(2).padStart(5, '0')
    const out = []
    for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2))
    return Buffer.from(out)
  }
  function totp(secret) {
    const counter = Buffer.alloc(8)
    counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000 / 30)))
    const h = createHmac('sha1', base32(secret)).update(counter).digest()
    const o = h[h.length - 1] & 0xf
    const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]
    return String(n % 1e6).padStart(6, '0')
  }

  it('a password-only session on an enrolled account is refused', async () => {
    const c = await makeUser('client', 'sm-mfa')
    all.push(c)
    await admin.from('suggested_meals').insert(row(c.id, nextCoach.id))
    const { data: f } = await c.client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'test' })
    await c.client.auth.mfa.challengeAndVerify({ factorId: f.id, code: totp(f.totp.secret) })
    const half = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } })
    await half.auth.signInWithPassword({ email: c.email, password: 'Test-Passw0rd!1' })
    const { data, error } = await half.from('suggested_meals').select('id').eq('user_id', c.id)
    expect(data).toBeNull()
    expect(error?.message).toBe('mfa_required')
    const ok = await c.client.from('suggested_meals').select('id').eq('user_id', c.id)
    expect(ok.data).toHaveLength(1)
  })
})

describe('13. erasure (service role)', () => {
  it('deletes by user_id and by coach_id', async () => {
    const a = await makeUser('client', 'sm-erase-client')
    const b = await makeUser('coach', 'sm-erase-coach')
    all.push(a, b)
    await admin.from('suggested_meals').insert([row(a.id, b.id), row(client.id, b.id)])
    const byUser = await admin.from('suggested_meals').delete().eq('user_id', a.id).select('id')
    expect(byUser.error).toBeNull()
    expect(byUser.data).toHaveLength(1)
    const byCoach = await admin.from('suggested_meals').delete().eq('coach_id', b.id).select('id')
    expect(byCoach.error).toBeNull()
    expect(byCoach.data).toHaveLength(1)
  })
})
