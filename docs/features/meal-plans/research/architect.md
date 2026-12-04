# Meal plans: what it costs to build and run (architect research)

2026-12-04 · Solutions architect · Answers the founder's question "does it cost us anything to build meal plans?" for the cost side only. Demand is covered in the PM's and marketing's research.

Labels: **[code]** means read in this repo at the cited path. **[ext]** is an outside fact with its source URL. **[inf]** is my inference or estimate. Every size and dollar estimate is **[inf]**.

---

## Verdict (cost side)

**Yes, it costs something. The minimal version costs little; CalCoach parity costs a lot.**

- **(a) Minimal version: small to medium build.** About one team cycle, the size of client migration. It adds 1 table, 3 RLS policies, 0 edge functions, 0 changes to `nutrition_log`, grading, reports or iOS native code, and $0 in data or AI spend. The repo already has most of the parts: saved meals, the snapshot and expand helpers, the "log a meal in one tap" container, the USDA proxy and weekday resolution for day types.
- **(b) CalCoach parity: about 3 to 4 times the minimal version.** It adds four cost centres the minimal version avoids:
  - 6 meal slots, which means a migration on `nutrition_log`, the core health table.
  - Versioned plans, needed if adherence is ever graded.
  - An AI drafting function with real per-call spend.
  - A scope-of-practice exposure if AI writes individualized plans.
- **The main ongoing cost is not money.** It is a second authoring surface that every later change to foods, saved meals, slots or targets has to keep working. There is also the opportunity cost: it displaces referral tracking and help pages, which directly serve distribution, our one constraint.

If the founder wants it "to have even if they don't use it", build **(a) only**, and build it so that **(b)** can be added later without a migration on `nutrition_log`. That is possible; see §3.

---

## 1. What exists today that meal plans can reuse

| Existing piece | Where | Reuse |
|---|---|---|
| Saved meals: named bundles of foods, owner-only RLS | `supabase/migrations/20260615020000_saved_meals.sql` **[code]** | A coach can own `saved_meals` rows too, since the policy is just `user_id = auth.uid()`. That gives a **coach meal library with no schema change**. The coach-side UI to manage it does not exist yet; today only the client Log page has it (`src/pages/Log.jsx:536-813`). |
| Snapshot and expand helpers | `src/utils/savedMeals.js` (`itemsFromEntries`, `entriesFromItems`, `mealTotals`) **[code]** | `entriesFromItems(items, { loggedMealId, loggedMealName })` already turns a bundle into `nutrition_log` rows grouped as one expandable meal. "Log the suggested meal in one tap" is this function with a plan meal as input. |
| Logged-meal container | `nutrition_log.logged_meal_id/name` (`20260615050000_logged_meal.sql`), `groupLoggedMeals` in `src/utils/meals.js` **[code]** | A meal logged from a plan shows up in the client diary and the coach's ClientView as one named meal with no new rendering. |
| Meal slots | `MEALS` in `src/utils/meals.js`, plus a DB check `meal in ('breakfast','lunch','dinner','snack')` (`20260615010000_nutrition_meal.sql:11-12`) **[code]** | The minimal version keeps these 4 slots. Pre- and post-workout slots (CalCoach's 6) need that constraint changed on `nutrition_log`. |
| Day types per weekday | `targets.day_plans` (`20261102000000_target_day_plans.sql`), `resolveDay` in `src/utils/targetHistory.js` **[code]** | The plan editor can show each weekday's plan total against that weekday's resolved target ("Training day: 2,400 kcal target, plan 2,310"). Read-only use, so no change to grading. |
| Coach writes client-owned data under RLS | `"Coaches can set targets for their clients"` (`20260615000100_coach_access_active_only.sql:40`), `client_plan_locked` (`20261026010000_coach_owned_targets.sql`) **[code]** | The same policy shape covers a coach writing a client's plan while the relationship is active. |
| Food search | `supabase/functions/food-search` (USDA FDC proxy; any signed-in user, so coaches too) plus barcode via OpenFoodFacts **[code]** | Coach authoring reuses it unchanged. |
| AI call pattern | `call-prep`, `weekly-report` (Opus 5.5), `nutrition-coach` (Haiku 4.5), `_shared/anthropic.ts`, `_shared/aiCache.ts`, the `check_rate_limit` RPC, `_shared/mfa.ts` **[code]** | Parity's "AI drafts a plan" would copy this pattern: auth, MFA gate, rate limit, cache, fallbacks. |
| Erasure and export | `delete-account/index.ts:405-447` (fail-closed list), `Profile.jsx:351` `exportData` (kept "in sync with the delete-account erasure list") **[code]** | Each new table costs one erasure line per owner column and one export query. |
| RLS test harness | `scripts/rls-local-setup.sh`, `npm run test:rls` **[code]** | New policies get cases here. |

**[inf]** The expensive half of a meal-plan feature (the food model, macro math, logging a bundle, rendering a bundle) is already built and in production. What is missing is the coach authoring surface, the plan storage, and the client "today's suggested meals" card.

---

## 2. Size calibration from shipped features [code]

Diff size of recent merges (`git diff --shortstat <merge>^1 <merge>`):

| Feature | Files | Lines added | Shape |
|---|---|---|---|
| Photo-share consent `08c1d05` | 16 | 855 | 1 table, RLS, erasure, UI card |
| Target history `f39c01a` | 33 | 1,110 | versioning trigger, grading change |
| Two-factor `7fa1255` | 38 | 1,282 | DB-enforced, new settings UI |
| Day targets `5ef3a23` | 23 | 1,425 | jsonb column + validator, editor component |
| Client migration `4de769b` | 29 | 2,248 | 4 functions, bulk UI, import |
| First-run guidance (team-built, on `feat/first-run-guidance`) | 95 (incl. docs and screenshots) | 2,218 | 5 leads, 6 review rounds |

---

## 3. (a) Minimal version: estimate

**Scope assumed:** a coach builds one repeating week of suggested meals for one client from foods, search or their saved meals. The client sees "Today's suggested meals" on the Today tab and logs one in a tap. No draft or publish step (saving is publishing), no scheduling, the 4 existing slots, no AI, no adherence grading.

### Data [inf]: one table, jsonb body (the `day_plans` precedent)

```sql
create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  coach_id  uuid references auth.users(id) on delete set null,
  name text not null default 'Meal plan',
  -- [{ weekday 0-6, slot 'breakfast'|'lunch'|'dinner'|'snack', name, items:[{food,calories,protein,carbs,fat,serving_size,serving_unit}] }]
  meals jsonb not null default '[]'::jsonb check (public.valid_meal_plan(meals)),
  updated_at timestamptz not null default now(),
  unique (client_id)                -- one active plan per client in (a)
);
-- RLS: client select own; coach all where active coach_clients row (same shape as targets);
-- grants: select/insert/update/delete to authenticated; same to service_role (erasure).
```

Why one table with jsonb rather than three relational tables (plan, meal, item):
- It is edited and read as one document.
- It is 1 policy set instead of 3, 1 erasure line instead of 3, and 1 grant probe instead of 3.
- `valid_meal_plan()` bounds the size (for example, at most 7 × 4 meals with at most 20 items each), the same way `valid_day_plans` does.
- Items are **snapshotted**, not referenced. A coach's `saved_meals` are owner-only, so the client could not read a reference anyway, and editing the coach's library must not silently change a plan already in use.

What this avoids:
- **No change to `nutrition_log`.** A logged plan meal is ordinary rows with `logged_meal_id`/`logged_meal_name`, so grading, the heatmap, reports, call prep and CSV export are untouched.
- No versioning trigger, because nothing is graded against the plan.

### Files [inf]

| File | New/edited | Est. lines |
|---|---|---|
| `supabase/migrations/2026120x_meal_plans.sql` | new | 80–120 |
| `src/utils/mealPlans.js` + `.test.js` (validate, totals per weekday vs `resolveDay`, today's meals, expand to entries via `entriesFromItems`) | new | 150 + 200 |
| `src/components/MealPlanEditor.jsx`: coach week grid (7 × 4), add from search, add from coach's saved meals, copy day to day | new | 450–650 |
| `src/pages/ClientView.jsx`: a "Meal plan" section in the SectionRail | edited | 40–80 |
| Coach saved-meal library management (create or rename a coach `saved_meals` row from the editor) | new/edited | 100–200 |
| `src/components/TodayPanel.jsx` or `src/pages/Log.jsx`: "Suggested today" card with one-tap log | edited | 120–200 |
| `supabase/functions/delete-account/index.ts`: `meal_plans?client_id=eq.` and `?coach_id=eq.` | edited | 2 |
| `src/pages/Profile.jsx` export: one query + payload key | edited | 3 |
| RLS harness cases (client cannot write while locked, coach cannot after offboard, other coach cannot read) | edited | 60–100 |
| Notification "Your coach updated your meal plan" (reuse `notifications` insert like targets) | edited | 20–40 |
| **Total** | | **~1,300–1,800 lines, ~15–20 files** |

**Effort [inf]:** about one team cycle, comparable to day targets or client migration. The editor is the bulk and the risk: it is a dense grid that has to work at phone width in the Capacitor app.

**Ongoing [inf]:**
- One more screen in the state × width × theme × data screenshot matrix: editor empty, partial, full and over-target, plus the client card none, some and all logged; ×3 widths ×2 themes, roughly 40 shots.
- Two more RLS paths to keep correct.
- One more table on the prod-grant probe list (prod grants have drifted before, per `20261203000000_service_role_grants.sql` and the follow-ups).
- $0 per month.

---

## 4. (b) CalCoach parity: estimate

Parity as described (my source is the task brief, not first-hand): week grid, day editor, 6 slots including pre- and post-workout, add from favourites, draft to publish, assign this week, next week or later, and AI drafts a plan. These are the **additions on top of (a)**:

| Addition | Why it is expensive | Est. lines [inf] |
|---|---|---|
| **6 slots (pre/post-workout)** | Changes the check constraint on `nutrition_log`, the core health table, plus `MEALS`, `groupEntriesByMeal`, the Log slot picker, ClientView diary, history import mapping and CSV export. The plan is no longer self-contained; every diary screen changes. | 200–350 + a migration on a hot table |
| **Plan templates, separate from assignments** | Coach-owned `meal_plan_templates` plus per-client assignments, so 2 or more tables and policy sets. Copy-on-assign semantics. | 300–500 |
| **Draft to publish** | Two states, so client RLS must hide drafts (`status = 'published'`) and the editor needs publish and unpublish actions, a "changes not published" state, and a notification on publish. | 200–300 |
| **Scheduling (this week, next week, later)** | Dated assignments (`starts_on`, `ends_on`), overlap rules, a resolver for "which plan is in force on date D" (a second `resolveDay`), the coach's timezone against the client's, and a view of upcoming plans. | 300–500 |
| **AI drafting** | New edge function (auth, MFA, rate limit, cache, fallbacks), a prompt grounded in the client's targets, day types and favourites, **macro verification** (the model's numbers must be recomputed from real foods or a coach will publish a plan whose totals are wrong), and a review UI. | 400–700 |
| **(Likely next ask) plan adherence in grading or reports** | Grading days against a plan that can change means versioning plans the way `target_versions` versions targets. Reports and call prep would gain a section. This is the target-history feature again. | 800–1,200 |

**Total for (b) [inf]:** about 3,500–5,500 lines on top of (a), or **3 to 4 team cycles**, without adherence grading. With adherence grading it is 4 to 5 cycles.

### AI spend (parity only)

Model prices **[ext]** (Anthropic pricing as cached in the `claude-api` skill, 2026-11-03; https://platform.claude.com/docs/en/about-claude/pricing):

| Model | Input / Output per 1M tokens |
|---|---|
| Opus 5.5 (used by call prep and weekly report) | $4 / $20 |
| Sonnet 5.5 | $2 / $10 |
| Haiku 4.5 (used by `nutrition-coach`) | $1 / $5 |

Per draft **[inf]**: about 3–4k input tokens (targets, day types, top 50 favourites, constraints) and about 6–10k output tokens. A 7 × 6 plan as JSON is around 4k tokens, and Opus 5.5 always thinks, so thinking is billed as output.

| Model | Cost per draft | 200 drafts a week (10 coaches × 20 clients × 1) | Per month |
|---|---|---|---|
| Opus 5.5 | ≈ $0.13–0.22 | ≈ $26–44 | ≈ $110–190 |
| Sonnet 5.5 | ≈ $0.07–0.11 | | ≈ $55–95 |
| Haiku 4.5 | ≈ $0.04–0.05 | | ≈ $15–25, at lower quality |

- Regenerations ("try again") plausibly double these figures.
- Grounding macros through a tool-use loop over `food-search` adds turns and roughly 1.5–2× the tokens.
- Gardnr is free during early access, so this is unrecovered spend. It is small in dollars but not zero, and it scales with clients rather than coaches.

---

## 5. Data and licensing costs

| Source | Cost | Obligation |
|---|---|---|
| USDA FoodData Central (already used by `food-search`) | Free | Public domain under CC0 1.0. Attribution is requested, not required. Default limit 1,000 requests per hour per IP, and more on request. **[ext]** https://fdc.nal.usda.gov/api-guide · https://fdc.nal.usda.gov/faq |
| Open Food Facts (barcode, already used) | Free | ODbL: attribution plus share-alike. We already carry this obligation; meal plans store OFF-derived items the same way saved meals do, so **[inf]** nothing new. **[ext]** https://wiki.openfoodfacts.org/ODBL_License · https://openfoodfacts.github.io/openfoodfacts-server/api/tutorials/license-be-on-the-legal-side |
| Recipe APIs (only if the feature grows into recipes with instructions or photos) | Paid | Edamam Recipe Search is reported at about $9, $99 or $399 a month by third parties, and its terms restrict caching or copying its data **[ext]** https://developer.edamam.com/edamam-recipe-api · https://apis.io/plans/edamam/edamam-plans-pricing/. Spoonacular has a free tier plus paid point-based tiers; official prices were not retrievable **[ext]** https://apis.io/plans/spoonacular/spoonacular-plans-pricing/. **[inf]** Not needed for (a) or (b): coaches build from foods and their own meals. Recipes are where a fixed monthly cost and licence restrictions would come in, so keep them out of scope. |

**USDA rate limit [inf].** Coach authoring searches in bursts (one editor session might run 30–60 searches). `food-search` calls FDC from Supabase edge IPs with one API key. At 10 coaches this is far below 1,000 an hour. If the editor searches as you type, it needs the debounce the Log form already has.

---

## 6. Privacy and compliance

- **Data touched [inf].** A meal plan is a coach's recommendation about what a named client should eat, aligned with their targets and goal. Treat it as consumer health data. MHMDA covers information that identifies a consumer's past, present or future physical or mental health status, including data derived or extrapolated from other information **[ext]** https://lawfilesext.leg.wa.gov/Law/RCWPDF/RCW%20%2019%20%20TITLE/RCW%20%2019%20.373%20%20CHAPTER/RCW%20%2019%20.373%20%20COMBINEDCHAPTER.pdf · https://atg.wa.gov/protecting-washingtonians-personal-health-data-and-privacy. A diet plan tied to a cut or bulk goal plausibly meets that test. It sits in the same category as targets, which we already treat this way.
- **Erasure and export.** The plan must be added to the fail-closed `delete-account` list (both `client_id` and `coach_id`) and to `exportData`. `service_role` needs DELETE on the new table, and the prod grant probe has to confirm it. A missed grant here silently strands health data; that is how `weight_log` was missed before (see the comment at `delete-account/index.ts:449-459` **[code]**).
- **Offboarding and coach lapse [inf, decision for PM].** The coach-lapse rule is "clients keep everything" (`20261111000000_coach_lapse.sql`). The least surprising choice is that the client keeps read access to the last plan after offboarding, and the coach loses all access (the active-only policy, as for targets). That costs nothing extra if client select does not depend on the relationship.
- **Scope of practice (cost for AI drafting, not for (a)).** In many states a non-licensed coach may give nutrition guidance, but some states reserve individualized diet design or medical nutrition therapy for licensed dietitians. The rules vary by state and many sources are dated **[ext]** https://www.shb.com/-/media/files/professionals/d/dammrichthomas/summaryofstatestatutesgoverningtheprovisionofnutritionaleducationandadvice.pdf · https://www.nebraskalegislature.gov/laws/statutes.php?statute=38-1812 · https://www.theana.org/wp-content/uploads/2024/04/CNS-State-By-State-Practie-Rights_Updated-Nov-2024-1.pdf.
  - **[inf]** A coach typing suggested meals is the coach's own practice, and our Terms already put that on them.
  - **[inf]** Gardnr's own AI generating an individualized plan for a named client moves Gardnr closer to being the author. That is a legal-review cost (Terms and disclaimer copy at least) before AI drafting ships, not a code cost.
- **No HIPAA change.** Nothing here makes Gardnr a covered entity or a business associate.

---

## 7. iOS

**[code]** The iOS app is the Capacitor wrapper (`ios/App`), so meal plans need no native code and no new entitlements. **[inf]** The cost is testing, not building:
- a simulator rebuild after each UI change;
- the dense editor grid at 390 px wide;
- adding these screens to the founder's end-of-project real-iPhone pass.

App Store review risk: none specific to (a). AI-generated diet advice in (b) is health content the reviewer may ask about.

---

## 8. Risks and rollback

| Risk | (a) | (b) |
|---|---|---|
| Migration on `nutrition_log` | none | 6 slots needs a check-constraint change on the hottest table. Rollback needs a down-migration that has to handle rows already logged as `pre_workout`. |
| RLS mistake exposes one client's plan to another coach | 1 table, the existing policy shape, harness cases | 2–3 tables plus a draft-hiding predicate, so more surface |
| Prod grant drift | one table to probe | three tables to probe |
| Wrong macros published to a client | the coach typed them; totals come from food data | AI numbers need recomputing before display |
| Rollback | drop the table, hide the section (additive, nothing else reads it) | the same plus reverting the slot constraint and the AI function |

---

## 9. Test cost [inf]

- **Unit tests (vitest; 495 tests today across `src/utils/*.test.js` [code]):**
  - (a) adds about 25–40: the validator mirror, per-weekday totals against `resolveDay`, today's meals across the Sunday/Monday boundary, `entriesFromItems` expansion with a container id, and a double-tap that must not double-log.
  - (b) adds about 80–120: the scheduling resolver, publish state, slot mapping and AI output validation.
- **RLS harness:** (a) adds about 6 cases, (b) about 15.
- **Screenshots:** (a) is about 40 shots (the matrix in §3). (b) is about 120 or more (templates, drafts, schedule, the AI review state).

---

## 10. Bottom line for the PM and the founder

1. **Money:** (a) costs $0 a month. (b) costs about $55–190 a month in AI at 10 coaches, depending on the model, plus legal review before AI drafting ships. No food-data or licensing cost in either, as long as recipes stay out of scope.
2. **Build:** (a) is about one team cycle (~1,300–1,800 lines). (b) is about 3 to 4 more (~3,500–5,500 lines), or 4 to 5 with adherence grading.
3. **Ongoing:** (a) adds one authoring surface, one table, two RLS paths and about 40 screenshots. (b) adds a second diary model (6 slots) that every logging change has to respect.
4. **Opportunity:** the real price is time taken from referral tracking and help pages, which serve distribution.
5. **Recommendation (feasibility only; scope is the PM's call):** if we build, build (a):
   - snapshot items into one jsonb plan per client;
   - log through the existing logged-meal container;
   - leave `nutrition_log`, grading and reports alone.

   That keeps every (b) feature addable later without touching the diary, except pre- and post-workout slots, which should wait until coaches actually ask for them.
