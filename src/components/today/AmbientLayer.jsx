import { createPortal } from 'react-dom'

// The ambient layer behind a glass page (design-system B4, layer 1): five soft
// discs in the macro hues, fixed to the VIEWPORT so it never scrolls and never
// repaints, built from stacked radial-gradients in CSS (.ambient-layer, no
// filter: blur), never animated. Portalled to <body> so no ancestor's stacking
// context or `display: none` (KeptTabs) can trap it; the page mounts it only
// while glass is on and the tab is on screen.
//
// With it, the status bar's soft scroll edge (today-glass-upgrade S15): the
// phone Today has no top bar, so content scrolled under the clock and battery
// with nothing between them. Apple's answer is a scroll edge effect, not a
// band: a blur with no fill, faded out by a mask (F8), over the status bar
// only. Over the still ambient layer it changes nothing visible, so at rest
// it is invisible; it only turns text scrolling under the glyphs into a tone.
// CSS shows it on a phone with a top safe area (styles/glass.css .scroll-edge-top).
export default function AmbientLayer() {
  if (typeof document === 'undefined') return null
  return createPortal(
    <>
      <div className="ambient-layer" aria-hidden="true" />
      <div className="scroll-edge-top" aria-hidden="true" />
    </>,
    document.body,
  )
}
