import { DragOverlay } from '@dnd-kit/core'
import { prefersReducedMotion } from '../utils/motion'

// dnd-kit's DragOverlay, with its drop animation switched off under reduced
// motion.
//
// The default drop animation (the lifted copy gliding back into place) runs on
// the Web Animations API, so neither the global `prefers-reduced-motion` rule
// in index.css nor the in-app `data-motion` attribute reaches it: both damp
// CSS animation and transition durations, and element.animate() is neither.
// prefersReducedMotion() reads the in-app setting first and falls back to the
// OS one, the same order the stylesheet uses.
//
// null is dnd-kit's "no drop animation": the overlay is removed on drop and the
// row is simply in its new place. undefined leaves dnd-kit's default.
//
// Every DragOverlay in src goes through this, so a new drag surface cannot
// forget the setting (guarded by MotionDragOverlay.test.jsx).
export default function MotionDragOverlay(props) {
  return <DragOverlay dropAnimation={prefersReducedMotion() ? null : undefined} {...props} />
}
