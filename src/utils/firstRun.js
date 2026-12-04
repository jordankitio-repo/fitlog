// First-run guidance: pure logic, no React, no Supabase.
//
// Every user-facing string of the feature lives in COPY, keyed exactly as
// docs/features/first-run-guidance/copy.md and pasted verbatim from it. JSX
// never carries a literal for this feature; it calls t(key, vars).
//
// The derivations return KEYS and vars, not text, so tests can assert both
// the chosen state and the rendered string.

export const COPY = {
  // Coach setup card
  'setup.title': 'Get set up',
  'setup.progress': '{done} of 3 done',
  'setup.hide': 'Hide',
  'setup.hide.aria': 'Hide setup steps',
  'setup.show': 'Show setup steps',
  'setup.list.aria': 'Setup steps',
  'status.done': 'Done',
  'status.open.sr': 'Not done',
  'step1.title': 'Add your photo',
  'step1.body': 'Clients see your name and photo when they join.',
  'step1.action': 'Add photo',
  'step2.title': 'Invite your first client',
  'step2.body.open': 'Enter their email. They get a link to join.',
  'step2.body.done': 'Invite sent.',
  'step2.action': 'Invite',
  'step3.title': 'See their first log',
  'step3.body.noInvite': 'When a client logs, their day shows here, graded against their targets.',
  'step3.body.invited': 'Waiting for {nameOrEmail} to join.',
  'step3.body.invitedMany': 'Waiting for {nameOrEmail} and {n} more to join.',
  'step3.body.joined': '{clientFirst} joined. Their first log will show here.',
  'step3.body.joined.fallback': 'Your client joined. Their first log will show here.',
  'step3.body.done': '{clientFirst} logged their first day. It’s in your list below.',
  'step3.body.done.fallback': 'Your first client logged. It’s in your list below.',
  // Invite confirmation
  'invite.next': 'They’ll get an email with a link. When they join, they appear in your client list.',
  'invite.next.emailFailed': 'Send {email} the link below. When they join, they appear in your client list.',
  // Client first meal
  'firstMeal.button': 'Log your first meal',
  'firstMeal.coachLine': '{coachFirst} sees what you log.',
  'firstMeal.coachLine.fallback': 'Your coach sees what you log.',
}

// Fill {name} placeholders. An unknown key throws in dev rather than painting
// the key on screen; a missing var is left visible so a test catches it.
export function t(key, vars = {}) {
  const s = COPY[key]
  if (s == null) throw new Error(`firstRun copy: unknown key "${key}"`)
  return s.replace(/\{(\w+)\}/g, (m, name) => (vars[name] != null ? String(vars[name]) : m))
}

// First token of a full name, or '' when there is none.
export function firstName(fullName) {
  return (fullName || '').trim().split(/\s+/)[0] || ''
}

const ts = (v) => (v ? new Date(v).getTime() : 0)

// Account state in, milestone states out. No storage, no flags: "all done" is
// derived, so the card stops rendering without anything being recorded.
export function deriveSetupSteps({ avatarUrl, pendingInvites = [], invitedCount = null, clients = [], clientStats = {} }) {
  const photoDone = Boolean(avatarUrl)
  // The extra terms cover the moment right after a send, before the head
  // count refetches, and a coach whose invites were all accepted.
  const inviteDone = (invitedCount ?? 0) > 0 || pendingInvites.length > 0 || clients.length > 0
  const logged = clients.filter(c => clientStats[c.client_id]?.daysSinceLog != null)
  const logDone = logged.length > 0

  let logStep
  if (logDone) {
    const earliest = logged.slice().sort((a, b) => ts(a.created_at) - ts(b.created_at))[0]
    const clientFirst = firstName(earliest.client?.full_name)
    logStep = clientFirst
      ? { bodyKey: 'step3.body.done', vars: { clientFirst } }
      : { bodyKey: 'step3.body.done.fallback', vars: {} }
  } else if (clients.length > 0) {
    const newest = clients.slice().sort((a, b) => ts(b.created_at) - ts(a.created_at))[0]
    const clientFirst = firstName(newest.client?.full_name)
    logStep = clientFirst
      ? { bodyKey: 'step3.body.joined', vars: { clientFirst } }
      : { bodyKey: 'step3.body.joined.fallback', vars: {} }
  } else if (pendingInvites.length > 0) {
    // Sorted expired-first upstream, so "newest" is by created_at, never [0].
    const newest = pendingInvites.slice().sort((a, b) => ts(b.created_at) - ts(a.created_at))[0]
    const nameOrEmail = (newest.client_name || '').trim() || newest.client_email
    logStep = pendingInvites.length > 1
      ? { bodyKey: 'step3.body.invitedMany', vars: { nameOrEmail, n: pendingInvites.length - 1 } }
      : { bodyKey: 'step3.body.invited', vars: { nameOrEmail } }
  } else {
    logStep = { bodyKey: 'step3.body.noInvite', vars: {} }
  }

  const steps = [
    { key: 'photo', done: photoDone, titleKey: 'step1.title', bodyKey: 'step1.body', vars: {} },
    { key: 'invite', done: inviteDone, titleKey: 'step2.title', bodyKey: inviteDone ? 'step2.body.done' : 'step2.body.open', vars: {} },
    { key: 'log', done: logDone, titleKey: 'step3.title', ...logStep },
  ]
  const doneCount = steps.filter(s => s.done).length
  return { steps, doneCount, primary: inviteDone ? null : 'invite', allDone: doneCount === steps.length }
}

// Hide, per browser. Storage that throws (private mode, blocked site data)
// reads as "not hidden" and a write hides for this visit only.
const hiddenKey = (uid) => `gardnr:setup-hidden:${uid}`
export function readSetupHidden(uid) {
  try { return localStorage.getItem(hiddenKey(uid)) === '1' } catch { return false }
}
export function writeSetupHidden(uid) {
  try { localStorage.setItem(hiddenKey(uid), '1') } catch { /* hides for this visit only */ }
}
// The way back (spec D15). React state stays the source of truth for the
// visit, so a throwing storage still un-hides until the next load (AC 22).
export function unhideSetup(uid) {
  try { localStorage.removeItem(hiddenKey(uid)) } catch { /* un-hides for this visit only */ }
}

// "Show setup steps" gate (ux.md §2b, AC 19). It includes the card's own
// render gate, so the control never shows at a moment when pressing it would
// render nothing (still loading, or the invite/count read failed: C9L, C17).
export function canShowSetupAgain({ loading, clientCount, hidden, invitesLoaded, invitedCount }) {
  return Boolean(hidden) && !loading && clientCount === 0 && Boolean(invitesLoaded) && invitedCount != null
}

// A client has logged when any of their own (non-imported) rows exists.
export function hasOwnLog(rows) {
  return (rows || []).some(r => r.import_id == null)
}

// null = not known yet (loading or the read failed): never show the action.
export function isFirstMeal({ everLogged }) {
  return everLogged === false
}
