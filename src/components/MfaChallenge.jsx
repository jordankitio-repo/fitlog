import { useEffect, useRef, useState } from 'react'
import Button from './Button'
import Logo from './Logo'
import { controlStyle } from './ui'
import { verifiedFactor, verifyCode, redeemRecoveryCode } from '../utils/mfa'
import { supabase } from '../supabase'

// The second step of signing in, for someone who turned two-step sign-in on.
// App renders this in place of everything else while the session is aal1 and
// the account has an authenticator: nothing else may load first, because the
// database refuses this session until the code is in (migration
// 20261202000000). Same column and type as the sign-in page it follows.
export default function MfaChallenge({ email, onVerified, onSignOut }) {
  const [factorId, setFactorId] = useState(null)
  const [mode, setMode] = useState('code') // 'code' | 'recovery'
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    verifiedFactor().then(f => setFactorId(f?.id || null)).catch(e => { console.error(e); setError("Couldn't load your sign-in. Try again.") })
  }, [])
  useEffect(() => { inputRef.current?.focus() }, [mode])

  async function submitCode(value) {
    if (!factorId || busy) return
    setBusy(true); setError('')
    try {
      await verifyCode(factorId, value)
      onVerified?.()
    } catch (e) {
      setError(e.message); setCode('')
      setBusy(false)
    }
  }

  async function submitRecovery() {
    if (busy || !code.trim()) return
    setBusy(true); setError('')
    try {
      await redeemRecoveryCode(code)
      // The authenticator is gone now; a fresh token no longer owes the step.
      await supabase.auth.refreshSession()
      window.location.assign('/profile/security?mfa=recovered')
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  const text = { fontSize: 'var(--text-base)', color: 'var(--color-muted)', margin: 0, lineHeight: 1.6 }
  const textButton = {
    background: 'none', border: 'none', padding: 'var(--space-4)', font: 'inherit',
    fontSize: 'var(--text-base)', cursor: 'pointer', textAlign: 'center', width: '100%', color: 'var(--color-muted)',
  }

  return (
    <main>
      <div className="page-fade-in" style={{ maxWidth: '432px', margin: '80px auto', padding: '0 var(--space-16)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
        <Logo size={40} />
        <h1>{mode === 'code' ? 'Enter your code' : 'Use a recovery code'}</h1>
        {mode === 'code' ? (
          <>
            <p style={text}>Open your authenticator app and enter the 6-digit code for Gardnr{email ? ` (${email})` : ''}.</p>
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-label="Authenticator code"
              maxLength={6}
              placeholder="000000"
              value={code}
              disabled={busy}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 6)
                setCode(v)
                if (v.length === 6) submitCode(v)
              }}
              style={{ ...controlStyle, letterSpacing: '0.4em', textAlign: 'center', fontSize: 'var(--text-lg)' }}
            />
            {error && <p style={{ ...text, color: 'var(--color-error)' }}>{error}</p>}
            <Button onClick={() => submitCode(code)} variant="primary" fullWidth loading={busy} disabled={code.length !== 6}>
              Continue
            </Button>
            <button type="button" className="ds-control" style={textButton} onClick={() => { setMode('recovery'); setCode(''); setError('') }}>
              Lost your phone? Use a recovery code
            </button>
          </>
        ) : (
          <>
            <p style={text}>Enter one of the recovery codes you saved when you turned on two-step sign-in. It also turns two-step sign-in off, so you can set it up on your new phone.</p>
            <input
              ref={inputRef}
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Recovery code"
              placeholder="xxxxx-xxxxx"
              value={code}
              disabled={busy}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitRecovery() }}
              style={{ ...controlStyle, letterSpacing: '0.1em', textAlign: 'center', fontSize: 'var(--text-lg)' }}
            />
            {error && <p style={{ ...text, color: 'var(--color-error)' }}>{error}</p>}
            <Button onClick={submitRecovery} variant="primary" fullWidth loading={busy} disabled={!code.trim()}>
              Sign in
            </Button>
            <button type="button" className="ds-control" style={textButton} onClick={() => { setMode('code'); setCode(''); setError('') }}>
              Back to authenticator code
            </button>
          </>
        )}
        <button type="button" className="ds-control" style={textButton} onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </main>
  )
}
