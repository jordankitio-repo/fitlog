// Shared motion guards for every flow demo (job #9, design.md §5): the
// landing's one-phone FlowDemo and the feature pages' two-device DuoFlow run
// the same suite. Call runFlowGuards() inside a test file.
//
//   name     label for the describe block
//   render   (root) => void, renders the flow into the given React root
//   holds    the flow's HOLDS array (steps + result)
//   control  (host) => the element that is the play/pause control
//   labels   { pause, play }
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

export function runFlowGuards({ name, render, holds, control, labels }) {
  describe(`motion guards: ${name}`, () => {
    let host, root, observers, reduced, unmounted

    class FakeIO {
      constructor(cb) { this.cb = cb; observers.push(this) }
      observe() {}
      disconnect() {}
      fire(isIntersecting) { act(() => this.cb([{ isIntersecting }])) }
    }

    beforeEach(() => {
      globalThis.IS_REACT_ACT_ENVIRONMENT = true
      vi.useFakeTimers()
      observers = []
      reduced = false
      unmounted = false
      globalThis.IntersectionObserver = FakeIO
      window.matchMedia = (q) => ({ matches: q.includes('reduce') ? reduced : false, media: q, addEventListener() {}, removeEventListener() {} })
      host = document.createElement('div')
      document.body.appendChild(host)
      root = createRoot(host)
    })
    afterEach(() => {
      if (!unmounted) act(() => root.unmount())
      host.remove()
      vi.useRealTimers()
      delete globalThis.IntersectionObserver
    })

    const mount = () => act(() => render(root))
    const buttons = () => [...host.querySelectorAll('ol[aria-label="Steps"] button')]
    const current = () => buttons().findIndex((b) => b.getAttribute('aria-current') === 'step')
    const advance = (ms) => act(() => { vi.advanceTimersByTime(ms) })
    const ctl = () => control(host)
    const io = () => observers[observers.length - 1]
    const n = holds.length - 1

    it('nothing runs until 35% in view; then it steps through and loops (10-13s a loop)', () => {
      mount()
      advance(30000)
      expect(current()).toBe(0)
      io().fire(true)
      for (let i = 0; i < n; i++) { advance(holds[i]); expect(current()).toBe(i + 1) }
      advance(holds[n])
      advance(350)
      expect(current()).toBe(0)
      const loop = holds.reduce((t, h) => t + h, 0) + 350
      expect(loop).toBeGreaterThanOrEqual(10000)
      expect(loop).toBeLessThanOrEqual(13000)
    })

    it('one timer at a time, none while off screen, none after unmount', () => {
      mount()
      expect(vi.getTimerCount()).toBe(0)
      io().fire(true)
      for (let i = 0; i <= n; i++) { expect(vi.getTimerCount()).toBeLessThanOrEqual(1); advance(holds[i]) }
      io().fire(false)
      expect(vi.getTimerCount()).toBe(0)
      io().fire(true)
      expect(vi.getTimerCount()).toBe(1)
      act(() => root.unmount())
      unmounted = true
      expect(vi.getTimerCount()).toBe(0)
    })

    it('pauses off screen and while the tab is hidden, and resumes at the same step', () => {
      mount()
      io().fire(true)
      advance(holds[0])
      expect(current()).toBe(1)
      io().fire(false)
      advance(30000)
      expect(current()).toBe(1)
      io().fire(true)
      const vis = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState')
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
      act(() => { document.dispatchEvent(new Event('visibilitychange')) })
      advance(30000)
      expect(current()).toBe(1)
      if (vis) delete document.visibilityState
      act(() => { document.dispatchEvent(new Event('visibilitychange')) })
      advance(holds[1])
      expect(current()).toBe(2)
    })

    it('the control is a focusable button named for its action, with no visible label', () => {
      mount()
      const el = ctl()
      expect(el.getAttribute('role')).toBe('button')
      expect(el.tabIndex).toBe(0)
      expect(el.getAttribute('aria-label')).toBe(labels.pause)
      expect(el.getAttribute('aria-pressed')).toBeNull()
      expect(el.getAttribute('aria-hidden')).toBeNull()
      expect([...host.querySelectorAll('button')].some((b) => /animation/i.test(b.textContent))).toBe(false)
      // Nothing inside the control can take focus.
      expect(el.querySelectorAll('button, a, input, [tabindex]')).toHaveLength(0)
    })

    it('click, Enter and Space toggle; Space does not scroll and acts on keyup', () => {
      mount()
      io().fire(true)
      act(() => ctl().click())
      expect(ctl().getAttribute('aria-label')).toBe(labels.play)
      advance(60000)
      expect(current()).toBe(0)
      act(() => { ctl().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) })
      expect(ctl().getAttribute('aria-label')).toBe(labels.pause)
      const down = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
      act(() => { ctl().dispatchEvent(down) })
      expect(down.defaultPrevented).toBe(true)
      expect(ctl().getAttribute('aria-label')).toBe(labels.pause)
      act(() => { ctl().dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true, cancelable: true })) })
      expect(ctl().getAttribute('aria-label')).toBe(labels.play)
    })

    it('a visitor pause holds through scrolling out and back in', () => {
      mount()
      io().fire(true)
      advance(holds[0])
      act(() => ctl().click())
      io().fire(false)
      io().fire(true)
      advance(60000)
      expect(current()).toBe(1)
      expect(ctl().getAttribute('aria-label')).toBe(labels.play)
    })

    it('choosing a step shows it and stops autoplay; Play resumes from there', () => {
      mount()
      io().fire(true)
      act(() => buttons()[2].click())
      expect(current()).toBe(2)
      advance(60000)
      expect(current()).toBe(2)
      expect(ctl().getAttribute('aria-label')).toBe(labels.play)
      act(() => ctl().click())
      advance(holds[2])
      expect(current()).toBe(3)
    })

    it('reduced motion: the result, all steps done, no control, no timers; steps still switch', () => {
      reduced = true
      mount()
      io()?.fire(true)
      expect(current()).toBe(n)
      const el = ctl()
      expect(el.getAttribute('role')).toBeNull()
      expect(el.hasAttribute('tabindex')).toBe(false)
      expect(el.getAttribute('aria-hidden')).toBe('true')
      expect(vi.getTimerCount()).toBe(0)
      advance(60000)
      expect(current()).toBe(n)
      act(() => buttons()[0].click())
      expect(current()).toBe(0)
    })
  })
}
