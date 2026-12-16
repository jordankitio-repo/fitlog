import { useLayoutEffect, useRef, useState } from 'react'
import { tabSlideDir } from '../utils/islandSelector'
import {
  prefersReducedMotion, EASE_GLIDE, EASE_EXIT, DUR_EXIT, DUR_ENTER, DUR_ENTER_FADE,
  DUR_EXIT_REDUCED, DUR_ENTER_REDUCED, CONTENT_SHIFT,
} from '../utils/motion'

// The tab change, on a phone: Today's day-change motion (useDaySwap,
// docs/features/today-template/day-change-motion.md §2) between tabs.
//
//   Out  the page on screen eases out the other way from the lens, 140ms.
//   In   the new tab's page comes in from the lens's side, 280ms (fade 200).
//
// The route changes on the tap, so the lens glides at once; only what is on
// screen trails it: the kept tab that was up stays shown, and active (its
// head's bell and avatar, Today's pinned pair), through the Out, then the new
// one comes in. No hold for data (the day change
// waits for its reads): a kept tab is already loaded, and a first visit slides
// its skeleton in.
//
// Only when the lens travels from one tab to another, on a push (a tap or a
// drag on the bar; never Back, where Safari already slides its own snapshot,
// nor a replace like the launch redirect), with no splash up, at the bar's
// widths. A route with no kept page on screen (the report reader) skips the
// Out and only slides in. A press during the Out lets it finish and brings in
// the latest tab; a press during the In starts the Out from where the In got.
//
// What moves is the page's own [data-tab-surface] element: the kept tab's
// wrapper is display: contents (no box), and moving any ancestor of Coach's
// fixed phone layout would collapse it. `translate`, not transform, so it
// stacks on whatever the page already transforms; transform where the
// separate property is missing. Nothing is left on the element afterwards.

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

// Returns the path whose kept page is on screen.
export function useTabSlide({ path, navType, role, kept }) {
  const [swap, setSwap] = useState({ path, from: null, dir: 0, enter: 0, n: 0 })
  if (swap.path !== path) {
    const dir = tabSlideDir(swap.path, path, role)
    if (!dir || !slides(navType)) {
      setSwap({ path, from: null, dir: 0, enter: 0, n: swap.n + 1 })
    } else if (swap.from != null) {
      // An Out is under way: it finishes, and the latest tab comes in.
      setSwap({ ...swap, path, dir })
    } else {
      // The Out needs the page that was up to be a kept one (the report
      // reader is not), and the new tab already kept: a first visit mounts
      // fresh and only slides in, so it never mounts while hidden (it would
      // then refresh twice on coming into view, useTabReturn).
      const out = kept.includes(swap.path) && kept.includes(path)
      setSwap({ path, from: out ? swap.path : null, dir, enter: out ? 0 : dir, n: swap.n + 1 })
    }
  }

  // The running motion: the surface's animations (with their keyframes, so
  // they can be carried onto a replacement element) and the followers'.
  const st = useRef({ run: null, outFor: -1 })

  // Swap the running motion for `next`, cancelling the old one after the new
  // exists (no frame between), and clearing what it left on its elements.
  function swapRun(next) {
    const old = st.current.run
    st.current.run = next
    if (!old) return
    old.watch?.disconnect()
    old.anims.forEach((a) => a.cancel())
    old.follow.forEach((a) => a.cancel())
    if (old.el !== next?.el) old.el.style.willChange = ''
  }

  // Play `specs` ([keyframes, options] pairs) on the surface, and `fade` on
  // each follower. A page that swaps its surface for a new element mid-motion
  // (Coach's skeleton for its loaded layout, on a first visit) would drop the
  // motion with the old element, so while it runs, a replaced surface hands
  // the motion on to the one now on screen, at the same point. A mutation
  // observer, not a frame loop: it runs before the paint, so the new element
  // is never seen without the motion.
  function play(el, specs, fade) {
    el.style.willChange = 'transform, opacity'
    const run = {
      el, specs,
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
        if (run.onfinish) run.anims[0].onfinish = run.onfinish
        settle(run)
      })
      run.watch.observe(document.body, { childList: true, subtree: true })
    }
    swapRun(run)
    return run
  }

  // Once the surface's motion has played out, nothing is left on it (an Out
  // holds its end state, fill forwards, until the In replaces it).
  function settle(run) {
    Promise.all(run.anims.map((a) => a.finished)).then(() => {
      if (st.current.run !== run || run.specs[0][1].fill === 'forwards') return
      run.watch?.disconnect()
      st.current.run = null
      run.el.style.willChange = ''
    }, () => { /* cancelled by a newer change, or handed on */ })
  }

  useLayoutEffect(() => {
    const s = st.current
    // A newer change while an In waits for its first frame: drop it, and put
    // back what it held on the page.
    if (s.pendingIn) { s.pendingIn.cancelled = true; s.pendingIn.release?.(); s.pendingIn = null }
    if (swap.from != null) {
      if (s.outFor === swap.n) return
      s.outFor = swap.n
      const n = swap.n
      const done = () => setSwap((cur) => (cur.n === n && cur.from != null ? { ...cur, from: null, enter: cur.dir } : cur))
      const el = visibleSurface()
      if (!el?.animate) { swapRun(null); done(); return }
      const reduce = prefersReducedMotion()
      // Carry on from where an In had got to.
      let from = { opacity: 1, ...at(0) }
      if (s.run && s.run.el === el) {
        const cs = getComputedStyle(el)
        from = hasTranslate()
          ? { opacity: cs.opacity, translate: cs.translate === 'none' ? '0px 0px' : cs.translate }
          : { opacity: cs.opacity, transform: cs.transform }
      }
      const opts = { duration: reduce ? DUR_EXIT_REDUCED : DUR_EXIT, easing: EASE_EXIT, fill: 'forwards' }
      // Followers (Today's pinned pair) fade with the page but stay put: they
      // are pinned above the bar. Each pin fades, never the bar itself (a
      // faded parent would cut the pins' blur, today.css).
      const run = play(el, [[[from, { opacity: 0, ...at(reduce ? 0 : -swap.dir * CONTENT_SHIFT) }], opts]], [[{ opacity: 1 }, { opacity: 0 }], opts])
      run.onfinish = () => { if (s.run === run) done() }
      run.anims[0].onfinish = run.onfinish
      return
    }
    // The old page is hidden now: drop its held Out (it would still be faded
    // the next time its tab came up).
    swapRun(null)
    if (!swap.enter) return
    const el = visibleSurface()
    if (!el?.animate) return
    const reduce = prefersReducedMotion()
    const fadeIn = [[{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? DUR_ENTER_REDUCED : DUR_ENTER_FADE, easing: EASE_GLIDE }]
    const specs = [fadeIn]
    if (!reduce) specs.push([[at(swap.enter * CONTENT_SHIFT), at(0)], { duration: DUR_ENTER, easing: EASE_GLIDE }])
    // A page coming back from display: none costs a long first frame (its
    // whole layout and glass, ~40ms on the simulator). Started now, the In
    // spent that frame on its clock and its first visible frame was already
    // 60% faded in: a blink, then a pop. So the page is held at the In's
    // start for that frame, and the In starts on the frame after, with every
    // step of it on screen.
    const hold = (on) => {
      const targets = [el, ...document.querySelectorAll('[data-tab-follow] > *')]
      targets.forEach((t) => { t.style.opacity = on ? '0' : '' })
      if (!reduce) Object.assign(el.style, on ? at(swap.enter * CONTENT_SHIFT) : { translate: '', transform: '' })
    }
    hold(true)
    const pending = { cancelled: false, release: () => hold(false) }
    s.pendingIn = pending
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (pending.cancelled || s.pendingIn !== pending) return
      s.pendingIn = null
      const run = play(el, specs, fadeIn)
      hold(false)
      settle(run)
    }))
  }, [swap]) // eslint-disable-line react-hooks/exhaustive-deps

  return swap.from ?? path
}
