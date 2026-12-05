// Client setup guide: every app string, the platform rule, the Today-row gate
// and its per-device dismiss flag. docs/features/client-setup-guide/ (copy.md
// is the source of every string; design.md A1-A5 for the rules).
//
// The invite email carries its own copy of the shared strings in
// supabase/functions/_shared/setupGuideEmail.ts, because an edge function
// cannot import from src/. setupGuideCopy.test.js keeps the two equal.

// The exact label of the code link on the sign-in screen. Login renders it and
// the guide names it, so the two cannot drift (design.md A2).
export const CODE_SIGNIN_LABEL = 'Email me a sign-in code instead'

export const GUIDE = {
  step0: {
    title: 'Open in Safari',
    detail: "iPhone: Gmail and Instagram can't add Gardnr to your Home Screen, so open this in Safari. Android: use Chrome.",
    joinIOS: "1. Open this page in Safari. Gmail and Instagram can't add Gardnr to your Home Screen.",
    joinOther: '1. On iPhone, open this page in Safari. On Android, use Chrome.',
    profileIOS: "Gmail and Instagram can't add Gardnr to your Home Screen. Open Gardnr in Safari instead.",
    profileOther: "On iPhone, use Safari: Gmail and Instagram can't add Gardnr to your Home Screen. On Android, use Chrome.",
  },
  step1: {
    title: 'Accept your invite',
    titleProfile: 'Open your invite link',
    detailEmail: 'Tap the button above.',
    detailJoin: 'This page.',
  },
  step2: {
    title: 'Add to Home Screen',
    // Apple's labels. Checked 2026-12-04 by search (macrumors.com/how-to/add-a-web-link-to-home-screen-iphone-ipad):
    // Share › "Add to Home Screen" › Add. Not verified on a device: on iOS 26
    // Safari, Share may sit behind the ••• button (founder's real-phone pass).
    ios: 'Share › Add to Home Screen › Add.',
    // Checked 2026-12-04: developer.chrome.com/blog/how_chrome_helps_users_install_the_apps_they_value
    // (More menu › "Add to Home screen" / "Install app"). Official page; not verified on a device.
    android: 'Chrome menu › Add to Home screen (or Install app).',
    signInAgainLink: `You'll sign in once more there. Tap "${CODE_SIGNIN_LABEL}" and we email you a code.`,
  },
  step3: {
    title: 'Bring your history (optional)',
    detail: 'Daily food totals and weigh-ins only. Add them any time in Profile › Data.',
  },
  // When both platform lines show (email, and any non-iOS browser), each
  // carries its platform, the same labels step0.detail uses.
  label: { iphone: 'iPhone:', android: 'Android:' },
  email: { heading: 'Getting set up' },
  join: { eyebrow: 'What happens next', listAria: 'Steps after you accept' },
}

export const JOIN_DEAD = {
  helpSignedOut: 'If you already accepted, sign in with your email.',
  helpSignedIn: "You already accepted. You're signed in on this browser.",
  signIn: 'Sign in',
  open: 'Open Gardnr',
}

export const PROFILE_GUIDE = {
  title: 'Set up on your phone',
  desc: 'Four steps. Step 4 is optional.',
  step3Title: 'Get the file from your old app',
  nativeTitle: 'Get the file from your old app',
  standaloneRow: 'Home Screen app on this device',
  done: 'Done',
  listAria: 'Setup steps',
  sourcesAria: 'Pick your old app',
  mfpHedge: 'MyFitnessPal may require Premium for this. Check in their app.',
  fallback: 'No export? Start fresh: 2 weeks of weigh-ins is enough.',
}

// Where to get the file, per old app. ≤ 4 steps each, worded to survive a
// moved menu ("Look for", "may require"). AC 18: each source is dated.
export const SOURCES = [
  {
    id: 'mfp',
    label: 'MyFitnessPal',
    // Checked 2026-12-04: support.myfitnesspal.com/hc/en-us/articles/360032623371
    // (403 to fetch; search summary of it: Data Export, Premium or Premium+ only,
    // web). Not verified in app (needs a Premium login). Hedged on purpose.
    steps: [
      'On a computer, sign in to MyFitnessPal and open Settings.',
      'Look for Export Data or Download Your Data.',
      'Request it. They email you a zip file.',
      'Unzip it, then choose the CSV files below.',
    ],
  },
  {
    id: 'cronometer',
    label: 'Cronometer',
    // Checked 2026-12-04: forums.cronometer.com/discussion/460/exporting-data
    // (staff: account settings › "Export Data"; Daily Nutrition = per-day totals).
    // Not verified in app (needs a login). "Look for" hedges a moved menu.
    steps: [
      'On a computer, sign in at cronometer.com.',
      'Open Account and look for Export Data.',
      'Export Daily Nutrition, plus Biometrics for weigh-ins, as CSV.',
      'Choose those CSV files below.',
    ],
  },
  {
    id: 'sheet',
    label: 'Spreadsheet',
    // Matches what utils/historyImport.js parses (unit read from the header).
    steps: [
      'One row per day. Columns: Date, Calories, Protein, Carbs, Fat.',
      'Weigh-ins: Date and Weight (lb). Put the unit in the header.',
      'Save as CSV, then choose the file below.',
    ],
  },
]

export const TODAY_SETUP = {
  row: 'Add Gardnr to your Home Screen',
  dismissAria: 'Hide the Home Screen reminder',
  dismissedSr: 'Hidden. The steps stay in Profile › Data.',
}

export const COACH_HISTORY = {
  none: 'History: none',
  full: (n, m) => `History: ${n} · ${m} imported`,
  days: (n) => `History: ${n} imported`,
  weighIns: (m) => `History: ${m} imported`,
  short: (n, m) => `History: ${n} · ${m}`,
  shortDays: (n) => `History: ${n}`,
  shortWeighIns: (m) => `History: ${m}`,
}

// ── Rules ────────────────────────────────────────────────────────────────────

// One platform value per screen. Order is fixed: native, standalone, ios, other.
export function setupPlatform({ native, ios, standalone } = {}) {
  if (native) return 'native'
  if (standalone) return 'standalone'
  return ios ? 'ios' : 'other'
}

// The Today row: a client in an iOS browser tab, on today, page loaded, not
// dismissed on this device (AC 9).
export function showSetupRow({ role, platform, dismissed, isToday, loading } = {}) {
  return role === 'client' && platform === 'ios' && !dismissed && Boolean(isToday) && !loading
}

// Per-device dismiss. A UI preference, never install state, never sent to the
// server (AC 12). Storage that throws reads as "not dismissed", and a write
// that throws hides the row for this visit only (React state holds it).
export const SETUP_ROW_KEY = 'gardnr-setup-row-dismissed'
export function readSetupRowDismissed() {
  try { return localStorage.getItem(SETUP_ROW_KEY) === '1' } catch { return false }
}
export function writeSetupRowDismissed() {
  try { localStorage.setItem(SETUP_ROW_KEY, '1') } catch { /* hides for this visit only */ }
}
