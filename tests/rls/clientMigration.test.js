// Client migration (20261107000000_client_migration): an invite carries a
// plan that becomes the client's targets on accept, recorded as the coach's;
// a client imports their own history, only into time before they started,
// and only through import_history. Design: docs/client-migration-design.md.
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { admin, makeUser, relate, cleanupUsers, today } from './helpers.js'

const all = []
const day = (n) => {
  const d = new Date(`${today}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const plan = { calories: 2200, protein: 160, steps: 9000 }

async function invite(coach, email, extra = {}) {
  const { data, error } = await coach.client.from('invitations')
    .insert({ coach_id: coach.id, client_email: email, ...extra }).select('id, token').single()
  if (error) throw error
  return data
}

describe('an invite carries a plan', () => {
  let coach
  beforeAll(async () => {
    coach = await makeUser('coach', 'cm-coach')
    all.push(coach)
  }, 60000)

  it.each([
    ['an unknown field', { calories: 2000, weight_goal: 150 }],
    ['calories out of bounds', { calories: 400 }],
    ['a fraction', { protein: 150.5 }],
    ['a string', { steps: '9000' }],
    ['not an object', [2000]],
  ])('rejects %s', async (_, bad) => {
    const { error } = await coach.client.from('invitations').insert({ coach_id: coach.id, client_email: 'x@example.test', plan: bad })
    expect(error).not.toBeNull()
  })

  it('accepting in the browser writes the plan as the coach, keeps a weight goal, and clears the invite copy', async () => {
    const solo = await makeUser('solo', 'cm-solo')
    all.push(solo)
    await admin.from('targets').insert({ user_id: solo.id, calories: 1800, weight_goal: 150 })
    const inv = await invite(coach, solo.email, { plan, client_name: 'Sam Lee', account_exists: true })

    const { error } = await solo.client.rpc('accept_invitation', { p_token: inv.token })
    expect(error).toBeNull()

    const { data: t } = await admin.from('targets').select('calories, protein, carbs, steps, weight_goal, updated_by').eq('user_id', solo.id).single()
    expect(t).toEqual({ calories: 2200, protein: 160, carbs: null, steps: 9000, weight_goal: 150, updated_by: coach.id })
    const { data: v } = await admin.from('target_versions').select('calories, set_by').eq('user_id', solo.id)
      .order('effective_date', { ascending: false }).limit(1).single()
    expect(v).toEqual({ calories: 2200, set_by: coach.id })
    const { data: i } = await admin.from('invitations').select('status, plan, client_name').eq('id', inv.id).single()
    expect(i).toEqual({ status: 'accepted', plan: null, client_name: null })
  })

  it('a new account accepted by the server takes the coach\'s name for them and the plan from 1970', async () => {
    const fresh = await makeUser('solo', 'cm-fresh')
    all.push(fresh)
    await admin.from('profiles').update({ full_name: null }).eq('id', fresh.id)
    const inv = await invite(coach, fresh.email, { plan, client_name: 'Ava Cole' })

    const { error } = await admin.rpc('accept_invitation', { p_token: inv.token, p_user_id: fresh.id })
    expect(error).toBeNull()
    const { data: p } = await admin.from('profiles').select('full_name, role').eq('id', fresh.id).single()
    expect(p).toEqual({ full_name: 'Ava Cole', role: 'client' })
    const { data: v } = await admin.from('target_versions').select('effective_date, calories, set_by').eq('user_id', fresh.id)
    expect(v).toEqual([{ effective_date: '1970-01-01', calories: 2200, set_by: coach.id }])
  })

  it('an invite without a plan leaves targets alone', async () => {
    const other = await makeUser('solo', 'cm-noplan')
    all.push(other)
    const inv = await invite(coach, other.email, { plan: { calories: null } })
    await admin.rpc('accept_invitation', { p_token: inv.token, p_user_id: other.id })
    const { data } = await admin.from('targets').select('user_id').eq('user_id', other.id)
    expect(data).toEqual([])
  })
})

describe('history imports', () => {
  let client, coach, stranger
  beforeAll(async () => {
    coach = await makeUser('coach', 'cm-hcoach')
    stranger = await makeUser('coach', 'cm-hstranger')
    client = await makeUser('client', 'cm-hclient')
    all.push(coach, stranger, client)
    await relate(coach.id, client.id)
    // First day on Gardnr: a meal logged 10 days ago.
    await admin.from('nutrition_log').insert({ user_id: client.id, food: 'Oats', calories: 300, logged_date: day(-10) })
    // An Apple Health weigh-in from before then: not the client's own log.
    await admin.from('weight_log').insert({ user_id: client.id, weight: 180, unit: 'lbs', logged_date: day(-20), source: 'apple_health' })
  }, 60000)

  it('the window ends on the first day the client logged', async () => {
    const { data } = await client.client.rpc('history_import_window').single()
    expect(data).toEqual({ cutoff: day(-10), floor: day(-741) })
  })

  it('refuses a date on or after that day, all or nothing', async () => {
    const { error } = await client.client.rpc('import_history', {
      p_source: 'myfitnesspal', p_file_names: ['a.csv'],
      p_food: [{ date: day(-30), calories: 2000 }, { date: day(-10), calories: 2000 }], p_weights: [],
    })
    expect(error?.message).toMatch(/bad_food_row/)
    const { data } = await admin.from('history_imports').select('id').eq('user_id', client.id)
    expect(data).toEqual([])
  })

  let importId
  it('imports, skips a date that already has a weigh-in, and records the range', async () => {
    const { data, error } = await client.client.rpc('import_history', {
      p_source: 'myfitnesspal', p_file_names: ['Nutrition-Summary.csv'],
      p_food: [{ date: day(-30), calories: 2100, protein: 150, carbs: null, fat: 70 }, { date: day(-29), calories: 1900 }],
      p_weights: [{ date: day(-20), weight: 181, unit: 'lbs' }, { date: day(-30), weight: 82, unit: 'kg' }],
    })
    expect(error).toBeNull()
    expect(data).toMatchObject({ food_days: 2, weigh_ins: 1, skipped: 1 })
    importId = data.import_id
    const { data: imp } = await admin.from('history_imports').select('date_from, date_to, food_days, weigh_ins').eq('id', importId).single()
    expect(imp).toEqual({ date_from: day(-30), date_to: day(-29), food_days: 2, weigh_ins: 1 })
    const { data: rows } = await admin.from('nutrition_log').select('food, protein, carbs, meal').eq('import_id', importId).order('logged_date')
    expect(rows[0]).toEqual({ food: 'Daily total · MyFitnessPal', protein: 150, carbs: null, meal: null })
    const { data: w } = await admin.from('weight_log').select('source, unit').eq('import_id', importId)
    expect(w).toEqual([{ source: 'import', unit: 'kg' }])
  })

  it('a second import of the same dates adds nothing', async () => {
    const { error } = await client.client.rpc('import_history', {
      p_source: 'myfitnesspal', p_file_names: [], p_food: [{ date: day(-30), calories: 2100 }], p_weights: [],
    })
    expect(error?.message).toMatch(/nothing_to_import/)
  })

  it('imported days are not logging: streaks and last-logged ignore them', async () => {
    const { data: id } = await client.client.rpc('logging_identity', { p_today: today }).single()
    expect(id.days_logged).toBe(1)
    expect(id.longest_streak).toBe(1)
    const { data: last } = await coach.client.rpc('client_last_log_dates', { p_client_ids: [client.id] })
    expect(last).toEqual([{ user_id: client.id, last_logged_date: day(-10) }])
  })

  it('the coach reads the client\'s imports; another coach does not', async () => {
    const { data: mine } = await coach.client.from('history_imports').select('id').eq('user_id', client.id)
    expect(mine).toEqual([{ id: importId }])
    const { data: theirs } = await stranger.client.from('history_imports').select('id').eq('user_id', client.id)
    expect(theirs).toEqual([])
  })

  it('nobody writes an import row directly, and a coach cannot delete one', async () => {
    const { error } = await client.client.from('history_imports')
      .insert({ user_id: client.id, source: 'spreadsheet', date_from: day(-5), date_to: day(-5) })
    expect(error).not.toBeNull()
    await coach.client.from('history_imports').delete().eq('id', importId)
    const { data } = await admin.from('history_imports').select('id').eq('id', importId)
    expect(data).toHaveLength(1)
  })

  it('removing an import deletes exactly its rows', async () => {
    const { error } = await client.client.from('history_imports').delete().eq('id', importId)
    expect(error).toBeNull()
    const { data: food } = await admin.from('nutrition_log').select('food').eq('user_id', client.id)
    expect(food).toEqual([{ food: 'Oats' }])
    const { data: w } = await admin.from('weight_log').select('source').eq('user_id', client.id)
    expect(w).toEqual([{ source: 'apple_health' }])
  })
})

afterAll(async () => { await cleanupUsers(all) })
