import LpIcon from './icons'

// The drawn phone screens for the two landing flow demos. Every string comes
// from `mock` in landingContent.js (app strings carry their source line there;
// names and numbers are sample data). Drawn in the app's own dark theme with
// the landing's --lp-* tokens only: never the app colour tokens, which flip with the
// OS theme while the landing stays dark.
//
// Each frame is told whether it is `live` (on screen, or held behind the
// result card on wide screens). Its inner motion is CSS transitions and
// keyframes that start when `is-live` lands, so the engine needs one timer per
// frame and nothing else. Only opacity and transform move.
//
// Founder rules, inside the mocks too: status is plain coloured text (no pill,
// no dot); data cards are figures only, no sentences; weight change is a grey
// arrow plus the amount.

function Avatar({ initials }) {
  return <span className="lp-m-av">{initials}</span>
}

export function Roster({ m, pressRow, nudgeRow }) {
  return (
    <div className="lp-m-pad">
      <p className="lp-m-title">{m.rosterTitle}</p>
      <div className="lp-m-list">
        {m.roster.map((r, i) => (
          <div key={r.name} className={`lp-m-row${i === pressRow ? ' is-tap' : ''}`}>
            <Avatar initials={r.initials} />
            <span className="lp-m-who">
              <span className="lp-m-name">{r.name}</span>
              <span className={`lp-m-status is-${r.tone}`}>{r.status}</span>
            </span>
            {r.nudge && (
              <span className={`lp-m-btn${i === nudgeRow ? ' is-press' : ''}`}>{m.nudge}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Flow A: Spot, see why, act ─────────────────────────────────────────────
export function SpotRecord({ m }) {
  const hugo = m.roster[0]
  return (
    <div className="lp-m-pad">
      <p className="lp-m-back"><LpIcon name="chevronLeft" size={14} />{m.back}</p>
      <p className="lp-m-title">{hugo.name}</p>
      <p className={`lp-m-status is-${hugo.tone}`}>{hugo.status}</p>
      <div className="lp-m-stats">
        {m.stats.map((s) => (
          <div key={s.label} className="lp-m-stat">
            <span className="lp-m-stat-label">{s.label}</span>
            <span className="lp-m-stat-value">
              {s.value}
              {s.unit && <span className="lp-m-unit"> {s.unit}</span>}
            </span>
            {s.change && (
              // Grey arrow plus the amount: a loss is good on a cut and bad on
              // a bulk, so it is never red or green.
              <span className="lp-m-change">↓ {s.change}</span>
            )}
          </div>
        ))}
      </div>
      <p className="lp-m-cap">{m.gridLabel}</p>
      <div className="lp-m-days">
        {[...m.gridDays].map((c, i) => (
          <span key={i} className={`lp-m-day is-${c}`} style={{ '--i': i }} />
        ))}
      </div>
      <div className="lp-m-axis"><span>{m.gridFrom}</span><span>{m.gridTo}</span></div>
    </div>
  )
}

export function SpotNudge({ m }) {
  return (
    <>
      <Roster m={m} nudgeRow={0} />
      <p className="lp-m-toast"><LpIcon name="check" size={14} />{m.toast}</p>
    </>
  )
}

// The result: HUGO'S phone (founder, 2026-12-04). His app bar with the bell
// open on the coach's reminder (NotificationCenter's list: the alert row is
// tinted while new, its line in amber text, no dot), and the nudge email
// arriving as an iOS banner above it. The app bar sits below the banner's
// band so the brand and the bell stay readable. Whether the email
// goes at all is said in the step caption, not on the banner.
export function SpotHugo({ m }) {
  return (
    <div className="lp-m-hugo">
      <div className="lp-m-appbar">
        <span className="lp-m-brand"><LpIcon name="leaf" size={16} />{m.brand}</span>
        <span className="lp-m-bell"><LpIcon name="bell" size={18} /></span>
      </div>
      <div className="lp-m-notifs">
        <p className="lp-m-notifs-head"><span>{m.panelTitle}</span><span>{m.panelDone}</span></p>
        <div className="lp-m-alert">
          <Avatar initials={m.coachInitials} />
          <span className="lp-m-who">
            <span className="lp-m-alert-title">{m.noticeTitle}</span>
            <span className="lp-m-alert-sub">{m.noticeSub}</span>
          </span>
        </div>
      </div>
      <div className="lp-m-banner">
        <span className="lp-m-banner-ico"><LpIcon name="mail" size={16} /></span>
        <span className="lp-m-banner-text">
          <span className="lp-m-banner-top"><span>{m.emailFrom}</span><span>{m.emailWhen}</span></span>
          <span className="lp-m-banner-sub">{m.emailSubject}</span>
        </span>
      </div>
    </div>
  )
}

// ── Flow B: Switch in 3 steps ──────────────────────────────────────────────
function Sheet({ title, children }) {
  return (
    <>
      <div className="lp-m-dim" />
      <div className="lp-m-sheet">
        <span className="lp-m-grab" />
        {typeof title === 'string' ? <p className="lp-m-title">{title}</p> : title}
        {children}
      </div>
    </>
  )
}

function SwitchBehind({ m }) {
  return (
    <div className="lp-m-pad lp-m-behind">
      <p className="lp-m-title">{m.rosterTitle}</p>
    </div>
  )
}

export function SwitchPaste({ m }) {
  return (
    <>
      <SwitchBehind m={m} />
      <Sheet title={m.sheetTitle}>
        <div className="lp-m-textarea">
          {m.pasted.map((ln, i) => (
            <span key={ln} className="lp-m-tline" style={{ '--i': i }}>{ln}</span>
          ))}
        </div>
        <span className="lp-m-cta is-press-late">{m.checkButton}</span>
      </Sheet>
    </>
  )
}

export function SwitchCheck({ m }) {
  return (
    <>
      <SwitchBehind m={m} />
      <Sheet title={m.reviewTitle}>
        <p className="lp-m-sum">{m.summary[0]}<span> · {m.summary[1]}</span></p>
        <div className="lp-m-rv-list">
          {m.rows.map((r, i) => (
            <div key={r.name} className="lp-m-rv" style={{ '--i': i }}>
              <span className="lp-m-name">{r.name}</span>
              {r.plan && <span className="lp-m-rv-plan">{r.plan}</span>}
              <span className={`lp-m-rv-status${r.blocked ? ' is-blocked' : ''}`}>{r.status}</span>
            </div>
          ))}
        </div>
        <span className="lp-m-cta is-press-late">{m.sendButton}</span>
      </Sheet>
    </>
  )
}

export function SwitchSend({ m }) {
  return (
    <>
      <SwitchBehind m={m} />
      <Sheet
        title={(
          <p className="lp-m-title lp-m-swap">
            <span className="lp-m-swap-a">{m.sendingTitle}</span>
            <span className="lp-m-swap-b">{m.doneTitle}</span>
          </p>
        )}
      >
        <div className="lp-m-sending">
          {m.sending.map((t, i) => <span key={t} style={{ '--i': i }}>{t}</span>)}
        </div>
        <div className="lp-m-done">
          <p className="lp-m-done-line">{m.doneLine}</p>
          <p className="lp-m-done-note">{m.doneNote}</p>
        </div>
      </Sheet>
    </>
  )
}

export function SwitchResult({ m }) {
  return (
    <div className="lp-m-today">
      <p className="lp-m-today-head"><span>{m.todayName}</span><span>{m.todayTitle}</span></p>
      {m.bars.map((b, i) => (
        <div key={b.label} className="lp-m-bar" style={{ '--i': i }}>
          <p className="lp-m-bar-row">
            <span>{b.label}</span>
            <span className="lp-m-bar-num">{b.value} <span>/ {b.target}</span></span>
          </p>
          <span className="lp-m-track">
            <span className={`lp-m-fill is-${b.metric}`} style={{ '--pct': b.pct }} />
          </span>
        </div>
      ))}
    </div>
  )
}
