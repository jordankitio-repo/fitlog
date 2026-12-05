import {
  AppScreen, Av, EMPTY, KIcon, Logo, MailBanner, NutritionEmpty, NutritionMeals, StatusBar, Status, TodayTop,
} from './mockKit'

// The drawn screens for the four feature pages' two-sided flows (job #9,
// ux.md §3), each drawn after the real screen (docs/features/true-to-ui/
// reference). The Phone is a whole iPhone screen of the client's app
// (mockKit.jsx). The Desk is the coach's app in a browser window: DuoFlow
// draws the window and the app's top bar; each Desk draws the page under it
// (.lp-x-page) and any dialog over it (scrim + .lp-x-modal cover the top bar
// too, as the app's Modal does). Every string comes from `featureMocks` in
// featurePagesContent.js, where app strings carry their `// source:` line and
// the rest is sample data.
//
// Beats are declared, not timed: `data-on="aK"` shows an element once the
// flow reaches step K (`go` = once it starts), `data-off="aK"` hides it from
// step K, `data-press="sK"` presses it during step K, and `--d` is the delay
// within the step. featurePage.css turns those into opacity/transform
// transitions. Founder rules hold inside the mocks: status is plain coloured
// text, weight change is a grey arrow and an amount, no data card carries a
// sentence, the report body is neutral bars (never model prose), the real
// Logo only.

const d = (ms) => ({ '--d': `${ms}ms` })

function Bars({ widths }) {
  return widths.map((w, i) => <span key={i} className="lp-x-barline" style={{ width: `${w}%` }} />)
}

// The desktop modal (Modal.jsx): centred in the window over a dimmed,
// blurred backdrop, 16px clear of its edges, as wide as its maxWidth allows
// (`w`) and at most 85% of the window's height, the body clipped below that
// (it scrolls in the app). Title, close X, a rule, then the body. The beats
// (data-on / data-off) ride on the centring box, so the dialog's own
// position is never a transform.
function DModal({ title, w, sheet = false, children, className = '', ...rest }) {
  return (
    <div className="lp-x-mpos" {...rest}>
      <div className={`lp-x-modal${sheet ? ' is-sheet' : ''} ${className}`} style={{ '--mw': `${w}px` }}>
        <p className="lp-x-mh"><b>{title}</b><KIcon name="x" size={16} /></p>
        <div className="lp-x-mbody">{children}</div>
      </div>
    </div>
  )
}

// One row of the desktop roster table (CoachDashboard.jsx:786-971): client,
// status, the two check-in cells, then Nudge, message, more and a chevron.
function DeskRow({ m, r, children, className = '', style }) {
  return (
    <div className={`lp-x-row lp-x-rgrid ${className}`} style={style}>
      <span className="lp-x-who"><Av initials={r.initials} size="sm" /><span className="lp-m-name">{r.name}</span></span>
      {children[0]}
      <span className="lp-x-cells">
        <span className="lp-x-cell"><span>{m.adherence}</span><b>{r.a}/10</b></span>
        <span className="lp-x-cell"><span>{m.energy}</span><b>{r.e}/10</b></span>
      </span>
      <span className="lp-x-acts">
        {children[1]}
        <span className="lp-x-ib"><KIcon name="message" size={13} /></span>
        <span className="lp-x-ib"><KIcon name="more" size={14} /></span>
        <KIcon name="right" size={13} className="lp-x-chev" />
      </span>
    </div>
  )
}

function DeskThead({ m }) {
  return (
    <div className="lp-x-thead lp-x-rgrid">
      <span>{m.cols[0]}</span><span>{m.cols[1]} <KIcon name="down" size={10} sw={2} /></span><span>{m.cols[2]}</span><span />
    </div>
  )
}

// ── who-needs-you-today ────────────────────────────────────────────────────
// Gia's Today: breakfast goes in on day 1; two days later nothing is logged.
export function AttentionPhone({ m }) {
  return (
    <div className="lp-x-stack is-full">
      <div className="lp-x-layer" data-off="a1">
        <AppScreen initials="GF" badge="1" role="client" tab="Today">
          <TodayTop m={m.logged} />
          <NutritionMeals m={m.logged} meals={m.logged.meals} beat={() => ({ 'data-on': 'go', style: d(400) })} />
        </AppScreen>
      </div>
      <div className="lp-x-layer" data-on="a1">
        <AppScreen initials="GF" badge="1" role="client" tab="Today">
          <TodayTop m={m.empty} />
          <NutritionEmpty m={m.empty} />
        </AppScreen>
      </div>
    </div>
  )
}

export function AttentionDesk({ m, step }) {
  const order = m.order[step]
  return (
    <div className="lp-x-page">
      <div className="lp-x-viewrow">
        <span className="lp-x-dim">{m.view}</span>
        {m.chips.map((c, i) => <span key={c} className={`lp-x-chip${i ? '' : ' is-on'}`}>{c}</span>)}
        <span className="lp-x-search"><KIcon name="search" size={12} />{m.search}</span>
      </div>
      <div className="lp-x-table">
        <DeskThead m={m} />
        <div className="lp-x-rows" style={{ height: 5 * 44 }}>
          {Object.entries(m.rows).map(([id, r]) => {
            const gia = id === 'GF'
            return (
              <DeskRow key={id} m={m} r={{ ...r, initials: id }} className={gia ? 'is-gia' : ''} style={{ '--y': order.indexOf(id) }}>
                {gia ? (
                  <span className="lp-x-swap">
                    <span className="lp-x-cut" data-off="a1" style={{ '--d2': '300ms' }}><Status tone={m.gia[0].tone}>{m.gia[0].status}</Status></span>
                    <span className="lp-x-cut" data-on="a1" data-off="a2" style={{ ...d(300), '--d2': '300ms' }}><Status tone={m.gia[1].tone}>{m.gia[1].status}</Status></span>
                    <span className="lp-x-cut" data-on="a2" style={d(300)}><Status tone={m.gia[2].tone}>{m.gia[2].status}</Status></span>
                  </span>
                ) : <Status tone={r.tone}>{r.status}</Status>}
                {gia ? <span className="lp-x-btn is-line" data-on="a1" style={d(700)}>{m.nudge}</span> : null}
              </DeskRow>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ── check-ins ──────────────────────────────────────────────────────────────
// The client's weekly check-in (Dashboard.jsx:1358-1481), inside its card on
// the Progress tab. The rating control is the app's range slider.
function Slider({ label, values, delay }) {
  const [from, to] = values
  return (
    <div className="lp-x-q">
      <p className="lp-x-qlabel">
        {label}{' '}
        <span className="lp-x-qval lp-x-swap">
          <span data-off="go" className="lp-x-cut" style={{ '--d2': `${delay + 600}ms` }}>{from}/10</span>
          <span data-on="go" className="lp-x-cut" style={d(delay + 600)}>{to}/10</span>
        </span>
      </p>
      <span className="lp-x-track">
        <span className="lp-x-clip">
          <span className="lp-x-knobwrap" style={{ '--from': from, '--to': to, ...d(delay) }}><span className="lp-x-fill" /></span>
        </span>
        <span className="lp-x-knobwrap" style={{ '--from': from, '--to': to, ...d(delay) }}><span className="lp-x-knob" /></span>
      </span>
    </div>
  )
}

const STREAK_MARK = ['streakLeaf', 'streakTree', null]

export function CheckinsPhone({ m }) {
  return (
    <AppScreen initials="AL" badge="4" role="client" tab="Progress" y={m.formScroll}>
      <p className="lp-k-h1">{m.progress}</p>
      {/* Current run gets the leaf, the longest run the tree, the tally none
          (Dashboard.jsx:1268-1293); the sub-line sits under Current only. */}
      <div className="lp-k-streak">
        {m.streak.map(([k, v], i) => (
          <span key={k}>
            <span className="lp-k-slabel">{k}</span>
            <span className="lp-k-sval">{STREAK_MARK[i] && <KIcon name={STREAK_MARK[i]} size={18} sw={2} />}{v}<i>{m.days}</i></span>
            <span className="lp-k-ssub">{i ? '' : m.streakSub}</span>
          </span>
        ))}
      </div>
      <div className="lp-k-card lp-k-form">
        <p className="lp-k-h2 lp-k-h2row is-sm">{m.formTitle}<KIcon name="down" size={16} /></p>
        <Slider label={m.adherenceQ} values={m.adherence} delay={300} />
        <Slider label={m.energyQ} values={m.energy} delay={1000} />
        <p className="lp-x-qlabel">{m.obstaclesQ}</p>
        <p className="lp-k-input is-area">
          <span className="lp-x-ph" data-off="go" style={{ '--d2': '1600ms' }}>{m.obstaclesPh}</span>
          <span data-on="go" style={d(1600)}>{m.obstacles}</span>
        </p>
        <p className="lp-x-qlabel">{m.notesQ}</p>
        <p className="lp-k-input is-area is-short" />
        <div className="lp-x-swapbox">
          <span className="lp-k-btn is-primary is-full" data-press="s1" data-off="a1" style={{ ...d(200), '--d2': '500ms' }}>{m.submit}</span>
          <p className="lp-x-ok" data-on="a1" style={d(500)}><KIcon name="check" size={16} sw={2} />{m.submitted}</p>
        </div>
      </div>
    </AppScreen>
  )
}

export function CheckinsDesk({ m }) {
  return (
    <>
      <div className="lp-x-page is-col">
        <p className="lp-x-back"><KIcon name="left" size={12} sw={2} />{m.queueBack}</p>
        <p className="lp-x-h">{m.queueTitle}</p>
        <p className="lp-x-sub lp-x-swap">
          <span className="lp-x-cut" data-off="a1" style={{ '--d2': '1000ms' }}>{m.waiting[0]}</span>
          <span className="lp-x-cut" data-on="a1" style={d(1000)}>{m.waiting[1]}</span>
        </p>
        <div className="lp-x-queue">
          {m.queue.map((q) => (
            <div key={q.name} className="lp-x-qrow">
              <Av initials={q.initials} size="md" />
              <span className="lp-x-qwho"><span><span className="lp-m-name">{q.name}</span> <span className="lp-x-dim">{q.when}</span></span><span className="lp-x-dim">{q.preview}</span></span>
              <KIcon name="right" size={13} />
            </div>
          ))}
          <div className="lp-x-qrow" data-on="a1" style={d(1000)}>
            <Av initials={m.ava.initials} size="md" />
            <span className="lp-x-qwho"><span><span className="lp-m-name">{m.ava.name}</span> <span className="lp-x-dim">{m.ava.when}</span></span><span className="lp-x-dim">{m.obstacles}</span></span>
            <KIcon name="right" size={13} />
          </div>
        </div>
      </div>
      <div className="lp-x-scrim" data-on="a1" style={d(1800)} />
      <div className="lp-x-stack lp-x-mstack" data-on="a1" style={d(1800)}>
        <DModal title={m.ava.name} w={640} className="is-review" data-off="a2">
          <p className="lp-x-navrow"><span className="lp-x-btn is-line"><KIcon name="left" size={11} sw={2} />{m.allCheckins}</span><span className="lp-x-btn is-line">{m.openRecord}<KIcon name="right" size={11} sw={2} /></span></p>
          <p className="lp-x-dim">{m.weekOf}</p>
          <div className="lp-x-week">
            {m.week.map((c) => (
              <span key={c.label} className="lp-x-cell is-stat"><span>{c.label}</span><b>{c.value}</b><i>{c.sub}</i></span>
            ))}
          </div>
          <div className="lp-x-rates">{m.ratings.map(([k, v]) => <span key={k}><span>{k}</span><b>{v}<i>/10</i></b></span>)}</div>
          <p className="lp-x-caps">{m.obstaclesLabel}</p>
          <p className="lp-x-text">{m.obstacles}</p>
          <p className="lp-x-area">{m.comment}</p>
          <span className="lp-x-btn">{m.markReviewed}</span>
        </DModal>
        {/* CheckinCompare.jsx:84-116: the two pickers, the ratings (bold),
            the week's cells as value and sub on one line, then each text
            answer either check-in has, Before under Before. */}
        <DModal title={m.compareTitle} w={640} sheet className="is-compare" data-on="a2">
          <div className="lp-x-cmp lp-x-pick"><span /><span><i>{m.before}</i><b className="lp-x-sel">{m.dates[0]}<KIcon name="down" size={10} sw={2} /></b></span><span><i>{m.after}</i><b className="lp-x-sel">{m.dates[1]}<KIcon name="down" size={10} sw={2} /></b></span></div>
          <div>
            {m.compare.map(([k, a, b, strong], i) => (
              <div key={k} className={`lp-x-cmp${strong ? ' is-strong' : ''}`} data-on="a2" style={d(150 + i * 80)}><span>{k}</span><b>{a}</b><b>{b}</b></div>
            ))}
          </div>
          {m.compareTexts.map(([k, a, b], i) => (
            <div key={k} className="lp-x-cmptext" data-on="a2" style={d(650 + i * 80)}>
              <p className="lp-x-caps is-dim">{k}</p>
              <p className="lp-x-cmp is-text"><span /><span>{a}</span><span className={b ? undefined : 'is-none'}>{b || EMPTY}</span></p>
            </div>
          ))}
        </DModal>
      </div>
    </>
  )
}

// ── weekly-report ──────────────────────────────────────────────────────────
// Tom's Today fills over the week; then his Reports list (Reports.jsx) with
// the coach's report on top, unread.
export function ReportPhone({ m }) {
  return (
    <div className="lp-x-stack is-full">
      <div className="lp-x-layer" data-off="a3">
        <AppScreen initials="TB" badge="1" role="client" tab="Today">
          <TodayTop m={m.todayM} />
          <NutritionMeals m={m.todayM} meals={m.todayM.meals} beat={(i) => ({ 'data-on': 'go', style: d(200 + i * 500) })} />
        </AppScreen>
      </div>
      <div className="lp-x-layer" data-on="a3">
        <AppScreen initials="TB" badge="1" role="client" tab="Coach">
          <p className="lp-k-backlink"><KIcon name="left" size={20} sw={2} />{m.reportsBack}</p>
          <p className="lp-k-h1">{m.reportsTitle}</p>
          {m.reports.map((g) => (
            <div key={g.month} className="lp-k-repgroup">
              <p className="lp-k-cap">{g.month}</p>
              {g.rows.map((r, i) => (
                <div key={r.when} className="lp-k-reprow" {...(r.unread ? { 'data-on': 'a3', style: d(300) } : {})}>
                  <span>
                    <b>{r.when}</b>{r.unread && <span className="lp-k-unread"> {m.unread}</span>}
                    <Bars widths={i % 2 ? [90, 54] : [96, 72]} />
                  </span>
                  <KIcon name="right" size={16} />
                </div>
              ))}
            </div>
          ))}
        </AppScreen>
      </div>
    </div>
  )
}

// The top of the record: header, day stepper, the Stats card.
function RecordTop({ m }) {
  return (
    <>
      <div className="lp-x-rechead">
        <Av initials="TB" size="lg" />
        <span><b>{m.client}</b><span className="lp-x-dim">{m.email}</span><span className="lp-x-dim">{m.since}</span></span>
      </div>
      <p className="lp-x-stepper"><span className="lp-x-ib"><KIcon name="left" size={11} sw={2} /></span><span className="lp-x-btn is-line">{m.day}</span><span className="lp-x-ib"><KIcon name="right" size={11} sw={2} /></span></p>
      <div className="lp-x-card">
        <p className="lp-x-cardh">{m.statsTitle}<KIcon name="down" size={12} /></p>
        <div className="lp-x-stats">
          {m.stats.map((st) => (
            <span key={st.label} className="lp-x-stat"><span>{st.label}</span><b>{st.value}</b><i>{st.sub}</i>
              <span className="lp-x-sbar"><span className={`lp-k-mfill is-${st.metric}`} style={{ '--pct': st.pct }} /></span>
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

// The coach's client record on a desktop (ClientView.jsx): section rail on the
// left, the record in the middle, the side panel on the right. Weekly report
// (side panel) drafts into the Groundwork card, which scrolls into view.
export function ReportDesk({ m }) {
  return (
    <>
      <div className="lp-x-page lp-x-record">
        <div className="lp-x-rail">
          <p className="lp-x-back"><KIcon name="left" size={12} sw={2} />{m.back}</p>
          <p className="lp-x-railcap">{m.thisClient}</p>
          {m.sections.map(([s, icon], i) => <p key={s} className={`lp-x-railitem${i ? '' : ' is-on'}`}><KIcon name={icon} size={13} />{s}</p>)}
          {/* The rail's foot (ClientView.jsx:2573-2610): Daily targets, then
              Coaching pinned under a rule. The rail scrolls in the app; in a
              window this short the foot sits below its fold, as here. */}
          <p className="lp-x-railcap is-foot">{m.railTargets}</p>
          {m.railTargetRows.map(([k, v]) => <p key={k} className="lp-x-railstat"><span>{k}</span><span>{v}</span></p>)}
          <p className="lp-x-railitem is-pin"><KIcon name="coaching" size={13} />{m.coaching}</p>
        </div>
        <div className="lp-x-main">
          <div className="lp-x-layer" data-off="a1" style={{ '--d2': '1300ms' }}><RecordTop m={m} /></div>
          {/* Sent: the draft is cleared and the Groundwork card closes
              (ClientView.jsx:1810, :3258), so the record is back as it was,
              under the toast. */}
          <div className="lp-x-layer" data-on="a2" style={d(2150)}><RecordTop m={m} /></div>
          <div className="lp-x-layer lp-x-gw" data-on="a1" data-off="a2" style={{ ...d(1300), '--d2': '2150ms' }}>
            <p className="lp-x-cardh">{m.groundwork}<KIcon name="down" size={12} /></p>
            <div className="lp-x-gwin">
              <p className="lp-x-cap">{m.subjectLabel}</p>
              <p className="lp-x-input">{m.subject}</p>
              <div className="lp-x-stack lp-x-body">
                {/* --d2 restated: the Groundwork card's own (its exit after
                    Send) would otherwise be inherited here. */}
                <div className="lp-x-layer" data-off="a2" style={{ '--d2': '0ms' }}>
                  <p className="lp-x-cap">{m.asSeen}</p>
                  <div className="lp-x-prev">
                    {m.sections2.map((sec, i) => (
                      <div key={sec} className="lp-x-sec"><span className="lp-x-caps">{sec}</span><Bars widths={[i ? 80 : 94]} /></div>
                    ))}
                  </div>
                </div>
                <div className="lp-x-layer lp-x-area is-md" data-on="a2" style={d(0)}>
                  {m.sections2.map((sec, i) => (
                    <div key={sec} className="lp-x-mdsec">
                      <Bars widths={[34]} />
                      {i === 0 && (
                        <p className="lp-x-coach">
                          {m.coachLine.split(' ').map((w, k) => <span key={k} data-on="a2" style={d(300 + k * 80)}>{w} </span>)}
                        </p>
                      )}
                      <Bars widths={[i ? 70 : 88]} />
                    </div>
                  ))}
                </div>
              </div>
              <p className="lp-x-actions">
                <span className="lp-x-btn" data-press="s2" style={d(2000)}>{m.send}</span>
                <span className="lp-x-btn is-line lp-x-swap">
                  <span className="lp-x-cut" data-off="a2" style={{ '--d2': '0ms' }}>{m.edit}</span>
                  <span className="lp-x-cut" data-on="a2" style={d(0)}>{m.preview}</span>
                </span>
                <span className="lp-x-btn is-muted">{m.discard}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="lp-x-side">
          <div className="lp-x-card is-side">
            <p className="lp-x-big"><b className="is-amber">{m.hit[0]}</b><i>/{m.hit[1]}</i></p>
            <p className="lp-x-dim">{m.hitLabel}</p>
            <Status tone="amber">{m.status}</Status>
            {m.hitRows.map(([k, v, p]) => (
              <p key={k} className="lp-x-hitrow"><span>{k}</span><span className="lp-x-sbar"><span className="lp-k-mfill is-grey" style={{ '--pct': p }} /></span><b>{v}</b></p>
            ))}
          </div>
          <p className="lp-x-tools">
            <span className="lp-x-btn is-line is-tool"><span className="is-prep"><KIcon name="prep" size={12} sw={2} /></span>{m.prep}</span>
            <span className="lp-x-btn is-line is-tool" data-press="s1" style={d(200)}>
              <span className="lp-x-swap">
                <span className="is-report lp-x-repico"><KIcon name="report" size={12} sw={2} /></span>
                <span className="lp-x-spinwrap"><span className="lp-x-spin" /></span>
              </span>
              {m.report}
            </span>
          </p>
          <span className="lp-x-btn is-line is-wide"><KIcon name="message" size={12} />{m.message}</span>
        </div>
      </div>
      <p className="lp-k-toast lp-x-toast" data-on="a2" style={d(2200)}>{m.toast}</p>
    </>
  )
}

// ── switch ─────────────────────────────────────────────────────────────────
// Sam's phone: the invite email lands on the lock screen; the link opens the
// Join page in Safari; after accepting, the app's Today with the coach's
// targets and nothing logged.
export function SwitchPhone({ m }) {
  return (
    <div className="lp-x-stack is-full">
      <div className="lp-x-layer lp-ios-lock" data-off="a1">
        <p className="lp-ios-date">{m.lockDate}</p>
        <p className="lp-ios-clock">9:41</p>
        <MailBanner from={m.emailFrom} subject={m.invited} preview={m.emailPreview} when={m.emailWhen} className="is-lock" style={d(2700)} data-on="go" />
        <span className="lp-ios-lockbtn is-l"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M8 2h8v5l-2 3v12h-4V10L8 7z" /></svg></span>
        <span className="lp-ios-lockbtn is-r"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg></span>
        <StatusBar lock />
      </div>
      <div className="lp-x-layer lp-ios-safari" data-on="a1" data-off="a2">
        <div className="lp-k-join">
          <Logo size={40} />
          <p className="lp-k-joinh">{m.invited}</p>
          <p className="lp-k-muted is-lg">{m.joinBlurb}</p>
          <p className="lp-k-muted is-lg">{m.yourEmail} <b>{m.sam.email}</b></p>
          <p className="lp-k-muted">{m.safariLine}</p>
          <p className="lp-k-input is-name">
            <span className="lp-x-ph" data-off="a1" style={{ '--d2': '400ms' }}>{m.namePlaceholder}</span>
            <span data-on="a1" style={d(400)}>{m.sam.name}</span>
          </p>
          <span className="lp-k-btn is-primary is-full is-tall" data-press="s1" style={d(1800)}>{m.accept}</span>
          {/* The consent line under Accept invite (Join.jsx:350-355). */}
          <p className="lp-k-consent">{m.consent[0]}<u>{m.consent[1]}</u>{m.consent[2]}<u>{m.consent[3]}</u>{m.consent[4]}</p>
        </div>
        <div className="lp-ios-sbar">
          <p className="lp-ios-urlpill"><span className="lp-ios-aa"><small>A</small>A</span><span>{m.url}</span><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" /></svg></p>
          <p className="lp-ios-tools">
            <KIcon name="left" size={22} sw={2} />
            <KIcon name="right" size={22} sw={2} className="is-off" />
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 9H6v12h12V9h-2M12 3v12M8 7l4-4 4 4" /></svg>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 6c-2-1.5-5-2-8-2v15c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v15" /></svg>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="7" width="13" height="13" rx="2.5" /><path d="M8 4h10.5A2.5 2.5 0 0 1 21 6.5V17" /></svg>
          </p>
        </div>
        <StatusBar />
      </div>
      <div className="lp-x-layer" data-on="a2">
        <AppScreen initials="SO" role="client" tab="Today" y={m.todayM.scroll}>
          <TodayTop m={m.todayM} />
          <NutritionEmpty m={m.todayM} first />
        </AppScreen>
      </div>
    </div>
  )
}

// One roster row at the bottom of the Clients page.
function SRow({ r, className = '', ...rest }) {
  return (
    <div className={`lp-x-srow ${className}`} {...rest}>
      <span className="lp-x-who"><Av initials={r.initials} size="sm" /><span className="lp-m-name">{r.name}</span></span>
      <Status tone={r.tone}>{r.status}</Status>
      <span className="lp-x-acts"><span className="lp-x-ib"><KIcon name="message" size={13} /></span><span className="lp-x-ib"><KIcon name="more" size={14} /></span><KIcon name="right" size={13} className="lp-x-chev" /></span>
    </div>
  )
}

// The bottom of the coach's Clients page: the last rows of the list, then the
// Invite a client card with Not joined yet (CoachDashboard.jsx:1071-1143).
// The Invite a list dialog (InviteListSheet.jsx) runs over it first.
export function SwitchDesk({ m }) {
  return (
    <>
      <div className="lp-x-page is-bottom">
        {/* The list sorts by grade, red first, then grey (TONE_RANK,
            attentionLevel.js:57), so Sam's grey "Joined today" row goes in
            under the last red client, right above Tom. The list is anchored to
            the bottom of the window, so the rows above Sam's move up by one
            (transform only) and his row fades in where Dan's was. */}
        <div className="lp-x-table">
          <div className="lp-x-roster">
            {m.above.map((r) => <SRow key={r.name} r={r} className="lp-x-above" />)}
            <SRow r={m.sam} className="is-sam" data-on="a2" style={d(500)} />
            {m.roster.map((r) => <SRow key={r.name} r={r} />)}
          </div>
        </div>
        <div className="lp-x-card lp-x-invite">
          <p className="lp-x-cardh is-plain">{m.inviteTitle}</p>
          <p className="lp-x-invrow"><span className="lp-x-input is-ph">{m.emailPh}</span><span className="lp-x-btn">{m.sendInvite}</span></p>
          <p><span className="lp-x-btn is-muted">{m.inviteList}</span></p>
          <div data-on="a1" style={d(1400)}>
            <p className="lp-x-caps is-dim lp-x-swap">
              <span className="lp-x-cut" data-off="a2" style={{ '--d2': '200ms' }}>{m.notJoined} · {m.pending.length}</span>
              <span className="lp-x-cut" data-on="a2" style={d(200)}>{m.notJoined} · {m.pending.length - 1}</span>
            </p>
            {m.pending.map(([name, line], i) => (
              <div key={name} className="lp-x-pend" data-off={i === m.pending.length - 1 ? 'a2' : undefined} style={{ '--d2': '0ms' }}>
                <span><span className="lp-m-name">{name}</span><span className="lp-x-dim">{line}</span></span>
                <span className="lp-x-pbtns"><span className="lp-x-btn is-muted">{m.copyLink}</span><span className="lp-x-btn is-line">{m.resend}</span><span className="lp-x-btn is-muted">{m.del}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="lp-x-scrim" data-off="a1" style={{ '--d2': '1400ms' }} />
      <div className="lp-x-stack lp-x-mstack" data-off="a1" style={{ '--d2': '1400ms' }}>
        <div className="lp-x-layer" data-off="a1">
          <DModal title={m.sheetTitle} w={560} sheet className="is-paste" data-off="go" style={{ '--d2': '1400ms' }}>
            <p className="lp-x-dim">{m.instructions}</p>
            <div className="lp-x-paste">
              {m.pasted.map((ln, i) => <span key={ln} data-on="go" style={d(200 + i * 300)}>{ln}</span>)}
            </div>
            <p className="lp-x-csv"><span className="lp-x-btn is-muted">{m.csvButton}</span><span className="lp-x-dim">{m.template}</span></p>
            <p><span className="lp-x-btn" data-press="s0" style={d(1200)}>{m.checkButton}</span></p>
          </DModal>
          <DModal title={m.reviewTitle} w={560} sheet className="is-check" data-on="go" style={d(1400)}>
            <p className="lp-x-text">{m.ready}</p>
            {m.review.map(([name, email, plan], i) => (
              <p key={name} className="lp-x-rv" data-on="go" style={d(1400 + i * 150)}>
                <span className="lp-m-name">{name}</span><span className="lp-x-dim">{email}</span><span className="lp-x-dim">{plan}</span><span className="lp-x-dim">{m.readyRow}</span>
              </p>
            ))}
            <p className="lp-x-csv"><span className="lp-x-btn" data-press="s0" style={d(2400)}>{m.sendButton}</span><span className="lp-x-btn is-muted">{m.back}</span></p>
          </DModal>
        </div>
        <DModal title={m.doneTitle} w={560} sheet className="is-done" data-on="a1">
          <p className="lp-x-text">{m.doneLine}</p>
          <p className="lp-x-dim">{m.doneNote}</p>
          <p><span className="lp-x-btn">{m.done}</span></p>
        </DModal>
      </div>
    </>
  )
}
