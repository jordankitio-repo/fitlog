// Where the mobile tab bar's selection lens sits, and when it glides and
// stretches (docs/features/island-glass/design-spec.md C3, C6 option B, Q2).
// Pure, so the geometry and the retrigger rule are unit-tested; NavBar only
// measures and renders.

// The lens is the tab's rect inset 3px on every side. With the bar a 50px
// capsule (radius 25) and a 1px border, 25 - 1 - 3 = 21 = half the 42px lens,
// so a 999px lens is concentric with the bar, end tabs included (they sit
// 1 + 3 = 4px from the bar's outer edge on every side).
export const LENS_INSET = 3

// tabRect and barRect are getBoundingClientRect()s. `position: absolute`
// places from the bar's PADDING box, so its border (clientLeft/clientTop) is
// taken off; measuring from the border box put the selector 1px right and
// 1px down of its tab (design-spec F9).
export function measureLens(tabRect, barRect, clientLeft = 0, clientTop = 0, inset = LENS_INSET) {
  return {
    x: tabRect.left - barRect.left - clientLeft + inset,
    y: tabRect.top - barRect.top - clientTop + inset,
    w: tabRect.width - inset * 2,
    h: tabRect.height - inset * 2,
  }
}

// The next selector state.
//   lens      measured lens, or null when no tab owns the route
//   index     the active tab's index
//   launching the launch splash is up (the landing redirect must not glide)
// It snaps on first paint and under the splash, glides from then on, and
// stretches only when it travels from one tab to ANOTHER: not on first
// paint, not under the splash, not on a resize of the same tab, and not when
// it reappears after a route no tab owns. `stretch` is a counter: NavBar keys
// the lens fill on it, so each change remounts the fill and replays the
// keyframe. `played` is the last stretch whose keyframe has ended.
export function nextSelector(prev, { lens, index, launching = false }) {
  if (!lens) return prev ? { ...prev, hidden: true, index: -1 } : null
  const glide = Boolean(prev) && !launching
  const travels = glide && !prev.hidden && prev.index !== index
  const stretch = (prev?.stretch ?? 0) + (travels ? 1 : 0)
  return { ...lens, index, hidden: false, glide, stretch, played: prev?.played ?? 0 }
}

// The stretch has played once its keyframe ended. The fill then carries no
// .is-stretching, so a remount of the same fill (the bar coming back after
// the viewport crossed 600px, e.g. an iPhone turned to landscape and back)
// does not replay it (island-glass C-2).
export const stretchPlayed = (s, n) => (s ? { ...s, played: Math.max(s.played ?? 0, n) } : s)
export const isStretching = (s) => Boolean(s) && s.stretch > (s.played ?? 0)
