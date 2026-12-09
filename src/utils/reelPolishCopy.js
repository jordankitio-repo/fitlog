// Words for the reel-polish changes, verbatim from
// docs/features/reel-polish/copy.md (keys in the comments). One place, so a
// test can hold them to the copy doc and to the rules (no grading words on a
// client screen, no streak-loss or identity lines).

export const REEL_TODAY = {
  workoutLink: 'Log a workout', // RP-TODAY-WORKOUT-LINK
  stepsLink: 'Log steps', // RP-TODAY-STEPS-LINK
  weightLink: 'Log weight', // RP-TODAY-WEIGHT-LINK
  // RP-LINKS-LABEL: screen-reader name of the link row. ux.md §12 gives this
  // wording as its example; copy.md rev 1 has no key for it (build-notes).
  linksLabel: 'Log something else',
}

// RP-MS-TITLE: the whole milestone card, one line, at every milestone.
export const milestoneTitle = (n) => `${n} days logged`
