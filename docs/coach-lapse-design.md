# When a coach stops paying — design

> Decided 2026-11-11. Branch `feat/coach-lapse`. Dormant until `BILLING_ENABLED` is on:
> nothing here changes behaviour for a coach with no `subscriptions` row.

## The rule

**The coach loses the dashboard. The client loses nothing.** Their logging, history, targets
and device sync carry on. Gardnr never deletes data because someone stopped paying.

Market check (Nov 2026): Practice Better, CoachRx and Trainerize cut clients off when the
coach's plan ends (the client account is effectively a seat on the coach's account).
Healthie and FITR keep the client going. Gardnr clients own their accounts (solo use,
their own history import, self-serve erasure), so we follow Healthie. This also gives coaches
a reason to come back, because their clients' logs keep accruing behind the paywall.

## What happened before this change

`customer.subscription.deleted` ran `offboardCoachClients`. It ended every active
relationship, flipped each client to `solo` and emailed them "your coaching plan has ended".
A returning coach found an empty roster, even though the paywall promised
"pick up right where you and your clients left off".

## Timeline

| When | Coach | Client |
|---|---|---|
| Payment fails (`past_due`) | Full access. Billing card shows "Update card" and an email is sent (existing). | Nothing changes. |
| Subscription ends (`canceled` / `unpaid` / `incomplete_expired`) | Paywall. The "Welcome back" screen shows how many clients kept logging and how many days they logged. | Nothing changes. |
| ≥ 30 days lapsed | Same | Coach page shows an amber notice: messages and check-ins won't reach the coach for now, and logging is unaffected. They can accept another coach's invite, which ends the old link. |
| Coach pays again | Everything is back, including the days logged in between. The relationships never ended. | The notice disappears. |

## Mechanics

- **`subscriptions.lapsed_at`** is the moment the plan stopped being paid. A BEFORE trigger
  sets it the first time status enters a lapsed state and clears it when status returns to a
  paid state. Because it lives in the database, it doesn't matter which code path writes the
  status. `past_due` is paid (Stripe is still retrying). A coaching *pause* never changes the
  status, so it never lapses.
- **`coach_lapsed_since(coach)`** reads it (internal). **`coach_pause_notice_days()`** holds the 30.
- **`my_coach_paused()`** (client RPC) returns true when the caller's active coach has
  been lapsed for ≥ 30 days. A client cannot read a coach's subscription row, and should not.
- **`lapsed_coach_summary()`** (coach RPC) returns `since`, `clients` and `days_logged`, where
  `days_logged` counts distinct self-logged client days since the lapse (imports excluded,
  same as `client_last_log_dates`).
- **`accept_invitation`**: when a client is already linked to a coach who has lapsed,
  accepting another coach's invite ends that link instead of raising `already_coached`.
  The 30-day wait doesn't apply here: a client may always leave (offboard-self exists).
- **Webhook**: `subscription.deleted` records `canceled` and stops there. `offboardCoachClients`
  and its client email are deleted.
- **Jobs**: `weekly-digest` and `auto-nudge` skip lapsed coaches. A nudge that says
  "your coach noticed" from a coach who isn't looking is false, and the digest would hand
  the dashboard's value to a non-paying coach for free. Coach-invoked AI (`weekly-report`,
  `call-prep`) is already unreachable behind the paywall.

## Known limits (accepted)

- A lapsed coach keeps database-level read access to their active clients (RLS keys on the
  relationship, not on billing). The paywall is a UI gate. Getting around it means calling the
  API by hand with their own token, and it exposes nothing the client didn't agree to share with
  that coach. Revisit if billing abuse shows up.
- A coach who never returns leaves the link paused indefinitely. The client can leave at any
  time. Long-inactive coach accounts fall under the general retention policy (not built yet).
- The client notice is in-app only. Clients who'd be waiting on the coach are the ones who open the app.

## Terms change needed before billing goes live (not yet applied)

`src/pages/Terms.jsx` currently says that when a coach cancels, clients "may continue logging
independently as solo users", and that after a coach cancellation reconnection takes a new
invitation, with "No automatic reconnection". That was true of the old offboarding and is
false now. Proposed replacement for the cancellation paragraph:

> If a coach's subscription ends, client data is retained and not deleted. Clients keep their
> accounts, their coach connection and full access to their own data, and may keep logging.
> The coach's access to the service, including to client data, is suspended until the coach
> resubscribes. A client may end the connection at any time, or accept an invitation from
> another coach, which ends it.

In "Client Reconnection", remove "coach cancellation" from the list of ways a relationship ends.
Bump "Last updated". Needs the account holder's sign-off, since it's legal text.
