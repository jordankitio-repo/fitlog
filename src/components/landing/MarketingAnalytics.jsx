import { Analytics } from '@vercel/analytics/react'
import { beforeSendMarketingOnly } from './marketingPaths'

// The two guards, and why they exist: marketingPaths.js.
// route/path are load-bearing, not cosmetic: see guard 1.
export default function MarketingAnalytics({ path }) {
  return <Analytics route={path} path={path} beforeSend={beforeSendMarketingOnly} />
}
