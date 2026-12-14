import { describe, it, expect } from 'vitest'
import { threadRows } from './coachThread'

// Bubble corners come from these two flags (bubble-join-prev / -next), never
// from :has() or sibling selectors, so they must be right in the data.
const msg = (key, at, sender) => ({ key, at, message: { sender_id: sender } })
const joins = (rows) => rows.filter(r => r.kind !== 'day').map(r => [r.key, r.cont, r.joinsNext])

describe('threadRows run joins', () => {
  it('marks the first, middle and last of a run from one sender', () => {
    const at = '2026-12-14T10:00:00Z'
    const rows = threadRows([msg('a', at, 'c'), msg('b', at, 'c'), msg('c', at, 'c'), msg('d', at, 'me')])
    expect(joins(rows)).toEqual([
      ['a', false, true],
      ['b', true, true],
      ['c', true, false],
      ['d', false, false],
    ])
  })

  it('breaks a run at a new day', () => {
    const rows = threadRows([msg('a', '2026-12-13T10:00:00Z', 'c'), msg('b', '2026-12-14T10:00:00Z', 'c')])
    expect(joins(rows)).toEqual([['a', false, false], ['b', false, false]])
  })

  it('breaks a run at a report or a photo request', () => {
    const at = '2026-12-14T10:00:00Z'
    const rows = threadRows([
      msg('a', at, 'c'),
      { key: 'r', at, report: { id: 1 } },
      msg('b', at, 'c'),
      { key: 'p', at, share: { id: 2 } },
      msg('d', at, 'c'),
    ])
    expect(joins(rows)).toEqual([
      ['a', false, false],
      ['r', false, false],
      ['b', false, false],
      ['p', false, false],
      ['d', false, false],
    ])
  })

  it('keeps a lone message unjoined on both sides', () => {
    const rows = threadRows([msg('a', '2026-12-14T10:00:00Z', 'me')])
    expect(joins(rows)).toEqual([['a', false, false]])
  })
})
