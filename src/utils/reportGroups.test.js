import { describe, it, expect } from 'vitest'
import { monthGroups } from './reportGroups'

// Local times, as in reportFeed.test.js: grouping is by the viewer's month.
const now = new Date('2026-12-14T12:00:00')
const r = (local, id) => ({ id, created_at: new Date(local).toISOString() })

describe('monthGroups', () => {
  it('folds rows into one group per month, newest first, rows kept in order', () => {
    const groups = monthGroups([
      r('2026-12-13T10:00:00', 'w6'),
      r('2026-12-06T10:00:00', 'w5'),
      r('2026-11-29T10:00:00', 'w4'),
      r('2026-10-25T10:00:00', 'o1'),
    ], now)
    expect(groups.map(g => g.label)).toEqual(['December', 'November', 'October'])
    expect(groups.map(g => g.reports.map(x => x.id))).toEqual([['w6', 'w5'], ['w4'], ['o1']])
  })

  it('carries the year for another year, as byMonth does', () => {
    const groups = monthGroups([r('2025-12-01T10:00:00', 'a')], now)
    expect(groups[0].label).toBe('December 2025')
  })

  it('appended pages land in the right group (one month split across pages)', () => {
    const page1 = [r('2026-11-29T10:00:00', 'a'), r('2026-11-22T10:00:00', 'b')]
    const page2 = [r('2026-11-15T10:00:00', 'c'), r('2026-10-25T10:00:00', 'd')]
    const groups = monthGroups([...page1, ...page2], now)
    expect(groups).toHaveLength(2)
    expect(groups[0].reports.map(x => x.id)).toEqual(['a', 'b', 'c'])
  })

  it('is empty for no reports or null', () => {
    expect(monthGroups([], now)).toEqual([])
    expect(monthGroups(null, now)).toEqual([])
  })
})
