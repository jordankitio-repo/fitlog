// @vitest-environment jsdom
//
// Coach redesign C1-C9 and D3/D5 (look only): the reports list draws one card
// per month with sentence-case labels; the reader sits on the paper on a
// pushed page and in the desktop pane, and on the sheet itself in the dialog;
// the pane's way back is a plain "Back to conversation" link; Previous / Next
// sit at the foot of the paper. Every shipped string and behaviour is kept.
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// A chainable stand-in for the Supabase client. Every query records its table
// and the calls made on it; `db.answer(table, calls)` decides the result.
const db = { answer: () => ({ data: null, error: null }) }
function query(table) {
  const calls = []
  const q = new Proxy({}, {
    get(_, prop) {
      if (prop === 'then') {
        const res = db.answer(table, calls)
        return (ok, ko) => Promise.resolve(res).then(ok, ko)
      }
      if (prop === 'maybeSingle') return () => Promise.resolve(db.answer(table, [...calls, ['maybeSingle']]))
      return (...args) => { calls.push([prop, ...args]); return q }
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
vi.mock('../utils/notifyRefresh', () => ({ refreshNotifications: vi.fn() }))

const { default: ReportReader, ReportArchive } = await import('./Reports')

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  db.answer = () => ({ data: null, error: null })
})

const flush = () => act(async () => { for (let i = 0; i < 8; i++) await Promise.resolve() })
const render = async (el) => { act(() => root.render(<MemoryRouter>{el}</MemoryRouter>)); await flush() }
const at = (local) => new Date(local).toISOString()

describe('ReportArchive (C1-C3)', () => {
  const reports = [
    { id: 'w6', subject: 'Week 6: steady and on track', created_at: at('2026-12-13T10:00:00'), read_at: null, content: 'You logged six of seven days.' },
    { id: 'w5', subject: 'Week 5: protein is landing', created_at: at('2026-12-06T10:00:00'), read_at: at('2026-12-07T10:00:00'), content: 'Protein hit target on five days.' },
    { id: 'n1', subject: null, created_at: at('2026-11-01T10:00:00'), read_at: at('2026-11-02T10:00:00'), content: 'Welcome aboard.' },
  ]

  it('puts one card per month under a sentence-case label, rows inside', async () => {
    db.answer = () => ({ data: reports, error: null, count: 3 })
    await render(<ReportArchive profile={{ role: 'client' }} onOpen={() => {}} />)
    const months = [...host.querySelectorAll('.rpt-month')].map(m => m.textContent)
    expect(months).toEqual(['December', 'November'])
    const groups = host.querySelectorAll('.rpt-group')
    expect(groups).toHaveLength(2)
    expect(groups[0].querySelectorAll('.rpt-row')).toHaveLength(2)
    expect(groups[1].querySelectorAll('.rpt-row')).toHaveLength(1)
  })

  it('keeps the shipped row content: subject, date, "Unread" as plain text, the lead', async () => {
    db.answer = () => ({ data: reports, error: null, count: 3 })
    await render(<ReportArchive profile={{ role: 'client' }} onOpen={() => {}} />)
    const [first, , old] = host.querySelectorAll('.rpt-row')
    expect(first.querySelector('.rpt-row-title').textContent).toBe('Week 6: steady and on track')
    expect(first.querySelector('.rpt-row-unread').textContent).toBe('Unread')
    expect(first.querySelector('.rpt-row-lead').textContent).toBe('You logged six of seven days.')
    // A report from before subjects: the date is the title, no second date.
    expect(old.querySelector('.rpt-row-when')).toBeNull()
    expect(old.querySelector('.rpt-row-unread')).toBeNull()
  })

  it('opens a row through onOpen and marks the active one', async () => {
    db.answer = () => ({ data: reports, error: null, count: 3 })
    const onOpen = vi.fn()
    await render(<ReportArchive profile={{ role: 'client' }} activeId="w5" onOpen={onOpen} />)
    const rows = host.querySelectorAll('.rpt-row')
    expect(rows[1].classList.contains('rpt-row-active')).toBe(true)
    expect(rows[1].getAttribute('aria-current')).toBe('true')
    act(() => rows[0].click())
    expect(onOpen).toHaveBeenCalledWith('w6')
  })

  it('shows "Show older reports" with the count only past one page', async () => {
    db.answer = () => ({ data: reports, error: null, count: 34 })
    await render(<ReportArchive profile={{ role: 'client' }} onOpen={() => {}} />)
    const chip = host.querySelector('.rpt-chip')
    expect(chip.textContent).toContain('Show older reports')
    expect(chip.querySelector('.rpt-chip-count').textContent).toBe('3 of 34')
  })

  it('loading: four skeleton rows inside the card', async () => {
    db.answer = () => new Promise(() => {})
    await render(<ReportArchive profile={{ role: 'client' }} onOpen={() => {}} />)
    expect(host.querySelectorAll('.rpt-group .rpt-skel-row')).toHaveLength(4)
  })

  it('empty: the shipped words on a card', async () => {
    db.answer = () => ({ data: [], error: null, count: 0 })
    await render(<ReportArchive profile={{ role: 'client' }} onOpen={() => {}} />)
    const card = host.querySelector('.rpt-card')
    expect(card.textContent).toContain('No reports yet')
    expect(card.textContent).toContain('When your coach sends a weekly report, it will appear here.')
  })
})

describe('ReportReader (C4-C9, D3, D5)', () => {
  const report = { id: 'w5', subject: null, coach_id: 'coach-1', client_id: 'client-1', created_at: at('2026-12-06T10:00:00'), read_at: at('2026-12-07T10:00:00'), content: 'Lead.\n\n## What went well\n\n- **Breakfast.** Eggs.\n\n## For next week\n\nPlan it.' }
  const siblings = [{ id: 'w6', created_at: at('2026-12-13T10:00:00') }, { id: 'w5', created_at: report.created_at }, { id: 'w4', created_at: at('2026-11-29T10:00:00') }]
  beforeEach(() => {
    db.answer = (table, calls) => {
      if (table === 'profiles') return { data: { id: 'coach-1', full_name: 'Jordan Reyes', avatar_url: null } }
      if (calls.some(c => c[0] === 'eq' && c[1] === 'id')) return { data: report, error: null }
      return { data: siblings, error: null }
    }
  })

  it('pushed (phone): the paper, the "Weekly report" title, Previous / Next inside it, no back link of its own', async () => {
    await render(<ReportReader inModal pushed reportId="w5" onStep={() => {}} />)
    const paper = host.querySelector('article.rpt-paper')
    expect(paper).not.toBeNull()
    expect(paper.querySelector('h1.rpt-title').textContent).toBe('Weekly report')
    expect(paper.querySelector('.rpt-byline-name').textContent).toBe('Jordan Reyes')
    const steps = [...paper.querySelectorAll('.rpt-nav .rpt-step-k')].map(s => s.textContent)
    expect(steps).toEqual(['Previous', 'Next'])
    expect(host.querySelector('.rpt-back')).toBeNull()
  })

  it('renders section headings as type the stylesheet owns (no inline eyebrow)', async () => {
    await render(<ReportReader inModal pushed reportId="w5" onStep={() => {}} />)
    const h = host.querySelector('.rpt-prose h5')
    expect(h.textContent).toBe('What went well')
    expect(h.getAttribute('style')).toBeNull()
  })

  it('steps through onStep', async () => {
    const onStep = vi.fn()
    await render(<ReportReader inModal pushed reportId="w5" onStep={onStep} />)
    act(() => host.querySelector('.rpt-step-next').click())
    expect(onStep).toHaveBeenCalledWith('w6')
  })

  it('desktop pane: a plain "Back to conversation" link to /coach above the paper', async () => {
    await render(<ReportReader inPane reportId="w5" />)
    const back = host.querySelector('a.rpt-back')
    expect(back.textContent).toBe('Back to conversation')
    expect(back.getAttribute('href')).toBe('/coach')
    expect(host.querySelector('.rpt-reader.is-pane article.rpt-paper')).not.toBeNull()
  })

  it('dialog (601-1023): no paper and no back link, the sheet is the surface', async () => {
    await render(<ReportReader inModal reportId="w5" />)
    expect(host.querySelector('.rpt-reader.is-sheet')).not.toBeNull()
    expect(host.querySelector('.rpt-paper')).toBeNull()
    expect(host.querySelector('.rpt-back')).toBeNull()
    // No subject and not pushed: no title, as shipped.
    expect(host.querySelector('.rpt-title')).toBeNull()
  })

  it('loading: the skeletons inside the paper', async () => {
    db.answer = () => new Promise(() => {})
    await render(<ReportReader inModal pushed reportId="w5" />)
    expect(host.querySelector('.rpt-loading.rpt-paper')).not.toBeNull()
  })

  it('not found: the shipped words on a card', async () => {
    db.answer = () => ({ data: null, error: null })
    await render(<ReportReader inModal pushed reportId="gone" />)
    const card = host.querySelector('.rpt-card')
    expect(card.textContent).toContain('Report not found')
    expect(card.textContent).toContain('It may have been removed.')
  })
})

// Previous / Next glide the paper as Today's day change does (useDaySwap).
describe('ReportReader Previous / Next', () => {
  const mk = (id, subject, day, extra = {}) => ({ id, subject, coach_id: 'coach-1', client_id: 'client-1', created_at: at(`2026-${day}T10:00:00`), read_at: at('2026-12-14T10:00:00'), content: `${subject}.`, ...extra })
  const reports = { w6: mk('w6', 'Week 6', '12-13'), w5: mk('w5', 'Week 5', '12-06'), w4: mk('w4', 'Week 4', '11-29') }
  const siblings = ['w6', 'w5', 'w4'].map(id => ({ id, created_at: reports[id].created_at }))
  // Per-id replies; an entry in `slow` holds that report's reply until released.
  let slow, updates
  const idOf = (calls) => calls.find(c => c[0] === 'eq' && c[1] === 'id')?.[2]
  beforeEach(() => {
    slow = {}
    updates = []
    db.answer = (table, calls) => {
      if (table === 'profiles') return { data: { id: 'coach-1', full_name: 'Jordan Reyes', avatar_url: null } }
      if (calls.some(c => c[0] === 'update')) { updates.push(idOf(calls)); return { error: null } }
      const id = idOf(calls)
      if (id) {
        const reply = { data: reports[id] || null, error: null }
        return slow[id] ? slow[id].promise.then(() => reply) : reply
      }
      return { data: siblings, error: null }
    }
  })
  const hold = (id) => { let release; const promise = new Promise((r) => { release = r }); slow[id] = { promise, release } }
  function Harness({ start = 'w5' }) {
    const [id, setId] = useState(start)
    Harness.go = setId
    return <ReportReader inModal pushed reportId={id} onStep={setId} />
  }
  const title = () => host.querySelector('.rpt-title')?.textContent
  const press = (cls) => act(() => { const b = host.querySelector(cls); b.focus(); b.click() })

  it('a fast second press wins: the slower first load never lands over it', async () => {
    reports.w6.read_at = null
    hold('w6')
    await render(<Harness />)
    expect(title()).toBe('Week 5')
    press('.rpt-step-next') // to w6, whose reply is slow
    await flush()
    expect(title()).toBe('Week 5') // nothing has landed; the foot is still w5's
    press('.rpt-step:not(.rpt-step-next)') // then Previous, to w4
    await flush()
    expect(title()).toBe('Week 4')
    await act(async () => { slow.w6.release() })
    await flush()
    expect(title()).toBe('Week 4')
    // w6 was stepped past before it showed: it was never read.
    expect(updates).not.toContain('w6')
    reports.w6.read_at = at('2026-12-14T10:00:00')
  })

  it('"Report not found" clears when another report opens', async () => {
    await render(<Harness start="gone" />)
    expect(host.textContent).toContain('Report not found')
    act(() => Harness.go('w5'))
    expect(host.textContent).not.toContain('Report not found')
    await flush()
    expect(title()).toBe('Week 5')
  })

  it('keeps keyboard focus in the reader when the pressed button is gone at the newest report', async () => {
    await render(<Harness />)
    press('.rpt-step-next')
    await flush()
    expect(title()).toBe('Week 6')
    expect(host.querySelector('.rpt-step-next')).toBeNull()
    expect(document.activeElement).toBe(host.querySelector('.rpt-swap'))
  })

  describe('the slide', () => {
    let anims, mq
    beforeEach(() => {
      anims = []
      mq = false
      Element.prototype.animate = function (keyframes, opts) {
        let done
        const a = { keyframes, opts, onfinish: null, cancel() {}, finished: new Promise((r) => { done = r }) }
        a.finish = () => { a.onfinish?.(); done() }
        anims.push(a)
        return a
      }
      window.matchMedia = () => ({ matches: mq, addEventListener() {}, removeEventListener() {} })
    })
    afterEach(() => { delete Element.prototype.animate; delete window.matchMedia })

    const glide = async (cls) => {
      press(cls)
      const out = anims.at(-1)
      await act(async () => { out.finish() })
      await flush()
      return { out, inn: anims.filter(a => a !== out) }
    }

    it('Previous: the older report comes in from the left, the page leaves to the right', async () => {
      await render(<Harness />)
      const { out, inn } = await glide('.rpt-step:not(.rpt-step-next)')
      expect(out.keyframes[1].transform).toBe('translateX(24px)')
      expect(inn.find(a => a.keyframes[0].transform)?.keyframes[0].transform).toBe('translateX(-24px)')
      expect(title()).toBe('Week 4')
    })

    it('Next: the newer report comes in from the right', async () => {
      await render(<Harness />)
      const { out, inn } = await glide('.rpt-step-next')
      expect(out.keyframes[1].transform).toBe('translateX(-24px)')
      expect(inn.find(a => a.keyframes[0].transform)?.keyframes[0].transform).toBe('translateX(24px)')
    })

    it('holds the new report back until the old one has gone', async () => {
      await render(<Harness />)
      press('.rpt-step-next')
      await flush()
      expect(title()).toBe('Week 5') // w6 has arrived, but the slide out is not over
      await act(async () => { anims.at(-1).finish() })
      await flush()
      expect(title()).toBe('Week 6')
    })

    it('reduced motion: a fade only, out 90ms and in 120ms', async () => {
      mq = true
      await render(<Harness />)
      const { out, inn } = await glide('.rpt-step-next')
      expect(out.keyframes[1].transform).toBe('none')
      expect(out.opts.duration).toBe(90)
      expect(inn).toHaveLength(1)
      expect(inn[0].opts.duration).toBe(120)
    })

    it('opening another report without a press does not slide', async () => {
      await render(<Harness />)
      act(() => Harness.go('w4'))
      await flush()
      expect(anims).toHaveLength(0)
      expect(title()).toBe('Week 4')
    })
  })
})
