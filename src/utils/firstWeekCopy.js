// First-week states: every user-facing string, verbatim from
// docs/features/first-week-states/copy.md (marketing owns the words).
// Coach strings are states and dates only, never an interpretation.
export const firstWeekCopy = {
  coach: {
    status: {
      joined: (day) => `Joined ${day}`,
    },
    checkin: {
      firstDue: (day) => `First check-in due ${day}`,
      firstDueShort: (day) => `Due ${day}`,
    },
    fix: {
      targetsAria: (name) => `No targets set. Set targets for ${name}`,
    },
  },
  client: {
    today: {
      // The chevron is the icon, not a typed character.
      checkinDue: (cadence, day) => `${cadence} check-in due ${day}`,
      dayCompleteHint: (coachFirst) => `${coachFirst} sees when you mark your day complete.`,
      dayCompleteHintNoName: 'Your coach sees when you mark your day complete.',
    },
    progress: {
      // Not in copy.md: reuses coach.checkin.firstDue's wording (post-review
      // fix; flagged for marketing in build-notes.md).
      checkinFirstDue: (day) => `First check-in due ${day}.`,
    },
    firstDay: {
      coachSet: 'Your coach has set your targets. Log a meal to start your streak.',
      noTargets: "Log a meal to start your streak. Your targets show here once they're set.",
      ownTargets: "You're starting with your own targets. Log a meal to start your streak.",
    },
  },
}
