// @vitest-environment jsdom
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import FeaturesMenu from './FeaturesMenu'
import { featureMenu, liveMenuGroups, nav } from '../../pages/landingContent'

let host, root
const groups = liveMenuGroups(featureMenu)

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  document.body.innerHTML = ''
})

function mount(extra = {}) {
  act(() => root.render(
    <nav>
      <FeaturesMenu label={nav.features} groups={groups} panelId={featureMenu.id} {...extra} />
      <a href="#founding" id="next-link">Founding coaches</a>
    </nav>,
  ))
}
const btn = () => host.querySelector('button.lp-fm-btn')
const panel = () => document.getElementById(featureMenu.id)
const links = () => [...host.querySelectorAll('a.lp-fm-item')]
const key = (el, k, opts = {}) => act(() => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts }))
})

it('is a button with aria-expanded and aria-controls pointing at the panel', () => {
  mount()
  expect(btn().getAttribute('type')).toBe('button')
  expect(btn().getAttribute('aria-expanded')).toBe('false')
  expect(btn().getAttribute('aria-controls')).toBe(featureMenu.id)
  expect(panel().hidden).toBe(true)
  act(() => btn().click())
  expect(btn().getAttribute('aria-expanded')).toBe('true')
  expect(panel().hidden).toBe(false)
  act(() => btn().click())
  expect(btn().getAttribute('aria-expanded')).toBe('false')
})

it('never opens on hover', () => {
  mount()
  act(() => {
    btn().dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    btn().dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
    btn().dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }))
  })
  expect(btn().getAttribute('aria-expanded')).toBe('false')
})

it('pointer open keeps focus on the button', () => {
  mount()
  act(() => btn().focus())
  act(() => btn().click())
  expect(document.activeElement).toBe(btn())
})

it.each(['Enter', ' ', 'ArrowDown'])('opening with %j moves focus to the first item', (k) => {
  mount()
  act(() => btn().focus())
  key(btn(), k)
  expect(btn().getAttribute('aria-expanded')).toBe('true')
  expect(document.activeElement).toBe(links()[0])
})

it('ArrowDown / ArrowUp move between items and wrap; Home and End jump', () => {
  mount()
  act(() => btn().focus())
  key(btn(), 'ArrowDown')
  key(document.activeElement, 'ArrowDown')
  expect(document.activeElement).toBe(links()[1])
  key(document.activeElement, 'ArrowUp')
  key(document.activeElement, 'ArrowUp')
  expect(document.activeElement).toBe(links().at(-1))
  key(document.activeElement, 'Home')
  expect(document.activeElement).toBe(links()[0])
  key(document.activeElement, 'End')
  expect(document.activeElement).toBe(links().at(-1))
})

it('Escape closes it and returns focus to the button', () => {
  mount()
  act(() => btn().focus())
  key(btn(), 'Enter')
  key(document.activeElement, 'Escape')
  expect(btn().getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(btn())
})

it('an outside click closes it without moving focus', () => {
  mount()
  act(() => btn().click())
  const outside = document.createElement('button')
  document.body.appendChild(outside)
  act(() => outside.focus())
  act(() => { outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })) })
  expect(btn().getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(outside)
})

it('tabbing past the last item closes it; moving back to the button keeps it open', () => {
  mount()
  act(() => btn().focus())
  key(btn(), 'Enter')
  // Shift+Tab from the first item lands on the button: still open.
  act(() => { links()[0].dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: btn() })) })
  expect(btn().getAttribute('aria-expanded')).toBe('true')
  // Tab from the last item lands on the next nav link: closed.
  const next = document.getElementById('next-link')
  act(() => { links().at(-1).dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: next })) })
  expect(btn().getAttribute('aria-expanded')).toBe('false')
})

it('renders 10 live items in 4 groups (Spot 2, See why 3, Act 2, Switch 3); Suggested meals is not in the DOM', () => {
  mount()
  act(() => btn().click())
  const sections = [...panel().querySelectorAll('section')]
  expect(sections.map((s) => s.querySelector('[role="heading"]').textContent)).toEqual(['Spot', 'See why', 'Act', 'Switch'])
  expect(sections.map((s) => s.querySelectorAll('a').length)).toEqual([2, 3, 2, 3])
  expect(links()).toHaveLength(10)
  expect(panel().textContent).not.toMatch(/Suggested meals/i)
  // Job #9: four items link to their feature page; the other five keep anchors.
  // Job #10: Web app, last in Switch, links to its page.
  expect(links().map((a) => a.getAttribute('href'))).toEqual([
    '/features/who-needs-you-today', '/features/check-ins', '#f-grading', '/features/weekly-report',
    '#f-trends', '#how', '#f-prep', '/features/switch', '#f-history', '/features/web-app',
  ])
})

it('each item has a hidden icon, a name, and its one line as the description', () => {
  mount()
  for (const a of links()) {
    expect(a.querySelector('svg').getAttribute('aria-hidden')).toBe('true')
    const line = document.getElementById(a.getAttribute('aria-describedby'))
    expect(line.textContent.length).toBeGreaterThan(0)
    expect(line.textContent.length).toBeLessThanOrEqual(46)
  }
})

it('choosing an item closes it, puts the hash in the URL and focuses the target heading', () => {
  const target = document.createElement('article')
  target.id = 'f-grading'
  target.innerHTML = '<h3>Daily grading</h3>'
  target.scrollIntoView = vi.fn()
  document.body.appendChild(target)
  const onPick = vi.fn()
  mount({ onPick })
  act(() => btn().click())
  act(() => links()[2].click())
  expect(btn().getAttribute('aria-expanded')).toBe('false')
  expect(window.location.hash).toBe('#f-grading')
  expect(target.scrollIntoView).toHaveBeenCalled()
  expect(document.activeElement).toBe(target.querySelector('h3'))
  expect(onPick).toHaveBeenCalledWith('grading')
})

it('reports one open per open', () => {
  const onOpen = vi.fn()
  mount({ onOpen })
  act(() => btn().click())
  act(() => btn().click())
  act(() => btn().click())
  expect(onOpen).toHaveBeenCalledTimes(2)
})

// ── Job #9: feature page links ─────────────────────────────────────────────
const click = (el, init = {}) => {
  const ev = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init })
  act(() => { el.dispatchEvent(ev) })
  return ev
}

it('a feature page item navigates in the app (no reload) and closes the menu', () => {
  const navigate = vi.fn()
  const onPick = vi.fn()
  mount({ navigate, onPick })
  act(() => btn().click())
  const ev = click(links()[1])
  expect(ev.defaultPrevented).toBe(true)
  expect(navigate).toHaveBeenCalledWith('/features/check-ins')
  expect(onPick).toHaveBeenCalledWith('checkins')
  expect(btn().getAttribute('aria-expanded')).toBe('false')
})

it('a modified click (new tab) is left to the browser', () => {
  const navigate = vi.fn()
  mount({ navigate })
  act(() => btn().click())
  const ev = click(links()[0], { metaKey: true })
  expect(ev.defaultPrevented).toBe(false)
  expect(navigate).not.toHaveBeenCalled()
})

it('off the landing, anchors become /#anchor and navigate home; page links stay', () => {
  const navigate = vi.fn()
  mount({ navigate, onLanding: false, currentHref: '/features/check-ins' })
  act(() => btn().click())
  expect(links().map((a) => a.getAttribute('href'))).toEqual([
    '/features/who-needs-you-today', '/features/check-ins', '/#f-grading', '/features/weekly-report',
    '/#f-trends', '/#how', '/#f-prep', '/features/switch', '/#f-history', '/features/web-app',
  ])
  const ev = click(links()[2])
  expect(ev.defaultPrevented).toBe(true)
  expect(navigate).toHaveBeenCalledWith('/#f-grading')
})

it('marks the page the visitor is on with aria-current="page", and only that one', () => {
  mount({ onLanding: false, currentHref: '/features/check-ins' })
  act(() => btn().click())
  const current = links().filter((a) => a.getAttribute('aria-current') === 'page')
  expect(current.map((a) => a.getAttribute('href'))).toEqual(['/features/check-ins'])
})

it('choosing the page already open goes back to the top instead of navigating', () => {
  const navigate = vi.fn()
  window.history.pushState(null, '', '/features/switch')
  window.scrollTo = vi.fn()
  mount({ navigate, onLanding: false, currentHref: '/features/switch' })
  act(() => btn().click())
  click(links()[7])
  expect(navigate).not.toHaveBeenCalled()
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  window.history.pushState(null, '', '/')
})
