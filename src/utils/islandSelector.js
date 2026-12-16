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

// ---- Touch: iOS 26's tab bar (docs/features/island-touch) -----------------
// While a finger is on the bar the lens turns to clear glass and swells; a
// finger that slides more than DRAG_THRESHOLD px sideways drags it, centred
// under the finger and clamped to the bar; on release it settles on the
// nearest tab. NavBar measures and renders; the geometry lives here.

// Sideways travel, in px, before a press becomes a drag. Below it a press is
// a tap and the tab link navigates on its own.
export const DRAG_THRESHOLD = 8
export const isDrag = (dx, threshold = DRAG_THRESHOLD) => Math.abs(dx) > threshold

// The held lens grows by the same px on every side, a droplet rather than a
// zoom, so a wide lens (a coach's two tabs) does not balloon past the screen.
// 42 + 2 x 5 = 52 tall: the lens sits LENS_INSET + 1 border = 4px in from the
// bar's outer edge, so it ends 1px past the 50px bar, top, bottom and at the
// end tabs, never clipped (the bar does not clip its children). Returned as
// the two `scale` factors (y 52 / 42 = 1.238).
export const LENS_SWELL = 5
export function lensSwell(w, h, grow = LENS_SWELL) {
  if (!(w > 0) || !(h > 0)) return { x: 1, y: 1 }
  const r = (n) => Math.round(n * 1e6) / 1e6
  return { x: r((w + grow * 2) / w), y: r((h + grow * 2) / h) }
}

// The dragged lens's x (padding-box px, like measureLens): centred under the
// finger, clamped between the first and the last tab's resting lens.
//   pointerX    the finger's clientX
//   barLeft     the bar's getBoundingClientRect().left
//   clientLeft  the bar's border (absolute children place from the padding box)
//   innerWidth  the bar's clientWidth (padding box)
//   w           the lens width
export function dragLensX(pointerX, { barLeft, clientLeft = 0, innerWidth, w, inset = LENS_INSET }) {
  const x = pointerX - barLeft - clientLeft - w / 2
  const min = inset
  const max = Math.max(min, innerWidth - inset - w)
  return Math.min(max, Math.max(min, x))
}

// The dragged lens's x when it moves BY the finger's travel from where it
// rested (no jump to under the finger, which needed a catch animation and
// snapped when it ended): rest x + dx, clamped like dragLensX.
// The travel past DRAG_THRESHOLD is what moves it, so it starts from rest the
// moment the drag begins instead of hopping the threshold's 8px at once.
export function dragLensBy(restX, dx, { innerWidth, w, inset = LENS_INSET }, threshold = DRAG_THRESHOLD) {
  const min = inset
  const max = Math.max(min, innerWidth - inset - w)
  const travel = Math.sign(dx) * Math.max(0, Math.abs(dx) - threshold)
  return Math.min(max, Math.max(min, restX + travel))
}

// The tab whose centre is nearest the lens centre (both padding-box px). On an
// exact tie the left tab wins. -1 when there are no tabs.
export function nearestTab(centre, centres) {
  let best = -1
  let gap = Infinity
  centres.forEach((c, i) => {
    const d = Math.abs(c - centre)
    if (d < gap) { gap = d; best = i }
  })
  return best
}

// A drag released over the tab it started from settles back with the glide
// AND the stretch, like any travel; a release that barely moved the lens
// (an end tab dragged outward is clamped in place) only glides, so it does
// not wobble. A tab change gets its stretch from nextSelector instead.
export function settleInPlace(s, dragX, minTravel = 4) {
  if (!s || s.hidden || !Number.isFinite(dragX) || Math.abs(dragX - s.x) <= minTravel) return s
  return { ...s, glide: true, stretch: s.stretch + 1 }
}

// The phone tab bar's tabs, by role. Profile is not a tab (the avatar in the
// page head is the way in), and a coach's lone Clients is not navigation, so
// the bar hides for a coach (NavBar).
export function tabLinks(role) {
  if (role === 'coach') return [{ to: '/', label: 'Clients' }]
  return [
    // Today is the day against its targets and everything logged in it;
    // Progress is how it is going over weeks. Named for that split: "My
    // Progress" and "Log" left a reader unsure which one held today.
    { to: '/', label: 'Progress' },
    { to: '/log', label: 'Today' },
    // Everything from the coach, in one place. See pages/Coach.jsx.
    ...(role === 'client' ? [{ to: '/coach', label: 'Coach' }] : []),
  ]
}

// Which tab owns a route. /reports/:id is the coach surface's detail pane --
// the same page with the rail still on it -- so it lights Coach rather than
// leaving the bar with nothing marked while the reader is open.
export function isTabActive(to, path) {
  if (to === '/') return path === '/'
  if (to === '/coach') return path.startsWith('/coach') || path.startsWith('/reports')
  return path === to || path.startsWith(to + '/')
}

export const tabIndex = (path, role) => tabLinks(role).findIndex((l) => isTabActive(l.to, path))

// The page slide's direction on a route change (tab-slide): 1 when the lens
// travels right (the new page comes in from the right), -1 left, 0 when it
// does not travel from one tab to another (no tab lit on either end, or the
// same tab, or a coach's single tab).
export function tabSlideDir(fromPath, toPath, role) {
  const a = tabIndex(fromPath, role)
  const b = tabIndex(toPath, role)
  if (a < 0 || b < 0 || a === b) return 0
  return b > a ? 1 : -1
}
