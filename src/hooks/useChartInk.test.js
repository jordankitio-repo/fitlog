// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { readChartInk, useChartInk } from './useChartInk'
import { CHART } from '../utils/chartTheme'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.documentElement.removeAttribute('style')
  document.documentElement.removeAttribute('data-material')
})

describe('readChartInk', () => {
  it('reads the resolved --color-muted', () => {
    document.documentElement.style.setProperty('--color-muted', '#acacac')
    expect(readChartInk()).toBe('#acacac')
  })
  it('falls back to the CHART literal when the token is unset', () => {
    expect(readChartInk()).toBe(CHART.tick)
  })
  it('falls back with no root', () => {
    expect(readChartInk(null)).toBe(CHART.tick)
  })
})

describe('useChartInk', () => {
  it('follows a material flip live', async () => {
    let seen
    const Probe = () => { seen = useChartInk(); return null }
    const host = document.createElement('div')
    const root = createRoot(host)
    document.documentElement.style.setProperty('--color-muted', '#888888')
    await act(async () => { root.render(createElement(Probe)) })
    expect(seen).toBe('#888888')
    await act(async () => {
      document.documentElement.style.setProperty('--color-muted', '#acacac')
      document.documentElement.setAttribute('data-material', 'glass')
    })
    expect(seen).toBe('#acacac')
    await act(async () => { root.unmount() })
  })
})
