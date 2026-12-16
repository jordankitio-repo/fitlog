import TargetBar from './TargetBar'
import { useCountUp } from '../hooks/useCountUp'
import { ringArcs } from '../utils/targetScale'

// The day against its targets on the Today tab: the Nutrition card (one
// calorie ring and three macro rows) and the activity tiles.
//
// Today redesign (2026-12-11, docs/features/today-template): the macros were
// one button that opened the meals underneath. The meals are always on screen
// now, so the card is no longer a control; the tiles open their editors in a
// sheet (Steps, Weight) or the workout form (Cardio). Trends stay on Progress.
//
// The grouping is still F2's: calories, protein, carbs and fat are four parts
// of ONE number and share one card. Cardio, steps and weight are independent
// readings, one tile each.
//
// Every rolling figure on Today lives in this file (reel polish AC 13, held
// by reelPolishRules.test.js): the ring numeral, the macros and the Weight
// tile roll; nothing else does.

// A macro figure that rolls to its new total when food is added, edited or
// removed (reel polish): neutral, no colour change, snaps on a day change and
// under reduced motion. Labels carry the final values, so a screen reader
// never hears the numbers in between.
function RollNum({ num, suffix = '', rollKey }) {
  const shown = useCountUp(num, { resetKey: rollKey })
  return <>{`${shown.toLocaleString()}${suffix}`}</>
}

const RING = 120 // px, viewBox units; CSS scales it (--ring-size)
const STROKE = 12
const R = (RING - STROKE) / 2
const C = 2 * Math.PI * R

// One ring per screen, the hero mark for calories (design-verdict change 4,
// 7). Same semantics as TargetBar, never red: the target is a notch at 80% of
// the circle, the fill runs past it in the same hue at reduced opacity up to
// the full circle (125% of target), then stops. The numeral stays
// --color-text and carries no "over" word. A stroked arc with NO centre fill,
// so it reads as part of the frosted card (Liquid Glass verdict).
export function CalorieRing({ cell, rollKey }) {
  const arcs = ringArcs(cell.pct, C)
  const eaten = cell.num ?? 0
  const label = cell.target ? `Calories ${eaten.toLocaleString()} of ${Number(cell.target).toLocaleString()}` : `Calories ${eaten.toLocaleString()}, no target`
  const arc = (a, opacity) => a.len > 0 && (
    <circle
      cx={RING / 2} cy={RING / 2} r={R} fill="none"
      stroke="currentColor" strokeWidth={STROKE} strokeLinecap="butt"
      strokeDasharray={`${a.len} ${C}`} strokeDashoffset={-a.start}
      opacity={opacity}
      className="cal-ring-arc"
    />
  )
  // The notch: a radial cut through track and fill in the card's own colour,
  // the gap TargetBar paints, at 288 degrees.
  const notch = arcs && (() => {
    const rad = ((arcs.notchDeg - 90) * Math.PI) / 180
    const x1 = RING / 2 + (R - STROKE / 2 - 1) * Math.cos(rad)
    const y1 = RING / 2 + (R - STROKE / 2 - 1) * Math.sin(rad)
    const x2 = RING / 2 + (R + STROKE / 2 + 1) * Math.cos(rad)
    const y2 = RING / 2 + (R + STROKE / 2 + 1) * Math.sin(rad)
    return <line x1={x1} y1={y1} x2={x2} y2={y2} className="cal-ring-notch" strokeWidth={2} />
  })()
  return (
    <div className="cal-ring" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${RING} ${RING}`} aria-hidden="true" focusable="false" style={{ color: cell.color }}>
        <g transform={`rotate(-90 ${RING / 2} ${RING / 2})`}>
          <circle cx={RING / 2} cy={RING / 2} r={R} fill="none" className="cal-ring-track" strokeWidth={STROKE} />
          {arcs && arc(arcs.fill, 1)}
          {arcs && arc(arcs.past, 0.4)}
        </g>
        {notch}
      </svg>
      <span className="cal-ring-center" aria-hidden="true">
        <span className="cal-ring-num tnum"><RollNum num={eaten} rollKey={rollKey} /></span>
        <span className="cal-ring-of">{cell.target ? `of ${Number(cell.target).toLocaleString()} kcal` : cell.sub}</span>
      </span>
    </div>
  )
}

// A macro row: label left, "118 / 160 g" right, the TargetBar under it. With
// no target: the total alone, "No target" in grey, no notch and no bar
// (design-verdict change 18).
function MacroRow({ m, rollKey }) {
  const unit = m.suffix || ''
  const sr = m.target ? `${m.label} ${m.value} of ${Number(m.target).toLocaleString()}${unit}` : `${m.label} ${m.value}, no target`
  return (
    <div className="macro-row" aria-label={sr} role="group">
      <div className="macro-row-head" aria-hidden="true">
        <span className="macro-row-label">{m.label}</span>
        <span className="macro-row-value tnum">
          <span className="macro-row-num"><RollNum num={m.num} rollKey={rollKey} /></span>
          {m.target
            ? <span className="macro-row-of">{` / ${Number(m.target).toLocaleString()} ${unit}`.trimEnd()}</span>
            : <span className="macro-row-of">{` ${unit}`.trimEnd()}</span>}
        </span>
      </div>
      {m.target
        ? <TargetBar pct={m.pct} color={m.color} />
        : <span className="macro-row-none" aria-hidden="true">{m.sub}</span>}
    </div>
  )
}

// The Nutrition card: ring + three macro rows. Calories hidden by the coach
// (hideCalories): no ring, the three rows full width (change 17).
export function NutritionCard({ macros = [], rollKey }) {
  const cal = macros.find(m => m.key === 'calories')
  const rest = macros.filter(m => m.key !== 'calories')
  return (
    <div className={`today-card nutrition-card${cal ? '' : ' is-ringless'}`}>
      {cal && <CalorieRing cell={cal} rollKey={rollKey} />}
      <div className="macro-rows">
        {rest.map(m => <MacroRow key={m.key} m={m} rollKey={rollKey} />)}
      </div>
    </div>
  )
}

// A tile's completion ring (founder 2026-12-15: in place of the chevron, which
// did nothing the tile itself does not, and of the bar under the number).
// The calorie ring's semantics at 24px: target at the notch (80% of the
// circle), past it the same hue at 0.4 up to the full circle, never red.
// Decorative: the tile's button already reads "Cardio 25 min of 30 min", so
// no role="img" (it would read the figures twice).
const MINI = 24
const MINI_STROKE = 3
const MINI_R = (MINI - MINI_STROKE) / 2
const MINI_C = 2 * Math.PI * MINI_R
function MiniRing({ pct, color }) {
  const arcs = ringArcs(pct, MINI_C)
  if (!arcs) return null
  const arc = (a, opacity) => a.len > 0 && (
    <circle
      cx={MINI / 2} cy={MINI / 2} r={MINI_R} fill="none"
      stroke="currentColor" strokeWidth={MINI_STROKE} strokeLinecap="butt"
      strokeDasharray={`${a.len} ${MINI_C}`} strokeDashoffset={-a.start}
      opacity={opacity}
    />
  )
  const rad = ((arcs.notchDeg - 90) * Math.PI) / 180
  const at = (r) => [MINI / 2 + r * Math.cos(rad), MINI / 2 + r * Math.sin(rad)]
  const [x1, y1] = at(MINI_R - MINI_STROKE / 2 - 0.5)
  const [x2, y2] = at(MINI_R + MINI_STROKE / 2 + 0.5)
  return (
    <svg className="tp-tile-ring" viewBox={`0 0 ${MINI} ${MINI}`} aria-hidden="true" focusable="false" style={{ color }}>
      <g transform={`rotate(-90 ${MINI / 2} ${MINI / 2})`}>
        <circle cx={MINI / 2} cy={MINI / 2} r={MINI_R} fill="none" className="cal-ring-track" strokeWidth={MINI_STROKE} />
        {arc(arcs.fill, 1)}
        {arc(arcs.past, 0.4)}
      </g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="cal-ring-notch" strokeWidth={1.5} />
    </svg>
  )
}

// The Weight figure rolls to a new weigh-in, one decimal, neutral like the
// macros. In between it shows tenths; at rest it shows the value as logged.
function RollWeight({ num, value, rollKey }) {
  const shown = useCountUp(num, { resetKey: rollKey, decimals: 1 })
  return <>{shown === num ? value : shown.toFixed(1)}</>
}

// One reading as a tile of its own: a titled box with its completion ring
// (none without a target, and none on Weight), the number large beneath, the
// target line at the foot. The number stays neutral (B2: a metric hue fails
// as text); the hue is the ring's. The tile opens its
// editor in a sheet, so it says so (aria-haspopup), not aria-expanded.
function Tile({ label, color, value, num, rollKey, denom, sub, srSub, subTone, pct, ...rest }) {
  return (
    <button {...rest} className="tp-tile ds-control">
      <span className="tp-tile-head">
        <span className="tp-tile-title">{label}</span>
        {pct != null && <MiniRing pct={pct} color={color} />}
      </span>
      <span className="tnum tp-value" style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)', lineHeight: 1.1 }}>
        {num != null ? <RollWeight num={num} value={value} rollKey={rollKey} /> : value}
        {denom && (
          <span style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)' }}>{denom}</span>
        )}
      </span>
      <span className="tp-tile-foot">
        <span style={{
          fontSize: 'var(--text-xs)', lineHeight: 1.5,
          ...(subTone === 'success'
            ? { color: 'var(--color-success)', fontWeight: 'var(--weight-medium)' }
            : { color: 'var(--color-muted)' }),
        }}>{sub}</span>
        {srSub && <span className="sr-only">{srSub}</span>}
      </span>
    </button>
  )
}

// The activity tiles, then the link row.
// `onSelect(key)` opens a tile's editor; `controls` maps a key to the id of the
// dialog it opens (aria-controls). `rollKey` is the viewed day.
//
// `more` is the link row (reel polish): a coached client sees only the tiles
// their coach turned on, so whatever is hidden can still be logged from here,
// one tap to the form. [{ key, label }] in a fixed order; `onMore(key)` opens
// it. Text links, no card, no icon: they are a way in, not a reading.
export default function TodayPanel({ activity = [], onSelect, rollKey, more = [], onMore, moreLabel }) {
  return (
    <>
      {/* Up to three independent readings, one tile each; the row fills
          with however many show, so a hidden tile leaves no gap. */}
      {activity.length > 0 && (
        <div className="tp-tiles" style={{ '--tp-n': activity.length }}>
          {activity.map(({ key, ...m }) => (
            <Tile key={key} type="button" aria-haspopup="dialog" onClick={() => onSelect(key)} {...m} rollKey={rollKey} />
          ))}
        </div>
      )}
      {more.length > 0 && (
        <div role="group" aria-label={moreLabel} className="tp-more">
          {more.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className="tp-more-btn"
              aria-haspopup="dialog"
              onClick={() => onMore(key)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
