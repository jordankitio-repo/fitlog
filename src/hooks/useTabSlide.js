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

  const st = useRef({ anims: [], el: null, outFor: -1 })

  function swapAnims(next, el) {
    const old = st.current.anims
    const oldEl = st.current.el
    st.current.anims = next
    st.current.el = el
    old.forEach((a) => a.cancel()) // after the next ones exist: no frame between
    if (oldEl && oldEl !== el) oldEl.style.willChange = ''
  }

  function settle(anims, el) {
    Promise.all(anims.map((a) => a.finished)).then(() => {
      if (st.current.anims !== anims) return
      st.current.anims = []
      st.current.el = null
      el.style.willChange = ''
    }, () => { /* cancelled by a newer change */ })
  }

  useLayoutEffect(() => {
    const s = st.current
    if (swap.from != null) {
      if (s.outFor === swap.n) return
      s.outFor = swap.n
      const n = swap.n
      const done = () => setSwap((cur) => (cur.n === n && cur.from != null ? { ...cur, from: null, enter: cur.dir } : cur))
      const el = visibleSurface()
      if (!el?.animate) { swapAnims([], null); done(); return }
      const reduce = prefersReducedMotion()
      // Carry on from where an In had got to.
      let from = { opacity: 1, ...at(0) }
      if (s.anims.length && s.el === el) {
        const cs = getComputedStyle(el)
        from = hasTranslate()
          ? { opacity: cs.opacity, translate: cs.translate === 'none' ? '0px 0px' : cs.translate }
          : { opacity: cs.opacity, transform: cs.transform }
      }
      el.style.willChange = 'transform, opacity'
      const out = el.animate(
        [from, { opacity: 0, ...at(reduce ? 0 : -swap.dir * CONTENT_SHIFT) }],
        { duration: reduce ? DUR_EXIT_REDUCED : DUR_EXIT, easing: EASE_EXIT, fill: 'forwards' },
      )
      swapAnims([out], el)
      out.onfinish = () => { if (s.anims[0] === out) done() }
      return
    }
    // The old page is hidden now: drop its held Out (it would still be faded
    // the next time its tab came up).
    swapAnims([], null)
    if (!swap.enter) return
    const el = visibleSurface()
    if (!el?.animate) return
    const reduce = prefersReducedMotion()
    el.style.willChange = 'transform, opacity'
    const anims = [el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: reduce ? DUR_ENTER_REDUCED : DUR_ENTER_FADE, easing: EASE_GLIDE,
    })]
    if (!reduce) {
      anims.push(el.animate([at(swap.enter * CONTENT_SHIFT), at(0)], { duration: DUR_ENTER, easing: EASE_GLIDE }))
    }
    swapAnims(anims, el)
    settle(anims, el)
  }, [swap])

  return swap.from ?? path
}
