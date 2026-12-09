# Reel polish: marketability (social strategist)

Written 2026-12-09. Input: `docs/team/reel-design-ideas.md` (9 reels), `docs/strategy/social-growth.md`, `docs/team/decisions.md`, and a read of the code (paths below). Skills used: `social`, `content-strategy`, `customer-research` (light), `anti-ai-writing`, `dumbify`.

Evidence labels: **Observed** (dated, sourced), **Inferred** (my reasoning), **Trend** (early, unproven).

## Verdict: weak overall, with two items that are strong

Polish on its own sells nothing to a nutrition coach. No coach DMs "FOUNDING" because a number rolls. Coaches buy because they see a client slipping sooner and spend fewer hours on check-ins. So most of the 9 reels are hygiene: worth doing for trust once someone is already looking, not worth a post. (Inferred.)

Two items do give us something to show and say:

1. **Progressive disclosure on the client's first day (reel 9). Strong.** It answers the objection coaches actually raise: "my clients won't use another app / already use MFP" (coach lead, discoveries 2026-12-05). A 10-second clip of a new client's Today screen with only today's goals and one log button says "your clients won't get lost" without a single claim. Coaches told review sites the client app has to be easy to find your way around, and they named a messy interface as a reason they left another tool (Capterra reviews of two coaching apps, read 2026-12-09; self-selected reviews, Observed).
2. **Quiet feedback on Complete Day: rolling totals, one check, one rare celebration (reels 2, 4). Strong as a clip, weak as a pitch.** It's the best-looking 7 seconds the app could give us for pillar 3 ("What they say vs what the log says"): the client taps Complete Day, the day total settles, the coach's roster updates. The motion is what stops the thumb. The coach's reason to care is that the day is now on the coach's screen.

Everything else (tab bar, back chevron, sheets, grouped lists, icons, concentric radius, no looping animation) is **none** for marketing. Keep or drop it on the designer's and coach's grounds, not mine.

**Pricing and paywall reels (6, 7): none, and a conflict.** The settled decision (2026-12-03) is no price, trial or card in public. `src/pages/landingContent.js:240` already has no pricing section on purpose. A public pricing page built from reel 7 (prices, "Save 20%", "Start 14-day trial", "No card needed") would break that. The only public offer is the founding wording plus the DM "FOUNDING" CTA. If anyone specs a pricing layout, it stays inside the signed-in coach billing screen, billing off, and never on the marketing site.

## Item by item

| Reel / item | Marketing value | Coach pain it touches (coaches' words where we have them) | 10-second clip? | Brings in or activates? |
|---|---|---|---|---|
| 9 Progressive disclosure, client day 1 | **strong** | "my clients won't use another app" (coach lead, 2026-12-05) | Yes: new client's Today, one goal set, one log | Brings in (objection killer) and activates (client logs on day 1, so the coach sees data in week 1) |
| 9 Progressive disclosure, coach day 1 | weak | Bloated tools (ICP note: "tired of bloated tools") | Hard: an empty roster is not a story | Activates: fewer coaches stall in setup. Needs the email/prompt half or features go unfound |
| 2/4 Rolling numbers + one quiet check | **strong** as a clip | None directly | Yes: Complete Day, total settles, roster row changes | Neither alone; helps the pillar-3 Reel stop the scroll |
| 2/4 One big celebration for a rare moment | weak | Clients going quiet after week 2 (coach lead, practitioner consensus) | Yes, but confetti reads "consumer diet app" | Risky: celebration posts pull dieters, not coaches (social-growth.md, pillar rule). Show it only inside a coach-facing clip |
| 3/8 Show the work / shimmer while calculating | none now | Coaches distrust auto-drafted replies (discoveries 2026-12-05) | Only if the steps are real | Only for a real estimation feature. Faking steps would be a false claim in a clip |
| 4 Skeleton instead of spinner | none | none | No | No |
| 1 Native tab bar, back, sheets, menus, grouped lists, icons | none | none (coaches don't say "native") | No | Possibly a small trust bump on App Store screenshots (Inferred) |
| 5 Dashboard cleanups (no gradient, no meaningless badges, flat cards) | none | none | No | No. Already mostly the house style (status as plain text, no pills) |
| 2 Hold to peek, card grows into next screen | weak | "Who needs you today" pillar | Yes, a tap from roster row into the client reads well on screen | Neither; nice framing for pillar 1 clips |
| 2/4 Haptics on key moments | none | none | Can't be filmed | No |
| 6 Paywall, 7 Pricing page | none | n/a | Not allowed in public | n/a. See conflict above |
| 8 "1M views vs 2K" | none as product | n/a | n/a | The "metric" is Reel views, not app retention. Don't use it as evidence for building anything (Observed, in the reel's own claim) |

## Competitor angle

- I found no dated 2026 evidence that the big coaching-app accounts post product-polish or "how it feels" Reels. Their visible Instagram output is coach business advice and marketing guides (Trainerize blog and IG guides, read 2026-12-09). (Observed, light check; live accounts not reviewed this pass.)
- Opening: "simple for your clients on day one" is a claim we can show on screen and they can't easily show, because their client apps carry workouts, payments, programs and more. We never name them (settled 2026-12-03). We show our screen and let the coach compare. (Inferred.)
- Don't market "premium". It reads as expensive to a price-sensitive coach with under 50 clients. Say "simple" and "your clients won't get lost". (Inferred.)

## Platform context (dated)

- Sends per reach, watch time and likes per reach are the Reels signals Mosseri has named most. Coverage is secondary; I found no primary post in this pass (Search Engine Journal, uppbeat, socialync, read 2026-12-09; Observed, secondary). So what: a clip a coach would send to a coach friend ("this is what my clients would see") beats a pretty animation. The day-1 client clip fits that. The odometer alone doesn't.
- Original, real content is favoured and unlabelled realistic AI loses reach (discoveries 2026-12-05). So what: film these from the real app once built. No mocked or AI-made motion.

## What this means for the spec (my asks, ranked)

1. Keep **client day-1 progressive disclosure** (reel 9). It's the only item that brings coaches in. Pair it with the discoverability half: a short onboarding email sequence and at most one in-app prompt. Marketing owns the words.
2. Keep **Complete Day feedback**: roll the totals (about 0.2 s), one quiet check, reduced-motion respected (`src/utils/motion.js` already damps motion globally). Keep the existing streak milestones (`src/pages/Dashboard.jsx:353`) as the only "big" moment and don't add confetti. Grading words stay off client screens (decisions 2026-12-06).
3. Drop public pricing/paywall work. Settled decision; no new evidence.
4. The rest is the designer's call. I have no marketing objection to any of it.

## Content this unlocks (after build, from real screens only)

- **Reel, pillar 4 ("Moving clients over"):** on-screen line "What your client sees on day one." Screen-record: client accepts invite, lands on Today, one goal ring, logs a meal. 8 to 10 s. Label "Sample client". Caption starts "Nutrition coaches: your clients won't use another app if it's confusing." CTA as settled.
- **Reel, pillar 3:** "She tapped Complete Day. You see it now." Split: client Complete Day (total settles), then the coach roster row updates. 10 s.
- Not planned: any "we made it premium" or before/after polish post. It's about us, not the coach's week. That's the trap the launch grid fell into (social-growth.md §1).

## What would change my mind

- If 3 of the next 5 setup calls raise "my clients will find it confusing" unprompted, the day-1 item goes from strong to the top of the content calendar.
- If a coach DM or comment mentions how the app feels (smooth, clunky), polish moves from none to weak and I'll log it in `docs/team/feedback.md`.

## Sources (read 2026-12-09)

- Search Engine Journal, "Instagram algorithm shift: why sends matter more than ever": https://www.searchenginejournal.com/instagram-algorithm-shift-why-sends-matter-more-than-ever/521389/
- uppbeat, "What's working on Instagram right now? Carousels and sends, says Adam Mosseri": https://uppbeat.io/blog/creator-news/whats-working-on-instagram-right-now-carousels-and-sends-says-adam-mosseri
- socialync, "Adam Mosseri on shares": https://www.socialync.io/blog/adam-mosseri-shares-instagram-algorithm-2026.md
- Capterra reviews of two coaching apps (switchers describing a messy layout; clients finding things easily): https://www.capterra.com/p/140262/Trainerize/reviews/ and https://capterra.com/p/202837/Everfit/reviews/ (internal evidence only; never cited publicly)
- Trainerize IG marketing guides: https://www.trainerize.com/blog/instagram-marketing-for-fitness/
