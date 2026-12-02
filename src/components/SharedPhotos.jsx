import { useEffect, useState } from 'react'
import Button from './Button'
import ConfirmDialog from './ConfirmDialog'
import Skeleton from './Skeleton'
import { SettingRow } from './ui'
import { useShareImage } from '../hooks/useShareImage'
import { fetchShareRequests, revokeShare, shareErrorMessage, shortDate, stampDate } from '../utils/photoShare'
import { refreshNotifications } from '../utils/notifyRefresh'

function Thumb({ request }) {
  const url = useShareImage(request)
  const box = { width: 48, height: 64, borderRadius: 'var(--radius)' }
  if (url === null) return <Skeleton width="48px" height="64px" />
  if (url === 'missing') return <span style={{ ...box, background: 'var(--color-surface-2)' }} />
  return <img src={url} alt="" style={{ ...box, objectFit: 'cover', objectPosition: 'top', display: 'block', border: '1px solid var(--color-border)' }} />
}

// Profile › Data › Shared photos: every before/after the client allowed
// their coach to save, each with Stop sharing. Renders nothing (not even its
// divider) until there is something to list, because a heading over an empty
// list is a setting the client cannot use.
export default function SharedPhotos({ userId }) {
  const [rows, setRows] = useState([])
  const [stopping, setStopping] = useState(null) // request awaiting confirm
  const [error, setError] = useState('')

  useEffect(() => {
    if (!userId) return undefined
    let live = true
    fetchShareRequests({ clientId: userId })
      .then(r => { if (live) setRows(r.filter(x => x.status === 'allowed')) })
      .catch(e => console.error(e))
    return () => { live = false }
  }, [userId])

  if (!rows.length) return null

  return (
    <>
      <SettingRow
        stacked
        label="Shared photos"
        description="Before/after images you let your coach save."
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((r, i) => (
            <div key={r.id} style={{
              display: 'grid', gridTemplateColumns: '48px minmax(0, 1fr) auto', alignItems: 'center',
              gap: 'var(--space-12)', padding: 'var(--space-12) 0',
              borderTop: i ? '1px solid var(--color-border)' : 'none',
            }}>
              <Thumb request={r} />
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }}>
                  {shortDate(r.before_date)} and {shortDate(r.after_date)}
                </p>
                <p style={{ margin: 'var(--space-2) 0 0', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                  Allowed {stampDate(r.decided_at)}
                </p>
              </div>
              <Button variant="danger" size="sm" onClick={() => { setError(''); setStopping(r) }}>Stop sharing</Button>
            </div>
          ))}
          {error && <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-error)' }}>{error}</p>}
        </div>
      </SettingRow>
      <div style={{ height: '1px', backgroundColor: 'var(--color-border)' }} />

      <ConfirmDialog
        open={Boolean(stopping)}
        title="Stop sharing this before/after?"
        message="Your coach won't be able to save it again. This can't remove a copy they already posted, so if it's up somewhere, ask them to take it down."
        confirmLabel="Stop sharing"
        danger
        onCancel={() => setStopping(null)}
        onConfirm={async () => {
          const r = stopping
          setStopping(null)
          try {
            await revokeShare(r.id)
            setRows(rs => rs.filter(x => x.id !== r.id))
            refreshNotifications()
          } catch (e) {
            console.error(e)
            setError(shareErrorMessage(e))
          }
        }}
      />
    </>
  )
}
