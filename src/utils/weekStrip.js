import { addDays, parseLocalDateString, toLocalDateString } from './dateHelpers'

// The Today day rail's dates and motion maths (Today redesign,
// docs/features/today-template/day-change-motion.md §1). All dates are local
// YYYY-MM-DD strings; an "offset" is whole days from today (0 today, -1
// yesterday). Everything here is pure so it can be tested without a DOM.

export const PITCH = 48 // one day: a 44px cell plus a 4px gap
export const CELL = 44
export const FAR = 7 // a jump longer than this cuts instead of rolling
export const SLOP = 8 // px before a press becomes a drag
export const RESIST = 1 / 3 // drag travel past today (or past FAR days)
export const FLICK_MS = 100 // release velocity is projected this far ahead
export const VELOCITY_WINDOW = 80 // ms of pointer samples the velocity reads
export const WHEEL_GAP = 120 // ms, the fastest a trackpad may step

// Whole days from `fromIso` to `toIso` (negative when `toIso` is earlier).
// Counted on calendar dates, not milliseconds, so a DST change in between
// cannot turn a day into 23 or 25 hours and round the wrong way.
export function daysBetween(fromIso, toIso) {
  const utc = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) }
  return Math.round((utc(toIso) - utc(fromIso)) / 86400000)
}

// The offsets to draw: `reach` days each side of every centre, merged. During
// a roll the centres are the old and the new day, so no frame of the roll
// shows an undrawn edge; a far jump's two windows stay two windows (nothing
// between them is drawn, however many months apart).
export function railOffsets(centres, reach) {
  const set = new Set()
  for (const c of centres) for (let o = c - reach; o <= c + reach; o++) set.add(o)
  return [...set].sort((a, b) => a - b)
}

// The days at those offsets. Each carries its `offset`, which is where the
// rail places it: a day keeps its position while the selection moves, so the
// rail slides instead of redrawing.
//   weekday 'Mon', num 8, future (not pressable), today, selected.
// Days before the account existed are NOT disabled: a migrated client's
// imported history predates signup (architecture-review.md §2.1).
export function railDays(selectedIso, { today, offsets }) {
  const base = parseLocalDateString(today)
  return offsets.map((offset) => {
    const d = addDays(base, offset)
    const iso = toLocalDateString(d)
    return {
      iso,
      offset,
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      long: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      future: offset > 0,
      today: offset === 0,
      selected: iso === selectedIso,
    }
  })
}

// The selected day moved by `steps`, never past today.
export function stepDay(selectedIso, steps, today) {
  const next = toLocalDateString(addDays(parseLocalDateString(selectedIso), steps))
  return next > today ? today : next
}

// A tap or key roll of `n` days: one day 300ms, a week 480ms, never longer.
export function rollMs(n) {
  return Math.min(240 + 60 * Math.abs(n), 480)
}

// The settle after a drag, from the pixels still to travel.
export function settleMs(px) {
  return Math.min(Math.max(Math.abs(px) * 2.5, 200), 420)
}

// The finger's travel with the slop taken off, so the rail does not jump 8px
// when the drag engages.
export function slopped(dx, slop = SLOP) {
  if (Math.abs(dx) <= slop) return 0
  return dx - Math.sign(dx) * slop
}

// The rail's offset for a finger travel `dx` (px, + = right = back in time),
// with resistance past today and past FAR days either way. `selOff` is the
// selected day's offset (<= 0).
export function dragOffset(dx, selOff) {
  const fwdRoom = -selOff * PITCH // leftward travel left before today is centred
  const left = Math.min(fwdRoom, FAR * PITCH)
  const right = FAR * PITCH
  if (-dx > left) return -(left + (-dx - left) * RESIST)
  if (dx > right) return right + (dx - right) * RESIST
  return dx
}

// Pointer velocity in px/ms over the last `windowMs` of samples [{x, t}].
export function velocity(samples, windowMs = VELOCITY_WINDOW) {
  if (samples.length < 2) return 0
  const last = samples[samples.length - 1]
  let first = samples[samples.length - 2]
  for (let i = samples.length - 2; i >= 0; i--) {
    if (last.t - samples[i].t > windowMs) break
    first = samples[i]
  }
  const dt = last.t - first.t
  return dt > 0 ? (last.x - first.x) / dt : 0
}

// The days a drag released at `drag` px with velocity `v` px/ms moves the
// selection: the flick projected FLICK_MS ahead, rounded to a day, at most
// FAR either way. Negative = back in time.
export function releaseSteps(drag, v) {
  const steps = Math.round(-(drag + v * FLICK_MS) / PITCH)
  return Math.max(-FAR, Math.min(FAR, steps)) || 0
}

// Keyboard: the slider's steps. 'home' / 'end' are jumps, the rest roll.
export function keyAction(key) {
  const steps = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: -FAR, PageDown: FAR }[key]
  if (steps) return { steps }
  if (key === 'Home') return { to: 'home' }
  if (key === 'End') return { to: 'end' }
  return null
}

// Trackpad sideways scroll. One day per PITCH of travel, at most one step per
// WHEEL_GAP ms; travel beyond one step is not banked (a hard swipe would
// otherwise keep stepping long after the fingers lift), and momentum pushing
// past today is dropped. Returns the step (-1, 0, 1) and the next state.
export function wheelStep(state, { dx, t, atToday }) {
  let acc = state.acc + dx
  if (atToday && acc > 0) acc = 0
  acc = Math.max(-PITCH, Math.min(PITCH, acc))
  if (Math.abs(acc) >= PITCH && t - state.last >= WHEEL_GAP) {
    const step = Math.sign(acc)
    return { step, state: { acc: 0, last: t } }
  }
  return { step: 0, state: { acc, last: state.last } }
}

// A day's opacity by its distance (in days, fractional while dragging) from
// the chip. Opacity only: a scale put the 11px weekday under the type floor.
// Floor 0.8 keeps the dimmest label at 4.5:1 in light; the rail's ends still
// fade out through the edge mask.
export function distOpacity(dist) {
  return Math.max(0.8, 1 - 0.07 * Math.abs(dist))
}
