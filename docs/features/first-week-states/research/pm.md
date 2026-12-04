# Guided tours: PM evidence review

Date: 2026-12-03 (written for the founder question of 2026-12-04). Author: PM. Status: research only, nothing committed.
Question: was cutting CalCoach's welcome video, 5-step dashboard tour and 3-step section tours from first-run guidance right? Should any tour be added for coaches or clients?

Labels: FACT = published and cited. INFERENCE = my reading. VENDOR = published by a company that sells tours, discount it. Search was one pass per topic, and I read only excerpts of some pages; gaps are named.

## 1. Bottom line

1. The cut was right for v1, and the evidence supports it more than it contradicts it. No independent, controlled study I found shows that a product tour raises activation or retention. The only independent controlled study (NN/g, simple apps) found tutorials did not improve task success and made tasks feel harder.
2. Every tour statistic I found is vendor-published or correlational. The one positive experiment I found (Smoobu, +17%) is a vendor case study of a task-specific tutorial, not a generic tour.
3. What the data does support: short (3 steps or fewer), user-initiated, action-based guidance. That is close to what we already shipped (checklist with real actions, one "Log your first meal" button).
4. Recommendation: do not build a tour. Do not add a feature to the backlog on this evidence. Revisit only on a specific trigger (section 6), and then build a single launcher-started, 3-step-or-fewer, inline hint on the one screen where coaches stall.

## 2. Tour completion and step count

| Source | Finding | Type |
|---|---|---|
| [Chameleon 2024 report](https://www.chameleon.io/benchmark-report-24) | Average tour completion 33.5%. 5-step tours 21.6%. 3-step tours about 2x as likely to finish as 6-step. Data: ~300M interactions, Jan-Dec 2023; the report's own totals are inconsistent (15.96M vs "nearly 40M" tours started). | VENDOR, descriptive |
| [Chameleon 2019](https://www.chameleon.io/assets/chameleon-product-tour-benchmarks-report-2019.pdf) / [15M-interaction post](https://www.chameleon.io/blog/product-tour-benchmarks-highlights) | 61% average, 4-step 46% (2019). Methodology not stated; relative figures without baselines. | VENDOR |
| [Produktly 2026 benchmark](https://produktly.com/research/saas-onboarding-benchmarks-2026) | 464 companies, 15.8M interactions, medians. Completion by steps: 1-2 steps 73%, 3-5 38%, 6-8 25%, 9+ 8%. Per-company median 29% (middle half 15% to 55%). Skews small/mid SaaS. | VENDOR, but transparent method |

Facts: completion falls steadily with length, and the cliff is somewhere between 3 and 6 steps. Vendors disagree on absolute levels (30% to 61%) because definitions differ, so the shape is trustworthy and the level is not.

Inference: CalCoach's 5-step dashboard tour sits at the vendor-reported point where only about 1 in 5 to 1 in 3 starters reach the end (21.6% to 38%). Its 3-step section tours are in the better band. That alone is weak grounds to cut or keep.

Critical caveat: completing a tour is not activation. None of these reports ties completion to a downstream outcome. Chameleon's 2024 report explicitly says nothing on goal completion or retention.

## 3. User-initiated vs forced

| Source | Finding | Type |
|---|---|---|
| Produktly 2026 | User-initiated tours (90%+ manual start) 69% completion; mixed 32%; auto-started 23%. | VENDOR |
| Chameleon 2024 | Self-served tours launched from a checklist launcher 64%; "outperformed any other triggering by far". About 1 in 10 users open a launcher; 28% of those complete an item. | VENDOR |

Both vendors warn this is self-selection: someone who clicks "show me" already wants it (Produktly says switching to manual start will not triple completion). So the number measures who chooses tours, not what tours do.

Inference: the right design if we ever build one is opt-in. Only about 10% of users open a launcher, so an opt-in tour reaches a small minority, and those are the people least likely to need rescuing. A forced tour reaches everyone and is finished by about a quarter.

## 4. Do tours move activation? What independent evidence exists

- NN/g, [Kendrick 2020, "Mobile tutorials"](https://www.nngroup.com/articles/mobile-tutorials/). FACT. Between-subjects, 70 participants, 4 iPhone apps, deck-of-cards tutorials. Task success 91% (read tutorial) vs 94% (skipped), not significant. Perceived ease 4.92 vs 5.49 on a 7-point scale (p=0.047), worse for tutorial readers. Time showed no difference, and excluding tutorial reading time flatters the readers. Their advice: skip onboarding where possible, spend the effort on the UI, prefer contextual help. Limits: 4 simple apps, iOS, short tasks. Not a B2B dashboard study.
- Smoobu, [Userpilot case study](https://userpilot.com/blog/smoobu-case-study/). VENDOR. A tutorial pushing new users to connect a channel lifted channel connections 17% in the French market. It is a single case, a single task, and the vendor wrote it. It supports "guide to one real action", not "tour the UI".
- Intercom's beta claim that Product Tours got 7x the engagement of email and 6x of in-app messages ([Intercom](https://www.intercom.com/blog/announcing-product-tours/)). VENDOR, no method. It compares click engagement across channels, not outcomes.
- I found no published A/B with a null or negative tour result, and no independent retention study. Absence of a negative result is not evidence of a positive one, since vendors publish wins. This is a real gap in the literature, not a finding.

## 5. Tours vs checklists vs empty states vs "do it for real"

- Checklists. VENDOR numbers disagree wildly: Appcues says 62% completion at 3.7 steps average (2025 survey, [Appcues](https://www.appcues.com/blog/app-onboarding-statistics)); Userpilot says 19.2% average, 10.1% median across 188 customers ([Userpilot 2024](https://userpilot.com/blog/?p=197841)). Different denominators. Take it as "somewhere between 10% and 60%", with short checklists doing better.
- Chameleon says checklist-started tours are 21% more likely to complete than average (relative, no baseline). 60% of those users go on to several tasks. Self-selected again.
- Endowed progress. [Nunes and Dreze 2006, J. Consumer Research](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf): a car-wash card with 2 of 10 stamps pre-filled got customers to the reward faster than an 8-stamp blank card. FACT for the design (peer-reviewed field experiment). I could not verify the completion percentages I remembered, so I am not quoting them. INFERENCE: our card's "photo" step is often done at signup and gives that head start; it is a fair, cheap thing to keep.
- Empty states and "do it for real". I found no controlled comparison against tours. NN/g's recommendation (contextual help over a manual-style tutorial) points the same way. This is INFERENCE from NN/g plus the vendors' own pivot to "interactive walkthroughs" (Userpilot's guidance is that walkthroughs require the user to act, and it recommends A/B testing both; its claimed 72% vs 16% figure had no visible context, so I do not use it).
- Honest summary: the whole industry's evidence base is "tours get finished less than shorter things, and opt-in things get finished more". Nobody independent has shown tours change what users do next.

## 6. When tours do help (and does it apply to us)

Where the sources and reasoning agree tours can earn their keep:

1. Novel interaction paradigms. NN/g's own example is AR. Gardnr's coach screens are tables, cards and forms. Not novel.
2. Dense, many-feature B2B surfaces where the next step is not discoverable. INFERENCE, weakly sourced (vendor and practitioner opinion only). Our coach dashboard is the closest to this; the roster, status words and grades are the one thing a coach might misread. But note the product rule on interpretation: the dashboard shows figures and visuals, not takeaway prose.
3. Returning users meeting a new feature (announcements). This is a different job (what's new), not first-run.
4. Task-specific guidance toward one real action (Smoobu). We already do this with the checklist.

Does it apply? Our coach path is three steps, and the page already has one primary action. Our client path is one button. There is no feature sprawl to tour yet. Tours get more attractive as the surface grows (check-ins, reports, call prep, targets, day types), and that is the trigger to reopen.

## 7. What the competitors do and what users say

- CalCoach. Per our own spec and the 2026-12-03 review, it has a 5-minute welcome video, a 5-step dashboard tour and 3-step section tours. That comes from the founder's review of the product, not from anything I could re-verify online (web search returned nothing on CalCoach). I found no user statement that these tours drive activation or retention. Treat as unverified.
- Trainerize, Everfit, TrueCoach: review-site data ([Capterra TrueCoach](https://capterra.com/p/155784/truecoach/reviews/), [G2 comparison](https://www.g2.com/compare/everfit-vs-xplor-truecoach)). Everfit 9.4 and TrueCoach 9.5 on G2 "ease of setup". Reviewers praise "easy implementation, quick onboarding" and automations; none of the review excerpts I saw mention an in-app tour. Positive onboarding mentions are about live training and human help (TrueCoach offers live online training, webinars, docs, videos). Complaints I saw concern the client side: a Trainerize reviewer says clients, especially older or less tech-comfortable ones, found the app confusing at first; a TrueCoach reviewer found client check boxes confusing. INFERENCE: coach-tool friction clusters on the client's first screen and on integrations, not on the coach's lack of a tour. That supports our client-side "Log your first meal" button, not a tour.
- Practice Better: onboarding is a written/guided "set up in 30 minutes" page, a five-part help-centre series and a "Setup Checklist". Documentation plus checklist, again no tour evident ([setup page](https://practicebetter.io/onboarding), [help centre](https://help.practicebetter.io/hc/en-us/sections/360007046611-Practitioner-Onboarding-Guide)). I did not see its in-app first screen.
- Not found: Reddit threads or Instagram comments where coaches ask for a tour or praise one. My search tool returned none. The direct-voice gap is real; the founder's DMs to the first ten coaches are the cheaper source.

Observed: review sites give no sign that a tour is a reason coaches pick or leave these tools. Inference: lacking one is unlikely to cost us a coach, where an empty roster after signup does.

## 8. Product-lens verdict

- Does a tour help a coach spot a slipping client, see why, act? Not directly. It could teach reading the roster, but the roster reading is mostly words and grades. A help page does that more cheaply and stays current.
- Does it help a coach find, start or stay? Only at the empty-roster moment, which the checklist already covers with real actions.
- Cost: overlays on a dense roster fight the layout, break on every UI change and need a state store (seen/dismissed), possibly per device, which means a migration or localStorage again. For a team where one engineer ships everything, that upkeep is real.

## 9. Recommendation

1. Keep the cut. Do not add a tour or walkthrough to the backlog now.
2. Measure first. `activation.sql` from first-run guidance already gives signup-to-first-invite and join-to-first-meal. Read it after the first ten outreach coaches. If coaches reach the invite step and stall at "first log", the answer is a nudge or a help page, not a tour.
3. Help pages (#4 on the backlog) are the better home for "how do I read the roster". Add a link from the setup card once they exist, as the first-run spec already planned.
4. Reopen tours only if one of these is true: (a) 3 or more of the first 10 coaches reach their first client and then do not return in week 2, with DMs saying they did not understand the roster; (b) a new surface ships that is not discoverable (for example meal plans); (c) the founder's own use shows a screen he cannot explain in a sentence. If reopened, scope: opt-in only, 3 steps or fewer, anchored to one real action, one screen, no video.
5. Cheap alternative to test instead: one inline hint on the first client row that appears (a "what do these words mean?" line linking to help), shown once. It costs less than a tour and fits the no-interpretation rule if it only defines terms.

## 10. Open questions for the founder

1. Did a specific moment in your own first-run use feel like it needed a walkthrough? If so, name the screen; that is the only scope worth a hint.
2. Will you ask the first ten DM'd coaches one question ("did anything on the dashboard confuse you?")? My recommended answer: yes, it is free and it is the direct-voice evidence this review could not find.

## 11. Source quality and gaps

- Vendor bias: Chameleon, Produktly, Appcues, Userpilot, Intercom, Pendo all sell tours or in-app guidance. Their reports show who finishes tours, never what finishing causes.
- Only independent controlled source: NN/g 2020 (simple mobile apps). Peer-reviewed: Nunes and Dreze 2006 (loyalty cards, indirect).
- Not found: independent B2B tour A/B tests, retention studies, anything coach-specific, CalCoach reviews. I read only search excerpts of some pages (Appcues, Userpilot, Capterra), so figures from those are second-hand.
