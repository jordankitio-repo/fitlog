// The target scale shared by TargetBar and the calorie ring (Today redesign),
// so the two can never drift: the target is a NOTCH at TARGET_AT of the track,
// and the rest is headroom up to MAX_PCT of target. Under, at and over target
// are three different shapes; past the notch the same hue carries on at lower
// opacity (a quantity, never a verdict: B3, C6).

export const TARGET_AT = 0.8
export const MAX_PCT = 100 / TARGET_AT // 125

// pct: actual as a % of target (null/undefined = no target).
// Returns fractions of the whole track (0..1): `upTo` is the fill up to the
// notch, `past` the lighter run beyond it. null when there is no target.
export function splitTarget(pct) {
  if (pct == null || !Number.isFinite(Number(pct))) return null
  const clamped = Math.max(0, Math.min(Number(pct), MAX_PCT))
  const fill = (clamped * TARGET_AT) / 100
  return {
    upTo: Math.min(fill, TARGET_AT),
    past: Math.max(0, fill - TARGET_AT),
  }
}

// The calorie ring's two arcs on a circle of circumference `c`, starting at
// 12 o'clock and running clockwise. Each is { len, start } in px along the
// circle; the SVG draws it as stroke-dasharray `len c` offset by -start.
// No target: no arcs (the ring is its track and the eaten total only).
export function ringArcs(pct, c) {
  const split = splitTarget(pct)
  if (!split) return null
  return {
    fill: { len: split.upTo * c, start: 0 },
    past: { len: split.past * c, start: TARGET_AT * c },
    notchDeg: TARGET_AT * 360,
  }
}
