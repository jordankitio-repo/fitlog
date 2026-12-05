// @vitest-environment jsdom
// The feature pages as routes (job #9, spec AC 1-5, 20, 22, 26).
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const track = vi.fn()
vi.mock('@vercel/analytics', () => ({ track: (...a) => track(...a) }))
vi.mock('@vercel/analytics/react', () => ({ Analytics: ({ path }) => <span data-analytics-path={path} /> }))

const { default: FeatureRoute } = await import('./FeatureRoute')
const { featurePages, shared } = await import('./featurePagesContent')
const { FEATURE_SLUGS, SIGNUP_PATH, featurePath } = await import('./featureSlugs')
const { meta } = await import('./landingContent')

let host, root, nav
function Grab() { nav = useNavigate(); return null }

beforeAll(() => {
  // index.html's head tags, as the served page has them.
  document.head.innerHTML = `
    <title>${meta.title}</title>
    <link rel="canonical" href="https://www.gardnr.fit/">
    <meta name="description" content="${meta.description}">
    <meta property="og:title" content=""><meta property="og:description" content=""><meta property="og:url" content="">
    <meta name="twitter:title" content=""><meta name="twitter:description" content="">`
})
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })
  window.scrollTo = () => {}
  track.mockClear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove() })

async function open(path) {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Grab />
        <Routes>
          <Route path="/" element={<p id="home">home</p>} />
          <Route path="/features/:slug" element={<FeatureRoute />} />
        </Routes>
      </MemoryRouter>,
    )
  })
  await vi.waitFor(() => { if (!host.querySelector('h1, #home')) throw new Error('not yet') }, { timeout: 3000 })
}
const head = (sel, attr) => document.head.querySelector(sel).getAttribute(attr)

describe.each(FEATURE_SLUGS)('/features/%s', (slug) => {
  const page = featurePages[slug]

  it('shows no "Sample data" label; the footer says the names and numbers are examples', async () => {
    await open(featurePath(slug))
    const clone = host.cloneNode(true)
    clone.querySelectorAll('.lp-sr').forEach((n) => n.remove())
    expect(clone.textContent).not.toMatch(/sample data/i)
    expect(host.querySelector('footer .lp-footer-note').textContent).toBe('Names and numbers in product images are examples.')
  })

  it('renders, in order: nav, one h1 hero with Start free, the flow, How it works, the other pages, a closing Start free, the footer', async () => {
    await open(featurePath(slug))
    const lp = host.querySelector('.lp')
    const parts = [...lp.children].map((c) => c.tagName.toLowerCase() + (c.className ? `.${c.className.split(' ')[0]}` : ''))
    expect(parts.filter((p) => !p.startsWith('span'))).toEqual(['nav.lp-nav', 'section.lp-fp-hero', 'section.lp-section', 'section.lp-section', 'section.lp-final', 'footer.lp-footer'])
    expect(host.querySelectorAll('h1')).toHaveLength(1)
    expect(host.querySelector('h1').textContent).toBe(page.hero.h1)
    expect([...host.querySelectorAll('h2')].map((h) => h.textContent)).toEqual([shared.howH2, shared.moreH2, shared.final.h2])
    const hero = host.querySelector('.lp-fp-hero')
    expect(hero.textContent).toContain(page.hero.subhead)
    expect(hero.querySelector('.lp-cta').getAttribute('href')).toBe(SIGNUP_PATH)
    expect(hero.querySelector('.lp-duo ol[aria-label="Steps"]')).not.toBeNull()
    expect(host.querySelectorAll('.lp-fp-how-list li')).toHaveLength(3)
    expect(host.querySelector('.lp-final .lp-cta').getAttribute('href')).toBe(SIGNUP_PATH)
    expect(host.querySelector('[data-analytics-path]').dataset.analyticsPath).toBe(featurePath(slug))
  })

  it('links the other three pages (never itself) and See everything', async () => {
    await open(featurePath(slug))
    const hrefs = [...host.querySelectorAll('.lp-fp-more-link')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(FEATURE_SLUGS.filter((s) => s !== slug).map(featurePath))
    expect(host.querySelector('.lp-fp-all').getAttribute('href')).toBe('/#features')
  })

  it('nav, menu and footer anchors lead back to the landing (/#anchor); this page is aria-current', async () => {
    await open(featurePath(slug))
    const anchors = [...host.querySelectorAll('nav a, footer a')].map((a) => a.getAttribute('href')).filter((h) => h.includes('#'))
    expect(anchors.length).toBeGreaterThan(5)
    for (const h of anchors) expect(h.startsWith('/#'), h).toBe(true)
    const cur = [...host.querySelectorAll('#lp-features-menu a[aria-current="page"]')]
    expect(cur.map((a) => a.getAttribute('href'))).toEqual([featurePath(slug)])
  })

  it('Start free sends the existing cta_click with this page as the location', async () => {
    await open(featurePath(slug))
    act(() => host.querySelector('.lp-fp-hero .lp-cta').click())
    expect(track).toHaveBeenCalledWith('cta_click', { location: `feature-${slug}` })
    act(() => root.unmount()) // the click navigated to sign-up; start again
    root = createRoot(host)
    await open(featurePath(slug))
    act(() => host.querySelector('.lp-final .lp-cta').click())
    expect(track).toHaveBeenCalledWith('cta_click', { location: `feature-${slug}-end` })
  })

  it('sets its own head, and puts the landing’s back when it goes', async () => {
    await open(featurePath(slug))
    expect(document.title).toBe(page.meta.title)
    expect(head('meta[name="description"]', 'content')).toBe(page.meta.description)
    expect(head('link[rel="canonical"]', 'href')).toBe(`https://www.gardnr.fit${featurePath(slug)}`)
    expect(head('meta[property="og:url"]', 'content')).toBe(`https://www.gardnr.fit${featurePath(slug)}`)
    expect(head('meta[name="twitter:title"]', 'content')).toBe(page.meta.title)
    await act(async () => { nav('/') })
    expect(host.querySelector('#home')).not.toBeNull()
    expect(document.title).toBe(meta.title)
    expect(head('link[rel="canonical"]', 'href')).toBe('https://www.gardnr.fit/')
    expect(head('meta[name="description"]', 'content')).toBe(meta.description)
  })
})

it('an unknown slug goes home, with no empty template', async () => {
  await open('/features/nope')
  expect(host.querySelector('#home')).not.toBeNull()
  expect(host.querySelector('.lp-fp-hero')).toBeNull()
})

it('moving between feature pages in the app focuses the new heading', async () => {
  await open(featurePath('check-ins'))
  await act(async () => { nav(featurePath('switch')) })
  await vi.waitFor(() => expect(host.querySelector('h1').textContent).toBe(featurePages.switch.hero.h1))
  expect(document.activeElement).toBe(host.querySelector('h1'))
  expect(document.title).toBe(featurePages.switch.meta.title)
})
