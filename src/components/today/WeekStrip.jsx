import { openDatePicker } from '../../utils/openDatePicker'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../ui'
import { toLocalDateString } from '../../utils/dateHelpers'
import { prefersReducedMotion, EASE_GLIDE, DUR_RAIL_FADE_OUT, DUR_RAIL_FADE_IN } from '../../utils/motion'
import {
  PITCH, CELL, FAR, SLOP, daysBetween, railOffsets, railDays, stepDay, rollMs, settleMs,
  slopped, dragOffset, velocity, releaseSteps, keyAction, wheelStep, distOpacity,
} from '../../utils/weekStrip'

// The Today header's day picker (Today redesign; ClientView keeps
// DayStepper). Founder pick 2026-12-11, "rolling days under the glass":
// a rail of days that rolls under a fixed glass chip in the middle. The
// selected day sits in the chip (today, on arrival), its weekday green and
// its number the text colour (today's number too, wherever the selection
// is: the title names the day); days fade a little with distance and the
// rail's ends fade out (a mask, F8). The calendar glyph at the end jumps
// anywhere. Motion: docs/features/today-template/day-change-motion.md §1.
//
// - Tap a day (or press a key) and the rail rolls it into the chip, longer
//   for a longer roll. A jump of more than a week, the calendar and Home cut
//   instead: the days fade out, the rail moves, the days fade back in.
// - Drag the rail and it follows the finger 1:1, then settles on the day a
//   flick would carry it to (a week at most). A trackpad's sideways scroll
//   steps a day at a time and never navigates the page back.
// - Future days are drawn but not pressable, and the rail stops at today.
// - Keyboard and assistive tech get one control: the rail is a slider. The
//   day cells are pointer targets only, hidden from the accessibility tree,
//   because a slider's children are presentational.
// - No per-day logged marks: they turn into a streak (coach review).
//
// The track's position and the cells' fade are written to the DOM directly
// (`place`), never through React state, so a drag costs no render per move.

export default function WeekStrip({ value, onChange, minDate }) {
  const today = toLocalDateString(new Date())
  const railRef = useRef(null)
  const trackRef = useRef(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = railRef.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const selOff = daysBetween(today, value)
  const reach = Math.ceil(width / 2 / PITCH) + 3

  // Latest props for native listeners, timers and animation callbacks.
  const live = useRef(null)
  live.current = { value, today, selOff, width, onChange }

  // What stays drawn besides the selected day's window until the track has
  // arrived: the day(s) it is rolling from, and (while a drag is out) a week
  // more each side, so no frame shows an undrawn edge.
  const [from, setFrom] = useState([])
  const [wide, setWide] = useState(false)
  // Offsets count from today, so at midnight every one shifts by a day: that
  // re-places the rail with no motion and nothing kept drawn.
  const [last, setLast] = useState({ off: selOff, today })
  if (last.off !== selOff || last.today !== today) { // React's adjust-during-render pattern
    setLast({ off: selOff, today })
    if (last.today !== today) setFrom([])
    else if (!prefersReducedMotion()) setFrom(f => (f.includes(last.off) ? f : [...f, last.off])) // reduced: a cut, nothing in between
  }
  const span = reach + (wide ? FAR + 3 : 0)
  const days = useMemo(
    () => railDays(value, { today, offsets: railOffsets([selOff, ...from], span) }),
    [value, today, selOff, from, span],
  )
  const settled = () => { setFrom([]); setWide(false) }

  // How the next value change moves the rail, set by whatever made it:
  // 'drag' settles, 'jump' cuts, anything else rolls (or cuts past FAR).
  const how = useRef(null)
  const pos = useRef(selOff) // the centre the track was last placed at
  const placed = useRef({ width: 0, off: selOff, today })
  const fade = useRef(null) // a long jump's fade, while it runs
  const g = useRef(null) // the gesture under way
  const frame = useRef(0)

  // Put the track's centre at day `c` (fractional while dragging), moving
  // over `ms`, and fade each day by its distance from there. Returns whether
  // a transition will run (and so end in a transitionend).
  function place(c, ms) {
    const track = trackRef.current
    if (!track) return false
    const moves = ms > 0 && c !== pos.current
    pos.current = c
    const x = live.current.width / 2 - CELL / 2 - c * PITCH
    track.style.transition = ms ? `transform ${ms}ms ${EASE_GLIDE}` : 'none'
    track.style.setProperty('--roll-ms', `${ms}ms`)
    track.style.transform = `translate3d(${x}px, 0, 0)`
    paint(c)
    return moves
  }
  // A roll or settle: drop the extra days now when there is nothing to move
  // (no transitionend would come to do it).
  function glide(c, ms) { if (!place(c, ms)) settled() }
  function paint(c) {
    for (const cell of trackRef.current.children) cell.style.opacity = distOpacity(Number(cell.dataset.off) - c)
  }

  function jump() {
    const track = trackRef.current
    if (fade.current) return // the running fade lands on the latest day
    const out = track.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DUR_RAIL_FADE_OUT, easing: 'ease-out', fill: 'forwards' })
    fade.current = out
    out.onfinish = () => {
      place(live.current.selOff, 0)
      track.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR_RAIL_FADE_IN, easing: EASE_GLIDE })
      out.cancel()
      fade.current = null
      settled()
    }
  }

  useLayoutEffect(() => {
    if (!trackRef.current || !width) return
    const mode = how.current
    how.current = null
    const was = placed.current
    if (was.width !== width || was.today !== today) { // first paint, a resize or midnight: no motion
      placed.current = { width, off: selOff, today }
      place(selOff, 0)
      return
    }
    if (was.off === selOff) { paint(pos.current); return } // new cells only: leave any roll running
    placed.current = { width, off: selOff, today }
    if (prefersReducedMotion()) { place(selOff, 0); return }
    if (mode === 'drag') { glide(selOff, settleMs((selOff - pos.current) * PITCH)); return }
    if (mode === 'jump' || Math.abs(selOff - was.off) > FAR) { jump(); return }
    glide(selOff, rollMs(selOff - was.off))
  }, [selOff, width, days, today]) // eslint-disable-line react-hooks/exhaustive-deps

  // The roll or settle has landed: drop the days only it needed.
  const onTransitionEnd = (e) => {
    if (e.target === trackRef.current && e.propertyName === 'transform') settled()
  }

  // ---- Drag ----------------------------------------------------------------
  // The rail follows the finger once the move is clearly sideways
  // (touch-action: pan-y leaves vertical scrolling to the page).
  const blockClick = useRef(false)
  const blockTimer = useRef(0)
  useEffect(() => () => { clearTimeout(blockTimer.current); cancelAnimationFrame(frame.current) }, [])

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (g.current?.moved) finish(true) // a stale gesture never ended: drop it
    g.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, drag: 0, samples: [] }
  }
  const onPointerMove = (e) => {
    const s = g.current
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (!s.moved) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { g.current = null; return }
      if (Math.abs(dx) < SLOP) return
      s.moved = true
      blockClick.current = true
      try { railRef.current?.setPointerCapture?.(e.pointerId) } catch { /* not capturable */ }
      // The end of the gesture is caught on the window too: on iOS the up can
      // land outside the rail, and a drag left open strands the rail offset.
      const end = (ev) => { if (ev.pointerId === s.id) finish(ev.type === 'pointercancel') }
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
      s.off = () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end) }
      // Grab the rail where it is, mid-roll included: read the drawn position,
      // not the target, and stop the roll there.
      const track = trackRef.current
      fade.current?.cancel() // a long jump's fade gives way to the finger
      fade.current = null
      const m = new DOMMatrixReadOnly(getComputedStyle(track).transform)
      const c0 = (width / 2 - CELL / 2 - m.m41) / PITCH
      s.base = (selOff - c0) * PITCH
      place(c0, 0)
      setWide(true)
    }
    s.samples.push({ x: e.clientX, t: e.timeStamp })
    if (s.samples.length > 12) s.samples.shift()
    s.drag = dragOffset(s.base + slopped(dx), selOff)
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => place(selOff - s.drag / PITCH, 0))
  }
  // Settle where a flick would carry the rail from the last drawn offset,
  // not from the up event's coordinates (which iOS can report differently).
  function finish(cancelled) {
    const s = g.current
    g.current = null
    if (!s || !s.moved) return
    s.off?.()
    cancelAnimationFrame(frame.current)
    // The click that follows a drag's release must not pick a day.
    clearTimeout(blockTimer.current)
    blockTimer.current = setTimeout(() => { blockClick.current = false }, 300)
    const { value: v, today: t, selOff: off } = live.current
    const steps = cancelled ? 0 : releaseSteps(s.drag, velocity(s.samples))
    const next = stepDay(v, steps, t)
    const reduce = prefersReducedMotion()
    if (reduce) setWide(false) // the release jumps: no settle to wait for
    if (next !== v) { how.current = 'drag'; onChange(next); return }
    glide(off, reduce ? 0 : settleMs(s.drag))
  }

  // ---- Trackpad --------------------------------------------------------------
  // Non-passive, so a sideways two-finger swipe is the rail's and never the
  // browser's back gesture. One day per PITCH, one step per 120ms at most.
  useEffect(() => {
    const el = railRef.current
    let st = { acc: 0, last: -Infinity }
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      const { value: v, today: t, onChange: change } = live.current
      const dx = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX
      const r = wheelStep(st, { dx, t: e.timeStamp, atToday: v === t })
      st = r.state
      if (!r.step) return
      const next = stepDay(v, r.step, t)
      if (next !== v) { how.current = 'roll'; change(next) }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // ---- Keys ------------------------------------------------------------------
  // Home is the earliest day with records (imported history included).
  const home = minDate && minDate < value ? minDate : value
  const onKeyDown = (e) => {
    const a = keyAction(e.key)
    if (!a) return
    e.preventDefault()
    const next = a.steps ? stepDay(value, a.steps, today) : a.to === 'end' ? today : home
    if (next === value) return
    how.current = a.to === 'home' ? 'jump' : 'roll'
    onChange(next)
  }

  const pick = (d) => {
    if (blockClick.current || d.future || d.selected) return
    how.current = 'roll'
    onChange(d.iso)
  }

  // ---- Calendar --------------------------------------------------------------
  // Green while its picker is open. A class, not :focus-within, which keeps
  // the glyph green after a mouse pick on desktop.
  const [calOpen, setCalOpen] = useState(false)
  // Keyboard focus gets the soft well. Tracked by hand as well as through
  // :focus-visible, which WebKit never matches on a date input.
  const [calKbd, setCalKbd] = useState(false)
  const calPointer = useRef(false)
  const calRef = useRef(null)
  // Native listeners: WebKit fires focus and blur on a date input but not
  // focusin / focusout, which React's onFocus / onBlur listen to.
  useEffect(() => {
    const el = calRef.current
    if (!el) return undefined
    const close = () => setCalOpen(false)
    const focus = () => { setCalKbd(!calPointer.current); calPointer.current = false }
    const blur = () => { setCalOpen(false); setCalKbd(false) }
    el.addEventListener('cancel', close)
    el.addEventListener('focus', focus)
    el.addEventListener('blur', blur)
    return () => {
      el.removeEventListener('cancel', close)
      el.removeEventListener('focus', focus)
      el.removeEventListener('blur', blur)
    }
  }, [])

  const selected = days.find(d => d.selected)
  const valueText = selected ? `${selected.today ? 'Today, ' : ''}${selected.long}` : value
  const minOff = Math.min(minDate ? daysBetween(today, minDate) : selOff, selOff)

  return (
    <div className="day-rail-row">
      <div
        ref={railRef}
        className="day-rail ds-control"
        role="slider"
        tabIndex={0}
        aria-label="Day"
        aria-valuemin={minOff}
        aria-valuemax={0}
        aria-valuenow={selOff}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => finish(false)}
        onPointerCancel={() => finish(true)}
        onLostPointerCapture={() => { if (g.current?.moved) finish(false) }}
      >
        <span className="day-rail-chip" aria-hidden="true" />
        <div ref={trackRef} className="day-rail-track" onTransitionEnd={onTransitionEnd}>
          {width > 0 && days.map(d => (
            <button
              key={d.iso}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              data-off={d.offset}
              className={`day-cell${d.selected ? ' is-selected' : ''}${d.today ? ' is-today' : ''}${d.future ? ' is-future' : ''}`}
              style={{ left: d.offset * PITCH }}
              onClick={() => pick(d)}
            >
              <span className="day-cell-name">{d.weekday}</span>
              <span className="day-cell-num tnum">{d.num}</span>
            </button>
          ))}
        </div>
      </div>
      {/* The calendar: a native date input laid over the glyph, invisible
          (tapping a real date input is what opens the picker in a
          WKWebView). Clipped so its hit area cannot spill. */}
      <span
        className={`week-strip-cal${calOpen ? ' is-open' : ''}${calKbd ? ' is-kbd' : ''}`}
        onPointerDown={() => { calPointer.current = true }}
      >
        <Icon name="calendar" size={18} aria-hidden="true" />
        <input
          ref={calRef}
          type="date"
          aria-label={`Pick a day, showing ${valueText}`}
          value={value}
          max={today}
          onClick={(e) => { setCalOpen(true); openDatePicker(e.currentTarget) }}
          onKeyDown={(e) => { if (e.key === 'Escape') setCalOpen(false) }}
          onChange={(e) => {
            setCalOpen(false)
            if (!e.target.value || e.target.value === value) return
            how.current = 'jump'
            onChange(e.target.value > today ? today : e.target.value)
          }}
        />
      </span>
    </div>
  )
}
