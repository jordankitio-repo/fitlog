// The segmented control's rules (docs/features/glass-toggles/spec.md §2, §3).
// Pure, so keyboard and snap/glide behaviour are unit-tested; ui/Segmented
// only measures and renders. The lens geometry and the glide/stretch rule are
// the island's own (utils/islandSelector.js), imported, never copied.
import { measureLens, nextSelector } from './islandSelector'

// Radio-group keys (WAI-ARIA APG radio group): Left/Up go back, Right/Down go
// forward, both wrap; Home and End jump to the ends. Returns the index to move
// to, or null when the key is not one of ours (the browser keeps it).
export function keyTarget(key, index, count) {
  if (count < 1) return null
  const i = index < 0 ? 0 : index
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      return (i - 1 + count) % count
    case 'ArrowRight':
    case 'ArrowDown':
      return (i + 1) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}

// The track's padding is the lens's 2px inset (spec §1: track 32 = 2 + 28 + 2,
// lens 28 tall), so the lens is the segment's own rect.
export const SEG_LENS_INSET = 0

// The next lens state.
//   prev        the current state, or null
//   trackWidth  the track's width now; 0 means it is not laid out (a
//               collapsed disclosure), so the state resets and the lens SNAPS
//               when the track shows again, rather than gliding in from 0
//   segRect, trackRect, clientLeft, clientTop   the selected segment and the
//               track, as measured; no segRect means nothing is selected
//   key         the selected VALUE. The island passes a tab index; the value is
//               passed here instead, so a segment added in front of the
//               selected one (the pose row gaining "All") moves the lens
//               without counting as travel, and only a real selection change
//               stretches.
export function nextSegLens(prev, { trackWidth, segRect, trackRect, clientLeft = 0, clientTop = 0, key }) {
  if (!trackWidth) return null
  const lens = segRect ? measureLens(segRect, trackRect, clientLeft, clientTop, SEG_LENS_INSET) : null
  return nextSelector(prev, { lens, index: key })
}
