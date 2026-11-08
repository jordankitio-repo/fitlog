import { useRef, useState } from 'react'
import { supabase } from '../supabase'
import Modal from './Modal'
import Button from './Button'
import { Textarea } from './ui'
import { parseInviteList, planSummary, INVITE_TEMPLATE, MAX_INVITES } from '../utils/inviteList'
import { getInviteBlockReason } from '../utils/inviteValidation'

// Invite a list of clients at once, each optionally with starting targets
// (invitations.plan, applied when they accept). Paste from a spreadsheet or
// pick a CSV; every row is checked the way a single invite is, shown for
// review, and only the rows that can go are sent. Design:
// docs/client-migration-design.md.
//
// Three steps in one sheet: the list, the review, the result. Emails go one at
// a time: Resend throttles parallel sends, and a failed email still leaves the
// invite (and its link) in "Not joined yet".

const BLOCKED = {
  coach: 'Coach account, can’t be a client',
  'already-your-client': 'Already your client',
  'client-of-another': 'With another coach',
  'duplicate-pending': 'Already invited',
}

const muted = { margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }

export default function InviteListSheet({ open, onClose, coachId, onSent }) {
  const [step, setStep] = useState('list')
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [checked, setChecked] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState([])
  const [sentCount, setSentCount] = useState(0)
  const [withPlan, setWithPlan] = useState(0)
  const fileRef = useRef(null)

  function reset() {
    setStep('list'); setText(''); setParsed(null); setChecked([]); setError(''); setProgress(0); setFailed([]); setSentCount(0); setWithPlan(0)
  }
  function close() {
    if (busy) return
    onClose()
    reset()
  }

  async function readFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 1024 * 1024) { setError('That file is over 1 MB. Is it the right one?'); return }
    setText(await file.text())
    setError('')
  }

  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([INVITE_TEMPLATE], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'gardnr-clients.csv'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // The account checks single invites make, for every row at once.
  async function check() {
    const result = parseInviteList(text)
    if (!result.rows.length) { setError('Nothing to invite yet. Add one client per line.'); return }
    setBusy(true); setError('')
    try {
      const emails = [...new Set(result.rows.filter(r => !r.problem).map(r => r.email))]
      const [lookups, pending] = await Promise.all([
        Promise.all(emails.map(e => supabase.rpc('invite_email_status', { p_email: e }))),
        emails.length
          ? supabase.from('invitations').select('client_email').eq('coach_id', coachId).eq('status', 'pending').in('client_email', emails)
          : { data: [] },
      ])
      if (lookups.some(l => l.error) || pending.error) throw lookups.find(l => l.error)?.error || pending.error
      const account = Object.fromEntries(emails.map((e, i) => [e, (Array.isArray(lookups[i].data) ? lookups[i].data[0] : null) || null]))
      const clientIds = Object.values(account).filter(a => a?.role === 'client').map(a => a.id)
      const mine = clientIds.length
        ? await supabase.from('coach_clients').select('client_id').eq('coach_id', coachId).eq('status', 'active').in('client_id', clientIds)
        : { data: [] }
      if (mine.error) throw mine.error
      const mineSet = new Set((mine.data || []).map(r => r.client_id))
      const pendingSet = new Set((pending.data || []).map(r => r.client_email))

      setChecked(result.rows.map(r => {
        if (r.problem) return { ...r, sendable: false, status: r.problem, tone: 'error' }
        const a = account[r.email]
        const reason = getInviteBlockReason(a, a && mineSet.has(a.id) ? { id: a.id } : null, pendingSet.has(r.email) ? { id: r.email } : null)
        if (reason === 'existing-solo') return { ...r, sendable: true, accountExists: true, status: 'Has a Gardnr account: they’ll confirm with a code' }
        if (reason) return { ...r, sendable: false, status: BLOCKED[reason] }
        return { ...r, sendable: true, status: 'Ready' }
      }))
      setParsed(result)
      setStep('review')
    } catch (err) {
      console.error('invite list check:', err)
      setError('Couldn’t check the list. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function send() {
    const rows = checked.filter(r => r.sendable)
    if (!rows.length) return
    setBusy(true); setError('')
    const { data, error: insertError } = await supabase.from('invitations').insert(rows.map(r => ({
      coach_id: coachId,
      client_email: r.email,
      account_exists: Boolean(r.accountExists),
      client_name: r.name || null,
      plan: r.plan,
    }))).select('id, client_email')
    if (insertError) {
      console.error('invite list insert:', insertError)
      setError('Nothing was sent. Try again.')
      setBusy(false)
      return
    }
    setStep('sending')
    onSent?.()
    const misses = []
    for (const [i, inv] of (data || []).entries()) {
      setProgress(i + 1)
      try {
        const { data: res, error: fnError } = await supabase.functions.invoke('notify-invite', { body: { invitationId: inv.id } })
        if (fnError || !res?.success) throw fnError || new Error('send failed')
      } catch (err) {
        console.error('notify-invite failed:', err)
        misses.push(inv.client_email)
      }
    }
    setFailed(misses)
    setSentCount((data || []).length)
    setWithPlan(rows.filter(r => r.plan).length)
    setStep('done')
    setBusy(false)
  }

  const ready = checked.filter(r => r.sendable)
  const skipped = checked.length - ready.length
  const emailed = sentCount - failed.length
  // When no email went out the invites still exist, with links to share, so
  // the result says what happened rather than "Invites sent · 0 emailed".
  const title = step === 'list' ? 'Invite a list' : step === 'review' ? 'Check the list' : step === 'sending' ? 'Sending invites'
    : emailed ? 'Invites sent' : 'Invites created'

  return (
    <Modal open={open} title={title} onClose={close} maxWidth={560} sheet tall={step === 'review'}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
        {step === 'list' && (
          <>
            <p style={muted}>
              One client per line: a name and an email. Columns copied from a spreadsheet work too, and can add their
              starting targets (calories, protein, carbs, fat, steps, cardio). Up to {MAX_INVITES} at a time.
            </p>
            <Textarea
              rows={8}
              value={text}
              onChange={(e) => { setText(e.target.value); setError('') }}
              placeholder={'Sam Lee, sam@example.com\nava@example.com'}
              aria-label="Clients to invite"
            />
            <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap', alignItems: 'center' }}>
              <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={readFile} hidden />
              <Button variant="muted" size="sm" onClick={() => fileRef.current?.click()}>Choose a CSV file</Button>
              <button type="button" className="ds-control ds-fixbtn" onClick={downloadTemplate} style={{ fontSize: 'var(--text-sm)', padding: 0 }}>
                Download a template
              </button>
            </div>
            {error && <p style={{ ...muted, color: 'var(--color-error)' }}>{error}</p>}
            <div>
              <Button variant="primary" size="md" onClick={check} loading={busy} disabled={!text.trim() || busy}>Check list</Button>
            </div>
          </>
        )}

        {step === 'review' && (
          <>
            <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-text)' }}>
              {ready.length} ready{skipped ? <span style={{ color: 'var(--color-muted)' }}> · {skipped} won’t be sent</span> : null}
            </p>
            {parsed?.ignored.length > 0 && <p style={muted}>Not used: {parsed.ignored.join(', ')}.</p>}
            {parsed?.overflow > 0 && <p style={muted}>Only the first {MAX_INVITES} are here. Send these, then the other {parsed.overflow}.</p>}
            <div role="list" aria-label="Clients to invite">
              {checked.map((r, i) => (
                <div key={r.line} role="listitem" style={{ padding: 'var(--space-10) 0', borderTop: i ? '1px solid var(--color-border)' : 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.name || r.email || `Line ${r.line}`}
                  </p>
                  {r.name && r.email && <p style={{ ...muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.email}</p>}
                  {r.plan && <p className="tnum" style={muted}>{planSummary(r.plan)}</p>}
                  <p style={{
                    margin: 0,
                    fontSize: 'var(--text-sm)',
                    color: r.tone === 'error' ? 'var(--color-error)' : r.sendable ? 'var(--color-muted)' : 'var(--color-text-dim)',
                    fontWeight: r.tone === 'error' ? 'var(--weight-semibold)' : 'var(--weight-normal)',
                  }}>
                    {r.sendable ? r.status : `Won’t be sent: ${r.status.charAt(0).toLowerCase()}${r.status.slice(1)}`}
                  </p>
                </div>
              ))}
            </div>
            {error && <p style={{ ...muted, color: 'var(--color-error)' }}>{error}</p>}
            <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
              <Button variant="primary" size="md" onClick={send} loading={busy} disabled={!ready.length || busy}>
                {ready.length === 1 ? 'Send 1 invite' : `Send ${ready.length} invites`}
              </Button>
              <Button variant="ghost" size="md" onClick={() => { setStep('list'); setError('') }} disabled={busy}>Back</Button>
            </div>
          </>
        )}

        {step === 'sending' && (
          <p className="tnum" style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-text)' }} aria-live="polite">
            Sending {progress} of {ready.length}…
          </p>
        )}

        {step === 'done' && (
          <>
            <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-text)' }} aria-live="polite">
              {emailed
                ? `${emailed === 1 ? '1 invite' : `${emailed} invites`} emailed.`
                : `${sentCount === 1 ? '1 invite' : `${sentCount} invites`} created. The ${sentCount === 1 ? 'email' : 'emails'} didn’t go out.`}
            </p>
            {failed.length > 0 && (
              <p style={{ ...muted, color: 'var(--color-warning)' }}>
                {emailed ? `Couldn’t email ${failed.join(', ')}. ` : ''}
                {failed.length === 1 ? 'The link is' : 'The links are'} in Not joined yet, where you can resend or copy {failed.length === 1 ? 'it' : 'them'}.
              </p>
            )}
            {withPlan > 0 && <p style={muted}>The targets you gave are set the moment each client accepts.</p>}
            <div>
              <Button variant="primary" size="md" onClick={close}>Done</Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
