import { useLayoutEffect, useRef, useState } from 'react'
import { isStretching, stretchPlayed } from '../../utils/islandSelector'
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
// Clicks stop here: a segmented control in a collapsible section header must
// never fold the section it just changed (RangePicker's rule, now everyone's).
export default function Segmented({ options, value, onChange, ariaLabel, className = '' }) {
  const trackRef = useRef(null)
  const btnRefs = useRef([])
  const [lens, setLens] = useState(null)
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
      setLens(s => nextSegLens(s, {
        trackWidth: track.offsetWidth,
        segRect: seg ? seg.getBoundingClientRect() : null,
        trackRect: track.getBoundingClientRect(),
        clientLeft: track.clientLeft,
        clientTop: track.clientTop,
        key: value,
      }))
    }
    place()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(place)
    ro.observe(track)
    return () => ro.disconnect()
  }, [selected, value, shape])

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
      className={`seg${single ? ' is-single' : ''}${className ? ` ${className}` : ''}`}
      onClick={(e) => e.stopPropagation()}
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
            className="ds-control seg-btn"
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
            transform: `translate(${lens.x}px, ${lens.y}px)`,
            opacity: lens.hidden ? 0 : 1,
          }}
        >
          {/* Keyed on the stretch count, exactly like the island's fill: a
              new key remounts it and replays the stretch on each change. */}
          <span
            key={lens.stretch}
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
