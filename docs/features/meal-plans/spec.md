# Suggested meals: spec

Rev 2 · 2026-12-04 · PM. Brief: `research/verdict.md`. Founder decisions of 2026-12-04 are fixed inputs (marked **[F]**). Rev 2 folds in the PM rulings on team-log Q1-Q19 (see team-log `## Rulings`) and lines up with `ux.md` rev 1, `design.md` rev 1 and `copy.md` rev 1. Where those docs settle a detail (caps, table shape, words), they are the source; this spec states only what a reviewer checks.

Slug: `meal-plans` (folder name only; the product never says "meal plan").

## 1. Problem

Coaches already suggest meals. Today they do it in DMs, PDFs and Google Docs, outside the app where the client logs. Two things go wrong:

1. **The client has to retype it.** A coach's "chicken rice bowl for lunch on training days" lives in a chat thread. The client searches each food by hand, so they log something looser, or skip the log.
2. **The coach can't see whether the client eats it.** When a client drifts off their targets, the coach can't tell "ignores my meals" apart from "eats my meals but snacks at night". That difference changes what the coach says next.

Gardnr can fix both without becoming a meal planner: the coach writes a few named meals for one client, they appear in the slot the client already logs into, one tap logs them, and the coach sees a plain count of how often each one was logged.

## 2. Who it is for

- **Primary: the coach** (1 to 30 clients, non-dietitian, US) who sends "sample meals" or "go-to meals" today. Evidence: certification bodies steer this coach towards example meals and swaps rather than individualized plans (research/pm.md §2); the top long-running Trainerize forum request is "let me put my own meals in" (research/designer.md §4, source 8).
- **Secondary: that coach's client**, on the phone, in the Today tab.
- **Not for:** dietitians writing medical nutrition therapy, coaches who sell weekly meal plans as a product, solo users (no coach, so nothing renders).

## 3. Product lens and distribution

- **Compliance:** "Logged N of last 14 days" per suggestion tells the coach whether a slipping client is skipping the coach's own meals. That is the reason this ships. Without that figure it would be a parity feature, and I would cut it.
- **Distribution:** indirect. It gives a yes to the DM question "do you do meal plans?" ("you can suggest meals, and see who actually logs them"), and it removes a reason to keep a second tool. It must not cost activation: first-run setup is untouched (AC 6).
- Sequencing: verdict.md put this after referral tracking. The founder chose to build it now **[F]**.

## 4. Success measure

Measured by the founder with read-only SQL on prod, 30 days after go-live (no new analytics events in v1):

- **Adoption:** at least 3 coaches with an active client have saved at least one suggestion.
- **Use:** at least half of the clients who hold a suggestion have logged one at least once (`nutrition_log.suggested_meal_id is not null`, or whatever link design.md settles).
- **Kill signal:** if no coach has saved a suggestion after 60 days, we build nothing further on it. It stays, because it renders nothing when unused.

## 5. Smallest version

### Coach (ClientView)
- One **Suggested meals** section on a client's page, placed directly after Targets (ux.md U1). With none, it is open and compact: the header with **Add meal** plus a one-line empty state (ux.md U2; `SectionHeader` hides its action when collapsed, so a collapsed empty section could not offer Add meal).
- **Add meal** opens a fixed-size modal: meal name, slot (Breakfast, Lunch, Dinner, Snack; required), day-type chips built from the client's existing day types (none selected means every day), and food rows added through the existing food search. Each food row has an amount the coach can change. Save publishes straight away.
- A second way in: **Suggest this meal** on a meal slot the client already logged on a day in the coach's view. It opens the same modal with that slot's foods and amounts copied in, the slot preset, and the name editable.
- Each suggestion row shows: name, slot, day types (or "every day"), calories, and **"Logged N of last 14 days"**. Coach can edit or delete each row.

### Client (Today tab, phone)
- For the day being viewed, an **empty** meal slot shows the suggestions for that slot whose day types match that day's day type. At most 2 rows inline; a third or more shows "N more", which opens the Saved meals modal.
- Each row: name, macros, calories (omitted when the coach hides calories for this client), and a **Log** control. The name is a read-only disclosure that lists the foods and amounts before logging (ux.md U6). One tap logs the suggestion's foods into that slot and that date as one ordinary logged-meal container (the same path as `logSavedMeal`, `src/pages/Log.jsx:732`), linked to the suggestion. The client can edit or delete it like any other entry.
- Once anything is logged in the slot, that slot's suggestions stop showing inline.
- The existing Saved meals modal gains a coach group listing every suggestion the client holds, so a suggestion can be logged into any slot or day.
- Which coach's suggestions show inline: with an active coach, only that coach's; with no active coach, every suggestion held (ux.md U8). The modal lists all held, with a former coach's under a separate past-coach group.
- The client never sees the 14-day figure or any count (ux.md U10).
- A client with no suggestions sees no change anywhere.

### Data (architect owns the shape in design.md)
- A new table owned by the client (`user_id`) with the authoring coach (`coach_id`). Foods are **copied in**, never referenced, so later edits elsewhere never change a suggestion.
- Coach reads and writes only their own suggestions, only while the coaching relationship is active (the policy shape of `targets`, `supabase/migrations/20260615000100_coach_access_active_only.sql:40`).
- Client reads all of their own suggestions, whether or not they have a coach. Client cannot insert, update or delete them **[F]** (read-only).
- One optional nullable link from `nutrition_log` rows to the suggestion they were logged from, so the 14-day figure is exact. No change to the `nutrition_log` slot rule.

## 6. Out of scope, and why

| Cut | Why |
|---|---|
| AI drafting, AI suggestions, auto-fill of any kind **[F]** | Moves authorship of individualized advice onto Gardnr; $55–190/month at 10 coaches with no revenue to cover it. Never in v1. |
| Week grid, per-date schedule, "this week / next week" | Day types already say "training day vs rest day food". Scheduling needs a second date resolver and its own page. |
| Draft and publish | Saving publishes. No coach evidence asks for drafts. |
| 6 slots (pre/post-workout) | Changes the `nutrition_log` slot rule and every diary screen for every user (`src/utils/meals.js:4`). |
| Recipes, method, photos, grocery lists, PDF export | Recipe data licences, dietitian buyer, not our coach. |
| Adherence grade or colour ("3 of 5 planned meals", red/amber/green) **[F]** | Would compete with per-day grading. The neutral count is the only signal. |
| Interpretive sentence next to the figure ("Rarely follows your meals") | Founder rule: coach cards show figures, the coach interprets. |
| Notes, "why", medical-condition or allergy fields **[F]** | Condition-specific meals are medical nutrition therapy almost everywhere, and a free-text reason widens the health data we hold. The only free text is the meal name. |
| Swaps / alternatives | The client can already edit what they logged. |
| Template library, copy to another client | Later, only when a coach asks. |
| Barcode scan and frequent-foods list in the coach modal | The coach is on desktop; search plus "Suggest this meal" covers authoring. |
| Client hiding or deleting a suggestion | Read-only per founder; revisit if a client asks (team-log Q3). |
| Notifications, nudges, report or call-prep mentions | No change to reports, call prep, digests or nudges in v1. |
| Landing page, IG or any marketing line | Lawyer review comes first (verdict.md legal guardrail 6). |
| Any price, plan gate, trial or card flow | Billing is off (`BILLING_ENABLED = false`). |

## 7. Acceptance criteria

Each is yes/no. Screenshot-only items are marked **[shot]**; a reviewer who cannot take the screenshot marks them PENDING, not FAIL. "Matrix" means the ux.md §9 matrix (375 / 768 / 1280 / 1512 × light / dark × none / one / many).

### Coach: authoring
1. A coach with an active client sees a "Suggested meals" section on that client's ClientView page, by default directly after Targets (appended at the end for a coach with a saved order). With no suggestions it is open and compact: header with Add meal, one muted line, no illustration, 104px tall at 1280 (ux.md U2). **[shot]** + code
2. Add meal opens a fixed-size modal with exactly these inputs: name (required), slot (one of Breakfast, Lunch, Dinner, Snack; required), day-type chips listing only that client's existing day types, and food rows added through the existing food search, each with an editable amount. Saving with no name, no slot, or no food row is refused with an inline message. **[shot]** + code
3. Saving creates one row; it appears in the list without a reload, and the client can see it on their next load. No draft state exists.
4. The coach can edit any field of a suggestion they wrote, and delete it after one confirm. Deleting a suggestion does not delete or change any `nutrition_log` row already logged from it.
5. "Suggest this meal" is available on a logged meal slot in the coach's view of a client's day and opens the modal with that slot's foods and amounts copied in and the slot preset. Nothing is saved until the coach presses Save.
6. The section is not part of first-run setup steps, not on the coach dashboard roster, and adds nothing to the empty Clients page. (Diff check: no change to first-run or roster files for this feature.)

### Coach: the compliance figure
7. Each suggestion row shows name, slot, day types (or the every-day label), calories and the text "Logged N of last 14 days", where N is the number of distinct dates, in the 14 dates ending on the coach's view of "today" for that client, that have at least one `nutrition_log` row linked to that suggestion. N = 0 shows "Logged 0 of last 14 days" unless copy.md replaces it with an equally neutral form. Proven by a unit test covering 0, a repeat on the same date (counts once), a date 15 days back (not counted), and a deleted log row (not counted).
8. The figure is plain text in the standard text colour: no red, green or amber, no badge, pill, dot, bar or icon, and no sentence that interprets it. **[shot]** + code
9. Logging the same foods by hand, without the suggestion's Log control, does not count towards N. Editing, moving, ungrouping or regrouping a logged suggestion keeps it counted. **Repeat** on a container that carries the link carries it to the new rows (counts); copy-from-another-day does not (does not count). Proven by code reading of every `nutrition_log` insert/update in `Log.jsx` (design.md A8).

### Client: Today tab
10. On the day being viewed, an empty slot shows suggestions for that slot whose day types include that day's day type (or that have no day types). Suggestions tagged only with other day types do not show. Proven by a unit test of the filter. **[shot]** for the rendered slot.
11. At most 2 suggestion rows show inline per slot; with 3 or more, a "N more" control opens the Saved meals modal. **[shot]**
12. Each inline row shows name, macros, calories (omitted when `hide_calories` is on) and a Log control, with no dot, badge or tint. The name is a disclosure (`aria-expanded`) that lists the foods and amounts read-only. **[shot]** + code
13. One tap on Log inserts the suggestion's foods into that slot and date as one logged-meal container (shared `logged_meal_id`, `logged_meal_name` = suggestion name) linked to the suggestion; the client can edit and delete it like any other entry. The insert reuses `entriesFromItems` (`src/utils/savedMeals`).
14. Once the slot has any entry, its suggestions no longer render inline in that slot.
15. The Saved meals modal shows the suggestions the client holds above their own saved meals: a current-coach group, and a separate past-coach group when they hold a former coach's. Coach rows have no rename or delete. Each can be logged into the slot chosen in the existing "Log to:" picker. Inline (AC 10-11) shows only the active coach's suggestions, or all held when the client has no active coach; proven by a unit test of `visibleToClient`.
16. A client with zero suggestions sees no new UI on Today or in the Saved meals modal, and no new empty state. **[shot]**
17. A client cannot create, edit or delete a suggestion, in the UI or through the API (RLS test: client insert/update/delete on the table is refused).

### Leaving a coach
18. After the relationship stops being active (offboard either side), the former coach can neither read nor write that client's suggestions (RLS test), and the client still reads them and can still log them. **[F]** Coach lapse does not end the relationship for any table (`20261111000000_coach_lapse.sql`); the existing paywall covers it and is not retested here.
19. A new coach of the same client cannot read, edit or delete suggestions written by a previous coach (RLS test). A new coach is not blocked by the cap by a former coach's rows (cap is per client and author).

### Data and no-regression
20. `nutrition_log` keeps exactly its four slots plus null; the only change to it is one nullable link column (or whatever design.md chooses for the link), which leaves existing rows untouched.
21. No change to grading, Complete Day, compliance heatmap, reports, call prep, weekly digest, nudges, any edge function other than `delete-account`, or `ios/` native code. (Diff check.)
22. Food items are stored on the suggestion itself; editing the client's saved meals or deleting a food elsewhere does not change an existing suggestion.
23. `npm run build`, `npm run lint` and `npx vitest run` pass; new unit tests cover the 14-day count and the day-type filter. The RLS cases in AC 17–19 are written in the `test:rls` suite; that suite needs the local stack, which the team may not start, so if it has not been run the reviewer marks those cases PENDING (not FAIL) and reviews the policy SQL against them instead.

### Legal and privacy guardrails
24. **No AI.** No code path in this feature calls an LLM, `nutrition-coach`, or any new edge function; nothing pre-fills a suggestion except the coach's own "Suggest this meal" copy of foods the client logged. (Grep + diff check.) **[F]**
25. **Words.** No user-facing string added by this feature contains "meal plan", "plan" as a noun for suggestions, "personalized", "personalised", "custom", "prescribe" or "prescription" (case-insensitive grep over the diff). The section is called "Suggested meals". **[F]**
26. **No condition fields.** The new table has no column for a medical condition, allergy, diagnosis, reason or free-text note; the meal name is the only free text, 1-60 characters, and the items validator rejects any key outside the seven food fields. Caps enforced in the database: 30 suggestions per client and author, 20 foods per suggestion (design.md A6). **[F]**
27. **Erasure.** `supabase/functions/delete-account/index.ts` deletes the new table by both the client column and the coach column inside the fail-closed `deletions` list, ordered so no foreign key blocks it; the migration grants `service_role` DELETE on the table. A coach deleting their account removes the suggestions they wrote (team-log Q4). **[F]**
28. **Export.** `exportData` in `src/pages/Profile.jsx` exports the new table for the client (every suggestion they hold, from any coach) and for the coach (suggestions they wrote for clients they still coach; a former client's rows are that client's record), and the comment there still says it matches the erasure list. **[F]**
29. **No marketing.** `src/pages/landingContent.js`, the landing page and the Terms are unchanged by this feature.
30. **No billing.** Nothing in the feature reads `BILLING_ENABLED`, shows a price or plan, or is gated on a subscription.

### Coach: reading the figure
31. When the section holds at least one suggestion, one muted line under the section header defines the figure (copy key `coach.row.figureHelp`: what counts, what does not). It defines the count and does not judge it: no adjective, no comparison, no colour. Hidden when the section is empty. **[shot]** + code

### Go-live checklist (founder only, not part of build sign-off)
- Prod migration applied by the founder; then probe prod that `service_role` has DELETE on the new table (memory: prod grants drifted before).
- `delete-account` redeployed to prod in the same go-live.
