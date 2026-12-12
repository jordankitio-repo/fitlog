// @vitest-environment jsdom
//
// The drop animation (the lifted food row gliding into its new meal) runs on
// the Web Animations API, which the stylesheet's reduced-motion rules cannot
// reach. So the overlay has to be told in JavaScript, from the same preference
// the stylesheet reads: the in-app setting first, the OS setting under it.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const seen = []
vi.mock('@dnd-kit/core', () => ({
  DragOverlay: (props) => { seen.push(props); return props.children ?? null },
}))

import MotionDragOverlay from './MotionDragOverlay'
import { setMotionPref } from '../utils/motion'

function mockSystemReduce(matches) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches, addEventListener: () => {}, removeEventListener: () => {},
  })
}

let host, root
function render() {
  seen.length = 0
  act(() => root.render(<MotionDragOverlay><span>row</span></MotionDragOverlay>))
  return seen.at(-1)
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  delete window.matchMedia
  document.documentElement.removeAttribute('data-motion')
})

describe('MotionDragOverlay', () => {
  it('keeps dnd-kit\'s default drop animation when motion is allowed', () => {
    mockSystemReduce(false)
    const props = render()
    expect('dropAnimation' in props).toBe(true)
    expect(props.dropAnimation).toBeUndefined()
    expect(host.textContent).toBe('row')
  })

  it('drops the animation when the OS asks for reduced motion', () => {
    mockSystemReduce(true)
    expect(render().dropAnimation).toBeNull()
  })

  it('drops the animation when the in-app setting is reduced, whatever the OS says', () => {
    mockSystemReduce(false)
    setMotionPref('reduced')
    expect(render().dropAnimation).toBeNull()
  })

  it('animates when the in-app setting is full, even if the OS reduces motion', () => {
    mockSystemReduce(true)
    setMotionPref('full')
    expect(render().dropAnimation).toBeUndefined()
  })

  it('survives a browser without matchMedia (jsdom, very old WebViews)', () => {
    expect(render().dropAnimation).toBeUndefined()
  })
})

// A raw <DragOverlay> anywhere else would bring the unguarded animation back.
describe('drag surfaces', () => {
  const files = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name)
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.jsx?$/.test(name) && !/\.test\.jsx?$/.test(name)) files.push(p)
    }
  }
  walk('src')

  it('render DragOverlay only through MotionDragOverlay', () => {
    const offenders = files.filter((f) => !f.endsWith('MotionDragOverlay.jsx') && /<DragOverlay\b/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('the Today page uses it', () => {
    const log = readFileSync('src/pages/Log.jsx', 'utf8')
    expect(log).toMatch(/<MotionDragOverlay>/)
  })
})
