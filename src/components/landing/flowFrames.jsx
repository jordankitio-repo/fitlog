import {
  AppScreen, Av, Btn, EMPTY, KIcon, MailBanner, NutritionEmpty, NutritionMeals, Sheet, StatusBar, Status, TodayTop,
} from './mockKit'

// The drawn phone screens for the two landing flow demos, each one a whole
// iPhone screen of the real app (mockKit.jsx): Flow A is the coach's Clients
// tab, Hugo's record, the nudge toast, then Hugo's own phone; Flow B is the
// Invite a list sheet over the Clients tab, then Maya's Today. Every string
// comes from `mock` in landingContent.js (app strings carry their source
// line there; names and numbers are sample data).
//
// Each frame is told whether it is `live` (on screen, or held behind the
// result on wide screens). Its inner motion is CSS that starts when `is-live`
// lands, so the engine needs one timer per frame and nothing else. Only
// opacity and transform move.
//
// Founder rules, inside the mocks too: status is plain coloured text (no pill,
// no dot); data cards are figures only, no sentences; weight change is a grey
// arrow plus the amount; the real Logo, never a stand-in.

// The Clients tab (CoachDashboard.jsx, phone): title and Invite, the summary
// tiles, the check-ins button, the lens bar (view chips, then search and the
// sort direction), then the list card. The Get set up card is hidden (its
// Hide button), as a coach past setup has it; the lens bar never is.
function RosterPage({ m, pressRow = -1, nudgeRow = -1 }) {
  return (
    <>
      <div className="lp-k-titlerow">
        <p className="lp-k-h1">{m.rosterTitle}</p>
        <Btn><KIcon name="plus" size={15} sw={2} />{m.invite}</Btn>
      </div>
      <div className="lp-k-sum">
        {m.summary.map(([label, value, tone]) => (
          <div key={label} className="lp-k-card lp-k-stile"><span>{label}</span><b className={`is-${tone}`}>{value}</b></div>
        ))}
        <div className="lp-k-card lp-k-stile is-wide"><span>{m.checkedIn[0]}</span><b>{m.checkedIn[1]}<i>/{m.checkedIn[2]}</i></b></div>
      </div>
      <Btn kind="primary" className="is-full is-round">{m.toReview}<KIcon name="right" size={14} sw={2} /></Btn>
      <div className="lp-k-lens">
        <span className="lp-k-chips">
          {m.chips.map((c, i) => <span key={c} className={`lp-k-chip${i ? '' : ' is-on'}`}>{c}</span>)}
        </span>
        <span className="lp-k-search"><KIcon name="search" size={15} />{m.search}</span>
        <span className="lp-k-sort">{m.sort}<KIcon name="down" size={13} sw={2.5} /></span>
      </div>
      <div className="lp-k-card lp-k-list">
        {m.roster.map((r, i) => (
          <div key={r.name} className={`lp-k-row${i === pressRow ? ' is-tap' : ''}`}>
            <Av initials={r.initials} size="lg" />
            <span className="lp-k-who">
              <b>{r.name}</b>
              <Status tone={r.tone}>{r.status}</Status>
              {r.meta.map((t) => <span key={t} className="lp-k-meta">{t}</span>)}
            </span>
            {r.nudge ? <Btn className={`lp-k-nudge${i === nudgeRow ? ' is-press' : ''}`}>{m.nudge}</Btn> : <span />}
            <KIcon name="more" size={20} className="lp-k-dots" />
          </div>
        ))}
      </div>
    </>
  )
}

export function Roster({ m, pressRow, nudgeRow, over, status, className }) {
  return (
    <AppScreen initials={m.coachInitials} badge="9+" role="coach" tab="Clients" over={over} status={status} className={className}>
      <RosterPage m={m} pressRow={pressRow} nudgeRow={nudgeRow} />
    </AppScreen>
  )
}

// ── Flow A: Spot, see why, act ─────────────────────────────────────────────
// Hugo's record on a phone (ClientView.jsx): the header block with the
// status line, Nudge to log, then this week's check-in card.
export function SpotRecord({ m }) {
  const r = m.record
  return (
    <AppScreen
      initials={m.coachInitials} badge="9+" role="coach" tab="Clients" pageClass="lp-k-recscroll"
      over={<span className="lp-k-fab"><KIcon name="message" size={24} sw={2} /></span>}
    >
      <div className="lp-k-rec">
        <Av initials="HB" size="xl" />
        <span className="lp-k-rec-who">
          <b>{r.name}</b>
          <span>{r.since}</span>
          <span>{r.history}</span>
          <Status tone="red">{r.status}</Status>
        </span>
        <KIcon name="more" size={20} className="lp-k-rec-more" />
      </div>
      <Btn className="lp-k-ntl"><KIcon name="bell" size={16} />{r.nudgeToLog}</Btn>
      <div className="lp-k-card lp-k-ci">
        <p className="lp-k-ci-h"><b>{r.ciTitle}</b><span className="lp-k-new">{r.ciNew}</span><KIcon name="more" size={20} /></p>
        <p className="lp-k-sub">{r.week}</p>
        <div className="lp-k-cells">
          {r.cells.map(([k, v, u]) => <span key={k}><span>{k}</span><b>{v ?? EMPTY}</b>{u && <i>{u}</i>}</span>)}
        </div>
        <div className="lp-k-rates">
          {r.ratings.map(([k, v]) => <span key={k}><span>{k}</span><b>{v}<i>/10</i></b></span>)}
        </div>
        <p className="lp-k-caps">{r.notesLabel}</p>
        <p className="lp-k-text">{r.notes}</p>
        <p className="lp-k-input is-area is-ph">{r.comment}</p>
        <p><Btn kind="primary" className="is-sm">{r.markReviewed}</Btn></p>
      </div>
      <div className="lp-k-card lp-k-sec">
        <p className="lp-k-h3">{r.groundwork}</p>
        {r.tools.map(([kind, title, sub]) => (
          <span key={kind} className="lp-k-gwt"><span className={`lp-k-gwi is-${kind}`}><KIcon name={kind} size={20} sw={2} /></span><span><b>{title}</b><span>{sub}</span></span></span>
        ))}
      </div>
      <p className="lp-k-dstep"><span className="lp-k-sq"><KIcon name="left" size={14} sw={2} /></span><Btn className="is-sm">{r.day}</Btn><span className="lp-k-sq"><KIcon name="right" size={14} sw={2} /></span></p>
      <div className="lp-k-card lp-k-sec">
        <p className="lp-k-h3">{r.statsTitle}</p>
        <div className="lp-k-stgrid">
          {r.stats.map((st) => (
            <span key={st.label} className={`lp-k-st${st.wide ? ' is-wide' : ''}`}>
              <span className="lp-k-cap">{st.label}</span>
              <b>{st.value}</b>
              {st.sub.map((t) => <i key={t}>{t}</i>)}
              {st.metric && <span className="lp-k-mbar"><span className={`lp-k-mfill is-${st.metric}`} style={{ '--pct': st.pct }} /></span>}
              {st.wide && <span className="lp-k-spark">{[3, 5, 4, 6, 4, 5, 5, 6].map((y, i) => <i key={i} style={{ '--y': y }} />)}</span>}
            </span>
          ))}
        </div>
      </div>
      <div className="lp-k-card lp-k-sec">
        <p className="lp-k-h3">{r.adherence}</p>
        <p className="lp-k-cap lp-k-capgap">{r.daysLogged}</p>
        <div className="lp-k-adgrid">
          {r.adTiles.map(([k, v, of, sub, tone]) => (
            <span key={k}><span>{k}</span><b className={tone ? `is-${tone}` : undefined}>{v}<i>{of}</i></b>{sub && <em>{sub}</em>}</span>
          ))}
        </div>
        {/* On a phone the Daily / Weekly toggle sits on its own line under
            the title (ComplianceHeatmap.jsx). */}
        <p className="lp-k-cap lp-k-heathead">{r.heatTitle}</p>
        <p className="lp-k-toggle"><b>{r.heatToggle[0]}</b><span>{r.heatToggle[1]}</span></p>
        <div className="lp-k-heat">
          <span className="lp-k-heatm">{r.months.map(([mo, col]) => <i key={mo} style={{ '--c': col }}>{mo}</i>)}</span>
          <span className="lp-k-heatd">{r.weekdays.map((wd, i) => <i key={i}>{wd}</i>)}</span>
          <span className="lp-k-heatg">{[...r.heat].map((c, i) => <i key={i} className={`is-${c}`} />)}</span>
        </div>
        <p className="lp-k-legend">{r.legend.map(([t, c]) => <span key={t}><i className={`is-${c}`} />{t}</span>)}</p>
      </div>
    </AppScreen>
  )
}

// The nudge: Hugo's Nudge button pressed, then the app's toast (Toast.jsx,
// success: dark green, green border and text, lifted clear of the tab bar).
export function SpotNudge({ m }) {
  return <Roster m={m} nudgeRow={0} over={<p className="lp-k-toast">{m.toast}</p>} />
}

// The result: HUGO'S phone (founder, 2026-12-04). His Today behind the
// notifications sheet (NotificationCenter.jsx, the phone's bottom sheet),
// open on the coach's reminder, and the nudge email arriving as an iOS Mail
// banner. Whether the email goes at all is said in the step caption, not on
// the banner.
export function SpotHugo({ m }) {
  const h = m.hugo
  return (
    <div className="lp-m-hugo">
      <AppScreen initials="HB" badge="2" role="client" tab="Today" status={false} className="lp-k-behind">
        <TodayTop m={h.today} />
        <NutritionEmpty m={h.today} />
      </AppScreen>
      <span className="lp-k-scrim" />
      <div className="lp-k-nsheet">
        <p className="lp-k-nsheet-h"><b>{h.panelTitle}</b><span>{h.panelDone}</span></p>
        <div className="lp-k-nrow">
          <Av initials={m.coachInitials} size="md" />
          <span className="lp-m-who">
            <span className="lp-m-alert-title">{h.noticeTitle}</span>
            <span className="lp-m-alert-sub">{h.noticeSub}</span>
          </span>
        </div>
      </div>
      <MailBanner from={h.emailFrom} subject={h.emailSubject} preview={h.emailPreview} when={h.emailWhen} />
      <StatusBar />
    </div>
  )
}

// ── Flow B: Switch in 3 steps ──────────────────────────────────────────────
// InviteListSheet.jsx as the phone's bottom sheet, over the Clients tab.
function OverRoster({ m, children }) {
  return (
    <>
      <Roster m={m} status={false} className="lp-k-behind" />
      <span className="lp-k-scrim" />
      {children}
      <StatusBar />
    </>
  )
}

export function SwitchPaste({ m }) {
  return (
    <OverRoster m={m}>
      <Sheet title={m.sheetTitle}>
        <p className="lp-k-muted">{m.instructions}</p>
        <div className="lp-k-input is-paste">
          {m.pasted.map((ln, i) => <span key={ln} className="lp-m-tline" style={{ '--i': i }}>{ln}</span>)}
        </div>
        <p className="lp-k-btnrow"><Btn kind="muted" className="is-sm">{m.csvButton}</Btn><span className="lp-k-link">{m.template}</span></p>
        <p><Btn kind="primary" className="lp-m-cta is-press-late">{m.checkButton}</Btn></p>
      </Sheet>
    </OverRoster>
  )
}

export function SwitchCheck({ m }) {
  return (
    <OverRoster m={m}>
      <Sheet title={m.reviewTitle} className="is-tall">
        <p className="lp-k-sum1">{m.ready[0]}<span> · {m.ready[1]}</span></p>
        <div>
          {m.rows.map((r, i) => (
            <div key={r.name} className="lp-m-rv lp-k-rv" style={{ '--i': i }}>
              <b>{r.name}</b>
              <span>{r.email}</span>
              {r.plan && <span className="tnum">{r.plan}</span>}
              <span className={r.blocked ? 'is-blocked' : undefined}>{r.status}</span>
            </div>
          ))}
        </div>
        <p className="lp-k-btnrow"><Btn kind="primary" className="lp-m-cta is-press-late">{m.sendButton}</Btn><Btn kind="ghost">{m.back}</Btn></p>
      </Sheet>
    </OverRoster>
  )
}

export function SwitchSend({ m }) {
  return (
    <OverRoster m={m}>
      <Sheet
        title={(
          <span className="lp-m-swap">
            <span className="lp-m-swap-a">{m.sendingTitle}</span>
            <span className="lp-m-swap-b">{m.doneTitle}</span>
          </span>
        )}
      >
        <div className="lp-m-sendbox">
          <div className="lp-m-sending">
            {m.sending.map((t, i) => <span key={t} style={{ '--i': i }}>{t}</span>)}
          </div>
          <div className="lp-m-done">
            <p>{m.doneLine}</p>
            <p className="lp-k-muted">{m.doneNote}</p>
            <p><Btn kind="primary">{m.done}</Btn></p>
          </div>
        </div>
      </Sheet>
    </OverRoster>
  )
}

// The result: Maya's Today (Log.jsx) against the targets the coach pasted,
// scrolled so the whole Nutrition card shows, down to its buttons. Metric
// colours fill the bars only; the numbers stay neutral.
export function SwitchResult({ m }) {
  const t = m.maya
  return (
    <AppScreen initials="MO" role="client" tab="Today" y={t.scroll}>
      <TodayTop m={t} />
      <NutritionMeals m={t} meals={t.meals} tail />
    </AppScreen>
  )
}
