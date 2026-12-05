// The geometry of the landing flows' destination (flowDest.jsx), fixed (no
// measuring at runtime): every piece has a fixed height, so the y of each
// target row is a constant and the lines are drawn from these numbers.
// landing.css (.lp-dest*) uses the same heights; change both together.

export const DEST = {
  label: 20, // label line, then 8 to the card
  toCard: 8,
  toCue: 6,
  cue: 18,
  between: 24, // between the two cards' groups (the column's second segment)
  stage: 632, // stage height at >= 1200
  gutter: 80, // phone right edge to card left edge at >= 1200 (stage 680)
  phone: 300,
}

// Per flow: the source y on the coach's phone (stage px at >= 1200), each
// card's height and the y of its target row inside the card. Both sources
// were measured once from the 1280 render (Playwright, getBoundingClientRect):
//  spot: the centre of Hugo's Nudge button (SpotNudge), 412.9px below the
//        stage top (ux.md said 361, main's old connector y, which is the row's
//        name line, not the button);
//  switch: the centre of the Done button of "Invites sent" (SwitchSend), 570.
export const FLOW_DEST = {
  spot: { from: 413, cards: [{ h: 92, at: 64 }, { h: 60, at: 30 }] },
  switch: { from: 570, cards: [{ h: 96, at: 48 }, { h: 76, at: 38 }] },
}

const groupH = (c) => DEST.label + DEST.toCard + c.h + DEST.toCue + DEST.cue

// Where the destination column sits (its margin-top at >= 1200) and the y of
// each line's end, all in stage px. The column is placed so the first card's
// target row is level with the source, clamped to fit inside the stage.
export function destGeometry(kind) {
  const f = FLOW_DEST[kind]
  const [c1, c2] = f.cards
  const total = groupH(c1) + DEST.between + groupH(c2)
  const want = f.from - DEST.label - DEST.toCard - c1.at
  const top = Math.max(24, Math.min(DEST.stage - total, want))
  const y1 = top + DEST.label + DEST.toCard + c1.at
  const y2 = top + groupH(c1) + DEST.between + DEST.label + DEST.toCard + c2.at
  return { top, total, from: f.from, to: [y1, y2] }
}

// A cubic from the phone's edge to the card's edge, level at both ends.
export function wirePath(y0, y1, g = DEST.gutter) {
  return `M0 ${y0} C${g / 2} ${y0} ${g / 2} ${y1} ${g} ${y1}`
}
