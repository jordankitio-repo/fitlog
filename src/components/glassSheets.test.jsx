// @vitest-environment jsdom
//
// today-glass-upgrade §3.6: every overlay is a still layer holding the scrim
// and the panel as SIBLINGS. The scrim used to be the panel's parent and
// faded with opacity, which made it the glass panel's Backdrop Root (the
// blur saw nothing behind it). These pin the skeleton, the dismiss wiring
// that moved to the scrim, ConfirmDialog's glass-only exit, and the D2 zoom's
// gating (it only runs in glass, with motion, from a measurable source).
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Modal from './Modal'
import ActionSheet from './ActionSheet'
import ConfirmDialog from './ConfirmDialog'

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
  document.documentElement.removeAttribute('data-material')
  document.documentElement.removeAttribute('data-motion')
  vi.useRealTimers()
  vi.restoreAllMocks()
  delete Element.prototype.animate
  localStorage.clear()
})

const render = (el) => act(() => root.render(el))

function expectSkeleton(dialog) {
  const layer = dialog.parentElement
  expect(layer.classList.contains('sheet-layer')).toBe(true)
  const scrim = layer.querySelector(':scope > .sheet-scrim')
  expect(scrim).not.toBeNull()
  // Siblings: the scrim is not an ancestor of the panel.
  expect(scrim.contains(dialog)).toBe(false)
  expect(layer.parentElement).toBe(document.body)
  return { layer, scrim }
}

describe('Modal sheet', () => {
  it('is layer > scrim + panel, and the scrim (not the layer) dismisses', () => {
    const onClose = vi.fn()
    render(<Modal open sheet title="Steps" onClose={onClose}><input aria-label="x" /></Modal>)
    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog.classList.contains('sheet-panel')).toBe(true)
    const { layer, scrim } = expectSkeleton(dialog)
    act(() => dialog.click())
    expect(onClose).not.toHaveBeenCalled()
    act(() => layer.click())
    expect(onClose).not.toHaveBeenCalled()
    act(() => scrim.click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('onBackdrop still overrides what the scrim does', () => {
    const onClose = vi.fn()
    const onBackdrop = vi.fn()
    render(<Modal open sheet title="T" onClose={onClose} onBackdrop={onBackdrop}><p>x</p></Modal>)
    act(() => document.querySelector('.sheet-scrim').click())
    expect(onBackdrop).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps the layer through the exit, marked closing, then unmounts', () => {
    vi.useFakeTimers()
    render(<Modal open sheet title="T" onClose={() => {}}><p>x</p></Modal>)
    render(<Modal open={false} sheet title="T" onClose={() => {}}><p>x</p></Modal>)
    expect(document.querySelector('.sheet-layer.sheet-closing')).not.toBeNull()
    act(() => { vi.advanceTimersByTime(250) })
    expect(document.querySelector('.sheet-layer')).toBeNull()
  })
})

describe('ActionSheet', () => {
  it('is the same skeleton; a press that starts in it arms the scrim', () => {
    const onClose = vi.fn()
    render(<ActionSheet open title="Row" actions={[{ label: 'Edit', onSelect: () => {} }]} onClose={onClose} />)
    const dialog = document.querySelector('[role="dialog"]')
    const { layer, scrim } = expectSkeleton(dialog)
    // The finger that opened it lifts onto the scrim: ignored (detail 1, not armed).
    act(() => { scrim.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })) })
    expect(onClose).not.toHaveBeenCalled()
    act(() => { layer.dispatchEvent(new Event('pointerdown', { bubbles: true })) })
    act(() => { scrim.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })) })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('ConfirmDialog', () => {
  const props = { title: 'Delete this photo?', message: "Your coach won't see it either.", confirmLabel: 'Delete', danger: true, onConfirm: () => {}, onCancel: () => {} }

  it('is the same skeleton as an alert; the scrim cancels', () => {
    const onCancel = vi.fn()
    render(<ConfirmDialog open {...props} onCancel={onCancel} />)
    const dialog = document.querySelector('[role="alertdialog"]')
    expect(dialog.classList.contains('alert-panel')).toBe(true)
    const { layer, scrim } = expectSkeleton(dialog)
    expect(layer.classList.contains('is-alert')).toBe(true)
    act(() => scrim.click())
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('solid: vanishes in the same frame it closes, as it ships', () => {
    render(<ConfirmDialog open {...props} />)
    render(<ConfirmDialog open={false} {...props} title={undefined} message={undefined} />)
    expect(document.querySelector('.sheet-layer')).toBeNull()
  })

  it('glass: stays for its exit with what it said, then unmounts', () => {
    vi.useFakeTimers()
    document.documentElement.setAttribute('data-material', 'glass')
    render(<ConfirmDialog open {...props} />)
    // Callers clear their dialog state on close.
    render(<ConfirmDialog open={false} {...props} title={undefined} message={undefined} />)
    const layer = document.querySelector('.sheet-layer.is-alert.sheet-closing')
    expect(layer).not.toBeNull()
    expect(layer.textContent).toContain('Delete this photo?')
    expect(layer.textContent).toContain("Your coach won't see it either.")
    act(() => { vi.advanceTimersByTime(250) })
    expect(document.querySelector('.sheet-layer')).toBeNull()
  })
})

// ---- D2: the zoom only runs when every gate is open -------------------------

function stubGeometry() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
    const box = this.id === 'pill'
      ? { left: 203, top: 724, width: 171, height: 44 }
      : { left: 0, top: 68, width: 390, height: 776 }
    return { ...box, right: box.left + box.width, bottom: box.top + box.height, x: box.left, y: box.top }
  })
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 })
}

function stubAnimate() {
  const animate = vi.fn(() => ({ finished: new Promise(() => {}), cancel: vi.fn(), playState: 'running', currentTime: 0 }))
  Element.prototype.animate = animate
  return animate
}

function Harness({ open, withOrigin = true }) {
  return (
    <>
      <button id="pill" ref={(el) => { Harness.ref.current = el }} style={{ borderRadius: '999px' }}>Log food</button>
      <Modal open={open} sheet tall title="Add food" onClose={() => {}} origin={withOrigin ? Harness.ref : null}><p>form</p></Modal>
    </>
  )
}
Harness.ref = { current: null }

describe('source zoom (D2) gating', () => {
  it('glass + motion + a measurable source: the panel grows from the pill and its content fades in from 40%', () => {
    document.documentElement.setAttribute('data-material', 'glass')
    stubGeometry()
    const animate = stubAnimate()
    render(<Harness open={false} />)
    render(<Harness open />)
    const panel = document.querySelector('.sheet-panel')
    const calls = animate.mock.contexts.map((ctx, i) => ({ ctx, frames: animate.mock.calls[i][0], opts: animate.mock.calls[i][1] }))
    const main = calls.find(c => c.ctx === panel)
    expect(main).toBeTruthy()
    expect(main.frames[0].transform).toMatch(/^translate\(203px, 656px\) scale\(/)
    expect(main.opts.duration).toBe(380)
    const kids = calls.filter(c => c.ctx.parentElement === panel)
    expect(kids.length).toBe(panel.children.length)
    expect(kids[0].frames[0].opacity).toBe(0.4)
  })

  it('solid (no glass attribute): no zoom, the shipped rise plays', () => {
    stubGeometry()
    const animate = stubAnimate()
    render(<Harness open={false} />)
    render(<Harness open />)
    expect(animate).not.toHaveBeenCalled()
  })

  it('reduced motion: no zoom (the CSS fades instead)', () => {
    document.documentElement.setAttribute('data-material', 'glass')
    localStorage.setItem('gardnr-motion', 'reduced')
    stubGeometry()
    const animate = stubAnimate()
    render(<Harness open={false} />)
    render(<Harness open />)
    expect(animate).not.toHaveBeenCalled()
  })

  it('opened from anywhere else (no origin): no zoom', () => {
    document.documentElement.setAttribute('data-material', 'glass')
    stubGeometry()
    const animate = stubAnimate()
    render(<Harness open={false} withOrigin={false} />)
    render(<Harness open withOrigin={false} />)
    expect(animate).not.toHaveBeenCalled()
  })

  it('a device that failed the frame-rate gate: no zoom', () => {
    document.documentElement.setAttribute('data-material', 'glass')
    localStorage.setItem('gardnr-zoom-health', JSON.stringify({ slow: 2, off: true }))
    stubGeometry()
    const animate = stubAnimate()
    render(<Harness open={false} />)
    render(<Harness open />)
    expect(animate).not.toHaveBeenCalled()
  })

  it('no Element.animate: no zoom, and nothing throws', () => {
    document.documentElement.setAttribute('data-material', 'glass')
    stubGeometry()
    render(<Harness open={false} />)
    expect(() => render(<Harness open />)).not.toThrow()
    expect(document.querySelector('.sheet-panel')).not.toBeNull()
  })
})
