// Section D generator: bell sheet (phone) + wider screens (768, 1280).
// Writes screens/D/*.html + manifest.json. Reads A4 as the phone backdrop
// (read only, never written). Run: node tools/gen-d.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'screens', 'D')
mkdirSync(OUT, { recursive: true })

// ---- icons (same paths as the kit) ----------------------------------------
const svg = (size, sw, inner) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`
const I = {
  right: (s = 14) => svg(s, 1.75, '<polyline points="9 18 15 12 9 6" />'),
  left: (s = 14) => svg(s, 1.75, '<polyline points="15 18 9 12 15 6" />'),
  up: (s = 14) => svg(s, 1.75, '<polyline points="18 15 12 9 6 15" />'),
  x: (s = 18) => svg(s, 1.75, '<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />'),
  bell: () => svg(20, 2, '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />'),
  mail: () => svg(20, 2, '<rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22 6 12 13 2 6" />'),
}

// The real mark: public/logo-icon.svg, inlined (no xmlns: inline SVG in HTML).
const LOGO = `<svg class="d-logo" width="26" height="26" viewBox="0 0 1254 1254" role="img" aria-label="Gardnr"><rect width="1254" height="1254" rx="280" fill="#062120" /><path transform="translate(926,285)" d="m0 0h21l7 4 4 5 3 8v52l-2 35-4 35-5 29-6 26-9 29-11 27-10 20-11 18-11 15-9 11-11 12-9 9-11 9-16 12-22 13-27 13-28 10-36 10-23 7-20 9-13 8-10 8-9 8-10 13-8 14-5 11-5 17-3 18-1 78-4 9-8 6-3 1h-11l-8-4-5-6-1-3v-274l2-39 3-26 5-26 7-25 9-24 11-23 10-17 11-16 13-16 9-10 18-18 11-9 16-12 20-12 21-11 25-10 25-8 34-8 38-6 36-4z" fill="#43DA7A" /><path transform="translate(909,329)" d="m0 0h9v17l-2 37-4 36-6 33-7 27-7 20-11 25-11 20-12 17-11 13-19 19-13 10-15 10-18 10-23 10-30 10-41 12-19 8-16 8-14 10h-3l8-14 12-16 11-13 11-12 112-112 2 2 6 16 6 10 4 3 5 1 5-2 3-12 13-78v-10l-3-6-4-3-3-1h-8l-50 16-41 14-2 3v7l5 5 12 5 4 1 16 1-2 4-121 121-9 11-10 14h-1v-35l2-32 4-30 6-25 7-21 8-18 11-21 13-19 11-13 7-8 13-13 14-11 11-8 13-8 23-12 20-8 25-8 32-7 38-6z" fill="#062120" /><path transform="translate(316,476)" d="m0 0h42l26 3 22 5 21 7 21 10 14 9 12 9 13 12 11 12 11 16 10 18 8 21 5 18 4 26 1 14v41l-5 10-6 4-3 1h-25l-25-3-23-5-20-6-25-11-19-11-16-12-12-11-14-14-11-15-8-13-8-16-6-15-6-21-4-24-1-11v-34l5-8 5-4z" fill="#43DA7A" /><path transform="translate(341,710)" d="m0 0 9 1 6 3 6 7 2 5 2 25 3 19 6 23 7 20 13 27 10 16 10 14 11 13 7 8 14 14 10 8 17 13 20 12 17 9 25 10 24 7 28 5 11 1h41l27-4 25-6 20-7 20-9 17-9 18-12 13-10 15-13 13-13 11-14 9-12 14-23 9-19 8-21 6-23 4-24h-102l-8-4-5-6-2-5v-10l4-8 6-5 5-2h130l6 3 6 7 1 2v25l-4 29-6 25-9 26-12 26-12 21-12 17-11 14-11 12-7 8-13 12-13 11-18 13-20 12-17 9-24 10-24 8-25 6-20 3-27 2h-13l-20-1-29-4-25-6-27-9-25-11-20-11-17-11-12-9-10-8-12-11-20-20-11-14-11-15-13-21-8-15-11-26-8-25-6-27-3-26v-17l4-8 9-6z" fill="#43DA7A" /><path transform="translate(341,517)" d="m0 0h19l26 4 18 5 16 7 13 7 14 10 11 10 9 11 8 11 8 16 6 15 5 21 2 14 1 22-13-1-24-5-18-6-20-9-17-10-14-11-10-9-9-11-8-11-8-14-7-17-4-13-4-23z" fill="#062120" /></svg>`

// ---- shared bits -----------------------------------------------------------
const day = (t) => `<p class="day">${t}</p>`
const coachMsg = (t, cont = false) => `<div class="bubble${cont ? ' bubble-cont' : ''}"><p class="bubble-body">${t}</p></div>`
const mineMsg = (t, cont = false) => `<div class="bubble bubble-mine${cont ? ' bubble-cont' : ''}"><p class="bubble-body">${t}</p></div>`
const rcard = ({ subject, lead, unread }) => `<button type="button" class="rcard"><span class="rcard-body"><span class="rcard-head"><span class="rcard-kind">Weekly report</span>${unread ? '<span class="rcard-unread">Unread</span>' : ''}</span><span class="rcard-title">${subject}</span><span class="rcard-lead">${lead}</span></span>${I.right(16)}</button>`
const chipLink = (label, count) => `<a href="#" class="chip"><span>${label}</span><span class="chip-count tnum">${count}</span>${I.right(14)}</a>`
const olderBtn = `<button type="button" class="chip chip-center">${I.up(14)}<span>Show older messages</span></button>`

const W6 = { subject: 'Week 6: steady and on track', lead: 'You logged six of seven days and kept protein close to target on five of them. Weekends are where the calories drift.' }

// ---- desktop top bar (NavBar.jsx desktop branch: solid, 56) ----------------
const desktopBar = ({ coachBadge = 0, bellBadge = 0, drop = '' } = {}) => `<nav class="d-bar" aria-label="Primary">
<a href="#" class="d-brand" aria-label="Gardnr home">${LOGO}<span class="d-brand-word">Gardnr</span></a>
<div class="d-bar-right">
<a href="#" class="d-link">Progress</a>
<a href="#" class="d-link">Today</a>
<a href="#" class="d-link is-active" aria-current="page"${coachBadge ? ` aria-label="Coach, ${coachBadge} unread"` : ''}>Coach${coachBadge ? `<span class="count-badge" aria-hidden="true">${coachBadge}</span>` : ''}</a>
<span style="position: relative; display: inline-flex"><button type="button" class="d-util d-util-icon" aria-label="${bellBadge ? `Notifications, ${bellBadge} unread` : 'Notifications'}">${I.bell()}</button>${bellBadge ? `<span class="count-badge" aria-hidden="true">${bellBadge}</span>` : ''}${drop}</span>
<span class="d-bar-gap" aria-hidden="true"></span>
<button type="button" class="d-util">${I.mail()}<span>Feedback</span></button>
<button type="button" class="d-me" aria-label="Account menu" aria-expanded="false"><span class="avatar d-avatar-34" aria-hidden="true">AL</span></button>
</div>
</nav>`

// Coach head on a wide screen: no bell (it lives in the bar); the All reports
// chip only when there is no rail.
const wideHead = ({ reports = 0 } = {}) => `<header class="d-head">
<span class="avatar avatar-44" aria-hidden="true">JR</span>
<div class="d-head-text">
<h1 class="d-head-name">Jordan Reyes</h1>
<p class="d-head-status">Your coach</p>
</div>
${reports > 0 ? chipLink('All reports', reports) : ''}
</header>`

const wideComposer = `<div class="d-compose">
<textarea class="composer-field" rows="1" aria-label="Message your coach" placeholder="Message Jordan…"></textarea>
<button type="button" class="send" disabled="disabled">Send</button>
</div>`

const wideThread = ({ unread = true, early = false } = {}) => `<div class="thread d-thread">
${olderBtn}
${early ? `${day('Dec 4')}
${coachMsg('How did the first week of pre-logging go? Be honest, there is no wrong answer.')}
${mineMsg('Better than I thought. Dinner is the hard one, lunch is easy.')}
` : ''}${day('Friday')}
${coachMsg('Great week on protein. Keep that Tuesday breakfast.')}
${mineMsg('Thanks, will do!')}
${day('Yesterday')}
${rcard({ ...W6, unread })}
${day('Today')}
${coachMsg('Morning! Your report is up.')}
${coachMsg('And a photo of Saturday dinner.', true)}
${mineMsg('Will do. Reading it now.')}
<p class="receipt">Read 2 hours ago</p>
</div>`

// ---- report reader (ReportReader) -----------------------------------------
// ---- report reader (ReportReader). Same sample reports as section C. --------
// prose: array of blocks: ['p', text] | ['h5', text] | ['h6', text] | ['ul'|'ol', [items]]
const W5_PROSE = [
  ['p', 'Protein hit target on five days, the best week since the new block started. Saturday is still where the plan slips.'],
  ['h5', 'What went well'],
  ['ul', ['<strong>Breakfast.</strong> Eggs or Greek yogurt most mornings. This is the habit carrying your protein.', '<strong>Logging.</strong> Six of seven days, and all of them logged before bed.', '<strong>Walks.</strong> The short walk after lunch showed up on four days without me asking. Keep it.']],
  ['h5', 'What to work on'],
  ['p', 'Saturday dinner was out two weeks running, and both times it ran well over. That is not a problem in itself. The problem is that it is not planned, so Sunday turns into a catch-up day.'],
  ['h6', 'For next week'],
  ['ol', ['Pick Saturday&apos;s dinner on Friday and log it in advance.', 'Keep breakfast exactly as it is.', 'Drink a glass of water before each meal and tell me on Sunday how it went.']],
  ['h5', 'A note from me'],
  ['p', 'You are already doing the hard part, which is showing up every day. The weekends will follow. Message me if anything gets in the way.'],
]
const W6_PROSE = [
  ['p', W6.lead],
  ['h5', 'What went well'],
  ['ul', ['<strong>Logging.</strong> Six of seven days, most of them before bed.', '<strong>Protein.</strong> Close to target on five days. Breakfast is still doing the heavy lifting.']],
  ['h5', 'What to work on'],
  ['p', 'Saturday and Sunday averaged about 600 kcal over. Not a problem in itself, but it is the same pattern three weeks running.'],
  ['h6', 'For next week'],
  ['ol', ['Plan Saturday dinner on Friday and log it in advance.', 'Keep the Tuesday breakfast, and try it on Thursday too.']],
]
const proseHtml = (blocks) => blocks.map(([k, v]) => (k === 'ul' || k === 'ol') ? `<${k} class="d-list">${v.map((li) => `<li>${li}</li>`).join('')}</${k}>` : `<${k}>${v}</${k}>`).join('\n')
const reader = ({ subject, when, prose, prev, next }) => `<h1 class="d-reader-title">${subject}</h1>
<header class="d-reader-head">
<span class="avatar avatar-40" aria-hidden="true">JR</span>
<div>
<p class="d-reader-name">Jordan Reyes</p>
<p class="d-reader-when">${when}</p>
</div>
</header>
<div class="d-reader-prose">
${proseHtml(prose)}
</div>
<nav class="d-reader-nav" aria-label="More reports">
${prev ? `<button type="button" class="d-step">${I.left(14)}<span><span class="d-step-k">Previous</span><span class="d-step-v">${prev}</span></span></button>` : '<span></span>'}
${next ? `<button type="button" class="d-step d-step-next"><span><span class="d-step-k">Next</span><span class="d-step-v">${next}</span></span>${I.right(14)}</button>` : ''}
</nav>`

// ---- archive rows (ReportArchive / ReportRow), section C's sample set -------
const row = ({ title, when, unread, lead, active }) => `<button type="button" class="d-row${active ? ' is-active' : ''}"${active ? ' aria-current="true"' : ''}><span class="d-row-body"><span class="d-row-head"><span class="d-row-title">${title}</span>${when ? `<span class="d-row-when">${when}</span>` : ''}${unread ? '<span class="d-row-unread">Unread</span>' : ''}</span><span class="d-row-lead">${lead}</span></span>${I.right(16)}</button>`
const month = (m) => `<p class="d-month">${m}</p>`
const R_W6 = { title: W6.subject, when: 'yesterday', unread: true, lead: W6.lead }
const R_W5 = { title: 'Week 5: protein is landing', when: 'Dec 6', lead: 'Protein hit target on five days, the best week since the new block started. Saturday is still where the plan slips.' }
const ARCHIVE = [
  ['December', [R_W6, R_W5]],
  ['November', [
    { title: 'Week 4: a good holiday week', when: 'Nov 29', lead: 'Thanksgiving came and went and your weekly average barely moved. Planning the plate ahead paid off.' },
    { title: 'Week 3: more steps, same sleep', when: 'Nov 22', lead: 'Steps went up every day this week. Sleep is still short on work nights, and it shows in the late-evening snacking.' },
    { title: 'Week 2: finding the rhythm', when: 'Nov 15', lead: 'Every day logged this week. Lunches are consistent; dinners vary the most.' },
    { title: 'Week 1: your starting point', when: 'Nov 8', lead: 'A first full week of logging. These numbers are the baseline we will compare against.' },
    { title: 'Nov 1', when: '', lead: 'Welcome aboard. Here is how the next few weeks will work and what I will look at each Sunday.' },
  ]],
]
const archive = ({ activeIdx = -1 } = {}) => {
  let i = 0
  return ARCHIVE.map(([m, rows]) => month(m) + '\n' + rows.map((r) => row({ ...r, active: i++ === activeIdx })).join('\n')).join('\n')
}
const rail = ({ activeIdx = -1 } = {}) => `<aside class="d-rail" aria-label="Weekly reports">
<p class="d-rail-head"><span>Reports</span><span class="tnum d-rail-count">12</span></p>
<div class="d-rail-list">
${archive({ activeIdx })}
</div>
</aside>`

const sheetHead = (title) => `<div class="sheet-head"><h3 class="sheet-title">${title}</h3><button type="button" class="sheet-close" aria-label="Close">${I.x(18)}</button></div>`

// ---- the bell's list (NotificationCenter), shared by the sheet and dropdown --
const nrow = ({ title, sub, time, level, avatar, isNew }) => `<button type="button" class="d-nrow${isNew ? ' is-new' : ''}">${avatar ? '<span class="avatar avatar-30 d-nrow-avatar" aria-hidden="true">JR</span>' : ''}<span class="d-nrow-text"><span class="d-nrow-title">${title}</span>${sub ? `<span class="d-nrow-sub${level ? ' is-' + level : ''}">${sub}</span>` : ''}${time ? `<span class="d-nrow-time">${time}</span>` : ''}</span></button>`
const LIST = `<p class="d-ngroup">Needs attention</p>
${nrow({ title: 'Progress view paused', sub: 'No nutrition logged for 3 days', level: 'red', isNew: true })}
${nrow({ title: 'Weekly check-in due', sub: 'Tell your coach how it went', level: 'yellow', isNew: true })}
${nrow({ title: 'Jordan sent a reminder', sub: 'Log your meals today', level: 'yellow', avatar: true })}
<p class="d-ngroup">Recent</p>
${nrow({ title: 'Jordan reviewed your check-in', sub: 'Great week. Pre-logging Saturday dinner made the difference.', time: '2h ago', avatar: true })}
${nrow({ title: 'Jordan updated your targets', time: '1d ago', avatar: true })}`
const notifHead = ({ clear = true, done = true } = {}) => `<div class="sheet-head"><h3 class="sheet-title">Notifications</h3><span class="d-notif-acts">${clear ? '<button type="button" class="d-notif-act">Clear all</button>' : ''}${done ? '<button type="button" class="d-notif-act is-done">Done</button>' : ''}</span></div>`

// ---- phone: the bell's sheet over A4 (A4 is read, never written; the phone
// title row has no own avatar since round 4, and this keeps whatever A4 has) --
const a4 = readFileSync(join(ROOT, 'screens', 'A', 'A4-thread.html'), 'utf8').trim()
  .replace(/<a href="#" class="me-avatar"[^>]*>[^<]*<\/a>/g, '')
const overA4 = (overlay, { badge = true } = {}) => {
  let base = a4
  if (!badge) {
    base = base.replace(/aria-label="Notifications, \d+ unread"/, 'aria-label="Notifications"')
    const head = base.indexOf('class="head-utils"')
    const at = base.indexOf('<span class="count-badge"', head)
    if (head >= 0 && at >= 0) base = base.slice(0, at) + base.slice(base.indexOf('</span>', at) + 7)
  }
  return base.replace(/<\/div>\s*$/, `${overlay}\n</div>`)
}
const notifSheet = (body, opts) => `<div class="scrim" aria-hidden="true"></div>
<div class="sheet d-notif" role="dialog" aria-modal="true" aria-label="Notifications">
${notifHead(opts)}
<div class="d-notif-body">
${body}
</div>
</div>`

const D1 = overA4(notifSheet(LIST))
const D2 = overA4(notifSheet('<p class="d-notif-empty">You&apos;re all caught up.</p>', { clear: false }), { badge: false })

// ---- wide frames -------------------------------------------------------------
const wide = (cls, inner) => `<div class="screen ${cls}">
<div class="ambient" aria-hidden="true"></div>
${inner}
</div>`

const D3 = wide('d-tablet', `${desktopBar({ bellBadge: 2 })}
<main class="d-main">
<div class="d-col">
${wideHead({ reports: 12 })}
${wideThread({ unread: false, early: true })}
${wideComposer}
</div>
</main>
<div class="scrim" aria-hidden="true"></div>
<div class="d-layer">
<div class="sheet d-modal d-tall" role="dialog" aria-modal="true" aria-label="Report">
${sheetHead('Report')}
<div class="sheet-body d-modal-body d-fade">
${reader({ subject: W6.subject, when: 'yesterday', prose: W6_PROSE, prev: 'Dec 6' })}
</div>
</div>
</div>`)

const railPage = (extra = '', drop = '') => wide('d-desk', `${desktopBar({ coachBadge: 1, bellBadge: 2, drop })}
${rail()}
<main class="d-main is-railed">
<div class="d-col">
${wideHead()}
${wideThread()}
${wideComposer}
</div>
</main>${extra}`)

const D4 = railPage()

const D5 = wide('d-desk', `${desktopBar({ coachBadge: 1, bellBadge: 2 })}
${rail({ activeIdx: 1 })}
<main class="d-main is-railed">
<div class="d-col d-pane">
<div class="d-reader">
<a href="#" class="d-back"><svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg><span>Back to conversation</span></a>
<article class="d-paper">
${reader({ subject: R_W5.title, when: 'Dec 6', prose: W5_PROSE, prev: 'Nov 29', next: 'yesterday' })}
</article>
</div>
</div>
</main>`)

const D6 = wide('d-desk', `${desktopBar({ coachBadge: 1, bellBadge: 2 })}
<main class="d-main">
<div class="d-col">
${wideHead({ reports: 2 })}
${wideThread()}
${wideComposer}
</div>
</main>
<div class="scrim" aria-hidden="true"></div>
<div class="d-layer">
<div class="sheet d-modal" role="dialog" aria-modal="true" aria-label="Reports">
${sheetHead('Reports')}
<div class="sheet-body d-modal-body">
${month('December')}
${row(R_W6)}
${row(R_W5)}
</div>
</div>
</div>`)

// D7: the bell on a wide screen is a 360 dropdown under the bell (no scrim:
// a transparent click-catcher closes it), no Done (NotificationCenter: phone only).
const D7 = railPage('', `<div class="d-drop" role="region" aria-label="Notifications">
${notifHead({ done: false })}
<div class="d-notif-body">
${LIST}
</div>
</div>`)

const screens = [
  { id: 'D1-bell-sheet', title: 'Bell sheet – alerts and notices', html: D1, w: 402, h: 874, note: 'Phone. Floating glass half sheet over the thread. Needs attention (two new on the green tint, one seen) above Recent; severity is the sub-line colour as shipped, never a dot. Clear all shows because there are two notices. Founder: this spacing applies on every page. While open, the island and composer are hidden and inert (build spec), so nothing ghosts through the .90 sheet.' },
  { id: 'D2-bell-empty', title: 'Bell sheet – all caught up', html: D2, w: 402, h: 874, note: 'Phone. No alerts, no notices: no group labels, no Clear all; Done stays.' },
  { id: 'D3-tablet-report', title: 'Tablet 768 – report sheet', html: D3, w: 768, h: 1024, note: '601–1023: desktop top bar, thread with the All reports chip; the report opens as a 560 glass tile (.94), up to 85% tall, body scrolls with a bottom fade. No back link inside: Close and the backdrop are the way out.' },
  { id: 'D4-desktop-rail', title: 'Desktop 1280 – rail and thread', html: D4, w: 1280, h: 800, note: '≥1024 with ≥3 reports: 320 rail at the .72 control tint, no blur (nothing scrolls under it), beside the thread; the All reports chip is hidden. Desktop bar stays solid.' },
  { id: 'D5-desktop-report-pane', title: 'Desktop 1280 – report in the pane', html: D5, w: 1280, h: 800, note: 'A rail row opens the report in the pane; the row holds the green tint. Plain back link like the phone’s, the reading paper at .94 like C4; Previous and Next at its foot (scrolled to).' },
  { id: 'D6-desktop-reports-modal', title: 'Desktop 1280 – Reports modal (no rail)', html: D6, w: 1280, h: 800, note: 'Fewer than 3 reports: no rail, the All reports chip shows; Reports opens as a 560 glass tile over the thread, sized to its rows.' },
  { id: 'D7-desktop-bell-dropdown', title: 'Desktop 1280 – bell dropdown', html: D7, w: 1280, h: 800, note: '601 and up: the same list as D1 in a 360 dropdown hung 10px under the bell, max 70% tall. Header has Clear all only (Done is phone-only). Glass sheet material; no scrim.' },
]
for (const s of screens) writeFileSync(join(OUT, `${s.id}.html`), s.html + '\n')
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(screens.map((s) => ({ id: s.id, title: s.title, file: `${s.id}.html`, w: s.w, h: s.h, note: s.note })), null, 2) + '\n')
console.log('section D: ' + screens.map((s) => s.id).join(', '))
