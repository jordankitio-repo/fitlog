import { useRef, useState } from 'react'
import { Icon, IconButton } from '../ui'
import { toLocalDateString } from '../../utils/dateHelpers'
import { weekDays, weekStartOf, shiftWeek } from '../../utils/weekStrip'

// The Today header's day picker (Today redesign, replaces DayStepper on this
// page only; ClientView keeps DayStepper). One week, Monday to Sunday; the
// selected day is an 8px-radius chip (a destination, D6), never a capsule.
//
// - Future days are not pressable: aria-disabled, no hover, text-dim at normal
//   weight (B4: no faint text on the ambient layer).
// - Earlier weeks: swipe the strip, or the prev/next week buttons at 768 and
//   up. The calendar button at the end jumps anywhere (the shipped
//   DayStepper's native date input, so months back are one tap, not 13 swipes).
// - One tab stop; arrow keys move between pressable days (roving tabindex).
//   aria-current="date" on today, aria-pressed on the selected day.
// - No per-day logged marks: they turn into a streak (coach review).
export default function WeekStrip({ value, onChange }) {
  const today = toLocalDateString(new Date())
  const [start, setStart] = useState(() => weekStartOf(value))
  // The selected day moved from outside (a Quick Action, the calendar): show
  // its week. Adjusted during render, React's pattern for derived state.
  const [shownFor, setShownFor] = useState(value)
  if (shownFor !== value) { setShownFor(value); setStart(weekStartOf(value)) }

  const days = weekDays(start, { today, selected: value })
  const atLatest = start === weekStartOf(today)
  const focusIso = days.find(d => d.selected)?.iso ?? days.find(d => d.today)?.iso ?? days.find(d => !d.future)?.iso
  const btnRefs = useRef({})

  function onKeyDown(e, i) {
    const live = days.filter(d => !d.future)
    const at = live.findIndex(d => d.iso === days[i].iso)
    let to = null
    if (e.key === 'ArrowRight') to = live[at + 1]
    if (e.key === 'ArrowLeft') to = live[at - 1]
    if (e.key === 'Home') to = live[0]
    if (e.key === 'End') to = live[live.length - 1]
    if (e.key === 'ArrowLeft' && at === 0) { e.preventDefault(); setStart(s => shiftWeek(s, -1, today)); return }
    if (to) { e.preventDefault(); btnRefs.current[to.iso]?.focus() }
  }

  // Swipe: a horizontal travel of 40px that beats the vertical one pages a
  // week. Touch events, not a gesture library; the page still scrolls.
  const touch = useRef(null)
  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY } }
  const onTouchEnd = (e) => {
    const s = touch.current; touch.current = null
    if (!s) return
    const t = e.changedTouches[0]
    const dx = t.clientX - s.x, dy = t.clientY - s.y
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return
    setStart(st => shiftWeek(st, dx < 0 ? 1 : -1, today))
  }

  const label = days.find(d => d.selected)?.long ?? value
  return (
    <div className="week-strip">
      <IconButton className="week-strip-step" aria-label="Previous week" onClick={() => setStart(s => shiftWeek(s, -1, today))}>
        <Icon name="left" size={18} />
      </IconButton>
      <div className="week-strip-days" role="group" aria-label="Choose a day" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {days.map((d, i) => (
          <button
            key={d.iso}
            ref={el => { btnRefs.current[d.iso] = el }}
            type="button"
            className={`week-day ds-control${d.selected ? ' is-selected' : ''}${d.future ? ' is-future' : ''}`}
            aria-pressed={d.selected}
            aria-current={d.today ? 'date' : undefined}
            aria-disabled={d.future || undefined}
            aria-label={d.long}
            tabIndex={d.iso === focusIso ? 0 : -1}
            onClick={() => { if (!d.future) onChange(d.iso) }}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            <span className="week-day-name" aria-hidden="true">{d.weekday}</span>
            <span className="week-day-num tnum" aria-hidden="true">{d.num}</span>
          </button>
        ))}
      </div>
      <IconButton className="week-strip-step" aria-label="Next week" disabled={atLatest} onClick={() => setStart(s => shiftWeek(s, 1, today))}>
        <Icon name="right" size={18} />
      </IconButton>
      {/* The calendar: a native date input laid over the glyph, invisible, as
          DayStepper does (tapping a real date input is what opens the picker
          in a WKWebView). Clipped so its hit area cannot spill. */}
      <span className="week-strip-cal">
        <Icon name="calendar" size={18} aria-hidden="true" />
        <input
          type="date"
          aria-label={`Pick a day, showing ${label}`}
          value={value}
          max={today}
          onChange={(e) => { if (e.target.value) onChange(e.target.value) }}
        />
      </span>
    </div>
  )
}
