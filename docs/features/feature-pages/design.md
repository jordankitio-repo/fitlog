# Public feature pages (design)

Rev 1 · 2026-12-04 · Architect. Job #9, branch `feat/feature-pages` (on unmerged `feat/landing-features-menu`, #8). Fits spec.md rev 1 (AC numbers below are the spec's). Skills used: `grilling` (self-run; leftovers in team-log.md "Open questions"), `seo-audit` (technical checklist: title, description, canonical, OG, sitemap, indexability).

No Supabase, no migration, no edge function, no grants, no in-app screen. Everything here is front end, build config and `vercel.json` routing.

## 0. Decisions in one screen

| Question | Decision | Why (code) |
|---|---|---|
| Route | `/features/:slug` in `AppRoutes` (`App.jsx:277-319`), rendered for signed-in and signed-out alike; unknown slug → `<Navigate to="/" replace>` before the lazy chunk is fetched | The `PUBLIC_ROUTES` tree (`App.jsx:57`, `:537-548`) is chosen once from `window.location.pathname` and has no `/` route, so a `<Link to="/">` from a page in that tree renders nothing. AppRoutes already holds Landing. |
| Served head | A post-build Vite plugin emits `dist/features/<slug>.html` from the final `dist/index.html`, one per slug, with the page's title, description, canonical, OG and Twitter tags filled | Same template, same inline scripts byte for byte (CSP hashes in `vercel.json` hold), same asset tags. |
| File name | `features/<slug>.html`, not `features/<slug>/index.html` (spec AC 16 allows an equivalent) | `vite preview` (Vite 8, `htmlFallbackMiddleware`, node_modules/vite/dist/node/chunks/node.js:25183-25221) maps `/features/x` to `features/x.html` but maps `/features/x/index.html` only for a trailing-slash URL. `.html` makes preview behave like prod, so screenshots and `curl` checks are honest. |
| Vercel | Four literal rewrites `/features/<slug>` → `/features/<slug>.html`, placed BEFORE the `/(.*)` catch-all. Redirect, CSP and headers untouched | Deterministic; does not rely on Vercel's directory-index or `cleanUrls` behaviour. |
| Service worker | Add `/^\/features\//` to `navigateFallbackDenylist` (`vite.config.js:107`) | A returning visitor with the SW would otherwise get the landing's `index.html` head for a feature URL. |
| Two devices | Extract the playback hooks from `FlowDemo.jsx` into `useFlowPlayer.js`; `FlowDemo` keeps its markup and behaviour; new `DuoFlow.jsx` (lazy chunk) uses the same hook for phone + connector + desktop | Landing flows unchanged; the motion guard tests become a shared suite run against all six flows. |
| Splitting | `FeaturePage` is `lazy()`; its copy, mocks, frames and CSS live only in that chunk. The generated HTML `modulepreload`s the chunk and links its CSS | Entry stays within +1.5 KB gzip; no loading-screen flash on a direct visit (CLS). |
| Client-side head | `usePageHead(page)` sets title/description/canonical/OG/Twitter on mount and resets to the landing's on unmount; Landing calls it too | AC 20. |
| JSON-LD price | `offers` removed from `vite.config.js:24` | PM ruling, AC 24-25. |

## 1. Files, one by one

New files are marked **new**; everything else is an edit. Nothing outside spec AC 34's list.

### Single source of truth
- **new** `src/pages/featureSlugs.js` (tiny, eager): `export const FEATURE_SLUGS = ['who-needs-you-today', 'check-ins', 'weekly-report', 'switch']`, `export const SITE_ORIGIN = 'https://www.gardnr.fit'`, `export const featurePath = (s) => '/features/' + s`. Imported by `App.jsx` (route guard), the analytics allowlist, `vite.config.js`, and tests. About 150 bytes in the entry.
- **new** `src/pages/featurePagesContent.js` (plain JS, no JSX, no CSS; imported by `vite.config.js` in Node and by `FeaturePage.jsx` in the lazy chunk; never by Landing). Per slug: `meta { title, description, ogDescription }`, hero, how-it-works steps, flow steps + result + srSummary, mock data with `// source: file:line` comments, and a verified-claims comment block in the `landingContent.js:25-60` style. Marketing owns the words (copy.md); the engineer transcribes. A test asserts its keys equal `FEATURE_SLUGS`.

### Build and serving
- `index.html`: rename the head placeholders to page-neutral names and add a URL placeholder. Head only; the two inline scripts are not touched (their hashes are pinned in `vercel.json`; `tests/cspHashes.test.js` guards it).
  - `__LANDING_TITLE__` → `__PAGE_TITLE__` (title, og:title, twitter:title)
  - `__LANDING_DESCRIPTION__` → `__PAGE_DESCRIPTION__`
  - `__LANDING_OG_DESCRIPTION__` → `__PAGE_OG_DESCRIPTION__` (og + twitter)
  - `https://www.gardnr.fit/` in `canonical` and `og:url` → `__PAGE_URL__`
- **new** `src/pages/pageHead.js` (pure, Node- and browser-safe): `fillHead(html, { title, description, ogDescription, url })` escapes and replaces the four placeholders, and `softwareApplicationJson(meta)` builds the JSON-LD (without `offers`). Unit-tested against the real `index.html`.
- `vite.config.js`:
  1. `landingMetadata()` becomes `pageMetadata()`. In `transformIndexHtml` it fills the landing values only when `ctx.server` is set (dev). In a build it leaves placeholders in, and fills them in step 2. `__SOFTWARE_APPLICATION_JSON__` is filled in both, with `offers` deleted (AC 25).
  2. A `generateBundle` hook with `enforce: 'post'` and `order: 'post'` reads the emitted `bundle['index.html'].source` (placeholders still in), rewrites it as the landing (`url: SITE_ORIGIN + '/'`) and emits `features/<slug>.html` for each slug via `this.emitFile({ type: 'asset', fileName, source })`. If `index.html` is missing from the bundle, or any `__[A-Z_]+__` survives, it calls `this.error()` so the build fails loudly.
  3. In that same hook it finds the chunk whose `facadeModuleId` ends in `src/pages/FeaturePage.jsx` and injects `<link rel="modulepreload" href="/assets/<chunk>.js">` plus `<link rel="stylesheet" href="/assets/<css>">` (from `chunk.viteMetadata.importedCss`) into each feature HTML only. The feature page's code and CSS then load in parallel with the entry, so there is no Suspense fallback to layout shift from.
  4. `workbox.navigateFallbackDenylist`: `[/^\/coach-demo\.html$/, /^\/features\//]`.
  - Expected result: `dist/index.html` is byte-identical to #8's build except that `"offers":{...}` is gone (AC 18). The engineer proves it with a `diff` of the two builds in build-notes.md.
  - Plugin order note: Vite's `vite:build-html` emits `index.html` in its own `generateBundle`. A user plugin with `enforce: 'post'` runs after it. If Vite 8/rolldown orders it otherwise, `this.error` fires (step 2) and the build tells us. The fallback is a `writeBundle` hook that reads and writes `dist/` on disk; it is not the default because the PWA plugin would then not precache the new files (harmless given the denylist, but noisier).
- `vercel.json` (routing only): four entries at the top of `rewrites`, before the catch-all.
  ```json
  { "source": "/features/who-needs-you-today", "destination": "/features/who-needs-you-today.html" },
  { "source": "/features/check-ins", "destination": "/features/check-ins.html" },
  { "source": "/features/weekly-report", "destination": "/features/weekly-report.html" },
  { "source": "/features/switch", "destination": "/features/switch.html" },
  { "source": "/(.*)", "destination": "/index.html" }
  ```
  The apex → www redirect still runs first. Headers (`/(.*)`) still apply, CSP included. Any other `/features/*` path falls to the catch-all and the SPA sends it to `/` (AC 2). A trailing-slash `/features/x/` also falls to the catch-all, where react-router still matches `/features/:slug` and `usePageHead` corrects the title after JS. The canonical (no slash) is the one we link and list. See team-log Q-A3 for the optional redirect.
  `/features/<slug>.html` is also reachable directly. It carries the same canonical, so it is not a duplicate for search. Nothing links to it.
- `public/sitemap.xml`: four `<url><loc>https://www.gardnr.fit/features/<slug></loc></url>` lines. `robots.txt` (`Allow: /`) is unchanged.

### Routing and chrome
- `src/App.jsx` (routes only, plus the two layout flags that a new public route needs):
  - `const FeaturePage = lazy(() => import('./pages/FeaturePage'))`.
  - `<Route path="/features/:slug" element={<FeatureRoute />} />` ahead of `*`. `FeatureRoute` is a 5-line wrapper: an unknown slug (not in `FEATURE_SLUGS`) returns `<Navigate to="/" replace />`, so no chunk is fetched for junk.
  - `const isFeaturePage = path.startsWith('/features/')`. Then `isLanding`-style full width for it (`mainStyle`, `App.jsx:265`), and no `NavBar` or skip link for it even with a session (`App.jsx:272-274`). A signed-in coach opening a DM link sees the marketing page with its own nav, not the app chrome around it (AC 1). The page's own "Sign in"/Start free links lead into the app as usual.
  - Known limit, accepted: a signed-in account still mid-gate (MFA, RolePicker, Onboarding, `App.jsx:550-590`) sees that gate first, as on every other route.
- **new** `src/components/landing/LandingChrome.jsx`: `LandingNav` and `LandingFooter`, moved verbatim out of `Landing.jsx` (nav `:403-425`, footer `:613-...`). Prop `onLanding`: when false, every `#anchor` href (nav links, footer, menu) is rendered as `/#anchor`. Landing renders them with `onLanding`, FeaturePage without. The code moves rather than being duplicated, and the entry stays the same size.
- `src/components/landing/FeaturesMenu.jsx`: `pick(e, item)` handles three href shapes, with navigation passed in as a prop (`navigate`) so the component stays Router-free in its tests:
  - `#x` on the landing: today's behaviour (scroll, pushState, focus heading).
  - `/#x` off the landing: `preventDefault`, `navigate('/#x')`. Landing scrolls on arrival (below).
  - `/features/<slug>`: `preventDefault`, `navigate(href)`, then scroll to the top.
  - The menu still renders real `href`s, so middle-click and copy link work.
- `src/pages/landingContent.js`: `featureMenu` items `attention`, `checkins`, `report` and `invite` get `href: '/features/<slug>'`. The other five keep their `#f-*`/`#how` anchors. Verified-claims comments for menu lines are unchanged.
- `src/pages/Landing.jsx`:
  - It uses `LandingNav`/`LandingFooter` and `<MarketingAnalytics path="/" />`.
  - It calls `usePageHead(landingHead)`.
  - On mount and on `location.key` change, if `location.hash` names an element it scrolls to it (instant under reduced motion) and focuses its heading. It reuses `focusTarget`, now exported from `FeaturesMenu.jsx`. This fixes `/#f-grading` arriving from a feature page, which today lands at the top.
- **new** `src/components/landing/MarketingAnalytics.jsx`: `MARKETING_PATHS`, `beforeSendMarketingOnly` and the long HBNR/MHMDA comment move here unchanged. The allowlist becomes `new Set(['/', '/login', ...FEATURE_SLUGS.map(featurePath)])`. The component renders `<Analytics route={path} path={path} beforeSend={beforeSendMarketingOnly} />`. Both guards stay: `route` keeps auto-tracking off, and the allowlist fails closed. @vercel/analytics 2.0.1's React component re-registers `beforeSend` and sends `pageview({route, path})` when `route`/`path` change, so SPA moves between the landing and a feature page record the right path. The script injection is idempotent. `cta_click` with `location: 'feature-<slug>'` (hero) and `'feature-<slug>-end'` (closing CTA) uses the existing event, so there are no new names (AC 22).
- **new** `src/components/landing/usePageHead.js`: on mount it sets `document.title`, `meta[name=description]`, `link[rel=canonical]`, `og:title|description|url` and `twitter:title|description`. On unmount it resets them to the landing's values, which every other route has always shown, because `index.html` is filled with them. It uses no state and no deps beyond the page object, so it costs about 0.3 KB.

### The page and its animation (lazy chunk)
- **new** `src/pages/FeaturePage.jsx`: `useParams().slug` → content → `LandingNav` (not on landing) → hero (one `<h1>`, how-line, Start free to `signupPath` from `landingContent.js:345`, "Sample data" tag) → `<DuoFlow>` → "How it works" `<ol>` of 3 → "More features" (the other three by `FEATURE_SLUGS` order, plus `/#features`) → closing Start free → `LandingFooter`, and `<MarketingAnalytics path={featurePath(slug)} />` + `usePageHead(meta)`. It wraps in `.lp` so the landing's always-dark tokens apply. The layout itself is the designer's (ux.md).
- **new** `src/components/landing/useFlowPlayer.js`: `useInView`, `usePageVisible`, the reducer wiring, the single `setTimeout` effect, `prefersReduced` (read once), and `controlProps(labels)`. That last one returns the `role="button"`, `tabIndex`, `aria-label`, `onClick` and Enter/Space handlers exactly as `FlowDemo.jsx:136-150` does today, or `{ 'aria-hidden': 'true' }` when reduced. This is a move, not a rewrite: `FlowDemo` keeps every class name and element. It lives in the entry chunk because `FlowDemo` is already there.
- `src/components/landing/FlowDemo.jsx`: it uses `useFlowPlayer`. Its markup, `FRAMES`/`RESULTS`, holds and class names are unchanged. The existing `FlowDemo.test.jsx` passes with no edits to its assertions, and that is the proof the landing did not change.
- `src/components/landing/flowEngine.js`: add holds for the four new flows (`HOLDS.attention`, `checkins`, `report`, `invite`), each loop 10-13 s (AC 6). `loopLength` already exists for the test.
- **new** `src/components/landing/DuoFlow.jsx` (lazy chunk only, ≤ 160 lines): props `{ flow, phoneFrames, deskFrames, mock, labels, holds }`. Structure:
  - step `<ol>` with `aria-current="step"` + visually hidden summary (same pattern as FlowDemo, AC 26)
  - stage: phone mock (`aria-hidden` screen), connector (`aria-hidden`, draws via `transform: scaleX/scaleY` on the step where the desktop changes), desktop mock (`aria-hidden`)
  - Both devices sit inside one control element that takes `controlProps` (a single tap target and a single name, "Pause animation"/"Play animation"). Tapping either device toggles. Designer confirms in ux.md; see team-log Q-A2.
  - ≥ 1024 px: side by side, horizontal connector. < 1024 px: stacked, vertical connector, desktop scaled, cropped and panned per ux.md §2.1 (fixed scale steps 1 / 0.88 / 0.9 / 0.86, focusX pan, mask-image fades) (fixed size from first paint, no CLS, nothing below 10 px rendered: the desktop mock is drawn at a size that stays ≥ 10 px after the scale, AC 10).
- **new** `src/components/landing/featureFrames.jsx` (lazy chunk only): the phone and desktop frames for the four flows. They reuse `flowFrames.jsx` pieces where they match (`Roster`, `SwitchResult`) and import `LpIcon`. Every string is either sample data or copied from app source with a `// source:` comment (AC 9). Status is plain coloured text.
- **new** `src/pages/featurePage.css` (imported by `FeaturePage.jsx`, so it goes in the lazy chunk's CSS, ≤ 4 KB gzip). It covers duo-stage layout, desktop mock, connector and the reduced-motion static state. It uses the landing's `--lp-*` tokens and adds no new colours. Only `opacity` and `transform` animate (AC 30).

### Code splitting, by chunk
| Chunk | Contents | Budget (spec AC 29) |
|---|---|---|
| entry (index) | + `featureSlugs.js`, `usePageHead`, `MarketingAnalytics` move, `LandingChrome` move, `useFlowPlayer` move, menu nav, Landing hash scroll | ≤ +1.5 KB gzip vs #8 |
| `FeaturePage-*.js` | FeaturePage, DuoFlow, featureFrames, featurePagesContent | ≤ 12 KB gzip |
| `FeaturePage-*.css` | featurePage.css | ≤ 4 KB gzip |

One chunk for all four pages, not one per slug: four small pages share 80% of their code, and a second request per page costs more than ~2 KB of unused frames. Revisit only if the chunk passes 12 KB. To measure, run `ANALYZE=1 npm run build` (visualizer is already wired, `vite.config.js:145`) on this branch and on #8, and paste the gzip sizes into build-notes.md.

## 2. SEO checklist (seo-audit)

Each built `dist/features/<slug>.html`, before any JS runs, has:
- a unique `<title>`, `<outcome> | Gardnr`, ≤ 60 characters, no em dash. The landing keeps its own title, em dash included, because `vite.config.js:18` splits on it. Marketing writes the outcome; a test checks length, uniqueness and characters.
- a unique `<meta name="description">`, 70-160 characters (aim 140-160), with no em dash and no banned claim words (spec AC 12).
- `<link rel="canonical" href="https://www.gardnr.fit/features/<slug>">`, with no trailing slash, on www, over https. It matches the sitemap and the rewrite source.
- `og:title`, `og:description`, `og:url` (= canonical), `twitter:title`, `twitter:description`. `og:image` stays `og.png` (spec §5).
- the site-wide `SoftwareApplication` JSON-LD without `offers` (AC 24-25). It has no FAQPage. Landing's FAQ JSON-LD is client-rendered by Landing only.
- no `__*__` placeholder left, and no `noindex`.

Indexability: the pages are in the sitemap, linked from the Features menu (crawlable `<a href>`) and from each other, and within 1 click of `/`. The body is client-rendered, like the rest of the SPA. Google renders JS; the head is what search snippets and link previews (Instagram, iMessage) read, and that head is static (spec §5). The engineer checks all of this after `npm run build`:
```sh
for s in who-needs-you-today check-ins weekly-report switch; do
  f=dist/features/$s.html
  grep -oE '<title>[^<]*</title>|<link rel="canonical"[^>]*>|<meta (name|property)="(description|og:title|og:description|og:url|twitter:title|twitter:description)"[^>]*>' $f
  grep -cE '__[A-Z_]+__|priceCurrency|"Offer"|—' $f   # expect 0
done
grep -cE 'priceCurrency|"Offer"' dist/index.html        # expect 0
```
On preview it checks `curl -s localhost:5311/features/check-ins | grep '<title>'` (the same mapping as prod) and pastes the output into build-notes.md (AC 17).

## 3. Data, privacy, compliance
- No table, column, RLS, grant, edge function or migration. Nothing to probe in prod.
- No health data is read or shown. The mocks are sample data, labelled as such.
- Analytics stays marketing-only. The allowlist grows by four exact public paths. Both guards (auto-track off, fail-closed `beforeSend`) are kept and moved, not changed, so the privacy-policy line "does not run on signed-in or health-data routes" stays true. There is no new vendor and no cookie.
- `delete-account` erasure is unaffected because no user data is created.

## 4. Risks and rollback
| Risk | Mitigation |
|---|---|
| Plugin order in Vite 8 means `index.html` is not in the bundle yet | `this.error` fails the build; fallback `writeBundle` (§1) |
| The landing's served HTML changes by accident | Build-diff of `dist/index.html` vs #8 (only `offers` gone); `pageHead.test.js` |
| CSP: feature HTML inline scripts drift from the hashes | They are copied from the built `index.html` byte for byte; a test asserts each feature HTML's inline `<script>` bodies equal index.html's |
| Returning PWA visitor gets the landing shell | SW denylist `^/features/`; `usePageHead` corrects the title client-side anyway |
| Signed-in coach sees app NavBar around a marketing page | `isFeaturePage` hides it |
| Landing flows change while extracting the hook | `FlowDemo.test.jsx` unchanged and green; landing screenshots compared with #8's |
| iOS (Capacitor) bundle picks up 4 extra small HTML files | Harmless (a few KB, never navigated to in the app) |

Rollback, cheapest first. Nothing is stateful, so each step is a revert:
1. Pages misbehave but the build is fine: remove the four `vercel.json` rewrites. The URLs then serve `index.html` and the SPA still renders them, with titles set client-side.
2. Anything worse: `git revert -m 1 <merge>` of this branch. Vercel redeploys on push. The sitemap goes back with it. The SW `cleanupOutdatedCaches` and `registerType: 'prompt'` behave as on any deploy.

## 5. Test plan

Unit (vitest, `npm test -- --run`):
- `featurePagesContent.test.js`: keys = `FEATURE_SLUGS`. Titles ≤ 60 characters and unique. Descriptions 70-160 characters and unique. No U+2014 in any string. No banned words (price, $, trial, card, free trial, live, real time, instant, push, offline, app store, graded on `switch`, "automatic" on `weekly-report`, and the competitor list marketing keeps in copy.md). Every flow has 3 steps + a result, and holds sum to 10-13 s.
- `pageHead.test.js`: on the real `index.html`, `fillHead` replaces every placeholder, escapes `&"<>`, leaves both inline `<script>` bodies byte-identical (so `cspHashes` holds), and `softwareApplicationJson` has no `offers`.
- `vercelRoutes.test.js`: each slug has a rewrite to `/features/<slug>.html` placed before `/(.*)`. The `redirects` array and the CSP value are unchanged (compared with literals).
- `sitemap.test.js`: one `<loc>` per slug. `robots.txt` has no `Disallow` covering `/features`.
- `MarketingAnalytics.test.js`: allows `/`, `/login` and the four paths. It refuses `/features/nope`, `/client/x`, `/log`, and an unparseable URL.
- `usePageHead.test.jsx`: it sets every tag on mount and restores the landing's on unmount.
- `FeaturesMenu.test.jsx` (extend): `#x` scrolls on the landing. `/#x` and `/features/x` call `navigate` with `preventDefault`. Every rendered href is either an existing landing id, `/#<id>`, or a `featurePath` of a known slug (AC 4).
- **new** `flowGuards.js` (test helper): the motion guard cases now in `FlowDemo.test.jsx:44-186` become `runFlowGuards({ mount, holds, controlSelector })`. `FlowDemo.test.jsx` calls it for `spot` and `switch`; **new** `DuoFlow.test.jsx` calls it for the four new flows. The cases covered: 35% in-view start, pause off screen, hidden tab, tap/Enter/Space toggle with name flip, visitor pause holds, step select stops autoplay, reduced motion final state with no control, one timer at a time, timers cleared on unmount.
- `FeaturePage.test.jsx` (MemoryRouter): one `<h1>`, section order per AC 3, other-three links exclude self, Start free href, `cta_click` location, and an unknown slug navigates to `/`.
- Existing `tests/cspHashes.test.js` must stay green untouched.

Build checks (engineer, pasted into build-notes.md): the grep block in §2, the `dist/index.html` diff vs #8, chunk sizes vs #8 and `main`.

Screenshots (`npm run build` + `npx vite preview --port 5311 --strictPort`, Playwright; stop preview after) into `docs/features/feature-pages/screenshots/<slug>-<state>-<width>.png`:
- each of 4 pages × widths 1512 and 390 × states `mid` (select step 2, which is deterministic because it stops autoplay), `result` (select the result step), `reduced` (`reducedMotion: 'reduce'`): 24 files. Theme: landing is always-dark, so there is one theme. Also 375 for the `scrollWidth == clientWidth` check, with the menu open and closed (AC 32).
- Landing at 1512 and 390 with both flows, compared against #8's shots, to show no regression.
- CLS over a full loop per page (`PerformanceObserver` `layout-shift`), expected 0.00 (AC 31).

## 6. Go-live steps (founder; nothing here is run by the team)
1. Merge `feat/landing-features-menu` (#8) first, or together with this branch (PM Q2).
2. Merge `feat/feature-pages` to `main`. There is no migration and no function deploy. Vercel auto-deploys on push; do not `vercel deploy` by hand.
3. On the deploy, check the served head for each slug:
   `curl -s https://www.gardnr.fit/features/check-ins | grep -E '<title>|canonical|og:url'` (repeat for the other three). Expect the page's own values, not the landing's.
4. `curl -sI https://www.gardnr.fit/features/check-ins | grep -i content-security-policy` should be present and identical to `/`.
5. `curl -s https://www.gardnr.fit/sitemap.xml` should list four `/features/` URLs. If Search Console is set up, resubmit the sitemap.
6. Open one page in a signed-in browser; it should show no app NavBar. Paste one URL into an Instagram DM preview to check the title and description.
7. Lighthouse mobile on one page vs the landing, if the sandbox could not run it (spec AC 31).
