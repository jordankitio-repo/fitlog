import { useState } from 'react'
import Button from './Button'
import Skeleton from './Skeleton'
import { useShareImage } from '../hooks/useShareImage'
import { decideShare, shareErrorMessage, shortDate, stampDate } from '../utils/photoShare'

// A coach's request to share a before/after, in the client's Coach thread.
// It sits in the coach's column like a report (it came from them, at that
// point in the conversation), and it is the one place the client decides:
// the exact image, the two dates, what allowing means, and two buttons.
export default function PhotoShareCard({ request, coachFirstName = 'Your coach', onChange }) {
  const url = useShareImage(request)
  const [busy, setBusy] = useState(null) // 'allow' | 'decline'
  const [error, setError] = useState('')

  async function decide(allow) {
    setBusy(allow ? 'allow' : 'decline')
    setError('')
    try {
      onChange?.(await decideShare(request.id, allow))
    } catch (e) {
      console.error(e)
      setError(shareErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  const outcome = {
    allowed: `You allowed this on ${stampDate(request.decided_at)}.`,
    declined: "You didn't allow this.",
    revoked: `You stopped sharing this on ${stampDate(request.revoked_at)}.`,
  }[request.status]

  return (
    <div className="coach-msg coach-share">
      <span className="coach-report-kind">Photo request</span>
      <p className="coach-msg-body">
        {coachFirstName} asked to share your progress photos from {shortDate(request.before_date)} and {shortDate(request.after_date)}.
      </p>
      {url === null ? (
        <Skeleton width="180px" height="240px" />
      ) : url === 'missing' ? (
        <p className="coach-share-note">These photos were removed.</p>
      ) : (
        <img className="coach-share-img" src={url} alt={`Before and after, ${shortDate(request.before_date)} and ${shortDate(request.after_date)}`} />
      )}
      {request.status === 'pending' ? (
        <>
          <p className="coach-share-note">
            {coachFirstName} can save this image and post it to show their clients&apos; results.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
            <Button variant="primary" size="sm" loading={busy === 'allow'} disabled={Boolean(busy) || url === 'missing'} onClick={() => decide(true)}>
              Allow
            </Button>
            <Button variant="muted" size="sm" loading={busy === 'decline'} disabled={Boolean(busy)} onClick={() => decide(false)}>
              Don&apos;t allow
            </Button>
          </div>
          {error && <p className="coach-share-note" style={{ color: 'var(--color-error)' }}>{error}</p>}
        </>
      ) : (
        <p className="coach-share-note">{outcome}</p>
      )}
    </div>
  )
}
