import { mfaBlocked, mfaRequiredResponse } from '../_shared/mfa.ts'

// Recovery codes for two-step sign-in (docs/two-factor-design.md).
//
//   create  — ten new codes, replacing any old ones. Needs a session that has
//             passed the authenticator step (aal2).
//   count   — how many unused codes are left.
//   redeem  — a lost phone. Needs a signed-in session (the password or email
//             step still has to pass), then one unused code. It REMOVES the
//             user's authenticators, since the old phone may be in someone
//             else's hands, and tells them by email.
//   clear   — after the user turned two-step sign-in off themselves.
//
// Codes are stored only as HMAC-SHA256 keyed with the service role key, so a
// copy of the table alone cannot be brute-forced. Rotating that key makes old
// codes stop working; users then make new ones from Profile > Security.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

const COUNT = 10
// No 0/o, 1/l/i: a code is read off paper and typed by hand.
const ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz'

function generateCode() {
  const out: string[] = []
  const buf = new Uint8Array(1)
  const limit = Math.floor(256 / ALPHABET.length) * ALPHABET.length
  while (out.length < 10) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) out.push(ALPHABET[buf[0] % ALPHABET.length])
  }
  return `${out.slice(0, 5).join('')}-${out.slice(5).join('')}`
}

export function normalize(code: string) {
  return String(code || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

async function hmac(key: string, value: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(value))
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Fails CLOSED, unlike the settings limiters: this one guards a way into an
// account.
async function withinRateLimit(supabaseUrl: string, serviceKey: string, userId: string) {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/check_rate_limit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_user_id: userId, p_bucket: 'mfa-recovery', p_limit: 5, p_window_seconds: 3600 }),
    })
    if (!res.ok) return false
    return (await res.json()) === true
  } catch {
    return false
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { action, code } = await req.json().catch(() => ({}))
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return jsonResponse({ error: 'Missing authorization header' }, 401)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const token = authHeader.replace('Bearer ', '')

    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
    })
    const user = await userRes.json()
    if (!user?.id) return jsonResponse({ error: 'Unauthorized' }, 401)

    const verified = (user.factors || []).filter((f: { status?: string }) => f?.status === 'verified')
    const admin = { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey, 'Content-Type': 'application/json' }
    const table = `${supabaseUrl}/rest/v1/mfa_recovery_codes`

    if (action === 'create') {
      if (!verified.length) return jsonResponse({ error: 'Turn on two-step sign-in first.' }, 400)
      if (mfaBlocked(token, user)) return mfaRequiredResponse(corsHeaders)
      const codes = Array.from({ length: COUNT }, generateCode)
      const rows = await Promise.all(codes.map(async (c) => ({ user_id: user.id, code_hash: await hmac(serviceKey, normalize(c)) })))
      const del = await fetch(`${table}?user_id=eq.${user.id}`, { method: 'DELETE', headers: admin })
      const ins = await fetch(table, { method: 'POST', headers: admin, body: JSON.stringify(rows) })
      if (!del.ok || !ins.ok) {
        console.error('recovery-codes create failed:', del.status, ins.status, await ins.text())
        return jsonResponse({ error: "Couldn't make codes. Try again." }, 500)
      }
      return jsonResponse({ codes })
    }

    if (action === 'count') {
      if (mfaBlocked(token, user)) return mfaRequiredResponse(corsHeaders)
      const res = await fetch(`${table}?user_id=eq.${user.id}&used_at=is.null&select=id`, { headers: admin })
      const rows = res.ok ? await res.json() : []
      return jsonResponse({ remaining: rows.length })
    }

    if (action === 'clear') {
      // Only once the authenticator is gone: otherwise this would let a
      // half-signed-in session wipe the codes that protect the account.
      if (verified.length) return jsonResponse({ error: 'Turn off two-step sign-in first.' }, 400)
      await fetch(`${table}?user_id=eq.${user.id}`, { method: 'DELETE', headers: admin })
      return jsonResponse({ cleared: true })
    }

    if (action === 'redeem') {
      if (!verified.length) return jsonResponse({ error: 'Two-step sign-in is not on for this account.' }, 400)
      if (!(await withinRateLimit(supabaseUrl, serviceKey, user.id))) {
        return jsonResponse({ error: 'Too many tries. Wait an hour and try again.' }, 429)
      }
      const hash = await hmac(serviceKey, normalize(code))
      const found = await fetch(
        `${table}?user_id=eq.${user.id}&code_hash=eq.${hash}&used_at=is.null&select=id`,
        { headers: admin },
      )
      const match = found.ok ? (await found.json())[0] : null
      if (!match) return jsonResponse({ error: "That code didn't work. Check it and try again." }, 400)

      // Mark it used first: if anything below fails, the code is still spent.
      await fetch(`${table}?id=eq.${match.id}&used_at=is.null`, {
        method: 'PATCH', headers: admin, body: JSON.stringify({ used_at: new Date().toISOString() }),
      })
      for (const f of verified) {
        const r = await fetch(`${supabaseUrl}/auth/v1/admin/users/${user.id}/factors/${f.id}`, { method: 'DELETE', headers: admin })
        if (!r.ok) {
          console.error('factor delete failed:', r.status, await r.text())
          return jsonResponse({ error: "Couldn't finish. Try again." }, 500)
        }
      }
      // With no authenticator the remaining codes protect nothing.
      await fetch(`${table}?user_id=eq.${user.id}`, { method: 'DELETE', headers: admin })

      await fetch(`${supabaseUrl}/rest/v1/notifications`, {
        method: 'POST', headers: admin,
        body: JSON.stringify({
          user_id: user.id, type: 'security',
          title: 'Two-step sign-in was turned off',
          body: 'A recovery code was used. Turn it on again with your new phone.',
          href: '/profile/security',
        }),
      }).catch((e) => console.error('notification insert failed:', e))

      // A security email always goes, like every account notice. Best effort:
      // the person is already in, and failing here would strand them.
      const resendKey = Deno.env.get('RESEND_API_KEY')
      if (resendKey && user.email) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
          body: JSON.stringify({
            from: 'Gardnr <noreply@gardnr.fit>',
            to: user.email,
            subject: 'Two-step sign-in was turned off',
            html: `
              <p>Someone signed in to your Gardnr account with a recovery code, so two-step sign-in was turned off.</p>
              <p>If that was you, turn it on again in Profile › Security with your new phone.</p>
              <p style="color:#666;font-size:13px;">If it wasn't you, change your password now and reply to this email.</p>
            `,
          }),
        }).catch((e) => console.error('Resend send failed:', e))
      }
      return jsonResponse({ redeemed: true })
    }

    return jsonResponse({ error: 'Unknown action' }, 400)
  } catch (error) {
    console.error('recovery-codes threw:', error)
    return jsonResponse({ error: "Couldn't do that. Try again." }, 500)
  }
})
