import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import LpIcon from './icons'
import { focusTarget, menuHref } from './menuLinks'

// The "Features" menu in the landing top bar (ux.md §1, spec.md AC 1-10).
//
// A disclosure of links, not an ARIA menu: a <button aria-expanded
// aria-controls> and a panel of grouped links, each jumping to one block on
// this page. No hover-to-open: it opens on click, Enter, Space or ArrowDown,
// and works the same on touch.
//
//  - Keyboard open moves focus to the first item; ArrowUp/Down (wrapping),
//    Home/End move between items. Escape closes and returns focus to the
//    button. Tab past the last item closes it and focus carries on to the
//    next nav link; Shift+Tab from the first item goes back to the button.
//  - Outside click (or the scrim on a phone) closes it without moving focus.
//  - Choosing an item closes it, scrolls to the target (instant under reduced
//    motion), puts the hash in the URL and moves focus to the target heading.
//  - Job #9: an item may link to a feature page (/features/<slug>). Off the
//    landing (onLanding false) the anchor items render as /#<anchor>. Both
//    kinds navigate in the app through the `navigate` prop (kept a prop so
//    the menu has no router dependency); real hrefs stay, so middle-click and
//    copy link work. The page the visitor is on carries aria-current="page".
//  - The panel is a fixed size at each width; it never grows with its items.
//    Phones get a full-width list of icon + name with page scroll locked.
//  - Crossing the 768 or 1100 breakpoint while open closes it.

const PHONE = '(max-width: 768px)'
const WIDE = '(min-width: 1100px)'

function matches(q) {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.(q).matches)
}

const modified = (e) => e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey

export default function FeaturesMenu({ label, groups, panelId, onOpen, onPick, onLanding = true, navigate, currentHref }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const wrap = useRef(null)
  const button = useRef(null)
  const panel = useRef(null)
  const focusFirst = useRef(false)

  const items = () => [...(panel.current?.querySelectorAll('a.lp-fm-item') || [])]

  const unlock = () => { document.documentElement.classList.remove('lp-scroll-lock') }

  const close = useCallback((returnFocus) => {
    setOpen(false)
    unlock()
    if (returnFocus) button.current?.focus()
  }, [])

  const show = (viaKeyboard) => {
    focusFirst.current = viaKeyboard
    setOpen(true)
    onOpen?.()
  }

  // Place the panel before paint, from the trigger and the nav.
  useLayoutEffect(() => {
    if (!open) return
    const nav = wrap.current?.closest('nav')
    const navBox = nav?.getBoundingClientRect()
    const btn = button.current?.getBoundingClientRect()
    if (!navBox || !btn) return
    const vw = document.documentElement.clientWidth
    if (matches(PHONE)) {
      setPos({ '--lp-fm-top': `${Math.round(navBox.bottom)}px` })
      document.documentElement.classList.add('lp-scroll-lock')
    } else {
      const width = matches(WIDE) ? 960 : 560
      const inset = matches(WIDE) ? 48 : 24
      const want = btn.left - 12
      const left = Math.max(inset, Math.min(want, vw - inset - width))
      setPos({ left: Math.round(left - navBox.left) })
    }
    if (focusFirst.current) {
      focusFirst.current = false
      panel.current?.querySelector('a.lp-fm-item')?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(true) } }
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) close(false) }
    const mqs = [PHONE, WIDE].map((q) => window.matchMedia?.(q)).filter(Boolean)
    const onBreak = () => close(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    mqs.forEach((mq) => mq.addEventListener?.('change', onBreak))
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      mqs.forEach((mq) => mq.removeEventListener?.('change', onBreak))
    }
  }, [open, close])

  useEffect(() => unlock, [])

  function onButtonKey(e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (open && e.key !== 'ArrowDown') close(false)
      else if (open) items()[0]?.focus()
      else show(true)
    }
  }

  function onPanelKey(e) {
    const list = items()
    const i = list.indexOf(document.activeElement)
    let next = null
    if (e.key === 'ArrowDown') next = list[(i + 1) % list.length]
    else if (e.key === 'ArrowUp') next = list[(i - 1 + list.length) % list.length]
    else if (e.key === 'Home') next = list[0]
    else if (e.key === 'End') next = list[list.length - 1]
    if (next) { e.preventDefault(); next.focus() }
  }

  function onBlur(e) {
    // Focus moved out of the button + panel (Tab past the last item).
    if (e.relatedTarget && !wrap.current?.contains(e.relatedTarget)) close(false)
  }

  function pick(e, item) {
    const href = menuHref(item.href, onLanding)
    onPick?.(item.id)
    close(false)
    if (modified(e)) return
    if (!href.startsWith('#')) {
      if (!navigate) return
      e.preventDefault()
      if (href === window.location.pathname) {
        // Already here: back to the top and the page heading.
        window.scrollTo?.(0, 0)
        document.querySelector('h1')?.focus({ preventScroll: true })
      } else {
        navigate(href)
      }
      return
    }
    const target = document.getElementById(href.slice(1))
    if (!target) return
    e.preventDefault()
    try { window.history.pushState(null, '', href) } catch { /* sandboxed */ }
    target.scrollIntoView?.({ behavior: matches('(prefers-reduced-motion: reduce)') ? 'auto' : 'smooth', block: 'start' })
    const heading = focusTarget(target)
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }

  return (
    <div className="lp-fm" ref={wrap} onBlur={onBlur}>
      <button
        ref={button}
        type="button"
        className={`lp-nav-link lp-fm-btn${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? close(false) : show(false))}
        onKeyDown={onButtonKey}
      >
        {label}
        <LpIcon name="chevronDown" size={12} className="lp-fm-chev" />
      </button>
      {open && <div className="lp-fm-scrim" onClick={() => close(false)} aria-hidden="true" />}
      <div
        ref={panel}
        id={panelId}
        className="lp-fm-panel"
        role="region"
        aria-label={label}
        hidden={!open}
        style={pos || undefined}
        onKeyDown={onPanelKey}
      >
        {groups.map((g) => (
          <section key={g.id} className="lp-fm-group" aria-labelledby={`${panelId}-${g.id}`}>
            <p id={`${panelId}-${g.id}`} className="lp-fm-group-label" role="heading" aria-level={3}>{g.label}</p>
            <ul>
              {g.items.map((it) => (
                <li key={it.id}>
                  <a
                    href={menuHref(it.href, onLanding)}
                    className="lp-fm-item"
                    aria-current={currentHref && it.href === currentHref ? 'page' : undefined}
                    aria-describedby={`${panelId}-${it.id}-line`}
                    onClick={(e) => pick(e, it)}
                  >
                    <LpIcon name={it.icon} size={20} className="lp-fm-ico" />
                    <span className="lp-fm-name">{it.name}</span>
                    <span id={`${panelId}-${it.id}-line`} className="lp-fm-line">{it.line}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
