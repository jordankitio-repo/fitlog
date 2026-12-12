import { describe, it, expect, afterEach } from 'vitest'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { keyboardInset, useKeyboardInset } from './useKeyboardInset'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('keyboardInset', () => {
  it('is the part of the layout viewport the keyboard covers', () => {
    // 844 tall, QWERTY + accessory bar 336.
    expect(keyboardInset({ innerHeight: 844, vvHeight: 508, vvOffsetTop: 0 })).toBe(336)
  })
  it('accounts for the visual viewport having scrolled', () => {
    expect(keyboardInset({ innerHeight: 844, vvHeight: 508, vvOffsetTop: 40 })).toBe(296)
  })
  it('ignores small changes (browser chrome, not a keyboard)', () => {
    expect(keyboardInset({ innerHeight: 844, vvHeight: 780 })).toBe(0)
  })
})

describe('useKeyboardInset', () => {
  let root, el
  const listeners = {}
  afterEach(() => { act(() => root?.unmount()); el?.remove(); delete window.visualViewport })

  function setup(active, vvHeight) {
    window.visualViewport = {
      height: vvHeight, offsetTop: 0,
      addEventListener: (t, fn) => { listeners[t] = fn },
      removeEventListener: (t) => { delete listeners[t] },
    }
    function H({ on }) { useKeyboardInset(on); return null }
    el = document.createElement('div'); document.body.appendChild(el)
    root = createRoot(el)
    act(() => root.render(createElement(H, { on: active })))
    return H
  }

  it('publishes --kb-inset and kb-up while active, and clears them after', () => {
    const H = setup(true, window.innerHeight - 300)
    const html = document.documentElement
    expect(html.style.getPropertyValue('--kb-inset')).toBe('300px')
    expect(html.classList.contains('kb-up')).toBe(true)
    act(() => root.render(createElement(H, { on: false })))
    expect(html.style.getPropertyValue('--kb-inset')).toBe('')
    expect(html.classList.contains('kb-up')).toBe(false)
  })

  it('does nothing while inactive', () => {
    setup(false, window.innerHeight - 300)
    expect(document.documentElement.classList.contains('kb-up')).toBe(false)
    expect(listeners.resize).toBeUndefined()
  })
})
