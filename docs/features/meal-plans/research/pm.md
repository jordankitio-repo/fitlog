# Meal plans: demand and legal risk (PM research)

Date: 2026-12-03. Author: PM. Status: research only. No spec yet, nothing committed.
Founder question (2026-12-04): "Does it cost us anything to build meal plans? I think most coaches suggest meals; it's good to have even if they don't use it."

This file covers demand and legal risk only. Build cost (engineering weeks, schema, upkeep) belongs to the architect's and engineer's research files.

## TL;DR

- **Demand is real but split.** Both delivery styles are common in online coaching: meal plans and macro targets with self-built meals. No credible survey gives a percentage (fact: none found). Trainer certifying bodies and many coach blogs actively steer trainers *away* from individualized meal plans and toward macros, swaps and examples. The founder's "most coaches suggest meals" holds. "Most coaches write individualized meal plans" does not hold up.
- **Our own outreach list doesn't show meal plans as the pitch.** 0 of the 10 coaches on our list mention meal plans in their bio; 1 says "macros"; several sell "food freedom" or "eat more without dieting" (first-party, small sample).
- **Legal risk is real but manageable, and it sits mostly with the coach.** A minority of US states reserve *individualized* nutrition care (meal plans tailored to one person) for licensed providers. Florida fined a health coach for exactly that, and the federal courts upheld it (cert denied Dec 2022). General guidance, sample plans and recipes are allowed nearly everywhere.
- **Where it becomes Gardnr's risk:** if *Gardnr* generates the individualized plan (AI drafting like CalCoach's), or markets the feature as "personalized meal plans". Then we are arguably the one giving the advice, and we are advertising unlicensed practice to coaches in restrictive states.
- **PM verdict on this axis:** it does cost something, even if no coach uses it. If the founder still wants it, build the "suggested meals" version: coach-authored meal ideas and templates, framed as suggestions, with no AI-drafted individualized plans and no "personalized meal plan" marketing claim. Rank it below anything that gets coaches in the door.

## 1. Demand

### Observed facts (sourced)

1. **No survey quantifies the split.** A search for a percentage of coaches offering meal plans vs macros returned only vendor blogs. Coachway calls the two approaches "the two ways most coaches deliver nutrition" ([coachway.io](https://coachway.io/articles/how-to-do-nutrition-coaching-online/)). Active.com says nutrition coaches "can and often do make meal plans" ([active.com](https://www.active.com/nutrition/articles/best-online-nutrition-coaches)).
2. **Trainer certifying bodies steer away from individualized plans.**
   - NASM treats general macro education as in scope ([NASM blog](https://www.nasm.org/resource-center/blog/nutrition/how-to-count-macros), [NASM: staying in scope](https://blog.nasm.org/staying-in-scope-with-nutrition)).
   - NFPT says prescribing a specific diet or MNT without credentials is out of scope, and advises trainers to stay away from exact meal planning ([NFPT](https://nfpt.com/meal-plan-not-meal-plan/), [NFPT](https://nfpt.com/nutrition-planning/)).
   - StrengthLog warns that insurance may not cover diet plans written outside scope ([strengthlog.com](https://www.strengthlog.com/personal-trainer-meal-plan)).
3. **Many coaches publicly refuse meal plans:**
   - on adherence and independence grounds ([Triage Method](https://triagemethod.com/why-meal-plans-dont-help-your-clients/), [Triage Method: client who wants a meal plan](https://triagemethod.com/how-to-handle-a-client-who-wants-a-meal-plan/), [Life Time](https://experiencelife.lifetime.life/article/why-meal-plans-dont-work/), [trainer blog](https://trineetfitness.blogspot.com/2021/03/why-i-dont-give-my-clients-meal-plans.html));
   - in favour of habit-based coaching ([Morning Chalk Up, 2025](https://morningchalkup.com/2025/07/14/stop-playing-macro-tetris-what-these-6-nutrition-coaches-do-differently/)).
4. **The common middle ground is "suggest meals", not "write a plan".** Coaches describe:
   - a base template at the client's macros, with 3 to 4 swap options per meal slot;
   - per-meal macro targets, then "graduating" clients to build their own;
   - food lists and portion examples ([Trainero](https://blog.trainero.com/how-to-create-nutrition-plans-for-your-personal-training-clients/), [Macros Inc](https://macrosinc.net/blog/nutrition-coach-meal-plan/), [PTDC](https://www.theptdc.com/?p=13028), [n1.training](https://n1.training/?p=49047)).

   One source advises telling clients in writing that any meal plan is only a suggestion ([Trainerize blog](https://www.trainerize.com/blog/?p=5363)).
5. **Competitors have all shipped some form of meal plan** (vendor claims, not usage data):
   - **Trainerize:** Smart Meal Planner (auto-generated) and Flexible Meal Planner (drag meals into slots), sold as an "Advanced Nutrition Coaching" add-on ([Trainerize](https://www.trainerize.com/blog/introducing-the-smart-meal-planner), [features](https://www.trainerize.com/features/nutrition/)). Coaches' top complaints on its idea board are that they can't add their own meals or recipes and that the macro splits are fixed. One coach wrote that without adding their own recipes they "don't really see much value" ([idea board](https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/45173332-allow-trainers-to-enter-own-meals-into-the-smart-m)).
   - **Everfit:** structured plans plus "flexible guidance" plans, a 15K-recipe library, an AI meal plan generator and AI recipe builder. Custom recipes are reportedly capped on base tiers, with a paid add-on above the cap ([Everfit blog](https://blog.everfit.io/introducing-the-complete-meal-plan), [everfit.io/nutrition](https://everfit.io/nutrition), [llms.txt](https://everfit.io/llms.txt), cap per a third party: [ntro.it.com](https://ntro.it.com/can-you-add-your-own-recipes-to-everfit)).
   - **TrueCoach:** no native builder. Its "AI meal plan generator" is a free Notion template that exports a branded PDF, and in-app nutrition is MyFitnessPal logging ([TrueCoach blog](https://truecoach.co/blog/scaling-nutrition-coaching-with-ai-meal-plans/); characterization by a competitor, [Promealplan](https://www.promealplan.com/en/blog/truecoach-review-2026)).
   - **CalCoach:** week grid, 6 slots, draft to publish, assign by week, AI draft (per founder brief; not re-verified today).
6. **First-party signal: our outreach list** (`/Users/jordankitio/fitlog/outreach/coach-list.csv`, 10 coaches, read-only).
   - 0 bios mention "meal plan". 1 mentions "macro".
   - Positioning is "fuel", "food freedom", "eat more without dieting", "weight management". 1 is a registered dietitian.
   - The sample is small and these are bios, not service menus.
7. **I found no Reddit threads.** The search tool returned no reddit.com results for these queries. Coach voice above is from blogs and vendor idea boards, not Reddit.

### Inference (mine, not sourced)

- **The competitors' move is defensive and add-on priced.** Every incumbent shipped meal plans, and two of them gate them behind add-ons or caps. That fits a feature that converts some coaches and that most coaches don't use daily. I have no usage data to confirm it.
- **The loudest complaint is about coach-authored content.** "Let me use my own meals." If we build anything, coach-authored content is the part that matters. A recipe library or generator matters less. Gardnr's saved meals already are coach-ownable content.
- **The founder's instinct has evidence behind it, but only for the light version.** Most coaches do *suggest* meals: examples, swaps, templates. A feature that lets a coach hand a client "here are 3 breakfasts that fit your day" matches that. A week-grid prescription engine matches the minority who sell meal plans as the product. That minority also carries the most legal exposure (section 2).
- **Is it a distribution lever?** Possibly, as a checkbox: "does it do meal plans?" in a DM reply. Nothing I found shows coaches *leaving* a tool for lack of meal plans. The documented reason coaches leave a tool is that its meal plans are too rigid. That is weak evidence that the checkbox matters for acquisition, and none that it matters for activation.

## 2. Legal risk (US scope of practice)

Not legal advice. Sources are a mix of statutes, court records and advocacy groups, which disagree at the margins and are often undated. Any state-specific claim that ends up in product copy needs a lawyer's check.

### Observed facts

1. **The legal line sits at individualization, not at meals.**
   - AFPA: an unlicensed person in a restrictive state "could not create a meal plan that is specific to an individual's tastes and wants, but you could provide meal plans from a book, journal, or article" ([AFPA state guide, undated](https://info.afpafitness.com/hubfs/AFPA%20State%20Nutrition%20Practice.pdf)).
   - NANP: exclusive-scope laws prevent "individualizing" nutrition services such as meal plans, while general information stays legal ([NANP legislative affairs](https://www.nanp.org/legislative-affairs)).
   - The Academy of Nutrition and Dietetics: some states reserve medical nutrition therapy for licensed providers, but general nutrition education can be given without a license ([eatrightpro](https://www.eatrightpro.org/advocacy/licensure/professional-regulation-of-dietitians)).
2. **How many states restrict it is contested and keeps changing.**
   - AFPA (undated) says 19 states require a license to practice nutrition.
   - ANA's 2024 list says CNSs cannot practice individualized nutrition in 7 states, naming among them Alabama, Iowa, Kansas, Montana and Nebraska. ANA notes Missouri (2021) and Mississippi relaxed theirs ([ANA Nov 2024](https://www.theana.org/wp-content/uploads/2024/04/CNS-State-By-State-Practie-Rights_Updated-Nov-2024-1.pdf), [ANA May 2026](https://www.theana.org/wp-content/uploads/2026/06/CNS-State-By-State-Practie-Rights-May-2026.pdf); I could not extract the 2026 state list).
   - NANP names California, Washington, Colorado, Arizona and Maine as unrestricted.
   - The Academy's per-state statute map: [eatrightpro map](https://www.eatrightpro.org/advocacy/state-policy/licensure-map-and-statutes-by-state).
3. **Florida enforced it against a coach, and the courts upheld it.**
   - In 2017 Florida fined health coach Heather Kokesch Del Castillo about $754 and ordered her to stop giving individualized dietary advice.
   - The 11th Circuit held in 2022 that individualized dietary advice is regulable conduct, not protected speech ([opinion](https://law.justia.com/cases/federal/appellate-courts/ca11/19-13070/19-13070-2022-02-18.html)).
   - The Supreme Court denied cert in Dec 2022 ([WUSF](https://www.wusf.org/courts-law/2022-12-07/u-s-supreme-court-refuses-to-hear-a-florida-diet-coachs-first-amendment-case), [docket 22-135](https://www.certpool.com/dockets/22-135)).
4. **Florida has since loosened the law.** The current 468.505(1)(n) exempts anyone who "provides information, wellness recommendations, or advice concerning nutrition", with two conditions:
   - the client is not under a physician's direct care for a condition requiring nutrition intervention ("not including obesity or weight loss");
   - the person doesn't use dietitian or nutritionist titles.

   The section was amended in 2020, 2021, 2022 and 2024. A 2026 bill (HB 823) would revise it again; I did not confirm its status ([2025 statute](https://www.flsenate.gov/Laws/Statutes/2025/468.505), [HB 823 filed text](https://flsenate.gov/Session/Bill/2026/823/BillText/Filed/PDF)).
5. **Ohio is still restrictive on paper.** Ohio's weight-control exemption requires that meal plans "shall not be individualized for specific persons, conditions, or disease states". Unlicensed people may give "general non-medical nutrition information" ([OAC 4759-6-02](https://codes.ohio.gov/ohio-administrative-code/rule-4759-6-02), [OAC 4759-5-06](https://codes.ohio.gov/ohio-administrative-code/rule-4759-5-06), [OAC 4759-2-01](https://codes.ohio.gov/ohio-administrative-code/rule-4759-2-01)). A 2024 draft rule change may soften this; adoption is unconfirmed.
6. **North Carolina loosened its rules after a lawsuit.**
   - In 2012 the NC board told a paleo blogger that personalized diet advice, free or paid, was unlicensed practice.
   - After a 4th Circuit standing win, the board issued guidelines in 2015 that permit general diet advice ([IJ](https://ij.org/press-release/north-carolina-free-speech-release-2-18-2015/), [NPR](https://www.npr.org/sections/thesalt/2012/08/07/158357572/paleo-diet-blogger-sues-state-for-trying-to-regulate-his-advice)).
7. **Gardnr's current Terms** (`/Users/jordankitio/fitlog/src/pages/Terms.jsx:296-307`) say:
   - Gardnr is a tracking tool, not a medical service;
   - targets are "general estimates, not a personalized medical or nutritional prescription";
   - "Coaches using Gardnr are independent professionals. Digigarden LLC is not responsible for advice, targets, or recommendations set by coaches."

### Inference: what this means for Gardnr

- **The coach carries the scope-of-practice risk.** A Florida-style enforcement targets the person giving advice, not the software. Gardnr already lets coaches set individualized calorie and macro targets, so meal plans don't put us in new legal territory as a *tool*.
- **Gardnr becomes the advice-giver in three cases:**
  1. **AI-drafted individualized plans** (CalCoach and Everfit do this). The plan is then authored by our model from one client's data. A regulator or plaintiff could argue we are giving the advice. It also contradicts our Terms' framing that coaches set the recommendations.
  2. **Marketing copy** such as "personalized meal plans for every client". That advertises an activity that is restricted for unlicensed coaches in some states, and it describes our own product doing it.
  3. **Condition-specific content.** Diabetic, renal or GI plans, or plans tied to a diagnosis, are MNT in essentially every licensing state.
- **Privacy is marginal but not zero.** Meal plans built around restrictions ("no gluten: celiac") can store new health-condition data. We already sit under FTC HBNR and WA MHMDA, so this is the same regime. But a free-text "reason" or "condition" field on a plan would widen what we hold. Don't add one.
- **The lower-risk shape lines up with what coaches actually do (section 1).**
  - Coach-authored meal *suggestions* and templates, reusable across clients.
  - Built from saved meals the coach already owns.
  - Labelled as suggestions or examples, logged against the existing targets.
  - No AI generation of plans, no condition fields, no "prescription" language.

  Coaches who want to individualize can still do so at their own professional risk, the same as with targets today.

## 3. What it costs us beyond build time (PM view)

The founder asked if it costs anything to have it "even if they don't use it". From the product side, yes:

1. **Opportunity cost against the only constraint.** Distribution (about 10 weekly-active coaches) gates everything. Per the prior team assessment, this would be the biggest build on the backlog, and nothing above shows it unlocks sign-ups or activation.
2. **Upkeep.** Every later change to food data, targets, day types, logging or reports has to keep meal plans working. An unused feature still has to be maintained.
3. **Positioning.** Gardnr's wedge is compliance: spot the slipping client, see why, act. A prescription builder pulls the product toward "planner". Prominent meal plans could also put off the macro and "food freedom" coaches who make up our current list (section 1, fact 6).
4. **Legal surface.** This stays small only if we skip AI drafting and "personalized plan" claims (section 2).
5. **Compliance signal.** Real upside: "client was given a suggested meal and didn't follow it" or "planned vs. eaten" is a compliance view no macro-only tool has. This is the one way meal plans fit our lens rather than just matching competitors.

## Recommendation

- **Don't build the CalCoach-parity version now.** That means week grid, 6 slots, draft and publish, week assignment, AI draft.
- **If the founder wants meal support anyway, the smallest defensible version is "suggested meals".**
  - The coach picks saved meals into a client's meal slots for a day type.
  - The client sees them in Today as one-tap "log this".
  - The coach sees planned vs. logged in the compliance view.
  - No AI generation, no condition fields, copy says "suggested meals", never "personalized meal plan".
  - It reuses saved meals and day types, which keeps cost and legal exposure low and fits what coaches actually do.
- **Still worth the cheap check:** in the existing Instagram DMs, ask "do you hand clients meal plans, meal ideas, or just macros?" The answer sets how much of the above to build.

## Open questions for the founder (to go in team-log.md once the spec exists)

1. Allow AI-drafted meal plans? **Recommend no** (section 2: it makes Gardnr the author of individualized advice).
2. Market as "meal plans" or "suggested meals"? **Recommend "suggested meals" / "meal ideas"** in product copy and on the landing page. Marketing to confirm wording.
3. Have a lawyer review the Terms section 19 language before launch, to cover coach-authored meal content explicitly? **Recommend yes**, a light review in the same pass as the pending legal-drafts phase of the compliance program.
