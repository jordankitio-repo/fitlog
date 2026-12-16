import { useLayoutEffect, useRef } from 'react'
import { tabSlideDir } from '../utils/islandSelector'
import { prefersReducedMotion, EASE_GLIDE, DUR_ENTER, DUR_ENTER_FADE, DUR_ENTER_REDUCED, CONTENT_SHIFT } from '../utils/motion'

// The tab change, on a phone: the new tab's page comes in from the lens's
// side, the In of Today's day-change motion (useDaySwap,
// docs/features/today-template/day-change-motion.md §2): 24px, 280ms, fade
// 200ms. The page that was up goes at once, as on an iOS tab bar.
//
// The Out half of the day change was tried first (founder, Dec 15) and read
// as a blink between two motions: on a tab change the whole screen empties,
// head included, where the day change keeps its title and strip. In only is
// what he chose.
//
// Only when the lens travels from one tab to another, on a push (a tap or a
// drag on the bar; never Back, where Safari already slides its own snapshot,
// nor a replace like the launch redirect), with no splash up, at the bar's
// widths. A press during the In starts a new one on the newest tab.
//
// What moves is the page's own [data-tab-surface] element: the kept tab's
// wrapper is display: contents (no box), and moving any ancestor of Coach's
// fixed phone layout would collapse it. `translate`, not transform, so it
// stacks on whatever the page already transforms; transform where the
// separate property is missing. [data-tab-follow] children (Today's pinned
// pair, portalled out of the page) fade with it, in place: they are pinned
// above the bar, and each pin fades, never the bar (a faded parent would cut
// the pins' blur, today.css). Nothing is left on any element afterwards.

const PHONE = '(max-width: 600px)'

function visibleSurface() {
  return Array.from(document.querySelectorAll('[data-tab-surface]'))
    .find((el) => el.getClientRects().length > 0) || null
}

const hasTranslate = () => typeof CSS !== 'undefined' && Boolean(CSS.supports?.('translate', '1px'))
const at = (px) => (hasTranslate() ? { translate: `${px}px 0px` } : { transform: px ? `translateX(${px}px)` : 'none' })

function slides(navType) {
  if (navType !== 'PUSH') return false
  if (typeof document === 'undefined' || document.getElementById('splash')) return false
  return Boolean(window.matchMedia?.(PHONE).matches)
}

export function useTabSlide({ path, navType, role }) {
  const prev = useRef(path)
  // The running In: the surface's animations (with their keyframes, so they
  // can be carried onto a replacement element), the followers', and the
  // first-frame hold.
  const st = useRef({ run: null, pending: null })

  function stop() {
    const s = st.current
    if (s.pending) { s.pending.cancelled = true; s.pending.release(); s.pending = null }
    const run = s.run
    s.run = null
    if (!run) return
    run.watch?.disconnect()
    run.anims.forEach((a) => a.cancel())
    run.follow.forEach((a) => a.cancel())
    run.el.style.willChange = ''
  }

  // Play `specs` ([keyframes, options] pairs) on the surface, and `fade` on
  // each follower. A page that swaps its surface for a new element mid-In
  // (Coach's skeleton for its loaded layout, on a first visit) would drop the
  // motion with the old element, so while it runs a replaced surface hands it
  // on to the one now on screen, at the same point. A mutation observer, not
  // a frame loop: it runs before the paint, so the new element is never seen
  // without the motion.
  function play(el, specs, fade) {
    el.style.willChange = 'transform, opacity'
    const run = {
      el,
      specs,
      anims: specs.map(([kf, opts]) => el.animate(kf, opts)),
      follow: Array.from(document.querySelectorAll('[data-tab-follow] > *'), (f) => f.animate?.(...fade)).filter(Boolean),
      watch: null,
    }
    if (typeof MutationObserver !== 'undefined') {
      run.watch = new MutationObserver(() => {
        if (st.current.run !== run || run.el.isConnected) return
        const next = visibleSurface()
        if (!next?.animate) return
        const old = run.anims
        run.el = next
        next.style.willChange = 'transform, opacity'
        run.anims = run.specs.map(([kf, opts], i) => {
          const a = next.animate(kf, opts)
          a.currentTime = old[i].currentTime
          return a
        })
        old.forEach((a) => a.cancel())
        settle(run)
      })
      run.watch.observe(document.body, { childList: true, subtree: true })
    }
    st.current.run = run
    settle(run)
  }

  function settle(run) {
    Promise.all(run.anims.map((a) => a.finished)).then(() => {
      if (st.current.run !== run) return
      run.watch?.disconnect()
      st.current.run = null
      run.el.style.willChange = ''
    }, () => { /* cancelled by a newer change, or handed on */ })
  }

  useLayoutEffect(() => {
    const from = prev.current
    prev.current = path
    if (from === path) return
    stop()
    const dir = tabSlideDir(from, path, role)
    if (!dir || !slides(navType)) return
    const el = visibleSurface()
    if (!el?.animate) return
    const reduce = prefersReducedMotion()
    const fadeIn = [[{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? DUR_ENTER_REDUCED : DUR_ENTER_FADE, easing: EASE_GLIDE }]
    const specs = [fadeIn]
    if (!reduce) specs.push([[at(dir * CONTENT_SHIFT), at(0)], { duration: DUR_ENTER, easing: EASE_GLIDE }])
    // A page coming back from display: none costs a long first frame (its
    // whole layout and glass, ~40ms on the simulator). Started now, the In
    // spent that frame on its clock and its first visible frame was already
    // 60% faded in: a pop. So the page is held at the In's start for that
    // frame, and the In starts on the frame after, every step of it on screen.
    // Held with a still animation, not an inline style: an inline opacity
    // would run the pins' own opacity transition, and they flashed in.
    const still = (kf) => [kf, kf]
    const holds = [
      el.animate(still({ opacity: 0, ...(reduce ? {} : at(dir * CONTENT_SHIFT)) }), { duration: 60000, fill: 'both' }),
      ...Array.from(document.querySelectorAll('[data-tab-follow] > *'), (f) => f.animate?.(still({ opacity: 0 }), { duration: 60000, fill: 'both' })),
    ].filter(Boolean)
    const pending = { cancelled: false, release: () => holds.forEach((h) => h.cancel()) }
    st.current.pending = pending
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (pending.cancelled) return
      st.current.pending = null
      play(el, specs, fadeIn)
      pending.release() // after the In exists: no frame between
    }))
  }, [path]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => stop, [])
}
