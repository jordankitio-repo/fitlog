# Meal plans: product cost to the core experience (designer research)

Product designer, 2026-12-03. Question from the founder: "Does it cost us
anything to build meal plans? Most coaches suggest meals; it's good to have even
if they don't use it."

This file covers only the **design and product** cost: where meal plans would
live, what they would crowd, and what they would complicate. Build effort is
the architect's question, demand is the PM's, and positioning is marketing's.

## Verdict

**Yes. A full CalCoach-style meal planner costs a lot more than build time,
and most of that cost lands on coaches who never use it.** It adds a second
answer to "what should I eat today?" that competes with the targets Gardnr
grades against. It adds a large authoring surface to a coach page that already
has 11 sections, and a new section to the busiest part of the client's Today
tab. Its state matrix is the largest of anything on the roadmap.

**A lighter version gets most of the value for a fraction of the surface.** I
call it **Suggested meals**. The coach writes a few named meals for a client,
optionally tagged to a meal slot and a day type. The client sees them inside
the meal slot they already log into, and logs one with a single tap. That
creates an ordinary log entry, so grading, reports and call prep stay as they
are. It reuses the saved-meals data shape and the one-tap logging path, both of
which already ship.

My recommendation is to build Suggested meals and not the week-grid planner.
Revisit the planner only if outreach shows that meal-plan coaches are a large
share of sign-ups and that suggestions are not enough for them.

---

## 1. What already exists (facts from the repo)

| Asset | Where | Relevance |
|---|---|---|
| Saved meals: named bundles of foods logged in one tap | `src/utils/savedMeals.js`, `supabase/migrations/20260615020000_saved_meals.sql` | Same data shape a suggested meal needs (name + items + macros). **The RLS is owner-only** (`user_id = auth.uid()`, line 16-19), so a coach cannot write one for a client today. |
| One-tap log of a saved meal into a slot | `src/pages/Log.jsx:732` `logSavedMeal(m, mealKey)` via `entriesFromItems` | This is the logging path a suggestion would use. The result is an ordinary `nutrition_log` container (`logged_meal_id`/`logged_meal_name`). |
| Meal slots: Breakfast, Lunch, Dinner, Snack (4) | `src/utils/meals.js:4` | CalCoach has 6, including pre- and post-workout. Matching it would change a shared constant that both the client diary and the coach ClientView render from. |
| Day types (per-weekday targets) | `src/components/DayPlansEditor.jsx`, `targets.day_plans` | The natural place to hang "training-day meals" and "rest-day meals". A coach already thinks in day types. |
| Quick add (frequent foods), Saved meals button + modal | `src/pages/Log.jsx:2268`, `:2333`, `:2338` | The Nutrition section already offers three ways in besides search and barcode. |
| Today tab sections | `Log.jsx`: TodayPanel `:1767`, Workouts `:1780`, Steps `:1847`, Weight `:1866`, Nutrition `:1893`, Measurements `:2471`, Photos modal `:2580` | Today is already long. Nutrition is its densest section. |
| Coach ClientView sections | `src/pages/ClientView.jsx:175` `SECTION_LABELS`: Stats, Adherence, Reports, Targets, Nutrition, Check-in, Notes, Progress, Daily metrics, Measurements, Photos, plus Coaching | 11 sections plus a pinned one, and the file is 4,722 lines. |

## 2. How competitors present plans (external facts, sourced)

| Product | Coach side | Client side | Logging a planned meal | Known pain points |
|---|---|---|---|---|
| **Everfit** | Week-view planner. Two plan kinds: *structured* (fixed recipes per day) and *flexible* (options per category). AI generator plus 15K recipe library. [1][2] | "Today's Meals" section on the **Today** screen, plus a weekly container on the Coaching screen that opens a Meal Plan week screen and a Day detail screen. The flexible plan's Today section is **hidden when nothing is scheduled**. [3][4] | **Not one tap.** Open the meal, tap Log Meal, adjust servings. Unlog sits behind a "..." menu. [3] | Swapping needs a paid add-on and a coach toggle, and only works for this week and next. [3] |
| **Trainerize** | Started with PDF uploads, then a Smart Meal Planner (generated), then a Flexible Meal Planner (drag meals into parts of the day). [5][6][7] | PDF on the dashboard; later plans with "View Plan / Swap foods" and a shopping list. [5] | "Ate Today" button on a planned meal. [6] | Long-running forum threads: coaches **could not add their own meals** to the planner ("without being able to add their own recipes… they don't see much value"), could not edit plans to fit macros, and could not log a plan meal in-app when using an outside plan provider. [8][9] |
| **That Clean Life** | Recipe- and template-heavy planner for dietitians. Reviewers say it cuts plan-writing time by ~90%. [10] | Mostly PDFs and handouts; reviewers ask for an iPhone app. [10] | n/a | Customisation "less intuitive"; limited dietary options. [10] |
| **Coachway** (comparable) | Plan builder with macro split. | | | Its own FAQ: an assigned meal plan **does not set the targets the app measures against**. Coaches have to update targets by hand when the plan changes. [11] |
| **CalCoach** | (from the brief; I found no public docs [12]) Week grid, day editor, 6 slots, add from favourites, draft and publish, assign this/next/later week, AI draft. | | | |

**What the pattern shows (inference):**
- Every incumbent grew its planner from documents (PDF, recipes, generated plans)
  toward **"let me put my own meals in and let the client log them."** That end
  point is close to Suggested meals.
- The biggest documented friction is the **gap between the plan and the
  log**: logging takes several taps, swaps are gated, and the plan does not
  change the targets. A coach who coaches by compliance cares most about that
  join, and it is the part incumbents handle worst.
- Coachway's FAQ states the **two-sources-of-truth problem** outright: the plan
  says one thing, the targets say another, and nothing reconciles them.

## 3. The costs, by surface

### 3a. Client, phone, Today tab (the expensive one)

Scope rule: Today shows today's goals and logging; Progress shows trends only;
no number appears on both.

A full plan wants three things on Today: a "Today's meals" list, a
logged/not-logged state on each planned meal, and a way into the week. Each one
costs something.

1. **A second goal next to the targets.** The TodayPanel grades the day against
   targets. A planned day carries its own totals (say 2,140 kcal against a
   2,000 target). The client now has two "right answers", and the panel can only
   grade one. By design-system rule C6, a number and its denominator are one
   fact. A plan total would be a second denominator.
2. **A second grade.** "Ate 3 of 5 planned meals" is a compliance figure that
   competes with per-day grading. Under B1, colour is a grade, and two grades on
   one screen means amber stands for two different things.
3. **Crowding the busiest section.** Nutrition already holds the diary, an empty
   state, search/barcode, Quick add and Saved meals. A separate "Today's meals"
   section above it is a sixth way into logging. On a 375px phone it pushes the
   diary below the fold. That is the screen clients use while logging between
   meals.
4. **A week view on a phone.** A 7 x 4-6 grid can't be read at 375px. Everfit
   handles this with a separate week screen and day screen [3]. That means two
   new client routes to cover across the full state x width x theme x data
   matrix.

Suggested meals avoid all four. They sit **inside the existing meal slot** as a
row the client logs with one tap. They carry no totals of their own and no
grade, and nothing renders when there are none.

### 3b. Coach, desktop, ClientView

- A week grid plus a day editor can't live in a Panel. Rule A1 allows one
  nesting level, and a grid of meals inside a section of an 11-section page
  breaks it. It can't be a side panel either, because side panels are
  fixed-size only and a week grid at 1280 needs the full content width. So the
  planner needs **its own route** (rule C5: a list is for choosing, a page is
  for reading or editing). That means a new page, a new way in, and a back link.
- Draft, publish, assign this week, next week or later, and expiry are a state
  machine the coach has to keep in their head. Every state needs a visible
  status (plain text), an empty state, and a "what is live right now?" answer.
- Day types already split a client's week. A plan per week **and** targets per
  day type produce combinations nobody owns. If Monday is a training day in the
  targets and the coach planned rest-day meals for Monday, which is right?
- For macro coaches the cost is **one more rail item and section that stays
  empty**. The design system has already been burned by features that were
  "reachable from nowhere and honoured on read" (C5, the reports-archive
  lesson). An unused feature still has to be maintained, tested in every QA
  matrix, and explained.

### 3c. Shared costs

- **Meal slots.** Going from 4 to 6 slots (pre- and post-workout) changes
  `MEALS`, which the diary, the coach nutrition log, `mealForHour`, history
  import and grouping all use. Suggested meals don't need this; they use the
  4 slots that exist.
- **Matrix size (rough, my count).** Full planner: about 6 new surfaces (coach
  plan list, week grid, day editor, assign flow; client week and day screens)
  x 7 states x 4 widths x 2 themes x 3 data cases, roughly 1,000 cells to
  design and review. Suggested meals: 3 surfaces (coach section, coach meal
  editor, client in-slot row), roughly 500 cells, and 2 of the 3 extend
  surfaces that already exist.
- **Scope of practice (flag to PM, not a design call).** Industry guidance
  (NASM, ACE) says that in many US states only RDs or licensed professionals
  may *prescribe* individualised meal plans, and that the rules vary by state
  [13][14][15]. That is a reason to frame this as *suggestions and ideas* rather
  than a *prescribed plan*. Marketing owns the words, the PM owns the scope, and
  a lawyer should confirm. I am not making a legal claim here.

## 4. The lighter shape: Suggested meals

### What it is
A named meal (foods + amounts, same shape as a saved meal) that the **coach**
writes for one client. Two optional tags:
- **slot**: Breakfast, Lunch, Dinner or Snack (decides which slot it appears in)
- **day types**: any of the client's existing day types; none means every day

Data shape (architect to decide): the cheapest version is the saved-meals
tables plus an `author_id`/`source = coach` column and a coach RLS policy,
instead of new plan, week and assignment tables.

### Client, phone, inside the existing slot

```
 Nutrition                                     [+]
 ─────────────────────────────────────────────────
 BREAKFAST                                  412 kcal
   Oats, whey, banana                       412
 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
 LUNCH
   From your coach                              ▸ (key: copy.suggested.label)
   Chicken rice bowl     38P 70C 12F  540   [Log]
   Turkey wrap           32P 45C 14F  430   [Log]
 DINNER
   ...
```

- One row per suggestion: name (`--text-base`, `--weight-medium`), macros
  `--text-sm` muted `.tnum`, calories `.tnum`, and a pressable **Log** control
  (`--control-*` recipe, primary action colour). No dot, no badge, no tint.
- **Log** calls the existing `entriesFromItems` path into that slot. The result
  is an ordinary logged-meal container the client can edit, adjust or delete
  like any other.
- Shown only for **today's day type** and only in slots **not yet logged**.
  Once the client logs anything in Lunch, Lunch's suggestions collapse into the
  slot's "..." menu. That keeps the diary tight and stops suggestions from
  reading like an open to-do list.
- No suggestions: nothing renders (Everfit does the same [4]). That is the zero
  cost for a client whose coach doesn't use it.
- Suggestions also appear as a group in the existing **Saved meals** modal
  ("From your coach"), for "I want tomorrow's lunch now".
- Size budget: at most 2 rows per slot inline, then "N more" opens the modal.
  At 375 a slot with suggestions grows by at most 2 x 48px.

### Coach, desktop, ClientView

```
 Suggested meals                                   [Add meal]
 ─────────────────────────────────────────────────────────────
 Chicken rice bowl   Lunch    Training days   540   Logged 4 of last 14 days
 Turkey wrap         Lunch    All days        430   Logged 1 of last 14 days
 Greek yogurt bowl   Snack    Rest days       310   Not logged yet
```

- One Panel, compact density, rows on a grid with fixed column widths (rule A4).
  It slots next to Targets in the rail order, because it belongs to the same
  "what I'm asking of this client" group.
- "Logged N of last 14 days" is a **figure**, not a sentence and not a grade.
  It uses neutral text, with no red or green, so the founder rule on coach
  cards holds. Whether to show it at all is a PM scope question. It is cheap,
  because log rows would carry the suggestion's id.
- **Add meal / edit** opens a fixed-size modal: name, slot, day-type chips
  (reusing the `Pill` chips from `DayPlansEditor`), and food rows from the
  existing USDA search, barcode and the client's frequent foods. A second way
  in: "Suggest this meal" on any meal the client has already logged, from the
  coach's nutrition log. That reuses meals the client already likes, which is
  the request Trainerize coaches made most often [8].
- Empty state (macro coaches): the section is collapsed by default with a
  one-line empty state and an Add meal button. It stays out of first-run setup
  steps.
- Later, if asked for: "Copy suggestions to another client". This is the
  multi-client time saver and replaces the template library.

### What it leaves out on purpose
Week grid, draft and publish, scheduling for next week or later, swaps,
shopping lists, recipes with method or photos, AI drafting, pre- and
post-workout slots, plan totals, and plan-adherence grades. Each of these can
be added later without moving what ships. Putting them in a v1 would bring
back the costs in section 3.

## 5. How much of the value it delivers (inference)

| Job the coach is hiring a meal plan for | Full planner | Suggested meals |
|---|---|---|
| "Give my client ideas that hit their macros" | yes | yes (macros shown per meal) |
| "Different food on training vs rest days" | yes | yes (via existing day types) |
| "Make logging easier so they comply" | partly (Everfit: several taps) | **better** (one tap, inside the slot) |
| "See whether they actually ate what I suggested" | sometimes | yes (figure per meal) |
| "Hand over a fixed 7-day menu" | yes | partial (no per-date schedule) |
| "Shopping list, recipes, generated plans" | yes | no |

My judgement is that about 70-80% of what a nutrition coach who already uses
targets wants is in the light shape. The jobs it misses belong to dietitian-style
meal planners (That Clean Life). That is a different buyer, and possibly one
with scope-of-practice exposure.

## 6. Answer to "it's good to have even if they don't use it"

That is true only if the feature **costs nothing when it's empty**. Checked
against both shapes:
- **Full planner, empty:** a rail item and route that sit unused for the coach,
  a Today section the client app has to hide, slot logic that changed for
  everyone (6 slots), and a second state model to QA on every release. **Not
  free.**
- **Suggested meals, empty:** nothing renders for the client, and the coach sees
  one collapsed Panel with an empty state. **Close to free**, and both
  surfaces build on code that already exists.

## Open questions (for team-log once the feature folder is opened)
- **PM:** Is "Logged N of last 14 days" in scope for v1, or only the list?
  Should suggestions be framed as "suggestions" (not "plan") for scope-of-
  practice reasons? Who confirms that legally?
- **Architect:** Extend `saved_meals` with a coach author and RLS, or use a new
  table? Should log rows carry `suggested_meal_id` so the figure can be counted?
- **Marketing:** Owns the words: label for the client-side group (placeholder
  key `copy.suggested.label`, 20 characters max), button text, and empty state.

## Sources
1. Everfit, Complete Meal Plan builder: https://blog.everfit.io/introducing-the-complete-meal-plan
2. Everfit nutrition page (AI generator, 15K recipes, Recipe Books): https://everfit.io/nutrition
3. Everfit help, Client App: Structured Meal Plans: https://help.everfit.io/en/articles/9423729-client-app-structured-meal-plans
4. Everfit help, Client App: Flexible Meal Plan: https://help.everfit.io/en/articles/9896107-client-app-flexible-meal-plan
5. Trainerize, meal plan uploads and Evolution Nutrition: https://www.trainerize.com/blog/guide/train-clients-online-trainerize-app/impress-clients-online-meal-plans/
6. Trainerize, Introducing the Smart Meal Planner: https://www.trainerize.com/blog/introducing-the-smart-meal-planner
7. Trainerize, Introducing Trainerize Meal Planning: https://www.trainerize.com/blog/introducing-trainerize-meal-planning/
8. ABC Trainerize ideas forum, "Allow trainers to enter own meals into the smart meal planner": https://ideas.abcfitness.com/forums/167887-coach-trainer-trainerize/suggestions/45173332-allow-trainers-to-enter-own-meals-into-the-smart-m?page=3
9. ABC Trainerize ideas forum, "Built-in meal plan generator/builder": https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/38427025-built-in-meal-plan-generator-builder-that-gives-me
10. G2, That Clean Life reviews: https://www.g2.com/products/that-clean-life/reviews
11. Coachway help, Nutrition FAQs: https://intercom.help/coachway/en/articles/14642858-nutritions-faqs
12. A search for CalCoach's public meal-plan docs returned nothing; its feature set is taken from the team brief.
13. NASM, offering nutrition advice: https://blog.nasm.org/nutrition/offering-nutrition-advice
14. ACE, nutrition scope of practice for personal trainers: https://www.acefitness.org/resources/pros/expert-articles/6248/nutrition-scope-of-practice-what-you-can-do-as-a-personal-trainer/
15. NANP, legislative affairs (state law categories): https://www.nanp.org/legislative-affairs

Facts are the repo citations (file:line) and the numbered sources. Anything
marked "inference" or "my judgement", and the matrix-cell and value-share
estimates, are opinion.
