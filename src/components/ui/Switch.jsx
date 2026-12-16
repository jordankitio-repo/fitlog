import { useRef, useState } from 'react'
import './switch.css'

// The app's one on/off switch: iOS 26's 58x28 track and 36x24 pill knob,
// green on, grey off.
//
// Every switch renders this. There were three: Toggle's, a hand-rolled copy
// for "Hide calories from client" (identical only by luck), and the charts'
// "By target" at 32x18, shrunk to sit lighter in a section header, which made
// it the one odd switch out. One size everywhere, like the chips; if a switch
// looks heavy beside a heading, the fix is in the heading or the spacing.
//
// Touch, the island's (island-touch): while a finger is on it the knob turns
// into clear Liquid Glass and swells; a sideways slide drags the knob, the
// track takes the colour of the side it is on, and release lands it there
// (flipping the switch if that is the other side). A press that does not
// slide is the button's own click. Driven by pointer events (.is-pressed),
// not `:active`, which the iPhone's web view rarely applies to a tap.
//
// `onChange` receives no argument (callers flip their own state). Clicks stop
// here, so a switch inside a collapsible header never folds the section.

// The knob's travel: 58 - 36 - 2 - 2.
const TRAVEL = 18
// Sideways px before a press becomes a drag (a smaller control than the bar).
const THRESHOLD = 4
// Event handlers' clock (the drag's stray-click window), out of the component
// so the render-purity lint sees it is never read while rendering.
const clock = () => performance.now()

function knobAt(checked, dx, travel = TRAVEL, threshold = THRESHOLD) {
  const moved = Math.sign(dx) * Math.max(0, Math.abs(dx) - threshold)
  return Math.min(travel, Math.max(0, (checked ? travel : 0) + moved))
}

export default function Switch({ checked, onChange, label, disabled = false, title, style }) {
  const [press, setPress] = useState(null) // null | { x: number | null }
  const gesture = useRef(null)
  const swallowClickUntil = useRef(0)
  const dragging = press?.x != null
  const onSide = dragging ? press.x > TRAVEL / 2 : checked

  function onPointerDown(e) {
    if (disabled || !e.isPrimary || gesture.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    swallowClickUntil.current = 0
    gesture.current = { id: e.pointerId, startX: e.clientX, drag: false, x: checked ? TRAVEL : 0 }
    setPress({ x: null })
  }

  function onPointerMove(e) {
    const g = gesture.current
    if (!g || e.pointerId !== g.id) return
    const dx = e.clientX - g.startX
    if (!g.drag) {
      if (Math.abs(dx) <= THRESHOLD) return
      g.drag = true
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* the pointer is already gone */ }
    }
    g.x = knobAt(checked, dx)
    setPress({ x: g.x })
  }

  function endPress(e, cancelled) {
    const g = gesture.current
    if (!g || e.pointerId !== g.id) return
    gesture.current = null
    setPress(null)
    if (!g.drag) return
    swallowClickUntil.current = clock() + 600
    const next = g.x > TRAVEL / 2
    if (!cancelled && next !== checked) onChange()
  }

  function onClick(e) {
    e.stopPropagation()
    if (clock() < swallowClickUntil.current) {
      swallowClickUntil.current = 0
      return
    }
    if (!disabled) onChange()
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      // ds-control: out of the blanket button hover/press (index.css): its
      // 0.97 scale would fight the swell.
      className={`ds-control ds-switch${press ? ' is-pressed' : ''}${dragging ? ' is-dragging' : ''}${onSide ? ' is-on-side' : ''}`}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endPress(e, false)}
      onPointerCancel={(e) => endPress(e, true)}
      onDragStart={(e) => e.preventDefault()}
      style={style}
    >
      <span
        className="ds-switch-knob"
        aria-hidden="true"
        // Dragged: the knob sits under the finger, and its swell grows from
        // the end it is nearer, so it never pokes past the track's ends.
        style={dragging ? { translate: `${press.x}px 0`, transformOrigin: `${(press.x / TRAVEL) * 100}% 50%` } : undefined}
      />
    </button>
  )
}
