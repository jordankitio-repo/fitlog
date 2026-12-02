import { useEffect, useState } from 'react'
import Button from './Button'
import Modal from './Modal'
import ConfirmDialog from './ConfirmDialog'
import { Checkbox, Notice, SettingRow, controlStyle } from './ui'
import { isNativeApp } from '../utils/platform'
import { saveBlob } from '../utils/beforeAfterImage'
import {
  verifiedFactor, startEnroll, cancelEnroll, verifyCode, createRecoveryCodes,
  recoveryCodesLeft, turnOff, redeemRecoveryCode, groupSecret, recoveryCodesText,
} from '../utils/mfa'

const stamp = (ts) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const muted = { fontSize: 'var(--text-sm)', color: 'var(--color-muted)', margin: 0, lineHeight: 1.55 }
const errorText = { ...muted, color: 'var(--color-error)' }
// eslint-disable-next-line no-restricted-syntax -- a QR code needs a white quiet zone to scan, in either theme
const qrStyle = { alignSelf: 'center', background: '#fff', padding: 'var(--space-8)', borderRadius: 'var(--radius)' }
const codeInput = { ...controlStyle, letterSpacing: '0.4em', textAlign: 'center', fontSize: 'var(--text-lg)' }

// A 6-digit field that submits itself on the sixth digit.
function SixDigits({ value, onChange, onComplete, disabled, label }) {
  return (
    <input
      type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
      aria-label={label} placeholder="000000" value={value} disabled={disabled}
      onChange={(e) => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 6)
        onChange(v)
        if (v.length === 6) onComplete?.(v)
      }}
      style={codeInput}
    />
  )
}

// The ten codes, shown once, with the ways to keep them.
function CodesView({ codes, email, onDone }) {
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const text = recoveryCodesText(codes, email)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
      <p style={muted}>If you lose your phone, each code gets you in once. Keep them somewhere other than your phone, like a password manager. This is the only time they're shown.</p>
      <div className="tnum" style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-8) var(--space-16)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 'var(--text-md)',
        padding: 'var(--space-16)', borderRadius: 'var(--radius)', background: 'var(--color-surface-2)',
      }}>
        {codes.map(c => <span key={c}>{c}</span>)}
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
        <Button variant="muted" size="sm" onClick={async () => {
          try { await navigator.clipboard.writeText(text); setCopied(true) } catch { /* clipboard blocked */ }
        }}>{copied ? 'Copied' : 'Copy'}</Button>
        <Button variant="muted" size="sm" onClick={() => saveBlob(new Blob([text], { type: 'text/plain' }), 'gardnr-recovery-codes.txt')}>
          Download
        </Button>
      </div>
      <Checkbox checked={saved} onChange={() => setSaved(v => !v)}>I&apos;ve saved these codes</Checkbox>
      <Button variant="primary" onClick={onDone} disabled={!saved}>Done</Button>
    </div>
  )
}

// Profile › Security › Two-step sign-in (docs/two-factor-design.md).
export default function TwoFactorSettings({ email }) {
  const [factor, setFactor] = useState(undefined) // undefined = loading, null = off
  const [left, setLeft] = useState(null)
  const [recovered, setRecovered] = useState(() => new URLSearchParams(window.location.search).get('mfa') === 'recovered')
  // The setup sheet: { step: 'scan' | 'codes', factorId, qr, secret, uri, codes }
  const [setup, setSetup] = useState(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copiedKey, setCopiedKey] = useState(false)
  // Turning off: { useRecovery }
  const [off, setOff] = useState(null)
  const [confirmNew, setConfirmNew] = useState(false)
  const [newCodes, setNewCodes] = useState(null)

  // The factor and the codes left. Resolves; the caller sets state.
  async function read() {
    try {
      const f = await verifiedFactor()
      return { f, n: f ? await recoveryCodesLeft().catch(() => null) : null }
    } catch (e) {
      console.error(e)
      return { f: null, n: null }
    }
  }
  function load() { read().then(({ f, n }) => { setFactor(f); setLeft(n) }) }
  useEffect(() => {
    let live = true
    read().then(({ f, n }) => { if (live) { setFactor(f); setLeft(n) } })
    return () => { live = false }
  }, [])

  async function begin() {
    setError(''); setCode(''); setBusy(true)
    try {
      setSetup({ step: 'scan', ...(await startEnroll()) })
      setRecovered(false)
    } catch (e) {
      console.error(e)
      setError("Couldn't start setup. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function confirmSetup(value) {
    if (busy) return
    setBusy(true); setError('')
    try {
      await verifyCode(setup.factorId, value)
      const codes = await createRecoveryCodes()
      setSetup(s => ({ ...s, step: 'codes', codes }))
    } catch (e) {
      setError(e.message); setCode('')
    } finally {
      setBusy(false)
    }
  }

  async function closeSetup() {
    // Abandoned before the code: remove the half-made authenticator.
    if (setup?.step === 'scan') await cancelEnroll(setup.factorId).catch(() => {})
    setSetup(null); setCode(''); setError('')
    load()
  }

  async function submitOff(value) {
    if (busy) return
    setBusy(true); setError('')
    try {
      if (off.useRecovery) await redeemRecoveryCode(value)
      else await turnOff(factor.id, value)
      setOff(null); setCode('')
      load()
    } catch (e) {
      setError(e.message); setCode('')
    } finally {
      setBusy(false)
    }
  }

  async function makeNewCodes() {
    setConfirmNew(false); setError('')
    try {
      setNewCodes(await createRecoveryCodes())
    } catch (e) {
      setError(e.message)
    }
  }

  // A phone can't scan its own screen, in the app OR in Safari: lead with the
  // link that opens the authenticator app, and keep the key as the fallback.
  const native = isNativeApp() || window.matchMedia?.('(pointer: coarse)').matches

  return (
    <>
      {/* Only while it is still off: once it is back on, the notice is history. */}
      {recovered && factor === null && (
        <Notice tone="warning" icon={<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.5-2" /></>} onDismiss={() => setRecovered(false)}>
          Two-step sign-in was turned off because you used a recovery code. Turn it on again with your new phone.
        </Notice>
      )}
      <SettingRow
        keepInline
        label="Two-step sign-in"
        description={factor === undefined ? ' '
          : factor
            ? `On since ${stamp(factor.created_at)}${left != null ? ` · ${left} recovery code${left === 1 ? '' : 's'} left` : ''}`
            : 'Ask for a code from an authenticator app when you sign in.'}
      >
        {factor === null && (
          <Button variant="muted" size="sm" loading={busy && !setup} onClick={begin}>Turn on</Button>
        )}
        {factor && (
          <Button variant="danger" size="sm" onClick={() => { setOff({ useRecovery: false }); setCode(''); setError('') }}>Turn off</Button>
        )}
      </SettingRow>
      {factor && (
        <div>
          <button type="button" className="ds-control ds-fixbtn" onClick={() => setConfirmNew(true)}
            style={{ fontSize: 'var(--text-sm)', padding: 0 }}>
            Make new recovery codes
          </button>
        </div>
      )}
      {error && !setup && !off && <p style={errorText}>{error}</p>}

      <Modal open={Boolean(setup)} title={setup?.step === 'codes' ? 'Save your recovery codes' : 'Turn on two-step sign-in'} onClose={closeSetup} maxWidth={440} sheet>
        {setup?.step === 'scan' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
            <p style={muted}>
              {native
                ? 'Add Gardnr to an authenticator app such as 1Password, Google Authenticator or Authy.'
                : 'Scan this with an authenticator app such as 1Password, Google Authenticator or Authy.'}
            </p>
            {native ? (
              <Button variant="muted" onClick={() => { window.location.href = setup.uri }}>Open in authenticator app</Button>
            ) : (
              <img src={setup.qr} alt="QR code for your authenticator app" width={180} height={180} style={qrStyle} />
            )}
            <div>
              <p style={muted}>{native ? 'Or enter this key in the app:' : "Can't scan? Enter this key instead:"}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)', marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
                <code className="tnum" style={{ fontSize: 'var(--text-sm)', wordBreak: 'break-all' }}>{groupSecret(setup.secret)}</code>
                <Button variant="muted" size="sm" onClick={async () => {
                  try { await navigator.clipboard.writeText(setup.secret); setCopiedKey(true) } catch { /* blocked */ }
                }}>{copiedKey ? 'Copied' : 'Copy'}</Button>
              </div>
            </div>
            <p style={{ ...muted, color: 'var(--color-text)' }}>Then enter the 6-digit code it shows.</p>
            <SixDigits label="Code from your authenticator app" value={code} onChange={setCode} onComplete={confirmSetup} disabled={busy} />
            {error && <p style={errorText}>{error}</p>}
            <Button variant="primary" loading={busy} disabled={code.length !== 6} onClick={() => confirmSetup(code)}>Continue</Button>
          </div>
        )}
        {setup?.step === 'codes' && (
          <CodesView codes={setup.codes} email={email} onDone={() => { setSetup(null); load() }} />
        )}
      </Modal>

      <Modal open={Boolean(newCodes)} title="Your new recovery codes" onClose={() => { setNewCodes(null); load() }} maxWidth={440} sheet>
        {newCodes && <CodesView codes={newCodes} email={email} onDone={() => { setNewCodes(null); load() }} />}
      </Modal>

      <Modal open={Boolean(off)} title="Turn off two-step sign-in" onClose={() => { setOff(null); setError('') }} maxWidth={420} sheet>
        {off && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
            <p style={muted}>
              {off.useRecovery
                ? 'Enter one of your recovery codes.'
                : 'Enter the code from your authenticator app. Your account will then need only your password or an emailed code.'}
            </p>
            {off.useRecovery ? (
              <input type="text" aria-label="Recovery code" placeholder="xxxxx-xxxxx" autoCapitalize="none" spellCheck={false}
                value={code} onChange={(e) => setCode(e.target.value)} disabled={busy}
                style={{ ...codeInput, letterSpacing: '0.1em' }} />
            ) : (
              <SixDigits label="Code from your authenticator app" value={code} onChange={setCode} onComplete={submitOff} disabled={busy} />
            )}
            {error && <p style={errorText}>{error}</p>}
            <Button variant="danger-solid" loading={busy} disabled={off.useRecovery ? !code.trim() : code.length !== 6} onClick={() => submitOff(code)}>
              Turn off
            </Button>
            <button type="button" className="ds-control ds-fixbtn" style={{ fontSize: 'var(--text-sm)', padding: 0, alignSelf: 'center' }}
              onClick={() => { setOff({ useRecovery: !off.useRecovery }); setCode(''); setError('') }}>
              {off.useRecovery ? 'Use the authenticator code instead' : "Don't have your phone? Use a recovery code"}
            </button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmNew}
        title="Make new recovery codes?"
        message="Your old codes stop working as soon as the new ones are made."
        confirmLabel="Make new codes"
        onCancel={() => setConfirmNew(false)}
        onConfirm={makeNewCodes}
      />
    </>
  )
}
