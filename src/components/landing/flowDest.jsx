import { Av, KIcon, MailBanner, Status } from './mockKit'
import { DEST, destGeometry, wirePath } from './flowDestGeometry'

// The destination of the two landing flows (data-flow, founder 2026-12-05:
// "the destination is too heavy"). In place of a second phone: two small
// bare cards, each a faithful excerpt of one real screen, with a label above
// and a muted cue under, joined to the coach's phone by thin lines. Only the
// data that arrives is drawn. ux.md §1-§3.
//
// Nothing here has its own timer. Every change is CSS keyed on the stage's
// `.is-at-result` (landing.css, `.lp-dest*`): a line lights (opacity), the
// card comes to full, its rows land, then the next line and card. Only
// opacity and transform move. The whole column and the wires are aria-hidden;
// the flow's srSummary says what they show.
//
// Geometry: flowDestGeometry.js (fixed heights, no measuring at runtime).

// The lines at >= 1200: one SVG in the stage's 80px gutter column (a grid
// item, not absolutely positioned: keeps the coach's phone pixel-identical). Each line is a rest path
// (always drawn) and a lit path on top (opacity 0 to its final value).
function Wires({ kind }) {
  const { from, to } = destGeometry(kind)
  return (
    <svg
      className="lp-dest-wires" width={DEST.gutter} height={DEST.stage}
      viewBox={`0 0 ${DEST.gutter} ${DEST.stage}`} aria-hidden="true" focusable="false"
    >
      {to.map((y, i) => (
        <g key={i} className={`lp-dest-wire is-w${i + 1}`}>
          <path className="is-rest" d={wirePath(from, y)} />
          <path className="is-lit" d={wirePath(from, y)} />
        </g>
      ))}
    </svg>
  )
}

// The lines below 1200: straight segments on the column's centre line, phone
// to card 1, then card 1 to card 2. At >= 1200 the first is hidden and the
// second is only the gap between the two groups.
// The rest stroke is ::before, the lit one ::after (landing.css).
function Seg({ n }) {
  return <span className={`lp-dest-seg is-s${n}`} />
}

function Group({ slot, name, children }) {
  return (
    <div className={`lp-dest-group is-${name}`}>
      <p className="lp-dest-label">{slot.label}</p>
      <div className={`lp-dest-card is-${name}`}>{children}</div>
      <p className="lp-dest-cue">{slot.cue}</p>
    </div>
  )
}

// Flow A. Hugo's notices: the phone Notifications sheet (NotificationCenter
// .jsx:319-388), header and the coach's reminder row on the "new" tint; at
// rest it reads "You're all caught up." in the same slot. Hugo's email: the
// nudge email as a Mail banner (mockKit MailBanner, no time stamp, no
// preview line), conditional, so its line lights only halfway.
function SpotCards({ dest, m }) {
  const h = m.hugo
  return (
    <>
      <Group slot={dest.bell} name="bell">
        <p className="lp-dest-nhead"><b>{h.panelTitle}</b><span>{h.panelDone}</span></p>
        <div className="lp-dest-nbody">
          <p className="lp-dest-caught">{h.caughtUp}</p>
          <div className="lp-dest-nrow">
            <Av initials={m.coachInitials} />
            <span className="lp-dest-ntext">
              <span className="lp-dest-ntitle">{h.noticeTitle}</span>
              <span className="lp-dest-nsub">{h.noticeSub}</span>
            </span>
          </div>
        </div>
      </Group>
      <Seg n={2} />
      <Group slot={dest.mail} name="mail">
        <MailBanner from={h.emailFrom} subject={h.emailSubject} />
      </Group>
    </>
  )
}

// Flow B. Maya's targets: the Today macro card (TodayPanel.jsx:22-61) with
// nothing logged: four cells, values in text colour, the targets as subs and
// empty bars with the target notch (TargetBar.jsx, TARGET_AT 0.8). Alex's
// Clients: her compact roster row, "Joined today" in grey (setup tone), no
// Nudge during the grace period.
function SwitchCards({ dest, m }) {
  const r = m.joined
  return (
    <>
      <Group slot={dest.targets} name="targets">
        <div className="lp-dest-macin">
          {m.targets.map(([label, value, target], i) => (
            <span key={label} className="lp-dest-mac" style={{ '--i': i }}>
              <span className="lp-dest-mcap">{label}</span>
              <b className="lp-dest-mval">{value}</b>
              {/* The sub, with the empty TargetBar under it as its ::after
                  (track) and ::before (notch), so both land together. */}
              <span className="lp-dest-mof">of {target}</span>
            </span>
          ))}
        </div>
      </Group>
      <Seg n={2} />
      <Group slot={dest.roster} name="roster">
        <div className="lp-dest-rrow">
          <Av initials={r.initials} />
          <span className="lp-dest-rwho">
            <b>{r.name}</b>
            <Status tone="setup">{r.status}</Status>
          </span>
          <KIcon name="more" size={18} className="lp-dest-rmore" />
        </div>
      </Group>
    </>
  )
}

const CARDS = { spot: SpotCards, switch: SwitchCards }

export default function FlowDest({ kind, dest, m }) {
  const Cards = CARDS[kind]
  const { top } = destGeometry(kind)
  return (
    <>
      <Wires kind={kind} />
      <div className="lp-dest" style={{ '--dest-top': `${top}px` }} aria-hidden="true">
        <Seg n={1} />
        <Cards dest={dest} m={m} />
      </div>
    </>
  )
}
