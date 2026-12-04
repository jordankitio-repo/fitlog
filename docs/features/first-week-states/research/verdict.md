# Guided tours: PM verdict

2026-12-04 · PM · branch `research/guided-tours` (not committed) · inputs: `pm.md`, `designer.md`, `marketing.md` in this folder. Code claims re-checked on main (1e4f8ef).

## Verdict (one line)

**Add something lighter, and not a tour: a small "first-week states" fix so the app stops misreporting brand-new clients, plus two copy and bug fixes. No overlay tour and no welcome video, for coaches or clients.**

## Was the first-run cut right?

Yes. The walkthrough wasn't forgotten. The first-run spec cut it on purpose (`docs/features/first-run-guidance/spec.md`, out of scope), and the research backs that call. I disagree with the founder's framing that it "hasn't been implemented": it was left out on purpose, and the evidence says leaving it out was correct.

**Facts (sources cited in the three research files):**
- The one independent controlled study (NN/g 2020, n=70, 4 simple iPhone apps) found that tutorials did not improve task success (91% vs 94%, not significant). People who saw the tutorial also rated the tasks harder (SEQ 4.92 vs 5.49, p=0.047). https://www.nngroup.com/articles/mobile-tutorials/ · https://www.nngroup.com/articles/onboarding-tutorials/ Limits: these were simple mobile apps, not a B2B dashboard.
- Tour completion falls with length, even in data from companies that sell tours. Produktly 2026 (464 companies): 1-2 steps 73%, 3-5 steps 38%, 9+ steps 8%. Auto-started tours finish 23% of the time; tours the user opens finish 69%, partly because those users already wanted them. https://produktly.com/research/saas-onboarding-benchmarks-2026 Chameleon 2024: 5-step tours finish 21.6%. https://www.chameleon.io/benchmark-report-24 **Vendor bias:** both companies sell tours, and they measure completion, not activation.
- I found no published A/B test, with a stated sample and activation definition, where adding or removing a tour changed activation. The only positive result is a vendor case study of a task-specific tutorial, not a UI tour (Smoobu, +17%). https://userpilot.com/blog/smoobu-case-study/ There is probably publication bias here: null results don't get published.
- Coach reviews of Trainerize, Everfit, TrueCoach and Coach Catalyst never mention tours. Coaches judge three things: is it simple, can clients use it, and what does it cost per client. We found no Reddit or Instagram coach quotes either way, which is a real gap.

**Inference:** CalCoach's 5-step auto-start tour would reach its last step for about 1 coach in 5. On our busiest screen, a tour tells a coach on day one that the screen needs explaining, which works against the "simple" judgement that decides trials. With about ten coaches who each get a human setup call from the founding offer, a tour's effect couldn't be measured anyway.

## The finding that matters more than tours

The designer traced what a coach sees right after the setup card. The roster misreports a brand-new client, and no tour can fix that. I re-checked each point:
- A client who joined a few minutes ago gets red "Never logged" (`src/utils/attentionLevel.js:59`) and red "No check-in" (`attentionLevel.js:92`), and is counted under At risk.
- The roster offers a "gone quiet" Nudge (`src/utils/nudgeReason.js:9`, which fires whenever `daysSinceLog === null`).
- The one useful next step, "No targets set ›", is hidden. Attention carries only the worst grade's `fix` (`attentionLevel.js:122`), and red "Never logged" has no fix.
- The client is told "Your coach has set your targets." whether or not any exist (`src/pages/Dashboard.jsx:1291`).

So the coach's first sight of a real client is an alarm, and the next action is hidden. This hits the activation moment directly, and it sits squarely in the compliance lens: a false "slipping" signal teaches the coach to ignore the very signal that is the product.

## Moments worth fixing, ranked

| # | Moment | Fix | Size | Owner |
|---|---|---|---|---|
| 1 | A coach's first client shows red, At risk and nudgeable (C1, C3) | **Grace state.** For 48h after the client joins and before their first log: grey "Joined {day}", not in At risk, no log Nudge. | S (pure utils with existing tests; `coach_clients.created_at` is already read in `clientStats.js`, architect to confirm) | PM scope, architect rule, marketing words |
| 2 | "No targets set ›" never shows for a new client (C2) | When any grade carries a `fix`, show it even if a red without a fix outranks it | S | Architect rule, designer look |
| 3 | Client told targets are set when they aren't (K2) | Show the sentence only when targets exist, with a neutral version otherwise | XS | Marketing (2 lines), engineer |
| 4 | Explanation lines on the client's Coach and Reports tabs never render (K7) | Rename `message=` to `description=` at `Coach.jsx:326`, `Reports.jsx:118`, `Reports.jsx:223` | XS, a pure bug | Engineer; can ride the next change to main, no spec needed |
| 5 | Check-in graded red before the client could have done one; clients on Today never see it's due (C8, K6) | Don't grade check-in until the first period closes. Coach panel: muted "First check-in due {day}". Today: one muted "Weekly check-in due {day} ›" row while one is due | S | PM, designer, marketing |
| 6 | InfoTip, the roster's only reading help, fails WCAG 1.4.13; the "Clients" h1 may be read aloud as 400 characters of help text | Escape to close, a bubble the pointer can move onto, help moved to `aria-describedby` (VoiceOver check) | S, one component | Engineer, designer review |
| 7 | Clients don't know the coach sees "Mark day complete" (K5) | One muted line under the button until it has been used once (derived from existing rows, no new flag) | S | Marketing words |
| 8 | Meeting prep and Weekly report give thin output on day 0; "Groundwork" is a made-up word (C9, C10) | Disable both until the first logged day, with a one-line reason; rename the section | S | Marketing, PM |

**Proposal:** bundle 1, 2, 3, 5 and 7 as one backlog item, **"First-week states"**, all keyed on "joined recently". Ship 4 now as a bug fix. Hold 6 and 8 as follow-ons unless the bundle stays small. I'm not adding this to `BACKLOG.md` until the founder says yes (open question 1).

**How we'll know, with no new tracking:** after the first ten coaches, read `activation.sql` (invite within 60 minutes, first meal within 60 minutes) and check by hand whether targets were set within 48h of the first client joining (`targets.created_at` vs `coach_clients.created_at`).

## What to avoid

- **Overlay or spotlight tours** on the dashboard or per section, for coaches or clients. There's no evidence they lift activation. They cost us WCAG 1.4.13 and 2.4.11 work, break against the fixed tab bar on phones, and silently fail whenever the roster is rebuilt.
- **An in-app welcome video.** It goes stale with every UI change: we already pulled the landing video on 2026-12-03 because it showed the old UI.
- **Tour text that interprets client data.** That breaks the no-interpretive-sentences rule for coach data cards.
- **Any hint that stacks on the client's first screen.** The client flow is already one question plus one button, and coaches judge "can my clients use it" hardest.
- **Vendor projections** ("checklists lift activation 25-40%") as justification for anything.

## Conditions that reopen tours

Reopen only if one of these happens, and even then build at most one opt-in, three-step-or-shorter "How to read this list" sheet on the one screen where coaches stall:
- (a) At least 3 of the first 10 coaches reach their first client, don't return in week 2, and say they couldn't read the roster.
- (b) A feature ships that coaches can't find on their own.
- (c) The founder hits a screen he can't explain in one sentence.

If coaches stall before inviting anyone, the next thing to bring back is **"preview as your client"** (the strongest idea the first-run spec cut), not a tour.

## Where a demo video does belong (marketing)

Re-record a short demo from the current UI: under 90 seconds, click to play, captions on, labelled "Sample client", with no price, trial or card. Use it on the landing page and cut it into 15-30 second Instagram Reels. Keep it out of the app and out of the first DM. Send a clip in a follow-up only when a coach asks to see one.

## Open questions for the founder

1. **Add "First-week states" (ranks 1, 2, 3, 5, 7) to the backlog as the next activation item, ahead of any tour?** Recommended: yes. It fixes a false alarm at the exact moment a coach first sees value.
2. **Ship the `EmptyState` prop bug (rank 4) with the next change to main, without a spec?** Recommended: yes. It's three one-word fixes.
3. **Is a 48h grace window right, or should grace end at the client's first log?** Recommended: whichever comes first. After 48h with no log, "Never logged" in red is the true signal.
4. **Did a specific screen in your own use feel like it needed a walkthrough?** If so, name it. That screen is the only scope worth a hint, and we'd check it against ranks 1-8 first.
5. **Add one question to the setup call in `docs/coach-outreach.md`: "The last time you tried a coaching app, what did you do in the first ten minutes?"** and note every question coaches ask during setup. Recommended: yes. Ten real answers settle this better than more desk research.
6. **Re-record the landing demo from the current UI (marketing owns it)?** Recommended: yes, after first-week states ship, so the video shows the corrected roster.

## Source gaps

- No independent B2B tour A/B test was found, nothing specific to coaching tools, and no CalCoach tour data (that comes only from the founder's own review).
- Some Appcues, Userpilot and Capterra figures were read from search excerpts, not the full pages.
- No coach voice on Reddit or Instagram was found.
