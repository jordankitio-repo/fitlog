import { describe, it, expect, afterEach, vi } from 'vitest'
import { COPY, t, firstName, deriveSetupSteps, readSetupHidden, writeSetupHidden, unhideSetup, canShowSetupAgain, hasOwnLog, isFirstMeal } from './firstRun'

const client = (id, full_name, created_at) => ({ client_id: id, created_at, client: { full_name } })
const invite = (client_email, created_at, extra = {}) => ({ client_email, client_name: null, created_at, ...extra })
const step = (d, key) => d.steps.find(s => s.key === key)
const body = (s) => t(s.bodyKey, s.vars)

describe('deriveSetupSteps', () => {
  it('nothing done: invite is the primary, row 3 says no invite yet (AC 1, 5, 6; C1)', () => {
    const d = deriveSetupSteps({ avatarUrl: null, pendingInvites: [], invitedCount: 0, clients: [], clientStats: {} })
    expect(d.steps.map(s => s.key)).toEqual(['photo', 'invite', 'log'])
    expect(d.steps.every(s => !s.done)).toBe(true)
    expect(d.doneCount).toBe(0)
    expect(d.primary).toBe('invite')
    expect(d.allDone).toBe(false)
    expect(step(d, 'invite').bodyKey).toBe('step2.body.open')
    expect(step(d, 'log').bodyKey).toBe('step3.body.noInvite')
    expect(t('setup.progress', { done: d.doneCount })).toBe('0 of 3 done')
  })

  it('photo done exactly when avatar_url is set (AC 2; C2)', () => {
    const d = deriveSetupSteps({ avatarUrl: 'u/1.jpg', invitedCount: 0 })
    expect(step(d, 'photo').done).toBe(true)
    expect(step(d, 'invite').done).toBe(false)
    expect(d.doneCount).toBe(1)
    expect(d.primary).toBe('invite')
    expect(deriveSetupSteps({ avatarUrl: '' }).steps[0].done).toBe(false)
  })

  it('one pending invite names the invitee, else the email (C3)', () => {
    const named = deriveSetupSteps({ pendingInvites: [invite('ava@x.com', '2026-12-01', { client_name: 'Ava Stone' })], invitedCount: 1 })
    expect(step(named, 'invite').done).toBe(true)
    expect(step(named, 'invite').bodyKey).toBe('step2.body.done')
    expect(named.primary).toBe(null)
    expect(body(step(named, 'log'))).toBe('Waiting for Ava Stone to join.')
    const unnamed = deriveSetupSteps({ pendingInvites: [invite('ava@x.com', '2026-12-01')], invitedCount: 1 })
    expect(body(step(unnamed, 'log'))).toBe('Waiting for ava@x.com to join.')
  })

  it('many pending: newest by created_at, not the first (expired-first) row (C4)', () => {
    const pendingInvites = [
      invite('old-expired@x.com', '2026-11-01'),
      invite('newest@x.com', '2026-12-02'),
      invite('mid@x.com', '2026-11-20'),
    ]
    const d = deriveSetupSteps({ pendingInvites, invitedCount: 3 })
    const s = step(d, 'log')
    expect(s.bodyKey).toBe('step3.body.invitedMany')
    expect(s.vars).toEqual({ nameOrEmail: 'newest@x.com', n: 2 })
    expect(body(s)).toBe('Waiting for newest@x.com and 2 more to join.')
  })

  it('invited before, nothing pending, no clients: invite done, row 3 no invite (AC 4; C13)', () => {
    const d = deriveSetupSteps({ invitedCount: 2 })
    expect(step(d, 'invite').done).toBe(true)
    expect(step(d, 'log').bodyKey).toBe('step3.body.noInvite')
    expect(d.primary).toBe(null)
  })

  it('a pending invite counts even before the head count lands (post-send moment)', () => {
    expect(step(deriveSetupSteps({ pendingInvites: [invite('a@x.com', '2026-12-01')], invitedCount: null }), 'invite').done).toBe(true)
    expect(step(deriveSetupSteps({ pendingInvites: [invite('a@x.com', '2026-12-01')], invitedCount: 0 }), 'invite').done).toBe(true)
  })

  it('client joined, not logged: names the newest client; fallback without a name (AC 5; C6)', () => {
    const clients = [client('a', 'Ava Stone', '2026-11-01'), client('b', '  Ben  Ortiz ', '2026-12-01')]
    const d = deriveSetupSteps({ clients, clientStats: { a: { daysSinceLog: null } }, invitedCount: 0 })
    expect(step(d, 'invite').done).toBe(true)
    expect(step(d, 'log').done).toBe(false)
    expect(body(step(d, 'log'))).toBe('Ben joined. Their first log will show here.')
    const noName = deriveSetupSteps({ clients: [client('c', '', '2026-12-01')] })
    expect(step(noName, 'log').bodyKey).toBe('step3.body.joined.fallback')
    expect(body(step(noName, 'log'))).toBe('Your client joined. Their first log will show here.')
  })

  it('one client logged, photo missing: log done with that client, card stays (C7)', () => {
    const clients = [client('a', 'Ava Stone', '2026-11-01'), client('b', 'Ben Ortiz', '2026-10-01'), client('c', 'Cy Lee', '2026-12-01')]
    const d = deriveSetupSteps({ avatarUrl: null, clients, clientStats: { a: { daysSinceLog: 0 }, c: { daysSinceLog: 3 } } })
    expect(step(d, 'log').done).toBe(true)
    expect(body(step(d, 'log'))).toBe('Ava logged their first day. It’s in your list below.')
    expect(d.doneCount).toBe(2)
    expect(d.allDone).toBe(false)
    expect(d.primary).toBe(null)
    const noName = deriveSetupSteps({ clients: [client('a', null, '2026-11-01')], clientStats: { a: { daysSinceLog: 1 } } })
    expect(body(step(noName, 'log'))).toBe('Your first client logged. It’s in your list below.')
  })

  it('missing stats entry counts as not logged', () => {
    const d = deriveSetupSteps({ clients: [client('a', 'Ava', '2026-11-01')], clientStats: {} })
    expect(step(d, 'log').done).toBe(false)
  })

  it('all three done: allDone, nothing else needed (AC 7; C8)', () => {
    const d = deriveSetupSteps({ avatarUrl: 'x', clients: [client('a', 'Ava', '2026-11-01')], clientStats: { a: { daysSinceLog: 0 } } })
    expect(d.allDone).toBe(true)
    expect(d.doneCount).toBe(3)
  })
})

describe('setup hidden flag', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  it('round-trips per user', () => {
    const store = {}
    vi.stubGlobal('localStorage', { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } })
    expect(readSetupHidden('u1')).toBe(false)
    writeSetupHidden('u1')
    expect(readSetupHidden('u1')).toBe(true)
    expect(readSetupHidden('u2')).toBe(false)
    expect(store['gardnr:setup-hidden:u1']).toBe('1')
  })

  it('storage throwing reads false and writes without throwing (AC 8; C12)', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } })
    expect(readSetupHidden('u1')).toBe(false)
    expect(() => writeSetupHidden('u1')).not.toThrow()
  })

  it('unhideSetup clears only that user, and hiding again works (AC 20; C15, C15R, C15H)', () => {
    const store = {}
    vi.stubGlobal('localStorage', {
      getItem: k => store[k] ?? null,
      setItem: (k, v) => { store[k] = v },
      removeItem: k => { delete store[k] },
    })
    writeSetupHidden('u1')
    writeSetupHidden('u2')
    unhideSetup('u1')
    expect(store['gardnr:setup-hidden:u1']).toBeUndefined()
    expect(readSetupHidden('u1')).toBe(false) // a reload reads "not hidden"
    expect(readSetupHidden('u2')).toBe(true)
    writeSetupHidden('u1')
    expect(readSetupHidden('u1')).toBe(true)
    expect(() => unhideSetup('nobody')).not.toThrow()
  })

  it('storage throwing: hide then un-hide never throws or logs (AC 22; C16)', () => {
    const boom = () => { throw new Error('denied') }
    vi.stubGlobal('localStorage', { getItem: boom, setItem: boom, removeItem: boom })
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => writeSetupHidden('u1')).not.toThrow()
    expect(() => unhideSetup('u1')).not.toThrow()
    expect(readSetupHidden('u1')).toBe(false)
    expect(err).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    err.mockRestore()
    warn.mockRestore()
  })

  it('unhideSetup survives localStorage being absent', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(() => unhideSetup('u1')).not.toThrow()
  })
})

describe('canShowSetupAgain (AC 19; ux.md §2b gate)', () => {
  const ready = { loading: false, clientCount: 0, hidden: true, invitesLoaded: true, invitedCount: 0 }

  it('shows when hidden, zero clients, and the card could render (C9, C10)', () => {
    expect(canShowSetupAgain(ready)).toBe(true)
    expect(canShowSetupAgain({ ...ready, invitedCount: 3 })).toBe(true)
  })

  it('never while the card is showing', () => {
    expect(canShowSetupAgain({ ...ready, hidden: false })).toBe(false)
  })

  it('never while loading or before the invite reads land (C9L)', () => {
    expect(canShowSetupAgain({ ...ready, loading: true })).toBe(false)
    expect(canShowSetupAgain({ ...ready, invitesLoaded: false })).toBe(false)
    expect(canShowSetupAgain({ ...ready, invitedCount: null })).toBe(false)
  })

  it('never when the invite/count read failed (C17)', () => {
    expect(canShowSetupAgain({ ...ready, invitesLoaded: true, invitedCount: null })).toBe(false)
  })

  it('never with one or more clients, hidden or not (C11)', () => {
    expect(canShowSetupAgain({ ...ready, clientCount: 1 })).toBe(false)
    expect(canShowSetupAgain({ ...ready, clientCount: 4, hidden: false })).toBe(false)
  })

  it('the copy key is the one in copy.md', () => {
    expect(t('setup.show')).toBe('Show setup steps')
    expect(t('setup.show').length).toBeLessThanOrEqual(20)
  })
})

describe('first meal', () => {
  it('isFirstMeal is true only when everLogged is known false (AC 14)', () => {
    expect(isFirstMeal({ everLogged: null })).toBe(false)
    expect(isFirstMeal({ everLogged: undefined })).toBe(false)
    expect(isFirstMeal({ everLogged: false })).toBe(true)
    expect(isFirstMeal({ everLogged: true })).toBe(false)
  })

  it('hasOwnLog ignores imported rows (AC 12)', () => {
    expect(hasOwnLog([])).toBe(false)
    expect(hasOwnLog(null)).toBe(false)
    expect(hasOwnLog([{ import_id: 'i1' }, { import_id: 'i2' }])).toBe(false)
    expect(hasOwnLog([{ import_id: 'i1' }, { import_id: null }])).toBe(true)
    expect(hasOwnLog([{}])).toBe(true)
  })

  it('firstName takes the first token', () => {
    expect(firstName('  Maya  Lopez ')).toBe('Maya')
    expect(firstName('')).toBe('')
    expect(firstName(null)).toBe('')
  })
})

describe('copy', () => {
  const vars = { done: 1, nameOrEmail: 'Ava', n: 2, clientFirst: 'Ava', email: 'ava@x.com', coachFirst: 'Maya' }

  it('every key renders with no placeholder left unfilled', () => {
    for (const key of Object.keys(COPY)) {
      const s = t(key, vars)
      expect(s, key).not.toMatch(/\{\w+\}/)
      expect(s, key).not.toMatch(/—/)
    }
  })

  it('renders the copy.md strings verbatim', () => {
    expect(t('invite.next')).toBe('They’ll get an email with a link. When they join, they appear in your client list.')
    expect(t('invite.next.emailFailed', { email: 'ava@x.com' })).toBe('Send ava@x.com the link below. When they join, they appear in your client list.')
    expect(t('firstMeal.coachLine', { coachFirst: 'Maya' })).toBe('Maya sees what you log.')
    expect(t('firstMeal.coachLine.fallback')).toBe('Your coach sees what you log.')
  })

  it('unknown key throws', () => {
    expect(() => t('nope')).toThrow()
  })
})
