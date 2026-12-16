import { convertWeight, normUnit, unitLabel } from './weightTarget'
import { shortDate } from './dateHelpers'

const ALL = Object.freeze({ cardio: true, steps: true, weight: true })

// The Today panel's cells (components/TodayPanel) for one day. Subs are short
// ("of 1,850") because four share a phone's width; the bar carries the
// percentage the long form used to spell out.
//
// `show` filters the activity tiles (utils/activityVisibility); the default
// shows all three. `coached` changes one thing: a coached client is never
// told "Not logged" about the scale every day (their coach sets how often
// they weigh in). The sub reads the last weigh-in instead, `lastWeighIn` (a
// local YYYY-MM-DD, passed only when the viewed day is today), or nothing.
// The hidden "No weigh-in in 14 days" needs two facts: `isToday` (on an
// earlier day the 14 days are counted from today, so the sentence would be
// untrue) and `recentWeight === false` (the 14-day read succeeded and found
// none; `null` means the read failed or has not run, and says nothing).
export function todayCells({ totals, targets, hideCalories, cardioMinutes, steps, weight, show = ALL, coached = false, lastWeighIn = null, isToday = false, recentWeight = null }) {
  const num = (n) => Math.round(Number(n) || 0).toLocaleString()
  const pctOf = (actual, target) => (Number(target) > 0 ? Math.round((actual / target) * 100) : null)
  const of = (target, unit = '') => (Number(target) > 0 ? `of ${num(target)}${unit}` : 'No target')

  const macros = [
    ...(hideCalories ? [] : [{ key: 'calories', label: 'Calories', color: 'var(--color-calories)', value: num(totals.calories), target: targets?.calories, unit: '' }]),
    { key: 'protein', label: 'Protein', color: 'var(--color-protein)', value: `${num(totals.protein)}g`, target: targets?.protein, unit: 'g' },
    { key: 'carbs', label: 'Carbs', color: 'var(--color-carbs)', value: `${num(totals.carbs)}g`, target: targets?.carbs, unit: 'g' },
    { key: 'fat', label: 'Fat', color: 'var(--color-fat)', value: `${num(totals.fat)}g`, target: targets?.fat, unit: 'g' },
  ].map(({ target, unit, ...m }) => ({
    // `num` + `suffix` let the panel roll the figure (hooks/useCountUp);
    // `value` stays the final string, for the label and anything that reads it.
    ...m, num: Math.round(Number(m.key === 'calories' ? totals.calories : totals[m.key]) || 0), suffix: unit,
    sub: of(target, unit), pct: pctOf(m.key === 'calories' ? totals.calories : totals[m.key], target),
    // The bare target, for the Nutrition card's "118 / 160 g" (null = none).
    target: Number(target) > 0 ? Number(target) : null,
  }))

  // Weight carries a GOAL, not a daily target, so it takes no bar: a track
  // from zero to a goal weight measures nothing a person can act on. Within 1
  // unit IS the goal (scale noise exceeds that).
  const goalUnit = targets?.weight_goal ? normUnit(targets.weight_goal_unit) : null
  const current = weight && goalUnit
    ? Math.round(convertWeight(weight.weight, normUnit(weight.unit), goalUnit) * 10) / 10
    : null
  const diff = current != null ? Math.round((current - Number(targets.weight_goal)) * 10) / 10 : null
  const atGoal = diff != null && Math.abs(diff) < 1
  const weightSub = !weight ? (coached ? (lastWeighIn ? `Last ${shortDate(lastWeighIn)}` : '') : 'Not logged')
    : diff == null ? 'No goal'
    : atGoal ? 'At goal'
    // "{n} {unit} to goal" on EITHER side of the goal (copy.md #4, PM settled
    // it in scope): "below goal" was direction language, wrong for a bulk,
    // and the unit matters because the reading may be in lb and the goal kg.
    : `${Math.abs(diff).toFixed(1)} ${unitLabel(goalUnit)} to goal`

  const activity = [
    {
      key: 'cardio', label: 'Cardio', color: 'var(--color-cardio)',
      value: num(cardioMinutes), denom: ' min',
      sub: of(targets?.cardio_minutes, ' min'), pct: pctOf(cardioMinutes, targets?.cardio_minutes),
    },
    {
      key: 'steps', label: 'Steps', color: 'var(--color-steps)',
      value: steps != null ? num(steps) : '—',
      // With a target and nothing logged, 0: the ring shows its empty track.
      sub: of(targets?.steps), pct: pctOf(steps ?? 0, targets?.steps),
    },
    {
      key: 'weight', label: 'Weight', color: 'var(--color-weight)',
      value: weight ? `${weight.weight}` : '—',
      // Rolls to a new weigh-in (TodayPanel RollWeight); only weight does.
      num: weight && Number.isFinite(Number(weight.weight)) ? Number(weight.weight) : null,
      denom: weight ? ` ${unitLabel(weight.unit)}` : null,
      sub: weightSub, subTone: atGoal ? 'success' : null, pct: null,
      // Read by a screen reader when the tile would otherwise say only "—".
      ...(coached && !weight && isToday && recentWeight === false ? { srSub: 'No weigh-in in 14 days' } : {}),
    },
  ].filter((a) => show?.[a.key] !== false)
  return { macros, activity }
}

