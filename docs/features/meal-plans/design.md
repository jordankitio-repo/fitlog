# Suggested meals: architecture

Rev 2 · 2026-12-04 · Solutions architect (rev 2 applies PM rulings Q18/Q15 fixes: Log.jsx Repeat and button count, figure-definition line; no schema change). Implements `ux.md` rev 1 within `spec.md` rev 2. Brief: `research/verdict.md`. Founder decisions of 2026-12-04 are marked **[F]**. Nothing here is executed: no migration applied, no function deployed, nothing committed.

Labels: **[code]** = read in this worktree at the cited path. Everything else is a design decision made here.

---

## 0. Decisions this doc makes

| # | Decision | Why |
|---|---|---|
| A1 | **New table `suggested_meals`, not `saved_meals`.** | `saved_meals` is owner-only for every verb (`20260615020000_saved_meals.sql`, policy `user_id = auth.uid()`) and the client edits, renames and deletes them in the Saved meals modal (`src/pages/Log.jsx:775-815`). A coach suggestion must be client-readable, client-unwritable **[F]**, coach-writable only while active, and carry the author. Putting that on `saved_meals` means a `coach_id` column, split policies and a "read-only if coach_id is set" rule threaded through every existing saved-meal code path, on a table that is the client's own convenience. A separate table touches none of that. Verdict.md leaned the same way; this settles it. |
| A2 | **Foods are a `jsonb` array on the row**, not a child items table. | Read and written as one document; an edit is one atomic `update` (a child table would be delete-then-insert from the browser). One policy set, one erasure pair, one grant probe. Size and shape bounded by a check function, the `targets.day_plans` precedent (`20261102000000_target_day_plans.sql`). Items are the same 7 keys as `saved_meal_items`, so `entriesFromItems` takes them unchanged. |
| A3 | **Owner is the client (`user_id`), author is `coach_id`.** RLS shaped like `targets`: client reads own always; coach reads/writes only rows they wrote, only while `coach_clients.status = 'active'`. No client write policy at all. | Spec §5 Data, AC 17-19, **[F]** read-only after leaving. |
| A4 | **Link column `nutrition_log.suggested_meal_id uuid null references suggested_meals(id) on delete set null`** (team-log Q6, accepted). | Makes "Logged N of last 14 days" exact. Additive and nullable: the slot rule (`meal in (...)`, `20260615010000_nutrition_meal.sql`) is untouched (AC 20). `set null` keeps the client's food when a suggestion or its author's account goes. |
| A5 | **The figure is computed in the coach's browser** from one `nutrition_log` read (`suggested_meal_id, logged_date`, 14 dates) through a pure, unit-tested function. Nothing is stored, no RPC, no new grant. | Coach read goes through the existing active-only policy "Coaches can read clients nutrition logs" (`20260615000100_coach_access_active_only.sql:7`). Same "computed at view time" pattern as consistency. |
| A6 | **Caps (team-log Q7/Q14):** 30 suggestions per (client, coach); name 1-60 chars; 1-20 foods; food name ≤ 120; unit ≤ 16; calories 0-5,000 and each macro 0-1,000 per food; serving size > 0 and ≤ 10,000. Enforced in the database (check + trigger) and mirrored in `src/utils/suggestedMeals.js`. | Bounds the modal, a slot, and the health data held. Cap is per author so a new coach is never blocked by a former coach's rows they cannot see. |
| A7 | **Day-type tags (team-log Q1, as recommended):** `day_types text[]` holds day-type names (≤ 2, each ≤ 24 = `DAY_PLAN_NAME_MAX`, `src/utils/targetChecks.js:66`), plus a separate `other_days boolean` for base days. Tags whose name no longer exists in the client's current `targets.day_plans` are dropped at read time; if no named tag survives and `other_days` is false, the suggestion applies every day. | A boolean instead of a magic string in the array, because a coach may name a day type "Other". No migration of tags on rename. |
| A8 | **The link travels with the rows.** It is written only by the suggestion Log control (inline or Saved meals modal) and by **Repeat** on a container that carries it. Every edit, move, ungroup or regroup keeps it; delete removes it with the row. Copy-from-another-day does not carry it (it copies loose foods, not the container; `Log.jsx:924` already builds explicit columns). | AC 9: hand logging does not count; editing a logged suggestion keeps it counted. Repeat is the client re-logging the coach's meal in one tap. Flagged to the PM (team-log Q18). |
| A9 | **Coach access while lapsed is unchanged:** coach lapse never ends the relationship (`20261111000000_coach_lapse.sql`, header), so RLS keeps a lapsed coach's access exactly as for targets; the frontend paywall gates the page. | AC 18 lists "coach lapse" as ending access; it does not, for any table. Flagged to the PM (team-log Q17). |
| A10 | **`Modal` gains `height` and `footer` props** (team-log Q12, yes). | ux.md §3 needs a fixed frame and a fixed footer. The primitive has neither today (`src/components/Modal.jsx`: `maxHeight: '85vh'`, body only). |
| A11 | **Coach calls `food-search` unchanged** (team-log Q13, yes). | It accepts any real signed-in user (`supabase/functions/food-search/index.ts:44-57`), coaches included. It has no per-user limit; the cap is USDA's 1,000 requests/hour per key. The modal reuses the Log's 350ms debounce and stale-response guard, so a coach typing five foods is ~10-20 calls. No function change (AC 21). |
| A12 | **No AI, no edge function, no notification** **[F]**. | AC 21, AC 24. The only function touched is `delete-account`. |

---

## 1. What changes, file by file

Line figures are budgets for the engineer, not measurements.

| File | New / edited | What | Budget |
|---|---|---|---|
| `supabase/migrations/20261204000000_suggested_meals.sql` | new | Table, validators, guard trigger, RLS, `mfa_required`, grants, `nutrition_log.suggested_meal_id` + index (§2) | 150 |
| `src/utils/suggestedMeals.js` | new | Pure helpers (§4). No Supabase import. | 170 |
| `src/utils/suggestedMeals.test.js` | new | §8 unit cases | 260 |
| `src/utils/foodSearch.js` | new | `searchFoods(q)` lifted out of `Log.jsx:858-875` (the fetch only; each caller keeps its own seq guard) so Log and the coach modal share one call | 25 |
| `src/utils/savedMeals.js` | edited | `entriesFromItems(..., { suggestedMealId = null })` writes `suggested_meal_id`. Default null keeps every existing caller identical. | +3 |
| `src/utils/savedMeals.test.js` | edited | default null; id passed through | +15 |
| `src/components/Modal.jsx` | edited | `height` (tile: fixed `height`, replaces `maxHeight`; sheet: forces `is-tall`) and `footer` (rendered after the scrolling body, outside it). Both optional; every current caller unchanged. | +20 |
| `src/components/SuggestedMealsSection.jsx` | new | Coach section body: own fetch (suggestions + 14-day link rows, in parallel, on mount), list grid / narrow rows via container query, states (ux.md §2). Takes `clientId`, `coachId`, `dayPlans`, `onEdit`, `onAdd`, `onCount`. | 260 |
| `src/components/SuggestedMealModal.jsx` | new | Add/edit modal (ux.md §3): name, slot radiogroup, day chips, food search, food rows with amount scaling, total, validation, save/delete, dirty-dismiss confirm. Writes through Supabase directly (RLS is the guard). | 380 |
| `src/components/SuggestionSlot.jsx` | new | Client inline slot rows (ux.md §5): heading label, up to 2 rows with disclosure + Log, "N more". Presentational; Log.jsx passes data and callbacks. | 140 |
| `src/pages/ClientView.jsx` | edited | Key `suggestedMeals` in `REORDERABLE_KEYS` after `targets`, `SECTION_LABELS`, `COLLAPSED_DEFAULTS` (`false`), `destMeta` (count or `None`), section render with `SectionHeader` + Add meal; **Suggest this meal** on Breakfast/Lunch/Dinner/Snack slot headings (`:3806`); modal state; cap state shared with the section. | +90 |
| `src/utils/sectionIcons.jsx` | edited | `suggestedMeals` glyph (utensils path) | +2 |
| `src/pages/Log.jsx` | edited | `fetchSuggestions()` added to the awaited `loadDay` list (`:338`) and to `useTabReturn`; `coach_id` added to the existing `coach_clients` read (`:449`); slot rendering with `inlineForSlots`; U5 empty-day box rule; `logSuggestion(s, mealKey)`; **Repeat carries the link:** `repeatLoggedMeal` (`src/pages/Log.jsx:751`) builds its insert rows by hand (`:751-765`), so it must add `suggested_meal_id: e.suggested_meal_id ?? null` to each row (undo-after-delete re-inserts `select('*')` rows and already keeps it; copy-from-another-day, `:924`, stays without it); Saved meals modal groups (current / past coach); **Saved meals button count** becomes saved meals + held suggestions (sum), and the button shows when either exists. | +130 |
| `src/pages/Profile.jsx` | edited | `exportData` query + payload key (§6) | +4 |
| `supabase/functions/delete-account/index.ts` | edited | two lines in `deletions` (§6) | +4 |
| `tests/rls/suggestedMeals.test.js` | new | §8 RLS cases | 220 |
| **Total** | | ~1,870 incl. ~495 test lines; ~1,375 product lines, inside verdict.md's 1,000-1,500 | |

Not touched (AC 6, 21, 29, 30): first-run files, roster/CoachDashboard, TodayPanel, Progress, grading (`targetHistory`, `Complete Day`), reports, call prep, digests, nudges, every other edge function, `ios/`, `landingContent.js`, Terms, billing.

---

## 2. Data

### 2a. Table

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid pk default gen_random_uuid()` | |
| `user_id` | `uuid not null → auth.users on delete cascade` | the client; owner |
| `coach_id` | `uuid not null → auth.users on delete cascade` | the author; cascade = team-log Q4 (a deleted coach's writing goes) |
| `meal` | `text not null`, `in ('breakfast','lunch','dinner','snack')` | same values and name as `nutrition_log.meal` |
| `name` | `text not null`, trimmed, 1-60 chars | **the only free text [F]** (AC 26) |
| `day_types` | `text[] not null default '{}'`, ≤ 2 names, each 1-24 chars, no nulls | A7 |
| `other_days` | `boolean not null default false` | A7 |
| `items` | `jsonb not null`, `valid_suggested_meal_items(items)` | A2, A6 |
| `created_at`, `updated_at` | `timestamptz not null default now()` | `updated_at` stamped by trigger |

No condition, allergy, diagnosis, reason, note, goal or status column **[F]**. The items validator rejects any key outside the seven, so free text cannot be smuggled in as `items[].note`.

### 2b. Migration sketch

```sql
-- Suggested meals: a coach writes a few named meals for one client; the client
-- logs one in a tap. docs/features/meal-plans/design.md.
-- Client-owned, coach-authored, read-only to the client. Consumer health data:
-- delete-account and Profile exportData cover it.

create or replace function public.valid_suggested_meal_items(p jsonb)
returns boolean language plpgsql immutable set search_path = public as $$
declare e jsonb; k text;
begin
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) not between 1 and 20 then
    return false;
  end if;
  for e in select * from jsonb_array_elements(p) loop
    if jsonb_typeof(e) is distinct from 'object' then return false; end if;
    for k in select * from jsonb_object_keys(e) loop
      if k not in ('food','calories','protein','carbs','fat','serving_size','serving_unit') then return false; end if;
    end loop;
    if jsonb_typeof(e->'food') is distinct from 'string' or char_length(e->>'food') not between 1 and 120 then return false; end if;
    if jsonb_typeof(e->'serving_unit') is distinct from 'string' or char_length(e->>'serving_unit') not between 1 and 16 then return false; end if;
    if jsonb_typeof(e->'calories') is distinct from 'number' or (e->>'calories')::numeric not between 0 and 5000 then return false; end if;
    if jsonb_typeof(e->'protein') is distinct from 'number' or (e->>'protein')::numeric not between 0 and 1000 then return false; end if;
    if jsonb_typeof(e->'carbs')   is distinct from 'number' or (e->>'carbs')::numeric   not between 0 and 1000 then return false; end if;
    if jsonb_typeof(e->'fat')     is distinct from 'number' or (e->>'fat')::numeric     not between 0 and 1000 then return false; end if;
    if jsonb_typeof(e->'serving_size') is distinct from 'number'
       or (e->>'serving_size')::numeric <= 0 or (e->>'serving_size')::numeric > 10000 then return false; end if;
  end loop;
  return true;
end $$;

create or replace function public.valid_day_type_tags(p text[])
returns boolean language sql immutable set search_path = public as $$
  select coalesce(cardinality(p), 0) <= 2
     and not exists (select 1 from unnest(p) t where t is null or char_length(btrim(t)) not between 1 and 24)
$$;

create table if not exists public.suggested_meals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  coach_id    uuid not null references auth.users(id) on delete cascade,
  meal        text not null check (meal in ('breakfast','lunch','dinner','snack')),
  name        text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  day_types   text[] not null default '{}' check (public.valid_day_type_tags(day_types)),
  other_days  boolean not null default false,
  items       jsonb not null check (public.valid_suggested_meal_items(items)),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (user_id <> coach_id)
);
create index if not exists suggested_meals_user_idx  on public.suggested_meals (user_id, created_at);
create index if not exists suggested_meals_coach_idx on public.suggested_meals (coach_id);

-- Cap per (client, author), and who/whose never changes after insert.
create or replace function public.suggested_meals_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtext(new.user_id::text || new.coach_id::text));
    if (select count(*) from public.suggested_meals
         where user_id = new.user_id and coach_id = new.coach_id) >= 30 then
      raise exception 'suggested_meals_cap' using errcode = '23514';
    end if;
    new.created_at := now();
  else
    if new.user_id is distinct from old.user_id or new.coach_id is distinct from old.coach_id
       or new.created_at is distinct from old.created_at then
      raise exception 'suggested_meals: owner and author are fixed' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists suggested_meals_guard on public.suggested_meals;
create trigger suggested_meals_guard before insert or update on public.suggested_meals
  for each row execute function public.suggested_meals_guard();

-- RLS: the targets shape. Client reads own, always (keeps them after leaving [F]).
-- Coach: only rows they wrote, only while active. No client write policy.
alter table public.suggested_meals enable row level security;

create policy suggested_meals_client_read on public.suggested_meals
  for select to authenticated using (user_id = (select auth.uid()));

create policy suggested_meals_coach_read on public.suggested_meals
  for select to authenticated using (
    coach_id = (select auth.uid()) and exists (
      select 1 from public.coach_clients cc
       where cc.coach_id = suggested_meals.coach_id
         and cc.client_id = suggested_meals.user_id and cc.status = 'active'));

create policy suggested_meals_coach_insert on public.suggested_meals
  for insert to authenticated with check (<same predicate>);
create policy suggested_meals_coach_update on public.suggested_meals
  for update to authenticated using (<same>) with check (<same>);
create policy suggested_meals_coach_delete on public.suggested_meals
  for delete to authenticated using (<same>);

-- 2FA (20261202000000_two_factor.sql §2): its loop only covered tables that
-- existed then. A new table must add the restrictive policy itself.
create policy mfa_required on public.suggested_meals as restrictive for all to authenticated
  using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()));

-- Grants: explicit, because prod does not apply platform defaults
-- (20261203000000_service_role_grants.sql, 20261203000400_...).
revoke all on public.suggested_meals from anon;
grant select, insert, update, delete on public.suggested_meals to authenticated;
grant select, insert, update, delete on public.suggested_meals to service_role;

-- The link. Nullable, no default: metadata-only on nutrition_log. set null keeps
-- the client's food when a suggestion (or its author's account) goes.
alter table public.nutrition_log
  add column if not exists suggested_meal_id uuid
  references public.suggested_meals(id) on delete set null;
-- Serves both the FK's set-null lookup and the 14-day count.
create index if not exists nutrition_log_suggested_meal_idx
  on public.nutrition_log (suggested_meal_id, logged_date) where suggested_meal_id is not null;
```

Notes the engineer must keep:
- The coach predicate is written out in full in each policy (`<same>` above is shorthand), following the existing inline `coach_clients` subquery pattern.
- The new `nutrition_log` column inherits the table's grants (`20260615050000_logged_meal.sql`, header), so no grant line for it. Existing `nutrition_log` insert/update policies (own rows) cover the client writing it.
- Referential checks run as the table owner and bypass RLS, so a client inserting a linked row and the `set null` cascade on erasure need no extra grant.
- A client could write another suggestion's uuid into their own row. Harm is nil: every count filters `user_id = client`, and uuids are not guessable. No trigger for it.

### 2c. Prod probes (founder runs after `db push`, read-only)

Prod grants have drifted before (memory: prod has no users; `20261203000000` header). Run in the SQL editor:

```sql
-- 1. Table grants: expect authenticated and service_role with DELETE/INSERT/SELECT/UPDATE, no anon.
select grantee, string_agg(privilege_type, ',' order by privilege_type)
  from information_schema.role_table_grants
 where table_schema = 'public' and table_name = 'suggested_meals'
 group by grantee;
-- 2. Policies: expect 5 permissive + mfa_required (restrictive).
select policyname, permissive, cmd from pg_policies where tablename = 'suggested_meals' order by 1;
-- 3. RLS on.
select relrowsecurity from pg_class where oid = 'public.suggested_meals'::regclass;
-- 4. Link column and its FK action (expect confdeltype = 'n', set null).
select conname, confdeltype from pg_constraint where conrelid = 'public.nutrition_log'::regclass and confrelid = 'public.suggested_meals'::regclass;
-- 5. Erasure path: expect true twice.
select has_table_privilege('service_role', 'public.suggested_meals', 'DELETE'),
       has_table_privilege('service_role', 'public.suggested_meals', 'SELECT');
```

Plus the functional probe the 2026-12-01 grant fix used: with the service key, `DELETE /rest/v1/suggested_meals?user_id=eq.00000000-0000-0000-0000-000000000000` must answer 204, not 401/403/404.

---

## 3. Data flow

### Coach (ClientView)
- **Load:** `SuggestedMealsSection` on mount, in parallel:
  1. `suggested_meals.select('*').eq('user_id', clientId).eq('coach_id', me)`. RLS would scope it anyway; the filter states intent.
  2. `nutrition_log.select('suggested_meal_id, logged_date').eq('user_id', clientId).not('suggested_meal_id', 'is', null).gte('logged_date', today - 13).lte('logged_date', today)`. `today` = `toLocalDateString(new Date())`, the coach's local date, as ClientView already uses (`:881`).
- **Figure:** `loggedCounts(rows, today)` → `Map(id → N)`: N = distinct `logged_date` values in `[today-13, today]` (14 dates inclusive) with at least one row linked to that id. Rendered `Logged {N} of last 14 days`, plain `--color-text` (AC 7-8). A suggestion with no entry in the map is 0.
- **Write:** insert/update/delete straight to the table. Insert error `23514` with message `suggested_meals_cap` → cap state; anything else → `coach.modal.saveError`. After save the section re-reads (one round trip, no optimistic merge).
- **Suggest this meal:** `itemsFromSlot(group.entries)` copies the slot's rows (already in ClientView memory) into the 7-key shape; name pre-filled only when every row shares one `logged_meal_id` (ux.md 1b). Nothing is written until Save (AC 5).
- **Cap:** ClientView holds the count the section reports (`onCount`), so the slot-heading controls disable without a second query.

### Client (Log.jsx)
- **Load:** `fetchSuggestions()` = `suggested_meals.select('id, coach_id, meal, name, day_types, other_days, items, created_at').eq('user_id', me).order('created_at')`, awaited inside `loadDay` with the entries so slots paint once (ux.md §5 Loading). Clients with none get `[]` and nothing renders.
- **Active coach:** the existing `coach_clients` read (`Log.jsx:447-453`) adds `coach_id`. No new query.
- **Inline:** `inlineForSlots(entries, suggestions, { dayType, liveNames, activeCoachId })` where `dayType = dayTargets.day_type` (`Log.jsx:1350`) and `liveNames` = names in the client's current `targets.day_plans`. Returns, per empty slot in `MEALS` order, `{ shown: [≤2], more: n }`. U8: with an active coach only their rows; with none, all rows.
- **Log:** `logSuggestion(s, mealKey)` = `logSavedMeal` with `entriesFromItems(s.items, { ..., loggedMealId: crypto.randomUUID(), loggedMealName: s.name, suggestedMealId: s.id })`. Same toast and refresh. One insert, so a double tap is stopped by the existing `loggingMealId` guard.
- **Saved meals modal:** coach rows from the same `suggestions` state, split current/past by `activeCoachId`; `+ Log` → existing "Log to:" picker → `logSuggestion`.

---

## 4. `src/utils/suggestedMeals.js` (pure)

| Export | Contract |
|---|---|
| `SUGGESTION_CAP = 30`, `NAME_MAX = 60`, `FOODS_MAX = 20`, `WINDOW_DAYS = 14` | mirror the DB |
| `windowStart(today)` | `today - 13` as a date string (calendar arithmetic on the string, as `weekdayOf` does, so DST cannot shift it) |
| `loggedCounts(rows, today)` | `Map<id, n>`; ignores null ids and dates outside the window |
| `effectiveTags(s, liveNames)` | `{ names, otherDays, everyDay }` after dropping vanished names (A7) |
| `matchesDay(s, dayType, liveNames)` | everyDay, or `dayType ∈ names`, or `dayType == null && otherDays` |
| `visibleToClient(list, activeCoachId)` | U8 filter |
| `sortSuggestions(list)` | `MEALS` order, then `created_at` asc (never by the figure) |
| `inlineForSlots(entries, list, opts)` | per empty slot, `{ shown, more }`, max 2 shown |
| `itemsFromSlot(entries)` | logged rows → 7-key items, defaults as `itemsFromEntries` |
| `scaleItem(base, amount)` | macros scaled by `amount / base.serving_size`, rounded to integers (the stored type) |
| `checkSuggestion(form)` | `{ name?, meal?, items?, amount? }` errors, the four keys in ux.md §3 |
| `toRow(form, { userId, coachId })` | trimmed name, sorted tags, items |

---

## 5. UI

Implements ux.md as written; no new token, colour, font size or icon set entry.

- **Reused:** `SectionHeader`, `sectionCardStyle`, `.rep-row`, `.ds-row`, `.ds-fixbtn`, `ds-control`, `Button` (`muted`, `primary`, `danger`, `action`, `ghost`), `Pill`, `Field`, `IconButton`, `Icon` (`right`, `x`, `plus`), `Skeleton`, `ConfirmDialog`, `Reveal`, `useFocusTrap`, `DroppableMeal`, `.cv-dest`, container query pattern of `.cv-adherence-cq`, `mergeOrder` (`src/utils/cardOrder.js`).
- **Size budgets** (from ux.md, binding): coach row 44px desktop / 76px narrow; section 104px empty, 602px at 12; modal 560 × `min(680px, 85vh)` tile, tall sheet below 600px, 72px fixed footer, search results region fixed 240px; client heading 28px, row 56px, "N more" 32px, slot max 172px. Component line budgets in §1.
- **Figure-definition line (team-log Q15, AC 31):** one `--text-sm` muted line under the coach section header, rendered only when the section holds at least one row, no `title` tooltip; text is `coach.row.figureHelp` (copy.md). Height: **TBD, taken from ux.md rev 2 once the designer sets it** (adds that amount to the "one / many / cap" section heights above; the 104px empty state is unchanged because the line is absent). No data, state or schema: it is static text.
- **Modal change (A10):** `height` sets `height` on the tile (not `maxHeight`) and forces `is-tall` on the sheet; `footer` renders below the scrolling body with `border-top: 1px solid var(--color-border)`. Backdrop click keeps calling `onClose`; the suggestion modal's own `onClose` applies the dirty rule (ux.md §3), so `Modal` needs no dirty concept.
- **Client "Saved meals" button** shows when saved meals or held suggestions exist; count is the sum.

---

## 6. Privacy and compliance

**Data touched.** New: a coach's named meal suggestions for one identified client (name, slot, day-type names, foods with amounts and macros). Treated as consumer health data under FTC HBNR and WA MHMDA, the same class as `targets` **[F]**. New link column on `nutrition_log` (a uuid). The 14-day figure is derived in the coach's browser and never stored or sent anywhere. No new third party: food search is the existing USDA proxy. No AI path reads the table, and the report/call-prep builders map `nutrition_log` rows to totals and food names (`ClientView.jsx:1674-1687`), so the link column never reaches a prompt.

**Erasure (`delete-account`, fail-closed list).** Add, directly after `saved_meals?user_id=eq.${uid}`:

```ts
`suggested_meals?user_id=eq.${uid}`,   // a deleted client's suggestions
`suggested_meals?coach_id=eq.${uid}`,  // a deleted coach's writing, from every former client (team-log Q4)
```

Order is safe either way: `nutrition_log` rows are removed first by `user_id`, and the FK is `set null`, so nothing blocks. The coach-side delete nulls the link on former clients' logged rows; their food stays (only the count source goes). Both `user_id` and `coach_id` also cascade from `auth.users`, as a backstop; the explicit lines are what makes a missing grant abort loudly instead of stranding rows. Update the comment above `deletions` to name the table.

**Export (`Profile.jsx` `exportData`).** One query and one key:

```js
supabase.from('suggested_meals').select('*').or(`user_id.eq.${userId},coach_id.eq.${userId}`).order('created_at', { ascending: true }),
// payload
suggested_meals: suggestedMeals.data || [],
```

A client gets every suggestion they hold, from any coach. A coach gets what they wrote for clients they still coach: RLS hides rows for former clients, which are the client's record now (team-log Q19). The `nutrition_log` export already includes the new column via `select('*')`. The "keep in sync with the delete-account erasure list" comment stays true.

**Retention after leaving [F].** No change to `offboard-client`, `offboard-self` or coach lapse: rows stay, client RLS does not depend on the relationship, coach RLS does.

**Words [F].** The table, columns and functions are named `suggested_meals`; no identifier or string says plan, custom, personalized or prescribe. The folder slug is not user-facing.

---

## 7. Risks and rollback

| Risk | Likelihood | Mitigation |
|---|---|---|
| Prod grant drift on the new table: erasure aborts for everyone (fail-closed) or the feature 403s | medium (it has happened) | Explicit grants in the migration; §2c probes before deploying `delete-account` |
| New table missing `mfa_required` | high if forgotten | Policy in the migration; probe 2 checks it; RLS case with a password-only session |
| Deploy order: `delete-account` listing a table that does not exist yet returns 404 and aborts every erasure | medium | Go-live order below: migration and probes first, function second |
| RLS mistake shows a former or other coach a client's suggestions | low | Same shape as `targets`; harness cases 8-12 |
| FK on `nutrition_log` (hot table) | low | Nullable column, no default, partial index; prod has no users, so validation is instant |
| Coach typing bursts against the shared USDA quota | low at current scale | Debounce + stale guard reused; revisit if 1,000/h is ever approached |
| Inline slots crowd Today | owned by ux.md | 2 rows + "N more", 172px per slot cap |

**Rollback.**
1. Frontend: revert the merge commit on `main` (Vercel redeploys). The client and coach UI disappear; the table and column sit unused and harmless.
2. If the data must go too, **first** redeploy `delete-account` from the reverted `main` (without the two lines), **then** run:
   ```sql
   alter table public.nutrition_log drop column if exists suggested_meal_id;
   drop table if exists public.suggested_meals;
   drop function if exists public.suggested_meals_guard(), public.valid_suggested_meal_items(jsonb), public.valid_day_type_tags(text[]);
   ```
   Dropping the table while the deployed function still lists it would make every account deletion fail closed. Dropping the column loses only links; no food is lost.

---

## 8. Test plan

**Unit (vitest, `src/utils/suggestedMeals.test.js`, `savedMeals.test.js`)**
- `loggedCounts`: no rows → 0; two rows same date → 1; dates `today` and `today-13` counted, `today-14` and `today+1` not; rows for two suggestions counted apart; null id ignored; a deleted row is simply absent (AC 7 cases: 0, same-date repeat, 15 days back, deleted row).
- `windowStart`: across month end, year end and a DST weekend.
- `matchesDay` / `effectiveTags`: no tags = every day; named tag match and miss; `other_days` with `dayType` null and with a named type; vanished name dropped → every day; vanished name + `other_days` → only other days; case/whitespace from `dayPlansToRow` trimming (AC 10).
- `visibleToClient`: active coach → only theirs; no coach → all; past-coach rows excluded inline (U8).
- `inlineForSlots`: filled slot gets nothing (AC 14); 1, 2, 3, 5 matches → shown ≤ 2, `more` correct (AC 11); oldest-first; `MEALS` order; no suggestions → empty (AC 16).
- `checkSuggestion`: blank name, 61 chars, no slot, no foods, 21 foods, amount 0/negative/blank (AC 2).
- `scaleItem`: ×1, ×1.5, rounding, non-gram unit. `itemsFromSlot`: defaults applied, keys exactly the seven.
- `entriesFromItems`: `suggested_meal_id` null by default, passed through when given (AC 13).

**RLS (`tests/rls/suggestedMeals.test.js`, `npm run test:rls`; needs the local stack, which this team does not start, so PENDING until the founder runs it; the reviewer checks the policy SQL against each case)**
1. Client reads own rows.
2. Client insert, update, delete each refused (AC 17).
3. Active coach inserts, reads, updates, deletes own rows for the client.
4. 31st insert for one (client, coach) refused with `suggested_meals_cap`; a second coach is not blocked by the first coach's 30.
5. Update changing `user_id` or `coach_id` refused.
6. Items with an extra key (`note`), 21 items, or a string calorie refused; name of 61 chars refused.
7. Password-only session on an MFA-enrolled account refused with `mfa_required`.
8. After `status = 'offboarded'`: former coach reads 0 rows and cannot write; client still reads and can insert a linked `nutrition_log` row (AC 18).
9. New active coach reads none of the former coach's rows and cannot update/delete them (AC 19).
10. Unrelated coach reads 0 rows.
11. Anon reads 0 rows / permission denied.
12. Coach deletes a suggestion → linked `nutrition_log` rows keep food, link becomes null (AC 4).
13. Service role deletes by `user_id` and by `coach_id` (erasure path).

**Build gates:** `npm run build`, `npm run lint`, `npx vitest run` (AC 23).

**Diff checks:** AC 6, 21, 24, 25, 29, 30 by grep over the branch diff (no LLM call, no banned words, no changes in the listed files).

**Screenshots:** the ux.md §9 matrix as written: 375 / 768 / 1280 / 1512 × light / dark × none / one / many, 88 cells, 176 shots. No running app in this cycle, so every screenshot cell is PENDING, not FAIL; the code-checkable part of each cell (tokens, guards, aria, sizes) is reviewed from source. The founder's end-of-project real-iPhone pass gets: inline Log on Today, the tall sheet modal, and "N more" into the Saved meals modal.

---

## 9. Go-live steps (founder only; nothing here is run by the team)

1. Do not merge yet. Apply the migration to prod: `supabase db push` (memory: works with `--yes` once you say go live). One migration: `20261204000000_suggested_meals.sql`.
2. Run the §2c probes in the prod SQL editor and the service-key DELETE probe. All must pass. If a grant is missing, add a follow-up grant migration (as `20261203000000`) before continuing.
3. Deploy the one changed function: `supabase functions deploy delete-account`. No other function changes.
4. Merge `feat/meal-plans` to `main` (Vercel deploys on push; do not run `vercel deploy`).
5. Smoke on gardnr.fit: as a coach, add one suggestion to a test client; as that client, see it in the empty slot and log it; back as the coach, the row reads `Logged 1 of last 14 days`.
6. Optional, any time: run `npm run test:rls` locally to clear the PENDING RLS cases.

Order matters: 1-2 before 3 (the function would fail closed on a missing table), 3 before 4 is preferred so erasure covers the table from the first suggestion written.

---

## 10. Answers to team-log questions addressed to the architect

- **Q1** day-type tags: adopted as recommended; storage is `day_types text[]` + `other_days boolean` (A7).
- **Q4** coach deletes account: suggestions they wrote are deleted (explicit erasure line + cascade).
- **Q6** link: `suggested_meal_id`, `on delete set null`, erased with `nutrition_log` by `user_id`; coach reads it through the existing active-only `nutrition_log` policy (A4, A5).
- **Q7 / Q14** caps: 30 per (client, coach), name 60, foods 20 (A6). ux.md's placeholders stand.
- **Q12** Modal: yes, `height` and also `footer` (A10).
- **Q13** food-search: yes, coaches may call it unchanged; no per-user limit, USDA 1,000/h per key, debounce reused (A11).
