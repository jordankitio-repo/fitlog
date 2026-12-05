// The public feature pages (job #9, design.md §1): one list, read by the
// router, the analytics allowlist, the build (vite.config.js) and the tests.
// Kept tiny because it sits in the entry chunk.
export const FEATURE_SLUGS = ['who-needs-you-today', 'check-ins', 'weekly-report', 'switch', 'web-app']
// The four two-sided-flow pages (job #9). Each one's More list is the other
// three, unchanged by job #10 (web-app team-log Q1); the web-app page lists
// all four.
export const MORE_SLUGS = FEATURE_SLUGS.slice(0, 4)
export const SITE_ORIGIN = 'https://www.gardnr.fit'
export const featurePath = (slug) => `/features/${slug}`
export const isFeatureSlug = (slug) => FEATURE_SLUGS.includes(slug)
// Start free, the same target as the landing's CTAs.
export const SIGNUP_PATH = '/login?mode=signup&role=coach'
