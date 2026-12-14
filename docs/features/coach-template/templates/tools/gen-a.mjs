// Generates kit/snippets.html and screens/A/*.html + manifest from the shared
// parts below. The output files are the deliverables; this is only how they
// were typed. Run: node tools/gen-a.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// ---- icons (src/components/ui/Icon.jsx paths; bell = NotificationCenter; tabs = NavBar) ----
const svg = (size, sw, inner) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`
export const I = {
  right: (s = 14) => svg(s, 1.75, '<polyline points="9 18 15 12 9 6" />'),
  left: (s = 14, sw = 1.75) => svg(s, sw, '<polyline points="15 18 9 12 15 6" />'),
  up: (s = 14) => svg(s, 1.75, '<polyline points="18 15 12 9 6 15" />'),
  down: (s = 14) => svg(s, 1.75, '<polyline points="6 9 12 15 18 9" />'),
  x: (s = 18) => svg(s, 1.75, '<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />'),
  bell: () => svg(20, 2, '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />'),
  progress: () => svg(22, 2, '<path d="M3 3v18h18" /><polyline points="7 14 11 10 14 13 20 7" />'),
  today: () => svg(22, 2, '<path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />'),
  coach: () => svg(22, 2, '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />'),
  profile: () => svg(22, 2, '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />'),
}

// ---- shared parts ----------------------------------------------------------
export const shellOpen = '<div class="screen">\n<div class="ambient" aria-hidden="true"></div>'
export const shellClose = '</div>'

export const bell = (badge = 0) => `<span style="position: relative; display: inline-flex"><button type="button" class="bell" aria-label="${badge ? `Notifications, ${badge} unread` : 'Notifications'}">${I.bell()}</button>${badge ? `<span class="count-badge" aria-hidden="true">${badge}</span>` : ''}</span>`
export const meAvatar = '<a href="#" class="me-avatar" aria-label="Your profile">AL</a>'
export const headUtils = (badge = 0) => `<div class="head-utils">${bell(badge)}${meAvatar}</div>`

export const chip = (label, { count = null, icon = 'right', cls = '' } = {}) => {
  const ic = icon === 'right' ? I.right(14) : icon === 'up' ? I.up(14) : icon === 'down' ? I.down(14) : ''
  const lead = icon === 'up' || icon === 'down'
  return `<a href="#" class="chip${cls ? ' ' + cls : ''}">${lead ? ic : ''}<span>${label}</span>${count !== null ? `<span class="chip-count tnum">${count}</span>` : ''}${lead ? '' : ic}</a>`
}
export const chipBtn = (label, opts = {}) => chip(label, opts).replace('<a href="#" class="chip', '<button type="button" class="chip').replace(/<\/a>$/, '</button>')

export const titleRow = ({ name = 'Jordan Reyes', initials = 'JR', status = 'Your coach', reports = 12, badge = 0 } = {}) => `<header class="title-row">
<span class="avatar avatar-44" aria-hidden="true">${initials}</span>
<h1 class="title-name">${name}</h1>
${headUtils(badge)}
<div class="title-sub${status === 'Your coach' ? '' : ' a-sub-stack'}">
<p class="status-line">${status}</p>
${reports > 0 ? chip('All reports', { count: reports }) : ''}
</div>
</header>`

export const day = (t) => `<p class="day">${t}</p>`
export const coachMsg = (t, cont = false) => `<div class="bubble${cont ? ' bubble-cont' : ''}"><p class="bubble-body">${t}</p></div>`
export const mineMsg = (t, cont = false) => `<div class="bubble bubble-mine${cont ? ' bubble-cont' : ''}"><p class="bubble-body">${t}</p></div>`
export const receipt = (t) => `<p class="receipt">Read ${t}</p>`
export const reportCard = ({ subject, lead, unread = true }) => `<button type="button" class="rcard"><span class="rcard-body"><span class="rcard-head"><span class="rcard-kind">Weekly report</span>${unread ? '<span class="rcard-unread">Unread</span>' : ''}</span>${subject ? `<span class="rcard-title">${subject}</span>` : ''}${lead ? `<span class="rcard-lead">${lead}</span>` : ''}</span>${I.right(16)}</button>`
export const olderBtn = () => chipBtn('Show older messages', { icon: 'up', cls: 'chip-center' })

// sending: Button loading as shipped (disabled + 0.6 opacity + 14px ring spinner before the label).
export const composer = ({ draft = '', first = 'Jordan', tall = false, sending = false } = {}) => `<div class="composer">
<textarea class="composer-field${tall ? ' is-2' : ''}" rows="1" aria-label="Message your coach" placeholder="Message ${first}…">${draft}</textarea>
<button type="button" class="send${sending ? ' a-send-loading' : ''}"${draft && !sending ? '' : ' disabled="disabled"'}>${sending ? '<span class="a-spinner" aria-hidden="true"></span>' : ''}Send</button>
</div>`

const tab = (label, icon, active, badge = 0) => `<a href="#" class="gnav-tab${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}${badge ? ` aria-label="${label}, ${badge} unread"` : ''}><span class="gnav-tab-pill">${icon}${badge ? `<span class="count-badge" aria-hidden="true">${badge}</span>` : ''}</span><span class="gnav-tab-label">${label}</span></a>`
// Island with Coach active: 4 tabs of 94 in a 376 inner bar; lens = tab inset 3.
export const island = ({ active = 'Coach', coachBadge = 0 } = {}) => {
  const idx = ['Progress', 'Today', 'Coach', 'Profile'].indexOf(active)
  return `<nav class="gnav-bottom" aria-label="Primary">
<span class="gnav-selector" aria-hidden="true" style="left: ${idx * 94 + 3}px"><span class="gnav-selector-fill"></span></span>
${tab('Progress', I.progress(), active === 'Progress')}
${tab('Today', I.today(), active === 'Today')}
${tab('Coach', I.coach(), active === 'Coach', coachBadge)}
${tab('Profile', I.profile(), active === 'Profile')}
</nav>`
}

export const pushHead = (back, title) => `<div class="push-head">
<button type="button" class="push-back">${I.left(20, 2.25)}<span>${back}</span></button>
${title ? `<h1 class="push-title">${title}</h1>` : ''}
</div>`

export const sheet = (title, body, { tall = false } = {}) => `<div class="scrim" aria-hidden="true"></div>
<div class="sheet${tall ? ' is-tall' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
<div class="sheet-head"><h3 class="sheet-title">${title}</h3><button type="button" class="sheet-close" aria-label="Close">${I.x(18)}</button></div>
<div class="sheet-body">
${body}
</div>
</div>`

export const skel = (w, h, extra = '') => `<span class="skel${extra ? ' ' + extra : ''}" style="width: ${w}; height: ${h}"></span>`

// ---- demo thread content ---------------------------------------------------
const T = {
  c1: 'Great week on protein. Keep that Tuesday breakfast.',
  m1: 'Thanks, will do!',
  c2: 'Morning! Your report is up.',
  c3: 'And a photo of Saturday dinner.',
  m2: 'Will do. Reading it now.',
}
const rep = { subject: 'Week 6: steady and on track', lead: 'You logged six of seven days and kept protein close to target on five of them. Weekends are where the calories drift.' }

const page = (inner) => `<div class="page">\n${inner}\n</div>`
const screen = (...parts) => [shellOpen, ...parts, shellClose].join('\n')

const typicalThread = ({ tall = false, older = true } = {}) => `<div class="thread">
${older ? olderBtn() : ''}
${day('Friday')}
${coachMsg(T.c1)}
${mineMsg(T.m1)}
${day('Yesterday')}
${reportCard(rep)}
${day('Today')}
${coachMsg(T.c2)}
${coachMsg(T.c3, true)}
${mineMsg(T.m2)}
${receipt('2 hours ago')}
<span class="thread-end${tall ? ' is-tall' : ''}" aria-hidden="true"></span>
</div>`

const screens = []
const add = (id, title, note, html) => screens.push({ id, title, note, html })

// A1 loading: shipped skeleton (44 circle + 160x22, four 56 bubbles 70/55/80/45 alternating, 44 composer).
add('A1-loading', 'Loading', 'Skeleton shapes match the shipped loading block; bell and avatar are chrome and render at once.', screen(page(`<header class="title-row">
${skel('44px', '44px', 'skel-circle')}
<span style="grid-column: 2; grid-row: 1; display: flex; flex-direction: column; gap: 8px">${skel('160px', '22px')}${skel('96px', '13px')}</span>
${headUtils(0)}
</header>
<div class="thread" style="gap: 16px">
${['70%', '55%', '80%', '45%'].map((w, i) => skel(w, '56px').replace('style="', `style="align-self: ${i % 2 ? 'flex-end' : 'flex-start'}; `)).join('\n')}
<span class="thread-end" aria-hidden="true"></span>
</div>`), `<div class="composer">${skel('100%', '44px', 'skel-pill')}</div>`, island()))

// A2 no coach.
add('A2-no-coach', 'No coach connected', 'Plain "Coach" title; the empty state sits on a glass card (muted text never on the ambient layer).', screen(page(`<header class="page-title-row">
<h1 class="page-title">Coach</h1>
${headUtils(0)}
</header>
<div class="a-nocoach">
<div class="glass-card"><div class="empty"><p class="empty-title">No coach connected</p><p class="empty-desc">Messages and reports from your coach will appear here.</p></div></div>
</div>`), island()))

// A3 empty thread.
add('A3-empty', 'Empty thread', 'No reports yet, so no "All reports" chip. Composer is the call to act.', screen(page(`${titleRow({ reports: 0 })}
<div class="thread">
<p class="thread-empty" style="align-self: center">No messages yet. Say hello.</p>
<span class="thread-end" aria-hidden="true"></span>
</div>`), composer(), island()))

// A4 typical.
add('A4-thread', 'Thread – typical', 'Reference state: older-messages control, day separators, continuation, unread report card, read receipt on the last own message only.', screen(page(`${titleRow({ badge: 2 })}
${typicalThread()}`), composer(), island()))

// A5 draft.
add('A5-draft', 'Composer with a draft', 'Two-line draft grows the field upward to 66; Send enabled.', screen(page(`${titleRow({})}
${typicalThread({ tall: true })}`), composer({ draft: 'Saturday was a birthday dinner, so I went over. Back on plan today.', tall: true }), island()))

// A9 sending (listed right after A5).
add('A9-sending', 'Sending', 'Send tapped on the A5 draft: Send shows the shipped Button loading state (spinner, dimmed, disabled); the field keeps the text until the message saves.', screen(page(`${titleRow({})}
${typicalThread({ tall: true })}`), composer({ draft: 'Saturday was a birthday dinner, so I went over. Back on plan today.', tall: true, sending: true }), island()))

// A6 paused.
add('A6-paused', 'Coaching paused', 'Status line swaps to the pause date. Same plain text, no badge or colour. Any status other than "Your coach" takes the full width and the chip moves to its own line, so the date never wraps.', screen(page(`${titleRow({ status: 'Coaching paused until Dec 21' })}
<div class="thread">
${day('Dec 4')}
${coachMsg('Enjoy the trip. I will pause check-ins until you are back, and your logging carries on as usual.')}
${mineMsg('Thank you! See you on the 21st.')}
${receipt('Dec 4')}
<span class="thread-end" aria-hidden="true"></span>
</div>`), composer(), island()))

// A7 coach away.
add('A7-coach-away', 'Coach account paused', "The longest status line: wraps under the name at full width; the chip sits on its own line under it (any status other than 'Your coach').", screen(page(`${titleRow({ status: "Your coach's Gardnr account is paused. Messages will wait for them, and your logging carries on as normal." })}
<div class="thread">
${day('Yesterday')}
${reportCard({ ...rep, unread: false })}
${day('Today')}
${mineMsg('Quick one: is it fine to swap rice for potatoes at dinner?')}
<span class="thread-end" aria-hidden="true"></span>
</div>`), composer(), island()))

// A8 long.
const longMsg = 'Big week, so a longer note than usual.\n\nFirst, the wins: six days logged, protein within ten grams of target on five of them, and you hit your step goal every weekday. That consistency is exactly what moves the trend line.\n\nSecond, weekends. Saturday and Sunday averaged about 600 kcal over. Not a problem in itself, but it is the same pattern three weeks running. Let us plan Saturday dinner ahead: pick it on Friday and log it in advance.\n\nLast thing: drink a glass of water before each meal this week and tell me on Sunday how it went.'
add('A8-long', 'Long name and long message', 'Max-data stress case: three-line hyphenated name, multi-paragraph coach message. The thread overflows upward, so its top edge fades out over 48px (the same mask, deeper) instead of cutting flat.', screen(page(`${titleRow({ name: 'Maximilian Featherstone&#173;haugh-Okonkwo', initials: 'MF', reports: 128 })}
<div class="thread a-thread-overflow">
${olderBtn()}
${day('Today')}
${coachMsg(longMsg).replace('class="bubble"', 'class="bubble a-bubble-cut"')}
${mineMsg('Got it, planning Saturday on Friday from now on.')}
${receipt('just now')}
<span class="thread-end" aria-hidden="true"></span>
</div>`), composer({ first: 'Maximilian' }), island()))

mkdirSync(join(ROOT, 'screens', 'A'), { recursive: true })
for (const s of screens) writeFileSync(join(ROOT, 'screens', 'A', `${s.id}.html`), s.html + '\n')
writeFileSync(join(ROOT, 'screens', 'A', 'manifest.json'), JSON.stringify(screens.map((s) => ({ id: s.id, title: s.title, file: `${s.id}.html`, w: 402, h: 874, note: s.note })), null, 2) + '\n')

// ---- snippets.html: copy-paste reference -----------------------------------
const snip = (name, html) => `<!-- ===== ${name} ===== -->\n${html}\n`
writeFileSync(join(ROOT, 'kit', 'snippets.html'), [
  '<!-- Coach tab kit: copy-paste parts. Each block is valid XHTML-style markup for a fragment. -->',
  '<!-- Screen root: everything goes inside. The ambient layer is ALWAYS the first child. -->',
  snip('screen shell + ambient', `${shellOpen}\n<div class="page">\n<!-- title row, thread ... -->\n</div>\n<!-- composer, island, overlays go here (absolute) -->\n${shellClose}`),
  snip('title row (coach page): coach avatar + name, bell + own avatar, status + All reports chip', titleRow({ badge: 2 })),
  snip('plain page title row (no coach / other pages)', `<header class="page-title-row">\n<h1 class="page-title">Coach</h1>\n${headUtils(0)}\n</header>`),
  snip('glass card', '<div class="glass-card">…</div>'),
  snip('thread wrapper (newest at the bottom; end spacer clears composer + island)', '<div class="thread">\n<!-- rows -->\n<span class="thread-end" aria-hidden="true"></span>\n</div>'),
  snip('day separator', day('Today')),
  snip('coach message', coachMsg(T.c2)),
  snip('coach continuation (same sender, same day)', coachMsg(T.c3, true)),
  snip('my message', mineMsg(T.m2)),
  snip('my continuation', mineMsg('One more thing.', true)),
  snip('receipt (last own read message only)', receipt('2 hours ago')),
  snip('report card in thread (unread)', reportCard(rep)),
  snip('report card in thread (read)', reportCard({ ...rep, unread: false })),
  snip('disclosure chip: All reports', chip('All reports', { count: 12 })),
  snip('disclosure chip: Show older messages', olderBtn()),
  snip('disclosure chip: Show older reports (archive foot)', chipBtn('Show older reports', { count: '20 of 31', icon: 'down' })),
  snip('buttons', '<button type="button" class="btn btn-primary">Send</button>\n<button type="button" class="btn btn-muted">Cancel</button>\n<button type="button" class="btn btn-primary btn-sm">Allow</button>\n<button type="button" class="btn btn-muted btn-sm">Don&apos;t allow</button>\n<button type="button" class="btn btn-primary btn-sm" disabled="disabled">Allow</button>'),
  snip('skeletons', `${skel('160px', '22px')}\n${skel('44px', '44px', 'skel-circle')}\n${skel('100%', '44px', 'skel-pill')}`),
  snip('empty state', '<div class="empty"><p class="empty-title">No reports yet</p><p class="empty-desc">When your coach sends a weekly report, it will appear here.</p></div>'),
  snip('composer (empty: Send disabled)', composer()),
  snip('composer (two-line draft; add is-tall to .thread-end)', composer({ draft: 'Saturday was a birthday dinner, so I went over. Back on plan today.', tall: true })),
  snip('island, Coach active', island()),
  snip('island, Coach active with unread count', island({ coachBadge: 3 })),
  snip('pushed panel header (inside .page)', pushHead('Coach', 'Reports')),
  snip('bottom sheet (floating half sheet)', sheet('Notifications', '<p>…</p>')),
  snip('bottom sheet (tall: the report)', sheet('Report', '<p>…</p>', { tall: true })),
  snip('icons', [I.right(), I.left(), I.up(), I.down(), I.x(), I.bell()].join('\n')),
].join('\n'))
console.log(`wrote ${screens.length} A screens + snippets`)
