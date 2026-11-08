# Client migration — design and implementation plan

Status: **implemented on `feat/client-migration` (Nov 7 2026); review passes in §9.** Branch `feat/client-migration`.

## 1. The problem

A coach moving to Gardnr brings three things, and today Gardnr takes one of
them, one at a time:

1. **The roster** (who the clients are). One email per invite. Twenty clients
   is twenty round trips through the invite box. This is where switching
   actually hurts.
2. **The plan** (each client's targets). A coach can set targets only after the
   client accepts, because `targets` is keyed to the client's account and an
   invite holds only an email. So the first days a client logs are ungraded
   until the coach comes back to fill the plan in.
3. **History** (past weight and food). A new client's charts start empty.
   Apple Health already backfills a year of weight, steps and workouts on
   connect (`utils/healthSync.js`), but `device-sync` is not deployed on
   production, so that path is off.

Product lens: does it help a coach see who is slipping? (1) and (2) decide
whether the coach's first week on Gardnr has graded clients in it at all. (3)
gives the coach a baseline ("is this week normal for them?").

## 2. Decisions (recommendation first)

1. **One "Invite clients" sheet for lists.** Paste from a spreadsheet or pick a
   CSV. Columns: name, email, and optional targets. Every row is checked the
   way a single invite is, shown for review, and only the rows that can go are
   sent. The single-email invite box stays as it is.
2. **An invite can carry the plan.** Optional base targets (the same six
   fields) and the client's name ride on the invitation and become the
   client's targets the moment they accept, inside the same transaction that
   links them. Day types are set afterwards in the client's record, as now.
3. **The client imports their own history; the coach cannot import it for
   them.** It is the client's health data, collected from them, with the
   consent they already gave (Consumer Health Data policy). A coach's
   spreadsheet of a client's weigh-ins is second-hand and unverifiable, and it
   would put health data into an account its owner never saw. The coach sees
   imported history the moment it lands.
4. **History is daily totals and weigh-ins, nothing finer.** Calories, protein,
   carbs and fat per day, and weight per day. No individual foods: every
   export spells foods differently and a coach reads trends, not old diaries.
   Steps and workouts come from Apple Health, not files.
5. **Imported days are shown but never graded.** The plan in force before a
   client started on Gardnr was not ours. The target lookup answers "no
   target" on every date up to the latest imported one, so charts and trends
   use the data and compliance does not.
6. **Imports only fill time before the client started**, at most two years
   back, and never a date that already has data of that kind. That keeps rule 5
   from ever un-grading a day the client logged on Gardnr.
7. **Every import can be removed in one tap**, which deletes exactly its rows
   and lifts its no-grade window.
8. **Apple Health backfill: deploy `device-sync` on production** (the user
   runs it). No code.

## 3. Data model — migration `20261107000000_client_migration.sql`

### Invitations

```sql
alter table public.invitations
  add column if not exists client_name text,
  add column if not exists plan jsonb;
```

- `client_name`: ≤ 80 chars after trim, or null.
- `plan`: null, or an object whose only keys are the six target fields, each
  null or a whole number inside the same bounds as `utils/targetChecks`
  `BOUNDS`. Enforced by `valid_invite_plan(jsonb)` (immutable, CASE-guarded
  like `valid_day_plans`) in a CHECK. A unit test asserts the SQL bounds equal
  the JS ones.
- RLS unchanged: the coach writes their own invitations; the invitee reads one
  only through `get_invitation_by_token`, which returns the row, so the
  invitee sees the plan and name meant for them and nobody else does.

### `accept_invitation` — replaced, same signature

After linking the coach (unchanged), when `plan` is not null:

```sql
insert into public.targets (user_id, calories, ..., steps, updated_by, effective_date)
values (v_user_id, ..., v_invite.coach_id, null)
on conflict (user_id) do update set calories = excluded.calories, ...
```

- Only the six target fields are written. A returning solo user's weight goal
  stays.
- The coach's plan replaces a returning solo user's own numbers. The coach
  chose to send them, and `target_versions` keeps the old plan in history.
- The coach is recorded as the writer (`targets.updated_by` and the version's
  `set_by`). In the browser path `auth.uid()` is the client, so
  `accept_invitation` sets a transaction-local `app.acting_as` to the coach
  and the two targets triggers prefer it. PostgREST cannot set that setting,
  so a client cannot claim it.
- `effective_date` null → the trigger clamps it to today, and a brand-new
  account's first version reaches back to 1970 (target-history rule).
- `full_name`: the name typed on the Join form wins, then the coach's
  `client_name`.
- On accept, `plan` and `client_name` are cleared from the invitation: the data
  now lives where it belongs, and the invite row is not a second copy.

### History imports

```sql
create table public.history_imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null,          -- 'myfitnesspal' | 'cronometer' | 'spreadsheet'
  file_names text[] not null default '{}',
  food_days integer not null default 0,
  weigh_ins integer not null default 0,
  date_from date not null,
  date_to date not null,
  created_at timestamptz not null default now()
);
alter table public.nutrition_log add column import_id uuid references public.history_imports(id) on delete cascade;
alter table public.weight_log    add column import_id uuid references public.history_imports(id) on delete cascade;
```

- `weight_log_source_check` gains `'import'`; `METRIC_SOURCES.import` reads
  "a history import" ("from a history import").
- RLS: the owner selects and deletes their imports; an active coach selects
  their client's (needed for rule 5); `service_role` gets select, for the
  weekly digest. No insert or update policy: rows are
  written only by `import_history`.
- `import_history(p_source text, p_file_names text[], p_food jsonb, p_weights jsonb)`,
  security definer, `authenticated` only, always for `auth.uid()`:
  - cutoff = the client's first day on Gardnr: the earliest of the UTC date of
    `profiles.onboarded_at` and the first date of any row they logged
    themselves (non-imported `nutrition_log`, and `source = 'manual'`
    weight, steps and cardio rows), or today if neither exists. Floor =
    cutoff − 731 days. `history_import_window()` returns both for the screen.
    (`onboarded_at` alone is not enough: accounts older than onboarding were
    stamped when it shipped, with months of logs before it.)
  - each food item `{date, calories, protein, carbs, fat}`: date in
    [floor, cutoff), calories 1–15,000, macros 0–2,000 g, whole numbers; each
    weigh-in `{date, weight, unit}`: same window, lbs 50–1,000 or kg 20–450.
  - at most 731 of each, dates unique within each list; anything else raises
    (a bad payload is a bug or a tamper, not something to half-import).
  - dates that already have a `nutrition_log` row (resp. `weight_log` row) are
    skipped and counted.
  - nothing left → raises `nothing_to_import`.
  - takes a per-user advisory lock, so two imports at once cannot both fill
    the same date.
  - inserts the import row, then the rows, in one transaction. Food rows are
    `food = 'Daily total · <source label>'`, `serving_size = 1`,
    `serving_unit = 'day'`, `meal = null` (shows under "Other"). A macro the
    file doesn't have is stored null, not 0.
  - returns `{ import_id, food_days, weigh_ins, skipped }`.

## 4. Grading: the no-grade window

`makeTargetLookup(versions, { ungradedThrough })` answers `null` for any date
≤ `ungradedThrough`. `fetchTargetLookups` reads `history_imports(user_id,
date_to)` for the same users and passes each user's latest `date_to`. If that
read fails (a database without the table), there is no window: today's
behaviour. The TS twin and `weekly-digest` do the same, and the parity test
covers it. `constantLookup` (the fallback when history fails) is unchanged.

Every grader already treats a null target as "no target that day", so nothing
else changes.

Known edge: Apple Health backfill days before the client's start are graded
today. With an import covering them they are not. That is the more honest of
the two, and only happens for a client who both imports and connects Health.

## 5. Readers and writers, decided

| Place | Change |
|---|---|
| CoachDashboard invite card | "Invite a list" ghost button opens the sheet; "Not joined yet" shows the name and "Targets ready" |
| Bulk sheet (new `components/InviteListSheet.jsx`) | paste or CSV → review table → send |
| `notify-invite` | rate limit 100 emails per coach per 24 h (`check_rate_limit`, bucket `invite-email`, fails open like the AI functions); greets the client by name when the coach gave one |
| Join | prefills the name from `client_name` |
| Onboarding | "the coach set targets" now means any of the six is set, not just calories (a protein-only plan was being overwritten by the estimate) |
| Profile › Your data | "Bring your history" section: pick files → summary → import; list of imports with Remove |
| Log, ClientView diary | imported day shows one "Daily total · MyFitnessPal" row under Other; weigh-in says "from a history import" |
| Target lookups (JS + TS) | no-grade window (§4) |
| Data export | adds `history_imports` |
| Erasure | `delete-account` deletes `history_imports` explicitly after the log tables (it lists every table and fails closed; `service_role` gets delete) |
| `compliance/data-map.md` | invitations name and plan; history imports |

## 6. Parsing (browser, pure, tested)

- `utils/csv.js`: RFC 4180 (quotes, escaped quotes, CRLF, BOM). Delimiter
  sniffed from the header line: tab (pasted from a spreadsheet), else
  semicolon if there are more than commas, else comma.
- `utils/inviteList.js` → `parseInviteList(text)`:
  - headerless paste of emails, or of "name, email" pairs, works;
  - with a header: `email`/`e-mail`; `name`/`full name`/`client`, or
    `first name` + `last name` (a Trainerize-style client export); targets
    `calories`/`kcal`, `protein`, `carbs`/`carbohydrates`, `fat`, `steps`,
    `cardio`/`cardio minutes`, each with an optional unit in brackets.
  - per row: `{ name, email, plan, problem }`; at most 50 rows.
- `utils/historyImport.js` → `parseHistoryFiles([{ name, text }])`:
  - wide nutrition: a date column (`date`/`day`) plus any of calories
    (`calories`, `energy (kcal)`), protein, carbs (`carbohydrates (g)` too),
    fat. Several rows on one date (MyFitnessPal's per-meal summary) are summed.
  - wide weight: a date column plus `weight`/`body weight`, unit from the
    header (`(lbs)`/`(kg)`) or a `unit` column.
  - long biometrics (Cronometer): `day`, `metric`, `unit`, `amount`; rows whose
    metric is weight.
  - dates: ISO `yyyy-mm-dd` (with or without a time), `yyyy/mm/dd`, or US
    `m/d/yyyy` (the product is US-only).
  - a day with 0 or blank calories is not a logged day and is dropped; one
    weigh-in per date (the last).
  - source: detected from the headers and file names (MyFitnessPal,
    Cronometer), else "spreadsheet".
  - weight with no unit anywhere asks the user (defaults to their unit
    preference).

## 7. UI

Design system rules apply (docs/design-system.md): existing primitives only
(`Modal`, `Button`, `Field`, `Textarea`, `Notice`), status as plain coloured
text, never a pill with a dot.

**Invite sheet.** Step 1: a textarea ("Paste names and emails, one client per
line, or columns copied from a spreadsheet") plus "Choose a CSV file" and a
"Download a template" link. Step 2: a review list, one line per row: name and
email, the targets in one muted line, and the status in plain text ("Ready",
"Has a Gardnr account: they'll confirm with a code", "Already your client",
"With another coach", "Already invited", "Coach account", "Not an email",
"Listed twice", "Calories must be 500–10,000"). Footer: "Send 12 invites" and
"Back". Emails go one at a time (Resend throttles parallel sends), with
"Sending 4 of 12". Step 3: results; each failed email says the link is in Not joined yet.

**History.** Profile › Your data, under "Download your data": "Bring your
history" with one line ("Daily totals and weigh-ins from MyFitnessPal,
Cronometer or a spreadsheet. Unzip the export first.") and "Choose files".
Then a summary: "182 days of food, Mar 1 – Aug 30 2026 · 64 weigh-ins · 12
dates already in Gardnr are skipped", the unit picker when needed, a coached
client's line "Marta will see this history.", and Import. Below: past
imports, each "MyFitnessPal · Mar 1 – Aug 30 2026 · 182 days" with Remove
(confirm).

Size budget: the invite card grows by one ghost button. The data section grows
by one setting row plus one line per import.

## 8. Tests, verification, deploy

- Unit: csv, inviteList, historyImport (MyFitnessPal per-meal, Cronometer
  daily, Cronometer biometrics, generic, dates, units), lookup window, TS
  parity, plan bounds equal `BOUNDS`.
- RLS (`tests/rls/clientMigration.test.js`): plan shape rejected; accept writes
  the plan with the coach as `updated_by` and clears the invite copy; a solo's
  weight goal survives; `import_history` refuses a date on or after the
  cutoff, skips existing dates, writes for the caller only; the coach reads
  their client's imports, another coach doesn't; removing an import deletes
  its rows.
- Visual: invite sheet and history section, phone and desktop, light and dark.
- Deploy order (the user runs these): `supabase db push --linked --yes`, then
  `supabase functions deploy notify-invite weekly-digest delete-account device-sync
  --project-ref mlqaurxefttbqsrllbyj`, then merge. The pages call the new
  columns and RPC, so the migration must be on first.

## 9. Review log

- **Pass 1:** (a) In the browser accept path `auth.uid()` is the client, so
  the plan would have been recorded as set by the client: `app.acting_as`.
  (b) The cutoff was `onboarded_at` alone, which for older accounts falls
  after months of real logs, so the no-grade window could have covered days
  they logged on Gardnr: cutoff is now the first day of any self-logged row
  too. (c) Parallel invite emails trip Resend's per-second limit: sent one at
  a time with progress. (d) A missing macro stored as 0 would chart as 0 g:
  null. (e) Two concurrent imports could both fill one date: advisory lock.
  (f) The digest reads imports as `service_role`: grant.
- **Pass 2 (against the code):** (a) `delete-account` deletes table by
  table and fails closed rather than trusting cascades, so `history_imports`
  joins its list, with a `service_role` delete grant, and the function is
  redeployed. (b) A plan with every field blank is no plan: the sheet sends
  null and `accept_invitation` writes targets only when a value is set.
  Confirmed: weight charts convert each row by its own unit, so a kg import
  beside lb logs charts correctly; the bell's "Marta updated your targets"
  reads off `updated_by`, which (a) of pass 1 makes the coach.
- **Pass 3:** no further issues.
- **Pass 4 (during implementation):** (a) A window answering `null` was
  read by `targetsOnDay` as "history not loaded" and fell back to today's
  plan, so Log would have shown targets on an imported day. The window
  answers `NO_TARGETS` (every field null, `imported: true`) instead. (b)
  Onboarding showed a coach's plan with no calories as "Calories 0": a field
  the plan leaves out reads "Not set". (c) Found while reusing it:
  `getInviteBlockReason` only caught a duplicate pending invite when the email
  already had an account, so a new email could be invited twice. Fixed for
  both the single invite and the sheet. (d) `METRIC_SOURCES.import` is
  "Imported": the coach's record prints the source on its own line, where "a
  history import" didn't read.
- **Pass 5 (simulator walkthrough):** (a) Imported days counted as logging:
  Ava's "Days logged" went 49 → 131 and her longest streak 9 → 20 after an
  82-day import. `logging_identity` (streaks, days logged, milestone emails)
  and `client_last_log_dates` (the roster's "last logged") now skip imported
  rows, as do the coach's and client's consistency figures. (b) "Not joined
  yet" on a phone is the roster's phone row with one menu (Resend invite /
  Copy link / Delete invite), five rows then "Show all", and an amber "Link
  expired" sorted first; Resend renews the 14-day link, which it used not to.
  (c) The sheet's result says "Invites created. The emails didn't go out."
  when none were emailed, instead of "Invites sent · 0 emailed".
