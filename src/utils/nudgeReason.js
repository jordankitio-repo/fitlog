// Decide whether — and why — a client is worth nudging. Re-engagement only:
// if there's no concrete reason, returns null and no Nudge button is shown.
// One source of truth for BOTH the button's visibility and the message the
// nudge sends, so they can never disagree.
//
// Priority: gone quiet (no logging) outranks a missing check-in.
//
// First week (utils/firstWeek): a client in grace (joined < 48h, no log yet)
// has not gone quiet, and a client whose first check-in period is still open
// owes no check-in. Neither gets a Nudge.
export function nudgeReason({ daysSinceLog, hasCheckIn, checkinDue, inGrace = false, preFirstCheckin = false, today = new Date() } = {}) {
  // Gone quiet — hasn't logged in a couple days, or never has.
  if (!inGrace && (daysSinceLog === null || (typeof daysSinceLog === 'number' && daysSinceLog >= 2))) {
    return { key: 'log', days: daysSinceLog }
  }
  // Logging fine but no check-in — only naggable inside the cadence's due
  // window (its last 3 days). Callers pass `checkinDue` from the client's
  // configured cadence; absent that, fall back to the weekly Thu+ rule.
  const due = checkinDue ?? (today.getDay() >= 4)
  if (!hasCheckIn && due && !preFirstCheckin) {
    return { key: 'checkin' }
  }
  return null
}
