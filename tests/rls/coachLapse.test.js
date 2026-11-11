// When a coach stops paying (20261111000000_coach_lapse): the coach loses the
// dashboard, the client loses nothing. Design: docs/coach-lapse-design.md.
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { admin, makeUser, relate, cleanupUsers, today } from './helpers.js'

const all = []
const daysAgoIso = (n) => new Date(Date.now() - n * 86400000).toISOString()
const dayStr = (n) => {
  const d = new Date(`${today}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - n)
  return d.toISOString().slice(0, 10)
}

async function subscribe(coach, status, extra = {}) {
  const { error } = await admin.from('subscriptions')
    .upsert({ coach_id: coach.id, status, ...extra }, { onConflict: 'coach_id' })
  if (error) throw error
}
async function setStatus(coach, status, extra = {}) {
  const { error } = await admin.from('subscriptions').update({ status, ...extra }).eq('coach_id', coach.id)
  if (error) throw error
}
async function lapsedAt(coach) {
  const { data } = await admin.from('subscriptions').select('lapsed_at').eq('coach_id', coach.id).single()
  return data.lapsed_at
}

afterAll(async () => {
  await admin.from('subscriptions').delete().in('coach_id', all.map((u) => u.id))
  await cleanupUsers(all)
})

describe('lapsed_at follows the status', () => {
  let coach
  beforeAll(async () => {
    coach = await makeUser('coach', 'lapse-track')
    all.push(coach)
  }, 60000)

  it('is null while paid, including past_due', async () => {
    await subscribe(coach, 'active')
    expect(await lapsedAt(coach)).toBeNull()
    await setStatus(coach, 'past_due')
    expect(await lapsedAt(coach)).toBeNull()
  })

  it('is stamped when the plan ends and kept across later lapsed statuses', async () => {
    await setStatus(coach, 'canceled')
    const first = await lapsedAt(coach)
    expect(first).not.toBeNull()
    await setStatus(coach, 'unpaid')
    expect(await lapsedAt(coach)).toBe(first)
  })

  it('clears when the coach pays again', async () => {
    await setStatus(coach, 'active')
    expect(await lapsedAt(coach)).toBeNull()
  })

  it('a solo subscription never lapses', async () => {
    const solo = await makeUser('solo', 'lapse-solo')
    all.push(solo)
    const { data, error } = await admin.from('subscriptions')
      .insert({ solo_id: solo.id, status: 'canceled' }).select('lapsed_at').single()
    expect(error).toBeNull()
    expect(data.lapsed_at).toBeNull()
  })
})

describe('the client of a lapsed coach', () => {
  let coach, client
  beforeAll(async () => {
    coach = await makeUser('coach', 'lapse-coach')
    client = await makeUser('client', 'lapse-client')
    all.push(coach, client)
    await relate(coach.id, client.id)
    await subscribe(coach, 'active')
  }, 60000)

  it('is told nothing while the coach is paid, or in the first 30 days', async () => {
    expect((await client.client.rpc('my_coach_paused')).data).toBe(false)
    await setStatus(coach, 'canceled', { lapsed_at: daysAgoIso(29) })
    expect((await client.client.rpc('my_coach_paused')).data).toBe(false)
  })

  it('is told after 30 days, and the link is still active', async () => {
    await setStatus(coach, 'canceled', { lapsed_at: daysAgoIso(31) })
    expect((await client.client.rpc('my_coach_paused')).data).toBe(true)
    const { data: rel } = await admin.from('coach_clients').select('status')
      .eq('coach_id', coach.id).eq('client_id', client.id).single()
    expect(rel.status).toBe('active')
  })

  it('can still log, and the coach can still read it on return', async () => {
    const { error } = await client.client.from('nutrition_log')
      .insert({ user_id: client.id, food: 'lapse-oats', calories: 300, logged_date: today })
    expect(error).toBeNull()
    await setStatus(coach, 'active')
    const { data } = await coach.client.from('nutrition_log').select('food').eq('user_id', client.id).eq('food', 'lapse-oats')
    expect(data).toHaveLength(1)
    expect((await client.client.rpc('my_coach_paused')).data).toBe(false)
  })

  it('cannot read the coach\'s subscription', async () => {
    const { data } = await client.client.from('subscriptions').select('lapsed_at').eq('coach_id', coach.id)
    expect(data).toEqual([])
  })
})

describe('the lapsed coach\'s summary', () => {
  let coach, a, b, other
  beforeAll(async () => {
    coach = await makeUser('coach', 'lapse-sum-coach')
    a = await makeUser('client', 'lapse-sum-a')
    b = await makeUser('client', 'lapse-sum-b')
    other = await makeUser('coach', 'lapse-sum-other')
    all.push(coach, a, b, other)
    await relate(coach.id, a.id)
    await relate(coach.id, b.id)
    await subscribe(coach, 'canceled', { lapsed_at: daysAgoIso(5) })
    await admin.from('nutrition_log').insert([
      { user_id: a.id, food: 'x1', calories: 100, logged_date: dayStr(1) },
      { user_id: a.id, food: 'x2', calories: 100, logged_date: dayStr(1) }, // same day, counted once
      { user_id: a.id, food: 'x3', calories: 100, logged_date: dayStr(2) },
      { user_id: b.id, food: 'x4', calories: 100, logged_date: dayStr(3) },
      { user_id: b.id, food: 'before', calories: 100, logged_date: dayStr(20) }, // before the lapse
    ])
  }, 60000)

  it('counts clients and distinct self-logged days since the lapse', async () => {
    const { data, error } = await coach.client.rpc('lapsed_coach_summary')
    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    expect(data[0].clients).toBe(2)
    expect(data[0].days_logged).toBe(3)
  })

  it('returns nothing to a coach who is not lapsed', async () => {
    const { data } = await other.client.rpc('lapsed_coach_summary')
    expect(data).toEqual([])
  })
})

describe('moving to a new coach', () => {
  async function invite(coach, email) {
    const { data, error } = await coach.client.from('invitations')
      .insert({ coach_id: coach.id, client_email: email, account_exists: true }).select('id, token').single()
    if (error) throw error
    return data
  }

  it('is blocked while the current coach is paid', async () => {
    const oldCoach = await makeUser('coach', 'lapse-mv-old1')
    const newCoach = await makeUser('coach', 'lapse-mv-new1')
    const client = await makeUser('client', 'lapse-mv-c1')
    all.push(oldCoach, newCoach, client)
    await relate(oldCoach.id, client.id)
    await subscribe(oldCoach, 'active')
    const inv = await invite(newCoach, client.email)
    const { error } = await client.client.rpc('accept_invitation', { p_token: inv.token })
    expect(error?.message).toMatch(/already_coached/)
  })

  it('ends the link to a lapsed coach and makes the new one', async () => {
    const oldCoach = await makeUser('coach', 'lapse-mv-old2')
    const newCoach = await makeUser('coach', 'lapse-mv-new2')
    const client = await makeUser('client', 'lapse-mv-c2')
    all.push(oldCoach, newCoach, client)
    await relate(oldCoach.id, client.id)
    await subscribe(oldCoach, 'canceled', { lapsed_at: daysAgoIso(2) })
    const inv = await invite(newCoach, client.email)
    const { error } = await client.client.rpc('accept_invitation', { p_token: inv.token })
    expect(error).toBeNull()
    const { data } = await admin.from('coach_clients').select('coach_id, status').eq('client_id', client.id)
    const by = Object.fromEntries(data.map((r) => [r.coach_id, r.status]))
    expect(by[oldCoach.id]).toBe('offboarded')
    expect(by[newCoach.id]).toBe('active')
  })

  it('a coach with no subscription row (billing off) is never treated as lapsed', async () => {
    const oldCoach = await makeUser('coach', 'lapse-mv-old3')
    const newCoach = await makeUser('coach', 'lapse-mv-new3')
    const client = await makeUser('client', 'lapse-mv-c3')
    all.push(oldCoach, newCoach, client)
    await relate(oldCoach.id, client.id)
    const inv = await invite(newCoach, client.email)
    const { error } = await client.client.rpc('accept_invitation', { p_token: inv.token })
    expect(error?.message).toMatch(/already_coached/)
    expect((await client.client.rpc('my_coach_paused')).data).toBe(false)
  })
})
