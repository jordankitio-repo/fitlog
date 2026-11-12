// Coach subscription lifecycle QA, end to end against Stripe TEST mode and the
// LOCAL stack. Companion to qa-billing.mjs (which covers checkout itself);
// this drives one coach, with a real client attached, through everything
// that happens AFTER checkout:
//
//   trialing → change cadence → cancel / undo → trial-ending reminder event
//   → trial ends (charged) → pause / resume → card fails (past_due)
//   → subscription ends (lapse: client keeps the link) → reactivate.
//
// Stripe stands in for time: the trial is ended by moving trial_end, a
// failure by swapping in a declining test card, the end by deleting the
// subscription. Each step asserts on BOTH Stripe and our database, because the
// webhook is what connects them and it is the part most likely to drift.
//
// Prereqs: the same as qa-billing.mjs (local stack, `supabase functions serve
// --env-file supabase/functions/.env`, `stripe listen --forward-to
// …/functions/v1/stripe-webhook`, dev server, BILLING_ENABLED=true locally).
// Run:  BASE=http://localhost:5199 SERVICE_KEY=<local service key> node scripts/qa-billing-lifecycle.mjs
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'

const BASE = process.env.BASE || 'http://localhost:5173'
const SUPA = process.env.SUPA || 'http://127.0.0.1:54321'
const SERVICE_KEY = process.env.SERVICE_KEY
if (!SERVICE_KEY) { console.error('Set SERVICE_KEY.'); process.exit(2) }

const envFile = (p) => Object.fromEntries(readFileSync(p, 'utf8').split('\n')
  .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
  .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }))
const fenv = envFile('supabase/functions/.env')
const SK = fenv.STRIPE_SECRET_KEY
if (!SK?.startsWith('sk_test_')) { console.error('Refusing to run: STRIPE_SECRET_KEY is not a test key.'); process.exit(2) }
const PRICE = { monthly: fenv.STRIPE_COACH_PRICE_MONTHLY, '6mo': fenv.STRIPE_COACH_PRICE_6MO, annual: fenv.STRIPE_COACH_PRICE_ANNUAL }

const results = []
const rec = (name, pass, detail = '') => { results.push({ name, pass }); console.log(`  ${pass ? '✅ PASS' : '❌ FAIL'}  ${name}${detail ? '  — ' + detail : ''}`) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const rnd = () => Math.random().toString(36).slice(2, 8)
const now = () => Math.floor(Date.now() / 1000)

const svc = { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' }
const db = (path) => fetch(`${SUPA}/rest/v1/${path}`, { headers: svc }).then((r) => r.json())
const dbWrite = (path, method, body) => fetch(`${SUPA}/rest/v1/${path}`, { method, headers: { ...svc, Prefer: 'return=representation' }, body: JSON.stringify(body) }).then((r) => r.json())
const stripe = async (method, path, params) => {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${SK}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params ? new URLSearchParams(params).toString() : undefined,
  })
  return res.json()
}
const callFn = (name, token, body) => fetch(`${SUPA}/functions/v1/${name}`, {
  method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}),
}).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }))

// Wait until the database row satisfies `ok` (the webhook is asynchronous).
async function until(userId, ok, tries = 30) {
  let row = null
  for (let i = 0; i < tries; i++) {
    const rows = await db(`subscriptions?coach_id=eq.${userId}&select=*`)
    row = Array.isArray(rows) ? rows[0] : null
    if (row && ok(row)) return row
    await sleep(1500)
  }
  return row
}

const browser = await chromium.launch()
const ctx = await browser.newContext()
const page = await ctx.newPage()

async function payOnStripe() {
  await page.waitForURL('**checkout.stripe.com/**', { timeout: 30000 })
  await page.waitForTimeout(3000)
  const box = await page.locator('[data-testid="card-accordion-item-button"]').boundingBox({ timeout: 5000 }).catch(() => null)
  if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForSelector('input[autocomplete="cc-number"]', { timeout: 10000 })
  try { const cb = page.locator('#enableStripePass'); if (await cb.count() && await cb.first().isChecked()) await cb.first().uncheck() } catch { /* */ }
  await page.fill('input[autocomplete="cc-number"]', '4242424242424242')
  await page.fill('input[autocomplete="cc-exp"]', '12 / 34')
  await page.fill('input[autocomplete="cc-csc"]', '123')
  await page.fill('input[autocomplete="cc-name"]', 'QA Coach').catch(() => {})
  await page.fill('input[autocomplete="billing postal-code"]', '12345').catch(() => {})
  await page.locator('[data-testid="hosted-payment-submit-button"]').click()
  await page.waitForURL((u) => !String(u).includes('checkout.stripe.com'), { timeout: 45000 })
}

// ── Setup: a coach through the real plan page, and a client of theirs ──────
console.log('\n▶ Setup')
const email = `qa-life-${rnd()}@example.com`
await page.goto(`${BASE}/login?mode=signup&role=coach`, { waitUntil: 'networkidle' })
await page.getByPlaceholder('Full name').fill('QA Lifecycle Coach')
await page.getByPlaceholder('Email').fill(email)
await page.getByPlaceholder('Password').fill('GardnrTest123!')
await page.getByRole('checkbox').first().check().catch(() => {})
await page.getByRole('button', { name: 'Create account' }).click()
await page.waitForSelector('text=Try Gardnr free', { timeout: 25000 })
const auth = await page.evaluate(() => {
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith('sb-') && k.endsWith('-auth-token')) { const s = JSON.parse(localStorage.getItem(k)); return { token: s.access_token, id: s.user?.id } } }
  return {}
})
const coachId = auth.id
const token = auth.token

await page.getByRole('radio', { name: /^Annual/ }).click()
await page.getByRole('button', { name: /Start free trial/ }).click()
await payOnStripe()
await page.waitForSelector('text=You\'re all set', { timeout: 15000 }).catch(() => {})
const successText = await page.locator('[aria-live="polite"]').innerText({ timeout: 15000 }).catch(() => '')
let row = await until(coachId, (r) => r.status === 'trialing')
const subId = row?.stripe_subscription_id
rec('checkout → trialing, annual', row?.status === 'trialing' && row?.billing_interval === 'annual', `status=${row?.status} interval=${row?.billing_interval}`)
await sleep(1500)
const successAfter = await page.locator('[aria-live="polite"]').innerText().catch(() => successText)
rec('success page states the real trial, not "30-day"', /free trial has started/.test(successAfter) && !/30-day/.test(successAfter), `"${successAfter}"`)

const client = await fetch(`${SUPA}/auth/v1/admin/users`, {
  method: 'POST', headers: svc,
  body: JSON.stringify({ email: `qa-life-client-${rnd()}@example.com`, password: 'GardnrTest123!', email_confirm: true, user_metadata: { role: 'client', full_name: 'QA Client' } }),
}).then((r) => r.json())
await dbWrite('profiles', 'POST', { id: client.id, email: client.email, role: 'client', full_name: 'QA Client' }).catch(() => {})
await dbWrite('coach_clients', 'POST', { coach_id: coachId, client_id: client.id, status: 'active' })
const roleBefore = (await db(`profiles?id=eq.${client.id}&select=role`))?.[0]?.role
const rel = await db(`coach_clients?coach_id=eq.${coachId}&client_id=eq.${client.id}&select=status`)
rec('client linked to the coach', rel?.[0]?.status === 'active')

// ── While trialing ────────────────────────────────────────────────────────
console.log('\n▶ During the trial')
let r = await callFn('change-cadence', token, { cadence: 'monthly', requestId: crypto.randomUUID() })
row = await until(coachId, (x) => x.billing_interval === 'monthly')
let sub = await stripe('GET', `subscriptions/${subId}`)
rec('switch annual → monthly while trialing', r.status === 200 && row?.billing_interval === 'monthly' && sub.items?.data?.[0]?.price?.id === PRICE.monthly && sub.status === 'trialing',
  `HTTP ${r.status} · db=${row?.billing_interval} · stripe price ${sub.items?.data?.[0]?.price?.id === PRICE.monthly ? 'monthly ✓' : '✗'} · ${sub.status}`)

r = await callFn('pause-subscription', token, { action: 'pause', months: 1, requestId: crypto.randomUUID() })
rec('pause refused while trialing', r.status >= 400, `HTTP ${r.status} "${r.body.error ?? ''}"`)

r = await callFn('cancel-subscription', token, { action: 'cancel' })
row = await until(coachId, (x) => x.cancel_at_period_end === true)
sub = await stripe('GET', `subscriptions/${subId}`)
rec('cancel → ends at period end (not now)', r.status === 200 && row?.cancel_at_period_end === true && sub.cancel_at_period_end === true && sub.status === 'trialing', `HTTP ${r.status} · stripe=${sub.status}`)

r = await callFn('change-cadence', token, { cadence: 'annual', requestId: crypto.randomUUID() })
rec('cadence change blocked while a cancellation is pending', r.status === 409, `HTTP ${r.status}`)

r = await callFn('cancel-subscription', token, { action: 'resume' })
row = await until(coachId, (x) => x.cancel_at_period_end === false)
sub = await stripe('GET', `subscriptions/${subId}`)
rec('undo cancel', r.status === 200 && row?.cancel_at_period_end === false && sub.cancel_at_period_end === false, `HTTP ${r.status}`)

// Moving the trial end inside 3 days makes Stripe send trial_will_end now.
await stripe('POST', `subscriptions/${subId}`, { trial_end: String(now() + 2 * 86400), proration_behavior: 'none' })
let ev = []
for (let i = 0; i < 60 && !ev.length; i++) { ev = await db(`stripe_events?type=eq.customer.subscription.trial_will_end&processed_at=not.is.null&select=id&order=claimed_at.desc&limit=1`); if (!ev.length) await sleep(1500) }
rec('trial-ending reminder event reaches the webhook and is processed', ev.length === 1)

// ── Trial ends: charged ─────────────────────────────────────────────────────
console.log('\n▶ After the trial')
await stripe('POST', `subscriptions/${subId}`, { trial_end: 'now', proration_behavior: 'none' })
row = await until(coachId, (x) => x.status === 'active')
rec('trial ends → active (card charged)', row?.status === 'active' && row?.lapsed_at === null, `status=${row?.status}`)

r = await callFn('pause-subscription', token, { action: 'pause', months: 1, requestId: crypto.randomUUID() })
row = await until(coachId, (x) => !!x.paused_until)
sub = await stripe('GET', `subscriptions/${subId}`)
rec('pause 1 month', r.status === 200 && !!row?.paused_until && sub.pause_collection?.behavior === 'void' && row?.status === 'active', `HTTP ${r.status} · stripe pause=${sub.pause_collection?.behavior}`)

r = await callFn('pause-subscription', token, { action: 'resume', requestId: crypto.randomUUID() })
row = await until(coachId, (x) => !x.paused_until)
sub = await stripe('GET', `subscriptions/${subId}`)
rec('resume from pause', r.status === 200 && !row?.paused_until && !sub.pause_collection, `HTTP ${r.status}`)

// ── Card fails ────────────────────────────────────────────────────────────
console.log('\n▶ Card fails')
const pm = await stripe('POST', 'payment_methods/pm_card_chargeCustomerFail/attach', { customer: sub.customer })
await stripe('POST', `customers/${sub.customer}`, { 'invoice_settings[default_payment_method]': pm.id })
await stripe('POST', `subscriptions/${subId}`, { default_payment_method: pm.id, billing_cycle_anchor: 'now', proration_behavior: 'none' })
// An off-cycle charge that fails leaves the Stripe subscription ACTIVE (only a
// failed renewal moves it to past_due, which webhookPaymentFailed.test.js
// covers). What matters here: the event is handled and our row ends up
// mirroring Stripe, never lapsed.
await sleep(8000)
sub = await stripe('GET', `subscriptions/${subId}`)
row = await until(coachId, (x) => x.status === sub.status)
rec('declined charge → our row mirrors Stripe, coach not lapsed', row?.status === sub.status && row?.lapsed_at === null, `stripe=${sub.status} db=${row?.status} lapsed_at=${row?.lapsed_at}`)
ev = await db(`stripe_events?type=eq.invoice.payment_failed&processed_at=not.is.null&select=id&order=claimed_at.desc&limit=1`)
rec('payment_failed event processed (sends the card email in prod)', ev.length === 1)

// ── Plan ends: the lapse ────────────────────────────────────────────────────
console.log('\n▶ Plan ends')
await stripe('DELETE', `subscriptions/${subId}`)
row = await until(coachId, (x) => x.status === 'canceled')
const relAfter = await db(`coach_clients?coach_id=eq.${coachId}&client_id=eq.${client.id}&select=status`)
const clientProfile = await db(`profiles?id=eq.${client.id}&select=role`)
rec('subscription deleted → canceled, lapsed_at stamped', row?.status === 'canceled' && !!row?.lapsed_at, `status=${row?.status} lapsed_at=${row?.lapsed_at ? 'set' : 'null'}`)
rec('client keeps the coach link and their role', relAfter?.[0]?.status === 'active' && clientProfile?.[0]?.role === roleBefore, `link=${relAfter?.[0]?.status} role ${roleBefore} → ${clientProfile?.[0]?.role}`)

await page.goto(`${BASE}/`)
const welcome = await page.waitForSelector('text=Welcome back', { timeout: 15000 }).then(() => true).catch(() => false)
const cta = await page.getByRole('button', { name: /Reactivate for/ }).isVisible().catch(() => false)
rec('coach sees "Welcome back" with Reactivate, no trial', welcome && cta)

// ── Comes back ────────────────────────────────────────────────────────────
console.log('\n▶ Reactivate')
await page.getByRole('radio', { name: /^Monthly/ }).click()
await page.getByRole('button', { name: /Reactivate for \$49/ }).click()
await payOnStripe()
row = await until(coachId, (x) => x.status === 'active')
const sub2 = row?.stripe_subscription_id ? await stripe('GET', `subscriptions/${row.stripe_subscription_id}`) : null
rec('reactivate → active, monthly, no second trial, lapse cleared',
  row?.status === 'active' && row?.billing_interval === 'monthly' && !sub2?.trial_end && row?.lapsed_at === null,
  `status=${row?.status} interval=${row?.billing_interval} trial=${sub2?.trial_end ? 'yes ✗' : 'none'} lapsed_at=${row?.lapsed_at}`)
const succ = await page.locator('[aria-live="polite"]').innerText({ timeout: 15000 }).catch(() => '')
rec('success page says the plan is active (not a trial)', /monthly plan is active/.test(succ), `"${succ}"`)
const relBack = await db(`coach_clients?coach_id=eq.${coachId}&client_id=eq.${client.id}&select=status`)
rec('client is still there on return', relBack?.[0]?.status === 'active')

// Clean up Stripe test objects created here.
if (row?.stripe_subscription_id) await stripe('DELETE', `subscriptions/${row.stripe_subscription_id}`)

await browser.close()
const failed = results.filter((x) => !x.pass)
console.log(`\n${'─'.repeat(50)}\n${results.length - failed.length}/${results.length} passed` + (failed.length ? `\nFAILED: ${failed.map((f) => f.name).join('; ')}` : ' 🎉'))
process.exit(failed.length ? 1 : 0)
