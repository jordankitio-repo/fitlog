// Shared parts for section B: an exact COPY of tools/gen-a.mjs's parts (importing gen-a would rewrite section A).
// Re-copied in round 5 so B gets the same run classes, title-row state classes and composer.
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
export const meAvatar = '' // removed 2026-12-14: Profile is in the island
export const headUtils = (badge = 0) => `<div class="head-utils">${bell(badge)}${meAvatar}</div>`

export const chip = (label, { count = null, icon = 'right', cls = '' } = {}) => {
  const ic = icon === 'right' ? I.right(14) : icon === 'up' ? I.up(14) : icon === 'down' ? I.down(14) : ''
  const lead = icon === 'up' || icon === 'down'
  return `<a href="#" class="chip${cls ? ' ' + cls : ''}">${lead ? ic : ''}<span>${label}</span>${count !== null ? `<span class="chip-count tnum">${count}</span>` : ''}${lead ? '' : ic}</a>`
}
export const chipBtn = (label, opts = {}) => chip(label, opts).replace('<a href="#" class="chip', '<button type="button" class="chip').replace(/<\/a>$/, '</button>')

// State classes from data (arch F5): a-head-stack = any status but "Your coach"; a-head-long = the name wraps.
export const titleRow = ({ name = 'Jordan Reyes', initials = 'JR', status = 'Your coach', reports = 12, badge = 0, long = false } = {}) => `<header class="title-row${status === 'Your coach' ? '' : ' a-head-stack'}${long ? ' a-head-long' : ''}">
<span class="avatar avatar-44" aria-hidden="true">${initials}</span>
<h1 class="title-name">${name}</h1>
${headUtils(badge)}
<div class="title-sub${status === 'Your coach' ? '' : ' a-sub-stack'}">
<p class="status-line">${status}</p>
${reports > 0 ? chip('All reports', { count: reports }) : ''}
</div>
</header>`

export const day = (t) => `<p class="day">${t}</p>`
// Run classes from threadRows' joinsPrev / joinsNext (arch F5): j = '', 'prev', 'next' or 'both'.
const joinCls = (j) => (j === 'prev' || j === 'both' ? ' bubble-join-prev' : '') + (j === 'next' || j === 'both' ? ' bubble-join-next' : '')
export const coachMsg = (t, j = '') => `<div class="bubble${joinCls(j)}"><p class="bubble-body">${t}</p></div>`
export const mineMsg = (t, j = '') => `<div class="bubble bubble-mine${joinCls(j)}"><p class="bubble-body">${t}</p></div>`
export const receipt = (t) => `<p class="receipt">Read ${t}</p>`
export const reportCard = ({ subject, lead, unread = true }) => `<button type="button" class="rcard"><span class="rcard-body"><span class="rcard-head"><span class="rcard-kind">Weekly report</span>${unread ? '<span class="rcard-unread">Unread</span>' : ''}</span>${subject ? `<span class="rcard-title">${subject}</span>` : ''}${lead ? `<span class="rcard-lead">${lead}</span>` : ''}</span>${I.right(16)}</button>`
export const olderBtn = () => chipBtn('Show older messages', { icon: 'up', cls: 'chip-center' })

// sending: disabled + aria-busy + 14px ring spinner before the label, NO opacity (arch F4).
// cap: the field at its 140 cap, drawn as a box anchored to its end (a static textarea can't show its scrolled end).
export const composer = ({ draft = '', first = 'Jordan', tall = false, sending = false, cap = false } = {}) => `<div class="composer">
${cap ? `<div class="composer-field a-cap" role="textbox" aria-multiline="true" aria-label="Message your coach"><span>${draft}</span></div>` : `<textarea class="composer-field${tall ? ' is-3' : ''}" rows="1" aria-label="Message your coach" placeholder="Message ${first}…">${draft}</textarea>`}
<button type="button" class="send${sending ? ' a-send-loading' : ''}"${draft && !sending ? '' : ' disabled="disabled"'}${sending ? ' aria-busy="true"' : ''}>${sending ? '<span class="a-spinner" aria-hidden="true"></span>' : ''}Send</button>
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

