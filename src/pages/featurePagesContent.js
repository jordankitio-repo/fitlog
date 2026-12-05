// The four public feature pages (job #9). Copy only: no markup, no logic,
// no styling. Plain JS so vite.config.js can read `meta` in Node to write each
// page's served <head>; FeaturePage.jsx (lazy chunk) renders the rest. Never
// imported by Landing, so none of this is in the landing's entry chunk.
//
// Words are marketing's (docs/features/feature-pages/copy.md), transcribed
// verbatim apart from apostrophes, which use ’ like landingContent.js. Limits
// are the designer's (ux.md §7) and are enforced by featurePagesContent.test.js.
//
// ⚠️ BILLING IS OFF (App.jsx BILLING_ENABLED = false). No price, trial, card or
// paid tier on these pages. "Free in early access" is the same fact as the
// landing's trust line; change both together when billing turns on.
//
// Verified claims, page by page (claim → code):
//   who-needs-you-today
//   - "list opens sorted by who needs you first"
//                     → CoachDashboard.jsx:158 (sort defaults to 'attention'),
//                       :547-551 (by TONE_RANK), attentionLevel.js:57 (red first)
//   - "red at 4 days no log, yellow at 2 to 3"
//                     → attentionLevel.js:33 (STALE_LOG_DAYS = 4), :67-68
//   - "turns red and moves up your list" (not "to the top" in general: a
//     longer-silent red stays above)
//                     → attentionLevel.js:67; CoachDashboard.jsx:561-573
//   - "you can also sort by compliance, last log or check-in"
//                     → CoachDashboard.jsx:705-708
//   check-ins
//   - "waits in one queue"           → CheckinQueue.jsx:158 ("Check-ins to review")
//   - "with that week's numbers"     → CheckinReview.jsx:72 renders CheckinWeek;
//                                      CheckinWeek.jsx:3-7; useCheckinWeekCells.js:76-86
//   - "compare it with the last one" → ClientView.jsx:4034 (Compare), CheckinCompare.jsx:84
//     NOT claimed: last week's answers in the queue itself (team-log Q1).
//   - "leave a note, mark it reviewed" → CheckinQueue.jsx:132; CheckinReview.jsx:146
//   - "Obstacles" is required to submit → Dashboard.jsx:638-639, label :1456
//   weekly-report
//   - "drafts it from their week of logs" (when the coach opens it, never on
//     its own)                       → ClientView.jsx:124, :1690-1730
//   - "you edit it, then send it"    → ClientView.jsx:3276-3311 (Subject, Edit/
//                                      Preview, Send to client)
//   - "Report sent to client."       → ClientView.jsx:1798
//   - "shows in the client's Reports as Unread" (no email claim: notify-report
//     is conditional)                → Reports.jsx:53; insert ClientView.jsx:1785-1792
//   switch
//   - "paste, or a CSV, up to 50 at a time" → InviteListSheet.jsx:157-177; inviteList.js:11
//   - "starting targets"             → client_migration.sql:4-5 (accept_invitation
//                                      writes the plan as the client's targets)
//   - "anyone who can't be invited says why" → InviteListSheet.jsx:19-24, :207
//   - "accepts without a password" (not "one tap": a new client types a name,
//     an existing account enters an emailed code) → Join.jsx:11-20
//   - never "graded": the first 48h are grace, grey → attentionLevel.js:64, firstWeek.js
//   NOT claimed anywhere: live/instant/real time, push, offline, any email
//   always arriving, AI by name, time saved, "graded" on switch.

export const shared = {
  howH2: 'How it works',
  moreH2: 'More ways Gardnr helps',
  seeAll: 'See everything',
  seeAllHref: '/#features',
  final: {
    h2: 'Try it with your own clients.',
    cta: 'Start free',
    note: 'Free while we’re in early access.',
  },
}

export const featurePages = {
  'who-needs-you-today': {
    menuId: 'attention', // eyebrow and More line come from featureMenu (landingContent.js)
    moreLabel: 'Who needs you today',
    meta: {
      title: 'Client Compliance Tracking for Nutrition Coaches | Gardnr',
      description: 'See which clients stopped logging. Gardnr sorts your client list by who needs you first, with days since their last log. Free in early access.',
    },
    hero: {
      h1: 'Know which clients went quiet, without opening each one.',
      subhead: 'Your client list opens sorted by who needs you first. A client with no log for 4 days turns red and moves up your list.',
    },
    how: [
      { name: 'Clients log on their phone.', text: 'Food, weight, steps and cardio go in from the client’s Today screen.' },
      { name: 'Gardnr counts the days.', text: 'Each row shows how long since the last log. 2 to 3 days is yellow, 4 or more is red.' },
      { name: 'Your list sorts for you.', text: 'Red rows sit at the top. You can also sort by compliance, last log or check-in.' },
    ],
    flow: {
      steps: [
        { name: 'Gia logs', caption: 'Gia logs her day. Her row says Logged today.' },
        { name: 'Two days pass', caption: 'Nothing new from Gia. Her row says 2 days no log, in yellow.' },
        { name: 'Four days pass', caption: 'Still nothing. Her row says 4 days no log, in red, and moves up.' },
      ],
      result: { label: 'Gia is first on your list.' },
      // Above the phone, per step then the result. Days pass; nothing is "live".
      dayLabels: [['Day 1'], ['2 days later'], ['4 days later'], ['4 days later']],
      srSummary: 'A client’s phone shows an empty Today screen. Two days later her row on the coach’s list reads 2 days no log in yellow. At four days it reads 4 days no log in red and moves to the top of the list. Sample data.',
    },
  },

  'check-ins': {
    menuId: 'checkins',
    moreLabel: 'Check-ins',
    meta: {
      title: 'Client Check-in App for Nutrition Coaches | Gardnr',
      description: 'Clients fill in their check-in on their phone. You review it in one queue with that week’s numbers, and compare it with the last one. Free in early access.',
    },
    hero: {
      h1: 'Read every check-in in one place, with the week’s numbers beside it.',
      subhead: 'Your clients send a check-in. It waits in one queue with that week’s logged numbers next to their answers, and you can compare it with the last one.',
    },
    how: [
      { name: 'Your client fills in the check-in.', text: 'On their phone, in the app.' },
      { name: 'It lands in one queue.', text: 'Every check-in waiting for you is in Check-ins to review, with that week’s logged numbers beside the answers.' },
      { name: 'Review, compare, move on.', text: 'Leave a note, mark it reviewed, or compare it with the last one from the client’s record.' },
    ],
    flow: {
      steps: [
        { name: 'Client fills it in', caption: 'Ava answers her check-in questions.' },
        { name: 'She submits', caption: 'One tap on Submit check-in.' },
        { name: 'Compare with the last one', caption: 'Open Compare to see this check-in beside the previous one.' },
      ],
      result: { label: 'This week beside the last one.' },
      srSummary: 'A client fills in her check-in on her phone and taps Submit check-in. On the coach’s screen it appears in Check-ins to review with that week’s numbers beside her answers. Compare then shows it next to the previous check-in. Sample data.',
    },
  },

  'weekly-report': {
    menuId: 'report',
    moreLabel: 'Weekly report',
    meta: {
      title: 'Weekly Client Report for Nutrition Coaches | Gardnr',
      description: 'Gardnr drafts a client’s weekly report from what they logged. You edit it and send it. Built for nutrition coaches. Free in early access.',
    },
    hero: {
      h1: 'Start every weekly report from a draft, not a blank page.',
      subhead: 'Open Weekly report on a client and Gardnr drafts it from their week of logs. You edit it, then send it.',
    },
    how: [
      { name: 'Your client logs through the week.', text: 'Meals, weight, steps and cardio, and the check-in if they send one.' },
      { name: 'You open Weekly report.', text: 'Gardnr drafts it from what they logged. It stays a draft.' },
      { name: 'You edit and send.', text: 'Change anything, then Send to client. Nothing goes out until you do.' },
    ],
    flow: {
      steps: [
        { name: 'A week of logs', caption: 'Meals, a weigh-in, steps and a workout, logged through the week.' },
        { name: 'Open Weekly report', caption: 'You open it. The draft is written from that week.' },
        { name: 'Edit and send', caption: 'Change the subject or any line, then Send to client.' },
      ],
      result: { label: 'Report sent to client.' },
      // Sample week (ux.md §3.3): the label ticks Mon to Sun as the week fills.
      dayLabels: [['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ['Sun'], ['Sun'], ['Sun']],
      srSummary: 'A client’s week of logs on her phone. On the coach’s screen the Weekly report opens with a draft built from that week. The coach edits the text and taps Send to client. A message reads Report sent to client, and the report shows in the client’s Reports as Unread. Sample data.',
    },
  },

  switch: {
    menuId: 'invite',
    moreLabel: 'Switch to Gardnr',
    meta: {
      title: 'Move Your Coaching Clients Over in One List | Gardnr',
      description: 'Paste your client list, add starting targets, and send the invites. Clients accept without a password and arrive with your targets. Free in early access.',
    },
    hero: {
      h1: 'Move your whole client list over without typing each client in.',
      subhead: 'Paste your clients, add starting targets if you have them, and send the invites. Each client accepts without a password and arrives with your targets set.',
    },
    how: [
      { name: 'Paste your list.', text: 'Names and emails, or a CSV, up to 50 at a time. Add starting targets for any client.' },
      { name: 'Check it, then send.', text: 'Anyone who can’t be invited says why, and the rest go out.' },
      { name: 'Clients accept and start.', text: 'They accept without a password, and their Today screen has your targets.' },
    ],
    flow: {
      steps: [
        { name: 'Paste and send', caption: 'Paste names and emails. Add starting targets if you have them. Send the invites.' },
        { name: 'Client accepts', caption: 'Sam opens the invite, adds her name and accepts. No password.' },
        { name: 'Sam arrives set up', caption: 'Her row is on your list with your targets already set.' },
      ],
      result: { label: 'Sam is on your roster with your targets.' },
      srSummary: 'The coach pastes a client list and sends the invites. A client opens her invite, adds her name and accepts without a password. She then appears on the coach’s list with the starting targets already set and a grey Joined today status. Sample data.',
    },
  },
}

// ── Strings drawn inside the two-sided mocks ───────────────────────────────
// Either the app's own text (with its source line) or sample data (names,
// numbers, dates). If an app string changes, change it here too. Status is
// plain coloured text; weight change is a grey arrow and an amount; no data
// card carries a sentence.
//
// Per flow:
//   cross[i]  the connector on step i: { at: ms, dir: 'r' (phone → desk) or
//             'l' (desk → phone) }, or null when nothing crosses (ux.md §2.3).
//   act[i]    the device whose frame changes on step i ('phone' | 'desk' |
//             'both'); the other sits at 0.72.
//   focusX[i] the left edge (design px) of the 400px strip of the desktop
//             that must be readable on a phone (ux.md §2.1).
export const featureMocks = {
  'who-needs-you-today': {
    cross: [{ at: 1000, dir: 'r' }, null, null, { at: 0, dir: 'r', stay: true }],
    act: ['phone', 'desk', 'desk', 'both'],
    focusX: [0, 0, 0, 0],
    today: 'Today',                               // source: Log.jsx:1522
    meal: 'Breakfast',                            // source: meals.js:5
    food: 'Greek yogurt, berries · 320 cal',      // sample
    emptyTitle: 'Nothing logged yet today',       // source: Log.jsx:2284
    emptySub: 'Search a food or scan a barcode.', // source: Log.jsx:2296
    title: 'Clients',                             // source: CoachDashboard.jsx:616
    cols: ['Client', 'Status', 'Check-in'],       // source: CoachDashboard.jsx:786-796; rosterStatus.js:30
    nudge: 'Nudge',                               // source: CoachDashboard.jsx:867; shown at 2+ days, nudgeReason.js:13
    adherence: 'Adherence',                       // source: CoachDashboard.jsx:970
    energy: 'Energy',                             // source: CoachDashboard.jsx:971
    // Sample roster (team-log PM ruling A). Status words: attentionLevel.js:67-70, :91, :106.
    rows: {
      HB: { name: 'Hugo Bennett', status: '9/28 days on target', tone: 'red', a: 6, e: 7 },
      TB: { name: 'Tom Byrne', status: '18/28 days on target', tone: 'amber', a: 7, e: 6 },
      IC: { name: 'Iris Calder', status: 'Awaiting your review', tone: 'amber', a: 5, e: 4 },
      AL: { name: 'Ava Lindqvist', status: 'Logged today', tone: 'green', a: 8, e: 8 },
      GF: { name: 'Gia Ferrante', status: 'Logged today', tone: 'green', a: 8, e: 7 },
    },
    // Gia's status per step: attentionLevel.js:70, :68 (d >= 2), :67 (d >= 4).
    gia: [
      { status: 'Logged today', tone: 'green' },
      { status: '2 days no log', tone: 'amber' },
      { status: '4 days no log', tone: 'red' },
    ],
    // Row order per step, as Attention sort orders this roster: tone first
    // (TONE_RANK, attentionLevel.js:57), then the longest silence within a
    // tone (CoachDashboard.jsx:561-573). Gia goes 5 → 2 → 1.
    order: [
      ['HB', 'TB', 'IC', 'AL', 'GF'],
      ['HB', 'GF', 'TB', 'IC', 'AL'],
      ['GF', 'HB', 'TB', 'IC', 'AL'],
      ['GF', 'HB', 'TB', 'IC', 'AL'],
    ],
  },

  'check-ins': {
    cross: [null, { at: 600, dir: 'r' }, null, { at: 0, dir: 'r', stay: true }],
    act: ['phone', 'both', 'desk', 'both'],
    focusX: [0, 140, 140, 140],
    formTitle: 'Weekly check-in',                 // source: cadence.js:12 + Dashboard.jsx:1362
    adherenceQ: 'Adherence: how well did you follow the plan?', // source: Dashboard.jsx:1448
    energyQ: 'Energy levels this week',           // source: Dashboard.jsx:1452
    obstaclesQ: 'Any obstacles or challenges?',   // source: Dashboard.jsx:1456 (required, :638-639)
    obstacles: 'Late dinners on work nights.',    // sample, the client's own words
    adherence: [5, 8],                            // sample, slider from → to
    energy: [4, 7],                               // sample
    submit: 'Submit check-in',                    // source: Dashboard.jsx:1478
    submitted: 'Check-in submitted successfully.', // source: Dashboard.jsx:1481
    queueTitle: 'Check-ins to review',            // source: CheckinQueue.jsx:158
    waiting: ['2 waiting · oldest first', '3 waiting · oldest first'], // source: CheckinQueue.jsx:164
    queue: [
      { initials: 'TB', name: 'Tom Byrne', when: '2 days ago', preview: 'Travel week, ate out a lot.' }, // sample
      { initials: 'HB', name: 'Hugo Bennett', when: '1 day ago', preview: 'Sleep was better.' },          // sample
    ],
    ava: { initials: 'AL', name: 'Ava Lindqvist', when: 'just now' }, // when: relativeTime.js:19
    // The week's numbers on the check-in. Labels useCheckinWeekCells.js:76-86; values sample.
    week: [
      { label: 'Weight', value: '141.2 lb', sub: '↓ 0.6' }, // grey arrow + amount (:78)
      { label: 'Logged', value: '6/7', sub: 'days' },
      { label: 'Calories', value: '96%', sub: 'of target' },
      { label: 'Steps', value: '9.4k', sub: 'a day' },
    ],
    ratings: [['Adherence', '8/10'], ['Energy level', '7/10']], // source: CheckinReview.jsx:102,106
    obstaclesLabel: 'Obstacles',                  // source: CheckinReview.jsx:112
    markReviewed: 'Mark reviewed',                // source: CheckinReview.jsx:146
    compareTitle: 'Compare check-ins',            // source: CheckinCompare.jsx:84
    before: 'Before', after: 'After',             // source: CheckinCompare.jsx:88-89
    dates: ['Nov 21', 'Nov 28'],                  // sample (check-in day Saturday, dateHelpers.js:31)
    // Rows: ratings then the period cells (CheckinCompare.jsx:54-57). No arrow, no colour.
    compare: [
      ['Adherence', '6/10', '8/10'],
      ['Energy', '5/10', '7/10'],
      ['Weight', '141.8 lb', '141.2 lb'],
      ['Logged', '4/7', '6/7'],
      ['Calories', '81%', '96%'],
      ['Steps', '6.1k', '9.4k'],
    ],
  },

  'weekly-report': {
    cross: [null, { at: 300, dir: 'r' }, null, { at: 0, dir: 'l', stay: true }],
    act: ['phone', 'desk', 'desk', 'both'],
    focusX: [0, 0, 0, 0],
    today: 'Today',                               // source: Log.jsx:1522
    // The week, logged. Labels: meals.js:5-7, the Today panel; values sample.
    entries: [
      ['Breakfast', 'Oats, banana · 410 cal'],
      ['Lunch', 'Chicken rice bowl · 620 cal'],
      ['Dinner', 'Salmon, potatoes · 680 cal'],
      ['Weight', '182.4 lb', '↓ 0.8'],
      ['Steps', '8,214'],
      ['Walking', '30 min'],                      // sample cardio entry
    ],
    back: 'Clients',                              // source: ClientView back link
    client: 'Tom Byrne',                          // sample
    clientFirst: 'Tom',
    status: '18/28 days on target',               // source: attentionLevel.js:91 (amber)
    stats: [
      { label: 'Last logged', value: 'Today' },   // source: CoachDashboard.jsx:707
      { label: 'Compliance', value: '18/28' },    // source: CoachDashboard.jsx:706
      { label: 'Weight', value: '182.4 lb', change: '↓ 0.8' }, // source: ClientView.jsx:2127; grey
    ],
    tools: [
      { icon: 'report', title: 'Weekly report', sub: 'Draft to review, then send' }, // source: ClientView.jsx:124
      { icon: 'prep', title: 'Meeting prep', sub: 'Private brief before a call' },   // source: ClientView.jsx:119
    ],
    drafting: 'Drafting report…',                 // source: ClientView.jsx:124
    subjectLabel: 'Subject',                      // source: ClientView.jsx:3279
    subject: 'Weekend held, steps up',            // sample
    asSeen: 'As Tom will see it',                 // source: ClientView.jsx:3300 ("As {clientFirstName} will see it")
    // Section names are the prompt's (weekly-report/index.ts:131-135). The
    // body under them is drawn as neutral bars, never as model prose.
    sections: ['Overall Assessment', 'Nutrition Highlights', 'Weight Trend'],
    coachLine: 'Proud of how you handled Saturday.', // sample, the coach's own words
    send: 'Send to client',                       // source: ClientView.jsx:3309
    edit: 'Edit', preview: 'Preview',             // source: ClientView.jsx:3310
    discard: 'Discard',                           // source: ClientView.jsx:3311
    toast: 'Report sent to client.',              // source: ClientView.jsx:1798
    reportsBack: 'Coach',                         // source: Coach.jsx:532 (backLabel)
    reportsTitle: 'Reports',                      // source: Coach.jsx:532
    sentWhen: 'just now',                         // source: relativeTime.js:19
    unread: 'Unread',                             // source: Reports.jsx:53
  },

  switch: {
    cross: [{ at: 2600, dir: 'l' }, null, { at: 200, dir: 'r' }, { at: 0, dir: 'r', stay: true }],
    act: ['desk', 'phone', 'both', 'both'],
    focusX: [140, 0, 0, 0],
    title: 'Clients',                             // source: CoachDashboard.jsx:616
    sheetTitle: 'Invite a list',                  // source: InviteListSheet.jsx:149
    pasted: [
      'name,email,calories,protein,carbs,fat',
      'Sam Ortiz,sam@example.com,2000,150,200,60',
      'Priya Nair,priya@example.com,1800,140,180,55',
    ],
    checkButton: 'Check list',                    // source: InviteListSheet.jsx:177
    reviewTitle: 'Check the list',                // source: InviteListSheet.jsx:149
    ready: '2 ready',                             // source: InviteListSheet.jsx:185
    review: [
      // planSummary format, inviteList.js:103-114
      ['Sam Ortiz', '2,000 cal · 150 P · 200 C · 60 F'],
      ['Priya Nair', '1,800 cal · 140 P · 180 C · 55 F'],
    ],
    sendButton: 'Send 2 invites',                 // source: InviteListSheet.jsx:211
    doneTitle: 'Invites sent',                    // source: InviteListSheet.jsx:150
    doneLine: '2 invites emailed.',               // source: InviteListSheet.jsx:228
    doneNote: 'The targets you gave are set the moment each client accepts.', // source: InviteListSheet.jsx:237
    roster: [
      { initials: 'TB', name: 'Tom Byrne', status: '18/28 days on target', tone: 'amber' }, // attentionLevel.js:91
      { initials: 'AL', name: 'Ava Lindqvist', status: 'Logged today', tone: 'green' },     // :70
      { initials: 'HB', name: 'Hugo Bennett', status: 'Logged today', tone: 'green' },
    ],
    notJoined: 'Not joined yet',                  // source: CoachDashboard.jsx:1101
    // Sam last, so her row leaving the list leaves no gap.
    pending: [
      // "Invited <date>" :1107, " · Targets set" :1131, then the email
      ['Priya Nair', 'Invited Dec 4 · Targets set · priya@example.com'],
      ['Sam Ortiz', 'Invited Dec 4 · Targets set · sam@example.com'],
    ],
    // Grey, not graded: the first 48h are grace (attentionLevel.js:64,
    // firstWeekCopy.js:7 "Joined ${day}", firstWeek.js formatJoinDay "today").
    sam: { initials: 'SO', name: 'Sam Ortiz', status: 'Joined today' },
    coach: 'Alex Rivera',                         // sample coach
    invited: 'Alex Rivera invited you to Gardnr', // source: Join.jsx:263
    namePlaceholder: 'Your full name',            // source: Join.jsx:311
    accept: 'Accept invite',                      // source: Join.jsx:321
    // Today with the coach's targets set and nothing logged. Labels
    // ClientView.jsx:3350-3353; targets are the pasted ones. No grade colour.
    bars: [
      ['Calories', '0', '2,000'],
      ['Protein', '0', '150 g'],
      ['Carbs', '0', '200 g'],
      ['Fat', '0', '60 g'],
    ],
    today: 'Today',                               // source: Log.jsx:1522
    emptyTitle: 'Nothing logged yet today',       // source: Log.jsx:2284
  },
}
