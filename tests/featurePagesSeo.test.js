// Feature pages (job #9): copy rules, the served <head> for each page, the
// Vercel routing, the sitemap and the analytics allowlist. spec AC 11-25.
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { featureMocks, featurePages, shared } from '../src/pages/featurePagesContent.js'
import { FEATURE_SLUGS, MORE_SLUGS, SITE_ORIGIN, featurePath } from '../src/pages/featureSlugs.js'
import { LEFTOVER_PLACEHOLDER, fillHead, injectPreloads, softwareApplicationJson } from '../src/pages/pageHead.js'
import { FEATURE_HOLDS, HOLDS, loopLength } from '../src/components/landing/flowEngine.js'
import { MARKETING_PATHS, beforeSendMarketingOnly } from '../src/components/landing/marketingPaths.js'
import { featureMenu, meta } from '../src/pages/landingContent.js'
import { GUIDE } from '../src/utils/setupGuideCopy.js'

const indexHtml = readFileSync('index.html', 'utf8')
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'))
const inlineScripts = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])

// Every visible string on a page, flattened.
function strings(v) {
  if (typeof v === 'string') return [v]
  if (Array.isArray(v)) return v.flatMap(strings)
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings)
  return []
}

// spec AC 12 (claims), ux.md §7 (limits).
const BANNED = [
  /\$/, /\bprice\b/i, /\btrial\b/i, /\bcard\b/i, /\bpaid\b/i, /app store/i, /offline/i, /\bpush\b/i,
  /\blive\b/i, /real[- ]time/i, /\binstant/i, /suggested meals/i, /meal plan/i, /\bnotification/i,
  /kahunas|trainerize|everfit|truecoach|mypthub|nutrium|that clean life|practice better/i,
]

describe('copy', () => {
  it('one entry per slug, with mocks', () => {
    expect(Object.keys(featurePages)).toEqual(FEATURE_SLUGS)
    expect(Object.keys(featureMocks)).toEqual(FEATURE_SLUGS)
  })

  it.each(MORE_SLUGS)('%s: within the limits', (slug) => {
    const p = featurePages[slug]
    expect(p.meta.title.length).toBeLessThanOrEqual(60)
    expect(p.meta.title.endsWith(' | Gardnr')).toBe(true)
    expect(p.meta.description.length).toBeGreaterThanOrEqual(70)
    expect(p.meta.description.length).toBeLessThanOrEqual(160)
    expect(p.hero.h1.length).toBeLessThanOrEqual(70)
    expect(p.hero.subhead.length).toBeLessThanOrEqual(160)
    expect(p.moreLabel.length).toBeLessThanOrEqual(26)
    expect(p.flow.steps).toHaveLength(3)
    for (const st of p.flow.steps) { expect(st.name.length).toBeLessThanOrEqual(28); expect(st.caption.length).toBeLessThanOrEqual(90) }
    expect(p.flow.result.label.length).toBeLessThanOrEqual(40)
    expect(p.flow.srSummary.length).toBeLessThanOrEqual(300)
    expect(p.flow.srSummary.endsWith('Sample data.')).toBe(true)
    expect(p.how).toHaveLength(3)
    for (const h of p.how) { expect(h.name.length).toBeLessThanOrEqual(40); expect(h.text.length).toBeLessThanOrEqual(140) }
  })

  it('titles and descriptions are unique, and differ from the landing', () => {
    const titles = FEATURE_SLUGS.map((s) => featurePages[s].meta.title)
    const descs = FEATURE_SLUGS.map((s) => featurePages[s].meta.description)
    expect(new Set([...titles, meta.title]).size).toBe(FEATURE_SLUGS.length + 1)
    expect(new Set([...descs, meta.description]).size).toBe(FEATURE_SLUGS.length + 1)
  })

  it('no em dash, no banned claim, anywhere on the pages or in the mocks', () => {
    const all = [...strings(featurePages), ...strings(featureMocks), ...strings(shared)]
    for (const s of all) {
      expect(s, s).not.toContain('—')
      for (const re of BANNED) expect(s, `${re} in "${s}"`).not.toMatch(re)
    }
  })

  it('page-specific rulings (spec AC 14)', () => {
    const page = (slug) => [...strings(featurePages[slug]), ...strings(featureMocks[slug])].join(' ')
    expect(page('weekly-report')).not.toMatch(/automatic|on its own|\bemail/i)
    expect(page('switch')).not.toMatch(/graded|one tap/i)
    const who = strings(featurePages['who-needs-you-today'].hero).concat(strings(featurePages['who-needs-you-today'].how)).join(' ')
    expect(who).not.toMatch(/to the top/i)
    expect(page('check-ins')).not.toMatch(/last week.s answers/i)
  })

  it('each flow loops in 10-13s', () => {
    for (const slug of MORE_SLUGS) {
      const holds = HOLDS[FEATURE_HOLDS[slug]]
      expect(holds).toHaveLength(4)
      expect(loopLength(holds)).toBeGreaterThanOrEqual(10000)
      expect(loopLength(holds)).toBeLessThanOrEqual(13000)
    }
  })
})

// Job #10: the web-app page (docs/features/web-app-page/spec.md AC 10-17,
// ux.md §12 limits).
describe('web-app page copy', () => {
  const p = featurePages['web-app']
  const all = [...strings(p), ...strings(featureMocks['web-app'])]

  it('within the limits', () => {
    expect(p.meta.title).toBe('Nutrition Coaching Web App for Coaches and Clients | Gardnr')
    expect(p.meta.title.length).toBeLessThanOrEqual(60)
    expect(p.meta.description.length).toBeGreaterThanOrEqual(70)
    expect(p.meta.description.length).toBeLessThanOrEqual(160)
    expect(p.meta.description).toContain('Free in early access')
    expect(p.hero.h1.length).toBeLessThanOrEqual(70)
    expect(p.hero.subhead.length).toBeLessThanOrEqual(160)
    expect(p.hero.clientLink.length).toBeLessThanOrEqual(48)
    expect(p.moreLabel.length).toBeLessThanOrEqual(26)
    expect(p.flow.h2.length).toBeLessThanOrEqual(60)
    expect(p.flow.steps.map((st) => st.name)).toEqual(['Your link', 'Share', 'Add to Home Screen', 'Add'])
    for (const st of p.flow.steps) { expect(st.name.length).toBeLessThanOrEqual(22); expect(st.caption.length).toBeLessThanOrEqual(60) }
    expect(p.flow.result.label.length).toBeLessThanOrEqual(24)
    expect(p.flow.result.caption.length).toBeLessThanOrEqual(60)
    expect(p.flow.srSummary.length).toBeLessThanOrEqual(300)
    expect(p.install.h2.length).toBeLessThanOrEqual(40)
    expect(p.install.intro.length).toBeLessThanOrEqual(60)
    expect(p.install.devices.map((d) => d.name)).toEqual(['iPhone', 'Android', 'Computer'])
    for (const d of p.install.devices) {
      expect(d.steps.filter((t) => !t.note).length).toBeLessThanOrEqual(4)
      for (const t of d.steps) expect((t.note ?? t).length, t.note ?? t).toBeLessThanOrEqual(120)
    }
    // AC 30b: one page-only note, on iPhone only, right after the imported
    // GUIDE.step2.ios; it names the page menu and View More and counts no taps.
    const notes = p.install.devices.flatMap((d) => d.steps.filter((t) => t.note).map((t) => [d.id, t.note]))
    expect(notes).toHaveLength(1)
    expect(notes[0][0]).toBe('iphone')
    expect(notes[0][1]).toMatch(/menu/)
    expect(notes[0][1]).toMatch(/View More/)
    const iphone = p.install.devices[0].steps
    expect(iphone.indexOf(GUIDE.step2.ios) + 1).toBe(iphone.findIndex((t) => t.note))
    // AC 30a: the captions match iOS 27.1's page menu and View More.
    expect(p.flow.steps[1].caption).toMatch(/menu.*Share/)
    expect(p.flow.steps[2].caption).toMatch(/View More.*Add to Home Screen/)
    expect(p.facts.h2.length).toBeLessThanOrEqual(40)
    expect(p.facts.items).toHaveLength(4)
    for (const f of p.facts.items) { expect(f.name.length).toBeLessThanOrEqual(32); expect(f.text.length).toBeLessThanOrEqual(140) }
  })

  it('no em dash, no banned claim (offline, push, app store, fees, live, real time)', () => {
    const extra = [/without signal/i, /\bstore\b/i, /\bfees?\b/i, /download/i, /three taps/i, /always the latest/i, /updates? itself/i, /automatic/i]
    for (const t of all) {
      expect(t, t).not.toContain('—')
      for (const re of [...BANNED, ...extra]) expect(t, `${re} in "${t}"`).not.toMatch(re)
    }
  })

  it('updates and theme are said as the code does them', () => {
    const update = p.facts.items.find((f) => f.icon === 'refresh').text
    expect(update).toContain('“A new version of Gardnr is available.”')
    expect(update).toMatch(/Tap Update/)
    const theme = p.facts.items.find((f) => f.icon === 'contrast').text
    for (const w of ['System', 'Light', 'Dark', 'Appearance']) expect(theme).toContain(w)
  })

  it('the demo loops in 10-13s over five holds', () => {
    const holds = HOLDS[FEATURE_HOLDS['web-app']]
    expect(holds).toHaveLength(5)
    expect(loopLength(holds)).toBeGreaterThanOrEqual(10000)
    expect(loopLength(holds)).toBeLessThanOrEqual(13000)
  })

  it('the menu item sits last in Switch and links to the page', () => {
    const sw = featureMenu.groups.find((g) => g.id === 'switch')
    const it_ = sw.items.at(-1)
    expect(it_).toMatchObject({ id: p.menuId, href: '/features/web-app', name: 'Web app', icon: 'phone' })
    expect(it_.name.length).toBeLessThanOrEqual(26)
    expect(it_.line.length).toBeLessThanOrEqual(46)
    expect(sw.items.map((x) => x.id)).toEqual(['invite', 'history', 'webapp'])
  })

  it('the served head for /features/web-app', () => {
    const html = fillHead(indexHtml, { ...p.meta, url: SITE_ORIGIN + featurePath('web-app') })
    expect(html).toContain('<link rel="canonical" href="https://www.gardnr.fit/features/web-app" />')
    expect(html).toContain('<meta property="og:url" content="https://www.gardnr.fit/features/web-app" />')
    expect(html).toContain(`<title>${p.meta.title}</title>`)
  })
})

describe('served head (pageHead.js on the real index.html)', () => {
  const page = featurePages['check-ins']
  const html = fillHead(indexHtml, { ...page.meta, url: SITE_ORIGIN + featurePath('check-ins') })

  it('fills every placeholder', () => {
    expect(indexHtml).toMatch(LEFTOVER_PLACEHOLDER)
    expect(html.replace('__SOFTWARE_APPLICATION_JSON__', '{}')).not.toMatch(LEFTOVER_PLACEHOLDER)
    expect(html).toContain('<link rel="canonical" href="https://www.gardnr.fit/features/check-ins" />')
    expect(html).toContain('<meta property="og:url" content="https://www.gardnr.fit/features/check-ins" />')
    expect(html).toContain(`<title>${page.meta.title}</title>`)
  })

  it('escapes HTML in values', () => {
    const out = fillHead('<title>__PAGE_TITLE__</title>', { title: 'A & "B" <c>', description: 'd', url: 'u' })
    expect(out).toBe('<title>A &amp; &quot;B&quot; &lt;c&gt;</title>')
  })

  it('leaves the inline scripts byte for byte (CSP hashes hold)', () => {
    expect(inlineScripts(html)).toEqual(inlineScripts(indexHtml))
    expect(inlineScripts(injectPreloads(html, { js: ['assets/x.js'], css: ['assets/x.css'] }))).toEqual(inlineScripts(indexHtml))
  })

  it('the SoftwareApplication JSON-LD has no price (billing is off)', () => {
    const json = softwareApplicationJson(meta)
    expect(JSON.parse(json)).not.toHaveProperty('offers')
    expect(json).not.toMatch(/price|Offer/)
  })
})

describe('Vercel, sitemap, robots', () => {
  it('each slug rewrites to its own HTML, before the SPA catch-all', () => {
    const r = vercel.rewrites
    const catchAll = r.findIndex((x) => x.source === '/(.*)')
    expect(catchAll).toBe(r.length - 1)
    expect(r[catchAll].destination).toBe('/index.html')
    for (const slug of FEATURE_SLUGS) {
      const i = r.findIndex((x) => x.source === featurePath(slug))
      expect(i).toBeGreaterThanOrEqual(0)
      expect(i).toBeLessThan(catchAll)
      expect(r[i].destination).toBe(`/features/${slug}.html`)
    }
    expect(r).toHaveLength(FEATURE_SLUGS.length + 1)
  })

  it('the redirect and the headers are untouched', () => {
    expect(vercel.redirects).toEqual([{
      source: '/:path*', has: [{ type: 'host', value: 'gardnr.fit' }], destination: 'https://www.gardnr.fit/:path*', permanent: true,
    }])
    expect(vercel.headers).toHaveLength(1)
    expect(vercel.headers[0].source).toBe('/(.*)')
    expect(vercel.headers[0].headers.map((h) => h.key)).toEqual([
      'Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy',
    ])
  })

  it('the sitemap lists each page once; robots allows them', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf8')
    for (const slug of FEATURE_SLUGS) {
      expect(sitemap.split(`<loc>${SITE_ORIGIN}${featurePath(slug)}</loc>`)).toHaveLength(2)
    }
    const robots = readFileSync('public/robots.txt', 'utf8')
    expect(robots).not.toMatch(/Disallow:\s*\/(features)?\s*$/m)
  })
})

describe('analytics stays marketing-only', () => {
  const ev = (path) => ({ url: `https://www.gardnr.fit${path}` })
  it('allows the landing, sign-in and the five pages', () => {
    for (const p of ['/', '/login', ...FEATURE_SLUGS.map(featurePath)]) expect(beforeSendMarketingOnly(ev(p))).not.toBeNull()
    expect(MARKETING_PATHS.size).toBe(7)
  })
  it('refuses anything else, and fails closed', () => {
    for (const p of ['/features/nope', '/features', '/client/abc', '/log', '/profile', '/check-ins']) expect(beforeSendMarketingOnly(ev(p))).toBeNull()
    expect(beforeSendMarketingOnly({ url: 'not a url' })).toBeNull()
    expect(beforeSendMarketingOnly({})).toBeNull()
  })
})

// The built files themselves (spec AC 16-18, 24). Runs after `npm run build`;
// skipped when there is no dist/ (e.g. a fresh checkout).
const built = existsSync('dist/index.html')
describe.skipIf(!built)('built HTML (dist/)', () => {
  const read = (f) => readFileSync(f, 'utf8')
  const pick = (html, re) => html.match(re)?.[1]
  const head = (html) => ({
    title: pick(html, /<title>([^<]*)<\/title>/),
    description: pick(html, /<meta name="description" content="([^"]*)"/),
    canonical: pick(html, /<link rel="canonical" href="([^"]*)"/),
    ogTitle: pick(html, /<meta property="og:title" content="([^"]*)"/),
    ogDescription: pick(html, /<meta property="og:description" content="([^"]*)"/),
    ogUrl: pick(html, /<meta property="og:url" content="([^"]*)"/),
    twTitle: pick(html, /<meta name="twitter:title" content="([^"]*)"/),
    twDescription: pick(html, /<meta name="twitter:description" content="([^"]*)"/),
  })
  const unescape = (s) => s.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')

  it.each(FEATURE_SLUGS)('dist/features/%s.html has its own title, description, canonical and OG/Twitter tags', (slug) => {
    const html = read(`dist/features/${slug}.html`)
    const h = head(html)
    const url = `${SITE_ORIGIN}${featurePath(slug)}`
    const m = featurePages[slug].meta
    expect(unescape(h.title)).toBe(m.title)
    expect(unescape(h.description)).toBe(m.description)
    expect(h.canonical).toBe(url)
    expect(h.ogUrl).toBe(url)
    expect(unescape(h.ogTitle)).toBe(m.title)
    expect(unescape(h.ogDescription)).toBe(m.description)
    expect(unescape(h.twTitle)).toBe(m.title)
    expect(unescape(h.twDescription)).toBe(m.description)
    expect(html).not.toMatch(LEFTOVER_PLACEHOLDER)
    expect(html).not.toMatch(/priceCurrency|"Offer"|noindex/)
    // No em dash in anything a visitor or a crawler reads (index.html's own
    // developer comments and inline scripts aside).
    const visible = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script>[\s\S]*?<\/script>/g, '')
    expect(visible).not.toContain('—')
    expect(html).toMatch(/<link rel="modulepreload" crossorigin href="\/assets\/FeaturePage-[^"]+\.js">/)
    expect(inlineScripts(html)).toEqual(inlineScripts(read('dist/index.html')))
  })

  it('every page has a different title, description and canonical', () => {
    const heads = ['dist/index.html', ...FEATURE_SLUGS.map((s) => `dist/features/${s}.html`)].map((f) => head(read(f)))
    for (const k of ['title', 'description', 'canonical']) expect(new Set(heads.map((h) => h[k])).size).toBe(FEATURE_SLUGS.length + 1)
  })

  it('the landing keeps its own head and has no price', () => {
    const html = read('dist/index.html')
    const h = head(html)
    expect(h.canonical).toBe(`${SITE_ORIGIN}/`)
    expect(h.ogUrl).toBe(`${SITE_ORIGIN}/`)
    expect(unescape(h.title)).toBe(meta.title)
    expect(html).not.toMatch(LEFTOVER_PLACEHOLDER)
    expect(html).not.toMatch(/priceCurrency|"Offer"/)
    expect(html).not.toMatch(/FeaturePage-/)
  })
})
