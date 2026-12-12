import { createPreference } from './preference'

// Motion preference: 'system' | 'reduced' | 'full'.
//
// WHY AN OVERRIDE IS NOT THE WHOLE JOB. The app already had a
// `prefers-reduced-motion` rule, and it covered exactly one animation — the
// loading mark. Everything else kept its transitions: every control hover,
// every toggle knob, the splash fade, the toast. So "we honour reduced motion"
// was true of one element and false of the screen, and adding a switch on top
// of that would have been a switch that mostly did nothing.
//
// index.css now damps animation and transition globally, keyed off BOTH the
// media query and this attribute, so the OS setting still works with no
// JavaScript at all and the override only ever adds to it.
//
// 'full' exists for the person whose OS reduces motion system-wide but who
// wants this app to animate anyway. Without it the OS setting would be a
// ceiling rather than a default, which is the thing people dislike about
// system-wide switches.
const motion = createPreference({
  key: 'gardnr-motion',
  values: ['system', 'reduced', 'full'],
  fallback: 'system',
  // 'system' resolves to no attribute at all, leaving the media query in
  // charge. Resolving it to a concrete value here would mean a browser with
  // JavaScript disabled got whatever this module last guessed.
  resolve: (pref) => (pref === 'system' ? null : pref),
  apply: (resolved) => {
    const root = document.documentElement
    if (resolved) root.setAttribute('data-motion', resolved)
    else root.removeAttribute('data-motion')
  },
})

export const getMotionPref = motion.read
export const setMotionPref = motion.set
export const useMotionPref = motion.usePreference
export const initMotion = () => motion.init('(prefers-reduced-motion: reduce)')

// For JavaScript that animates on its own, where CSS cannot reach it.
//
// `scrollIntoView({ behavior: 'smooth' })` is the case that matters here: the
// behaviour is named in the call, so the CSS `scroll-behavior` property and
// every reduced-motion rule in the stylesheet are simply not consulted. A
// settings page that smooth-scrolls to a section is exactly the animation
// someone with vestibular sensitivity turned the setting on to avoid.
export function prefersReducedMotion() {
  const pref = motion.read()
  if (pref === 'reduced') return true
  if (pref === 'full') return false
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

// The value to hand `scrollIntoView` / `scrollTo`, so call sites read as the
// intent ("scroll there") rather than as a branch.
export function scrollBehavior() {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

// The Today day-change motion (docs/features/today-template/day-change-motion.md
// §0). The same numbers as the `--ease-*` / `--dur-*` tokens in index.css, so
// Web Animations and rAF code never carry literals of their own.
export const EASE_GLIDE = 'cubic-bezier(0.32, 0.72, 0, 1)' // the house curve
export const EASE_EXIT = 'cubic-bezier(0.4, 0, 1, 1)'
export const DUR_EXIT = 140 // content out
export const DUR_ENTER = 280 // content in, transform
export const DUR_ENTER_FADE = 200 // content in, opacity
export const DUR_COLOR = 150
// Reduced motion: opacity only, shorter (§7).
export const DUR_EXIT_REDUCED = 90
export const DUR_ENTER_REDUCED = 120
// Content travel (§2), title travel (§3), title fade-in (§3).
export const CONTENT_SHIFT = 24
export const TITLE_SHIFT = 8
export const DUR_TITLE = 240
// Slow load (§2): the skeleton shows only if data is this late, stays at least
// this long once shown, fades in and out at these speeds.
export const SKELETON_DELAY = 400
export const SKELETON_MIN = 300
export const DUR_SKELETON_IN = 150
export const DUR_SKELETON_OUT = 120
// Rail long jump (§1): cells out, cut, cells in.
export const DUR_RAIL_FADE_OUT = 100
export const DUR_RAIL_FADE_IN = 180
