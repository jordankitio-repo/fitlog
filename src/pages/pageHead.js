// Per-page <head> values in the served HTML (job #9, design.md §1-2).
//
// index.html carries page-neutral placeholders (__PAGE_TITLE__,
// __PAGE_DESCRIPTION__, __PAGE_OG_DESCRIPTION__, __PAGE_URL__). The build fills
// them once for the landing (dist/index.html) and once per feature page
// (dist/features/<slug>.html). Pure string work, safe in Node (vite.config.js)
// and in tests. The two inline <script>s are never touched, so their CSP
// hashes in vercel.json keep matching every file.

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export const HEAD_PLACEHOLDERS = ['__PAGE_TITLE__', '__PAGE_DESCRIPTION__', '__PAGE_OG_DESCRIPTION__', '__PAGE_URL__']

// Any __UPPER_CASE__ token left behind means a page shipped with a hole in
// its head. The build fails on it.
export const LEFTOVER_PLACEHOLDER = /__[A-Z][A-Z_]*[A-Z]__/

export function fillHead(html, { title, description, ogDescription, url }) {
  return html
    .replaceAll('__PAGE_TITLE__', escapeHtml(title))
    .replaceAll('__PAGE_OG_DESCRIPTION__', escapeHtml(ogDescription ?? description))
    .replaceAll('__PAGE_DESCRIPTION__', escapeHtml(description))
    .replaceAll('__PAGE_URL__', escapeHtml(url))
}

// The site-wide SoftwareApplication JSON-LD. No `offers`: billing is off, so
// a price in structured data would be a claim the product does not make
// (spec AC 24-25; it used to say $19).
export function softwareApplicationJson(meta) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: meta.title.split(' — ')[0],
    description: meta.description,
    applicationCategory: 'HealthApplication',
  })
}

// A <link> tag set for the feature page's lazy chunk, so a direct visit loads
// the page code and its CSS alongside the entry instead of after it (no
// Suspense fallback, no layout shift). Inserted before </head>.
export function injectPreloads(html, { js = [], css = [] }) {
  const tags = [
    ...js.map((f) => `    <link rel="modulepreload" crossorigin href="/${f}">`),
    ...css.map((f) => `    <link rel="stylesheet" crossorigin href="/${f}">`),
  ]
  if (!tags.length) return html
  return html.replace('</head>', `${tags.join('\n')}\n  </head>`)
}
