// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { useCountUp, rollValue, ROLL_MS } from './useCountUp'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let now = 0
let queue = []
function flushFrames(ms) {
  const end = now + ms
  while (now < end) {
    now += 16
    const q = queue; queue = []
    q.forEach((cb) => cb(now))
  }
}

let reduced = false
beforeEach(() => {
  now = 0; queue = []; reduced = false
  document.documentElement.removeAttribute('data-motion')
  vi.stubGlobal('requestAnimationFrame', (cb) => { queue.push(cb); return queue.length })
  vi.stubGlobal('cancelAnimationFrame', () => { queue = [] })
  window.matchMedia = () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} })
})
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })

function mount(initial) {
  const seen = []
  let props = initial
  function Probe({ value, rk }) { const v = useCountUp(value, { resetKey: rk }); seen.push(v); return null }
  const el = document.createElement('div')
  const root = createRoot(el)
  const render = (p) => { props = { ...props, ...p }; act(() => root.render(createElement(Probe, props))) }
  render({})
  return { seen, render, unmount: () => act(() => root.unmount()) }
}

describe('rollValue', () => {
  it('starts at the old value, ends exactly on the new one by 200 ms', () => {
    expect(ROLL_MS).toBeGreaterThanOrEqual(150)
    expect(ROLL_MS).toBeLessThanOrEqual(250)
    expect(rollValue(1000, 1500, 0)).toBe(1000)
    expect(rollValue(1000, 1500, ROLL_MS)).toBe(1500)
    const mid = rollValue(1000, 1500, ROLL_MS / 2)
    expect(mid).toBeGreaterThan(1000)
    expect(mid).toBeLessThan(1500)
  })
})

describe('useCountUp', () => {
  it('shows the first value with no roll', () => {
    const p = mount({ value: 1200, rk: 'a' })
    expect(p.seen).toEqual([1200])
    p.unmount()
  })

  it('rolls an added entry to its exact total within 250 ms', () => {
    const p = mount({ value: 1200, rk: 'a' })
    p.render({ value: 1650 })
    act(() => flushFrames(100))
    const mid = p.seen.at(-1)
    expect(mid).toBeGreaterThan(1200)
    expect(mid).toBeLessThan(1650)
    act(() => flushFrames(150))
    expect(p.seen.at(-1)).toBe(1650)
    p.unmount()
  })

  it('snaps when the day changes, with no intermediate value', () => {
    const p = mount({ value: 1200, rk: 'a' })
    const before = p.seen.length
    p.render({ value: 400, rk: 'b' })
    act(() => flushFrames(300))
    expect(p.seen.slice(before).every((v) => v === 400 || v === 1200)).toBe(true)
    expect(p.seen.at(-1)).toBe(400)
    p.unmount()
  })

  it('snaps under the OS reduced-motion setting', () => {
    reduced = true
    const p = mount({ value: 1200, rk: 'a' })
    const before = p.seen.length
    p.render({ value: 1650 })
    expect(p.seen.slice(before).every((v) => v === 1200 || v === 1650)).toBe(true)
    expect(p.seen.at(-1)).toBe(1650)
    p.unmount()
  })

  it('snaps under the app\'s own reduced-motion override', () => {
    localStorage.setItem('gardnr-motion', 'reduced')
    const p = mount({ value: 1200, rk: 'a' })
    const before = p.seen.length
    p.render({ value: 1650 })
    expect(p.seen.slice(before).every((v) => v === 1200 || v === 1650)).toBe(true)
    expect(p.seen.at(-1)).toBe(1650)
    p.unmount()
  })
})

describe('rollValue with decimals (Weight tile)', () => {
  it('keeps tenths while it moves and lands exactly', () => {
    const mid = rollValue(66.7, 66.1, ROLL_MS / 2, ROLL_MS, 1)
    expect(mid).toBeLessThan(66.7)
    expect(mid).toBeGreaterThan(66.1)
    expect(Math.round(mid * 10) / 10).toBe(mid)
    expect(rollValue(66.7, 66.1, ROLL_MS, ROLL_MS, 1)).toBe(66.1)
  })
})
