import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import { visualizer } from 'rollup-plugin-visualizer'
import { meta } from './src/pages/landingContent.js'
import { featurePages } from './src/pages/featurePagesContent.js'
import { FEATURE_SLUGS, SITE_ORIGIN, featurePath } from './src/pages/featureSlugs.js'
import { LEFTOVER_PLACEHOLDER, fillHead, injectPreloads, softwareApplicationJson } from './src/pages/pageHead.js'

// Each public page's <head> in the served HTML (job #9, design.md §1-2).
//
// index.html holds page-neutral placeholders. In dev they are filled with the
// landing's values. In a build they are left in by transformIndexHtml and
// filled in generateBundle, where the final index.html (asset tags and all)
// is written once for the landing and once per feature page, as
// dist/features/<slug>.html. Same inline scripts byte for byte, so the CSP
// hashes in vercel.json hold for every file. vercel.json rewrites
// /features/<slug> to that file. A placeholder left in any file fails the build.
const landingHead = { ...meta, url: `${SITE_ORIGIN}/` }

function pageMetadata() {
  return {
    name: 'page-metadata',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      const out = html.replace('__SOFTWARE_APPLICATION_JSON__', softwareApplicationJson(meta))
      return ctx?.server ? fillHead(out, landingHead) : out
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (!index || index.type !== 'asset') this.error('page-metadata: index.html is not in the bundle yet')
        const template = String(index.source)

        // The feature page's lazy chunk and its CSS, preloaded on the feature
        // pages only, so a direct visit renders without a Suspense fallback.
        const chunk = Object.values(bundle).find(
          (c) => c.type === 'chunk' && c.facadeModuleId?.endsWith('src/pages/FeaturePage.jsx'),
        )
        if (!chunk) this.error('page-metadata: the FeaturePage chunk is missing')
        // Anything index.html already loads is left out.
        const fresh = (f) => !template.includes(`/${f}"`)
        const preloads = {
          js: [chunk.fileName, ...chunk.imports].filter(fresh),
          css: [...(chunk.viteMetadata?.importedCss || [])].filter(fresh),
        }

        const check = (name, html) => {
          const left = html.match(LEFTOVER_PLACEHOLDER)
          if (left) this.error(`page-metadata: ${left[0]} left in ${name}`)
          return html
        }
        index.source = check('index.html', fillHead(template, landingHead))
        for (const slug of FEATURE_SLUGS) {
          const page = featurePages[slug]
          const fileName = `features/${slug}.html`
          const html = injectPreloads(fillHead(template, { ...page.meta, url: SITE_ORIGIN + featurePath(slug) }), preloads)
          this.emitFile({ type: 'asset', fileName, source: check(fileName, html) })
        }
      },
    },
  }
}

// Stamped into the bundle so the running app can show which build it is — lets
// us tell "stale PWA cache" apart from "real bug" at a glance.
const buildTime = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'

// Source maps are uploaded to Sentry only when SENTRY_AUTH_TOKEN is present
// (set in Vercel's build env). Without it — local builds, or if the secret is
// ever unset — the plugin is skipped and NO source maps are emitted, so nothing
// changes and no maps are ever served to users. The upload uses debug IDs, so
// it matches errors to source regardless of release.
const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN

export default defineConfig({
  define: { __BUILD_TIME__: JSON.stringify(buildTime) },
  // 'hidden' emits .map files but omits the //# sourceMappingURL comment, so the
  // served JS never points browsers at them; the Sentry plugin uploads then
  // deletes them (filesToDeleteAfterUpload) so they're never on the CDN.
  build: {
    sourcemap: sentryAuthToken ? 'hidden' : false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@supabase/')) return 'supabase'
          if (id.includes('/node_modules/chart.js/') || id.includes('/node_modules/react-chartjs-2/')) return 'charts'
        },
      },
    },
  },
  plugins: [
    pageMetadata(),
    react(),
    // Installable PWA: precaches the hashed app shell so the home-screen icon
    // opens straight into the (already-logged-in) app, fast and offline-tolerant.
    // autoUpdate ships new builds to installed users on their next visit.
    VitePWA({
      // 'prompt' so we can show an in-app "new version available" button
      // (PWAUpdatePrompt) instead of silently reloading mid-use. The React
      // hook (virtual:pwa-register/react) owns registration, so disable the
      // auto-injected register script to avoid double registration.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: [
        'favicon.ico', 'favicon.svg', 'favicon-32.png',
        'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
      ],
      manifest: {
        name: 'Gardnr',
        short_name: 'Gardnr',
        description: 'Nutrition coaching software that creates the conditions for growth.',
        start_url: '/',
        display: 'standalone',
        background_color: '#0a0a0a',
        theme_color: '#062120',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Never emit source maps for the generated service worker: they'd be
        // served publicly (workbox runs after the Sentry plugin, so they escape
        // its upload+delete). Sentry monitors the app, not the SW glue.
        sourcemap: false,
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        // The embedded coach demo is a real static page, not an SPA route — keep
        // the navigation fallback from serving index.html into its iframe.
        // /features/* have their own HTML (their own <head>), so a returning
        // visitor must get that file, not the landing's shell.
        navigateFallbackDenylist: [/^\/coach-demo\.html$/, /^\/features\//],
        runtimeCaching: [
          {
            // Google Fonts (Inter) — keep the app styled when offline.
            urlPattern: ({ url }) =>
              url.origin === 'https://fonts.googleapis.com' ||
              url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
    // Uploads source maps to Sentry so prod stack traces map to real source
    // (they're minified otherwise). Only active when the build-time secret is
    // set; a failed upload logs a warning but never fails the deploy.
    sentryAuthToken &&
      sentryVitePlugin({
        org: 'digigarden-llc',
        project: 'gardnr-frontend',
        authToken: sentryAuthToken,
        telemetry: false,
        sourcemaps: { filesToDeleteAfterUpload: ['./dist/**/*.map'] },
        errorHandler: (err) => {
          console.warn(
            '[sentry-vite-plugin] source-map upload failed (build continues):',
            err.message,
          )
        },
      }),
    process.env.ANALYZE &&
      visualizer({
        filename: 'dist/bundle-stats.html',
        template: 'treemap',
        gzipSize: true,
        brotliSize: true,
      }),
  ].filter(Boolean),
  server: {
    host: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // RLS integration tests run against a live local Supabase stack via their
    // own config (npm run test:rls); keep them out of the fast unit run.
    // .claude/** holds agent worktrees: full repo copies whose tests resolve
    // repo-relative paths wrongly and fail.
    exclude: ['**/node_modules/**', '**/dist/**', '**/tests/rls/**', '.claude/**'],
  },
})
