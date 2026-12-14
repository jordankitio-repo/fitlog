// @vitest-environment jsdom
//
// Coach redesign D1, D2, D7 (founder round 5: on every page with the bell).
// Look only: the same rows, actions and severity colours, now from classes
// so the spacing lives in notifications.css. Pins the parts a restyle could
// quietly drop: severity as the sub-line's colour class (never a dot),
// sentence-case group labels, Clear all only past one notice, Done only on a
// phone, and the empty line.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = { notifs: [], phone: true, alerts: {} }
function query(table) {
  const q = new Proxy({}, {
    get(_, prop) {
      if (prop === 'then') {
        const data = table === 'notifications' ? state.notifs : []
        return (ok) => Promise.resolve({ data, error: null }).then(ok)
      }
      if (prop === 'maybeSingle') return () => Promise.resolve({ data: null, error: null })
      return () => q
    },
  })
  return q
}
vi.mock('../supabase', () => ({
  supabase: {
    from: (t) => query(t),
    auth: { getSession: () => Promise.resolve({ data: { session: { user: { id: 'client-1' } } } }) },
  },
}))
vi.mock('../utils/clientStats', () => ({
  computeClientStats: async () => ({}),
  computeClientAlerts: async () => state.alerts,
}))
vi.mock('../hooks/useMediaQuery', () => ({ useMediaQuery: () => state.phone }))

const { default: NotificationCenter } = await import('./NotificationCenter')

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  state.notifs = []
  state.phone = true
  state.alerts = {}
  localStorage.clear()
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const flush = () => act(async () => { for (let i = 0; i < 12; i++) await Promise.resolve() })
async function openBell() {
  act(() => root.render(<MemoryRouter><NotificationCenter profile={{ role: 'client' }} /></MemoryRouter>))
  await flush()
  act(() => host.querySelector('button.notif-bell').click())
  await flush()
  return state.phone ? document.querySelector('.notif-sheet') : host.querySelector('.notif-panel')
}
const notice = (id, title) => ({ id, title, body: null, href: '/', created_at: new Date().toISOString() })

describe('NotificationCenter list (D1, D2, D7)', () => {
  it('phone sheet: header with Clear all and Done, both groups in sentence case, severity as text colour', async () => {
    state.alerts = { lock: { locked: true, days: 3 }, checkInDue: true, checkinIntervalWeeks: 1 }
    state.notifs = [notice('a', 'Jordan reviewed your check-in'), notice('b', 'Jordan updated your targets')]
    const sheet = await openBell()
    expect(sheet.querySelector('.notif-head .notif-title').textContent).toBe('Notifications')
    const acts = [...sheet.querySelectorAll('.notif-head .notif-clear')].map(b => b.textContent.trim())
    expect(acts).toEqual(['Clear all', 'Done'])
    expect(sheet.querySelector('.notif-done').textContent.trim()).toBe('Done')
    const groups = [...sheet.querySelectorAll('.notif-group')]
    expect(groups.map(g => g.textContent)).toEqual(['Needs attention', 'Recent'])
    for (const g of groups) expect(g.getAttribute('style')).toBeNull()
    const red = sheet.querySelector('.notif-row-sub.is-red')
    expect(red.textContent).toBe('No nutrition logged for 3 days')
    expect(sheet.querySelector('.notif-row-sub.is-yellow').textContent).toBe('Tell your coach how it went')
    // As shipped, opening the bell acknowledges the alert ping, so no row is
    // still on the "new" tint once the list is showing.
    expect(sheet.querySelectorAll('.notif-row.is-new')).toHaveLength(0)
  })

  it('empty: no labels, no Clear all, Done stays, the shipped line', async () => {
    const sheet = await openBell()
    expect(sheet.querySelector('.notif-empty').textContent).toBe("You're all caught up.")
    expect(sheet.querySelectorAll('.notif-group')).toHaveLength(0)
    expect([...sheet.querySelectorAll('.notif-clear')].map(b => b.textContent.trim())).toEqual(['Done'])
  })

  it('one notice: no Clear all (it takes more than one)', async () => {
    state.notifs = [notice('a', 'Jordan updated your targets')]
    const sheet = await openBell()
    expect([...sheet.querySelectorAll('.notif-clear')].map(b => b.textContent.trim())).toEqual(['Done'])
  })

  it('desktop dropdown: header + a scrolling body, Clear all only (Done is phone-only)', async () => {
    state.phone = false
    state.notifs = [notice('a', 'One'), notice('b', 'Two')]
    const panel = await openBell()
    expect(panel.querySelector(':scope > .notif-head')).not.toBeNull()
    expect(panel.querySelectorAll(':scope > .notif-panel-body .notif-row')).toHaveLength(2)
    expect([...panel.querySelectorAll('.notif-clear')].map(b => b.textContent.trim())).toEqual(['Clear all'])
    // Placement and material are the stylesheet's now, not inline.
    expect(panel.getAttribute('style')).toBeNull()
  })

  it('the bell keeps its unread label', async () => {
    state.notifs = [notice('a', 'One'), notice('b', 'Two')]
    act(() => root.render(<MemoryRouter><NotificationCenter profile={{ role: 'client' }} /></MemoryRouter>))
    await flush()
    expect(host.querySelector('button.notif-bell').getAttribute('aria-label')).toBe('Notifications, 2 unread')
  })
})
