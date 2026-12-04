# Feature backlog

Owner: PM. Ordered. One feature in build at a time; the founder alone moves a feature to `live`.

Statuses: `queued`, `in build`, `awaiting go-live`, `live`, `cut`.

Source: CalCoach review (2026-12-03). Gardnr already wins on free/no card/no client cap, compliance depth, data-drafted reports and call prep, migration, and privacy. These five close the gaps that cost us coaches. Explicitly not on this list: challenges, leaderboards and gym seats (a gym product that rewards volume of logging, not hitting targets), and an AI chat panel on every page (reports and call prep already do the useful part).

| # | Feature | Status | Spec |
|---|---------|--------|------|
| 1 | First-run guidance | awaiting go-live | [spec](first-run-guidance/spec.md) · [sign-off](first-run-guidance/signoff.md) |
| 2 | Referral tracking | in build | [spec](referral-tracking/spec.md) |
| 3 | Meal plans | queued (gated: validate in DMs first) | not yet written |
| 4 | Help pages | queued | not yet written |
| 5 | Ready-made branded posts | queued | not yet written |

## 1. First-run guidance — awaiting go-live

Distribution is the constraint, and every coach we pull in from outreach or the landing page is wasted if they sign up, look at an empty roster and leave. Today a coach who signs up alone lands on a dashboard whose empty state says "Invite by email below" and nothing else: no sense of what happens after the invite, no way to see what the client sees, no progress toward the moment the product proves itself (a client's first logged day showing up graded on the roster). The client side is better (one-question onboarding that names the coach) but ends on a diary whose empty state points at a toolbar instead of offering the action. Activation is the cheapest lever we have on the ~10 weekly-active coaches that gate billing, and it compounds with every DM we send. Smallest version: a setup checklist on the empty dashboard, a direct path to the first invite, and a one-tap first meal on the client side. No video, no product tour.

Signed off 2026-12-03, 18/18 criteria PASS. Reopened for D15 (a "Show setup steps" way back from Hide on the empty Clients page) and signed off again 2026-12-04, 22/22 PASS ([sign-off](first-run-guidance/signoff.md)). Waiting on the founder to merge and push.

## 2. Referral tracking — in build

Coaches know other coaches; a referral link turns each activated coach into a distribution channel, which is the one thing we are short of. Billing is off, so there is no reward to pay and no "first month free" to promise. What we can do now is record who invited whom (a per-coach link, attribution stored on signup, a count the referrer can see), so that when billing turns on the rewards can be granted retroactively and we already know which coaches bring others. Kept at #2 because it only pays off once first-run guidance makes referred coaches stick; a referred coach who churns at the empty roster is worth nothing.

In build on `feat/referral-tracking` (separate worktree), started while #1 awaits go-live.

## 3. Meal plans — queued, gated on validation

The most visible feature gap against CalCoach (week grid, day editor, meal slots, draft to publish, assign by week). It is also the biggest build on this list by a wide margin, and it splits the market: macro coaches will not miss it, meal-plan coaches treat its absence as a dealbreaker. It stays at #3 in the founder's order, but it does not enter build until the outreach DMs tell us what share of target coaches hand out meal plans. If that answer is not in when #2 ships, #4 goes next and this waits. Building it on a guess is the most expensive mistake available to us right now.

## 4. Help pages — queued

CalCoach has 68 articles; we need about ten, written against the questions coaches actually ask: inviting and moving a roster, setting targets and day types, reading the roster status and grades, check-ins, weekly reports and call prep, nudges, pausing a client, photos and consent, 2FA, and what a client sees. Cheap, and it reduces the founder's support load as coach count grows. First-run guidance links into these once they exist, which is why it follows rather than precedes. Not a help-centre product: static pages in the app, coach-side first.

## 5. Ready-made branded posts — queued

A coach adds their name and logo to a ready post telling their clients they are moving apps. It eases the client side of a switch (which our migration tools already handle on the data side), and every post puts Gardnr in front of the coach's followers, which is distribution we do not pay for. Last because it only helps coaches who are already switching, and the content (and its anti-AI copy pass) is a marketing job that can be done by hand for the first ten coaches before it is a feature.
