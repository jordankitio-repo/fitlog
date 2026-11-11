import { parseCsv, normHeader, parseNumber } from './csv'
import { checkTargets } from './targetChecks'

// A coach's list of clients for the invite sheet (components/InviteListSheet):
// pasted text or a CSV file, with or without a header row. Each row becomes
// { name, email, plan, problem }, where plan is the optional starting targets
// (invitations.plan) and problem is why the row can't be sent as written.
// Account checks (already a client, a coach account...) happen after, against
// the database. Design: docs/client-migration-design.md.

export const MAX_INVITES = 50

const PLAN_KEYS = ['calories', 'protein', 'carbs', 'fat', 'steps', 'cardio_minutes']
const PLAN_LABELS = {
  calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', steps: 'Steps', cardio_minutes: 'Cardio',
}

// Normalized header -> field.
const ALIASES = {
  email: 'email', 'e-mail': 'email', 'email address': 'email', 'e-mail address': 'email',
  name: 'name', 'full name': 'name', client: 'name', 'client name': 'name',
  'first name': 'first', firstname: 'first', first: 'first',
  'last name': 'last', lastname: 'last', surname: 'last', last: 'last',
  calories: 'calories', kcal: 'calories', calorie: 'calories', energy: 'calories',
  protein: 'protein', carbs: 'carbs', carbohydrates: 'carbs', carb: 'carbs', fat: 'fat',
  steps: 'steps', cardio: 'cardio_minutes', 'cardio minutes': 'cardio_minutes', 'cardio min': 'cardio_minutes',
}

const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/

export const INVITE_TEMPLATE = 'name,email,calories,protein,carbs,fat,steps,cardio_minutes\nSam Lee,sam@example.com,2200,160,240,70,9000,30\n'

// "Sam Lee <sam@x.com>" -> { name, email }
function splitAddress(cell) {
  const m = cell.match(/^\s*"?([^"<]*?)"?\s*<\s*([^>]+?)\s*>\s*$/)
  return m ? { name: m[1].trim(), email: m[2].trim() } : { name: '', email: cell.trim() }
}

export function parseInviteList(text) {
  const table = parseCsv(text)
  if (!table.length) return { rows: [], ignored: [], overflow: 0 }

  const head = table[0].map(normHeader)
  const hasHeader = !table[0].some(c => c.includes('@')) && head.some(h => ALIASES[h] === 'email')
  const raw = []
  let ignored = []

  if (hasHeader) {
    const col = {}
    head.forEach((h, i) => { const f = ALIASES[h]; if (f && col[f] == null) col[f] = i })
    ignored = table[0].filter((h, i) => !ALIASES[head[i]] && h.trim()).map(h => h.trim())
    for (const r of table.slice(1)) {
      const get = (f) => (col[f] == null ? '' : (r[col[f]] || '').trim())
      const name = get('name') || [get('first'), get('last')].filter(Boolean).join(' ')
      const plan = {}
      for (const k of PLAN_KEYS) if (col[k] != null && get(k) !== '') plan[k] = get(k)
      raw.push({ name, email: get('email'), plan })
    }
  } else {
    // No header: a cell with an @ is an address; the other cells are the name.
    // A line of several addresses is several clients.
    for (const r of table) {
      const cells = r.map(c => c.trim()).filter(Boolean)
      const addresses = cells.filter(c => c.includes('@'))
      if (addresses.length > 1) {
        for (const a of addresses) raw.push({ ...splitAddress(a), plan: {} })
      } else if (addresses.length === 1) {
        const a = splitAddress(addresses[0])
        const name = a.name || cells.filter(c => !c.includes('@')).join(' ')
        raw.push({ name, email: a.email, plan: {} })
      } else {
        raw.push({ name: cells.join(' '), email: '', plan: {} })
      }
    }
  }

  const seen = new Set()
  const rows = raw.slice(0, MAX_INVITES).map((r, i) => {
    const email = r.email.toLowerCase()
    const name = r.name.slice(0, 80)
    let problem = null
    if (!email) problem = 'No email'
    else if (!EMAIL_RE.test(email)) problem = 'Not an email'
    else if (seen.has(email)) problem = 'Listed twice'
    seen.add(email)

    // Targets as numbers ("2,000" is 2000), checked with the same bounds as
    // the coach's targets form.
    const plan = {}
    for (const [k, v] of Object.entries(r.plan)) {
      const n = parseNumber(v)
      plan[k] = n == null ? v : n
    }
    const { errors } = checkTargets(plan)
    const bad = PLAN_KEYS.find(k => errors[k])
    if (!problem && bad) problem = `${PLAN_LABELS[bad]}: ${errors[bad].charAt(0).toLowerCase()}${errors[bad].slice(1)}`
    return { line: i + 1, name, email, plan: Object.keys(plan).length ? plan : null, problem }
  })
  return { rows, ignored, overflow: Math.max(0, raw.length - MAX_INVITES) }
}

// "2,200 cal · 160 P · 240 C · 70 F · 9,000 steps · 30 min cardio"
export function planSummary(plan) {
  if (!plan) return ''
  const f = (n) => Number(n).toLocaleString()
  return [
    plan.calories != null && `${f(plan.calories)} cal`,
    plan.protein != null && `${f(plan.protein)} P`,
    plan.carbs != null && `${f(plan.carbs)} C`,
    plan.fat != null && `${f(plan.fat)} F`,
    plan.steps != null && `${f(plan.steps)} steps`,
    plan.cardio_minutes != null && `${f(plan.cardio_minutes)} min cardio`,
  ].filter(Boolean).join(' · ')
}
