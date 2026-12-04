import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'
import Button from './Button'
import Skeleton from './Skeleton'
import { Field, Icon, SettingRow } from './ui'
import { referralLink } from '../utils/referral'

// Profile > Refer a coach (docs/features/referral-tracking/ux.md S1).
//
// Takes nothing but `isMobile`, and reads nothing from my_referral() but the
// coach's own code. That is the AC 16 guarantee by construction: there is no
// input through which a count, a name or a date of a referred coach could
// reach this render, so it is identical with 0, 1 or many referrals.
//
// Words are copy.md's, verbatim.
const COPY = {
  rowLabel: 'Your referral link',
  description: 'When a coach signs up from this link, Gardnr records that you sent them.',
  fieldLabel: 'Your referral link',
  copy: 'Copy',
  copied: 'Copied',
  copiedSr: 'Link copied',
  copyFailed: "Couldn't copy. The link is selected, so you can copy it yourself.",
  share: 'Share',
  unavailable: "Your link didn't load.",
  retry: 'Try again',
}

const COPIED_MS = 2000

const statusStyle = {
  margin: 0,
  minHeight: 0,
  fontSize: 'var(--text-sm)',
  color: 'var(--color-text-dim)',
  lineHeight: 1.5,
}

// D2: a button beside a text field takes the field's height. Button `sm` pins
// 30px; the grid's `align-items: stretch` supplies the field's height instead.
const besideField = { height: 'auto' }

// Both labels share one grid cell, so the button is as wide as the wider of
// the two in every state and does not jump when Copy becomes Copied. The idle
// label is `visibility: hidden`, which also takes it out of the a11y tree.
function CopyLabel({ copied }) {
  const cell = { gridArea: '1 / 1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)' }
  return (
    <span style={{ display: 'inline-grid' }}>
      <span style={{ ...cell, visibility: copied ? 'hidden' : 'visible' }}>{COPY.copy}</span>
      <span style={{ ...cell, visibility: copied ? 'visible' : 'hidden' }}><Icon name="check" />{COPY.copied}</span>
    </span>
  )
}

export default function ReferralSettings({ isMobile }) {
  // 'loading' | 'ready' | 'unavailable'
  const [phase, setPhase] = useState('loading')
  const [code, setCode] = useState(null)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const fieldRef = useRef(null)
  const timerRef = useRef(null)
  const mountedRef = useRef(false)

  // Sets state only after the read returns, and not at all once unmounted.
  const fetchCode = useCallback(async () => {
    let own
    try {
      const { data, error } = await supabase.rpc('my_referral')
      own = !error && typeof data?.code === 'string' ? data.code : null
    } catch {
      own = null
    }
    if (!mountedRef.current) return
    setCode(own)
    setPhase(own ? 'ready' : 'unavailable')
  }, [])

  useEffect(() => {
    mountedRef.current = true
    fetchCode()
    return () => { mountedRef.current = false }
  }, [fetchCode])

  // Try again: the section shows Loading while the re-read runs, and the
  // status line is emptied.
  function retry() {
    setPhase('loading')
    setCopyFailed(false)
    fetchCode()
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const link = code ? referralLink(window.location.origin, code) : ''

  async function copyLink() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard')
      await navigator.clipboard.writeText(link)
      setCopyFailed(false)
      setCopied(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      clearTimeout(timerRef.current)
      setCopied(false)
      setCopyFailed(true)
      fieldRef.current?.focus()
      fieldRef.current?.select()
    }
  }

  async function shareLink() {
    try {
      // URL only: no text and no title, so the share sheet carries no words
      // copy.md has not approved.
      await navigator.share({ url: link })
    } catch (err) {
      if (err?.name !== 'AbortError') console.error('referral share:', err)
    }
  }

  // F7: rendered only where it works.
  const canShare = isMobile && typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const controlRow = {
    display: 'grid',
    gridTemplateColumns: isMobile
      ? `minmax(0, 1fr) auto${canShare ? ' auto' : ''}`
      : 'minmax(0, 480px) auto',
    gap: 'var(--space-8)',
    alignItems: 'stretch',
  }

  let status = null
  let statusVisible = false
  if (phase === 'unavailable') { status = COPY.unavailable; statusVisible = true }
  else if (copyFailed) { status = COPY.copyFailed; statusVisible = true }
  else if (copied) status = <span className="sr-only">{COPY.copiedSr}</span>

  // Spacing (ux.md S1): description to control row 12 (SettingRow's 8 plus
  // this wrapper's 4), control row to status line 8, status line to Try again
  // 8. An empty or screen-reader-only status line adds nothing, so the panel
  // moves only by the one visible line.
  return (
    <SettingRow stacked label={COPY.rowLabel} description={COPY.description}>
      <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {phase !== 'unavailable' && (
          <div style={controlRow}>
            {phase === 'loading' ? (
              // The slot is sized by an invisible copy of the real field with the
              // Skeleton laid over it, so its height is the field's at every
              // width (the input's line-height and phone font size come from
              // controlStyle and index.css, not a number here) and nothing
              // shifts when the link arrives. Hidden from the a11y tree and tab
              // order.
              <div aria-hidden="true" style={{ position: 'relative', minWidth: 0 }}>
                <Field readOnly tabIndex={-1} value="" style={{ minWidth: 0, visibility: 'hidden' }} />
                <Skeleton height="auto" style={{ position: 'absolute', inset: 0 }} />
              </div>
            ) : (
              <Field
                ref={fieldRef}
                readOnly
                value={link}
                aria-label={COPY.fieldLabel}
                onFocus={e => e.target.select()}
                onClick={e => e.target.select()}
                style={{ minWidth: 0 }}
              />
            )}
            <Button variant="muted" size="sm" style={besideField} disabled={phase !== 'ready'} onClick={copyLink}>
              <CopyLabel copied={copied} />
            </Button>
            {canShare && (
              <Button variant="muted" size="sm" style={besideField} disabled={phase !== 'ready'} onClick={shareLink}>
                {COPY.share}
              </Button>
            )}
          </div>
        )}
        <p
          role="status"
          aria-live="polite"
          style={{ ...statusStyle, marginTop: statusVisible && phase !== 'unavailable' ? 'var(--space-8)' : 0 }}
        >
          {status}
        </p>
        {phase === 'unavailable' && (
          <div style={{ marginTop: 'var(--space-8)' }}>
            <Button variant="muted" size="sm" onClick={retry}>{COPY.retry}</Button>
          </div>
        )}
      </div>
    </SettingRow>
  )
}
