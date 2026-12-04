// @vitest-environment jsdom
//
// Real timers and real event priorities on purpose. Round 3's V1 (the foods
// disclosure on Today, and every Trends row on Progress, never opening) only
// happened once a Reveal that mounted closed had sat idle past its 260ms
// unmount timer, and the open came from a click. A test that drives the props
// with act() and fake timers flushes everything at one priority and passes
// against the broken version, which is what happened the first time.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import Reveal from './Reveal'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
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
    await wait(100)
    expect(content()).not.toBeNull()
    expect(rows()).toBe('1fr')
  })

  it(`slides shut, stays mounted through the slide, then unmounts${tag}`, async () => {
    render(false)
    await wait(400)
    click()
    await wait(400)

    click()
    await wait(20)
    expect(content()).not.toBeNull()
    expect(rows()).toBe('0fr')
    await wait(400)
    expect(content()).toBeNull()

    // And opens again from there.
    click()
    await wait(100)
    expect(rows()).toBe('1fr')
  })

  it(`mounted open starts expanded, closes and reopens${tag}`, async () => {
    render(true)
    await wait(50)
    expect(rows()).toBe('1fr')
    click()
    await wait(400)
    expect(content()).toBeNull()
    click()
    await wait(100)
    expect(rows()).toBe('1fr')
  })

  it(`reopening mid-slide keeps the content and expands it${tag}`, async () => {
    render(false)
    await wait(400)
    click()
    await wait(100)
    click()
    await wait(50)
    click()
    await wait(400)
    expect(content()).not.toBeNull()
    expect(rows()).toBe('1fr')
  })
}
