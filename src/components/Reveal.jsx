import { useEffect, useState } from 'react'

// Content under a chevron, sliding open and shut instead of appearing and
// vanishing. The same motion SectionHeader gives a whole section (a grid row
// animating 0fr to 1fr), for the rows inside one: a past check-in, a report,
// a trend's chart.
//
// It stays mounted through the closing slide, then unmounts, so a closed row
// costs nothing (a chart is not drawn for every row in a list). Reduced motion
// is honoured by the global rule, which zeroes transitions.
const MS = 260

export default function Reveal({ open, children, id, style }) {
  // In the DOM while open, and for one slide after closing. Mounting follows
  // the prop directly instead of being copied into state during render: the
  // old version called setMounted(true) mid-render, and React dropped that
  // update when it replayed the queue behind the no-op setMounted(false) the
  // closed-mount timer had left there, so a Reveal that mounted closed and sat
  // idle for 260ms never opened (design-review Round 3, V1). No render-phase
  // updates, and state only changes from timer and frame callbacks.
  const [lingering, setLingering] = useState(open)
  // Expanded. Set one frame after mounting so the 0fr to 1fr slide has a
  // start; cleared with `lingering` once the closing slide is over.
  const [shown, setShown] = useState(open)
  useEffect(() => {
    if (open) {
      let inner
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => {
          setLingering(true)
          setShown(true)
        })
      })
      return () => {
        cancelAnimationFrame(outer)
        cancelAnimationFrame(inner)
      }
    }
    const t = setTimeout(() => {
      setLingering(false)
      setShown(false)
    }, MS)
    return () => clearTimeout(t)
  }, [open])

  if (!open && !lingering) return null
  const expanded = open && shown
  return (
    <div id={id} className="reveal" style={{ gridTemplateRows: expanded ? '1fr' : '0fr', ...style }}>
      <div className="reveal-inner" style={{ opacity: expanded ? 1 : 0, transform: expanded ? 'none' : 'translateY(-6px)' }}>
        {children}
      </div>
    </div>
  )
}
