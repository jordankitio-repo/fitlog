import { createPortal } from 'react-dom'

// The ambient layer behind a glass page (design-system B4, layer 1): five soft
// discs in the macro hues, fixed to the VIEWPORT so it never scrolls and never
// repaints, built from stacked radial-gradients in CSS (.ambient-layer, no
// filter: blur), never animated. Portalled to <body> so no ancestor's stacking
// context or `display: none` (KeptTabs) can trap it; the page mounts it only
// while glass is on and the tab is on screen.
export default function AmbientLayer() {
  if (typeof document === 'undefined') return null
  return createPortal(<div className="ambient-layer" aria-hidden="true" />, document.body)
}
