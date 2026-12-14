import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from './Button'
import Skeleton from './Skeleton'
import Checkbox from './ui/Checkbox'
import { useShareImage } from '../hooks/useShareImage'
import { decideShare, shareErrorMessage, shortDate, stampDate } from '../utils/photoShare'

// Where "Gardnr sharing policy" lands: the photo-sharing paragraph of the
// Consumer Health Data policy (pages/ConsumerHealthData.jsx).
const SHARING_POLICY_HREF = '/health-data-privacy#photo-sharing'

// The one button's label follows the box: unticked sends a decline (the safe
// default), ticked sends an allow. Same muted look either way, so neither
// answer is the one the page pushes (founder, Coach redesign round 5-6).
function answerLabel(checked) {
  return checked ? 'Allow' : "Don't allow"
}

// A coach's request to share a before/after, in the client's Coach thread.
// It sits in the coach's column like a report (it came from them, at that
// point in the conversation), and it is the one place the client decides:
// the exact image, the two dates, what it is for, where it goes and how to
// stop (the purpose line, on the card itself: Washington's health-data law
// wants it here and not only behind a link), one unticked box and one button.
export default function PhotoShareCard({ request, coachFirstName = 'Your coach', onChange }) {
  const url = useShareImage(request)
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const removed = url === 'missing'

  async function answer() {
    // Nothing to allow once the photos are gone: the box is disabled, and the
    // answer is a decline whatever state it was left in.
    const allow = checked && !removed
    setBusy(true)
    setError('')
    try {
      // Called first, then handed on: `onChange?.(await decideShare(...))`
      // skips the whole call, the answer included, when no onChange is given.
      const next = await decideShare(request.id, allow)
      onChange?.(next)
    } catch (e) {
      console.error(e)
      setError(shareErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const outcome = {
    allowed: `You allowed this on ${stampDate(request.decided_at)}.`,
    declined: "You didn't allow this.",
    revoked: `You stopped sharing this on ${stampDate(request.revoked_at)}.`,
  }[request.status]

  const pending = request.status === 'pending'
  const allowing = checked && !removed

  return (
    <div className="ct-share">
      <span className="ct-share-kind">Photo request</span>
      <p className="ct-share-body">
        {coachFirstName} asked to share your progress photos from {shortDate(request.before_date)} and {shortDate(request.after_date)}.
      </p>
      {url === null ? (
        <Skeleton width="180px" height="240px" />
      ) : removed ? (
        <p className="ct-share-note">These photos were removed.</p>
      ) : (
        <img className="ct-share-img" src={url} alt={`Before and after, ${shortDate(request.before_date)} and ${shortDate(request.after_date)}`} />
      )}
      {pending ? (
        <>
          {!removed && (
            <p className="ct-share-note ct-share-purpose">
              {coachFirstName} wants to post this before and after to show client results, for example on Instagram or their website. You can stop sharing any time in Profile › Data › Shared photos. Copies already posted stay up until {coachFirstName} removes them.
            </p>
          )}
          <Checkbox checked={allowing} onChange={setChecked} disabled={busy || removed}>
            I hereby grant {coachFirstName} permission to use these images in accordance with the{' '}
            <Link to={SHARING_POLICY_HREF} className="ct-share-link">Gardnr sharing policy</Link>.
          </Checkbox>
          <Button
            variant="muted"
            fullWidth
            loading={busy}
            onClick={answer}
            aria-busy={busy || undefined}
            className="ct-share-answer"
            /* No 0.6 fade while busy: the spinner says it (Coach redesign B2). */
            style={{ minHeight: 44, opacity: 1 }}
          >
            {answerLabel(allowing)}
          </Button>
          {error && <p className="ct-share-note ct-share-error" role="alert">{error}</p>}
        </>
      ) : (
        <p className="ct-share-note">{outcome}</p>
      )}
    </div>
  )
}
