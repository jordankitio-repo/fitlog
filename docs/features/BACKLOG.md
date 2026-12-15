# Feature backlog

Owner: PM. Ordered. One feature in build at a time; the founder alone moves a feature to `live`. Exception (founder, 2026-12-04): #7 and #8 build in parallel on separate branches. Only `feat/client-setup-guide` edits this file until #8 merges.

Statuses: `queued`, `in build`, `awaiting go-live`, `live`, `cut`.

Source: CalCoach review (2026-12-03). Gardnr already wins on free/no card/no client cap, compliance depth, data-drafted reports and call prep, migration, and privacy. These five close the gaps that cost us coaches. Explicitly not on this list: challenges, leaderboards and gym seats (a gym product that rewards volume of logging, not hitting targets), and an AI chat panel on every page (reports and call prep already do the useful part).

| # | Feature | Status | Spec |
|---|---------|--------|------|
| 1 | First-run guidance | live (2026-12-04) | [spec](first-run-guidance/spec.md) · [sign-off](first-run-guidance/signoff.md) |
| 2 | Referral tracking | live (2026-12-04) | [spec](referral-tracking/spec.md) · [sign-off](referral-tracking/signoff.md) |
| 3 | Suggested meals (light meal plans) | live (2026-12-04) | [spec](meal-plans/spec.md) · [sign-off](meal-plans/signoff.md) · [research](meal-plans/research/verdict.md) |
| 4 | Help pages | queued | not yet written |
| 5 | Ready-made branded posts | queued | not yet written |
| 6 | First-week states | live (2026-12-04) | [spec](first-week-states/spec.md) · [sign-off](first-week-states/signoff.md) · [research](first-week-states/research/verdict.md) |
| 7 | Client setup guide | live (2026-12-04) | [spec](client-setup-guide/spec.md) · [sign-off](client-setup-guide/signoff.md) · [brief](../strategy/kahunas-review.md) |
| 8 | Landing features menu + flow graphics | live (2026-12-04) | [spec](landing-features-menu/spec.md) · [sign-off](landing-features-menu/signoff.md) |
| 9 | Feature pages (4 pages, two-sided animations) | live (2026-12-04) | [spec](feature-pages/spec.md) · [sign-off](feature-pages/signoff.md) |
| 10 | Data-flow: light destinations for the two landing flows | awaiting go-live | [spec](data-flow/spec.md) · [signoff](data-flow/signoff.md) |
| 11 | Reel polish (day-1 client Today, milestone copy, quiet feedback) | in build | [spec](reel-polish/spec.md) · [signoff](reel-polish/signoff.md) · [team-log](reel-polish/team-log.md) · [research](reel-polish/research/) |

Order of work: #7 and #8 rank ahead of #4 and #5 (founder, 2026-12-04, kahunas-review Q1).

## 1. First-run guidance — live

Distribution is the constraint, and every coach we pull in from outreach or the landing page is wasted if they sign up, look at an empty roster and leave. Today a coach who signs up alone lands on a dashboard whose empty state says "Invite by email below" and nothing else: no sense of what happens after the invite, no way to see what the client sees, no progress toward the moment the product proves itself (a client's first logged day showing up graded on the roster). The client side is better (one-question onboarding that names the coach) but ends on a diary whose empty state points at a toolbar instead of offering the action. Activation is the cheapest lever we have on the ~10 weekly-active coaches that gate billing, and it compounds with every DM we send. Smallest version: a setup checklist on the empty dashboard, a direct path to the first invite, and a one-tap first meal on the client side. No video, no product tour.

Signed off 2026-12-03, 18/18 criteria PASS. Reopened for D15 (a "Show setup steps" way back from Hide on the empty Clients page) and signed off again 2026-12-04, 22/22 PASS ([sign-off](first-run-guidance/signoff.md)). Live 2026-12-04 (6db81a7).

## 2. Referral tracking — live

Coaches know other coaches; a referral link turns each activated coach into a distribution channel, which is the one thing we are short of. Billing is off, so there is no reward to pay and no "first month free" to promise. What we can do now is record who invited whom (a per-coach link, attribution stored on signup), so that when billing turns on the rewards can be granted retroactively and we already know which coaches bring others. Kept at #2 because it only pays off once first-run guidance makes referred coaches stick; a referred coach who churns at the empty roster is worth nothing.

Live 2026-12-04 (1e4f8ef). Founder decisions: no reward promised, coaches see only their link (no count, no names), 30 days, most recent link wins.

## 3. Suggested meals (light meal plans) — live

The most visible feature gap against CalCoach (week grid, day editor, meal slots, draft to publish, assign by week). It is also the biggest build on this list by a wide margin, and it splits the market: macro coaches will not miss it, meal-plan coaches treat its absence as a dealbreaker. It stays at #3 in the founder's order, but it does not enter build until the outreach DMs tell us what share of target coaches hand out meal plans. If that answer is not in when #2 ships, #4 goes next and this waits. Building it on a guess is the most expensive mistake available to us right now.

Update 2026-12-04: the founder chose to build now. Team research (`research/verdict.md` on `feat/meal-plans`) recommended a light "Suggested meals" version instead of a CalCoach-style planner: coach-authored, no AI, no week grid, never called a "meal plan", client logs a suggestion in one tap, coach sees "Logged N of last 14 days". No DM question added.

## 4. Help pages — queued

CalCoach has 68 articles; we need about ten, written against the questions coaches actually ask: inviting and moving a roster, setting targets and day types, reading the roster status and grades, check-ins, weekly reports and call prep, nudges, pausing a client, photos and consent, 2FA, and what a client sees. Cheap, and it reduces the founder's support load as coach count grows. First-run guidance links into these once they exist, which is why it follows rather than precedes. Not a help-centre product: static pages in the app, coach-side first.

## 5. Ready-made branded posts — queued

A coach adds their name and logo to a ready post telling their clients they are moving apps. It eases the client side of a switch (which our migration tools already handle on the data side), and every post puts Gardnr in front of the coach's followers, which is distribution we do not pay for. Last because it only helps coaches who are already switching, and the content (and its anti-AI copy pass) is a marketing job that can be done by hand for the first ten coaches before it is a feature.

## 6. First-week states — live

From the guided-tours research (2026-12-04, founder approved): no overlay tour and no welcome video; the evidence does not show tours lift activation. The real first-session problem is that a client who joined minutes ago shows red "Never logged", counts as At risk and gets a "gone quiet" Nudge, while "No targets set ›" is hidden behind that red. Scope: a 48-hour grace state ("Joined {day}", grey, not At risk, no log Nudge); show a grade's fix even when a fix-less red outranks it; the client's "targets set" sentence only when targets exist; no check-in grade before the first period closes, plus a "check-in due" row on Today; one line telling clients their coach sees "Mark day complete". Size about one cycle.

Live 2026-12-04. Founder kept spec Q1-Q6 as built. Post-review fix: the client's Progress check-in card names the first due day while nothing is owed.

Follow-ons logged during #6 (not on this branch): (a) a migrated or coach-switching client can open locked ("Progress view paused") on day 0 because the lock baseline and four client reads include pre-join and imported logs (team-log A1); FIXED and live 2026-12-04 (lock counts from the later of last own log and join date; lock reads skip imported rows). (b) `ds-fixbtn` / `ds-sortbtn` rest colour fails text contrast; move both to `--color-muted` with the InfoTip WCAG fix (verdict rank 6, team-log D3). (c) `auto-nudge` counts imported history for never-logged-since-joining clients; needs a function deploy, low priority at ~0 migrated clients (spec Q5).

## 7. Client setup guide — live

Source: `docs/strategy/kahunas-review.md` (founder answered Q1-Q7 yes, 2026-12-04). Every client is on the web app until the App Store app ships. Nothing tells them to open the invite in Safari, add Gardnr to the home screen (where they sign in once more), or bring their history from their old app. The history import exists but is hidden in Profile › Data, and the coach can't see whether a client brought any. Scope: steps 0 Open in Safari → 1 Open your link → 2 Add to Home Screen → 3 Bring your history (optional). It goes in the invite email and on the join page, as one dismissible Today row (iOS web, not installed), and as the full guide in Profile › Data. The coach gets a figures-only "History" line. Cut: "Ask for history" button, stored install state, in-app animation. Small. No migration. One `notify-invite` deploy (founder). Runs alongside outreach, not in place of it.

## 8. Landing features menu + flow graphics — live

Live 2026-12-04. Founder decisions: Gardnr-sized Features menu (9 live items; Suggested meals hidden until its legal review); flows play only on screen and the phone itself is tap-to-pause (no button). Lighthouse download blocked; stand-in Playwright measurement in build-notes: CLS 0, LCP +0.04 s, TBT +45 ms.

Built on `feat/landing-features-menu` by its own team. Its spec lives on that branch, not here. A Gardnr-sized "Features" dropdown (about 8 live features in Spot / See why / Act, plus Switch), each jumping to a short block on the landing page. A graphic flow per workflow (a step list beside a device that acts each step out, looping), similar to the reference but not a copy. Claims stay limited to what the code does: no offline, push or "no app store" claims, and no competitor named.

## 11. Reel polish — in build (round 1 sign-off: 2 fixes asked)

Source: nine design-advice reels the founder sent (2026-12-09, `docs/team/reel-design-ideas.md`). Coach: useful, not core. Social: weak overall, but strong on two items. Most of the advice (tab bar, edge swipe, sheets, skeletons, Dynamic Type, launch splash, reduced motion, Face ID) is already in the code. What's left is small:
- a coached client's Today shows Cardio and Steps only when the coach set those targets (or the client logs them);
- the streak milestone loses its identity and loss-aversion copy and its 🔥;
- Today totals roll neutrally, about 0.2 s, never on weight;
- haptics on three moments, iOS app only;
- one more bottom sheet;
- a "Built from" figures line on AI drafts (architect permitting);
- a reel-5 cleanup audit of the coach screens and website, with the website mocks kept true.

Cut: the pricing page and paywall (decision 2026-12-03, and billing is off), confetti, coloured calorie totals, peek and shared-element motion, and email drips. No migration, no function deploy. Founder questions Q1-Q4 are in the team log.

## Parked from the 2026-12-04 review (with triggers)

Not on the ordered list. Each one comes in when its trigger fires.

- **Milestones on total days logged, not the streak** (coach lead, reel-polish C4, 2026-12-09). A missed Saturday should not cost a client a milestone. Needs a change to what `milestone-reached` counts, so a founder deploy. Trigger: reel polish live and the first coached clients past 30 days.

**Next**
- **Push notifications** (web push first). Order: message alerts, then nudges and check-in reminders, then quiet hours. Size: large, about 1.5 cycles. Trigger: a coach says clients ignore email. It goes ahead of offline logging (founder Q3). On iOS it only works once the app is on the home screen, which is one reason #7 comes first.
- **Logging without signal** (queue weigh-ins and quick-add totals, sync on reconnect). Size: large, about 2 cycles. Trigger: a client reports a lost log.

**Landing**
- **"Switch in 3 steps" section.** Plain text, worded "works from your link". Founder 2026-12-04: #8's flow graphics replace the "hold until 3 real switches" gate for flows that show features already live. A section that claims real switches still waits for 3 of them.

**From the Progress template (designer, 2026-12-12)**
- Load-error and offline notice for Progress and Today (template Q3).
- Bug: tapping a chart legend item hides that dataset; the legend should be static (Q5).
- Heatmap tooltip on touch (desktop-only today, Q7).

**iPhone app**
- **Native iOS tab bar** (founder 2026-12-15, after designer + architect verdicts). The island stays on every platform for now. The idea: a real UITabBar on iPhone only (iOS 26+), with the island everywhere else. How: a tab bar pinned to the Capacitor web view's screen plus a small in-app plugin (like HealthPlugin); React Router stays in charge, the bar only reports taps and shows the lit tab and the Coach unread count. Tabs map to SF Symbols (trend line, pencil, speech bubble, two people, person). Costs: no hide-on-scroll (the page scrolls inside the web view), every sheet, dialog, scanner and toast must hide the bar, landscape past 600px shows the desktop nav, pages that own no tab need a rule, bottom spacing needs a second value. Do a half-day look test first. Size: medium, 4-6 days. Trigger: Apple rejects the app as a website in a wrapper, or after version 1 ships, if the founder asks for it.

**Not now**
- Branded app and own domain: a coach asks.
- Menstrual cycle: a coach asks (sensitive health data).
- Calendar and payments: billing turns on.
- Full features mega menu with separate feature pages: the pages exist (#8 ships the small version).
- Client-list formats for Everfit, TrueCoach and CalCoach: one question on each setup call. Nothing gets built until two coaches need one.
- "Ask for history" button: a coach asks for it on a setup call.

**Never:** workouts, exercise analysis, labs, communities, group chats, courses, challenges, AI assistant, team hub.
