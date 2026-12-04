# Meal plans: team verdict

2026-12-03 · PM, from the four research files in this folder (pm.md, architect.md, designer.md, marketing.md). Research only: no spec, nothing committed, nothing deployed.

Founder's question: "Does it cost us anything to build meal plans? I think most coaches suggest meals; it's good to have even if they don't use it."

## Verdict

**Build a lighter version: "Suggested meals". Don't build the CalCoach-style meal planner.** Start it once referral tracking is signed off, not before. Add the meal-plan question to the outreach DMs now. The answers decide whether we ever go further. They don't decide whether this small version gets built.

## Does it cost us anything? Yes. Here is what.

You're half right. "Most coaches suggest meals" holds up. "It's good to have even if they don't use it" only holds for the small version. The full planner costs us even if nobody uses it.

| Cost | Full CalCoach-style planner | Suggested meals |
|---|---|---|
| Build | About 4–5 team cycles: one cycle (~1,300–1,800 lines) for the basic plan editor, plus ~3,500–5,500 more lines for the CalCoach features, or 5–6 cycles if plans are graded too (architect.md §3–4, estimate). | About one cycle or less, ~1,000–1,500 lines (estimate). It is smaller than the architect's minimal version because there is no week-grid editor. |
| Running cost | $55–190/month in AI fees at 10 coaches for AI drafting, more when coaches regenerate (architect.md §4, estimate). None of it comes back while Gardnr is free. | $0/month. No AI, no recipe data licence. |
| Core data | 6 meal slots means changing the database rule on `nutrition_log`, the core health table, and every diary screen with it (architect.md §1; `src/utils/meals.js:4`). | `nutrition_log` keeps its 4 slots. At most it gains one optional link column (open question 4 below). |
| Product when unused | Coaches get an extra page they never open. The client app has to hide an extra Today section. Everyone's diary has 6 slots. Every release has a second plan model to test (designer.md §6). | The client sees nothing. The coach sees one collapsed section (designer.md §6). Close to free. |
| Product when used | It sets up a second answer to "what should I eat today?" and a second grade that competes with grading against targets. Coachway's own help page admits an assigned plan doesn't set the targets the app measures against (designer.md §3, source 11). | Logging a suggestion creates an ordinary log entry, so grading, reports and call prep stay as they are. |
| Positioning | It puts us in the Trainerize/Everfit comparison (recipe libraries, PDFs, grocery lists, AI). We lose that comparison, and it blurs "see who's slipping before they go quiet" (marketing.md §2). | It backs the pitch: "suggest meals from your own saved meals, then see who actually ate them." |
| Legal | AI writing a plan for one specific client makes Gardnr the author of individualized nutrition advice, which some states restrict (pm.md §2). | The coach writes the suggestions. That is the same risk position the coach already holds with calorie and macro targets today (Terms.jsx:304-307). |
| Opportunity | Several cycles not spent on referral tracking and help pages, which serve distribution, our one constraint. | About one cycle. Still a real trade, which is why it goes after referral tracking. |

### What the evidence says about demand

**Facts** (sources are in pm.md and marketing.md):
- Certification bodies (NASM, AFPA, Precision Nutrition) steer non-dietitian coaches away from writing a meal plan for one specific person. They point coaches toward macros, swaps and example meals instead.
- Trainerize and Everfit sell meal planning as a paid add-on.
- The top long-running coach complaint on Trainerize's ideas forum is that coaches can't put their own meals into the planner.
- None of the 10 coaches on our outreach list mention meal plans in their bio. Several sell "food freedom". This is a tiny sample, and none of them have been messaged yet.
- CalCoach's App Store listing leads with chat food logging. Meal plans appear only in a bug-fix note.
- We found no evidence of coaches leaving a tool because it lacked meal plans.

**Inference:** most coaches suggest meals, and only a minority build and assign weekly plans. CalCoach ships the second kind. Suggested meals serves the first kind, which is most of the coaches we're messaging.

## Legal guardrails (apply to any version)

This is not legal advice. The line US states draw is **individualization**: a meal plan built for one specific person. General guidance, sample meals and example days are allowed nearly everywhere. Florida fined a health coach for individualized dietary advice, and the 11th Circuit upheld the fine in 2022. Florida has since loosened its statute. Ohio still says unlicensed meal plans "shall not be individualized" (pm.md §2).

1. **No AI-generated plans or meals.** This is the main way Gardnr itself would become the advice-giver.
2. **The coach authors everything.** Gardnr stores and displays what the coach wrote. It never fills in, suggests or adjusts meals on its own.
3. **Wording.** Use "Suggested meals" in the app, on the landing page and on IG. Never say "meal plan", "custom", "personalized" or "prescribe". No change to the landing page hero. At most one feature line, added only after the code ships, following the verified-claims rule in `src/pages/landingContent.js`.
4. **No condition or reason fields.** No diabetic, renal, gluten or allergy plans, and no free-text "why". Condition-specific plans count as medical nutrition therapy almost everywhere, and the field would widen the health data we hold under FTC HBNR and WA MHMDA.
5. **Treat suggestions as consumer health data.** Add the new table to the fail-closed `delete-account` list (both client and coach columns) and to `exportData`. After the migration, confirm on prod that `service_role` has DELETE on it (architect.md §6).
6. **A lawyer reviews before any marketing about this feature.** Fold the review of the Terms health-disclaimer section into the legal-drafts phase already on the compliance roadmap.

## Recommended shape: Suggested meals

The designer's shape (designer.md §4) is the one to build. It is smaller than the architect's minimal version, which still has a 7×4 week grid, and it matches what the PM and marketing research both call for.

**Coach (ClientView, desktop):**
- One "Suggested meals" section next to Targets, collapsed by default when empty. It stays out of the first-run setup steps.
- "Add meal" opens a fixed-size modal: name, slot (Breakfast, Lunch, Dinner or Snack), day-type chips from the client's existing day types (none selected means every day), and food rows from USDA search, barcode and the client's frequent foods.
- A second way in: "Suggest this meal" on any meal the client has already logged.
- Each row shows the meal name, slot, day type, calories, and the figure "Logged N of last 14 days". The figure is in neutral text, with no grade, no red or green, and no sentence interpreting it.

**Client (Today tab, phone):**
- Suggestions appear inside the meal slot the client already logs into, only for today's day type and only while that slot is empty. Each slot shows at most 2 rows, and "N more" opens the Saved meals modal, which gains a "From your coach" group.
- One tap logs a suggestion through the existing path (`entriesFromItems` / `logSavedMeal`, Log.jsx:732) as an ordinary logged-meal container. The client can edit or delete it like any other entry.
- If there are no suggestions, nothing renders.

**Data:**
- One new table owned by the client, written by the coach while the coaching relationship is active (the same policy shape as targets).
- Food items are copied into the suggestion, not referenced, so editing the coach's own library never changes what a client already sees.
- No change to grading, reports, call prep, iOS native code or edge functions.

**Size:** about one team cycle or less, $0/month, roughly 40 screenshots in the review matrix (estimate). Rollback is additive: drop the table and hide the section.

**Why it passes the product lens:** "Logged N of last 14 days" shows a coach whether a client is following the coach's own suggestions. That is a compliance signal no macro-only tool has. Without that figure this is just a parity feature, and I would push to cut it.

## What we cut, and why

| Cut | Why |
|---|---|
| Week grid and per-date schedule (this week, next week, later) | Day types already express "training day vs rest day food". Scheduling needs a second "which plan applies on this date" resolver and its own page (architect.md §4, designer.md §3b). |
| Draft and publish | Saving publishes. Drafts need rules hiding them from the client plus an "unpublished changes" state. No coach evidence asks for it. |
| Pre- and post-workout slots (6 slots) | It changes the `nutrition_log` database rule and every diary screen for every user. Wait until coaches ask. |
| AI drafting | It costs $55–190/month in AI fees, makes Gardnr the author of individualized advice, and coaches already complain that generated plans are unrealistic and clients don't follow them (marketing.md §4). |
| Plan-adherence grade (for example "ate 3 of 5 planned meals") | It would compete with per-day grading, and amber would end up meaning two different things. It also needs plan versioning, which repeats the target-history work. The neutral figure above is the only adherence signal. |
| Recipes, photos, grocery lists, PDF export | They bring a paid recipe-data licence with caching limits (Edamam, Spoonacular), and they're for dietitian-style buyers, not our coaches. |
| Swaps | Everfit charges for swaps as an add-on. The client can already edit a logged suggestion. |
| Template library and "copy to another client" | Possible later. Don't build it until one coach asks. |

## Open questions for the founder

Each one has my recommendation. They move to `team-log.md` when a spec opens.

1. **Build Suggested meals after referral tracking signs off, ahead of help pages?** *Recommend yes, but only if the DMs aren't already showing that help pages are the activation blocker.* It's about one cycle and nearly free when unused. Help pages serve distribution more directly, so if new coaches are getting stuck, help pages go first.
2. **Add the question to the outreach DMs now?** *Recommend yes:* "Quick one: do you send clients meal plans, sample days, or just targets?" Send from Gardnr IG, signed with your first name. Sort replies into plans, sample days and targets only. Revisit the full planner only if "plans" is about a third of replies or more **and** coaches who are already using Suggested meals ask for more.
3. **Allow AI-drafted meals, now or later?** *Recommend no*, at least until a lawyer has reviewed it. It's the one piece that moves legal risk from the coach onto Gardnr.
4. **Include "Logged N of last 14 days" in v1?** *Recommend yes.* It is the only part that serves client compliance. It probably needs one optional, additive link column on `nutrition_log` (a `suggested_meal_id`) so the count is exact. That is not the slot-rule change we're avoiding. The architect will confirm the column and its erasure behaviour in design.md.
5. **When a client leaves a coach, do they keep the suggestions?** *Recommend yes, read-only.* That matches the "clients keep everything" rule from coach lapse, and the coach loses access as with targets. It costs nothing extra.
6. **Wording: "Suggested meals", never "meal plans", in the app and in marketing?** *Recommend yes*, final labels from marketing in copy.md.

## Team disagreements I settled

- **Architect vs designer on shape.** The architect costed a 7×4 week-grid editor. The designer proposed a list tagged by slot and day type. I picked the designer's: it is smaller, it reuses day types, and it avoids a dense grid on a 390px phone screen.
- **Extend `saved_meals` (designer) or add a new table (architect).** I lean toward the architect's separate table with items copied in. Keeping coach suggestions out of the client's own saved-meals rules, and not letting library edits change suggestions already in use, is worth one extra table. The architect makes the final call in design.md.
