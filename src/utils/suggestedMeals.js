// Suggested meals: pure helpers. docs/features/meal-plans/design.md §4.
// A coach writes a few named meals for one client (suggested_meals); the
// client logs one in a tap. No Supabase import here: everything is testable.
import { MEALS } from './meals'

// Mirrors of the database caps (20261204000000_suggested_meals.sql).
export const SUGGESTION_CAP = 30
export const NAME_MAX = 60
export const FOODS_MAX = 20
export const WINDOW_DAYS = 14
export const INLINE_MAX = 2
const FOOD_NAME_MAX = 120
const UNIT_MAX = 16
const AMOUNT_MAX = 10000

const MEAL_ORDER = MEALS.map((m) => m.key)
export const MEAL_LABEL = Object.fromEntries(MEALS.map((m) => [m.key, m.label]))

// ── The 14-day figure ───────────────────────────────────────────────────────

// Calendar arithmetic on the date string itself (UTC), as weekdayOf does, so
// a DST weekend cannot shift it.
export function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// First date of the window ending on `today`, inclusive: 14 dates in all.
export const windowStart = (today) => shiftDate(today, -(WINDOW_DAYS - 1))

// rows: nutrition_log { suggested_meal_id, logged_date }. Returns Map(id → N),
// N = distinct dates in [today-13, today] with at least one row linked to id.
// A deleted log row is simply absent from `rows`, so it never counts.
export function loggedCounts(rows = [], today) {
  const start = windowStart(today)
  const dates = new Map()
  for (const r of rows) {
    const id = r?.suggested_meal_id
    const d = r?.logged_date
    if (!id || !d || d < start || d > today) continue
    if (!dates.has(id)) dates.set(id, new Set())
    dates.get(id).add(d)
  }
  return new Map([...dates].map(([id, set]) => [id, set.size]))
}

// ── Day-type tags (design.md A7) ────────────────────────────────────────────

// Tags whose name no longer exists in the client's current day types are
// dropped; with no named tag left and no "Other days", the meal shows every day.
export function effectiveTags(s, liveNames = []) {
  const live = new Set((liveNames || []).map((n) => String(n).trim()))
  const names = (s?.day_types || []).map((n) => String(n).trim()).filter((n) => live.has(n))
  const otherDays = !!s?.other_days
  return { names, otherDays, everyDay: names.length === 0 && !otherDays }
}

// Does suggestion `s` apply on a day whose day type is `dayType` (a name, or
// null for a base day)?
export function matchesDay(s, dayType, liveNames = []) {
  const t = effectiveTags(s, liveNames)
  if (t.everyDay) return true
  if (dayType == null || dayType === '') return t.otherDays
  return t.names.includes(String(dayType).trim())
}

// The coach row's day-type cell: names, then "Other days"; or "Every day".
export function dayTypesText(s, liveNames, { everyDay, otherDays }) {
  const t = effectiveTags(s, liveNames)
  if (t.everyDay) return everyDay
  return [...t.names, ...(t.otherDays ? [otherDays] : [])].join(', ')
}

// ── Which suggestions a client sees ─────────────────────────────────────────

// Inline on Today: only the active coach's, or every one held when the client
// has no active coach (ux.md U8).
export function visibleToClient(list = [], activeCoachId = null) {
  return activeCoachId ? list.filter((s) => s.coach_id === activeCoachId) : [...list]
}

// Where focus goes after a row is deleted (ux.md §1c): the row that followed
// it, or null (the page then focuses Add meal) when it was the last, or when
// it is not in the list at all.
export function focusAfterDelete(ids = [], deletedId) {
  const i = ids.indexOf(deletedId)
  return i >= 0 && i < ids.length - 1 ? ids[i + 1] : null
}

// MEALS order, then oldest first. Never by the figure.
export function sortSuggestions(list = []) {
  return [...list].sort((a, b) => {
    const m = MEAL_ORDER.indexOf(a.meal) - MEAL_ORDER.indexOf(b.meal)
    if (m) return m
    return String(a.created_at || '').localeCompare(String(b.created_at || ''))
  })
}

// Per EMPTY slot of the day, in MEALS order: the matching suggestions, at most
// INLINE_MAX shown, the rest counted in `more`. Slots with any entry, or with
// no match, are left out.
export function inlineForSlots(entries = [], list = [], { dayType = null, liveNames = [], activeCoachId = null } = {}) {
  const filled = new Set((entries || []).map((e) => e.meal))
  const visible = sortSuggestions(visibleToClient(list, activeCoachId))
    .filter((s) => matchesDay(s, dayType, liveNames))
  const out = []
  for (const key of MEAL_ORDER) {
    if (filled.has(key)) continue
    const matches = visible.filter((s) => s.meal === key)
    if (!matches.length) continue
    out.push({ key, label: MEAL_LABEL[key], shown: matches.slice(0, INLINE_MAX), more: Math.max(0, matches.length - INLINE_MAX) })
  }
  return out
}

// ── Authoring ───────────────────────────────────────────────────────────────

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d)

// A logged item in the stored 7-key shape, defaults as itemsFromEntries.
export function toItem(e) {
  return {
    food: String(e.food ?? '').trim().slice(0, FOOD_NAME_MAX),
    calories: Math.round(num(e.calories)),
    protein: Math.round(num(e.protein)),
    carbs: Math.round(num(e.carbs)),
    fat: Math.round(num(e.fat)),
    serving_size: num(e.serving_size, 100) > 0 ? num(e.serving_size, 100) : 100,
    serving_unit: String(e.serving_unit || 'g').slice(0, UNIT_MAX),
  }
}

// "Suggest this meal": a logged slot's rows → items (exactly the seven keys).
export const itemsFromSlot = (entries = []) => entries.slice(0, FOODS_MAX).map(toItem)

// The name to pre-fill from a slot: the logged meal's name only when every row
// belongs to one logged-meal container; otherwise empty.
export function nameFromSlot(entries = []) {
  if (!entries.length) return ''
  const id = entries[0].logged_meal_id
  if (!id || entries.some((e) => e.logged_meal_id !== id)) return ''
  return String(entries[0].logged_meal_name || '').trim().slice(0, NAME_MAX)
}

// A modal food row: the item as first added (`base`) and the amount the coach
// typed. Macros scale with amount / base serving, rounded (the stored type).
export function scaleItem(base, amount) {
  const a = Number(amount)
  const size = num(base.serving_size, 100) || 100
  const f = Number.isFinite(a) && a > 0 ? a / size : 0
  return {
    food: base.food,
    calories: Math.round(num(base.calories) * f),
    protein: Math.round(num(base.protein) * f),
    carbs: Math.round(num(base.carbs) * f),
    fat: Math.round(num(base.fat) * f),
    serving_size: Number.isFinite(a) ? a : 0,
    serving_unit: base.serving_unit || 'g',
  }
}

// A search result (per 100 g) → a base item at 100 g.
export const itemFromResult = (r) => toItem({ food: r.name, calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat, serving_size: 100, serving_unit: 'g' })

export const validAmount = (v) => {
  if (v === '' || v == null) return false
  const n = Number(v)
  return Number.isFinite(n) && n > 0 && n <= AMOUNT_MAX
}

// Form: { name, meal, rows: [{ base, amount }] }. Returns error flags keyed
// as ux.md §3 (name, meal, items, amount); empty object = valid.
export function checkSuggestion(form) {
  const errors = {}
  const name = String(form?.name ?? '').trim()
  if (!name || name.length > NAME_MAX) errors.name = true
  if (!MEAL_ORDER.includes(form?.meal)) errors.meal = true
  const rows = form?.rows || []
  if (!rows.length || rows.length > FOODS_MAX) errors.items = true
  else if (rows.some((r) => !validAmount(r.amount))) errors.amount = true
  return errors
}

// Form → suggested_meals row. Only tags that are still live are written.
export function toRow(form, { userId, coachId, liveNames = [] }) {
  const live = new Set(liveNames)
  return {
    user_id: userId,
    coach_id: coachId,
    meal: form.meal,
    name: String(form.name).trim(),
    day_types: [...new Set(form.dayTypes || [])].filter((n) => live.has(n)).sort(),
    other_days: !!form.otherDays,
    items: (form.rows || []).map((r) => toItem(scaleItem(r.base, r.amount))),
  }
}

// Stored row → modal rows: each item is its own base at its stored amount.
export const rowsFromItems = (items = []) =>
  items.map((i) => ({ base: toItem(i), amount: String(i.serving_size ?? 100) }))

// ── Writes ──────────────────────────────────────────────────────────────────

// A write's result → what the editor shows: 'ok', 'cap' (insert refused at
// SUGGESTION_CAP), 'gone' or 'error'. Update and delete ask for the affected
// ids back; no error but no row means nothing matched: the row was already
// deleted, the coaching relationship ended, or RLS hid it. PostgREST reports
// that as success, so it is caught here.
export function writeOutcome({ error, data } = {}, { expectRows = false } = {}) {
  if (error) return String(error.message || '').includes('suggested_meals_cap') ? 'cap' : 'error'
  if (expectRows && !(Array.isArray(data) && data.length > 0)) return 'gone'
  return 'ok'
}

// Insert (no `id`) or update (with `id`) one suggestion. `db` is the Supabase
// client, passed in so this file stays free of the import.
export async function saveSuggestion(db, { id = null, row }) {
  if (!id) return writeOutcome(await db.from('suggested_meals').insert(row))
  const { meal, name, day_types, other_days, items } = row
  const res = await db.from('suggested_meals')
    .update({ meal, name, day_types, other_days, items })
    .eq('id', id)
    .select('id')
  return writeOutcome(res, { expectRows: true })
}

export async function deleteSuggestion(db, id) {
  const res = await db.from('suggested_meals').delete().eq('id', id).select('id')
  return writeOutcome(res, { expectRows: true })
}
