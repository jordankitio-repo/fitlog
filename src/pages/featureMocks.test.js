// Review round 2 (docs/features/true-to-ui/design-review.md): figures and
// states inside the feature-page mocks agree with each other and with the
// real screens.
import { describe, expect, it } from 'vitest'
import { featureMocks } from './featurePagesContent'

describe('featureMocks', () => {
  it('Compare names the week just reviewed as its After check-in', () => {
    const m = featureMocks['check-ins']
    expect(m.weekOf).toBe(`Week of ${m.dates[1]}`)
  })

  it('Compare rows carry their units, with the weight as a grey arrow and amount', () => {
    const m = featureMocks['check-ins']
    const row = (k) => m.compare.find(([label]) => label === k)
    expect(row('Weight').slice(1, 3).every((v) => /lb [↑↓] \d/.test(v))).toBe(true)
    expect(row('Logged').slice(1, 3).every((v) => v.endsWith(' days'))).toBe(true)
    expect(row('Calories').slice(1, 3).every((v) => v.endsWith(' of target'))).toBe(true)
    expect(row('Steps').slice(1, 3).every((v) => v.endsWith(' a day'))).toBe(true)
    expect(m.compareTexts.map(([k]) => k)).toEqual(['Obstacles', 'Notes for coach'])
    // The After week is the one in the review dialog.
    expect(row('Weight')[2]).toBe(`${m.week[0].value} ${m.week[0].sub}`)
  })

  it('the Join page carries its consent line', () => {
    expect(featureMocks.switch.consent.join('')).toBe('By accepting, you confirm you’re 18+ and agree to our Terms of Service and Privacy Policy.')
  })

  it('a new client whose coach set macros only sees no activity tiles, only the link row (reel polish AC 19)', () => {
    const t = featureMocks.switch.todayM
    expect(t.tiles).toEqual([])
    expect(t.more).toEqual(['Log a workout', 'Log steps', 'Log weight'])
  })

  it('no client Today mock tells a coached client "Not logged" or "No target" on a tile', () => {
    const todays = [featureMocks.switch.todayM, featureMocks['who-needs-you-today'].logged, featureMocks['who-needs-you-today'].empty, featureMocks['weekly-report'].todayM]
    for (const t of todays) for (const tile of t.tiles) expect(['Not logged', 'No target']).not.toContain(tile.sub)
  })

  it('a client who has just joined has no Quick add: the first-meal state', () => {
    const t = featureMocks.switch.todayM
    expect(t.firstMeal).toBe('Log your first meal')
    expect(t.macros.every((x) => x.pct === 0)).toBe(true)
  })

  it('the client record rail is the app’s, in its order, less Suggested meals (spec AC 12)', () => {
    const m = featureMocks['weekly-report']
    expect(m.sections.map(([s]) => s)).toEqual([
      'Stats', 'Adherence', 'Nutrition', 'Check-in', 'Progress', 'Daily metrics', 'Measurements', 'Photos', 'Targets', 'Notes',
    ])
    expect(m.railTargets).toBe('Daily targets')
    expect(m.coaching).toBe('Coaching')
  })
})
