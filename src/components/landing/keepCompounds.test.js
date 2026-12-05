import { describe, expect, it } from 'vitest'
import { isCompound, splitCompounds } from './compounds'
import { featurePages } from '../../pages/featurePagesContent'

describe('splitCompounds', () => {
  it('isolates hyphenated words and keeps the text unchanged', () => {
    const t = 'Read every check-in in one place, with the week’s numbers beside it.'
    const parts = splitCompounds(t)
    expect(parts.join('')).toBe(t)
    expect(parts.filter(isCompound)).toEqual(['check-in'])
  })

  it('handles multi-part compounds, apostrophes and text with none', () => {
    expect(splitCompounds('a follow-up-ish week’s-end note').filter(isCompound)).toEqual(['follow-up-ish', 'week’s-end'])
    expect(splitCompounds('No compounds here.')).toEqual(['No compounds here.'])
    expect(isCompound('-')).toBe(false)
  })

  it('round-trips every feature page H1 and subhead', () => {
    for (const p of Object.values(featurePages)) {
      for (const t of [p.hero.h1, p.hero.subhead]) expect(splitCompounds(t).join('')).toBe(t)
    }
  })
})
