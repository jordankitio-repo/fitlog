# Coach plan page — design

> 2026-11-11, branch `feat/payment-page`. `src/components/CoachPaywall.jsx`. Renders only while
> `BILLING_ENABLED` is on, so nothing here is visible in production yet.

## Research it rests on

- **Default to the longest plan, listed first** (RevenueCat, Superwall, Lazyweb's corpus of documented paywalls).
- **Give savings as specific numbers, and show the per-month equivalent** so plans compare at a
  glance. Always show the billed total next to it.
- **Explain the trial instead of listing features.** Blinkist's "how your trial works" timeline
  (today / reminder / charge) is reported by third parties to have raised trial starts by about 23%
  and cut complaints by about 55%. The reminder has to be real: `stripe-webhook` now emails on
  `customer.subscription.trial_will_end`, which Stripe sends 3 days before the charge.
- **Pin the button on phones.** The old page put three tall cards on the first screen and the button
  below the fold.

## What changed

| | Before | After |
|---|---|---|
| Plans | 3 tall cards, monthly first, badges "Save 10%" / "2 months free" | 3 radio rows, annual first, "$41/mo · Billed $490 yearly · Save $98" |
| Trial | One reassurance line | Dated 3-step timeline (trial state only) |
| Button | Inline at the end | Pinned to the bottom of the screen; says what happens to the card ("No charge today…" / "$490 today, then renews yearly") |
| "No trial remaining" dialog | Extra confirm before checkout | Removed: the button already states the charge, and Stripe checkout is the confirmation step |
| Phone | Card inside the page with 20px gutters | The card becomes the page |
| Desktop (1024px and up) | The phone column, centred in an empty window, taller than a laptop screen | Two columns, checkout-style: what you get on the left, plans and button on the right; fits 1512×982 without scrolling |
| Type | Weights 700/800, hover lift | Design-system ramp (500/600), no lift |

## Fixes found while checking it

- `crypto.randomUUID()` threw before the try block on non-https pages, leaving the button spinning
  forever with no error. The call moved inside the try, and `src/utils/requestId.js` adds a fallback.
  The Billing card's two calls use the same helper.
- The final payment-failed email said "your clients will lose access". Since coach-lapse that's
  false; it now says the coach loses the dashboard and clients keep logging.

## Checked (screenshots in the session)

Phone (iPhone Safari): trial, trial used, lapsed, error, plan switch, scrolled to bottom, light and
dark. Desktop (WebKit 1512×982): trial with error, trial used, lapsed in dark. Not checked:
real Stripe checkout (the edge runtime was off locally) and the trial-ending email itself (no
Resend key locally).

## Before going live

- In the Stripe webhook endpoint settings, enable `customer.subscription.trial_will_end`.
  Without it, the timeline's reminder email never goes out.
- Deploy `stripe-webhook`.
