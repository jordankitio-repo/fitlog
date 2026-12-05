import { lazy, Suspense } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { LandingFooter, LandingNav } from '../components/landing/LandingChrome'
import MarketingAnalytics from '../components/landing/MarketingAnalytics'
import { isFeatureSlug } from './featureSlugs'

// The landing's chrome is handed to the page rather than imported by it.
// Measured: when the lazy FeaturePage chunk imports LandingChrome directly,
// the bundler splits react-router and @vercel/analytics out of the entry
// into shared chunks, which adds two requests and ~1.4 KB gzip to every
// landing visit (build-notes, AC 29). Passed in, they stay in the entry.
const chrome = { Nav: LandingNav, Footer: LandingFooter, Analytics: MarketingAnalytics }

// The public feature pages (job #9), one lazy chunk for all four.
const FeaturePage = lazy(() => import('./FeaturePage'))

// /features/:slug. An unknown slug goes home before any chunk is fetched
// (spec AC 2). Its own Suspense fallback is the landing's empty dark page, so
// a slow chunk shows no spinner and nothing shifts when it lands.
export default function FeatureRoute() {
  const { slug } = useParams()
  if (!isFeatureSlug(slug)) return <Navigate to="/" replace />
  return (
    <Suspense fallback={<div className="lp" />}>
      <FeaturePage slug={slug} chrome={chrome} />
    </Suspense>
  )
}
