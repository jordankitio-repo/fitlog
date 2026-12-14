import { useState } from 'react'
import { createPortal } from 'react-dom'
import { toLocalDateString } from '../utils/dateHelpers'
import { COMPLIANCE as SCALE } from '../utils/complianceScale'
import { HEATMAP } from '../utils/complianceWindow'
import { targetFn } from '../utils/targetHistory'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const { gap: GAP, dayLabelWidth: DAY_LABEL_WIDTH, dayLabelGap: DAY_LABEL_GAP } = HEATMAP
// Width to assume for the hover bubble when deciding which side of the pointer
// it goes. Only the SIDE depends on this — translateX(-100%) does the exact
// placement — so it is set above the longest string this renders.
const TIP_ESTIMATE = 320
// Cells are fluid. The CAP is a theme variable the layout sets, not a constant
// here, because whether it applies is a layout question: with the summary
// sitting beside the grid the column has to be reserved, and stacked there is
// nothing to reserve it from — so the grid should take the whole width rather
// than leave it empty. Unset (the client's own dashboard) means no cap.


function getColor(calories, target, hasLog) {
  if (!hasLog) return SCALE.noLog
  if (!target) return SCALE.onTarget

  const pct = calories / target
  // On-target is a band (90-110%); over target gets its own color so a day of
  // overeating never reads as green. Matches summarizeCompliance buckets.
  if (pct > 1.1) return SCALE.over
  if (pct >= 0.9) return SCALE.onTarget
  if (pct >= 0.6) return SCALE.under
  return SCALE.wellUnder
}

function formatMonth(date) {
  return date.toLocaleDateString('en-US', { month: 'short' })
}

export default function ComplianceHeatmap({ logsByDate, calorieTarget, weeks: weekCount = 13, grain = 'daily' }) {
  const [tooltip, setTooltip] = useState(null)
  // What the pointer is over. Weekly tracks the column, daily the single cell;
  // either way the cells themselves darken, which is the only hover mark the
  // grid can carry without moving. An outline — the first attempt — sat OUTSIDE
  // a 38px cell and read as a box drawn around the data rather than as the data
  // being picked out, and at 2px it was heavier than the 2px gutter between
  // columns, so a ringed week looked like a different kind of object.
  const [hotWeek, setHotWeek] = useState(null)
  const [hotCell, setHotCell] = useState(null)
  // A number or a target lookup: each cell is graded against its own day's plan.
  const targetOn = targetFn(calorieTarget)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const gridEnd = new Date(today)
  gridEnd.setDate(today.getDate() + (6 - today.getDay()))

  const gridStart = new Date(gridEnd)
  gridStart.setDate(gridEnd.getDate() - (weekCount * 7 - 1))

  const cells = []
  for (let i = 0; i < weekCount * 7; i++) {
    const date = new Date(gridStart)
    date.setDate(gridStart.getDate() + i)
    date.setHours(0, 0, 0, 0)

    const dateStr = toLocalDateString(date)
    const isFuture = date > today
    const log = logsByDate[dateStr]
    const hasLog = Boolean(log) && !isFuture
    const calories = log?.calories || 0
    const target = targetOn(dateStr)

    cells.push({ date, dateStr, isFuture, hasLog, calories, target })
  }

  const weeks = Array.from({ length: weekCount }, (_, weekIndex) =>
    cells.slice(weekIndex * 7, weekIndex * 7 + 7)
  )

  const monthLabels = new Map()
  let previousMonth = null
  weeks.forEach((week, weekIndex) => {
    const month = week[0]?.date.getMonth()
    if (month !== previousMonth) {
      monthLabels.set(weekIndex, formatMonth(week[0].date))
      previousMonth = month
    }
  })

  // A week reads as a week: how many of its days were logged, and how the
  // logged ones averaged against target. Not a sum — a client who logged two
  // days would otherwise read as catastrophically under.
  function formatWeekTooltip(week) {
    const past = week.filter((c) => !c.isFuture)
    if (past.length === 0) return null
    const logged = past.filter((c) => c.hasLog)
    const label = `Week of ${past[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
    if (logged.length === 0) return `${label} - no logs`
    // Against the sum of each logged day's own plan, not one number times n.
    const targetSum = logged.reduce((sum, c) => sum + c.target, 0)
    const pct = logged.every((c) => c.target)
      ? Math.round((logged.reduce((sum, c) => sum + c.calories, 0) / targetSum) * 100)
      : null
    return `${label} - ${logged.length}/${past.length} logged${pct !== null ? ` (${pct}% of target)` : ''}`
  }

  function formatTooltip(cell) {
    if (cell.isFuture) return null

    const dateLabel = cell.date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })

    if (!cell.hasLog) return `${dateLabel} - No log`

    const pct = cell.target ? Math.round((cell.calories / cell.target) * 100) : null
    return `${dateLabel} - ${cell.calories} cal${pct !== null ? ` (${pct}%)` : ''}`
  }

  return (
    <div>
      {/* No scroller and no minimum. The grid always fits the width it is given
          and the CELL size follows — the caller drops to 13 columns on a phone
          (complianceWindow.js) so that stays legible. */}
      <div style={{ width: '100%', maxWidth: 'var(--heat-cap, none)' }}>
        {/* Month labels — mirrors the grid row (spacer + fluid week columns) */}
        <div style={{ display: 'flex', gap: DAY_LABEL_GAP, marginBottom: 4 }}>
          <div style={{ width: DAY_LABEL_WIDTH, flexShrink: 0 }} />
          <div style={{ display: 'flex', gap: GAP, flex: 1 }}>
            {weeks.map((_, weekIndex) => (
              <div key={weekIndex} style={{ flex: 1, minWidth: 0, fontSize: 'var(--text-xs)', color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>
                {monthLabels.get(weekIndex) || ''}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: DAY_LABEL_GAP }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, width: DAY_LABEL_WIDTH, flexShrink: 0 }}>
            {DAYS.map((day) => (
              <div
                key={day}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-muted)',
                  paddingRight: 4,
                }}
              >
                {/* Single letters, except Thursday.
                    Alternate rows with one initial printed S, T, T, S — two
                    rows saying S, two saying T, three saying nothing. Every row
                    is labelled now, and Thursday takes the second letter
                    because it is the one collision a single initial cannot
                    survive: Sunday and Saturday are told apart by position
                    (first row and last), but a T above a T is unreadable in
                    either direction. */}
                {day === 'Thu' ? 'Th' : day.slice(0, 1)}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: GAP, flex: 1 }}>
            {weeks.map((week, weekIndex) => {
              // In WEEKLY the column is the target: the pointer anywhere in it
              // rings the whole week and reads it as one fact. The ring is an
              // `outline`, which draws outside the box and so cannot nudge a
              // 26-column grid sideways the way a border would.
              const weekly = grain === 'weekly'
              const weekText = weekly ? formatWeekTooltip(week) : null
              const track = (event) => setTooltip((cur) => cur && { ...cur, x: event.clientX, y: event.clientY })
              return (
              <div
                key={weekIndex}
                role={weekly ? 'img' : undefined}
                aria-label={weekly ? (weekText || undefined) : undefined}
                onMouseEnter={weekly ? (e) => { setHotWeek(weekIndex); if (weekText) setTooltip({ text: weekText, x: e.clientX, y: e.clientY }) } : undefined}
                onMouseMove={weekly ? track : undefined}
                onMouseLeave={weekly ? () => { setHotWeek(null); setTooltip(null) } : undefined}
                style={{
                  display: 'flex', flexDirection: 'column', gap: GAP, flex: 1, minWidth: 0,
                  cursor: weekly && weekText ? 'help' : 'default',
                }}
              >
                {week.map((cell) => {
                  const tooltipText = formatTooltip(cell)

                  return (
                    <div
                      key={cell.dateStr}
                      role={weekly ? undefined : 'img'}
                      aria-hidden={weekly ? true : undefined}
                      aria-label={weekly ? undefined : (tooltipText || cell.dateStr)}
                      onMouseEnter={weekly ? undefined : (event) => {
                        setHotCell(cell.dateStr)
                        if (tooltipText) {
                          setTooltip({
                            text: tooltipText,
                            x: event.clientX,
                            y: event.clientY,
                          })
                        }
                      }}
                      onMouseMove={weekly ? undefined : (event) => {
                        if (tooltipText) {
                          setTooltip((current) => current && {
                            ...current,
                            x: event.clientX,
                            y: event.clientY,
                          })
                        }
                      }}
                      onMouseLeave={weekly ? undefined : () => { setHotCell(null); setTooltip(null) }}
                      // `is-under`: a 60-89% day. Light gives it an inset
                      // edge (index.css .heat-cell), because #eab308 alone is
                      // 1.8:1 on the card, under the 3:1 a mark needs.
                      className={!cell.isFuture && getColor(cell.calories, cell.target, cell.hasLog) === SCALE.under ? 'heat-cell is-under' : 'heat-cell'}
                      style={{
                        width: '100%',
                        aspectRatio: '1 / 1',
                        borderRadius: 4,
                        backgroundColor: cell.isFuture
                          ? 'transparent'
                          : getColor(cell.calories, cell.target, cell.hasLog),
                        border: cell.isFuture ? '1px solid var(--color-border)' : 'none',
                        opacity: cell.isFuture ? 0.2 : 1,
                        cursor: weekly ? 'inherit' : (tooltipText ? 'help' : 'default'),
                        // The hover mark, as a multiplier on the cell's own
                        // colour so each keeps its hue and a hovered week still
                        // reads as which of its days were over, under and on
                        // target — a flat overlay would wash exactly that away.
                        // The direction is a theme token (--heat-hover): dark
                        // brightens because darkening a #242424 no-log cell
                        // moves it eleven steps and nobody can see it.
                        filter: (weekly ? hotWeek === weekIndex : hotCell === cell.dateStr) ? 'brightness(var(--heat-hover))' : 'none',
                        transition: 'filter 90ms ease',
                      }}
                    />
                  )
                })}
              </div>
            )})}
          </div>
        </div>
      </div>

      {/* Five keys. They fit one line on a desktop and wrap 4+1 on a phone,
          which leaves "No log" stranded on a row of its own — so narrow gets an
          even 3+2 grid instead (see .heat-legend). */}
      <div className="heat-legend" style={{ display: 'flex', gap: 12, marginTop: 12, marginLeft: 28, alignItems: 'center', flexWrap: 'wrap' }}>
        {[
          { color: SCALE.onTarget,  label: '90-110%' },
          { color: SCALE.over,      label: '>110%' },
          { color: SCALE.under,     label: '60-89%' },
          { color: SCALE.wellUnder, label: '<60%' },
          // SCALE.noLog, not the token it currently resolves to.
          // complianceScale.js opens by saying the cells, the legend and the
          // summary tiles all read it; the legend was the one that did not, so
          // the day `noLog` changes the legend would have gone on describing
          // the colour the cells used to be.
          { color: SCALE.noLog, label: 'No log' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div className={color === SCALE.under ? 'heat-swatch is-under' : 'heat-swatch'} style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: color }} />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* PORTALED to <body>, like InfoTip's bubble and Toast. `position: fixed`
          resolves against the nearest ancestor carrying a transform or filter,
          and this grid lives inside a drag-sortable section — so mid-drag the
          tooltip would start measuring from the card instead of the viewport.
          Out here nothing can clip it or move its origin. */}
      {/* PORTALED to <body>, like InfoTip's bubble and Toast. `position: fixed`
          resolves against the nearest ancestor carrying a transform or filter,
          and this grid lives inside a drag-sortable section — out here nothing
          can clip it or move its origin. */}
      {tooltip && createPortal(
        window.innerWidth < 560 ? (
          /* NARROW: a bounded wrapper, and the bubble sizes to its text inside
             it. There is no side to flip to at 375px — the desktop rule fires
             from x=48, so almost every cell flipped and the bubble then ran off
             the LEFT (-66, -69, -32 on cells in the first third). Pinning it
             edge to edge fixed that and made a full-width card out of "Tue, Jul
             28 - No log", which is not what a six-word label needs.
             So the WRAPPER is bounded and the bubble is content-sized: it
             cannot clip on either side, and it still sits on the pointer's side
             of the screen because the wrapper justifies by which third of the
             width the pointer is in. */
          <div
            style={{
              position: 'fixed',
              top: Math.max(8, tooltip.y - 28),
              left: 8,
              right: 8,
              display: 'flex',
              justifyContent: tooltip.x < window.innerWidth / 3
                ? 'flex-start'
                : tooltip.x > (window.innerWidth * 2) / 3 ? 'flex-end' : 'center',
              pointerEvents: 'none',
              zIndex: 3000,
            }}
          >
            {/* `static`, so it lays out inside the wrapper rather than against
                the viewport; the class's own 300px cap still applies. */}
            <span className="info-tip-bubble" style={{ position: 'static' }}>
              {tooltip.text}
            </span>
          </div>
        ) : (
          <div
            className="info-tip-bubble"
            style={{
              // Flip to the LEFT of the pointer near the right edge, where
              // there IS a side to flip to. translateX(-100%) moves it by its
              // own width, so the flip is exact however long the text is; the
              // estimate only decides WHEN.
              ...(tooltip.x + TIP_ESTIMATE > window.innerWidth - 8
                ? { left: tooltip.x - 12, transform: 'translateX(-100%)' }
                : { left: tooltip.x + 12 }),
              top: Math.max(8, tooltip.y - 28),
            }}
          >
            {tooltip.text}
          </div>
        ),
        document.body,
      )}
    </div>
  )
}
