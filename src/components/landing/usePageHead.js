import { useEffect } from 'react'
import { meta } from '../../pages/landingContent'
import { SITE_ORIGIN } from '../../pages/featureSlugs'

// Keeps the document head right during client-side navigation between the
// landing and the feature pages (spec AC 20). The served HTML already carries
// each page's head (vite.config.js pageMetadata); this covers an SPA move, a
// returning visitor whose service worker served the shell, and a trailing-slash
// URL. On unmount it puts back the landing's values, which every other route
// has always shown.

export const LANDING_HEAD = { ...meta, url: `${SITE_ORIGIN}/` }

const SLOTS = [
  ['title', null],
  ['description', 'meta[name="description"]', 'content'],
  ['ogDescription', 'meta[property="og:description"]', 'content'],
  ['ogDescription', 'meta[name="twitter:description"]', 'content'],
  ['title', 'meta[property="og:title"]', 'content'],
  ['title', 'meta[name="twitter:title"]', 'content'],
  ['url', 'meta[property="og:url"]', 'content'],
  ['url', 'link[rel="canonical"]', 'href'],
]

export function applyHead(head) {
  if (typeof document === 'undefined') return
  const h = { ...head, ogDescription: head.ogDescription ?? head.description }
  for (const [key, sel, attr] of SLOTS) {
    if (!sel) { document.title = h[key]; continue }
    document.head.querySelector(sel)?.setAttribute(attr, h[key])
  }
}

export default function usePageHead(head) {
  useEffect(() => {
    applyHead(head)
    return () => applyHead(LANDING_HEAD)
  }, [head])
}
