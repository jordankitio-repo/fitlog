// Section C: Reports list and report reader. Generates screens/C/*.html + manifest.
// Shared parts are COPIED from tools/gen-a.mjs (importing it would rewrite section A's files).
// Run: node tools/gen-c.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'screens', 'C')
mkdirSync(OUT, { recursive: true })

// ---- copied kit parts (gen-a.mjs) ------------------------------------------
const svg = (size, sw, inner) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`
const I = {
  right: (s = 14) => svg(s, 1.75, '<polyline points="9 18 15 12 9 6" />'),
  left: (s = 14, sw = 1.75) => svg(s, sw, '<polyline points="15 18 9 12 15 6" />'),
  down: (s = 14) => svg(s, 1.75, '<polyline points="6 9 12 15 18 9" />'),
  progress: () => svg(22, 2, '<path d="M3 3v18h18" /><polyline points="7 14 11 10 14 13 20 7" />'),
  today: () => svg(22, 2, '<path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />'),
  coach: () => svg(22, 2, '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />'),
  profile: () => svg(22, 2, '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />'),
}
const shellOpen = '<div class="screen">\n<div class="ambient" aria-hidden="true"></div>'
const shellClose = '</div>'
const tab = (label, icon, active, badge = 0) => `<a href="#" class="gnav-tab${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}${badge ? ` aria-label="${label}, ${badge} unread"` : ''}><span class="gnav-tab-pill">${icon}${badge ? `<span class="count-badge" aria-hidden="true">${badge}</span>` : ''}</span><span class="gnav-tab-label">${label}</span></a>`
const island = ({ coachBadge = 0 } = {}) => `<nav class="gnav-bottom" aria-label="Primary">
<span class="gnav-selector" aria-hidden="true" style="left: ${2 * 94 + 3}px"><span class="gnav-selector-fill"></span></span>
${tab('Progress', I.progress(), false)}
${tab('Today', I.today(), false)}
${tab('Coach', I.coach(), true, coachBadge)}
${tab('Profile', I.profile(), false)}
</nav>`
const pushHead = (back, title) => `<div class="push-head">
<button type="button" class="push-back c-back">${I.left(20, 2.25)}<span>${back}</span></button>
${title ? `<h1 class="push-title">${title}</h1>` : ''}
</div>`
const skel = (w, h, extra = '') => `<span class="skel${extra ? ' ' + extra : ''}" style="width: ${w}; height: ${h}"></span>`

// ---- section C parts -------------------------------------------------------
// The pushed panel is a region labelled by its title (list) or "Report" (reader).
const panel = (label, inner, { scrolled = false } = {}) =>
  `<div class="page c-edge${scrolled ? ' c-scrolled' : ''}" role="region" aria-label="${label}">\n${inner}\n</div>`

const row = ({ subject, when, lead, unread = false }) => `<button type="button" class="c-row"><span class="c-row-body"><span class="c-row-head"><span class="c-row-title">${subject || when}</span>${subject ? `<span class="c-row-when">${when}</span>` : ''}${unread ? '<span class="c-row-unread">Unread</span>' : ''}</span><span class="c-row-lead">${lead}</span></span>${I.right(16)}</button>`
const month = (label, rows) => `<p class="c-month">${label}</p>\n<div class="glass-card c-group">\n${rows.map(row).join('\n')}\n</div>`
const olderReports = (n, total) => `<div class="c-more"><button type="button" class="chip">${I.down(14)}<span>Show older reports</span><span class="chip-count tnum">${n} of ${total}</span></button></div>`

const R = {
  dec13: { subject: 'Week 6: steady and on track', when: 'yesterday', unread: true, lead: 'You logged six of seven days and kept protein close to target on five of them. Weekends are where the calories drift.' },
  dec6: { subject: 'Week 5: protein is landing', when: 'Dec 6', lead: 'Protein hit target on five days, the best week since the new block started. Saturday is still where the plan slips.' },
  nov29: { subject: 'Week 4: a good holiday week', when: 'Nov 29', lead: 'Thanksgiving came and went and your weekly average barely moved. Planning the plate ahead paid off.' },
  nov22: { subject: 'Week 3: more steps, same sleep', when: 'Nov 22', lead: 'Steps went up every day this week. Sleep is still short on work nights, and it shows in the late-evening snacking.' },
  nov15: { subject: 'Week 2: finding the rhythm', when: 'Nov 15', lead: 'Every day logged this week. Lunches are consistent; dinners vary the most.' },
  nov8: { subject: 'Week 1: your starting point', when: 'Nov 8', lead: 'A first full week of logging. These numbers are the baseline we will compare against.' },
  nov1: { when: 'Nov 1', lead: 'Welcome aboard. Here is how the next few weeks will work and what I will look at each Sunday.' },
  long: { subject: 'Week 6: steady and on track, with the weekends still the one place where the calories drift away from the plan', when: 'yesterday', unread: true, lead: 'You logged six of seven days and kept protein close to target on five of them. Weekends are where the calories drift.' },
  oct25: { when: 'Oct 25', lead: 'Steady week. Breakfast and lunch are dialled in, and dinner portions are the next thing to look at.' },
  oct11: { when: 'Oct 11', lead: 'Lunches are the strongest part of your week now. Dinners vary more, mostly on the days you train late.' },
  oct4: { when: 'Oct 4', lead: 'You logged six days and asked two good questions in your check-in. Answers are below.' },
  sep27: { when: 'Sep 27', lead: 'A quieter week for logging, four days out of seven. Let us talk about what got in the way.' },
  sep20: { when: 'Sep 20', lead: 'Protein at breakfast is now the norm rather than the exception. That is the change I asked for, and it stuck.' },
  sep13: { when: 'Sep 13', lead: 'Solid week. Breakfast and lunch are dialled in, and dinner portions are the next thing to look at.' },
  sep6: { when: 'Sep 6', lead: 'You logged five of seven days. The two gaps were both weekend days, which is the pattern to watch.' },
  aug30: { when: 'Aug 30', lead: 'Energy sounded better in your check-in, and the logs back it up: more regular meals, fewer late snacks.' },
  aug23: { when: 'Aug 23', lead: 'A busy week at work, and food followed the stress. That is normal. Let us make next week simpler, not stricter.' },
  aug16: { when: 'Aug 16', lead: 'Third week in and the logging habit is forming. Protein at breakfast is the one change I want you to keep.' },
  aug9: { when: 'Aug 9', lead: 'Thanks for logging every meal this week. It gives us a clear picture to work from.' },
  aug2: { when: 'Aug 2', lead: 'Welcome to your first weekly report. This one is short: the first week is about getting the logging routine in place.' },
}

// Reader parts. Paper = the calmer reading surface (see section-C.css).
const byline = (when) => `<header class="c-byline"><span class="avatar avatar-40" aria-hidden="true">JR</span><div><p class="c-byline-name">Jordan Reyes</p><p class="c-byline-when">${when}</p></div></header>`
const step = (kind, when) => kind === 'prev'
  ? `<button type="button" class="c-step">${I.left(14)}<span><span class="c-step-k">Previous</span><span class="c-step-v">${when}</span></span></button>`
  : `<button type="button" class="c-step c-step-next"><span><span class="c-step-k">Next</span><span class="c-step-v">${when}</span></span>${I.right(14)}</button>`
const nav = (prev, next) => `<nav class="c-nav" aria-label="More reports">${prev ? step('prev', prev) : '<span></span>'}${next ? step('next', next) : ''}</nav>`

const proseW5 = {
  top: `<p>Protein hit target on five days, the best week since the new block started. Saturday is still where the plan slips.</p>
<h5>What went well</h5>
<ul class="c-list">
<li><strong>Breakfast.</strong> Eggs or Greek yogurt most mornings. This is the habit carrying your protein.</li>
<li><strong>Logging.</strong> Six of seven days, and all of them logged before bed.</li>
<li><strong>Walks.</strong> The short walk after lunch showed up on four days without me asking. Keep it.</li>
</ul>
<h5>What to work on</h5>
<p>Saturday dinner was out two weeks running, and both times it ran well over. That is not a problem in itself. The problem is that it is not planned, so Sunday turns into a catch-up day.</p>`,
  end: `<h5>For next week</h5>
<ol class="c-list">
<li>Pick Saturday&apos;s dinner on Friday and log it in advance.</li>
<li>Keep breakfast exactly as it is.</li>
<li>Drink a glass of water before each meal and tell me on Sunday how it went.</li>
</ol>
<h5>A note from me</h5>
<p>You are already doing the hard part, which is showing up every day. The weekends will follow. Message me if anything gets in the way.</p>`,
}
const proseFirst = `<p>Your first weekly report. This one is short: the first week is about getting the logging routine in place.</p>
<h5>This week</h5>
<p>You logged five of seven days, which is a good start. Most entries were dinners, so breakfast and lunch are the gaps for now.</p>
<h5>Next week</h5>
<ul class="c-list">
<li>Log breakfast as soon as you eat it, even if it is just coffee.</li>
<li>Use the photo on a meal you are not sure how to log, and I will help.</li>
</ul>`

const screens = []
const add = (id, title, note, ...parts) => screens.push({ id, title, note, html: [shellOpen, ...parts, shellClose].join('\n') })
// Island Coach count = unread messages + unread reports (useCoachUnread). Messages are cleared
// (the thread was open before the push); "Week 6" stays unread until it is opened, so 1 on every
// frame where it exists and is unopened, 0 where there are no reports or it has just been read.

// C1: top of the pushed list. 12 reports, the same set as the thread (A) and the rail (D).
add('C1-list', 'Reports list – top', 'Pushed from "All reports 12". Same 12 reports as A and D. Nov 1 predates subjects: its date is the title, no separate date. 12 < 20, so no "Show older reports". Coach count 1 = the unread Week 6.',
  panel('Reports', `${pushHead('Coach', 'Reports')}
<div class="c-list-wrap">
${month('December', [R.dec13, R.dec6])}
${month('November', [R.nov29, R.nov22, R.nov15, R.nov8, R.nov1])}
${month('October', [R.oct25])}
</div>`),
  island({ coachBadge: 1 }))

// C1b: a longer history, to show the paging foot (it only appears past 20).
add('C1b-list-end', 'Reports list – paging foot (34 reports)', 'A client with 34 reports, not the 12 of the demo set: "Show older reports" only shows past one page of 20. Scrolled to the foot of the first page; older rows predate subjects. A flat content chip (it scrolls), not glass.',
  panel('Reports', `<div class="c-list-wrap">
${month('October', [R.oct11, R.oct4])}
${month('September', [R.sep27, R.sep20, R.sep13, R.sep6])}
${month('August', [R.aug30, R.aug23, R.aug16, R.aug9, R.aug2])}
${olderReports(20, 34)}
</div>`, { scrolled: true }),
  island({ coachBadge: 1 }))

// C1c: very long subject in a row.
add('C1c-list-long-subject', 'Reports list – very long subject', 'Stress case: a 112-character subject. The title wraps to two lines and then truncates; date and "Unread" drop to the next line; the lead stays one line.',
  panel('Reports', `${pushHead('Coach', 'Reports')}
<div class="c-list-wrap">
${month('December', [R.long, R.dec6])}
${month('November', [R.nov29, R.nov22, R.nov15, R.nov8, R.nov1])}
</div>`),
  island({ coachBadge: 1 }))

// C2: loading.
const skelRow = (a, b) => `<div class="c-skel-row">${skel(a, '14px')}${skel(b, '12px')}</div>`
add('C2-list-loading', 'Reports list – loading', 'Four 76-tall skeleton rows, drawn in the row geometry and inside the card so nothing jumps when rows land. The head renders at once.',
  panel('Reports', `${pushHead('Coach', 'Reports')}
<div class="glass-card c-group" aria-hidden="true">
${skelRow('58%', '88%')}
${skelRow('44%', '80%')}
${skelRow('52%', '92%')}
${skelRow('38%', '76%')}
</div>`),
  island({ coachBadge: 1 }))

// C3: empty.
add('C3-list-empty', 'Reports list – empty', 'EmptyState on a card (muted description never sits on the ambient layer). No reports, so no report count on the tab.',
  panel('Reports', `${pushHead('Coach', 'Reports')}
<div class="glass-card"><div class="empty"><p class="empty-title">No reports yet</p><p class="empty-desc">When your coach sends a weekly report, it will appear here.</p></div></div>`),
  island())

// C4/C5: reader opened from the thread card.
add('C4-reader', 'Report – opened from Coach', 'Back label "Coach". No head title; h1 = subject. Reading sits on the paper (94% fill, no blur): a flat ground for long-form, muted text passes on it. Section headings 13/600 in text colour. Week 6 still unread: count 1.',
  panel('Report', `${pushHead('Coach')}
<article class="c-paper">
<h1 class="c-title">Week 5: protein is landing</h1>
${byline('Dec 6')}
<div class="c-prose">
${proseW5.top}
${proseW5.end}
</div>
</article>`),
  island({ coachBadge: 1 }))

add('C5-reader-end', 'Report – end, Previous / Next', 'Scrolled to the end: the last section, then Previous (older, Nov 29) and Next (newer, yesterday) under a hairline, inside the paper. 110 clearance above the island.',
  panel('Report', `<article class="c-paper">
<div class="c-prose">
${proseW5.top}
${proseW5.end}
</div>
${nav('Nov 29', 'yesterday')}
</article>`, { scrolled: true }),
  island({ coachBadge: 1 }))

// C6: opened from the list, the oldest report, written before subjects.
add('C6-reader-from-list', 'Report – from Reports, no subject', 'Back label "Reports". Written before subjects: the pushed page titles it "Weekly report". The oldest of the 12 (Sep 27), so only Next shows at its foot.',
  panel('Report', `${pushHead('Reports')}
<article class="c-paper">
<h1 class="c-title">Weekly report</h1>
${byline('Sep 27')}
<div class="c-prose">
${proseFirst}
</div>
${nav(null, 'Oct 4')}
</article>`),
  island({ coachBadge: 1 }))

// C7: loading.
add('C7-reader-loading', 'Report – loading', 'Shipped skeletons (48 x 240, then 320) inside the paper so the surface does not pop in when the text lands.',
  panel('Report', `${pushHead('Coach')}
<div class="c-paper c-paper-skel" aria-hidden="true">
${skel('240px', '48px')}
${skel('100%', '320px')}
</div>`),
  island({ coachBadge: 1 }))

// C8: not found.
add('C8-not-found', 'Report – not found', 'Deleted or unknown id. EmptyState on a card; the back button is the way out.',
  panel('Report', `${pushHead('Coach')}
<div class="glass-card"><div class="empty"><p class="empty-title">Report not found</p><p class="empty-desc">It may have been removed.</p></div></div>`),
  island({ coachBadge: 1 }))

// C9: very long subject as the reader's h1.
add('C9-reader-long-subject', 'Report – very long subject', 'The 112-character subject as h1: wraps in full (no truncation on the page that names itself), hyphenates. Opening it marked it read, so the tab count clears.',
  panel('Report', `${pushHead('Reports')}
<article class="c-paper">
<h1 class="c-title">${R.long.subject}</h1>
${byline('yesterday')}
<div class="c-prose">
<p>You logged six of seven days and kept protein close to target on five of them. Weekends are where the calories drift.</p>
<h5>What went well</h5>
<ul class="c-list">
<li><strong>Logging.</strong> Six of seven days, most of them before bed.</li>
<li><strong>Breakfast.</strong> Still the anchor of your protein.</li>
</ul>
</div>
</article>`),
  island())

for (const s of screens) writeFileSync(join(OUT, `${s.id}.html`), s.html + '\n')
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(screens.map((s) => ({ id: s.id, title: s.title, file: `${s.id}.html`, w: 402, h: 874, note: s.note })), null, 2) + '\n')
console.log(`section C: ${screens.length} screens`)
