import { describe, it, expect } from 'vitest'
import {
  daysBetween, railOffsets, railDays, stepDay, rollMs, settleMs, slopped, dragOffset,
  velocity, releaseSteps, keyAction, wheelStep, distOpacity, PITCH, FAR,
} from './weekStrip'

describe('daysBetween', () => {
  it('counts whole days either way', () => {
    expect(daysBetween('2026-12-11', '2026-12-11')).toBe(0)
    expect(daysBetween('2026-12-11', '2026-12-08')).toBe(-3)
    expect(daysBetween('2026-12-08', '2026-12-11')).toBe(3)
  })
  it('crosses a month, a year and a DST change', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2) // US spring forward
    expect(daysBetween('2026-10-31', '2026-11-02')).toBe(2) // US fall back
  })
})

describe('railOffsets', () => {
  it('draws reach days each side of one centre', () => {
    expect(railOffsets([-2], 3)).toEqual([-5, -4, -3, -2, -1, 0, 1])
  })
  it('draws the union of the old and new windows during a roll', () => {
    expect(railOffsets([0, -7], 2)).toEqual([-9, -8, -7, -6, -5, -2, -1, 0, 1, 2])
    expect(railOffsets([0, -3], 2)).toEqual([-5, -4, -3, -2, -1, 0, 1, 2])
  })
  it('keeps a far jump to two windows, never the months between', () => {
    expect(railOffsets([0, -400], 1)).toEqual([-401, -400, -399, -1, 0, 1])
  })
})

describe('railDays', () => {
  const days = railDays('2026-12-09', { today: '2026-12-11', offsets: railOffsets([-2], 3) })
  it('lists the days at the offsets', () => {
    expect(days.map(d => d.num)).toEqual([6, 7, 8, 9, 10, 11, 12])
    expect(days.map(d => d.weekday)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    expect(days.map(d => d.offset)).toEqual([-5, -4, -3, -2, -1, 0, 1])
  })
  it('marks future days, today and the selected day', () => {
    expect(days.filter(d => d.future).map(d => d.num)).toEqual([12])
    expect(days.find(d => d.today).num).toBe(11)
    expect(days.find(d => d.selected).num).toBe(9)
  })
  it('never disables a past day (imports predate signup)', () => {
    const old = railDays('2025-01-06', { today: '2026-12-11', offsets: railOffsets([-704], 3) })
    expect(old.some(d => d.future)).toBe(false)
    expect(old.find(d => d.selected).iso).toBe('2025-01-06')
  })
})

describe('stepDay', () => {
  it('steps back and forward', () => {
    expect(stepDay('2026-12-09', -7, '2026-12-11')).toBe('2026-12-02')
    expect(stepDay('2026-12-09', 1, '2026-12-11')).toBe('2026-12-10')
  })
  it('never moves past today', () => {
    expect(stepDay('2026-12-09', 7, '2026-12-11')).toBe('2026-12-11')
  })
})

describe('rollMs', () => {
  it('is 300ms for a day and 480ms for a week, either way', () => {
    expect(rollMs(1)).toBe(300)
    expect(rollMs(-1)).toBe(300)
    expect(rollMs(7)).toBe(480)
  })
  it('never runs longer than 480ms', () => {
    expect(rollMs(20)).toBe(480)
  })
})

describe('settleMs', () => {
  it('scales with the distance left, between 200 and 420ms', () => {
    expect(settleMs(0)).toBe(200)
    expect(settleMs(100)).toBe(250)
    expect(settleMs(-100)).toBe(250)
    expect(settleMs(1000)).toBe(420)
  })
})

describe('slopped', () => {
  it('takes the slop off so the rail does not jump when the drag engages', () => {
    expect(slopped(5)).toBe(0)
    expect(slopped(9)).toBe(1)
    expect(slopped(-20)).toBe(-12)
  })
})

describe('dragOffset', () => {
  it('follows the finger 1:1 inside the room', () => {
    expect(dragOffset(30, -3)).toBe(30)
    expect(dragOffset(-30, -3)).toBe(-30)
  })
  it('resists by a third past today', () => {
    expect(dragOffset(-30, 0)).toBe(-10)
    expect(dragOffset(-(PITCH + 30), -1)).toBe(-(PITCH + 10))
  })
  it('resists by a third past a week back', () => {
    expect(dragOffset(FAR * PITCH + 30, -20)).toBe(FAR * PITCH + 10)
  })
})

describe('velocity', () => {
  it('reads px/ms over the last 80ms only', () => {
    const s = [{ x: 0, t: 0 }, { x: 100, t: 100 }, { x: 140, t: 140 }, { x: 180, t: 180 }]
    expect(velocity(s)).toBe(1)
  })
  it('is zero for a single sample', () => {
    expect(velocity([{ x: 5, t: 10 }])).toBe(0)
  })
})

describe('releaseSteps', () => {
  it('settles on the nearest day for a slow release', () => {
    expect(releaseSteps(60, 0)).toBe(-1) // dragged right: back a day
    expect(releaseSteps(20, 0)).toBe(0)
    expect(releaseSteps(-60, 0)).toBe(1)
  })
  it('projects a flick 100ms ahead', () => {
    expect(releaseSteps(20, 1.2)).toBe(-3) // 20 + 120 = 140px, nearly 3 days
  })
  it('never moves more than a week', () => {
    expect(releaseSteps(300, 10)).toBe(-FAR)
    expect(releaseSteps(-300, -10)).toBe(FAR)
  })
})

describe('keyAction', () => {
  it('maps the slider keys', () => {
    expect(keyAction('ArrowLeft')).toEqual({ steps: -1 })
    expect(keyAction('ArrowDown')).toEqual({ steps: -1 })
    expect(keyAction('ArrowRight')).toEqual({ steps: 1 })
    expect(keyAction('ArrowUp')).toEqual({ steps: 1 })
    expect(keyAction('PageUp')).toEqual({ steps: -7 })
    expect(keyAction('PageDown')).toEqual({ steps: 7 })
    expect(keyAction('Home')).toEqual({ to: 'home' })
    expect(keyAction('End')).toEqual({ to: 'end' })
    expect(keyAction('a')).toBeNull()
  })
})

describe('wheelStep', () => {
  const start = { acc: 0, last: -Infinity }
  it('steps a day per 48px of travel', () => {
    let r = wheelStep(start, { dx: -30, t: 0, atToday: false })
    expect(r.step).toBe(0)
    r = wheelStep(r.state, { dx: -20, t: 10, atToday: false })
    expect(r.step).toBe(-1)
  })
  it('steps at most once per 120ms and banks no backlog', () => {
    let r = wheelStep(start, { dx: -500, t: 0, atToday: false })
    expect(r.step).toBe(-1)
    r = wheelStep(r.state, { dx: -500, t: 50, atToday: false })
    expect(r.step).toBe(0)
    expect(r.state.acc).toBe(-PITCH)
    r = wheelStep(r.state, { dx: -1, t: 130, atToday: false })
    expect(r.step).toBe(-1)
  })
  it('drops momentum past today', () => {
    const r = wheelStep(start, { dx: 500, t: 0, atToday: true })
    expect(r.step).toBe(0)
    expect(r.state.acc).toBe(0)
  })
})

describe('distOpacity', () => {
  it('fades with distance to a floor of 0.8', () => {
    expect(distOpacity(0)).toBe(1)
    expect(distOpacity(1)).toBeCloseTo(0.93)
    expect(distOpacity(-2)).toBeCloseTo(0.86)
    expect(distOpacity(3)).toBe(0.8)
    expect(distOpacity(5)).toBe(0.8)
  })
})
