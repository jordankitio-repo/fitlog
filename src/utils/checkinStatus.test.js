import { describe, it, expect } from 'vitest'
import { checkinStatus } from './checkinStatus'

describe('checkinStatus (Progress check-in card, founder pick E2)', () => {
  it('is amber "Requested" when the coach asked, whatever else holds', () => {
    expect(checkinStatus({ requested: true, submitted: true, today: '2026-12-13', dueDate: '2026-12-19' }))
      .toEqual({ label: 'Requested', color: 'var(--color-warning)' })
  })
  it('is muted "To do" before the due day', () => {
    expect(checkinStatus({ today: '2026-12-13', dueDate: '2026-12-19' }))
      .toEqual({ label: 'To do', color: 'var(--color-muted)' })
  })
  it('is red "To do" on the due day', () => {
    expect(checkinStatus({ today: '2026-12-19', dueDate: '2026-12-19' }).color).toBe('var(--color-error)')
  })
  it('is red "To do" after the due day', () => {
    expect(checkinStatus({ today: '2026-12-20', dueDate: '2026-12-19' }).color).toBe('var(--color-error)')
  })
  it('falls back to red when the due day is unknown (as shipped)', () => {
    expect(checkinStatus({ today: '2026-12-13' }).color).toBe('var(--color-error)')
  })
  it('shows nothing once submitted or before anything is owed', () => {
    expect(checkinStatus({ submitted: true, today: '2026-12-13', dueDate: '2026-12-19' })).toBeNull()
    expect(checkinStatus({ notYetOwed: true, today: '2026-12-13', dueDate: '2026-12-19' })).toBeNull()
  })
})
