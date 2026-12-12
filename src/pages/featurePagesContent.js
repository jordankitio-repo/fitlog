import { CODE_SIGNIN_LABEL, GUIDE } from '../utils/setupGuideCopy.js'

// The public feature pages (job #9, plus web-app from job #10). Copy only: no markup, no logic,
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
//   web-app (job #10; docs/features/web-app-page/copy.md §9)
//   - "add it to their Home Screen", "opens full screen with its own icon"
//                     → vite.config.js:111-123 (manifest: name Gardnr,
//                       start_url /, display 'standalone', icons 192/512)
//   - iPhone / Android steps → imported from setupGuideCopy.js:16,33,36
//                       (sources dated there); "Open your Gardnr link." is new
//   - iPhone note "No Share button? Tap the menu beside the address, then
//     Share. Add to Home Screen may be under View More." and the step 2/3
//     captions → iOS 27.1 Simulator, 2026-12-05:
//                       reference/ref-ios-safari-menu.png (Share in the page
//                       menu), ref-ios-share-sheet.png (View More in the
//                       sheet as it opens), ref-ios-share-sheet-more.png
//                       (Add to Home Screen after View More). "may be": older
//                       iOS shows Share in the bar. No tap count.
//   - the Home Screen launch opens sign-in, sign in once more
//                     → App.jsx:210-218,240 (showLoginAsHome when standalone
//                       at /); setupGuideCopy.js:11,37; rendered Login.jsx:433
//   - Computer: Chrome or Edge install. Checked 2026-12-05:
//       support.google.com/chrome/answer/9658361 ("at the top right of the
//       address bar, select Install"; menu › Cast, save, and share › Install
//       page as app); learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/ux
//       (updated 2026-09-02: "App available" icon in the Address bar, then
//       Install). "Look for" hedges a moved menu. Not verified on a device.
//   - "a bar says 'A new version of Gardnr is available.' Tap Update"
//                     → PWAUpdatePrompt.jsx:102,111; signed in gets the
//                       prompt, signed out reloads quietly (swUpdate.js:33-46).
//                       NOT claimed: "always the latest", "updates itself".
//   - "Profile › Appearance, System, Light or Dark; System follows your device"
//                     → Profile.jsx:653,783-784; AppearanceControls.jsx:53;
//                       ThemeToggle.jsx:10-16 (stored 'auto', said "System")
//   - "Coaches get their client list. Clients get Today."
//                     → App.jsx:174-177 (coach → CoachDashboard, else
//                       HomeLanding), App.jsx:71-81,128 (a client lands on
//                       Today, /log; a client paused by a lapse lands on
//                       Progress, a rare case the copy does not spell out)
//   NOT claimed on web-app: offline or "without signal" (the SW precache in
//   vite.config.js:97-98 is not a product promise), push, notifications, any
//   App Store line either way (native app in review; team-log Q2), price,
//   "three taps" (iOS 27.1 Safari puts Share behind the page menu and Add to
//   Home Screen behind View More: reference/ref-ios-*.png).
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
  'web-app': {
    // Its own page shape (FeaturePage.jsx renders `kind: 'install'` with the
    // install demo, the device steps and the four facts, no "How it works").
    kind: 'install',
    menuId: 'webapp',
    moreLabel: 'Web app',
    meta: {
      title: 'Nutrition Coaching Web App for Coaches and Clients | Gardnr',
      description: 'Your clients open Gardnr from your link and add it to their Home Screen. You get the same app on your phone and computer. Free in early access.',
    },
    hero: {
      h1: 'Your clients get Gardnr on their phone from one link.',
      subhead: 'They add it to their Home Screen. It opens full screen with its own icon. You get the same app on your phone and computer.',
      clientLink: 'Sent here by your coach? See the steps.',
    },
    flow: {
      // Visually hidden (ux.md §2). Not copy.md's "Three taps put Gardnr on a
      // Home Screen.": on iOS 27.1 it is more than three taps (team-log
      // 2026-12-05, engineer; the designer's proposed wording).
      h2: 'Gardnr on a Home Screen in a few taps.',
      steps: [
        { name: 'Your link', caption: 'Your coach’s invite link, opened in Safari.' },
        // iOS 27.1 (spec AC 30): Share is in Safari's page menu, Add to Home
        // Screen behind View More (reference/ref-ios-safari-menu.png,
        // ref-ios-share-sheet.png). Designer's words, PM-approved; marketing
        // to confirm (build-notes deviation 9).
        { name: 'Share', caption: 'Open Safari’s menu, then tap Share.' },
        { name: 'Add to Home Screen', caption: 'Tap View More, then Add to Home Screen.' },
        { name: 'Add', caption: 'Tap Add. The Gardnr icon lands on your Home Screen.' },
      ],
      // copy.md gives the result caption only; the label is ux.md §4.1's.
      result: { label: 'Open it', caption: 'Open it from your Home Screen and sign in.' },
      srSummary: 'Install demo. A client opens the coach’s invite link in Safari, opens Safari’s menu and taps Share, then View More and Add to Home Screen, then Add. The Gardnr icon appears on the Home Screen. Opening it shows the Gardnr sign-in screen.',
    },
    install: {
      h2: 'Install it on your device.',
      intro: 'Same steps for you and your clients.',
      devices: [
        {
          id: 'iphone', name: 'iPhone', icon: 'phone',
          steps: [
            GUIDE.step0.joinIOS.replace(/^1\. /, ''),
            'Open your Gardnr link.',
            GUIDE.step2.ios,
            // Page only (AC 30b), unnumbered, after the imported line kept
            // verbatim: how iOS 27 gets there (claims block, iOS 27 entry).
            { note: 'No Share button? Tap the menu beside the address, then Share. Add to Home Screen may be under View More.' },
            GUIDE.step2.signInAgainLink,
          ],
        },
        {
          id: 'android', name: 'Android', icon: 'phone',
          steps: [
            GUIDE.step0.joinOther.slice(GUIDE.step0.joinOther.indexOf('On Android')),
            'Open your Gardnr link.',
            GUIDE.step2.android,
            GUIDE.step2.signInAgainLink,
          ],
        },
        {
          // Checked 2026-12-05: Chrome shows an install icon in the address bar for
          // installable sites, or More > Save and share > Install
          // (developer.chrome.com/blog/how_chrome_helps_users_install_the_apps_they_value);
          // Edge: menu > Apps > Install this site as an app. Wording kept generic.
          id: 'computer', name: 'Computer', icon: 'monitor',
          steps: [
            'Open gardnr.fit in Chrome or Edge.',
            'Look for the install icon at the right end of the address bar. Or open the browser menu and look for Install.',
            'Gardnr opens in its own window, with its own icon.',
          ],
        },
      ],
    },
    facts: {
      h2: 'One app for you and your clients.',
      items: [
        { icon: 'phone', name: 'Opens full screen', text: 'Tap the Gardnr icon and it opens without the browser bars around it.' },
        { icon: 'refresh', name: 'Tells you about new versions', text: 'When a new version is ready, a bar says “A new version of Gardnr is available.” Tap Update when you’re ready.' },
        { icon: 'contrast', name: 'Light, dark, or your device', text: 'In Profile › Appearance, choose System, Light or Dark. System follows your device.' },
        { icon: 'users', name: 'Same app, different screens', text: 'Coaches sign in and get their client list. Clients sign in and get Today. Same link, same icon.' },
      ],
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
// A client's Today (Log.jsx), drawn on every client phone.
const todayStrings = {
  today: 'Today',                                // source: Log.jsx:1528
  nutrition: 'Nutrition',                        // source: Log.jsx:2142
  emptyTitle: 'Nothing logged yet today',        // source: Log.jsx:2284
  emptySub: 'Search a food or scan a barcode.',  // source: Log.jsx:2296
  quickAdd: 'Quick add',                         // source: Log.jsx Quick add row
  addFood: '+ Add food',                         // source: Log.jsx:2697
  scan: 'Scan barcode',                          // source: Log.jsx:2698
  copyDay: 'Copy day',                           // source: Log.jsx:2717
  select: 'Select',                              // source: Log.jsx Nutrition header
  // Quick add: the client's own recent foods (sample).
  quick: [['Greek yoghurt, berries', '294 cal · 22g P'], ['Chicken, rice and greens', '447 cal · 33g P'], ['Salmon, potatoes', '426 cal · 32g P'], ['Protein shake', '145 cal · 11g P']],
}
// The four-column macro panel (labels ClientView.jsx:3350-3353, "of" lines
// utils/todayCells.js:9) and the Cardio / Steps / Weight tiles (:39-50).
const macros = (v, t = ['2,000', '150g', '200g', '67g']) => [
  { label: 'Calories', value: v[0][0], target: t[0], pct: v[0][1], metric: 'cal' },
  { label: 'Protein', value: v[1][0], target: t[1], pct: v[1][1], metric: 'protein' },
  { label: 'Carbs', value: v[2][0], target: t[2], pct: v[2][1], metric: 'carbs' },
  { label: 'Fat', value: v[3][0], target: t[3], pct: v[3][1], metric: 'fat' },
]
const zero = [['0', 0], ['0g', 0], ['0g', 0], ['0g', 0]]
const tiles = (cardio, steps, weight) => [
  { label: 'Cardio', value: cardio[0], unit: 'min', sub: 'of 120 min', metric: 'cardio', pct: cardio[1] },
  { label: 'Steps', value: steps[0], sub: 'of 10,000', metric: steps[1] ? 'steps' : undefined, pct: steps[1] },
  weight,
]
// A coached client is never told "Not logged" about the scale (reel polish,
// todayCells `coached`): with a weight goal set and no weigh-in in 14 days the
// sub is empty. Gia's coach set a goal, so her tile shows, blank.
const noWeighIn = { label: 'Weight', value: null, sub: '' } // todayCells.js weightSub, coached
// The link row under the tiles: what the coach did not turn on can still be
// logged from Today (reel polish; utils/reelPolishCopy.js REEL_TODAY).
const moreLinks = ['Log a workout', 'Log steps', 'Log weight']

// The coach's desktop roster (CoachDashboard.jsx).
const rosterStrings = {
  url: 'gardnr.fit',
  view: 'View:',                                // source: CoachDashboard.jsx:699
  chips: ['Attention', 'Compliance', 'Last logged', 'Check-in'], // source: CoachDashboard.jsx:705-708
  search: 'Search clients',                     // source: CoachDashboard.jsx:744
  cols: ['Client', 'Status', 'Check-in'],       // source: CoachDashboard.jsx:786-796; rosterStatus.js:30
  adherence: 'Adherence',                       // source: CoachDashboard.jsx:970
  energy: 'Energy',                             // source: CoachDashboard.jsx:971
}

export const featureMocks = {
  'who-needs-you-today': {
    cross: [{ at: 1000, dir: 'r' }, null, null, { at: 0, dir: 'r', stay: true }],
    act: ['phone', 'desk', 'desk', 'both'],
    focusX: [0, 0, 0, 0],
    ...rosterStrings,
    // Gia's Today on day 1, breakfast in; two days later, nothing logged.
    logged: { ...todayStrings,
      macros: macros([['447', 0.22], ['33g', 0.22], ['45g', 0.23], ['15g', 0.22]]),
      tiles: tiles(['0', 0], ['2,140', 0.21], noWeighIn),
      meals: [{ meal: 'Breakfast', food: 'Greek yoghurt, berries, granola', line: '1 serving · 33g P · 45g C · 15g F', kcal: '447' }], // sample; meals.js:5
    },
    empty: { ...todayStrings, macros: macros(zero), tiles: tiles(['0', 0], [null, 0], noWeighIn) },
    nudge: 'Nudge',                               // source: CoachDashboard.jsx:867; shown at 2+ days, nudgeReason.js:13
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
    url: 'gardnr.fit',
    // Ava's Progress tab, scrolled to the check-in card (Dashboard.jsx:1358-1481).
    progress: 'Progress',                         // source: NavBar tab / Dashboard.jsx page title
    streak: [['Current streak', '9'], ['Longest streak', '11'], ['Days logged', '51']], // labels Dashboard.jsx:1268-1291; values sample
    days: 'days',                                 // source: Dashboard.jsx:1270 (unit)
    streakSub: 'You’re on a roll',           // source: Dashboard.jsx:237 (a run of 7+, logged today)
    formScroll: 0,
    formTitle: 'Weekly check-in',                 // source: cadence.js:12 + Dashboard.jsx:1362
    adherenceQ: 'Adherence: how well did you follow the plan?', // source: Dashboard.jsx:1448
    energyQ: 'Energy levels this week',           // source: Dashboard.jsx:1452
    obstaclesQ: 'Any obstacles or challenges?',   // source: Dashboard.jsx:1456 (required, :638-639)
    obstaclesPh: 'Stress, travel, injury, time constraints...', // source: Dashboard.jsx obstacles placeholder
    notesQ: 'Notes for your coach',               // source: Dashboard.jsx legacy form, 4th field
    obstacles: 'Late dinners on work nights.',    // sample, the client's own words
    adherence: [5, 8],                            // sample, slider from → to
    energy: [4, 7],                               // sample
    submit: 'Submit check-in',                    // source: Dashboard.jsx:1478
    submitted: 'Check-in submitted successfully.', // source: Dashboard.jsx:1481
    queueBack: 'Clients',                         // source: CheckinQueue.jsx back link
    queueTitle: 'Check-ins to review',            // source: CheckinQueue.jsx:158
    waiting: ['2 waiting · oldest first', '3 waiting · oldest first'], // source: CheckinQueue.jsx:164
    queue: [
      { initials: 'TB', name: 'Tom Byrne', when: '2 days ago', preview: 'Travel week, ate out a lot.' }, // sample
      { initials: 'HB', name: 'Hugo Bennett', when: '1 day ago', preview: 'Sleep was better.' },          // sample
    ],
    ava: { initials: 'AL', name: 'Ava Lindqvist', when: 'just now' }, // when: relativeTime.js:19
    allCheckins: 'All check-ins',                 // source: CheckinQueue.jsx review nav
    openRecord: 'Open record',                    // source: CheckinQueue.jsx review nav
    weekOf: 'Week of Nov 29',                     // source: CheckinReview.jsx:68
    // The week's numbers on the check-in. Labels useCheckinWeekCells.js:76-86; values sample.
    week: [
      { label: 'Weight', value: '141.2 lb', sub: '↓ 0.6' }, // grey arrow + amount (:78)
      { label: 'Logged', value: '6/7', sub: 'days' },
      { label: 'Calories', value: '96%', sub: 'of target' },
      { label: 'Steps', value: '9.4k', sub: 'a day' },
    ],
    ratings: [['Adherence', '8'], ['Energy level', '7']], // source: CheckinReview.jsx:102,106
    obstaclesLabel: 'Obstacles',                  // source: CheckinReview.jsx:112
    comment: 'Comment for the client (optional)…', // source: CheckinReview.jsx:141
    markReviewed: 'Mark reviewed',                // source: CheckinReview.jsx:146
    compareTitle: 'Compare check-ins',            // source: CheckinCompare.jsx:84
    before: 'Before', after: 'After',             // source: CheckinCompare.jsx:88-89
    // The pickers name each check-in by its week (dayLabel(week_of)); the
    // After one is the week just reviewed, "Week of Nov 29".
    dates: ['Nov 22', 'Nov 29'],
    // Rows: the ratings (bold), then the week's cells, value and sub joined
    // (CheckinCompare.jsx:93-101; subs useCheckinWeekCells.js:76-86, the
    // weight's a grey arrow and the amount). Values sample; After is the
    // week in the review above.
    compare: [
      ['Adherence', '6/10', '8/10', true],
      ['Energy', '5/10', '7/10', true],
      ['Weight', '141.8 lb ↓ 0.4', '141.2 lb ↓ 0.6'],
      ['Logged', '4/7 days', '6/7 days'],
      ['Calories', '81% of target', '96% of target'],
      ['Steps', '6.1k a day', '9.4k a day'],
    ],
    // The form's text answers (CheckinCompare.jsx:103-112), each shown when
    // either check-in has one; an empty answer is the faint empty glyph.
    // Ava left her notes blank this week (the form above).
    compareTexts: [
      ['Obstacles', 'Two dinners out, busy weekend.', 'Late dinners on work nights.'],
      ['Notes for coach', 'Knee feels better.', null],
    ],
  },

  'weekly-report': {
    cross: [null, { at: 300, dir: 'r' }, null, { at: 0, dir: 'l', stay: true }],
    act: ['phone', 'desk', 'desk', 'both'],
    focusX: [0, 0, 0, 0],
    url: 'gardnr.fit',
    // Tom's Today, filling in (sample numbers).
    todayM: { ...todayStrings,
      macros: macros([['1,958', 0.98], ['152g', 1], ['203g', 1], ['66g', 0.99]], ['2,000', '150g', '200g', '67g']),
      tiles: tiles(['30', 0.25], ['8,214', 0.82], { label: 'Weight', value: '182.4', unit: 'lb', sub: 'At goal', tone: 'green' }), // todayCells.js:31
      meals: [
        { meal: 'Breakfast', food: 'Oats, banana, whey', line: '1 serving · 38g P · 82g C · 9g F', kcal: '540' },
        { meal: 'Lunch', food: 'Chicken, rice and greens', line: '1 serving · 52g P · 69g C · 23g F', kcal: '691' },
        { meal: 'Dinner', food: 'Salmon, potatoes, broccoli', line: '1 serving · 50g P · 67g C · 22g F', kcal: '666' },
      ],
    },
    back: 'All clients',                          // source: ClientView.jsx:3157
    thisClient: 'This client',                    // source: ClientView.jsx:2566
    // Section rail: ClientView.jsx section labels.
    // Section rail: ClientView.jsx SECTION_LABELS, in the page's order;
    // marks utils/sectionIcons.jsx. The app's rail has Suggested meals
    // between Targets and Notes; it is left out here because the feature
    // pages may not name it before the meal-plans launch (feature-pages
    // spec.md AC 12). See build-notes.md, round 2.
    sections: [['Stats', 'stats'], ['Adherence', 'calendar'], ['Nutrition', 'pie'], ['Check-in', 'checkin'], ['Progress', 'Progress'], ['Daily metrics', 'stats'], ['Measurements', 'ruler'], ['Photos', 'camera'], ['Targets', 'target'], ['Notes', 'notes']],
    railTargets: 'Daily targets',                 // source: ClientView.jsx:2592
    railTargetRows: [['Calories', '2,000'], ['Protein', '150g'], ['Carbs', '200g'], ['Fat', '67g'], ['Steps', '10,000']], // Tom's targets, as in Stats
    coaching: 'Coaching',                         // source: ClientView.jsx:191, :2573
    client: 'Tom Byrne',                          // sample
    email: 'tom.byrne@example.com',               // sample
    since: 'Client since Sep 2026',               // source: ClientView.jsx:2969
    day: 'Nov 28',
    statsTitle: 'Stats · Saturday, Nov 28',       // source: ClientView.jsx Stats card title
    stats: [
      { label: 'Calories', value: '1,958', sub: 'of 2,000 cal · 98%', metric: 'cal', pct: 0.98 },
      { label: 'Protein', value: '152g', sub: 'of 150g · 101%', metric: 'protein', pct: 1 },
      { label: 'Carbs', value: '203g', sub: 'of 200g · 101%', metric: 'carbs', pct: 1 },
      { label: 'Fat', value: '66g', sub: 'of 67g · 99%', metric: 'fat', pct: 0.99 },
    ],
    status: '18/28 days on target',               // source: attentionLevel.js:91 (amber)
    hit: ['21', '28'],                            // sample
    hitLabel: 'targets hit · past 7 days',        // source: ClientView.jsx:3038
    hitRows: [['Calories', '6/7', 0.86], ['Protein', '5/7', 0.71], ['Cardio', '4/7', 0.57], ['Steps', '6/7', 0.86]],
    prep: 'Meeting prep',                         // source: ClientView.jsx:120
    report: 'Weekly report',                      // source: ClientView.jsx:125
    message: 'Message Tom',                       // source: ClientView.jsx:3127
    groundwork: 'Groundwork',                     // source: ClientView.jsx:3261
    subjectLabel: 'Subject',                      // source: ClientView.jsx:3279
    subject: 'Weekend held, steps up',            // sample
    asSeen: 'As Tom will see it',                 // source: ClientView.jsx:3300 ("As {clientFirstName} will see it")
    // Section names are the prompt's (weekly-report/index.ts:131-135). The
    // body under them is drawn as neutral bars, never as model prose.
    sections2: ['Overall Assessment', 'Nutrition Highlights', 'Weight Trend'],
    coachLine: 'Proud of how you handled Saturday.', // sample, the coach's own words
    send: 'Send to client',                       // source: ClientView.jsx:3309
    edit: 'Edit', preview: 'Preview',             // source: ClientView.jsx:3310
    discard: 'Discard',                           // source: ClientView.jsx:3311
    toast: 'Report sent to client.',              // source: ClientView.jsx:1798
    reportsBack: 'Coach',                         // source: Coach.jsx:532 (backLabel)
    reportsTitle: 'Reports',                      // source: Coach.jsx:532
    unread: 'Unread',                             // source: Reports.jsx:53
    // Month groups (Reports.jsx:126); the newest is the coach's, unread.
    reports: [
      { month: 'December', rows: [{ when: 'Weekend held, steps up · just now', unread: true }] },
      { month: 'November', rows: [{ when: 'Nov 28' }, { when: 'Nov 21' }, { when: 'Nov 14' }] },
    ],
  },

  switch: {
    cross: [{ at: 2600, dir: 'l' }, null, { at: 200, dir: 'r' }, { at: 0, dir: 'r', stay: true }],
    act: ['desk', 'phone', 'both', 'both'],
    focusX: [140, 0, 0, 0],
    url: 'gardnr.fit',
    sheetTitle: 'Invite a list',                  // source: InviteListSheet.jsx:149
    instructions: 'One client per line: a name and an email. Columns copied from a spreadsheet work too, and can add their starting targets (calories, protein, carbs, fat, steps, cardio). Up to 50 at a time.', // source: InviteListSheet.jsx:157-158
    pasted: [
      'name,email,calories,protein,carbs,fat',
      'Sam Ortiz,sam@example.com,2000,150,200,60',
      'Priya Nair,priya@example.com,1800,140,180,55',
    ],
    csvButton: 'Choose a CSV file',               // source: InviteListSheet.jsx:169
    template: 'Download a template',              // source: InviteListSheet.jsx:171
    checkButton: 'Check list',                    // source: InviteListSheet.jsx:177
    reviewTitle: 'Check the list',                // source: InviteListSheet.jsx:149
    ready: '2 ready',                             // source: InviteListSheet.jsx:185
    readyRow: 'Ready',                            // source: inviteList.js:95
    review: [
      // planSummary format, inviteList.js:103-114
      ['Sam Ortiz', 'sam@example.com', '2,000 cal · 150 P · 200 C · 60 F'],
      ['Priya Nair', 'priya@example.com', '1,800 cal · 140 P · 180 C · 55 F'],
    ],
    sendButton: 'Send 2 invites',                 // source: InviteListSheet.jsx:211
    back: 'Back',                                 // source: InviteListSheet.jsx:213
    doneTitle: 'Invites sent',                    // source: InviteListSheet.jsx:150
    doneLine: '2 invites emailed.',               // source: InviteListSheet.jsx:228
    doneNote: 'The targets you gave are set the moment each client accepts.', // source: InviteListSheet.jsx:237
    done: 'Done',                                 // source: InviteListSheet.jsx:240
    // The last red rows (attentionLevel.js:66-67, :91), above where Sam's
    // row goes in, then the amber and green rows under it.
    above: [
      { initials: 'IC', name: 'Iris Calder', status: 'Never logged', tone: 'red' },
      { initials: 'HB', name: 'Hugo Bennett', status: '6 days no log', tone: 'red' },
      { initials: 'DM', name: 'Dan Moreau', status: '0/28 days on target', tone: 'red' },
    ],
    roster: [
      { initials: 'TB', name: 'Tom Byrne', status: '18/28 days on target', tone: 'amber' }, // attentionLevel.js:91
      { initials: 'AL', name: 'Ava Lindqvist', status: 'Logged today', tone: 'green' },     // :70
    ],
    inviteTitle: 'Invite a client',               // source: CoachDashboard.jsx:1071
    emailPh: 'Client email',                      // source: CoachDashboard.jsx invite field
    sendInvite: 'Send invite',                    // source: CoachDashboard.jsx invite button
    inviteList: 'Invite a list, or with targets', // source: CoachDashboard.jsx:1096
    notJoined: 'Not joined yet',                  // source: CoachDashboard.jsx:1101
    copyLink: 'Copy link', resend: 'Resend', del: 'Delete', // source: CoachDashboard.jsx:1101-1143
    // Sam last, so her row leaving the list leaves no gap.
    pending: [
      // "Invited <date>" :1107, " · Targets set" :1131, then the email
      ['Priya Nair', 'Invited Dec 4 · Targets set · priya@example.com'],
      ['Sam Ortiz', 'Invited Dec 4 · Targets set · sam@example.com'],
    ],
    // Grey, not graded: the first 48h are grace (attentionLevel.js:64,
    // firstWeekCopy.js:7 "Joined ${day}", firstWeek.js formatJoinDay "today").
    sam: { initials: 'SO', name: 'Sam Ortiz', status: 'Joined today', tone: 'setup', email: 'sam@example.com' },
    coach: 'Alex Rivera',                         // sample coach
    // Sam's lock screen: the invite email (notify-invite/index.ts:123).
    lockDate: 'Friday, December 4',               // sample
    emailFrom: 'Gardnr',                          // source: notify-invite (from: Gardnr)
    emailWhen: 'now',
    emailPreview: 'Hi Sam, Alex Rivera has invited you to train with them on Gardnr, where you log your nutrition and they coach your progress.', // notify-invite/index.ts:128-129 (its em dash as a comma)
    invited: 'Alex Rivera invited you to Gardnr', // source: Join.jsx:288; notify-invite/index.ts:123 (subject)
    joinBlurb: 'Log your meals and progress here, and Alex Rivera sees it and guides you week to week. It’s free for you. Your coach covers it.', // source: Join.jsx:291-292
    yourEmail: 'Your email:',                     // source: Join.jsx:293
    safariLine: '1. Open this page in Safari. Gmail and Instagram can’t add Gardnr to your Home Screen.', // source: setupGuideCopy.js:17
    namePlaceholder: 'Your full name',            // source: Join.jsx:311
    accept: 'Accept invite',                      // source: Join.jsx:321
    // The legal line under the button; the two names are links there.
    consent: ['By accepting, you confirm you’re 18+ and agree to our ', 'Terms of Service', ' and ', 'Privacy Policy', '.'], // source: Join.jsx:350-355
    // Today with the coach's targets set and nothing logged, ever: the
    // first-meal state (utils/firstRun.js isFirstMeal; Log.jsx:2305-2334).
    // Coach Alex set calories and macros only and Maya has logged nothing, so
    // her Today shows no activity tiles, only the link row (reel polish,
    // utils/activityVisibility.js).
    todayM: { ...todayStrings,
      firstMeal: 'Log your first meal',           // source: firstRun.js:39
      firstLine: 'Alex sees what you log.',       // source: firstRun.js:40 ('{coachFirst} sees what you log.')
      scroll: 64,                                 // scrolled past the title row, so the card's buttons clear the tab bar (canvas px)
      macros: macros(zero, ['2,000', '150g', '200g', '60g']),
      tiles: [],
      more: moreLinks,
    },
  },
}

// The web-app install demo (job #10, ux.md §4.4). Apple's system text is from
// the iOS 27.1 Simulator capture of public gardnr.fit, signed out, 2026-12-05
// (docs/features/web-app-page/reference/, README there); the app's own text
// carries its source line; Sam's Today is the switch page's.
const ios = {
  // ref-ios-safari.png: the page menu button, the address, reload
  url: 'gardnr.fit',
  // ref-ios-safari-menu.png: Safari's page menu (Share is in here on iOS 27)
  menu: [['translate', 'Translate Website…'], null, ['share', 'Share', 'hit'], ['bookmark', 'Add to Bookmarks'], ['bookplus', 'Add Bookmark to…'], null, ['find', 'Find on Page'], ['zoom', 'Page Zoom'], ['bell', 'Notify Me']],
  // ref-ios-share-sheet.png: the sheet as it opens, its header (the page's
  // title as the landing serves it to every app route, usePageHead.js:9-10;
  // the site; Options) and its action row ending in View More. The app
  // suggestions row is not drawn (Apple and third-party artwork).
  peekTitle: 'Client accountability for nutrition coaches',
  peekSite: 'gardnr.fit',
  options: 'Options',
  peekActions: [['copy', 'Copy'], ['bookmark', 'Add to Bookmarks'], ['glasses', 'Add to Reading List'], ['down', 'View More', 'hit']],
  // ref-ios-share-sheet-more.png: the sheet after View More, scrolled to its lists
  shareActions: [['copy', 'Copy'], ['bookmark', 'Add to Bookmarks'], ['glasses', 'Add to Reading List'], ['up', 'View Less']],
  shareList: [['bookplus', 'Add Bookmark to…'], ['star', 'Add to Favorites'], ['find', 'Find on Page'], ['plusbox', 'Add to Home Screen', 'hit']],
  shareList2: [['markup', 'Markup'], ['print', 'Print'], ['compass', 'Open in Safari']],
  // ref-ios-add-sheet.png / -light.png
  addTitle: 'Add to Home Screen',
  add: 'Add',
  addUrl: 'https://www.gardnr.fit/',
  webApp: 'Open as Web App',
  addNote: 'An icon will be added to your Home Screen so you can quickly access this website.',
  // ref-ios-home-screen.png
  search: 'Search',
}
featureMocks['web-app'] = {
  ...ios,
  name: 'Gardnr',                                // source: vite.config.js:113 (manifest short_name)
  icon: '/apple-touch-icon.png',                 // the icon iOS shows (index.html apple-touch-icon)
  todayM: featureMocks.switch.todayM,            // Sam's Today, as on the switch page
  signIn: {
    h1: 'Sign in',                               // source: Login.jsx:242
    email: 'Email',                              // source: Login.jsx:321
    password: 'Password',                        // source: Login.jsx:329
    button: 'Sign in',                           // source: Login.jsx:384
    forgot: 'Forgot password?',                  // source: Login.jsx:396
    code: CODE_SIGNIN_LABEL,                     // source: Login.jsx:433
    signUp: "Don't have an account? Sign up",    // source: Login.jsx:442
    terms: 'Terms',                              // source: Login.jsx:446
    privacy: 'Privacy',                          // source: Login.jsx:448
  },
}
