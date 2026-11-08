import { parseCsv, normHeader, headerUnit, parseNumber } from './csv'

// A client's past food and weight, read from export files in the browser and
// handed to the import_history RPC, which re-checks everything. Daily totals
// and weigh-ins only: every export spells foods differently, and a coach reads
// trends, not old diaries. Design: docs/client-migration-design.md.
//
// Reads, by header:
//   - wide nutrition: a date column plus any of calories, protein, carbs, fat.
//     Several rows on one date (MyFitnessPal's per-meal summary) are summed.
//   - wide weight: a date column plus weight, with the unit in the header's
//     brackets or a unit column.
//   - long biometrics (Cronometer): day, metric, unit, amount.

export const SOURCE_LABELS = { myfitnesspal: 'MyFitnessPal', cronometer: 'Cronometer', spreadsheet: 'spreadsheet' }

const DATE_COLS = new Set(['date', 'day', 'logged date', 'log date'])
const FOOD_COLS = {
  calories: new Set(['calories', 'energy', 'kcal', 'calories consumed', 'total calories']),
  protein: new Set(['protein']),
  carbs: new Set(['carbs', 'carbohydrates', 'carbohydrate', 'total carbs']),
  fat: new Set(['fat', 'total fat']),
}
const WEIGHT_COLS = new Set(['weight', 'body weight', 'bodyweight', 'scale weight'])

export function normUnit(u) {
  const s = String(u || '').toLowerCase().trim()
  if (/^(lb|lbs|pound|pounds)$/.test(s)) return 'lbs'
  if (/^(kg|kgs|kilogram|kilograms)$/.test(s)) return 'kg'
  return null
}

// "2024-03-01", "2024-03-01 08:15", "2024/3/1", "3/1/2024", "3/1/24" -> "2024-03-01".
// Slashed dates with the year last are read month first: the product is US-only.
export function parseDate(v) {
  const s = String(v || '').trim()
  let y, m, d
  let t = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[T\s])/)
  if (t) [, y, m, d] = t
  else if ((t = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?:$|\s)/))) {
    [, m, d, y] = t
    if (y.length === 2) y = `20${y}`
  } else return null
  const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const dt = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== iso ? null : iso
}

function detectSource(name, headers) {
  const n = name.toLowerCase()
  if (/myfitnesspal|nutrition-summary|measurement-summary/.test(n) || headers.includes('meal')) return 'myfitnesspal'
  if (/cronometer|dailysummary|biometrics|servings/.test(n) || headers.includes('metric')) return 'cronometer'
  return 'spreadsheet'
}

// files: [{ name, text }] -> {
//   food: { [date]: { calories, protein, carbs, fat } },  (macros null when absent)
//   weights: { [date]: { weight, unit } },                (unit null when unknown)
//   source, files: [{ name, food, weights }], unread: [names], needsUnit }
export function parseHistoryFiles(files) {
  const food = {}
  const weights = {}
  const read = []
  const unread = []
  const sources = new Set()

  for (const file of files) {
    const table = parseCsv(file.text)
    const raw = table[0] || []
    const head = raw.map(normHeader)
    const dateCol = head.findIndex(h => DATE_COLS.has(h))
    let foodDays = 0
    let weighIns = 0

    if (dateCol >= 0 && head.includes('metric') && head.includes('amount')) {
      // Long biometrics: one row per measurement.
      const mi = head.indexOf('metric'), ai = head.indexOf('amount'), ui = head.indexOf('unit')
      for (const r of table.slice(1)) {
        if (!/^(body )?weight$/i.test((r[mi] || '').trim())) continue
        const date = parseDate(r[dateCol]); const w = parseNumber(r[ai])
        if (!date || w == null) continue
        weights[date] = { weight: w, unit: normUnit(ui >= 0 ? r[ui] : null) }
        weighIns++
      }
    } else if (dateCol >= 0) {
      const col = {}
      head.forEach((h, i) => {
        for (const [k, names] of Object.entries(FOOD_COLS)) if (col[k] == null && names.has(h)) col[k] = i
      })
      const wi = head.findIndex(h => WEIGHT_COLS.has(h))
      const ui = head.findIndex(h => h === 'unit' || h === 'units')
      const wUnit = wi >= 0 ? normUnit(headerUnit(raw[wi])) : null
      const dayCalories = {}
      for (const r of table.slice(1)) {
        const date = parseDate(r[dateCol])
        if (!date) continue
        if (col.calories != null) {
          const day = (food[date] ||= { calories: 0, protein: null, carbs: null, fat: null, _file: file.name })
          // Another file already gave this date: the first file wins whole
          // days, so two exports of the same diary don't add up to double.
          if (day._file === file.name) {
            day.calories += parseNumber(r[col.calories]) || 0
            for (const k of ['protein', 'carbs', 'fat']) {
              const n = col[k] == null ? null : parseNumber(r[col[k]])
              if (n != null) day[k] = (day[k] || 0) + n
            }
            dayCalories[date] = true
          }
        }
        if (wi >= 0) {
          const w = parseNumber(r[wi])
          if (w != null && w > 0) {
            weights[date] = { weight: w, unit: wUnit || normUnit(ui >= 0 ? r[ui] : null) }
            weighIns++
          }
        }
      }
      foodDays = Object.keys(dayCalories).length
    }

    if (foodDays || weighIns) {
      read.push({ name: file.name, food: foodDays, weights: weighIns })
      sources.add(detectSource(file.name, head))
    } else {
      unread.push(file.name)
    }
  }

  // A day with no calories is not a logged day.
  for (const [d, v] of Object.entries(food)) {
    delete v._file
    if (!(v.calories > 0)) delete food[d]
  }

  const source = sources.has('myfitnesspal') ? 'myfitnesspal' : sources.has('cronometer') ? 'cronometer' : 'spreadsheet'
  const needsUnit = Object.values(weights).some(w => !w.unit)
  return { food, weights, source, files: read, unread, needsUnit }
}

const WEIGHT_BOUNDS = { lbs: [50, 1000], kg: [20, 450] }

// The RPC's payload for the window [floor, cutoff), with numbers in the RPC's
// bounds. Returns { food, weights, before, after, unusable }: rows, and counts
// of what was left out and why.
export function toPayload(parsed, { cutoff, floor, unit }) {
  const out = { food: [], weights: [], before: 0, after: 0, unusable: 0 }
  const place = (d) => (d >= cutoff ? 'after' : d < floor ? 'before' : null)
  for (const [date, v] of Object.entries(parsed.food).sort()) {
    const where = place(date)
    if (where) { out[where]++; continue }
    const calories = Math.round(v.calories)
    const macro = (n) => (n == null ? null : Math.round(n))
    const row = { date, calories, protein: macro(v.protein), carbs: macro(v.carbs), fat: macro(v.fat) }
    if (calories < 1 || calories > 15000 || ['protein', 'carbs', 'fat'].some(k => row[k] != null && (row[k] < 0 || row[k] > 2000))) {
      out.unusable++; continue
    }
    out.food.push(row)
  }
  for (const [date, v] of Object.entries(parsed.weights).sort()) {
    const where = place(date)
    if (where) { out[where]++; continue }
    const u = v.unit || unit
    const [lo, hi] = WEIGHT_BOUNDS[u] || [Infinity, -Infinity]
    if (!(v.weight >= lo && v.weight <= hi)) { out.unusable++; continue }
    out.weights.push({ date, weight: Math.round(v.weight * 100) / 100, unit: u })
  }
  return out
}

// "Mar 1 – Aug 30, 2026" (one year) or "Dec 3, 2025 – Feb 1, 2026".
export function dateRangeLabel(from, to) {
  const f = (d, withYear) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC' })
  if (!from || !to) return ''
  if (from === to) return f(from, true)
  return from.slice(0, 4) === to.slice(0, 4) ? `${f(from, false)} – ${f(to, true)}` : `${f(from, true)} – ${f(to, true)}`
}
