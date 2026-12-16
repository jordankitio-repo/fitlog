// @vitest-environment jsdom
// ui/Segmented as rendered (glass-toggles spec §3, acceptance 4 and 7): the
// radio-group semantics, the keyboard, the click rules, and the lens snapping
// on first paint and gliding and stretching only on a real change. jsdom has
// no layout, so the track and segments are given one: a 44 x 28 segment per
// option, 2px in from a 32px track.
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import Segmented from './Segmented'
import Switch from './Switch'

const OPTIONS = [
  { value: 'W', label: 'W', name: 'Last 7 days' },
  { value: 'M', label: 'M', name: 'Last 30 days' },
  { value: 'Y', label: 'Y', name: 'Last 12 months' },
]

let trackWidth = 136
const observers = []
const desc = {}
beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  desc.rect = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'getBoundingClientRect') || Object.getOwnPropertyDescriptor(Element.prototype, 'getBoundingClientRect')
  desc.offsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')
  desc.ro = globalThis.ResizeObserver
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get() { return this.classList.contains('seg') ? trackWidth : 0 },
  })
  HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('seg-btn')) {
      const i = [...this.parentNode.querySelectorAll('.seg-btn')].indexOf(this)
      return { left: 2 + i * 44, top: 2, width: 44, height: 28, right: 46 + i * 44, bottom: 30 }
    }
    return { left: 0, top: 0, width: trackWidth, height: 32, right: trackWidth, bottom: 32 }
  }
  globalThis.ResizeObserver = class {
    constructor(cb) { this.cb = cb; observers.push(this) }
    observe() {}
    disconnect() { observers.splice(observers.indexOf(this), 1) }
  }
})
afterAll(() => {
  if (desc.offsetWidth) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', desc.offsetWidth)
  delete HTMLElement.prototype.getBoundingClientRect
  globalThis.ResizeObserver = desc.ro
})

let host, root
beforeEach(() => {
  trackWidth = 136
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

function Harness({ initial = 'W', options = OPTIONS, onChange = () => {}, onParentClick = () => {} }) {
  const [v, setV] = useState(initial)
  return (
    <div onClick={onParentClick}>
      <Segmented ariaLabel="Trend window" options={options} value={v} onChange={(x) => { onChange(x); setV(x) }} />
    </div>
  )
}
const render = (el) => act(() => root.render(el))
const radios = () => [...host.querySelectorAll('[role="radio"]')]
const lens = () => host.querySelector('.seg-lens')
const fill = () => host.querySelector('.seg-lens-fill')
const key = (el, k) => act(() => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
const click = (el) => act(() => { el.click() })
const resize = () => act(() => { observers.forEach(o => o.cb([])) })

describe('Segmented: semantics', () => {
  it('is a named radiogroup of radios, one checked, named in full', () => {
    render(<Harness initial="M" />)
    const group = host.querySelector('[role="radiogroup"]')
    expect(group.getAttribute('aria-label')).toBe('Trend window')
    expect(radios().map(r => r.getAttribute('aria-label'))).toEqual(['Last 7 days', 'Last 30 days', 'Last 12 months'])
    expect(radios().map(r => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false'])
    expect(radios().every(r => r.tagName === 'BUTTON' && r.type === 'button')).toBe(true)
    // Out of the blanket button hover/press, which would replace its motion.
    expect(radios().every(r => r.classList.contains('ds-control'))).toBe(true)
    // The visible label is still the letter (shoot-progress clicks by it).
    expect(radios()[1].textContent).toBe('M')
  })

  it('roving tabindex: Tab lands on the checked segment only', () => {
    render(<Harness initial="Y" />)
    expect(radios().map(r => r.tabIndex)).toEqual([-1, -1, 0])
  })

  it('the lens is hidden from assistive tech', () => {
    render(<Harness />)
    expect(lens().getAttribute('aria-hidden')).toBe('true')
  })

  it('a label-only option is named by its label; an icon option by its name', () => {
    render(<Harness initial="front" options={[{ value: 'front', label: 'Front' }, { value: 'side', name: 'Slider', icon: <svg /> }]} />)
    expect(radios().map(r => r.getAttribute('aria-label'))).toEqual(['Front', 'Slider'])
    expect(radios()[1].querySelector('.seg-icon').getAttribute('aria-hidden')).toBe('true')
  })

  it('one option renders, checked and inert, with its lens', () => {
    render(<Harness initial="front" options={[{ value: 'front', label: 'Front' }]} />)
    expect(radios()).toHaveLength(1)
    expect(radios()[0].getAttribute('aria-checked')).toBe('true')
    expect(host.querySelector('.seg').classList.contains('is-single')).toBe(true)
    expect(lens()).not.toBeNull()
  })
})

describe('Segmented: keyboard and clicks', () => {
  it('arrows select and move focus, wrapping; Home and End jump', () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    radios()[0].focus()
    key(radios()[0], 'ArrowRight')
    expect(onChange).toHaveBeenLastCalledWith('M')
    expect(document.activeElement).toBe(radios()[1])
    expect(radios()[1].getAttribute('aria-checked')).toBe('true')
    key(radios()[1], 'End')
    expect(onChange).toHaveBeenLastCalledWith('Y')
    key(radios()[2], 'ArrowRight')
    expect(onChange).toHaveBeenLastCalledWith('W')
    expect(document.activeElement).toBe(radios()[0])
    key(radios()[0], 'ArrowUp')
    expect(onChange).toHaveBeenLastCalledWith('Y')
    key(radios()[2], 'Home')
    expect(onChange).toHaveBeenLastCalledWith('W')
    expect(radios().map(r => r.tabIndex)).toEqual([0, -1, -1])
  })

  it('other keys are left alone', () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    key(radios()[0], 'a')
    key(radios()[0], 'Tab')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('a click selects; clicking the selected segment does nothing', () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    click(radios()[0])
    expect(onChange).not.toHaveBeenCalled()
    click(radios()[2])
    expect(onChange).toHaveBeenCalledWith('Y')
  })

  it('clicks never reach the header behind it', () => {
    const onParentClick = vi.fn()
    render(<Harness onParentClick={onParentClick} />)
    click(radios()[1])
    expect(onParentClick).not.toHaveBeenCalled()
  })
})

describe('Segmented: the lens (snap vs glide, stretch on change only)', () => {
  it('snaps into place on first paint, measured from the selected segment', () => {
    render(<Harness initial="M" />)
    expect(lens().classList.contains('is-gliding')).toBe(false)
    expect(fill().classList.contains('is-stretching')).toBe(false)
    expect(lens().style.transform).toBe('translate(46px, 2px)')
    expect(lens().style.width).toBe('44px')
    expect(lens().style.height).toBe('28px')
  })

  it('glides and stretches on a selection change, without remounting the fill', () => {
    render(<Harness />)
    const before = fill()
    click(radios()[2])
    expect(lens().classList.contains('is-gliding')).toBe(true)
    expect(fill().classList.contains('is-stretching')).toBe(true)
    // Kept: a remount snapped a held swell back.
    expect(fill()).toBe(before)
    expect(lens().style.transform).toBe('translate(90px, 2px)')
  })

  it('the stretch plays once: after its keyframe ends the class goes', () => {
    render(<Harness />)
    click(radios()[1])
    // jsdom has no AnimationEvent, so React listens for the prefixed name.
    act(() => {
      for (const type of ['animationend', 'webkitAnimationEnd']) {
        const e = new Event(type, { bubbles: true })
        e.animationName = 'gnav-lens-stretch'
        fill().dispatchEvent(e)
      }
    })
    expect(fill().classList.contains('is-stretching')).toBe(false)
  })

  it('a resize with the same selection does not stretch', () => {
    render(<Harness />)
    const before = fill()
    resize()
    expect(fill()).toBe(before)
    expect(fill().classList.contains('is-stretching')).toBe(false)
  })

  it('a collapsed track drops the lens; shown again, it snaps', () => {
    render(<Harness />)
    click(radios()[1])
    trackWidth = 0
    resize()
    expect(lens()).toBeNull()
    trackWidth = 136
    resize()
    expect(lens().classList.contains('is-gliding')).toBe(false)
    expect(fill().classList.contains('is-stretching')).toBe(false)
  })
})

describe('Switch', () => {
  it('keeps its role and state, and the look moves to .ds-switch', () => {
    const onChange = vi.fn()
    render(<Switch checked label="Colour bars by target" onChange={onChange} />)
    const sw = host.querySelector('[role="switch"]')
    expect(sw.getAttribute('aria-checked')).toBe('true')
    expect(sw.classList.contains('ds-switch')).toBe(true)
    expect(sw.classList.contains('ds-control')).toBe(true)
    expect(sw.querySelector('.ds-switch-knob')).not.toBeNull()
    click(sw)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('disabled: no change', () => {
    const onChange = vi.fn()
    render(<Switch checked={false} disabled label="x" onChange={onChange} />)
    click(host.querySelector('[role="switch"]'))
    expect(onChange).not.toHaveBeenCalled()
  })

  function swPointer(type, el, clientX) {
    const Ctor = window.PointerEvent || window.MouseEvent
    const e = new Ctor(type, { bubbles: true, cancelable: true, clientX, clientY: 10, button: 0 })
    for (const [k, v] of Object.entries({ pointerId: 1, isPrimary: true, pointerType: 'touch' })) {
      if (e[k] !== v) Object.defineProperty(e, k, { value: v })
    }
    act(() => { el.dispatchEvent(e) })
  }

  it('a finger on it turns the knob to glass (no :active needed); a tap still flips it', () => {
    const onChange = vi.fn()
    render(<Switch checked={false} label="x" onChange={onChange} />)
    const sw = host.querySelector('[role="switch"]')
    swPointer('pointerdown', sw, 10)
    expect(sw.classList.contains('is-pressed')).toBe(true)
    swPointer('pointerup', sw, 11)
    expect(sw.classList.contains('is-pressed')).toBe(false)
    click(sw)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('sliding the knob past the middle flips it on release; the stray click is swallowed once', () => {
    const onChange = vi.fn()
    render(<Switch checked={false} label="x" onChange={onChange} />)
    const sw = host.querySelector('[role="switch"]')
    const knob = sw.querySelector('.ds-switch-knob')
    swPointer('pointerdown', sw, 10)
    swPointer('pointermove', sw, 24) // 14 - 4 threshold = 10, past the middle (9)
    expect(sw.classList.contains('is-dragging')).toBe(true)
    expect(knob.style.translate).toBe('10px 0')
    expect(sw.classList.contains('is-on-side')).toBe(true)
    swPointer('pointerup', sw, 24)
    expect(onChange).toHaveBeenCalledTimes(1)
    click(sw)
    expect(onChange).toHaveBeenCalledTimes(1)
    click(sw)
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('a slide that ends on the side it started on changes nothing', () => {
    const onChange = vi.fn()
    render(<Switch checked label="x" onChange={onChange} />)
    const sw = host.querySelector('[role="switch"]')
    swPointer('pointerdown', sw, 40)
    swPointer('pointermove', sw, 34) // 6 - 4 = 2 back from 18: 16, still on
    swPointer('pointerup', sw, 34)
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Segmented: touch (the island\'s)', () => {
  function pointer(type, el, clientX) {
    const Ctor = window.PointerEvent || window.MouseEvent
    const e = new Ctor(type, { bubbles: true, cancelable: true, clientX, clientY: 16, button: 0 })
    for (const [k, v] of Object.entries({ pointerId: 1, isPrimary: true, pointerType: 'touch' })) {
      if (e[k] !== v) Object.defineProperty(e, k, { value: v })
    }
    act(() => { el.dispatchEvent(e) })
  }
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return this.classList.contains('seg') ? trackWidth : 0 } })
  })
  afterEach(() => { delete HTMLElement.prototype.clientWidth })

  it('a finger on the track turns the lens to glass; a slide drags it and release selects the segment under it', () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const track = host.querySelector('.seg')
    pointer('pointerdown', radios()[0], 24)
    expect(track.classList.contains('is-pressed')).toBe(true)
    pointer('pointermove', track, 24 + 50)
    expect(track.classList.contains('is-dragging')).toBe(true)
    // moved by the finger's travel past the 8px threshold, from rest (2)
    expect(lens().style.transform).toBe('translate(44px, 2px)')
    expect(radios()[1].classList.contains('is-inked')).toBe(true)
    pointer('pointerup', track, 24 + 50)
    expect(onChange).toHaveBeenCalledWith('M')
    expect(track.classList.contains('is-pressed')).toBe(false)
    // the drop glides on without a stretch
    expect(fill().classList.contains('is-stretching')).toBe(false)
    // the click the release may fire on the first segment is swallowed, once
    click(radios()[0])
    expect(onChange).toHaveBeenCalledTimes(1)
    click(radios()[2])
    expect(onChange).toHaveBeenLastCalledWith('Y')
  })

  it('a press that does not slide is a plain tap', () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const track = host.querySelector('.seg')
    pointer('pointerdown', radios()[2], 112)
    pointer('pointermove', track, 115)
    expect(track.classList.contains('is-dragging')).toBe(false)
    pointer('pointerup', track, 115)
    click(radios()[2])
    expect(onChange).toHaveBeenCalledWith('Y')
  })
})
