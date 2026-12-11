// @vitest-environment jsdom
//
// A sheet's content scrolls inside the sheet. Without overscroll-behavior on
// that scroller, an over-scroll at its top or bottom chains to the next
// scroller out, which in the native app is #root, the page: the page behind
// an open sheet slid while the sheet stayed put. Every scrolling body a sheet
// or modal has must contain its own over-scroll.
import { readFileSync } from 'node:fs'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import Modal from './Modal'

const css = readFileSync('src/index.css', 'utf8')

// The declarations of the first top-level rule whose selector is exactly `sel`.
function rule(sel) {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = css.match(new RegExp(`(^|\\n)${esc}\\s*\\{([^}]*)\\}`))
  return m ? m[2] : null
}

describe('sheet scrollers contain their over-scroll (index.css)', () => {
  for (const sel of ['.modal-sheet-body', '.notif-sheet-body']) {
    it(`${sel}`, () => {
      const body = rule(sel)
      expect(body, `${sel} rule not found`).not.toBeNull()
      expect(body).toMatch(/overflow-y:\s*auto/)
      expect(body).toMatch(/overscroll-behavior:\s*contain/)
    })
  }

  // The fix is on the sheets, not the page: #root keeps its own rule.
  it('leaves the page scroller as it was', () => {
    expect(css).toMatch(/html\.native-app #root \{[^}]*overscroll-behavior-y: contain;/)
  })
})

describe('Modal bodies', () => {
  let host, root
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('the sheet body is the .modal-sheet-body scroller', () => {
    act(() => root.render(<Modal open sheet title="T" onClose={() => {}}><p>x</p></Modal>))
    const body = document.querySelector('.sheet-panel .modal-sheet-body')
    expect(body).not.toBeNull()
    expect(body.textContent).toBe('x')
  })

  it('the centred tile body contains its over-scroll too', () => {
    act(() => root.render(<Modal open title="T" onClose={() => {}}><p>x</p></Modal>))
    const body = document.querySelector('[role="dialog"] p').parentElement
    expect(body.style.overflowY).toBe('auto')
    expect(body.style.overscrollBehavior).toBe('contain')
  })
})
