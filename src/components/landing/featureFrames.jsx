import LpIcon from './icons'

// The drawn screens for the four feature pages' two-sided flows (job #9,
// ux.md §3). Each flow is a Phone (the client) and a Desk (the coach's
// desktop window, drawn at 720 x 440 design px and only ever scaled). Every
// string comes from `featureMocks` in featurePagesContent.js, where app
// strings carry their `// source:` line and the rest is sample data.
//
// Beats are declared, not timed: `data-on="aK"` shows an element once the
// flow reaches step K (`go` = once it starts), `data-off="aK"` hides it from
// step K, `data-press="sK"` presses it during step K, and `--d` is the delay
// within the step. featurePage.css turns those into opacity/transform
// transitions. Founder rules hold inside the mocks: status is plain coloured
// text, weight change is a grey arrow and an amount, no data card carries a
// sentence, the report body is neutral bars (never model prose).

const d = (ms) => ({ '--d': `${ms}ms` })

function Av({ initials }) {
  return <span className="lp-m-av">{initials}</span>
}

function Status({ tone, children }) {
  return <span className={`lp-m-status is-${tone}`}>{children}</span>
}

function Bars({ widths }) {
  return widths.map((w, i) => <span key={i} className="lp-x-barline" style={{ width: `${w}%` }} />)
}

// ── who-needs-you-today ────────────────────────────────────────────────────
export function AttentionPhone({ m }) {
  return (
    <div className="lp-m-pad lp-x-col">
      <p className="lp-m-title">{m.today}</p>
      <div className="lp-x-stack">
        <div className="lp-x-layer" data-off="a1">
          <p className="lp-x-meal" data-on="go" style={d(400)}>
            <span className="lp-x-meal-name">{m.meal}</span>
            <span>{m.food}</span>
          </p>
        </div>
        <div className="lp-x-layer lp-x-empty" data-on="a1">
          <span className="lp-x-glyph"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></svg></span>
          <p className="lp-x-empty-title">{m.emptyTitle}</p>
          <p className="lp-x-empty-sub">{m.emptySub}</p>
        </div>
      </div>
    </div>
  )
}

export function AttentionDesk({ m, step }) {
  const order = m.order[step]
  return (
    <div className="lp-x-page">
      <p className="lp-x-h">{m.title}</p>
      <div className="lp-x-thead lp-x-rgrid">
        <span>{m.cols[0]}</span><span>{m.cols[1]} <LpIcon name="chevronDown" size={10} /></span><span>{m.cols[2]}</span><span />
      </div>
      <div className="lp-x-rows" style={{ height: 5 * 44 }}>
        {Object.entries(m.rows).map(([id, r]) => {
          const gia = id === 'GF'
          return (
            <div key={id} className={`lp-x-row lp-x-rgrid${gia ? ' is-gia' : ''}`} style={{ '--y': order.indexOf(id) }}>
              <span className="lp-x-who"><Av initials={id} /><span className="lp-m-name">{r.name}</span></span>
              {gia ? (
                <span className="lp-x-swap">
                  <span className="lp-x-cut" data-off="a1" style={{ '--d2': '300ms' }}><Status tone={m.gia[0].tone}>{m.gia[0].status}</Status></span>
                  <span className="lp-x-cut" data-on="a1" data-off="a2" style={{ ...d(300), '--d2': '300ms' }}><Status tone={m.gia[1].tone}>{m.gia[1].status}</Status></span>
                  <span className="lp-x-cut" data-on="a2" style={d(300)}><Status tone={m.gia[2].tone}>{m.gia[2].status}</Status></span>
                </span>
              ) : <Status tone={r.tone}>{r.status}</Status>}
              <span className="lp-x-cells">
                <span className="lp-x-cell"><span>{m.adherence}</span><b>{r.a}</b></span>
                <span className="lp-x-cell"><span>{m.energy}</span><b>{r.e}</b></span>
              </span>
              <span>{gia && <span className="lp-m-btn" data-on="a1" style={d(700)}>{m.nudge}</span>}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── check-ins ──────────────────────────────────────────────────────────────
function Slider({ label, values, delay }) {
  const [from, to] = values
  return (
    <div className="lp-x-q">
      <p className="lp-x-qlabel">
        <span>{label}</span>
        <span className="lp-x-qval">
          <span data-off="go" className="lp-x-cut" style={{ '--d2': `${delay + 600}ms` }}>{from}/10</span>
          <span data-on="go" className="lp-x-cut" style={d(delay + 600)}>{to}/10</span>
        </span>
      </p>
      <span className="lp-x-track">
        <span className="lp-x-knobwrap" style={{ '--from': from, '--to': to, ...d(delay) }}><span className="lp-x-knob" /></span>
      </span>
    </div>
  )
}

export function CheckinsPhone({ m }) {
  return (
    <div className="lp-m-pad">
      <p className="lp-m-title">{m.formTitle}</p>
      <Slider label={m.adherenceQ} values={m.adherence} delay={300} />
      <Slider label={m.energyQ} values={m.energy} delay={1000} />
      <p className="lp-x-qlabel">{m.obstaclesQ}</p>
      <p className="lp-x-input"><span data-on="go" style={d(1600)}>{m.obstacles}</span></p>
      <div className="lp-x-swapbox">
        <span className="lp-x-btn is-wide" data-press="s1" data-off="a1" style={{ ...d(200), '--d2': '500ms' }}>{m.submit}</span>
        <p className="lp-x-ok" data-on="a1" style={d(500)}><LpIcon name="check" size={14} />{m.submitted}</p>
      </div>
    </div>
  )
}

export function CheckinsDesk({ m }) {
  return (
    <div className="lp-x-page">
      <p className="lp-x-h">{m.queueTitle}</p>
      <p className="lp-x-sub lp-x-swap">
        <span className="lp-x-cut" data-off="a1" style={{ '--d2': '1000ms' }}>{m.waiting[0]}</span>
        <span className="lp-x-cut" data-on="a1" style={d(1000)}>{m.waiting[1]}</span>
      </p>
      <div className="lp-x-queue">
        {m.queue.map((q) => (
          <div key={q.name} className="lp-x-qrow">
            <Av initials={q.initials} />
            <span className="lp-x-qwho"><span className="lp-m-name">{q.name}</span><span className="lp-x-dim">{q.preview}</span></span>
            <span className="lp-x-dim">{q.when}</span>
            <LpIcon name="chevronRight" size={14} />
          </div>
        ))}
        <div className="lp-x-qrow" data-on="a1" style={d(1000)}>
          <Av initials={m.ava.initials} />
          <span className="lp-x-qwho"><span className="lp-m-name">{m.ava.name}</span><span className="lp-x-dim">{m.obstacles}</span></span>
          <span className="lp-x-dim">{m.ava.when}</span>
          <LpIcon name="chevronRight" size={14} />
        </div>
      </div>
      <div className="lp-x-scrim" data-on="a1" style={d(1800)} />
      <div className="lp-x-modal" data-on="a1" style={d(1800)}>
        <div className="lp-x-layer" data-off="a2">
          <p className="lp-x-mh">{m.ava.name}</p>
          <div className="lp-x-week">
            {m.week.map((c) => (
              <span key={c.label} className="lp-x-cell is-stat"><span>{c.label}</span><b>{c.value}</b><i>{c.sub}</i></span>
            ))}
          </div>
          <p className="lp-x-ratings">{m.ratings.map(([k, v]) => <span key={k}>{k} <b>{v}</b></span>)}</p>
          <p className="lp-x-cap">{m.obstaclesLabel}</p>
          <p className="lp-x-text">{m.obstacles}</p>
          <span className="lp-x-btn">{m.markReviewed}</span>
        </div>
        <div className="lp-x-layer" data-on="a2">
          <p className="lp-x-mh">{m.compareTitle}</p>
          <p className="lp-x-pick"><span>{m.before} <b>{m.dates[0]}</b></span><span>{m.after} <b>{m.dates[1]}</b></span></p>
          <div className="lp-x-cmp lp-x-cmp-head"><span /><span>{m.dates[0]}</span><span>{m.dates[1]}</span></div>
          {m.compare.map(([k, a, b], i) => (
            <div key={k} className="lp-x-cmp" data-on="a2" style={d(150 + i * 80)}><span>{k}</span><b>{a}</b><b>{b}</b></div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── weekly-report ──────────────────────────────────────────────────────────
export function ReportPhone({ m }) {
  return (
    <div className="lp-x-stack is-full">
      <div className="lp-x-layer lp-m-pad" data-off="a3">
        <p className="lp-m-title">{m.today}</p>
        <div className="lp-x-entries">
          {m.entries.map(([k, v, ch], i) => (
            <p key={k} className="lp-x-entry" data-on="go" style={d(200 + i * 440)}>
              <span className="lp-x-dim">{k}</span>
              <span>{v}{ch && <span className="lp-x-dim"> {ch}</span>}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="lp-x-layer lp-m-pad" data-on="a3">
        <p className="lp-m-back"><LpIcon name="chevronLeft" size={14} />{m.reportsBack}</p>
        <p className="lp-m-title">{m.reportsTitle}</p>
        <div className="lp-x-rep" data-on="a3" style={d(300)}>
          <p className="lp-x-rep-head"><span className="lp-m-name">{m.subject}</span><span className="lp-x-dim">{m.sentWhen}</span></p>
          <p className="lp-x-dim">{m.unread}</p>
          <Bars widths={[88]} />
        </div>
      </div>
    </div>
  )
}

export function ReportDesk({ m }) {
  return (
    <div className="lp-x-page lp-x-record">
      <div className="lp-x-left">
        <div className="lp-x-layer" data-off="a1" style={{ '--d2': '1300ms' }}>
          <p className="lp-m-back"><LpIcon name="chevronLeft" size={14} />{m.back}</p>
          <p className="lp-x-h">{m.client}</p>
          <Status tone="amber">{m.status}</Status>
          <div className="lp-x-stats">
            {m.stats.map((st) => (
              <span key={st.label} className="lp-x-cell is-stat"><span>{st.label}</span><b>{st.value}</b>{st.change && <i>{st.change}</i>}</span>
            ))}
          </div>
          <p className="lp-x-busy" data-on="a1" style={d(400)}><LpIcon name="report" size={14} />{m.drafting}</p>
        </div>
        <div className="lp-x-layer" data-on="a1" style={d(1300)}>
          <p className="lp-x-cap">{m.subjectLabel}</p>
          <p className="lp-x-input is-desk">{m.subject}</p>
          <div className="lp-x-stack lp-x-body">
            <div className="lp-x-layer" data-off="a2">
              <p className="lp-x-cap">{m.asSeen}</p>
              {m.sections.map((sec, i) => (
                <div key={sec} className="lp-x-sec"><b>{sec}</b><Bars widths={[i ? 80 : 94, i ? 62 : 70]} /></div>
              ))}
            </div>
            <div className="lp-x-layer lp-x-area" data-on="a2">
              <p className="lp-x-coach">
                {m.coachLine.split(' ').map((w, i) => <span key={i} data-on="a2" style={d(300 + i * 80)}>{w} </span>)}
              </p>
              <Bars widths={[92, 64, 80, 70, 52]} />
            </div>
          </div>
          <p className="lp-x-actions">
            <span className="lp-x-btn" data-press="s2" style={d(2000)}>{m.send}</span>
            <span className="lp-x-btn is-muted lp-x-swap">
              <span className="lp-x-cut" data-off="a2">{m.edit}</span>
              <span className="lp-x-cut" data-on="a2">{m.preview}</span>
            </span>
            <span className="lp-x-btn is-ghost">{m.discard}</span>
          </p>
        </div>
      </div>
      <div className="lp-x-tools">
        {m.tools.map((t, i) => (
          <div key={t.title} className={`lp-x-tool${i ? '' : ' is-report'}`} data-press={i ? undefined : 's1'} style={d(200)}>
            <LpIcon name={t.icon} size={18} />
            <span><b>{t.title}</b><span className="lp-x-dim">{t.sub}</span></span>
          </div>
        ))}
      </div>
      <p className="lp-m-toast lp-x-toast" data-on="a2" style={d(2200)}><LpIcon name="check" size={14} />{m.toast}</p>
    </div>
  )
}

// ── switch ─────────────────────────────────────────────────────────────────
export function SwitchPhone({ m }) {
  return (
    <div className="lp-x-stack is-full">
      <div className="lp-x-layer lp-x-lock" data-off="a1"><LpIcon name="leaf" size={40} /></div>
      <div className="lp-x-layer lp-x-join" data-on="a1" data-off="a2">
        <span className="lp-x-logo"><LpIcon name="leaf" size={40} /></span>
        <p className="lp-x-join-h">{m.invited}</p>
        <p className="lp-x-input">
          <span className="lp-x-ph" data-off="a1" style={{ '--d2': '400ms' }}>{m.namePlaceholder}</span>
          <span data-on="a1" style={d(400)}>{m.sam.name}</span>
        </p>
        <span className="lp-x-btn is-wide" data-press="s1" style={d(1800)}>{m.accept}</span>
      </div>
      <div className="lp-x-layer lp-m-pad" data-on="a2">
        <p className="lp-m-title">{m.today}</p>
        {m.bars.map(([k, v, t]) => (
          <div key={k} className="lp-x-tbar">
            <p className="lp-m-bar-row"><span>{k}</span><span className="lp-m-bar-num">{v} <span>/ {t}</span></span></p>
            <span className="lp-m-track"><span className="lp-x-notch" /></span>
          </div>
        ))}
        <p className="lp-x-empty-title">{m.emptyTitle}</p>
      </div>
    </div>
  )
}

export function SwitchDesk({ m }) {
  return (
    <div className="lp-x-page">
      <p className="lp-x-h">{m.title}</p>
      <div className="lp-x-roster">
        <div className="lp-x-srow is-sam" data-on="a2" style={d(500)}>
          <Av initials={m.sam.initials} /><span className="lp-m-name">{m.sam.name}</span><Status tone="setup">{m.sam.status}</Status>
        </div>
        <div className="lp-x-shift">
          {m.roster.map((r) => (
            <div key={r.name} className="lp-x-srow">
              <Av initials={r.initials} /><span className="lp-m-name">{r.name}</span><Status tone={r.tone}>{r.status}</Status>
            </div>
          ))}
          <div data-on="a1" style={d(1400)}>
            <p className="lp-x-cap lp-x-swap">
              <span className="lp-x-cut" data-off="a2" style={{ '--d2': '200ms' }}>{m.notJoined} · {m.pending.length}</span>
              <span className="lp-x-cut" data-on="a2" style={d(200)}>{m.notJoined} · {m.pending.length - 1}</span>
            </p>
            {m.pending.map(([name, line], i) => (
              <p key={name} className="lp-x-pend" data-off={i === m.pending.length - 1 ? 'a2' : undefined} style={{ '--d2': '0ms' }}>
                <span className="lp-m-name">{name}</span><span className="lp-x-dim">{line}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="lp-x-scrim" data-off="a1" style={{ '--d2': '1400ms' }} />
      <div className="lp-x-modal" data-off="a1" style={{ '--d2': '1400ms' }}>
        <div className="lp-x-layer" data-off="a1">
          <div className="lp-x-layer" data-off="go" style={{ '--d2': '1400ms' }}>
            <p className="lp-x-mh">{m.sheetTitle}</p>
            <div className="lp-x-paste">
              {m.pasted.map((ln, i) => <span key={ln} data-on="go" style={d(200 + i * 300)}>{ln}</span>)}
            </div>
            <span className="lp-x-btn" data-press="s0" style={d(1200)}>{m.checkButton}</span>
          </div>
          <div className="lp-x-layer" data-on="go" style={d(1400)}>
            <p className="lp-x-mh">{m.reviewTitle}</p>
            <p className="lp-x-sub">{m.ready}</p>
            {m.review.map(([name, plan], i) => (
              <p key={name} className="lp-x-rv" data-on="go" style={d(1400 + i * 150)}><span className="lp-m-name">{name}</span><span className="lp-x-dim">{plan}</span></p>
            ))}
            <span className="lp-x-btn" data-press="s0" style={d(2400)}>{m.sendButton}</span>
          </div>
        </div>
        <div className="lp-x-layer" data-on="a1">
          <p className="lp-x-mh">{m.doneTitle}</p>
          <p className="lp-x-text">{m.doneLine}</p>
          <p className="lp-x-dim">{m.doneNote}</p>
        </div>
      </div>
    </div>
  )
}
