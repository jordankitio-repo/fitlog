# Reel polish: coaching-practice relevance (coach lead, 2026-12-09)

## Verdict: useful (not core)

None of the nine reels fixes a problem coaches lose clients over. Coaches don't switch tools because the numbers roll. But three things in them do touch compliance, and they're worth doing:

1. **Keep the client's Today screen small** (reel 9). Logging is the part people stop doing first. Fewer things to read means fewer reasons to stop.
2. **Quiet, quick confirmation on the two things a client does for their coach** (marking the day complete and sending a check-in), plus no loading flash on Today (reels 2, 4). It makes logging feel finished, not ignored.
3. **Show what an AI draft was built from** (reel 3, changed). Coaches already distrust drafted replies. Steps that are real and checkable earn trust. Fake "Thinking…" steps don't.

Two things are a practice risk, and a current screen already breaks the rule:
- **Celebrations about eating.** The current streak-milestone card uses identity and loss-aversion copy ("This is who you are now", "You've changed your life", "Log today to keep it" under 🔥). Keep the milestone because it's rare, but change the wording (see R2.7).
- **Colour or motion on the calorie number** (reel 8 gradient total). Drop it.

Pricing and paywall (reels 6 and 7) aren't a coaching-practice question. Hand them to the CMO and PM. My only note: no "cancel anytime / no card needed / 7 free days" while billing is off.

## The workflow this touches

**Client, many times a day (most-touched surface).** They open the app between meals and go to Today. They search or scan a food, add it, see the total move against today's goal and close the app. That takes 20-60 s, one-handed, often in a queue or at a desk. At the end of the day they may mark the day complete; their coach sees it. Once a week or every two weeks they fill in a check-in. Anything that slows the add or adds reading here costs compliance.

**Coach, weekly on check-in day (Sunday/Monday batch, desktop).** They open the roster, scan for who slipped, open each client record, read the figures, then write the check-in reply (text, Loom or voice). Motion that loops, badges that mean nothing and cards inside cards all slow that scan across 20-50 clients. Most reel advice for the coach side is "calm the screen down", which already matches our design system.

**How often:** client logging is daily, 3-6 times. Day-complete is daily for engaged clients. Check-in is weekly or every two weeks. The coach roster scan is weekly in a batch, with quick daily glances.

## Evidence

- **Logging falls off fast and early.** In a secondary analysis of two 6-month trials, fewer than half of participants were still self-monitoring by week 10 on every adherence measure used. Evidence-based. PubMed 31155473 (2019), read 2026-12-09.
- **Calorie-app use drops sharply by week 12.** MyFitnessPal fell from 5.4 to 1.4 days a week between weeks 4 and 12. Evidence-based (scoping review, not systematic). JMIR mHealth 2026;e64139, read 2026-12-09.
- **Burden drives the drop.** Logging is labour-intensive, and lighter logging may support weight loss as well as full logging. Evidence-based. Raber et al. 2021, Public Health Nutrition, doi 10.1017/S136898002100358X, read 2026-12-09. This supports reel 9 (show less on day 1) more than any of the motion advice.
- **Streaks and badges help some people and harm others.** The AP story (June 2026) quotes an ED specialist: game features keep users chasing goals, and the shame after a miss can feed binge eating. One user said a missed-meal reminder felt like scolding. Observed (journalism and expert opinion, not trials). abcnews.com, 30 Jun 2026.
- **Labour illusion.** Buell & Norton (2011, Management Science) found that people valued a service more when they could see the work being done. Evidence-based, from memory, not re-read today. Note: their effect depends on the work being real. The reel's own claim ("metrics prove it") is about Reel views, not app retention. Observed, low weight.
- **Coaches distrust drafted replies that look inflated** (team discovery 2026-12-05: "~94% adherence" beside Calories 4/7). Observed.
- **What the code already does (checked 2026-12-09):**
  - Reduced motion is handled app-wide (`src/utils/motion.js`, `index.css`, with a system/reduced/full override).
  - A Skeleton component exists (`src/components/Skeleton.jsx`).
  - The biometric lock exists (`src/utils/biometrics.js`, `useSessionPolicy`).
  - ActionSheet exists.
  - No haptics plugin is installed (`package.json` has only core, ios and splash-screen).
  - Milestone card: `src/pages/Dashboard.jsx:1134-1166`, with the streak sub-line at `:235`.
  - First-week grace is in `src/utils/firstWeek.js`.
  - AI is used in weekly-report, call-prep and nutrition-coach. Food search is not AI.
  - There is no public pricing page. The landing page shows the founding offer only (`landingContent.js`).

## Item by item (keep / adapt / drop, coaching lens only; look and flow belong to the designer)

### R1 Native feel (client phone)
| # | Call | Why |
|---|---|---|
| 1 Tab bar | Keep | Clients live on the phone. Familiar means quicker logging. |
| 2 Back chevron + edge swipe | Keep | Lower friction in the add-food path. |
| 3 Bottom sheets | Keep | Thumb reach while one-handed. Check it works with the keyboard open on food search. ActionSheet already exists. |
| 4 Anchored menus | Keep (low) | Neutral for practice. |
| 5 Grouped settings list | Keep (low) | Settings is a rare visit. It's polish, not compliance. |
| 6 One icon set, no emoji | Keep | See R2.7 for the one emoji I'd also drop. |

### R2 Motion and feedback
| # | Call | Why |
|---|---|---|
| 1 Rolling numbers | Adapt | Fine on roster counts and on Today totals vs goal. It must stay neutral: about 0.2 s, no colour flash, no over/under colour, and a plain swap under reduced motion. Never on body weight (the weight change stays grey; no drama on the scale). |
| 2 Icons react on tap | Keep | A small check on "added" and "day complete" tells the client it worked. |
| 3 Show where things went | Drop | It adds no value to logging and costs time in a web view. |
| 4 Hold to peek | Drop | Coaches work on desktop on check-in day. Clients won't find it. |
| 5 Shared-element transitions | Drop | Polish with no compliance link, and costly in Capacitor. |
| 6 Haptics on key moments only | Adapt | Only on day complete, check-in sent, and errors. None on each food add, which happens 3-6 times a day. Needs a plugin (none installed); the architect sizes it. Respect the OS setting. |
| 7 Celebration scaled to rarity | Adapt | Keep one quiet milestone. No confetti for eating. See the rewrite below. |

**R2.7 milestone rewrite (PM, designer, marketing):**
- Celebrate the behaviour ("30 days logged"), not identity ("This is who you are now"). Drop "You've changed your life".
- Drop "Log today to keep it" (`Dashboard.jsx:236`). It's loss-aversion on a food streak.
- Drop the 🔥 (reel 5 says no emoji; the design system's exception was granted before the ED risk was weighed).
- No full-screen takeover or confetti.

Risk if left: the AP 2026 piece describes this exact pattern feeding shame after a miss, and our client loses their streak publicly to themselves on the day they most need to come back. This ties to the earlier lock-state flag (discoveries 2026-12-05).

### R3 Labour illusion
Adapt, coach side only. When the AI weekly-report draft or call-prep loads, show the real inputs it used: "Built from 6 of 7 days logged, check-in 8 Dec, 2 weigh-ins".
- No fake "Thinking… Searching…" steps and no added delay.
- No source favicons (we don't search the web).
- No interpretation on data cards (founder rule). This is a label on the draft, not a takeaway.

Client side: drop. Food search isn't estimation, so a skeleton is enough.

### R4 Premium details
| Item | Call | Why |
|---|---|---|
| Skeleton, not spinner | Keep | It already exists. Use it on Today and the roster. |
| One big celebration | Adapt | Same rule as R2.7. |
| Ambient background | Drop | Distracting, and costs battery on a logging app. |
| Button shrinks on press | Keep (low) | Neutral. |
| Face ID lock | Already shipped | Health data. Keep it visible in settings. |
| No white flash at launch | Keep | First impression for a client the coach just invited. |
| Largest Dynamic Type | Keep | Clients range from 18 to 60+ and log at arm's length. |
| Icon at 60pt + dark/tinted | Keep (low) | — |

### R5 Dashboard fixes (coach)
Keep all seven. Each one speeds up the check-in-day scan. "Delete badges that don't mean anything" also matches the status rule: plain coloured text, no pills.

### R6 Paywall and R7 Pricing page
Not relevant to coaching practice; the CMO and PM own these. Practice and rule notes:
- Clients must never see either.
- The coach paywall (`CoachPaywall.jsx`) is copy and layout only.
- Billing is off: no trial, no "No card needed", no price promise in public (decision 2026-12-03).
- "Show the 3 things they pay for" is a good rule. From coaching, the three are: see who's slipping, see why, check-ins in one place.

### R8 Gradient calorie total, shimmer
- Shimmer: keep, as a skeleton.
- Gradient or colour on the calorie total: **drop**. It puts emotional emphasis on the eating number, which is the "red for eating" family of mistakes.
- "Collect 10 designs a day": not a team decision.

### R9 Progressive disclosure
**Keep. This is the one closest to core.**
- **Client day 1:** Today shows logging against today's goals and nothing else the coach hasn't turned on. Make it the coach's choice where it can be (the coach decides if a client tracks cardio, measurements or photos), not a client "Power Features" toggle. Clients shouldn't have to configure their own coaching.
- **Coach day 1:** the roster and who's slipping. Day plans, import and target history are found when needed.
- **Discovery fix:** for coaches, a short email sequence is fine. For clients, at most ONE prompt, in the coach's name. No email drip to clients (they already get the coach's messages; more is burden).
- **Check the code before calling a gap.** `firstWeek.js` already handles grace and the day-complete hint. The designer should audit what day-1 Today actually renders before anyone specs a change.

## Client burden and practice risks
- **More taps or reading on Today:** any polish that slows the add path is a net loss. Measure each change by time-to-log.
- **ED-risky mechanics:** streak loss-aversion, identity praise, confetti on food, coloured calorie totals. None should ship. The milestone copy needs fixing even if nothing else here ships.
- **Fake AI work:** made-up steps or delays break trust once a coach spots them, and coaches compare drafts with figures (see 2026-12-05).
- **Scope creep:** none of this is medical. Haptics and Face ID raise no health-data issue. Sending an AI draft's inputs to the client side would; keep it coach-only.

## What would change my mind
- Setup-call coaches saying clients complain the app "feels cheap" or "slow". That would lift R1 and R4 to core.
- Trial Reels or DMs showing coaches pick tools on feel. That's the social strategist's call.
- Client feedback that milestones keep them logging. I'd still keep the copy behaviour-based.

Skills used: customer-research approach (evidence labelling), grilling on own verdict (inline). Web sources read 2026-12-09.
