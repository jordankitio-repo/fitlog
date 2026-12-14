import { Fragment, useState, useEffect, useLayoutEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabase'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import Avatar from '../components/Avatar'
import ReportProse from '../components/ReportProse'
import { Icon } from '../components/ui'
import { relativeTime } from '../utils/relativeTime'
import { refreshNotifications } from '../utils/notifyRefresh'
import { leadOf } from '../utils/reportFeed'
import { monthGroups } from '../utils/reportGroups'
import { stepDir, scrollReaderToTop } from '../utils/reportStep'
import { createDayGate } from '../utils/dayGate'
import { useDaySwap } from '../hooks/useDaySwap'
import './reports.css'

// Reports from the coach: a LIST page and a READER page.
//
// They used to live inside a section of My Progress, expanding in place, and
// that was the thing no amount of typography was going to fix: a coach's report
// is long-form reading and every other section on that page is glanceable —
// stat tiles, charts, progress bars. A document inside a data panel can only be
// a teaser that satisfies nobody, and expanding one shoved the charts below it
// down the page.
//
// So the list is for CHOOSING and the reader is for READING, which is how a
// periodic written artifact is presented basically everywhere it has its own
// surface (a newsletter archive, a weekly-review screen). My Progress keeps a
// short, quiet entry point; this is where reading happens.

// One row of the list. Deliberately not a card of its own: a list of choices
// wants rhythm and a hairline, not twelve boxes. On a phone the rows of one
// month share one card (reports.css); in the desktop rail and the Reports
// dialog they sit on the container's own surface.
//
// No sender column. Every report in a client's archive is from the one coach
// the page is already named after, so it was a column repeating one face down
// the page — the same reason the coach's own sent list never had one. The
// reader still names and pictures the sender, which is where a client who has
// changed coaches finds out which one wrote a given report.
function ReportRow({ report: r, onOpen, active = false }) {
  return (
    <button
      type="button"
      className={`rpt-row ds-control${active ? ' rpt-row-active' : ''}`}
      aria-current={active ? 'true' : undefined}
      onClick={() => onOpen(r.id)}
    >
      <span className="rpt-row-body">
        {/* SUBJECT first, date second — the order every archive uses, because
            a title is what makes a long list scannable and a date is not. Rows
            written before subjects existed fall back to the date, so an old
            report degrades to exactly what it looked like before. */}
        <span className="rpt-row-head">
          <span className="rpt-row-title">{r.subject || relativeTime(r.created_at)}</span>
          {r.subject && <span className="rpt-row-when">{relativeTime(r.created_at)}</span>}
          {/* C1 plain text, never a pill — an unread report is not a state to
              escalate, it is one you have not opened. */}
          {!r.read_at && <span className="rpt-row-unread">Unread</span>}
        </span>
        <span className="rpt-row-lead">{leadOf(r.content)}</span>
      </span>
      <Icon name="right" size={16} strokeWidth={1.75} className="rpt-row-chev" />
    </button>
  )
}

// Loading: four rows in the row geometry (76 tall, a title bar and a lead
// bar), inside the same card the rows land in, so nothing jumps.
const SKELETON_BARS = [['58%', '88%'], ['44%', '80%'], ['52%', '92%'], ['38%', '76%']]

// One screenful. A weekly report means ~52 a year, so an unpaginated archive is
// fine for a season and a wall after that.
const PAGE = 20

// The archive itself, without page chrome, so the Coach destination can hold it
// beside the message thread rather than linking away to a second place for the
// same relationship.
//
// One component, three containers: the phone's pushed page (a card per
// month), the desktop rail (rows on the rail) and the Reports dialog. The
// container decides the look in reports.css; the markup is the same.
// `onOpen` overrides where a row goes (the Coach tab's sheet opens it in place).
export function ReportArchive({ profile, activeId = null, onOpen }) {
  const [reports, setReports] = useState(null)
  const [total, setTotal] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      const { data, error, count } = await supabase
        .from('reports').select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(0, PAGE - 1)
      if (error) { console.error(error); setReports([]); return }
      setReports(data)
      setTotal(count ?? data.length)
    }
    load()
  }, [])

  async function loadOlder() {
    setLoadingMore(true)
    const from = reports.length
    const { data, error } = await supabase
      .from('reports').select('*')
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1)
    if (!error && data) setReports(prev => [...prev, ...data])
    setLoadingMore(false)
  }

  const groups = reports ? monthGroups(reports) : []
  const hasMore = reports && reports.length < total
  const open = onOpen || ((id) => navigate(`/reports/${id}`))

  return (
    <div className="rpt-archive">
      {reports === null ? (
        <div className="rpt-group" aria-hidden="true">
          {SKELETON_BARS.map(([a, b], i) => (
            <div key={i} className="rpt-skel-row">
              <Skeleton height="14px" width={a} />
              <Skeleton height="12px" width={b} />
            </div>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="rpt-card">
          <EmptyState
            title="No reports yet"
            description={profile?.role === 'client'
              ? 'When your coach sends a weekly report, it will appear here.'
              : 'Reports from a coach appear here.'}
          />
        </div>
      ) : (
        <>
          <div className="rpt-list">
            {groups.map(g => (
              <Fragment key={g.key}>
                <p className="rpt-month">{g.label}</p>
                <div className="rpt-group">
                  {g.reports.map(r => (
                    <ReportRow key={r.id} report={r} active={r.id === activeId} onOpen={open} />
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
          {hasMore && (
            <div className="rpt-more">
              {/* A flat content chip: it scrolls with the list, so it is not
                  glass (glass-audit, "Show older reports"). */}
              <button type="button" className="rpt-chip ds-control" onClick={loadOlder} disabled={loadingMore}>
                <Icon name="down" size={14} strokeWidth={1.75} />
                <span>{loadingMore ? 'Loading…' : 'Show older reports'}</span>
                <span className="rpt-chip-count tnum">{reports.length} of {total}</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// The reader, on a page OR in the coach surface's detail pane.
//
// `inPane` is the desktop master-detail case: the rail stays, this replaces the
// thread beside it, and the way out is the conversation rather than a list the
// reader can already see. Reading still happens in a reading surface with its
// own measure (C5) — it is the same component either way, because one
// difference is a prop and not a second file.
// `reportId` and `onStep` let the Coach tab's sheet drive it from a query
// rather than the /reports/:id route. `sender` is the coach when the caller already has them, so the byline does
// not swap from "Your coach" to the name a beat after the sheet opens.
// `pushed` is the phone's pushed page, whose title is the report's own: its
// subject, or "Weekly report" for one written before subjects existed.
export default function ReportReader({ inPane = false, inModal = false, pushed = false, reportId, onStep, sender: knownSender = null }) {
  const params = useParams()
  const id = reportId || params.id
  const navigate = useNavigate()
  // What is on screen, set in ONE update once the report AND its neighbours
  // have arrived, so Previous / Next never point from the last report's place.
  const [view, setView] = useState({ id: null, report: null, siblings: [], missing: false })
  const { report, siblings } = view
  // "Not found" belongs to the id it was found missing for: another report
  // opened after it loads in place of the notice rather than under it.
  const missing = view.missing && view.id === id
  const [sender, setSender] = useState(knownSender)

  // Previous / Next glide the paper as Today's day change does (useDaySwap):
  // out on the press, held hidden until the new report has landed, then in
  // from the side it lies on, older from the left. Only a press glides; any
  // other change of report (the rail, opening the page) swaps as before. The
  // reader stays mounted throughout, so its scroller and focus carry over.
  // The step is recorded with the press and read when the id changes,
  // React's derived-state pattern (as Log.jsx does for the day).
  const [stepTo, setStepTo] = useState(null)
  const [prevId, setPrevId] = useState(id)
  const [glide, setGlide] = useState({ n: 0, dir: 0 })
  if (prevId !== id) {
    setPrevId(id)
    if (stepTo && stepTo.id === id) setGlide(g => ({ n: g.n + 1, dir: stepTo.dir }))
    if (stepTo) setStepTo(null)
  }
  // Only the latest report's load lands, and nothing lands while the paper
  // is still sliding out (utils/dayGate, keyed by report rather than day).
  const [gate] = useState(() => createDayGate(id))
  useLayoutEffect(() => { gate.setLatest(id) }, [gate, id])
  const swapRef = useRef(null)
  const landed = view.id === id
  const swapSkel = useDaySwap(swapRef, { day: glide.n, dir: glide.dir, landed, gate })
  // A step to the top or the foot is set from the press, read on landing.
  const scrollOnLand = useRef(null)
  const refocus = useRef(false)

  useEffect(() => {
    let stale = false
    async function load() {
      const { data, error } = await supabase
        .from('reports').select('*').eq('id', id).maybeSingle()
      if (stale) return
      let found = !error && data ? data : null
      let all = []
      let coach = null
      if (found) {
        // The neighbours, so the foot of the page offers the next report rather
        // than a wall. A reader who finishes one is the likeliest person in the
        // app to want another, and making them go back to a list to get it is
        // the one thing every archive that works does not do.
        const [p, list] = await Promise.all([
          found.coach_id
            ? supabase.from('profiles').select('id, full_name, avatar_url').eq('id', found.coach_id).maybeSingle()
            : Promise.resolve({ data: null }),
          supabase.from('reports').select('id, created_at')
            .eq('client_id', found.client_id)
            .order('created_at', { ascending: false }),
        ])
        coach = p?.data || null
        all = list?.data || []
      }
      // A press-then-press-again must not let the slower first load land over
      // the second: commit drops any id that is no longer the latest, and
      // waits out the slide so the change happens while the paper is hidden.
      if (stale || !(await gate.commit(id)) || stale) return
      if (scrollOnLand.current === id) { scrollOnLand.current = null; scrollReaderToTop(swapRef.current) }
      if (coach) setSender(coach)
      setView({ id, report: found, siblings: all, missing: !found })
      if (!found) return

      // Opening the report IS reading it — no separate "mark as read" for the
      // reader to perform, and no way for the two states to drift apart. Only
      // once it is on screen: a report stepped past mid-load was never read.
      //
      // Guarded on the RECIPIENT. `read_at` is the client's state and the coach
      // reads it to know whether their report landed; a coach opening this page
      // must not answer that question for them.
      const { data: { session } } = await supabase.auth.getSession()
      if (!found.read_at && session?.user?.id === found.client_id) {
        const { error: readErr } = await supabase.from('reports')
          .update({ read_at: new Date().toISOString() })
          .eq('id', id).is('read_at', null)
        // Same reason as the thread in Coach.jsx: the tab badge counts unread
        // reports too, and nothing else tells it this one stopped being one.
        if (!readErr) refreshNotifications()
      }
    }
    load()
    return () => { stale = true }
  }, [id, gate])

  // The pressed button is gone at the newest or oldest report: keep keyboard
  // focus in the reader rather than letting it drop to the page.
  useLayoutEffect(() => {
    if (!refocus.current || !view.id) return
    refocus.current = false
    const el = swapRef.current
    const active = document.activeElement
    if (el && (!active || active === document.body || !el.contains(active))) el.focus({ preventScroll: true })
  }, [view.id])

  // Where it sits decides its surface (reports.css):
  //   pushed  (phone pushed page)  - the paper card; the PushPanel's own ‹ is the way back
  //   inPane  (desktop pane)       - the paper card under a plain "Back to conversation" link
  //   inModal (601-1023 sheet)     - no card: the near-opaque sheet already is the paper
  //   a page  (no container)       - the paper card under "All reports"
  const paper = pushed || !inModal
  const mode = pushed ? 'is-pushed' : inPane ? 'is-pane' : inModal ? 'is-sheet' : 'is-page'
  const wrapClass = `${inModal ? '' : 'page-fade-in '}rpt-reader ${mode}`

  // A back link names its destination. "Back" makes the reader guess which of
  // two places they came from. Beside the rail that destination is the
  // conversation, because the list is already on screen and a link back to it
  // would point at the thing three inches to the left. No back link inside the
  // sheet or the pushed page: their own ✕ / ‹ is the way out, and a second one
  // under it would be two exits for one door.
  const back = !inModal && (
    <Link to={inPane ? '/coach' : '/coach/reports'} className="rpt-back ds-control">
      <Icon name="left" size={20} strokeWidth={2.25} />
      <span>{inPane ? 'Back to conversation' : 'All reports'}</span>
    </Link>
  )

  if (missing) {
    return (
      <div className={wrapClass}>
        <div className="rpt-card">
          <EmptyState title="Report not found" description="It may have been removed." />
        </div>
      </div>
    )
  }

  // From the report on screen, not the one asked for: during the slide out
  // the foot still belongs to the page being left.
  const idx = siblings.findIndex(s => s.id === view.id)
  const newer = idx > 0 ? siblings[idx - 1] : null
  const older = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null
  // In the sheet these REPLACE the history entry: paging is movement inside
  // one dismissible surface, so closing should dismiss rather than rewind
  // through every report you flicked past. On a page the back button is the
  // only way out, so each step stays.
  const step = (to, e) => {
    if (to.id === id) return
    setStepTo({ id: to.id, dir: stepDir(siblings, view.id, to.id) })
    scrollOnLand.current = to.id
    refocus.current = e?.currentTarget === document.activeElement
    if (onStep) onStep(to.id)
    else navigate(`/reports/${to.id}`, { replace: inModal })
  }

  return (
    <div className={wrapClass}>
      {back}
      <div className="rpt-stage">
      {swapSkel && (
        // A slow report (nothing after 400ms) shows the paper's shapes in place.
        <div className={`rpt-loading rpt-swap-skel${paper ? ' rpt-paper' : ''}${swapSkel === 'out' ? ' is-leaving' : ''}`} aria-hidden="true">
          <Skeleton height="48px" width="240px" />
          <Skeleton height="320px" />
        </div>
      )}
      <div ref={swapRef} className="rpt-swap" tabIndex={-1}>
      {!report ? (
        <div className={`rpt-loading${paper ? ' rpt-paper' : ''}`} aria-hidden="true">
          <Skeleton height="48px" width="240px" />
          <Skeleton height="320px" />
        </div>
      ) : (
        // The paper: one flat, near-opaque surface for long-form reading (no
        // blur: a report is content, not a control). Previous / Next sit at
        // its foot, inside it, so the page ends where the reading does.
        <article className={paper ? 'rpt-paper' : undefined}>
          {(report.subject || pushed) && <h1 className="rpt-title">{report.subject || 'Weekly report'}</h1>}
          <header className="rpt-byline">
            <Avatar url={sender?.avatar_url} name={sender?.full_name || 'Coach'} size={40} />
            <div>
              <p className="rpt-byline-name">{sender?.full_name || 'Your coach'}</p>
              <p className="rpt-byline-when">{relativeTime(report.created_at)}</p>
            </div>
          </header>
          {/* dropLeadingH1: the header above already says who wrote this and
              when. A report that opens "# Weekly Report — Maya" is restating
              its own envelope to the one person who cannot need it. */}
          <ReportProse content={report.content} dropLeadingH1 bare className="rpt-prose" />

          {(newer || older) && (
            <nav className="rpt-nav">
              {older ? (
                <button type="button" className="rpt-step ds-control" onClick={(e) => step(older, e)}>
                  <Icon name="left" size={14} strokeWidth={1.75} />
                  <span>
                    <span className="rpt-step-k">Previous</span>
                    <span className="rpt-step-v">{relativeTime(older.created_at)}</span>
                  </span>
                </button>
              ) : <span />}
              {newer && (
                <button type="button" className="rpt-step rpt-step-next ds-control" onClick={(e) => step(newer, e)}>
                  <span>
                    <span className="rpt-step-k">Next</span>
                    <span className="rpt-step-v">{relativeTime(newer.created_at)}</span>
                  </span>
                  <Icon name="right" size={14} strokeWidth={1.75} />
                </button>
              )}
            </nav>
          )}
        </article>
      )}
      </div>
      </div>
    </div>
  )
}
