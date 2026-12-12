# Reel polish: launch

Owner: marketing. Written 2026-12-09. Inputs: `research/social.md`, `research/coach.md`, `spec.md`. Skills: product-marketing, social, cold-email (DM thinking only), anti-ai-writing, dumbify.
Nothing below goes out until the build ships and the clips are filmed from the real app. Founder alone says go-live.

## One-line positioning
Your clients open Gardnr and see today's goals and one place to log. Nothing else until you turn it on.

Never say "premium", "polished" or "beautiful". Say "simple" and "your clients won't get lost".

## Landing-page change
Text: none. `landingContent.js` already claims nothing about tile visibility or feel, and billing/pricing stay out.
Check instead (engineer, after build): the client-Today phone mock (`mockKit.jsx`, `DuoFlow.jsx`, `FlowDemo.jsx`) shows only tiles its sample coach set, and no streak or identity copy. The Features menu gets no new row.
Optional, only after the build ships and the founder agrees, one More-row line for `landingContent.js`:
- `Your client's Today shows only what you set.` (fact: Cardio, Steps and Weight tiles hide for coached clients unless the coach set the target or the client logged that in the last 14 days; add the `// fact:` comment with the file when the rule exists.)

## Instagram concepts (real screens only, label "Sample client")
1. **What your client sees on day one.** 8 to 10 s screen recording: client accepts invite, lands on Today, one calorie goal, logs a meal, total settles. On-screen line: "What your client sees on day one." Caption: "Nutrition coaches: your clients won't use another app if it's confusing. This is what yours see first. Comment FOUNDING and we'll DM you." (Pillar 4. CTA as settled.)
2. **She tapped Complete Day. You see it now.** 10 s split: client taps Mark day complete and the total settles; then the coach roster row updates. No confetti, no colour on the calorie number. Caption: "Between check-ins, the day lands on your screen the moment your client finishes it." (Pillar 3.)
3. Not planned: any "we made it premium" or before/after polish post (it's about us, not the coach's week).

## DM angle
Lead with the objection coaches raise, as a question about their past, not a pitch. Sent by hand from the Gardnr Instagram.

> Hi [name]! My name is Jordan and I'm from the Gardnr team. When you bring a new client onto an app, what do they usually get stuck on in the first week?
>
> We're building Gardnr so a new client sees only today's goals and a place to log, and you turn on the rest. I'd love to hear how that sits with how you coach. Up for a quick 15-minute chat? No pressure if the timing's not right.
>
> -Jordan, Gardnr team

Follow-up only if they reply with a pain: link the day-one clip. No price, trial or card.

## Help article: What your client sees on Today
**What your client sees on Today**

Your client opens Today and sees their calories and macros for the day and a place to log food.

Cardio, Steps and Weight show up when you set a target for them. Set a cardio, steps or weight goal on the client's plan and the tile appears the next time they open Today. If your client has logged cardio, steps or a weigh-in in the last 14 days, including steps from Apple Health, the tile shows too.

When a tile is hidden, your client can still log from the links under their tiles: "Log a workout", "Log steps" and "Log weight".

When your client marks the day complete, you see it on your roster. A check-in they send lands in your check-in queue.

Clients who aren't coached see every tile.

(Claim check: tile rule and link exist only after the build; do not publish before.)
