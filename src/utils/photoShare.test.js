import { describe, it, expect, vi } from 'vitest'

vi.mock('../supabase', () => ({ supabase: {} }))

const { askBlock, pairPhotos, requestFor, shareErrorMessage } = await import('./photoShare')
const { threadRows } = await import('./coachThread')

const photo = (taken_on, pose) => ({ taken_on, pose, path: `u/${taken_on}-${pose}.jpg` })

describe('pairPhotos', () => {
  it('keeps only the poses both dates have', () => {
    const photos = [photo('2026-11-01', 'front'), photo('2026-11-01', 'side'), photo('2026-11-29', 'front'), photo('2026-11-29', 'back')]
    expect(pairPhotos(photos, '2026-11-01', '2026-11-29')).toEqual({
      before: { front: 'u/2026-11-01-front.jpg' },
      after: { front: 'u/2026-11-29-front.jpg' },
    })
  })
  it('is null when the dates share no pose', () => {
    expect(pairPhotos([photo('2026-11-01', 'front'), photo('2026-11-29', 'back')], '2026-11-01', '2026-11-29')).toBeNull()
  })
})

describe('requestFor', () => {
  const reqs = [{ id: 1, before_date: '2026-11-01', after_date: '2026-11-29' }]
  it('matches on both dates, in order', () => {
    expect(requestFor(reqs, '2026-11-01', '2026-11-29')?.id).toBe(1)
    expect(requestFor(reqs, '2026-11-29', '2026-11-01')).toBeNull()
    expect(requestFor(null, '2026-11-01', '2026-11-29')).toBeNull()
  })
})

describe('shareErrorMessage', () => {
  it('names a known server error and falls back otherwise', () => {
    expect(shareErrorMessage({ message: 'rate_limited' })).toMatch(/tomorrow/)
    expect(shareErrorMessage({ message: 'boom' })).toBe("Couldn't do that. Try again.")
  })
})

describe('threadRows with a photo request', () => {
  it('gives it its own kind and never treats it as a continuation', () => {
    const at = '2026-11-13T10:00:00Z'
    const rows = threadRows([
      { key: 'm1', at, message: { sender_id: 'c' } },
      { key: 'p1', at, share: { id: 'x' } },
      { key: 'm2', at, message: { sender_id: 'c' } },
    ]).filter(r => r.kind !== 'day')
    expect(rows.map(r => r.kind)).toEqual(['message', 'photoShare', 'message'])
    expect(rows[2].cont).toBe(false)
  })
})

describe('askBlock', () => {
  const now = Date.parse('2026-12-01T12:00:00Z')
  it('blocks a new ask while one is open', () => {
    expect(askBlock([{ status: 'pending' }], now)).toEqual({ reason: 'pending' })
  })
  it('blocks for a week after a no, then lets the coach ask again', () => {
    const no = (iso) => [{ status: 'declined', decided_at: iso }]
    expect(askBlock(no('2026-11-28T12:00:00Z'), now)).toEqual({ reason: 'declined', until: '2026-12-05T12:00:00.000Z' })
    expect(askBlock(no('2026-11-20T12:00:00Z'), now)).toBeNull()
  })
  it('does not block after a yes or with no history', () => {
    expect(askBlock([{ status: 'allowed', decided_at: '2026-11-30T12:00:00Z' }], now)).toBeNull()
    expect(askBlock([], now)).toBeNull()
  })
})
