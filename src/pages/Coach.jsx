import { Fragment, useState, useEffect, useLayoutEffect, useCallback, useRef, useContext } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import PushPanel from '../components/PushPanel'
import EmptyState from '../components/EmptyState'
import Skeleton from '../components/Skeleton'
import NotificationCenter from '../components/NotificationCenter'
import { Icon } from '../components/ui'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useKeyboardInset } from '../hooks/useKeyboardInset'
import { useTabReturn, TabActiveContext } from '../hooks/useTabReturn'
import { revealWhenReady } from '../utils/quickActions'
import { refreshNotifications } from '../utils/notifyRefresh'
import ReportReader, { ReportArchive } from './Reports'
import { leadOf } from '../utils/reportFeed'
import { threadRows } from '../utils/coachThread'
import { fetchShareRequests } from '../utils/photoShare'
import PhotoShareCard from '../components/PhotoShareCard'
import { fetchMessageWindow, refreshSize, growSize, hasOlderMessages } from '../utils/messageThread'
import { dayStamp, relativeTime } from '../utils/relativeTime'
import './coach.css'

// The client's ONE coach surface.
//
// Everything from the coach used to arrive through two unrelated channels: the
// conversation through a chat bubble pinned bottom-right on every page, and the
// written reports through a section inside My Progress. Same relationship, two
// idioms, two locations, two unread counts. "What did my coach say?" had no
// single answer. It also put correspondence inside a data page: My Progress is
// stats, targets and charts, and a letter from a person is not that.
//
// The first fix brought both here and split them across two tabs, which moved
// the seam rather than closing it. A tab row is a second navigation strip 60px
// under the first one (the top bar already renders pill links), it keeps two
// unread counts, and it asks the reader to choose a CHANNEL when what they
// actually want is the latest thing their coach said.
//
// So there are no tabs. This is one thread in time order, and a report is a
// card in it — which is what a report actually is: the longest thing the coach
// sent that week, usually the thing the next few messages are about. Reading it
// still happens on its own route (C5), so the thread stays a list of choices.
// The archive keeps a link in the header, because browsing six months of
// reports is a real task but a rare one.

// Below this, the desktop sidebar does not appear and the page stays one
// column with the header link. A rail holding two rows is worse than no rail:
// it spends a third of the window announcing that there is almost nothing in
// it, which is the failure mode of every empty two-pane layout.
const RAIL_MIN_REPORTS = 3

// How far back the thread carries reports: about two months of weeklies. The
// archive holds the rest, and the header links to it.
//
// This was 24 first, which is what a merged thread gets wrong if you let it:
// a client with six months of history and three messages got a scroll region
// that was 24 near-identical report cards and nothing else, i.e. the archive
// again, with a text box under it. The thread's job is the RECENT stretch of
// the relationship, where a report and the messages about it sit together.
const THREAD_REPORTS = 8

// A report, inside the thread. It sits in the coach's column and takes the same
// envelope as their messages, because it came from the same person at that
// point in the conversation. What makes it a different KIND of thing is the
// eyebrow and the chevron, not a second colour.
function ThreadReport({ report, onOpen }) {
  const lead = leadOf(report.content)
  return (
    <button
      type="button"
      className="ct-report ds-control"
      onClick={() => onOpen(report.id)}
    >
      <span className="ct-report-body">
        {/* The head uses the card's WIDTH: eyebrow and state at the left, date
            at the right. Stacked, these were three short lines in a wide
            column, which is a phone card wearing a desktop's space. */}
        <span className="ct-report-head">
          <span className="ct-report-kind">Weekly report</span>
          {/* C1 plain text. Green per B3's "routine, it piles up", NOT grey:
              grey shared --color-muted with the eyebrow beside it, so it read
              as part of the label rather than as a state. */}
          {!report.read_at && <span className="ct-report-unread">Unread</span>}
        </span>
        {/* The subject, when there is one. A report written before subjects
            existed does NOT fall back to its date here: the card already ends
            with that date, and "Report Sep 10" above "Sep 10" is the same fact
            twice. The archive's row needs the fallback because a row has no
            other lead element; this card has the eyebrow and the lead. */}
        {report.subject && <span className="ct-report-title">{report.subject}</span>}
        {lead && <span className="ct-report-lead">{lead}</span>}
      </span>
      <Icon name="right" size={16} className="ct-report-chev" />
    </button>
  )
}

// The message box's height limits (one line to its cap; it scrolls inside
// past that). 44 = 22px line + 10 + 10 padding + the 1px edges.
const FIELD_MIN = 44
const FIELD_MAX = 140

export default function Coach({ profile, archiveOpen = false }) {
  const navigate = useNavigate()
  // Set when this page is mounted at /reports/:id — the detail half of the
  // master-detail pair. The rail stays put and the report replaces the thread,
  // which is the whole reason the rail exists: clicking a row used to throw
  // the layout away and leave the report alone on a page.
  const { id: reportId } = useParams()
  const location = useLocation()
  const wide = useMediaQuery('(min-width: 1024px)')
  const phone = useMediaQuery('(max-width: 600px)')
  const [coach, setCoach] = useState(null)
  const [pausedUntil, setPausedUntil] = useState(null)
  // The coach's Gardnr plan has been off for 30+ days (my_coach_paused). Not a
  // pause the coach chose for this client, so it reads differently below.
  const [coachAway, setCoachAway] = useState(false)
  const [items, setItems] = useState([])
  const [reportCount, setReportCount] = useState(0)
  const [messageCount, setMessageCount] = useState(0)
  const [messageTotal, setMessageTotal] = useState(0)
  const [loadingOlder, setLoadingOlder] = useState(false)
  // An unsent message survives the app closing, the way every messaging app
  // keeps a draft. On this device only; storage can throw (private mode), in
  // which case the draft simply is not kept. Keyed by the signed-in person, so
  // a shared phone never shows one client's half-written message to another.
  const DRAFT_KEY = `gardnr-coach-draft:${profile?.id || 'anon'}`
  const [draft, setDraftState] = useState(() => { try { return localStorage.getItem(DRAFT_KEY) || '' } catch { return '' } })
  const setDraft = (v) => {
    setDraftState(v)
    try { if (v) localStorage.setItem(DRAFT_KEY, v); else localStorage.removeItem(DRAFT_KEY) } catch { /* not kept */ }
  }
  const [sending, setSending] = useState(false)
  const [noCoach, setNoCoach] = useState(false)
  // False until the thread's first load lands. Until then the page shows
  // placeholder shapes, as My Progress does: rendering early read "No messages
  // yet. Say hello." for a beat on every visit, to a client mid-conversation.
  const [threadLoaded, setThreadLoaded] = useState(false)
  const endRef = useRef(null)
  const coachIdRef = useRef(null)
  const msgsRef = useRef(null)

  // One fetch for the surface, because the surface is one list. Messages and
  // reports are two tables and one timeline; they are merged here rather than
  // rendered as two stacks, which is the whole point of the page.
  // Reports were always windowed here (THREAD_REPORTS); messages were not, and
  // the merged timeline quietly carried the whole conversation. `size` is how
  // many of the NEWEST messages to read.
  const fetchThread = useCallback(async (size = refreshSize(0)) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const [msgRes, repRes, shares] = await Promise.all([
      fetchMessageWindow((q) => q.eq('client_id', session.user.id), size),
      supabase.from('reports').select('id, subject, content, created_at, read_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(THREAD_REPORTS),
      // Requests to share a before/after. Only the CURRENT coach's: a former
      // coach's unanswered ask must not be answerable from here.
      coachIdRef.current
        ? fetchShareRequests({ coachId: coachIdRef.current, clientId: session.user.id }).catch((e) => { console.error(e); return [] })
        : [],
    ])
    if (msgRes.error) { console.error(msgRes.error); return }
    if (repRes.error) console.error(repRes.error)

    const messages = msgRes.messages
    const reports = repRes.data || []
    setReportCount(repRes.count ?? reports.length)
    setMessageCount(messages.length)
    setMessageTotal(msgRes.total)
    setItems([
      ...messages.map(m => ({ key: `m${m.id}`, at: m.created_at, message: m })),
      ...reports.map(r => ({ key: `r${r.id}`, at: r.created_at, report: r })),
      ...shares.map(r => ({ key: `p${r.id}`, at: r.requested_at, share: r })),
    ].sort((a, b) => new Date(a.at) - new Date(b.at)))

    // Opening the thread IS reading it, for messages — but only when the
    // thread is what is on screen. Arriving at /reports/:id mounts this page
    // for its rail, and marking every message read because someone followed a
    // link to a REPORT is a state the client never agreed to.
    if (reportId) return
    // Opening the thread IS reading it, for messages. A report is read when it
    // is opened, which is the reader's job: read_at belongs to the recipient
    // and it is the state the coach's sent list reports back to them, so
    // scrolling past a card must not claim it was read.
    // Mark read by FILTER, not by the ids currently on screen. The thread is
    // windowed now, so an id list would only ever clear the newest page and
    // anything older would stay unread for good — the badge would never zero
    // out. One indexed update covers the whole thread and no-ops when there is
    // nothing unread.
    const { error } = await supabase.from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('client_id', session.user.id)
      .neq('sender_id', session.user.id)
      .is('read_at', null)

    // Tell the tab badge (hooks/useCoachUnread) that read_at moved. It
    // otherwise only recomputes on refocus and on this event, so opening the
    // thread cleared the rows but left the number sitting there -- the badge
    // claiming unread mail the reader is looking at.
    //
    // Only on success: announcing a refresh after a failed update would just
    // make the badge re-read the same unread rows and flicker.
    if (!error) refreshNotifications()
  }, [reportId])

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { setThreadLoaded(true); return }
      const { data: rel } = await supabase
        .from('coach_clients').select('coach_id, paused_until')
        .eq('client_id', session.user.id).eq('status', 'active').maybeSingle()
      if (!rel) { setNoCoach(true); return }
      coachIdRef.current = rel.coach_id
      const todayIso = new Date().toLocaleDateString('en-CA')
      setPausedUntil(rel.paused_until && rel.paused_until >= todayIso ? rel.paused_until : null)
      const [{ data: c }, { data: away }] = await Promise.all([
        supabase.from('profiles').select('full_name, avatar_url').eq('id', rel.coach_id).maybeSingle(),
        supabase.rpc('my_coach_paused'),
      ])
      setCoach(c || null)
      setCoachAway(away === true)
      await fetchThread()
      setThreadLoaded(true)
    }
    load()
  }, [fetchThread])

  // Back on this tab (kept alive): fetch the thread again at its current size,
  // which brings in anything new and, as opening the thread always has, marks
  // it read.
  useTabReturn(() => { if (threadLoaded && !noCoach) fetchThread(refreshSize(messageCount)) })

  // The home screen's "Message coach" Quick Action arrives as ?action=compose
  // (utils/quickActions): once the thread is on screen, bring the message box
  // into view and give it the cursor. Only while this is the tab on screen
  // (it is kept alive). iOS raises the keyboard only for a focus that comes
  // from a tap, so on the phone this places the reader at the box.
  const tabActive = useContext(TabActiveContext)
  const [searchParams, setSearchParams] = useSearchParams()
  const composeRef = useRef(null)
  useEffect(() => {
    if (!tabActive || !threadLoaded || searchParams.get('action') !== 'compose') return
    const sp = new URLSearchParams(searchParams)
    sp.delete('action')
    setSearchParams(sp, { replace: true })
    revealWhenReady(() => composeRef.current, 'end')
  }, [tabActive, threadLoaded, searchParams, setSearchParams])

  // Keyed on the LAST item, not the count: paging older messages in above grows
  // the list without changing its end, and scrolling to the bottom there would
  // undo the thing the reader just asked for.
  const lastItemKey = items.length ? items[items.length - 1].key : null
  //
  // The list's own scrollTop, set before paint, rather than scrollIntoView
  // after it: scrollIntoView ran while the report cards were still laying out,
  // so the thread opened at its OLDEST item -- the opposite of every messaging
  // app -- and it also scrolled the page around it. A second pass on the next
  // frame catches content that grows once (fonts, card text wrapping).
  const toNewest = useCallback(() => {
    const el = msgsRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [])
  useLayoutEffect(() => {
    toNewest()
    const raf = requestAnimationFrame(toNewest)
    return () => cancelAnimationFrame(raf)
  }, [lastItemKey, threadLoaded, toNewest])
  // Back on the tab, the reader lands on the newest message again.
  useTabReturn(toNewest)

  async function loadOlder() {
    setLoadingOlder(true)
    await fetchThread(growSize(messageCount))
    setLoadingOlder(false)
  }

  async function send() {
    const text = draft.trim()
    if (!text || sending) return
    setSending(true)
    const { data: { session } } = await supabase.auth.getSession()
    const { data: rel } = await supabase
      .from('coach_clients').select('coach_id')
      .eq('client_id', session.user.id).eq('status', 'active').maybeSingle()
    if (rel) {
      const { error } = await supabase.from('messages').insert([{
        coach_id: rel.coach_id, client_id: session.user.id,
        sender_id: session.user.id, content: text,
      }])
      if (error) console.error(error)
      else { setDraft(''); await fetchThread(refreshSize(messageCount)) }
    }
    setSending(false)
  }

  // On a phone a report, and the list of them, open as SHEETS over this page:
  // /coach?report=<id> and /coach?sheet=reports. They were routes of their own
  // (/reports/:id, /coach/reports), and a route mounts a second Coach page:
  // the thread refetched, its placeholders and the scroll to the newest
  // message all ran behind the sheet while it rose, so the sheet stuttered
  // where the notifications' glides. A query on /coach keeps this page, the
  // one already on screen, under it. The routes still work for links from a
  // notification or an email, and for the desktop pane.
  const onCoach = location.pathname === '/coach'
  const sheetReportId = onCoach ? searchParams.get('report') : null
  const sheetArchive = onCoach && searchParams.get('sheet') === 'reports'
  // The last report shown, so the sheet still has it to show while it slides
  // back down: by then the URL no longer names it.
  const [lastReportId, setLastReportId] = useState(sheetReportId || reportId || null)
  const currentReportId = sheetReportId || reportId
  if (currentReportId && currentReportId !== lastReportId) setLastReportId(currentReportId)
  // Reading a report marks it read, and this page is no longer remounted to
  // notice: refresh the thread when a report sheet closes, however it closed
  // (the ✕, the backdrop, or the back gesture), so its card drops "Unread".
  const hadSheetReport = useRef(false)
  useEffect(() => {
    if (sheetReportId) { hadSheetReport.current = true; return }
    if (!hadSheetReport.current) return
    hadSheetReport.current = false
    fetchThread(refreshSize(messageCount))
  }, [sheetReportId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---- The page's own layout signals (Coach redesign) ---------------------
  // On a phone the header floats over the thread and the message box is
  // pinned over it, so the thread pads itself by their MEASURED heights
  // (--ct-head-h, --ct-composer-h on .coach-main): a three-line name, the
  // stacked paused line or a draft growing to its cap never hides a message.
  // Also measured: whether the coach's name wraps, which top-aligns the
  // avatar and the bell to it (.is-long) instead of centring them.
  const mainRef = useRef(null)
  const headRef = useRef(null)
  const nameRef = useRef(null)
  const composerRef = useRef(null)
  const composerH = useRef(0)
  const [nameWraps, setNameWraps] = useState(false)
  const railedNow = wide && reportCount >= RAIL_MIN_REPORTS
  useLayoutEffect(() => {
    const main = mainRef.current
    if (!main || typeof ResizeObserver === 'undefined') return undefined
    const atNewest = () => {
      const el = msgsRef.current
      return !el || el.scrollHeight - el.scrollTop - el.clientHeight < 48
    }
    const measure = () => {
      const head = headRef.current
      const comp = composerRef.current
      const name = nameRef.current
      if (head) main.style.setProperty('--ct-head-h', `${head.offsetHeight}px`)
      if (comp && comp.offsetHeight) {
        const h = comp.offsetHeight
        const grew = composerH.current && h !== composerH.current
        const pinned = atNewest()
        composerH.current = h
        main.style.setProperty('--ct-composer-h', `${h}px`)
        // The box grew (or shrank) under a reader who was at the newest
        // message: keep them there.
        if (grew && pinned) requestAnimationFrame(toNewest)
      }
      // One line of the 28px name is ~32px; two are ~64.
      if (name) setNameWraps(name.offsetHeight > 44)
    }
    const ro = new ResizeObserver(measure)
    ;[headRef, composerRef, nameRef].forEach(r => { if (r.current) ro.observe(r.current) })
    measure()
    return () => ro.disconnect()
  }, [threadLoaded, noCoach, railedNow, reportId, toNewest])

  // The message box grows with what is typed, one 22px line at a time, from
  // 44 to its 140 cap, then scrolls inside. Measured rather than
  // `field-sizing: content`, which older iOS WebKit ignores (architecture F1).
  useLayoutEffect(() => {
    const el = composeRef.current
    if (!el) return
    el.style.height = 'auto'
    const full = el.scrollHeight + 2
    el.style.height = `${Math.max(FIELD_MIN, Math.min(FIELD_MAX, full))}px`
    el.style.overflowY = full > FIELD_MAX ? 'auto' : 'hidden'
  }, [draft, threadLoaded, noCoach])

  // Typing on a phone: lift the box onto the keyboard (--kb-inset, the Add
  // food sheet's proven inset) and keep the newest message in view as the
  // visible area changes. The island is fixed to the layout viewport, so the
  // keyboard covers it, as iOS does.
  const [typing, setTyping] = useState(false)
  useKeyboardInset(phone && typing)
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null
    if (!phone || !typing || !vv) return undefined
    vv.addEventListener('resize', toNewest)
    return () => vv.removeEventListener('resize', toNewest)
  }, [phone, typing, toNewest])

  // A sheet over this page (the bell, a report on a tablet-width sheet): on a
  // phone the pinned box steps out, hidden and inert, so it never reads
  // through the .90 sheet (design-review 12). Sheets portal to <body>, so
  // their layer appearing there is the signal.
  const [covered, setCovered] = useState(false)
  useEffect(() => {
    if (!phone || !tabActive || typeof MutationObserver === 'undefined') return undefined
    const check = () => setCovered(Boolean(document.querySelector('body > .sheet-layer')))
    check()
    const mo = new MutationObserver(check)
    mo.observe(document.body, { childList: true })
    return () => mo.disconnect()
  }, [phone, tabActive])
  const sheetUp = phone && tabActive && covered

  const coachFirstName = coach?.full_name?.split(' ')[0]
  // The bell lives in this title row on a phone (no top bar on this tab,
  // utils/pageChrome). Mounted only while this tab is on screen:
  // NotificationCenter fetches on mount, and a copy in the hidden kept tab
  // would double the requests (as Progress does).
  const bell = phone && tabActive ? (
    <div className="ct-head-utils">
      <NotificationCenter profile={profile} />
    </div>
  ) : null

  if (noCoach) {
    return (
      <div className="coach-shell">
        <div className="coach-main" ref={mainRef} data-tab-surface>
          <div className="page-fade-in ct-page is-plain">
            <header className="ct-plain-head">
              <h1 className="ct-plain-title">Coach</h1>
              {bell}
            </header>
            <div className="ct-card">
              <EmptyState
                title="No coach connected"
                description="Messages and reports from your coach will appear here."
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // The shape of the page to come: the coach's header, a few messages on
  // alternating sides, and the message box.
  if (!threadLoaded) {
    return (
      <div className="coach-shell">
        <div className="coach-main" ref={mainRef} data-tab-surface>
          <div className="page-fade-in ct-page">
            <header className="ct-head" ref={headRef}>
              <span className="ct-head-avatar"><Skeleton width="32px" height="32px" borderRadius="50%" /></span>
              <span className="ct-head-skel">
                <Skeleton width="160px" height="22px" />
                <Skeleton width="96px" height="13px" />
              </span>
              {bell}
            </header>
            <div className="ct-thread">
              <div className="ct-msgs is-skeleton" aria-hidden="true">
                {['70%', '55%', '80%', '45%'].map((w, i) => (
                  <Skeleton key={i} width={w} height="56px" />
                ))}
              </div>
              <div className="ct-compose" ref={composerRef}>
                <Skeleton height="44px" borderRadius="999px" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // The desktop shape: the archive is a sidebar and the relationship is the
  // page, which is what the window is actually wide enough for. Two panes are
  // not the tab row coming back — tabs made the two mutually exclusive and hid
  // one behind a click; panes show both at once, which is the standard way out
  // of exactly that problem. Below 1024px the rail is display:none and this is
  // the single column it always was, with "All reports" in the header.
  // Matches the CSS breakpoint below. The rail is display:none under it, so
  // this cannot be a count alone: the element still mounts, and a phone was
  // both running the archive's query behind a hidden sidebar AND suppressing
  // the modal that was its only way to reach the same list.
  const railed = railedNow
  // On a phone every report is pushed: its card and its list row both carry
  // a chevron. A link straight to /reports/:id lands the same way.
  const pushedReport = phone && Boolean(sheetReportId || reportId)
  // Opened from the pushed list, a report keeps the list in the URL so closing
  // it lands back on the list.
  const reportUrl = (id) => (sheetArchive && phone ? `/coach?sheet=reports&report=${id}` : `/coach?report=${id}`)
  const openReport = (id) => (railed ? navigate(`/reports/${id}`) : navigate(reportUrl(id)))
  // Back walks history (the sheet was pushed); opened from a link, where there
  // is no history to walk, it drops the query instead.
  const closeSheet = () => (location.key === 'default' ? navigate('/coach', { replace: true }) : navigate(-1))


  const rows = threadRows(items)
  // The newest message the client sent that the coach has opened. Only this one
  // carries a receipt: repeated down a thread it stops being information and
  // becomes a column.
  const lastMineRead = [...items].reverse()
    .find(it => it.message && it.message.sender_id === profile?.id && it.message.read_at)?.key

  // Paused by the coach, or the coach's plan lapsed a while ago: said under
  // their name, where the client looks for who their coach is and what is
  // going on. Messages still send and wait for them; the client's own logging
  // is untouched. Same line as "Your coach", because it answers the same
  // question: why isn't my coach answering? The longer lines stack the header
  // (.is-stack: avatar and bell top-aligned), from the data, not :has().
  const status = coachAway
    ? "Your coach's Gardnr account is paused. Messages will wait for them, and your logging carries on as normal."
    : pausedUntil
    ? `Coaching paused until ${new Date(pausedUntil + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
    : 'Your coach'
  const stacked = coachAway || Boolean(pausedUntil)

  return (
    <div className={`coach-shell${railed ? ' coach-shell--railed' : ''}`}>
      {railed && (
        <aside className="coach-rail page-fade-in" aria-label="Weekly reports">
          <p className="coach-rail-head">
            <span>Reports</span>
            <span className="tnum coach-rail-count">{reportCount}</span>
          </p>
          <ReportArchive profile={profile} activeId={reportId} />
        </aside>
      )}
      <div className="coach-main" ref={mainRef} data-tab-surface>
        {reportId && railed ? (
          <ReportReader inPane />
        ) : (
        <div className="page-fade-in ct-page">
          <header ref={headRef} className={`ct-head${stacked ? ' is-stack' : ''}${nameWraps ? ' is-long' : ''}`}>
            <span className="ct-head-avatar">
              <Avatar url={coach?.avatar_url} name={coach?.full_name || 'Coach'} size={32} />
            </span>
            <h1 ref={nameRef} className="ct-head-name">{coach?.full_name || 'Your coach'}</h1>
            <p className="ct-head-status">{status}</p>
            {bell}
            {/* The archive is a destination, not a channel: label, muted count,
                the one forward glyph. Rendered whenever there is a report to
                find, so the only route to that page is never conditional on a
                threshold (the rail hides it at 1024 and up, in CSS). */}
            {reportCount > 0 && (
              <Link to="/coach?sheet=reports" className="ct-chip ct-head-chip ds-control">
                <span>All reports</span>
                <span className="tnum ct-chip-count">{reportCount}</span>
                <Icon name="right" size={14} />
              </Link>
            )}
          </header>

          <div className="ct-thread">
            <div className="ct-msgs" ref={msgsRef}>
              {items.length === 0 ? (
                <p className="ct-empty">No messages yet. Say hello.</p>
              ) : (
                <>
                  {hasOlderMessages(messageTotal, messageCount) && (
                    <button
                      type="button"
                      className="ct-chip ct-older ds-control"
                      onClick={loadOlder}
                      disabled={loadingOlder}
                    >
                      <Icon name="up" size={14} />
                      <span>{loadingOlder ? 'Loading…' : 'Show older messages'}</span>
                    </button>
                  )}
                  {rows.map(row => {
                    if (row.kind === 'day') {
                      return <p key={row.key} className="ct-day">{dayStamp(row.at)}</p>
                    }
                    if (row.kind === 'photoShare') {
                      return (
                        <PhotoShareCard
                          key={row.key}
                          request={row.share}
                          coachFirstName={coachFirstName || 'Your coach'}
                          onChange={(next) => {
                            setItems(its => its.map(it => (it.key === row.key ? { ...it, share: next } : it)))
                            refreshNotifications()
                          }}
                        />
                      )
                    }
                    if (row.kind === 'report') {
                      return (
                        <ThreadReport
                          key={row.key}
                          report={row.report}
                          onOpen={openReport}
                        />
                      )
                    }
                    const mine = row.message.sender_id === profile?.id
                    // Run corners from the data (utils/coachThread), never
                    // from selectors: a receipt can sit inside a run.
                    const cls = `ct-bubble${mine ? ' is-mine' : ''}${row.cont ? ' bubble-join-prev' : ''}${row.joinsNext ? ' bubble-join-next' : ''}`
                    return (
                      <Fragment key={row.key}>
                        <div className={cls}>
                          <p className="ct-bubble-body">{row.message.content}</p>
                        </div>
                        {/* OUTSIDE the bubble: the receipt is the system
                            speaking, not the sender, and inside it the line
                            rendered as part of what you wrote. It sits on the
                            LAST thing you sent and nowhere else, which is where
                            it answers the only question it can: did that land.
                            Absent when unread, rather than a "Delivered" we do
                            not actually track. */}
                        {row.key === lastMineRead && (
                          <p className="ct-receipt">Read {relativeTime(row.message.read_at)}</p>
                        )}
                      </Fragment>
                    )
                  })}
                </>
              )}
              <div ref={endRef} />
            </div>
            <div
              ref={composerRef}
              className={`ct-compose${sheetUp ? ' is-covered' : ''}`}
              inert={sheetUp ? true : undefined}
            >
              <textarea
                ref={composeRef}
                className="ct-field"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } }}
                onFocus={() => setTyping(true)}
                onBlur={() => setTyping(false)}
                rows={1}
                placeholder={`Message ${coachFirstName || 'your coach'}…`}
                aria-label="Message your coach"
              />
              {/* Not ui/Button: its disabled and loading states fade to 0.6,
                  and on a phone the thread scrolls under this box, so its
                  text would ghost through Send. Opaque muted when empty; the
                  green with a spinner while sending (A9). */}
              <button
                type="button"
                className={`ct-send ds-control${sending ? ' is-sending' : ''}`}
                onClick={send}
                disabled={sending || !draft.trim()}
                aria-busy={sending || undefined}
              >
                {sending && <span className="ct-spinner" aria-hidden="true" />}
                Send
              </button>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* The archive, over the thread rather than instead of it.
          As a route it was a whole page for a list: an 800px column of rows in
          a 1700px window, with the conversation it belongs to thrown away to
          show it. A modal keeps the thread behind it, costs no layout, and
          closes on the backdrop — which is the gesture for "I was just
          looking". The URL still addresses it, so a link to /coach/reports
          opens the thread with the archive up. */}
      {/* This URL always opens the archive, at every width. It was briefly
          suppressed when the rail was up, on the grounds that a dialog over
          the list already on screen is a copy of itself — but the backdrop
          dims the rail, and a reader who asked for "all reports" should get
          all reports rather than a page that appears to ignore them. The rail
          is an ambient index; this is the answer to a request. */}
      {/* On a phone the list is PUSHED, not raised: "All reports ›" carries a
          chevron, and a chevron opens a page that slides in from the right
          (components/PushPanel). A sheet rising from the bottom is what a
          report does, and what the list did, against its own chevron. */}
      {phone && !archiveOpen ? (
        <PushPanel id="push-reports" open={sheetArchive} title="Reports" backLabel="Coach" onBack={closeSheet} under=".coach-main">
          <ReportArchive profile={profile} onOpen={openReport} />
        </PushPanel>
      ) : (
        <Modal open={archiveOpen || sheetArchive} title="Reports" onClose={archiveOpen ? () => navigate('/coach') : closeSheet} maxWidth={560} sheet>
          <ReportArchive profile={profile} onOpen={archiveOpen ? undefined : openReport} />
        </Modal>
      )}

      {/* The report itself, as a sheet, wherever there is no rail to show it
          in. On a phone it rises from the bottom edge, as the notifications
          do (Modal's `sheet`). A report opened from a phone used to replace
          the whole screen with a page of its own; now it arrives over the
          conversation it belongs to, the same way the archive does, and
          closing it puts you back where you were rather than at a route.

          Closing walks HISTORY rather than routing to a fixed place, because
          there are two ways in — a card in the thread and a row in the archive
          — and only history knows which. `location.key === 'default'` means
          this view IS the first entry (a deep link from a notification), where
          there is nothing to go back to, so that falls through to the thread. */}
      {/* A report on a phone is a pushed page, like the list: a card or a row
          with a chevron opens its page from the right. Back names where it
          goes, the list it was opened from or the conversation. Wider screens
          keep the sheet below. */}
      {phone && (
        <PushPanel
          open={pushedReport}
          label="Report"
          backLabel={sheetArchive ? 'Reports' : 'Coach'}
          onBack={sheetReportId ? closeSheet : () => (location.key === 'default' ? navigate('/coach') : navigate(-1))}
          under={sheetArchive ? '#push-reports' : '.coach-main'}
        >
          <ReportReader inModal pushed reportId={currentReportId || lastReportId || undefined} sender={coach} onStep={(id) => navigate(reportUrl(id), { replace: true })} />
        </PushPanel>
      )}
      <Modal
        open={((Boolean(reportId) && !railed) || Boolean(sheetReportId)) && !pushedReport}
        title="Report"
        onClose={sheetReportId ? closeSheet : () => (location.key === 'default' ? navigate('/coach') : navigate(-1))}
        maxWidth={560}
        sheet
        tall
      >
        <ReportReader
          inModal
          reportId={currentReportId || lastReportId || undefined}
          sender={coach}
          onStep={sheetReportId ? (id) => navigate(reportUrl(id), { replace: true }) : undefined}
        />
      </Modal>
    </div>
  )
}
