import { describe, it, expect } from 'vitest'
import { createDayGate } from './dayGate'

const tick = () => new Promise(r => setTimeout(r, 0))

describe('createDayGate', () => {
  it('lands a read for the latest day at once when nothing is sliding', async () => {
    const g = createDayGate('2026-12-10')
    expect(await g.commit('2026-12-10')).toBe(true)
  })

  it('drops a read for a day the reader has stepped past', async () => {
    const g = createDayGate('2026-12-10')
    g.setLatest('2026-12-09') // B
    g.setLatest('2026-12-08') // C
    expect(await g.commit('2026-12-09')).toBe(false)
    expect(await g.commit('2026-12-08')).toBe(true)
  })

  it('holds a read until the out-slide ends', async () => {
    const g = createDayGate('2026-12-10')
    g.setLatest('2026-12-09')
    g.hold()
    let landed = null
    g.commit('2026-12-09').then(v => { landed = v })
    await tick()
    expect(landed).toBe(null)
    g.release()
    await tick()
    expect(landed).toBe(true)
  })

  it('drops a held read when a newer day was asked for during the slide', async () => {
    const g = createDayGate('2026-12-10')
    g.setLatest('2026-12-09')
    g.hold()
    const b = g.commit('2026-12-09')
    g.setLatest('2026-12-08')
    g.release()
    expect(await b).toBe(false)
  })

  it('waits out a second slide that starts before the read resumes', async () => {
    const g = createDayGate('a')
    g.hold()
    let landed = null
    g.commit('a').then(v => { landed = v })
    g.release()
    g.hold()
    await tick()
    expect(landed).toBe(null)
    g.release()
    await tick()
    expect(landed).toBe(true)
  })

  it('hold is idempotent and release without a hold is harmless', async () => {
    const g = createDayGate('a')
    g.release()
    g.hold(); g.hold()
    expect(g.holding).toBe(true)
    g.release()
    expect(g.holding).toBe(false)
    expect(await g.commit('a')).toBe(true)
  })
})
