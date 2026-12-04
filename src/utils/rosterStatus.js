import { attentionLevel, gradeLogging, gradeCompliance, gradeCheckin, TONE_RANK } from './attentionLevel'

// What the roster's status column shows, per lens.
//
// The chips are LENSES, not just sort orders: picking one re-sorts the roster
// AND retargets this column, so the column always reports the value the rows
// are ordered by. Before this, sorting by Compliance reordered the list while
// the column kept showing attention reasons — sorting by a number that was
// never on screen.
//
// Each lens renders ONE dimension's grade. Attention renders the WORST of the
// three, which is why it is the roll-up and not a fourth peer: if compliance is
// red for a client, Attention shows that red; if the only problem is a yellow
// check-in, Attention shows that yellow. It is built out of the same graders,
// so it cannot disagree with the lens a coach switches to.
//
// Tone follows the house rule — colour is a grade, grey means no grade exists.

// One tone order everywhere: red, grey, yellow, green (TONE_RANK).
//
// Compliance briefly had its own ranking with grey above red. It doesn't: a
// dimension reads red, grey, yellow, green like every other, so Attention takes
// compliance's worst case by that order — if there is no red but there is a
// grey, it grabs the grey, because grey beats yellow.
export function lensToneRank(_lens, tone) {
  return TONE_RANK[tone] ?? 99
}

export const LENS_HEADERS = {
  attention: 'Status',
  compliance: 'Compliance',
  recent: 'Last logged',
  checkin: 'Check-in',
}

export const LENS_GRADERS = {
  compliance: gradeCompliance,
  recent: gradeLogging,
  checkin: gradeCheckin,
}

// "Nov 3": the day a pause runs through.
const shortDay = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function rosterStatus(lens, s) {
  if (!s) return { text: '\u2014', tone: 'setup' }
  // On every lens: a paused client is not graded on anything.
  if (s.pausedUntil) return { text: `Paused until ${shortDay(s.pausedUntil)}`, tone: 'paused' }

  const grade = LENS_GRADERS[lens]
  if (grade) return grade(s)

  // Attention: the worst dimension, with the rest behind a tooltip.
  const t = attentionLevel(s)
  if (t.level === 'green') return gradeLogging(s)
  return {
    text: t.reasons[0],
    tone: t.tone,
    // `fix` is the destination (?focus=). `fixLine`: the lead is a different
    // grade, so the fix needs its own second line under it.
    fix: t.fix,
    fixText: t.fixText,
    fixLine: Boolean(t.fix) && t.fixText !== t.reasons[0],
    title: t.reasons.length > 1 ? t.reasons.join(' \u00b7 ') : undefined,
  }
}
