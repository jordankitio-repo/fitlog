import { describe, it, expect, vi } from 'vitest'
import {
  SUGGESTION_CAP, NAME_MAX, FOODS_MAX,
  shiftDate, windowStart, loggedCounts, effectiveTags, matchesDay, dayTypesText,
  visibleToClient, sortSuggestions, inlineForSlots, itemsFromSlot, nameFromSlot,
  scaleItem, itemFromResult, checkSuggestion, toRow, rowsFromItems, validAmount,
  focusAfterDelete, writeOutcome, saveSuggestion, deleteSuggestion,
} from './suggestedMeals'
import { suggestedMealsCopy as copy } from './suggestedMealsCopy'

const TODAY = '2026-12-04'
const s = (over = {}) => ({ id: 'x', coach_id: 'c1', meal: 'lunch', name: 'Bowl', day_types: [], other_days: false, items: [], created_at: '2026-12-01T00:00:00Z', ...over })

describe('caps mirror the database', () => {
  it('30 per client and author, 60-char name, 20 foods', () => {
    expect([SUGGESTION_CAP, NAME_MAX, FOODS_MAX]).toEqual([30, 60, 20])
  })
})

describe('windowStart', () => {
  it('is 13 days back, so the window holds 14 dates', () => {
    expect(windowStart(TODAY)).toBe('2026-11-21')
  })
  it('crosses a month end and a year end', () => {
    expect(windowStart('2026-03-05')).toBe('2026-02-20')
    expect(windowStart('2027-01-03')).toBe('2026-12-21')
  })
  it('is not shifted by a DST weekend', () => {
    expect(windowStart('2026-03-15')).toBe('2026-03-02') // US spring forward 2026-03-08
    expect(windowStart('2026-11-08')).toBe('2026-10-26') // US fall back 2026-11-01
    expect(shiftDate('2026-03-08', 1)).toBe('2026-03-09')
  })
})

describe('loggedCounts (AC 7)', () => {
  it('no rows: no entry, read as 0', () => {
    expect(loggedCounts([], TODAY).get('a') ?? 0).toBe(0)
  })
  it('two rows on the same date count once', () => {
    const m = loggedCounts([
      { suggested_meal_id: 'a', logged_date: TODAY },
      { suggested_meal_id: 'a', logged_date: TODAY },
    ], TODAY)
    expect(m.get('a')).toBe(1)
  })
  it('today and today-13 count; today-14 (15 days back) and tomorrow do not', () => {
    const m = loggedCounts([
      { suggested_meal_id: 'a', logged_date: TODAY },
      { suggested_meal_id: 'a', logged_date: '2026-11-21' },
      { suggested_meal_id: 'a', logged_date: '2026-11-20' },
      { suggested_meal_id: 'a', logged_date: '2026-12-05' },
    ], TODAY)
    expect(m.get('a')).toBe(2)
  })
  it('counts suggestions apart and ignores unlinked rows', () => {
    const m = loggedCounts([
      { suggested_meal_id: 'a', logged_date: TODAY },
      { suggested_meal_id: 'b', logged_date: TODAY },
      { suggested_meal_id: 'b', logged_date: '2026-12-03' },
      { suggested_meal_id: null, logged_date: TODAY },
    ], TODAY)
    expect([m.get('a'), m.get('b'), m.size]).toEqual([1, 2, 2])
  })
  it('a deleted log row is absent from the read, so it is not counted', () => {
    const rows = [{ suggested_meal_id: 'a', logged_date: TODAY }, { suggested_meal_id: 'a', logged_date: '2026-12-02' }]
    const afterDelete = rows.slice(1)
    expect(loggedCounts(rows, TODAY).get('a')).toBe(2)
    expect(loggedCounts(afterDelete, TODAY).get('a')).toBe(1)
  })
  it('renders the same neutral form at every N', () => {
    expect(copy.coach.row.figure(0)).toBe('Logged 0 of last 14 days')
    expect(copy.coach.row.figure(14)).toBe('Logged 14 of last 14 days')
  })
})

describe('day-type tags (AC 10)', () => {
  const live = ['Training day', 'Rest']
  it('no tags = every day', () => {
    expect(matchesDay(s(), 'Training day', live)).toBe(true)
    expect(matchesDay(s(), null, live)).toBe(true)
  })
  it('a named tag matches its day type and misses another', () => {
    const t = s({ day_types: ['Training day'] })
    expect(matchesDay(t, 'Training day', live)).toBe(true)
    expect(matchesDay(t, 'Rest', live)).toBe(false)
    expect(matchesDay(t, null, live)).toBe(false)
  })
  it('other days matches a base day only', () => {
    const t = s({ other_days: true })
    expect(matchesDay(t, null, live)).toBe(true)
    expect(matchesDay(t, 'Training day', live)).toBe(false)
  })
  it('a vanished name is dropped: alone it becomes every day', () => {
    const t = s({ day_types: ['Old name'] })
    expect(effectiveTags(t, live)).toEqual({ names: [], otherDays: false, everyDay: true })
    expect(matchesDay(t, 'Rest', live)).toBe(true)
  })
  it('a vanished name with other days leaves only other days', () => {
    const t = s({ day_types: ['Old name'], other_days: true })
    expect(matchesDay(t, null, live)).toBe(true)
    expect(matchesDay(t, 'Rest', live)).toBe(false)
  })
  it('surrounding whitespace does not break a match', () => {
    expect(matchesDay(s({ day_types: ['Rest'] }), ' Rest ', [' Rest'])).toBe(true)
  })
  it('the coach cell reads the surviving names, or Every day', () => {
    const labels = { everyDay: copy.coach.row.everyDay, otherDays: copy.coach.modal.otherDays }
    expect(dayTypesText(s({ day_types: ['Training day'], other_days: true }), live, labels)).toBe('Training day, Other days')
    expect(dayTypesText(s({ day_types: ['Gone'] }), live, labels)).toBe('Every day')
  })
})

describe('visibleToClient (U8, AC 15)', () => {
  const list = [s({ id: 'a', coach_id: 'c1' }), s({ id: 'b', coach_id: 'old' })]
  it('with an active coach: only theirs', () => {
    expect(visibleToClient(list, 'c1').map((x) => x.id)).toEqual(['a'])
  })
  it('a former coach is excluded inline once a new coach is active', () => {
    expect(visibleToClient(list, 'new')).toEqual([])
  })
  it('with no active coach: every one held', () => {
    expect(visibleToClient(list, null).map((x) => x.id)).toEqual(['a', 'b'])
  })
})

describe('sortSuggestions', () => {
  it('MEALS order, then oldest first', () => {
    const out = sortSuggestions([
      s({ id: 'd', meal: 'dinner' }),
      s({ id: 'l2', created_at: '2026-12-02' }),
      s({ id: 'b', meal: 'breakfast' }),
      s({ id: 'l1', created_at: '2026-11-01' }),
    ])
    expect(out.map((x) => x.id)).toEqual(['b', 'l1', 'l2', 'd'])
  })
})

describe('inlineForSlots (AC 11, 14, 16)', () => {
  const many = (n, meal = 'lunch') => Array.from({ length: n }, (_, i) => s({ id: `${meal}${i}`, meal, created_at: `2026-11-0${i + 1}` }))
  it('no suggestions: nothing', () => {
    expect(inlineForSlots([], [])).toEqual([])
  })
  it('a filled slot gets nothing', () => {
    expect(inlineForSlots([{ meal: 'lunch' }], many(2))).toEqual([])
  })
  it.each([[1, 1, 0], [2, 2, 0], [3, 2, 1], [5, 2, 3]])('%i matches: %i shown, %i more', (n, shown, more) => {
    const [slot] = inlineForSlots([], many(n))
    expect([slot.shown.length, slot.more]).toEqual([shown, more])
  })
  it('the oldest two show, and slots come in MEALS order', () => {
    const out = inlineForSlots([{ meal: 'breakfast' }], [...many(3, 'snack'), ...many(3)])
    expect(out.map((x) => x.key)).toEqual(['lunch', 'snack'])
    expect(out[0].shown.map((x) => x.id)).toEqual(['lunch0', 'lunch1'])
  })
  it('filters by day type and by active coach', () => {
    const list = [s({ id: 'a', day_types: ['Rest'] }), s({ id: 'b', coach_id: 'old' }), s({ id: 'c' })]
    const out = inlineForSlots([], list, { dayType: 'Training day', liveNames: ['Training day', 'Rest'], activeCoachId: 'c1' })
    expect(out[0].shown.map((x) => x.id)).toEqual(['c'])
  })
})

describe('Suggest this meal (AC 5)', () => {
  const entries = [
    { id: 1, food: 'Rice', calories: 260, protein: 5, carbs: 57, fat: 0, serving_size: 200, serving_unit: 'g', logged_meal_id: 'm', logged_meal_name: 'Bowl', meal: 'lunch', user_id: 'u' },
    { id: 2, food: 'Egg', calories: 70, logged_meal_id: 'm', logged_meal_name: 'Bowl' },
  ]
  it('copies rows into exactly the seven keys with defaults', () => {
    const items = itemsFromSlot(entries)
    expect(Object.keys(items[0]).sort()).toEqual(['calories', 'carbs', 'fat', 'food', 'protein', 'serving_size', 'serving_unit'])
    expect(items[1]).toEqual({ food: 'Egg', calories: 70, protein: 0, carbs: 0, fat: 0, serving_size: 100, serving_unit: 'g' })
  })
  it('stops at the food cap', () => {
    expect(itemsFromSlot(Array.from({ length: 25 }, () => entries[1]))).toHaveLength(FOODS_MAX)
  })
  it('pre-fills the name only for one logged-meal container', () => {
    expect(nameFromSlot(entries)).toBe('Bowl')
    expect(nameFromSlot([entries[0], { ...entries[1], logged_meal_id: null }])).toBe('')
    expect(nameFromSlot([])).toBe('')
  })
})

describe('scaleItem', () => {
  const base = { food: 'Chicken', calories: 165, protein: 31, carbs: 0, fat: 4, serving_size: 100, serving_unit: 'g' }
  it('x1 is unchanged', () => {
    expect(scaleItem(base, 100)).toEqual(base)
  })
  it('x1.5, rounded to integers', () => {
    expect(scaleItem(base, 150)).toMatchObject({ calories: 248, protein: 47, fat: 6, serving_size: 150 })
  })
  it('keeps a non-gram unit', () => {
    const egg = { food: 'Egg', calories: 70, protein: 6, carbs: 0, fat: 5, serving_size: 1, serving_unit: 'serving' }
    expect(scaleItem(egg, 2)).toMatchObject({ calories: 140, protein: 12, serving_unit: 'serving', serving_size: 2 })
  })
  it('a search result becomes a 100 g base', () => {
    expect(itemFromResult({ name: 'Oats', calories: 389, protein: 16.9, carbs: 66, fat: 6.9 }))
      .toEqual({ food: 'Oats', calories: 389, protein: 17, carbs: 66, fat: 7, serving_size: 100, serving_unit: 'g' })
  })
})

describe('checkSuggestion (AC 2)', () => {
  const row = { base: { food: 'Rice', calories: 130, serving_size: 100, serving_unit: 'g' }, amount: '200' }
  const ok = { name: 'Bowl', meal: 'lunch', rows: [row] }
  it('a full form is valid', () => {
    expect(checkSuggestion(ok)).toEqual({})
  })
  it.each([
    ['blank name', { ...ok, name: '   ' }, 'name'],
    ['61-char name', { ...ok, name: 'x'.repeat(61) }, 'name'],
    ['no slot', { ...ok, meal: '' }, 'meal'],
    ['no foods', { ...ok, rows: [] }, 'items'],
    ['21 foods', { ...ok, rows: Array(21).fill(row) }, 'items'],
    ['amount 0', { ...ok, rows: [{ ...row, amount: '0' }] }, 'amount'],
    ['negative amount', { ...ok, rows: [{ ...row, amount: '-5' }] }, 'amount'],
    ['blank amount', { ...ok, rows: [{ ...row, amount: '' }] }, 'amount'],
  ])('%s is refused', (_, form, key) => {
    expect(checkSuggestion(form)[key]).toBe(true)
  })
  it('a 60-char name is fine', () => {
    expect(checkSuggestion({ ...ok, name: 'x'.repeat(60) })).toEqual({})
  })
  it('amount bounds', () => {
    expect([validAmount('0.5'), validAmount('10000'), validAmount('10001'), validAmount('abc')]).toEqual([true, true, false, false])
  })
})

describe('toRow', () => {
  it('trims the name, keeps only live tags sorted, scales items to the seven keys', () => {
    const row = toRow({
      name: '  Bowl ', meal: 'lunch', dayTypes: ['Rest', 'Gone', 'Lift'], otherDays: true,
      rows: [{ base: { food: 'Rice', calories: 130, protein: 3, carbs: 28, fat: 0, serving_size: 100, serving_unit: 'g' }, amount: '200' }],
    }, { userId: 'u', coachId: 'c', liveNames: ['Lift', 'Rest'] })
    expect(row).toEqual({
      user_id: 'u', coach_id: 'c', meal: 'lunch', name: 'Bowl', day_types: ['Lift', 'Rest'], other_days: true,
      items: [{ food: 'Rice', calories: 260, protein: 6, carbs: 56, fat: 0, serving_size: 200, serving_unit: 'g' }],
    })
  })
  it('round-trips through the edit form', () => {
    const items = [{ food: 'Rice', calories: 260, protein: 6, carbs: 56, fat: 0, serving_size: 200, serving_unit: 'g' }]
    const row = toRow({ name: 'B', meal: 'lunch', rows: rowsFromItems(items) }, { userId: 'u', coachId: 'c' })
    expect(row.items).toEqual(items)
  })
})

describe('words (AC 25)', () => {
  it('no banned word in any string', () => {
    const flat = []
    const walk = (o) => Object.values(o).forEach((v) => {
      if (typeof v === 'string') flat.push(v)
      else if (typeof v === 'function') flat.push(String(v.length ? v('x', 'Lunch') : v()))
      else walk(v)
    })
    walk(copy)
    const all = flat.join('\n').toLowerCase()
    for (const w of ['meal plan', 'personalized', 'personalised', 'custom', 'prescri', '—']) expect(all).not.toContain(w)
  })
})

describe('focusAfterDelete', () => {
  it('moves to the row that followed the deleted one', () => {
    expect(focusAfterDelete(['a', 'b', 'c'], 'a')).toBe('b')
    expect(focusAfterDelete(['a', 'b', 'c'], 'b')).toBe('c')
  })
  it('returns null for the last row, so focus goes to Add meal', () => {
    expect(focusAfterDelete(['a', 'b', 'c'], 'c')).toBeNull()
    expect(focusAfterDelete(['a'], 'a')).toBeNull()
  })
  it('returns null when the row is not in the list', () => {
    expect(focusAfterDelete(['a', 'b'], 'z')).toBeNull()
    expect(focusAfterDelete([], 'a')).toBeNull()
  })
})

// A stand-in for the Supabase client: records the chain, resolves to `result`.
function fakeDb(result) {
  const calls = []
  const q = {}
  for (const m of ['insert', 'update', 'delete', 'eq', 'select']) {
    q[m] = vi.fn((...args) => { calls.push([m, ...args]); return q })
  }
  q.then = (ok, bad) => Promise.resolve(result).then(ok, bad)
  return { db: { from: vi.fn((t) => { calls.push(['from', t]); return q }) }, calls }
}
const ROW = { user_id: 'u1', coach_id: 'c1', meal: 'lunch', name: 'Bowl', day_types: [], other_days: false, items: [] }

describe('writeOutcome', () => {
  it('cap error, other error, ok', () => {
    expect(writeOutcome({ error: { message: 'new row violates check suggested_meals_cap' } })).toBe('cap')
    expect(writeOutcome({ error: { message: 'boom' } })).toBe('error')
    expect(writeOutcome({ error: null, data: null })).toBe('ok')
  })
  it('expecting rows: none back is gone, one back is ok', () => {
    expect(writeOutcome({ error: null, data: [] }, { expectRows: true })).toBe('gone')
    expect(writeOutcome({ error: null, data: null }, { expectRows: true })).toBe('gone')
    expect(writeOutcome({ error: null, data: [{ id: 'x' }] }, { expectRows: true })).toBe('ok')
  })
  it('an error wins over an empty result', () => {
    expect(writeOutcome({ error: { message: 'boom' }, data: [] }, { expectRows: true })).toBe('error')
  })
})

describe('saveSuggestion', () => {
  it('update that matched zero rows is gone, not success', async () => {
    const { db, calls } = fakeDb({ data: [], error: null })
    expect(await saveSuggestion(db, { id: 's1', row: ROW })).toBe('gone')
    expect(calls).toContainEqual(['eq', 'id', 's1'])
    expect(calls).toContainEqual(['select', 'id'])
  })
  it('update that matched the row is ok, and writes only the editable columns', async () => {
    const { db, calls } = fakeDb({ data: [{ id: 's1' }], error: null })
    expect(await saveSuggestion(db, { id: 's1', row: ROW })).toBe('ok')
    const [, patch] = calls.find((c) => c[0] === 'update')
    expect(Object.keys(patch).sort()).toEqual(['day_types', 'items', 'meal', 'name', 'other_days'])
  })
  it('insert is ok without rows back, and reports the cap', async () => {
    const ok = fakeDb({ data: null, error: null })
    expect(await saveSuggestion(ok.db, { row: ROW })).toBe('ok')
    expect(ok.calls.some((c) => c[0] === 'select')).toBe(false)
    const cap = fakeDb({ data: null, error: { message: 'suggested_meals_cap' } })
    expect(await saveSuggestion(cap.db, { row: ROW })).toBe('cap')
  })
})

describe('deleteSuggestion', () => {
  it('delete that matched zero rows is gone, not success', async () => {
    const { db, calls } = fakeDb({ data: [], error: null })
    expect(await deleteSuggestion(db, 's1')).toBe('gone')
    expect(calls).toEqual([['from', 'suggested_meals'], ['delete'], ['eq', 'id', 's1'], ['select', 'id']])
  })
  it('delete that removed the row is ok; an error is error', async () => {
    expect(await deleteSuggestion(fakeDb({ data: [{ id: 's1' }], error: null }).db, 's1')).toBe('ok')
    expect(await deleteSuggestion(fakeDb({ data: null, error: { message: 'boom' } }).db, 's1')).toBe('error')
  })
})
