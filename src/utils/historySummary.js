// The coach's History line: figures only, no sentence (founder rule).
// docs/features/client-setup-guide/ (spec AC 20-23, ux §6, copy.md).
import { COACH_HISTORY } from './setupGuideCopy'

// { [userId]: { foodDays, weighIns } } from history_imports rows. Food days and
// weigh-ins stay separate: a date can carry both (spec Q5).
export function sumImports(rows) {
  const out = {}
  for (const r of rows || []) {
    if (!r?.user_id) continue
    const s = (out[r.user_id] ||= { foodDays: 0, weighIns: 0 })
    s.foodDays += Number(r.food_days) || 0
    s.weighIns += Number(r.weigh_ins) || 0
  }
  return out
}

const days = (n) => `${n.toLocaleString()} ${n === 1 ? 'day' : 'days'}`
const weighIns = (m) => `${m.toLocaleString()} ${m === 1 ? 'weigh-in' : 'weigh-ins'}`

// The line for one client, or null when there is nothing honest to show: a
// null sum means the read failed or has not landed, which must never read as
// "none" (AC 21). `short` drops "imported" for the roster's narrow column.
export function historyLine(sum, { short = false } = {}) {
  if (!sum) return null
  const n = Number(sum.foodDays) || 0
  const m = Number(sum.weighIns) || 0
  const c = COACH_HISTORY
  if (n > 0 && m > 0) return short ? c.short(days(n), weighIns(m)) : c.full(days(n), weighIns(m))
  if (n > 0) return short ? c.shortDays(days(n)) : c.days(days(n))
  if (m > 0) return short ? c.shortWeighIns(weighIns(m)) : c.weighIns(weighIns(m))
  return c.none
}
