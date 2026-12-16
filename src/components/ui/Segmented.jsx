import { useLayoutEffect, useRef, useState } from 'react'
import { dragLensBy, isDrag, isStretching, lensSwell, nearestTab, settleInPlace, stretchPlayed } from '../../utils/islandSelector'
import { keyTarget, nextSegLens } from '../../utils/segmented'
import './segmented.css'

// The app's one segmented control: choose one of a few views, always one
// selected (docs/features/glass-toggles/spec.md). iOS 26's control: a recessed
// capsule track and ONE glass lens that glides to the selected segment and
// stretches along its travel, the island's lens and motion in a neutral tint.
// The geometry and the snap / glide / stretch rule are the island's own
// (utils/islandSelector.js through utils/segmented.js); this only measures
// and renders.
//
//   options   [{ value, label, name?, icon? }]. `name` is the accessible name
//             when the label is short or an icon ("W" is "Last 7 days").
//   value     the selected option's value
//   onChange  called with the new value (never with the current one)
//   ariaLabel the group's accessible name
//
// Touch, the island's (island-touch): while a finger is on the track the lens
// turns to clear glass and swells; a sideways slide past 8px drags it by the
// finger's travel, the segment under it takes the selected ink, and release
// selects that segment. A press that does not slide stays the segment's own
// click. The page still scrolls vertically through the track (pan-y).
//
// Clicks stop here: a segmented control in a collapsible section header must
// never fold the section it just changed (RangePicker's rule, now everyone's).
// The track's 2px padding: the dragged lens is clamped inside it.
const SEG_TRACK_PAD = 2
// The held lens grows 3px on every side: 34 tall in the 32 track, 1px past it.
const SEG_SWELL = 3
// Event handlers' clock (the drag's stray-click window), out of the component
// so the render-purity lint sees it is never read while rendering.
const clock = () => performance.now()

export default function Segmented({ options, value, onChange, ariaLabel, className = '' }) {
  const trackRef = useRef(null)
  const btnRefs = useRef([])
  const [lens, setLens] = useState(null)
  // A drag dropped on another segment: the next placement keeps the stretch
  // count (the lens is already under the finger, so no stretch).
  const droppedAt = useRef(null)
  const selected = options.findIndex(o => o.value === value)
  const single = options.length === 1
  // A string that changes when the segments do, so the lens re-measures when
  // one is added or removed (the pose row gaining "All").
  const shape = options.map(o => String(o.value)).join('|')

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const place = () => {
      const seg = btnRefs.current[selected]
      const dropped = droppedAt.current
      droppedAt.current = null
      setLens(s => {
        const n = nextSegLens(s, {
        trackWidth: track.offsetWidth,
        segRect: seg ? seg.getBoundingClientRect() : null,
        trackRect: track.getBoundingClientRect(),
        clientLeft: track.clientLeft,
        clientTop: track.clientTop,
        key: value,
        })
        return dropped != null && s && n ? { ...n, stretch: s.stretch } : n
      })
    }
    place()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(place)
    ro.observe(track)
    return () => ro.disconnect()
  }, [selected, value, shape])

  const [press, setPress] = useState(null) // null | { x: number | null, hover }
  const gesture = useRef(null)
  const swallowClickUntil = useRef(0)
  const dragging = press?.x != null

  function onPointerDown(e) {
    if (!lens || single || !e.isPrimary || gesture.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    swallowClickUntil.current = 0
    gesture.current = { id: e.pointerId, startX: e.clientX, drag: null, hover: selected }
    setPress({ x: null, hover: selected })
  }

  function onPointerMove(e) {
    const g = gesture.current
    const track = trackRef.current
    if (!g || e.pointerId !== g.id || !track) return
    if (!g.drag) {
      if (!isDrag(e.clientX - g.startX)) return
      const r = track.getBoundingClientRect()
      g.drag = {
        geo: { innerWidth: track.clientWidth, w: lens.w, inset: SEG_TRACK_PAD },
        centres: btnRefs.current.slice(0, options.length).map((b) => {
          const br = b.getBoundingClientRect()
          return br.left - r.left - track.clientLeft + br.width / 2
        }),
        restX: lens.x,
        x: lens.x,
      }
      try { track.setPointerCapture(e.pointerId) } catch { /* the pointer is already gone */ }
    }
    const x = dragLensBy(g.drag.restX, e.clientX - g.startX, g.drag.geo)
    g.hover = nearestTab(x + g.drag.geo.w / 2, g.drag.centres)
    g.drag.x = x
    setPress({ x, hover: g.hover })
  }

  function endPress(e, cancelled) {
    const g = gesture.current
    if (!g || e.pointerId !== g.id) return
    gesture.current = null
    setPress(null)
    if (!g.drag) return
    swallowClickUntil.current = clock() + 600
    const target = cancelled ? selected : g.hover
    if (target >= 0 && target !== selected) {
      droppedAt.current = g.drag.x
      setLens((s) => (s ? { ...s, x: g.drag.x, glide: true } : s))
      choose(target)
    } else setLens((s) => settleInPlace(s, g.drag.x))
  }

  function onClickCapture(e) {
    if (clock() < swallowClickUntil.current) {
      swallowClickUntil.current = 0
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const inkIndex = dragging ? press.hover : selected
  const swell = lens ? lensSwell(lens.w, lens.h, SEG_SWELL) : null

  const choose = (i) => {
    const o = options[i]
    if (o && o.value !== value) onChange(o.value)
  }

  const onKeyDown = (e) => {
    const to = keyTarget(e.key, selected, options.length)
    if (to === null) return
    e.preventDefault()
    btnRefs.current[to]?.focus()
    choose(to)
  }

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={`seg${single ? ' is-single' : ''}${press ? ' is-pressed' : ''}${dragging ? ' is-dragging' : ''}${className ? ` ${className}` : ''}`}
      onClick={(e) => e.stopPropagation()}
      onClickCapture={onClickCapture}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endPress(e, false)}
      onPointerCancel={(e) => endPress(e, true)}
      onDragStart={(e) => e.preventDefault()}
      onKeyDown={onKeyDown}
    >
      {options.map((o, i) => {
        const on = i === selected
        return (
          <button
            key={String(o.value)}
            ref={(el) => { btnRefs.current[i] = el }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.name || (typeof o.label === 'string' ? o.label : undefined)}
            title={o.icon ? (o.name || undefined) : undefined}
            // Roving tabindex: Tab lands on the checked segment (the first
            // when none is), arrows move within the group.
            tabIndex={on || (selected < 0 && i === 0) ? 0 : -1}
            // ds-control: out of the blanket button hover/press (index.css),
            // whose filter and 0.97 scale would replace the ink transition.
            className={`ds-control seg-btn${i === inkIndex ? ' is-inked' : ''}`}
            onClick={() => choose(i)}
          >
            {o.icon && <span className="seg-icon" aria-hidden="true">{o.icon}</span>}
            {o.label != null && o.label !== '' && (
              // data-label: the semibold copy that reserves the selected
              // width, so the weight change never shifts the lens.
              <span className="seg-label" data-label={o.label}>{o.label}</span>
            )}
          </button>
        )
      })}
      {/* After the segments in the DOM so the held-segment lift is a sibling
          selector (no :has(), iOS 15); painted under them (z-index). */}
      {lens && (
        <span
          aria-hidden="true"
          className={`seg-lens${lens.glide ? ' is-gliding' : ''}`}
          style={{
            width: lens.w, height: lens.h,
            transform: `translate(${dragging ? press.x : lens.x}px, ${lens.y}px)`,
            opacity: lens.hidden && !dragging ? 0 : 1,
            '--seg-swell-x': swell.x,
            '--seg-swell-y': swell.y,
          }}
        >
          {/* Never remounted (a remount snapped a held swell back): each change
              adds .is-stretching, which plays the keyframe; once played the
              class goes, so the next change replays it. */}
          <span
            className={`seg-lens-fill${isStretching(lens) ? ' is-stretching' : ''}`}
            onAnimationEnd={(e) => {
              if (e.animationName === 'gnav-lens-stretch') setLens(s => stretchPlayed(s, lens.stretch))
            }}
          />
        </span>
      )}
    </div>
  )
}
