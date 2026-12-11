import { mfaBlocked, mfaRequiredResponse } from '../_shared/mfa.ts'
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ---- Copied verbatim from offboard-self (deferred: extract to _shared/) ----

function stripeHeaders(stripeSecretKey: string) {
  return {
    'Authorization': `Basic ${btoa(stripeSecretKey + ':')}`,
    'Content-Type': 'application/x-www-form-urlencoded',
  }
}

function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Sends via Resend and surfaces API errors. The previous fire-and-forget
// `.catch()` only caught network failures — a Resend 4xx (e.g. unverified
// recipient) was silently swallowed, so a "sent" email could never arrive.
async function sendEmail(
  resendKey: string,
  to: string,
  subject: string,
  html: string,
) {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
      body: JSON.stringify({ from: 'Gardnr <noreply@gardnr.fit>', to, subject, html }),
    })
    if (!res.ok) {
      console.error(`Resend send to ${to} failed (${res.status}):`, await res.text())
    }
  } catch (e) {
    console.error(`Resend send to ${to} threw:`, e)
  }
}

async function resumeSoloSubscription(
  supabaseUrl: string,
  serviceKey: string,
  userId: string,
) {
  const headers = {
    'Authorization': `Bearer ${serviceKey}`,
    'apikey': serviceKey,
    'Content-Type': 'application/json',
  }

  const subRes = await fetch(
    `${supabaseUrl}/rest/v1/subscriptions?solo_id=eq.${userId}&paused_for_coaching=eq.true&select=id,status,stripe_subscription_id,paused_trial_days_remaining,stripe_customer_id,stripe_price_id&limit=1`,
    { headers },
  )
  const subText = await subRes.text()

  if (!subRes.ok) {
    console.error('Failed to fetch paused solo subscription:', subText)
    return
  }

  const sub = JSON.parse(subText || '[]')?.[0]
  if (!sub) return

  let canClearLocalPause = true
  let newStripeSubId: string | null = null

  if (sub.paused_trial_days_remaining != null) {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY is not configured')
      canClearLocalPause = false
    } else {
      let defaultPm: string | null = null
      if (sub.stripe_customer_id) {
        const customerRes = await fetch(
          `https://api.stripe.com/v1/customers/${sub.stripe_customer_id}`,
          { headers: { Authorization: `Basic ${btoa(stripeSecretKey + ':')}` } },
        )
        if (customerRes.ok) {
          const customer = await customerRes.json()
          defaultPm = customer?.invoice_settings?.default_payment_method ?? null
        }
      }

      const subParams = new URLSearchParams({
        customer: sub.stripe_customer_id,
        'items[0][price]': sub.stripe_price_id,
        trial_period_days: String(sub.paused_trial_days_remaining),
        'metadata[solo_id]': userId,
        'metadata[plan_type]': 'solo',
      })
      if (defaultPm) subParams.set('default_payment_method', defaultPm)

      const newSubRes = await fetch('https://api.stripe.com/v1/subscriptions', {
        method: 'POST',
        headers: stripeHeaders(stripeSecretKey),
        body: subParams.toString(),
      })

      if (!newSubRes.ok) {
        console.error('Failed to recreate Stripe subscription:', await newSubRes.text())
        canClearLocalPause = false
      } else {
        const newSub = await newSubRes.json()
        newStripeSubId = newSub.id
      }
    }
  } else if (sub.status === 'active' && sub.stripe_subscription_id) {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY is not configured')
      canClearLocalPause = false
    } else {
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/subscriptions/${sub.stripe_subscription_id}`,
        {
          method: 'POST',
          headers: stripeHeaders(stripeSecretKey),
          body: new URLSearchParams({ pause_collection: '' }).toString(),
        },
      )

      if (!stripeRes.ok) {
        const err = await stripeRes.text()
        console.error('Stripe resume failed:', err)
        canClearLocalPause = false
      }
    }
  }

  if (!canClearLocalPause) return

  const patchPayload: Record<string, unknown> = { paused_for_coaching: false }
  if (newStripeSubId) {
    patchPayload.paused_trial_days_remaining = null
    patchPayload.stripe_subscription_id = newStripeSubId
    patchPayload.status = 'trialing'
  }

  const patchRes = await fetch(
    `${supabaseUrl}/rest/v1/subscriptions?id=eq.${sub.id}`,
    {
      method: 'PATCH',
      headers: { ...headers, 'Prefer': 'return=minimal' },
      body: JSON.stringify(patchPayload),
    },
  )

  if (!patchRes.ok) {
    const err = await patchRes.text()
    console.error('Failed to clear paused_for_coaching:', err)
  }
}

// SHA-256 of "<purpose>:<code>", matching request-step-up. The plaintext code
// only ever exists in the user's inbox and this request body.
async function hashStepUpCode(purpose: string, code: string) {
  const data = new TextEncoder().encode(`${purpose}:${code}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// ---------------------------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    const body = await req.json().catch(() => ({}))
    const stepUpCode = typeof body?.stepUpCode === 'string' ? body.stepUpCode.trim() : ''

    // Verify user from token
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { 'Authorization': `Bearer ${token}`, 'apikey': anonKey }
    })
    const user = await userRes.json()
    if (!user.id) throw new Error('Unauthorized')
    if (mfaBlocked(token, user)) return mfaRequiredResponse(corsHeaders)
    const uid = user.id

    const headers = {
      'Authorization': `Bearer ${serviceKey}`,
      'apikey': serviceKey,
      'Content-Type': 'application/json'
    }

    // --- Step-up: a live session is not enough to erase an account ---------
    // Everything below this point is irreversible, so the account's own mailbox
    // has to confirm it first (see request-step-up + verify_step_up). The check
    // is single-use and server-side: the browser cannot skip it by not asking.
    if (!/^\d{6}$/.test(stepUpCode)) {
      return new Response(
        JSON.stringify({ error: 'A confirmation code is required to delete your account.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }
    const verifyRes = await fetch(`${supabaseUrl}/rest/v1/rpc/verify_step_up`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        p_user_id: uid,
        p_purpose: 'delete_account',
        p_code_hash: await hashStepUpCode('delete_account', stepUpCode),
      }),
    })
    // Fails CLOSED, unlike the rate limiter: if we cannot confirm the code we
    // must not delete the account.
    if (!verifyRes.ok || (await verifyRes.json()) !== true) {
      return new Response(
        JSON.stringify({ error: 'That code is incorrect or has expired. Request a new one.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    // --- Coach deletion: offboard all clients BEFORE removing the coach ---
    const profileRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${uid}&select=role,email,full_name`,
      { headers },
    )
    const profileRows = await profileRes.json().catch(() => [])
    const callerProfile = Array.isArray(profileRows) ? profileRows[0] : null
    const callerRole: string | null = callerProfile?.role ?? null
    const callerEmail: string | null = callerProfile?.email ?? null
    const callerName: string | null = callerProfile?.full_name ?? null

    if (callerRole === 'coach') {
      const ccRes = await fetch(
        `${supabaseUrl}/rest/v1/coach_clients?coach_id=eq.${uid}&select=client_id`,
        { headers },
      )
      const relationships = await ccRes.json().catch(() => [])
      const clientIds = (Array.isArray(relationships) ? relationships : [])
        .map((r: { client_id: string }) => r.client_id)
        .filter(Boolean)

      // Client emails + names for notification (best-effort).
      let emailById: Record<string, string> = {}
      let nameById: Record<string, string> = {}
      if (clientIds.length > 0) {
        const emRes = await fetch(
          `${supabaseUrl}/rest/v1/profiles?id=in.(${clientIds.join(',')})&select=id,email,full_name`,
          { headers },
        )
        const emRows = await emRes.json().catch(() => [])
        if (Array.isArray(emRows)) {
          emailById = Object.fromEntries(emRows.map((p: { id: string; email: string }) => [p.id, p.email]))
          nameById = Object.fromEntries(emRows.map((p: { id: string; full_name: string }) => [p.id, p.full_name]))
        }
      }

      const resendKey = Deno.env.get('RESEND_API_KEY')

      for (const clientId of clientIds) {
        try {
          // a. Resume any paused solo subscription (self-guards on paused_for_coaching=true).
          await resumeSoloSubscription(supabaseUrl, serviceKey, clientId)

          // b. Return to solo + write the offboard notice (survives this deletion).
          await fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${clientId}`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify({
              role: 'solo',
              offboarded_at: new Date().toISOString(),
              offboard_reason: 'coach_deleted',
            }),
          })

          // c. Notify the client (best-effort).
          const to = emailById[clientId]
          if (resendKey && to) {
            const safeName = escapeHtml(nameById[clientId] || to)
            const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="background:#0a0a0a;color:#a3a3a3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;padding:0">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px">
    <p style="font-size:22px;font-weight:700;color:#f4f4f4;letter-spacing:-0.02em;margin:0 0 32px">Gardnr</p>
    <h2 style="font-size:18px;font-weight:600;color:#f4f4f4;margin:0 0 16px">Your coaching plan has ended</h2>
    <p style="font-size:14px;color:#a3a3a3;line-height:1.7;margin:0 0 16px">
      Hi ${safeName} &mdash; your coach's Gardnr account was closed, so your coaching relationship has ended.
    </p>
    <p style="font-size:14px;color:#a3a3a3;line-height:1.7;margin:0 0 32px">
      <strong style="color:#f4f4f4">Your data is safe.</strong> You're now on a solo plan and can keep tracking on your own anytime.
    </p>
    <a href="https://www.gardnr.fit/login" style="display:inline-block;background:#22c55e;color:#fff;text-decoration:none;padding:10px 20px;border-radius:6px;font-size:13px;font-weight:600">
      Log in to Gardnr
    </a>
    <p style="margin-top:32px;font-size:11px;color:#333;line-height:1.6">
      Gardnr &middot; <a href="https://www.gardnr.fit" style="color:#333">gardnr.fit</a>
    </p>
  </div>
</body>
</html>`
            await sendEmail(resendKey, to, 'Your coaching plan has ended', html)
          }
        } catch (e) {
          // Best-effort: a failed resume is recoverable (client can re-subscribe). Don't block deletion.
          console.error(`Failed to offboard client ${clientId} during coach deletion:`, e)
        }
      }
    }
    // --- end client-processing branch ---

    // Solo/client deletion: cancel Stripe sub then explicitly delete the subscriptions row.
    // subscriptions.solo_id FK → profiles.id (NO ACTION) — row must be gone before auth delete
    // or Postgres rejects the cascade profiles deletion.
    if (callerRole === 'solo' || callerRole === 'client') {
      try {
        const subRes = await fetch(
          `${supabaseUrl}/rest/v1/subscriptions?solo_id=eq.${uid}&select=stripe_subscription_id,status&limit=1`,
          { headers },
        )
        const subRows = await subRes.json().catch(() => [])
        const sub = Array.isArray(subRows) ? subRows[0] : null
        const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
        if (sub?.stripe_subscription_id && sub.status !== 'canceled' && stripeKey) {
          await fetch(`https://api.stripe.com/v1/subscriptions/${sub.stripe_subscription_id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Basic ${btoa(stripeKey + ':')}` },
          }).catch((e) => console.error('solo Stripe cancel failed:', e))
        }
        // Delete the subscriptions row explicitly — must succeed before auth delete
        const delSubRes = await fetch(
          `${supabaseUrl}/rest/v1/subscriptions?solo_id=eq.${uid}`,
          { method: 'DELETE', headers },
        )
        if (!delSubRes.ok) {
          const err = await delSubRes.text()
          throw new Error(`Failed to delete solo subscriptions row: ${err}`)
        }
      } catch (e) {
        console.error('Failed to clean up solo subscription before deletion:', e)
        throw e
      }
    }

    // Fetch coach info before coach_clients rows are deleted (client role only)
    let coachEmail: string | null = null
    let coachName: string | null = null
    let coachId: string | null = null
    if (callerRole === 'client') {
      try {
        const ccRes = await fetch(
          `${supabaseUrl}/rest/v1/coach_clients?client_id=eq.${uid}&status=eq.active&select=coach_id&limit=1`,
          { headers },
        )
        const ccRows = await ccRes.json().catch(() => [])
        coachId = Array.isArray(ccRows) ? ccRows[0]?.coach_id : null
        if (coachId) {
          const coachProfRes = await fetch(
            `${supabaseUrl}/rest/v1/profiles?id=eq.${coachId}&select=email,full_name`,
            { headers },
          )
          const coachProfRows = await coachProfRes.json().catch(() => [])
          const coachProf = Array.isArray(coachProfRows) ? coachProfRows[0] : null
          coachEmail = coachProf?.email ?? null
          coachName = coachProf?.full_name ?? null
        }
      } catch (e) {
        console.error('Failed to fetch coach info for deletion notification:', e)
      }

      // In-app notification for the coach (name snapshotted before the client's
      // profile is deleted; see migration 20260614120000).
      if (coachId) {
        await fetch(`${supabaseUrl}/rest/v1/notifications`, {
          method: 'POST',
          headers: { ...headers, Prefer: 'return=minimal' },
          body: JSON.stringify({
            user_id: coachId,
            type: 'client_left',
            title: `${callerName || callerEmail || 'A client'} left your coaching`,
            body: 'Their account was deleted',
            href: '/',
          }),
        }).catch((e) => console.error('Coach deletion notification insert failed:', e))
      }
    }

    // Delete all user data explicitly before deleting auth user.
    // Erasure must cover EVERY table that holds the user's personal/health data
    // (right-to-delete; FTC Health Breach + state consumer-health-data laws). Tables
    // added after this function's first version were missing — body_measurements,
    // saved_meals(+items), day_complete, notifications, checkin_questions — so they
    // are included here. A no-op for roles that own no such rows.
    // suggested_meals is erased by both columns: a deleted client's suggestions,
    // and a deleted coach's writing from every former client. Its link from
    // nutrition_log is on delete set null, so order cannot block it.
    const deletions = [
      `nutrition_log?user_id=eq.${uid}`,
      `weight_log?user_id=eq.${uid}`,
      `cardio_log?user_id=eq.${uid}`,
      `steps_log?user_id=eq.${uid}`,
      // After the two logs whose rows reference it.
      `history_imports?user_id=eq.${uid}`,
      `body_measurements?user_id=eq.${uid}`,
      `photo_share_requests?client_id=eq.${uid}`,
      `photo_share_requests?coach_id=eq.${uid}`,
      `progress_photos?user_id=eq.${uid}`,
      `targets?user_id=eq.${uid}`,
      `target_versions?user_id=eq.${uid}`,
      `saved_meal_items?user_id=eq.${uid}`,
      `saved_meals?user_id=eq.${uid}`,
      `suggested_meals?user_id=eq.${uid}`,
      `suggested_meals?coach_id=eq.${uid}`,
      `day_complete?user_id=eq.${uid}`,
      `notifications?user_id=eq.${uid}`,
      `mfa_recovery_codes?user_id=eq.${uid}`,
      `notification_preferences?user_id=eq.${uid}`,
      `notification_dismissals?user_id=eq.${uid}`,
      `check_ins?client_id=eq.${uid}`,
      `messages?client_id=eq.${uid}`,
      `messages?coach_id=eq.${uid}`,
      `coach_notes?client_id=eq.${uid}`,
      `coach_notes?coach_id=eq.${uid}`,
      `coach_note_entries?client_id=eq.${uid}`,
      `coach_note_entries?coach_id=eq.${uid}`,
      `checkin_questions?coach_id=eq.${uid}`,
      `reports?client_id=eq.${uid}`,
      `reports?coach_id=eq.${uid}`,
      `coach_clients?client_id=eq.${uid}`,
      `coach_clients?coach_id=eq.${uid}`,
      `invitations?coach_id=eq.${uid}`,
      // Device sync. device_connections cascades to device_metric_preferences
      // and device_dismissals, and the latter is keyed on connection_id so it
      // could not be deleted by user_id anyway. Listed before the explicit
      // preferences delete so the cascade does the work either way.
      `device_connections?user_id=eq.${uid}`,
      `device_metric_preferences?user_id=eq.${uid}`,
      `health_data_consents?user_id=eq.${uid}`,
      // AI feedback replies generated from the user's food log (nutrition-coach).
      // Also cascades from auth.users since 20261210000000, but listed so erasure
      // does not depend on the FK being present.
      `ai_cache?user_id=eq.${uid}`,
    ]

    // Every response IS checked, and a failure aborts before the auth user is
    // deleted below. This loop used to discard the responses, which is how a
    // missing service_role grant on weight_log/cardio_log/steps_log hid for so
    // long: PostgREST answers 42501 (permission denied) with a 4xx and the
    // DELETE silently no-ops. Erasure that reports success while leaving health
    // data behind is the worst possible failure mode here (FTC Health Breach
    // Notification Rule + the state consumer-health-data laws), and on these
    // three tables user_id has no FK to auth.users, so there is no cascade to
    // catch the miss either -- the rows would orphan permanently.
    //
    // Deliberately fail CLOSED, matching the coach-subscriptions delete below:
    // better to leave the account intact and alert than to delete the login and
    // strand the data. Every path is collected first so one run reports every
    // broken table, not just the first.
    const failedDeletions: string[] = []
    for (const path of deletions) {
      const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, { method: 'DELETE', headers })
      if (!res.ok) {
        const body = await res.text().catch(() => '')
        const table = path.split('?')[0]
        console.error(`Erasure DELETE failed on ${table} (${res.status}):`, body)
        failedDeletions.push(`${table} (${res.status})`)
      }
    }
    if (failedDeletions.length > 0) {
      throw new Error(`Account erasure incomplete, aborted before auth deletion: ${failedDeletions.join(', ')}`)
    }

    // Purge the user's profile photo from Storage. The avatar lives at
    // `avatars/<uid>/avatar.jpg`; leaving it behind means a deleted user's face
    // photo survives erasure (and, while the bucket is public, stays world-readable).
    // Best-effort: a storage hiccup must not block account deletion, but it is logged.
    try {
      const avatarPath = `${uid}/avatar.jpg`
      // NB: no Content-Type header — a bodyless DELETE with `application/json`
      // makes Supabase Storage 400 ("Body cannot be empty"), so the avatar would
      // silently survive account erasure. Send only the auth headers.
      const purgeRes = await fetch(
        `${supabaseUrl}/storage/v1/object/avatars/${avatarPath}`,
        { method: 'DELETE', headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey } },
      )
      // A user with no avatar comes back "not found" (a 400 with a not_found body,
      // or a 404) — nothing to purge, not an error. Only log real failures, so an
      // erasure log never shows a false "avatar purge failed".
      if (!purgeRes.ok && purgeRes.status !== 404) {
        const purgeBody = await purgeRes.text()
        if (!purgeBody.includes('not_found') && !purgeBody.includes('Object not found')) {
          console.error(`Failed to purge avatar for ${uid} (${purgeRes.status}):`, purgeBody)
        }
      }
    } catch (e) {
      console.error('Avatar storage purge failed:', e)
    }

    // Progress photos: every object under progress-photos/<uid>/. The rows go
    // with the auth user (on delete cascade); the files would not. Listed and
    // removed a page at a time, best-effort and logged, like the avatar.
    try {
      const storageHeaders = { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey }
      for (let page = 0; page < 50; page++) {
        const listRes = await fetch(`${supabaseUrl}/storage/v1/object/list/progress-photos`, {
          method: 'POST',
          headers: { ...storageHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefix: `${uid}/`, limit: 100, offset: 0 }),
        })
        if (!listRes.ok) { console.error(`Progress photo list failed for ${uid} (${listRes.status}):`, await listRes.text()); break }
        const objects: { name: string }[] = await listRes.json()
        if (!objects.length) break
        const delRes = await fetch(`${supabaseUrl}/storage/v1/object/progress-photos`, {
          method: 'DELETE',
          headers: { ...storageHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefixes: objects.map(o => `${uid}/${o.name}`) }),
        })
        if (!delRes.ok) { console.error(`Progress photo purge failed for ${uid} (${delRes.status}):`, await delRes.text()); break }
      }
    } catch (e) {
      console.error('Progress photo storage purge failed:', e)
    }

    // Cancel the coach's own Stripe subscription AFTER coach_clients rows are gone,
    // so the resulting customer.subscription.deleted webhook finds no clients to re-offboard.
    // The DB subscriptions row cascade-deletes with the coach; Stripe must be told explicitly.
    if (callerRole === 'coach') {
      try {
        const subRes = await fetch(
          `${supabaseUrl}/rest/v1/subscriptions?coach_id=eq.${uid}&select=stripe_subscription_id,status&limit=1`,
          { headers },
        )
        const subRows = await subRes.json().catch(() => [])
        const sub = Array.isArray(subRows) ? subRows[0] : null
        const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
        if (sub?.stripe_subscription_id && sub.status !== 'canceled' && stripeKey) {
          await fetch(`https://api.stripe.com/v1/subscriptions/${sub.stripe_subscription_id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Basic ${btoa(stripeKey + ':')}` },
          }).catch((e) => console.error('coach Stripe cancel failed:', e))
        }
        // Delete the subscriptions row to clear the FK before auth delete
        const delSubRes = await fetch(
          `${supabaseUrl}/rest/v1/subscriptions?coach_id=eq.${uid}`,
          { method: 'DELETE', headers },
        )
        if (!delSubRes.ok) {
          const err = await delSubRes.text()
          throw new Error(`Failed to delete coach subscriptions row: ${err}`)
        }
      } catch (e) {
        console.error('Failed to cancel coach Stripe subscription:', e)
        throw e
      }
    }

    // Delete the auth user
    const deleteRes = await fetch(`${supabaseUrl}/auth/v1/admin/users/${uid}`, {
      method: 'DELETE',
      headers
    })

    if (!deleteRes.ok) {
      const err = await deleteRes.text()
      throw new Error(`Failed to delete auth user: ${err}`)
    }

    // Send notification emails. Awaited so the Edge isolate isn't torn down
    // before the Resend requests complete (fire-and-forget can drop the send).
    const resendKey = Deno.env.get('RESEND_API_KEY')
    if (resendKey) {
      const safeClientName = escapeHtml(callerName || callerEmail || 'there')

      if (callerEmail) {
        const clientHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="background:#0a0a0a;color:#a3a3a3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;padding:0">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px">
    <p style="font-size:22px;font-weight:700;color:#f4f4f4;letter-spacing:-0.02em;margin:0 0 32px">Gardnr</p>
    <h2 style="font-size:18px;font-weight:600;color:#f4f4f4;margin:0 0 16px">Your account has been deleted</h2>
    <p style="font-size:14px;color:#a3a3a3;line-height:1.7;margin:0 0 16px">
      Hi ${safeClientName} &mdash; your Gardnr account and all associated data have been permanently deleted.
    </p>
    <p style="font-size:14px;color:#a3a3a3;line-height:1.7;margin:0 0 32px">
      If you ever want to start fresh, you can create a new account anytime.
    </p>
    <p style="margin-top:32px;font-size:11px;color:#333;line-height:1.6">
      Gardnr &middot; <a href="https://www.gardnr.fit" style="color:#333">gardnr.fit</a>
    </p>
  </div>
</body>
</html>`

        await sendEmail(resendKey, callerEmail, 'Your Gardnr account has been deleted', clientHtml)
      }

      if (callerRole === 'client' && coachEmail) {
        const safeCoachName = escapeHtml(coachName || coachEmail)
        const coachHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="background:#0a0a0a;color:#a3a3a3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;padding:0">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px">
    <p style="font-size:22px;font-weight:700;color:#f4f4f4;letter-spacing:-0.02em;margin:0 0 32px">Gardnr</p>
    <h2 style="font-size:18px;font-weight:600;color:#f4f4f4;margin:0 0 16px">A client has left Gardnr</h2>
    <p style="font-size:14px;color:#a3a3a3;line-height:1.7;margin:0 0 16px">
      Hi ${safeCoachName} &mdash; <strong style="color:#f4f4f4">${safeClientName}</strong> has deleted their Gardnr account and has been removed from your client list.
    </p>
    <p style="font-size:14px;color:#a3a3a3;line-height:1.7;margin:0 0 32px">
      Your other clients and data are not affected.
    </p>
    <a href="https://www.gardnr.fit" style="display:inline-block;background:#22c55e;color:#fff;text-decoration:none;padding:10px 20px;border-radius:6px;font-size:13px;font-weight:600">
      Open Gardnr
    </a>
    <p style="margin-top:32px;font-size:11px;color:#333;line-height:1.6">
      Gardnr &middot; <a href="https://www.gardnr.fit" style="color:#333">gardnr.fit</a>
    </p>
  </div>
</body>
</html>`

        await sendEmail(resendKey, coachEmail, `${safeClientName} deleted their Gardnr account`, coachHtml)
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
