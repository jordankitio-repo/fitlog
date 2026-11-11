import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import Button from '../components/Button'
import { Icon } from '../components/ui'
import { planFor } from '../utils/coachPlans'

// Where Stripe Checkout returns a coach. It used to be one fixed sentence,
// "Your 30-day free trial has started", shown to everyone: wrong on the number
// (the trial is 14 days) and wrong for a coach who had just paid, since a
// coach past their trial or reactivating is charged on the spot.
//
// So it reads the subscription the webhook wrote. The webhook can land a
// moment after the redirect, so it asks a few times before settling for a
// neutral line that is true in every case.
const longDate = (v) => new Date(v).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })

function messageFor(sub) {
  if (!sub) return null
  const plan = planFor(sub.billing_interval)
  if (sub.status === 'trialing') {
    return sub.trial_end
      ? `Your free trial has started. You won't be charged until ${longDate(sub.trial_end)}, and we'll email you before then.`
      : "Your free trial has started. We'll email you before it ends."
  }
  if (sub.status === 'active') {
    return plan ? `Your ${plan.name.toLowerCase()} plan is active.` : 'Your plan is active.'
  }
  return null
}

function BillingSuccess() {
  const [line, setLine] = useState(null)
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    let live = true
    async function look(attempt) {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const { data } = await supabase.from('subscriptions')
          .select('status, trial_end, billing_interval')
          .eq('coach_id', session.user.id).maybeSingle()
        const msg = messageFor(data)
        if (msg) { if (live) { setLine(msg); setSettled(true) } return }
      }
      if (attempt < 5) setTimeout(() => live && look(attempt + 1), 1500)
      else if (live) setSettled(true)
    }
    look(0)
    return () => { live = false }
  }, [])

  return (
    <div style={{ maxWidth: '400px', margin: 'var(--space-32) auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-24)', padding: 'var(--space-32) var(--space-16)', textAlign: 'center' }}>
      <div>
        <p style={{ marginBottom: 'var(--space-8)', color: 'var(--color-success)' }}><Icon name="check" size={40} /></p>
        <h1>You're all set</h1>
        <p style={{ color: 'var(--color-muted)', marginTop: 'var(--space-8)', minHeight: '3em' }} aria-live="polite">
          {line ?? (settled ? 'Checkout is complete.' : 'Confirming your plan…')}
        </p>
      </div>
      <Button onClick={() => { window.location.href = '/' }} variant="primary" fullWidth>
        Go to your clients
      </Button>
    </div>
  )
}

export default BillingSuccess
