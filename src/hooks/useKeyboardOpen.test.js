// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { isTextField, useKeyboardOpen } from './useKeyboardOpen'

describe('isTextField', () => {
  const make = (html) => { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d); return d.firstElementChild }
  afterEach(() => { document.body.innerHTML = '' })
  it('counts text-like inputs and textareas', () => {
    expect(isTextField(make('<input type="text">'))).toBe(true)
    expect(isTextField(make('<input>'))).toBe(true)
    expect(isTextField(make('<input type="number">'))).toBe(true)
    expect(isTextField(make('<textarea></textarea>'))).toBe(true)
  })
  it('ignores buttons, checkboxes and date pickers', () => {
    expect(isTextField(make('<button></button>'))).toBe(false)
    expect(isTextField(make('<input type="checkbox">'))).toBe(false)
    expect(isTextField(make('<input type="date">'))).toBe(false)
  })
  it('ignores fields inside a dialog (the sheet covers the bar)', () => {
    const d = make('<div role="dialog"><input type="text"></div>')
    expect(isTextField(d.querySelector('input'))).toBe(false)
  })
})

describe('useKeyboardOpen', () => {
  it('turns on while a page text field has focus', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const seen = { v: null }
    function Probe() { seen.v = useKeyboardOpen(); return null }
    const host = document.createElement('div')
    const root = createRoot(host)
    act(() => root.render(createElement(Probe)))
    const input = document.createElement('input')
    document.body.appendChild(input)
    expect(seen.v).toBe(false)
    act(() => input.focus())
    expect(seen.v).toBe(true)
    act(() => input.blur())
    expect(seen.v).toBe(false)
    act(() => root.unmount())
  })
})
