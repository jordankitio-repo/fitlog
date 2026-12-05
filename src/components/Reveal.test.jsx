// @vitest-environment jsdom
//
// Real timers and real event priorities on purpose. Round 3's V1 (the foods
// disclosure on Today, and every Trends row on Progress, never opening) only
// happened once a Reveal that mounted closed had sat idle past its 260ms
// unmount timer, and the open came from a click. A test that drives the props
// with act() and fake timers flushes everything at one priority and passes
// against the broken version, which is what happened the first time.
//
// Fixed sleeps only set up a scenario (sit idle past the timer, close and look
// mid-slide). Every end state is polled for with vi.waitFor instead: opening
// takes two jsdom animation frames (a 16ms setInterval) and then a render React
// schedules with setImmediate, and on a busy machine a stall of ~70ms let a
// fixed wait(100) expire first, so "opens after mounting closed" read '0fr'
// (flaky-tests 2026-12-05). The poll returns as soon as the state is there.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Reveal from './Reveal'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// Upper bound only; passes the moment the assertion holds.
const eventually = (assertion) => vi.waitFor(assertion, { timeout: 3000, interval: 10 })
let host, root

beforeEach(() => {
  // Outside act(), so React schedules the click and the timers the way a
  // browser does instead of batching them into one synchronous flush.
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  root.unmount()
  host.remove()
})

function Harness({ initial = false }) {
  const [open, setOpen] = useState(initial)
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)}>toggle</button>
      <Reveal open={open} id="body"><p className="content">foods</p></Reveal>
    </>
  )
}

const click = () => host.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true }))
const content = () => host.querySelector('.content')
const rows = () => host.querySelector('#body')?.style.gridTemplateRows

for (const strict of [false, true]) {
  const render = (initial) => root.render(strict ? <StrictMode><Harness initial={initial} /></StrictMode> : <Harness initial={initial} />)
  const tag = strict ? ' (StrictMode)' : ''

  it(`opens after mounting closed and sitting idle past the unmount timer${tag}`, async () => {
    render(false)
    await wait(400)
    expect(content()).toBeNull()

    click()
    await eventually(() => {
      expect(content()).not.toBeNull()
      expect(rows()).toBe('1fr')
    })
  })

  it(`slides shut, stays mounted through the slide, then unmounts${tag}`, async () => {
    render(false)
    await wait(400)
    click()
    await eventually(() => expect(rows()).toBe('1fr'))

    // Mid-slide: the 260ms unmount timer was set after this 20ms one, so it
    // cannot have fired yet however late both run.
    click()
    await wait(20)
    expect(content()).not.toBeNull()
    expect(rows()).toBe('0fr')
    await eventually(() => expect(content()).toBeNull())

    // And opens again from there.
    click()
    await eventually(() => expect(rows()).toBe('1fr'))
  })

  it(`mounted open starts expanded, closes and reopens${tag}`, async () => {
    render(true)
    await eventually(() => expect(rows()).toBe('1fr'))
    click()
    await eventually(() => expect(content()).toBeNull())
    click()
    await eventually(() => expect(rows()).toBe('1fr'))
  })

  it(`reopening mid-slide keeps the content and expands it${tag}`, async () => {
    render(false)
    await wait(400)
    click()
    await wait(100)
    click()
    // Reopen 50ms into the 260ms closing slide (the timer set by the close
    // fires after this one, so the reopen always lands mid-slide).
    await wait(50)
    expect(content()).not.toBeNull()
    click()
    await eventually(() => {
      expect(content()).not.toBeNull()
      expect(rows()).toBe('1fr')
    })
  })
}
