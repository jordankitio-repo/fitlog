// Two-step sign-in (docs/two-factor-design.md). Supabase Auth does the
// authenticator part; recovery codes go through the `recovery-codes` edge
// function. The database refuses a half-signed-in session on its own
// (migration 20261202000000), so these helpers are the app's half only.

import { supabase } from '../supabase'

// Whether this session still owes the authenticator step. Read from the
// session the client already holds: no network.
export async function mfaPending() {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (error) return false
  return data.nextLevel === 'aal2' && data.currentLevel !== 'aal2'
}

// The verified authenticator, or null. Two-step sign-in is "on" when there is one.
export async function verifiedFactor() {
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error) throw error
  return (data?.totp || []).find(f => f.status === 'verified') || null
}

// One challenge + verify. Throws a readable error on a wrong code.
export async function verifyCode(factorId, code) {
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: String(code).trim() })
  if (error) throw new Error(/invalid|expired/i.test(error.message || '') ? "That code didn't work. Codes change every 30 seconds, so try the current one." : "Couldn't check the code. Try again.")
}

// Start setup. Any half-finished (unverified) factor from an abandoned
// attempt is removed first, or Supabase refuses a second with the same name.
export async function startEnroll() {
  const { data: list } = await supabase.auth.mfa.listFactors()
  for (const f of (list?.all || []).filter(x => x.status !== 'verified')) {
    await supabase.auth.mfa.unenroll({ factorId: f.id })
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator app', issuer: 'Gardnr' })
  if (error) throw error
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret, uri: data.totp.uri }
}

export async function cancelEnroll(factorId) {
  if (factorId) await supabase.auth.mfa.unenroll({ factorId })
}

async function recovery(action, extra = {}) {
  const { data, error } = await supabase.functions.invoke('recovery-codes', { body: { action, ...extra } })
  if (error) {
    // The function's own message, when it sent one.
    let msg = null
    try { msg = (await error.context?.json?.())?.error } catch { /* not JSON */ }
    throw new Error(msg || "Couldn't do that. Try again.")
  }
  return data
}
export const createRecoveryCodes = () => recovery('create').then(d => d.codes)
export const recoveryCodesLeft = () => recovery('count').then(d => d.remaining)
export const clearRecoveryCodes = () => recovery('clear')
export const redeemRecoveryCode = (code) => recovery('redeem', { code })

// Turn it off: the current code first (a live session alone is not enough),
// then the authenticator, then the codes it made.
export async function turnOff(factorId, code) {
  await verifyCode(factorId, code)
  const { error } = await supabase.auth.mfa.unenroll({ factorId })
  if (error) throw new Error("Couldn't turn it off. Try again.")
  await clearRecoveryCodes().catch(() => {})
}

// The setup key in groups of four, for reading off a screen.
export function groupSecret(secret) {
  return String(secret || '').replace(/(.{4})/g, '$1 ').trim()
}

// The ten codes as a text file.
export function recoveryCodesText(codes, email) {
  return [
    'Gardnr recovery codes',
    email ? `Account: ${email}` : null,
    `Made: ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
    '',
    'Each code signs you in once if you lose your authenticator app.',
    '',
    ...codes,
    '',
  ].filter(l => l !== null).join('\n')
}
