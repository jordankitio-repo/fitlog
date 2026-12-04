# Meal plans: positioning and acquisition research (marketing)

Date: 2026-12-03. Owner: marketing architect.
Question from the founder: "Does it cost us anything to build meal plans? Most coaches suggest meals; it's good to have even if they don't use it."

Facts are marked **[fact]** with a source. Inference is marked **[inference]**. Most public sources on this topic are vendor blogs selling meal-plan tools, so I note when a source has a stake.

---

## Verdict (marketing view)

Yes, it costs us, and not only build time. "Good to have even if they don't use it" is true for a **comparison-page checkbox**, but that checkbox is worth little to us right now. A full CalCoach-style meal planner would:

1. **Blur the one-line pitch.** "See who's slipping before they go quiet" is a tracking promise. A meal planner moves us into the Trainerize / Everfit / ProMealPlan comparison, where buyers judge recipe libraries, PDFs, grocery lists and AI generation. We would lose that comparison for a long time.
2. **Push coaches toward a legal grey zone.** In licensure states, a non-RD writing an individualized meal plan can count as practicing dietetics. Our core users are mostly non-RD coaches. We should not market a tool whose main use is the risky thing.
3. **Not win signups from the coaches we target.** For macro coaches it is noise. For meal-plan coaches, a first version would be thinner than what they already complain about in Trainerize and Everfit.

**What I would back instead:** a small "suggested meals" feature built on what already exists (saved meals, favourites, day types). The coach pins a few saved meals to a client's day type. The client logs one with a tap. Gardnr then shows whether the client ate what was suggested, next to the per-day grade. That feeds "see who's slipping" instead of competing with it. It also uses safer words ("suggested", "sample day") than "meal plan".

Until the DMs say otherwise, meal plans should not appear on the landing page as a headline feature.

---

## 1. Does "meal plans" show up in how small coaches choose software?

**On comparison and "best software" pages: yes, as a checklist row.**
- [fact] Vendor roundups for "best nutrition software for coaches" treat native meal-plan building as a standard row, and advise coaches whose service is nutrition-first to look for it. Sources: FitBudd roundup (vendor) https://www.fitbudd.com/insights/best-nutrition-meal-planning-software-for-coaches ; Everfit blog (vendor) https://blog.everfit.io/top-nutrition-coaching-platforms ; Exercise.com (vendor) https://exercise.com/grow/best-nutrition-software-for-personal-trainers ; Feastgood ranking https://feastgood.com/?p=44217
- [fact] The same roundups split the market: "If you mainly track macros, a simpler app plus a coaching platform may be enough." TrueCoach is described as having no native meal-plan builder and relying on MyFitnessPal for macros. Source: as above, plus Trainerize's own blog on macro tracking vs nutrition coaching https://www.trainerize.com/blog/macro-tracking-vs-nutrition-coaching/
- [fact] Incumbents sell meal planning as a paid add-on, not a core: Trainerize's Advanced Nutrition add-on is reported at $20 to $45/month, Everfit's at about $33 to $39/month. Source (competitor content, treat with care): https://www.promealplan.com/en/blog/trainerize-review-2026 and https://www.promealplan.com/en/blog/everfit-review-2026
- [inference] When the big platforms make it a separate charge, it signals that a large share of their coaches don't pay for it. That fits "a checklist item, not a core reason to buy".

**In what coaches say about their own practice: mixed, leaning away from rigid plans.**
- [fact] r/personaltraining thread "does everyone give their clients macros": one commenter includes sample meal plans "for their interest, not as a prescription"; another says almost nobody follows detailed meal plans, but most follow clear guidelines. https://redlib.hyperreal.coffee/r/personaltraining/comments/1jio4fi/does_everyone_give_there_clients_macros/mjha38s/?context=3 (one thread, anecdotal)
- [fact] Many small coaches sell "no rigid meal plan" as a benefit on their own pages ("living off a meal plan does not create those flexible habits"). Examples: https://frontporchnutrition.squarespace.com/faq , https://flexfoodlife.squarespace.com/nutrition-coaching , https://kate-lyman.squarespace.com/coaching
- [fact] Others do sell meal plans as products (e.g. a Stan Store "one-month meal plan with biweekly check-ins"): https://stan.store/CoachMari/p/one-month-meal-plan-with-biweekly-coach-checkins
- [fact] Our own prospect list (outreach/coach-list.csv, 10 coaches, none messaged yet): 0 of 10 bios mention meal plans. Bios lean on "food freedom", "eat more", "fuel". Tiny sample, bio text only, so this is a weak signal, not an answer.
- [inference] The founder is right that most coaches *suggest* meals. Far fewer *build and assign a weekly plan*. Those are different features, and only the second is what CalCoach ships.

**On the competitor we compare against.**
- [fact] CalCoach's App Store listing leads with chat-based food logging and feedback. Meal plans only appear in a release note ("fixed meal plans disappearing"). https://apps.apple.com/app/id6758350996
- [inference] CalCoach itself does not use meal plans as its acquisition hook. Matching them on it would not take away their pitch.

## 2. Help or blur "see who's slipping before they go quiet"?

- [inference] **A full planner blurs it.** The landing page, IG grid and DM angle all sell one job: spot the client who is slipping and act. A week grid with six meal slots, drafts, publishing and AI generation is a planning job. It invites "so is Gardnr like Trainerize?" and the answer we would have to give is "a smaller one".
- [inference] **A compliance-linked version helps.** If suggested meals turn into a data point ("ate the suggested lunch 2 of 5 days"), the feature backs the core promise. That gives us a true claim nobody in the roundups makes: the plan is graded against what the client actually ate. Only claim it if the build really does this.
- [fact] Our verified-claims rules (src/pages/landingContent.js) say no claim reaches the page until the code does it. Any meal-plan line waits for ship.

## 3. Signup trigger, checklist item, or noise?

| Coach type | What meal plans are to them | Evidence |
|---|---|---|
| Macro / flexible / habit coach (our core) | Noise, sometimes a negative ("we don't do meal plans") | Coach pages above; Reddit thread |
| Hybrid coach who shares sample days | Checklist item. Nice to see, does not decide signup | Reddit "for their interest" comment; vendor roundups |
| Meal-plan coach (sells plans, often RD) | Dealbreaker if missing, but the bar is high (library, swaps, PDF, grocery list) | Trainerize/Everfit complaints below |

- [inference] For the coaches we are messaging, it is mostly a checklist item. It is a real signup trigger only for meal-plan coaches, and a v1 would not clear their bar.
- [inference] "Good to have even if unused" has a cost on our side too: every feature we list is one more thing a confused new coach has to skip on first run, and one more line on a landing page built around a single promise.

## 4. What do competitors' meal-plan users complain about?

These are the things a meal-plan coach would compare us on.

- **Auto-generated plans are unrealistic; clients don't follow them.** Coaches say generated meals are too complicated, so they write PDFs instead. https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/48509438-please-make-a-functional-meal-planner ("not made a good first impression. This isn't a meal plan.") ; https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/50561628-automatic-meal-plans-need-diversity
- **Coaches want their own meals in the planner, not the vendor's.** https://ideas.abcfitness.com/forums/167887-coach-trainer-trainerize/suggestions/45173332-allow-trainers-to-enter-own-meals-into-the-smart-m
- **Swaps.** Coaches ask for a swap button with similar calories/macros; Trainerize answered with a "Flexible Meal Planner" where clients swap within the coach's targets. https://www.trainerize.com/blog/trainerize-update-flexible-meal-planner-coach-nutrition-your-way/
- **Recipes, grocery lists.** https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/38427025-built-in-meal-plan-generator-builder-that-gives-me
- **PDF / branded output and printing.** Reported for both Trainerize and Everfit (competitor-written reviews): https://www.promealplan.com/en/blog/trainerize-review-2026 , https://www.promealplan.com/en/blog/everfit-review-2026
- **Price of the add-on.** Everfit reviewers say the paid nutrition add-on "does not cover enough for what you get". https://www.capterra.com/p/202837/Everfit/reviews/
- **Positives exist.** Some Everfit reviewers say the meal planning is a highlight and "clients absolutely love it". https://www.capterra.com/p/202837/Everfit/reviews/

- [inference] Two of these work in our favour: "coaches want their own meals" and "clients don't follow generated plans". Gardnr already has saved meals and real logs. A suggested-meals feature built from the coach's own saved meals, with adherence shown, answers both without a recipe library or AI generation.

## 5. Legal and claims risk (marketing exposure)

- [fact] NASM: "in most circumstances, anyone other than a Registered Dietitian (RD) or a licensed physician, is not legally allowed to prescribe meal plans." https://blog.nasm.org/nutrition/offering-nutrition-advice
- [fact] AFPA: about 19 states license nutrition with a defined scope; a meal plan tailored to one person's tastes is out of scope for non-licensees, while a plan from a book or article can be shared. https://info.afpafitness.com/hubfs/AFPA%20State%20Nutrition%20Practice.pdf
- [fact] Precision Nutrition: in some states giving a meal plan counts as "prescribing"; behaviour-based coaching does not. https://www.precisionnutrition.com/?p=63963
- [fact] IDEA takes a looser view for plans based on federal dietary guidelines. https://www.ideafit.com/scope-of-practice
- [inference] We are a software vendor, so the legal duty is the coach's. But if our IG and landing say "build custom meal plans for every client", we are marketing the exact act these bodies warn non-RDs about, to an audience that is mostly non-RD. Copy should say "suggested meals" or "sample days", never "prescribe" or "custom meal plan". Flag for the PM and architect, not legal advice; a lawyer should look before any meal-plan marketing.

## 6. What to ask in the DMs (cheap validation)

One question added to the existing outreach, from the Gardnr IG, signed with the founder's first name:

> "Quick one: do you send clients meal plans, sample days, or just targets? Trying to build the right thing."

Count answers in three buckets (plans / sample days / targets only). If "plans" is under about a third of replies, the small suggested-meals version is the most we should build.

## 7. If it does get built: positioning guardrails

- Name: "Suggested meals" (or "Sample days"). Not "Meal plans".
- One-line positioning if the compliance link ships: "Suggest meals from your own saved meals, then see who actually ate them."
- No landing hero change. At most one feature-list line, added only after the code does it.
- Never claim: AI-generated plans, recipes, grocery lists, PDFs, or anything implying the coach is prescribing.

## Sources

- https://www.fitbudd.com/insights/best-nutrition-meal-planning-software-for-coaches
- https://blog.everfit.io/top-nutrition-coaching-platforms
- https://exercise.com/grow/best-nutrition-software-for-personal-trainers
- https://feastgood.com/?p=44217
- https://www.trainerize.com/blog/macro-tracking-vs-nutrition-coaching/
- https://www.trainerize.com/blog/trainerize-update-flexible-meal-planner-coach-nutrition-your-way/
- https://www.promealplan.com/en/blog/trainerize-review-2026
- https://www.promealplan.com/en/blog/everfit-review-2026
- https://www.capterra.com/p/202837/Everfit/reviews/
- https://www.capterra.com/p/140262/Trainerize/reviews/
- https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/48509438-please-make-a-functional-meal-planner
- https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/50561628-automatic-meal-plans-need-diversity
- https://ideas.abcfitness.com/forums/167887-coach-trainer-trainerize/suggestions/45173332-allow-trainers-to-enter-own-meals-into-the-smart-m
- https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/38427025-built-in-meal-plan-generator-builder-that-gives-me
- https://redlib.hyperreal.coffee/r/personaltraining/comments/1jio4fi/does_everyone_give_there_clients_macros/mjha38s/?context=3
- https://frontporchnutrition.squarespace.com/faq
- https://flexfoodlife.squarespace.com/nutrition-coaching
- https://kate-lyman.squarespace.com/coaching
- https://stan.store/CoachMari/p/one-month-meal-plan-with-biweekly-coach-checkins
- https://apps.apple.com/app/id6758350996
- https://blog.nasm.org/nutrition/offering-nutrition-advice
- https://info.afpafitness.com/hubfs/AFPA%20State%20Nutrition%20Practice.pdf
- https://www.precisionnutrition.com/?p=63963
- https://www.ideafit.com/scope-of-practice
