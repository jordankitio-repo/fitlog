// The guide's platform rules as rendered (ux U2, U5; spec AC 6, 14, 15, 17).
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { SetupGuideProfile, SetupStepsJoin } from './SetupGuide'
import { GUIDE, PROFILE_GUIDE, SOURCES } from '../utils/setupGuideCopy'

const html = (el) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>).replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
const count = (s, needle) => s.split(needle).length - 1

describe('SetupGuideProfile', () => {
  it('a Safari tab: four numbered steps, only step 2 marked Done, iOS wording only', () => {
    const out = html(<SetupGuideProfile platform="ios" />)
    expect(out).toContain('id="setup-guide"')
    for (const t of [GUIDE.step0.title, GUIDE.step1.titleProfile, GUIDE.step2.title, PROFILE_GUIDE.step3Title]) expect(out).toContain(t)
    expect(count(out, `>${PROFILE_GUIDE.done}<`)).toBe(1)
    expect(out).toContain(GUIDE.step0.profileIOS)
    expect(out).not.toContain(GUIDE.step2.android.replace('›', ''))
    expect(out).toContain('Email me a sign-in code instead')
  })

  it('any other browser: both platform lines, labelled', () => {
    const out = html(<SetupGuideProfile platform="other" />)
    expect(out).toContain(GUIDE.step0.profileOther)
    expect(out).toContain(GUIDE.label.iphone)
    expect(out).toContain(`${GUIDE.label.android} ${GUIDE.step2.android}`)
  })

  it('the home-screen app: steps 1-3 fold into one Done row, step 4 keeps its number', () => {
    const out = html(<SetupGuideProfile platform="standalone" />)
    expect(out).toContain(PROFILE_GUIDE.standaloneRow)
    expect(out).not.toContain(GUIDE.step0.title)
    expect(out).not.toContain(GUIDE.step2.title)
    expect(out).not.toContain(PROFILE_GUIDE.desc)
    expect(count(out, `>${PROFILE_GUIDE.done}<`)).toBe(1)
    expect(out).toMatch(/>4<\/span>/)
  })

  it('the native app: no Safari or Home Screen steps, only how to get the file', () => {
    const out = html(<SetupGuideProfile platform="native" />)
    expect(out).toContain(PROFILE_GUIDE.nativeTitle)
    expect(out).not.toContain(GUIDE.step0.title)
    expect(out).not.toContain(GUIDE.step2.title)
    expect(out).not.toContain(PROFILE_GUIDE.done)
  })

  it('MyFitnessPal is selected first, hedged, and the start-fresh fallback shows', () => {
    const out = html(<SetupGuideProfile platform="ios" />)
    expect(out).toContain(SOURCES[0].steps[0])
    expect(out).not.toContain(SOURCES[1].steps[0])
    expect(count(out, 'aria-pressed="true"')).toBe(1)
    expect(out).toContain(PROFILE_GUIDE.mfpHedge)
    expect(out).toContain(PROFILE_GUIDE.fallback)
  })

  it('status is plain text: no dot, no pill around Done', () => {
    const out = html(<SetupGuideProfile platform="ios" />)
    expect(out).toContain(`<span class="setup-step-done">${PROFILE_GUIDE.done}</span>`)
  })
})

describe('SetupStepsJoin', () => {
  it('web: steps 2-4 in one list', () => {
    const out = html(<SetupStepsJoin platform="ios" />)
    expect(count(out, '<li class')).toBe(3)
    expect(out).toContain(GUIDE.step1.detailJoin)
    expect(out).toContain(GUIDE.step3.title)
  })
  it('native: no list, step 4 as one paragraph', () => {
    const out = html(<SetupStepsJoin platform="native" />)
    expect(out).not.toContain('<ol')
    expect(out).not.toContain(GUIDE.step2.title)
    expect(out).toContain(GUIDE.step3.detail)
  })
})
