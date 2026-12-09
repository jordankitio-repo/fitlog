import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import Button from './Button'
import Logo from './Logo'
import FeedbackButton from './FeedbackButton'
import { COACH_PLANS, planFor } from '../utils/coachPlans'
import { newRequestId } from '../utils/requestId'

// The coach's plan picker: the trial pitch, the "choose a plan" screen once the
// trial is spent, and "Welcome back" after a lapse. One component, three
// states, because they ask the same question (which cadence?) and differ only
// in what happens to the card today.
//
// HOW IT IS BUILT, AND WHY (researched Nov 2026; see docs/payment-page-design.md)
//
//   * The plans are a list of radio rows, longest commitment first and
//     preselected. Three tall cards stacked on a phone took the whole first
//     screen and left the button below the fold. Rows say the same thing in a
//     third of the height.
//   * The price leads with the per-month figure so the three compare at a
//     glance, and the row says what is actually billed underneath it. A
//     per-month number with no billed total is the dark pattern; both, side by
//     side, is the convention.
//   * Savings are a dollar amount, not "Save 10%": specific beats vague.
//   * During a trial the page explains the trial instead of listing features:
//     today, the reminder, the charge, with real dates. The reminder is a real
//     email (stripe-webhook, trial_will_end), so the line is a promise kept.
//   * The button is pinned to the bottom and names what happens to the card.
//     Once it says "$490 today", a second "are you sure" dialog only repeats
//     it, and Stripe's own checkout is the confirmation step anyway.

const TRIAL_DAYS = 14
// Stripe sends trial_will_end three days before the trial ends.
const REMINDER_DAY = TRIAL_DAYS - 3

// Statuses a paid plan ends in. Mirrors subscriptions_track_lapse.
const LAPSED_STATUSES = ['canceled', 'unpaid', 'incomplete_expired']

// Longest first: the default sits at the top, where it is read first.
const PLANS = [...COACH_PLANS].sort((a, b) => b.rank - a.rank)

// Real, shipped capabilities. No fabricated metrics or social proof.
// What a coach is paying for, shown before the plans (reel polish: the three
// things, up top). Coach-facing words only: never "compliance".
const FEATURES = [
  'Every client included, no caps',
  "Check-in review that shows who's slipping",
  'Weekly reports and call prep drafted from real client data',
]

// "Your 12 clients kept their plans while you were away and logged 340 days
// since Oct 3." Figures only; what to make of them is the coach's call.
function awayLine({ since, clients, days_logged: days }) {
  const date = new Date(since).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const who = clients === 1 ? 'Your client' : `Your ${clients} clients`
  if (!days) return `${who} ${clients === 1 ? 'is' : 'are'} still connected to you, with all their history. Reactivate to pick up where you left off.`
  const logged = days === 1 ? '1 day' : `${days.toLocaleString()} days`
  return `${who} kept their plans while you were away and logged ${logged} since ${date}. Reactivate to see all of it.`
}

const shortDate = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d }

const glyph = {
  today: <><rect x="4.5" y="10.5" width="15" height="10" rx="2.2" /><path d="M8 10.5V8a4 4 0 0 1 7.5-2" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
  card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
}

function Glyph({ name }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {glyph[name]}
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Local preview only: ?pw=trial-used shows the post-trial state, which a local
// stack cannot reach because check-trial-eligibility runs on the edge runtime.
// import.meta.env.DEV is false in every production build.
const previewTrialUsed = () =>
  import.meta.env.DEV && new URLSearchParams(window.location.search).get('pw') === 'trial-used'

function CoachPaywall({ subscription, profile, onSignOut }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [trialUsed, setTrialUsed] = useState(previewTrialUsed)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [cadence, setCadence] = useState(PLANS[0].key)

  // Every way a paid plan ends. unpaid and incomplete_expired are lapses too
  // (subscriptions_track_lapse); they read as "Welcome back", not as a
  // first-time trial pitch.
  const isCanceled = LAPSED_STATUSES.includes(subscription?.status)
  // What the coach's clients kept doing while the plan was off. Their links
  // never end on a lapse (docs/coach-lapse-design.md), so this is real work
  // waiting behind the paywall, and the strongest reason there is to return.
  const [away, setAway] = useState(null)

  // The client sends only the cadence KEY; create-checkout-session resolves
  // the real Stripe price server-side from role + key (never a price from the
  // browser).
  const plan = planFor(cadence) ?? PLANS[0]
  const onTrial = !isCanceled && !trialUsed

  useEffect(() => {
    async function checkEligibility() {
      try {
        let session = null
        // getSession can return null on first render if auth is still initialising — retry once
        const first = await supabase.auth.getSession()
        session = first.data.session
        if (!session) {
          await new Promise((r) => setTimeout(r, 800))
          const second = await supabase.auth.getSession()
          session = second.data.session
        }
        if (!session) return
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-trial-eligibility`,
          { headers: { 'Authorization': `Bearer ${session.access_token}` } }
        )
        const json = await res.json()
        if (json.coach_trial_used) setTrialUsed(true)
      } catch {
        // silently ignore — worst case user sees trial CTA and gets blocked at checkout
      }
    }
    checkEligibility()
  }, [])

  useEffect(() => {
    if (!isCanceled) return
    let live = true
    supabase.rpc('lapsed_coach_summary').then(({ data, error: rpcError }) => {
      if (!live || rpcError) return
      const row = Array.isArray(data) ? data[0] : data
      if (row?.clients > 0) setAway(row)
    })
    return () => { live = false }
  }, [isCanceled])

  async function confirmDelete() {
    setShowDeleteConfirm(false)
    setDeleting(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-account`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}` },
      })
      const data = await res.json().catch(() => ({}))
      // Only sign out once the server confirms deletion — otherwise the user is
      // logged out believing their account is gone when it isn't. (Matches the
      // Profile delete path.)
      if (!res.ok || !data.success) {
        setDeleting(false)
        setError('Could not delete account. Try again.')
        return
      }
      await supabase.auth.signOut()
    } catch {
      setDeleting(false)
      setError('Could not delete account. Try again.')
    }
  }

  async function proceedToCheckout() {
    setLoading(true)
    setError(null)

    try {
      // See SubscriptionManager.changeCadence: a retry of THIS attempt must not
      // mint a second Stripe customer or a second checkout session for the same
      // coach. A fresh attempt gets a fresh id. Inside the try, so nothing can
      // throw past it and leave the button spinning (see utils/requestId).
      const requestId = newRequestId()

      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          // Send only the cadence KEY, never a price. The server resolves the
          // Stripe price from our verified role + this key — see
          // create-checkout-session. Sending a price meant it lived in the JS
          // bundle, where anyone could swap it for a cheaper one.
          body: JSON.stringify({ cadence, requestId }),
        }
      )
      const json = await res.json()

      if (json.url) {
        window.location.href = json.url
      } else {
        setError('Could not start checkout. Try again.')
      }
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const headline = isCanceled ? 'Welcome back' : trialUsed ? 'Choose your plan' : `Try Gardnr free for ${TRIAL_DAYS} days`
  // Only the lapse line earns a subhead: the old "Unlimited clients on every
  // plan." repeated the first feature, which now sits right under the title.
  const subhead = isCanceled && away ? awayLine(away) : null

  const chargeDate = shortDate(inDays(TRIAL_DAYS))
  const ctaLabel = onTrial
    ? 'Start free trial'
    : `${isCanceled ? 'Reactivate' : 'Subscribe'} for ${plan.amount}`
  const ctaNote = onTrial
    ? `No charge today. Cancel anytime before ${chargeDate}.`
    : `${plan.amount} today, then renews ${plan.renews}. Cancel anytime.`

  return (
    <div className="pw-page">
      <div className="pw-card">
        {/* Two groups: what you get, and what you pay. On a wide screen they
            are the two columns; narrower, they dissolve (display: contents)
            and CSS `order` interleaves them as title, plans, trial,
            features, button. See .pw-left / .pw-right in index.css. */}
        <div className="pw-left">
          <div className="pw-head">
            <span className="pw-head-logo"><Logo size={40} /></span>
            <h1 className="pw-title">{headline}</h1>
            {subhead && <p className="pw-sub">{subhead}</p>}
          </div>

          <section className="pw-section pw-incl" aria-labelledby="pw-incl">
            <h2 id="pw-incl" className="sr-only">Every plan includes</h2>
            <ul className="pw-features">
              {FEATURES.map((f) => (
                <li className="pw-feature" key={f}><CheckIcon />{f}</li>
              ))}
            </ul>
          </section>

          {onTrial && (
            <section className="pw-section pw-how" aria-labelledby="pw-how">
              <h2 id="pw-how" className="pw-eyebrow">How your trial works</h2>
              <ol className="pw-timeline">
                <li>
                  <span className="pw-step-icon is-now"><Glyph name="today" /></span>
                  <span><span className="pw-step-when">Today</span>
                    <span className="pw-step-what">Every feature, no charge.</span></span>
                </li>
                <li>
                  <span className="pw-step-icon"><Glyph name="bell" /></span>
                  <span><span className="pw-step-when">{shortDate(inDays(REMINDER_DAY))}</span>
                    <span className="pw-step-what">We email you a reminder.</span></span>
                </li>
                <li>
                  <span className="pw-step-icon"><Glyph name="card" /></span>
                  <span><span className="pw-step-when">{chargeDate}</span>
                    <span className="pw-step-what">Your {plan.name.toLowerCase()} plan starts at {plan.amount}.</span></span>
                </li>
              </ol>
            </section>
          )}

        </div>
        <div className="pw-right">
          {error && <p className="pw-error" role="alert">{error}</p>}

          <div className="pw-plans" role="radiogroup" aria-label="Billing plan">
            {PLANS.map((p) => {
              const selected = p.key === cadence
              return (
                <button
                  key={p.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`${p.name}${p.best ? ', best value' : ''}, ${p.was ? `was ${p.was}, now ` : ''}${p.permo}, ${p.billed}${p.save ? `, ${p.save}` : ''}`}
                  onClick={() => setCadence(p.key)}
                  className={`pw-plan ds-control${selected ? ' selected' : ''}`}
                >
                  <span className="pw-radio" aria-hidden="true" />
                  <span className="pw-plan-main">
                    <span className="pw-plan-name">
                      {p.name}
                      {p.best && <span className="pw-plan-best">Best value</span>}
                    </span>
                    <span className="pw-plan-billed">{p.billed}</span>
                  </span>
                  <span className="pw-plan-side">
                    <span className="pw-plan-price tnum">
                      {p.was && <s className="pw-plan-was">{p.was}</s>}
                      {p.permo}
                    </span>
                    {p.save && <span className="pw-plan-save">{p.save}</span>}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="pw-cta">
            <Button variant="primary" size="lg" onClick={proceedToCheckout} loading={loading} fullWidth>
              {loading ? 'Opening checkout…' : ctaLabel}
            </Button>
            <p className="pw-cta-note">{ctaNote}</p>
          </div>
        </div>

        <div className="pw-foot">
          <div className="pw-secondary">
            <button type="button" className="pw-linkbtn ds-control" onClick={onSignOut}>Sign out</button>
            <span className="pw-dot" aria-hidden="true">·</span>
            <button type="button" className="pw-linkbtn danger ds-control" onClick={() => setShowDeleteConfirm(true)} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete account'}
            </button>
          </div>
          <div className="pw-feedback">
            <FeedbackButton userEmail={profile?.email || ''} userName={profile?.full_name || ''} />
          </div>
          <p className="pw-legal">
            Payments by Stripe · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/health-data-privacy">Health Data</a>
          </p>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="pw-modal-overlay">
          <div className="pw-modal" role="dialog" aria-modal="true" aria-labelledby="pw-del">
            <h2 id="pw-del">Delete account</h2>
            <p>Permanently delete your account and all associated data? <strong style={{ color: 'var(--color-text)' }}>This cannot be undone.</strong></p>
            <div className="pw-modal-actions">
              <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
              <Button variant="danger-solid" onClick={confirmDelete} loading={deleting}>
                {deleting ? 'Deleting…' : 'Delete everything'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CoachPaywall
