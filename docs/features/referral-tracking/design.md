# Referral tracking: technical design

Owner: solutions architect. Written 2026-12-03 against spec rev 2.1 (`spec.md`) and `ux.md`, read on `feat/referral-tracking` at `88dfaf9`. Words are marketing's (`copy.md`, keys from `ux.md`); this file fixes the data model, the capture mechanism, the files the engineer touches and the go-live steps. Nothing here has been run: no vite, no Supabase, no prod.

## The design in one paragraph

Two new tables, both fully closed to the API: `referral_codes` (one random 10-character code per coach) and `referrals` (one row per referred coach: who, by whom, when). A trigger on `profiles` gives every coach a code the moment their role becomes `coach`; the migration backfills existing coaches. In the browser, a tiny module that runs before anything else reads `?ref=<code>` on any page, stores `{code, at}` in `localStorage` (most recent wins), and strips the parameter from the address bar. The coach signup in `Login.jsx` passes the stored code (if under 30 days old) as one more field of the signup metadata it already sends, and `handle_new_user` records the attribution in the same transaction that creates the account. The code is cleared after any signup. A coach reads their own code, and the export reads the coach's own record, through one security-definer RPC, `my_referral()`, which never returns the referrer. Erasure is by foreign-key cascade from `auth.users`, so `delete-account` needs **no code change and no redeploy**.

## Decisions (settled from code)

| # | Decision | Why |
|---|---|---|
| D1 | Separate tables, not columns on `profiles` | `profiles` is self-updatable (`profiles_update_self`, `prod_public.sql:730`) and readable by related users (`profiles_select_self_or_related`, :726). A code column there would let a coach rewrite their code (breaks spec 3, AC 11) and let their clients read it; a `referred_by` column would let the referee clear it (AC 11, spec 13). |
| D2 | No RLS policy and no `anon`/`authenticated` grant on either table; reads go through `my_referral()` | AC 11 and AC 16 become structural: the browser cannot select, insert, update or delete a row in either table. Spec 18 says the export must not identify the referrer, and RLS cannot hide a column from the row's owner; an RPC that returns only `code`, `referred`, `referred_at` can. This replaces the designer's "single select under RLS" with one RPC call (same one round trip, same states; logged for the designer). |
| D3 | Code: 10 characters, lowercase Crockford base32 (`0-9a-hjkmnp-tv-z`), from `gen_random_uuid()` bytes | 50 random bits; contains nothing of the id, email or name; not sequential (AC 2). `gen_random_uuid()` is core Postgres 13+ and uses the strong RNG, so no `pgcrypto`/`extensions` schema dependency. Lowercase avoids `0/O`, `1/l/I` confusion when typed. |
| D4 | Link: `${window.location.origin}/?ref=<code>` | On prod the origin is `https://www.gardnr.fit` (apex 308-redirects to www, `vercel.json:2-8`), so the link is `https://www.gardnr.fit/?ref=k7m2q9xd3p`: **38 characters**, inside the designer's 40 (ux.md S1). Using the origin keeps the hosted demo and local stack self-consistent. It opens `/`, i.e. `Landing` for a signed-out visitor (`App.jsx:280`), unchanged (AC 3). |
| D5 | Attribution is written inside `handle_new_user` | The trigger already reads signup metadata atomically (`20260803000000_handle_new_user_role_from_metadata.sql`). No edge function, no client write, nothing a signed-in user can repeat (AC 13). |
| D6 | Attribute only when the metadata role is `coach` and the resulting profile role is `coach` | Solo signups pass `role: 'solo'`; invited clients are created by `redeem-invite` with no role (`redeem-invite/index.ts:101-113`); sign-in never fires the insert trigger (AC 9, spec 11). |
| D7 | Attribution failure never blocks signup | The lookup and insert sit in a nested `begin … exception when others` block that logs a warning and carries on (AC 10, spec 12). An unknown, malformed or deleted-coach code simply finds no row. |
| D8 | 30-day window and "most recent wins" are enforced in the browser | Only the browser knows when the link was opened. A visitor who forges metadata gains nothing they could not get by opening the link, so the server does not re-check the age. |
| D9 | `referrer_id … on delete cascade` (not `set null`) | Spec 17 / AC 14: no attribution keeps pointing at a deleted account. Cascade also removes the "referred" fact from the referee's record when the referrer leaves; that is the simplest reading and means `referrals.sql` never sees a null referrer. (Owner of this trade-off: PM, logged.) |
| D10 | Erasure by FK cascade only; no explicit delete in `delete-account` | `profiles.id → auth.users on delete cascade` (`prod_public.sql:514`); both new tables reference `profiles(id) on delete cascade`. `delete-account` already ends with `DELETE /auth/v1/admin/users/<uid>` (`delete-account/index.ts:560`). Adding explicit REST deletes would add a prod-grant dependency of exactly the kind that broke erasure before (`20261203000000_service_role_grants.sql` header) for no extra coverage. |
| D11 | Capture runs before React and before Sentry, and strips `ref` from the URL | Imported first in `main.jsx`, so the code never reaches Sentry's page-load URL, a copied address bar or any later analytics (spec out of scope: "Analytics events carrying the code"). `history.replaceState` does not re-render, so the landing is pixel-identical (AC 3). |
| D12 | The code is never changed by the app; a role change away from `coach` deletes it | AC 1 says solo and client profiles have none. `profiles` has no role guard today (any user may update their own role), so the trigger handles both directions. |

## Data: migration `supabase/migrations/20261203000500_referral_tracking.sql` (new)

Sketch, final SQL is the engineer's, behaviour is not:

```sql
-- Referral tracking (docs/features/referral-tracking). Coaches only, no health data.
-- Both tables are closed to anon/authenticated: no policies, no grants. The
-- browser reads its own record only through my_referral(). Erasure is by
-- cascade from auth.users -> profiles -> these tables (delete-account unchanged).

create table public.referral_codes (
  coach_id   uuid primary key references public.profiles(id) on delete cascade,
  code       text not null unique check (code ~ '^[0-9a-hjkmnp-tv-z]{10}$'),
  created_at timestamptz not null default now()
);

create table public.referrals (
  referred_id uuid primary key references public.profiles(id) on delete cascade,
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  constraint referrals_not_self check (referred_id <> referrer_id)
);
create index referrals_referrer_id_idx on public.referrals (referrer_id);

alter table public.referral_codes enable row level security;
alter table public.referrals      enable row level security;

-- Prod grants have drifted from the local baseline before (20261203000000..400):
-- state them explicitly in both directions.
revoke all on public.referral_codes, public.referrals from public, anon, authenticated;
grant select, insert, delete on public.referral_codes, public.referrals to service_role;

-- Parity with 20261202000000_two_factor.sql §2 (every RLS table carries it).
create policy mfa_required on public.referral_codes as restrictive for all to authenticated
  using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()));
create policy mfa_required on public.referrals as restrictive for all to authenticated
  using ((select public.mfa_satisfied())) with check ((select public.mfa_satisfied()));

-- 10 chars of lowercase Crockford base32 from the fully random bytes of a v4
-- uuid (bytes 6 and 8 carry version/variant bits and are skipped). 256 % 32 = 0,
-- so each character is uniform. 50 bits.
create or replace function public.new_referral_code()
returns text language plpgsql volatile set search_path = public as $$
declare
  alphabet constant text := '0123456789abcdefghjkmnpqrstvwxyz';
  b bytea := uuid_send(gen_random_uuid());
  i int;
  out text := '';
begin
  foreach i in array array[0,1,2,3,4,5,10,11,12,13] loop
    out := out || substr(alphabet, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return out;
end $$;

-- Idempotent: a coach who has a code keeps it (spec 3). Retries on the
-- (astronomically unlikely) code collision.
create or replace function public.ensure_referral_code(p_coach uuid)
returns void language plpgsql security definer set search_path = public as $$
declare attempt int := 0;
begin
  loop
    begin
      insert into public.referral_codes (coach_id, code)
      values (p_coach, public.new_referral_code())
      on conflict (coach_id) do nothing;
      return;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt >= 5 then raise; end if;
    end;
  end loop;
end $$;

create or replace function public.sync_referral_code()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role = 'coach' then
    perform public.ensure_referral_code(new.id);
  elsif tg_op = 'UPDATE' and old.role = 'coach' then
    delete from public.referral_codes where coach_id = new.id;
  end if;
  return null;
end $$;

drop trigger if exists profiles_referral_code on public.profiles;
create trigger profiles_referral_code
  after insert or update of role on public.profiles
  for each row execute function public.sync_referral_code();

-- Backfill (AC 1). Prod has no real accounts, so this is 0 rows there today.
select public.ensure_referral_code(id) from public.profiles where role = 'coach';

-- handle_new_user: unchanged profile insert (copy 20260803000000 verbatim),
-- plus attribution. `returning role` is the role the profile actually has.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_role     text;
  v_ref      text := lower(btrim(coalesce(new.raw_user_meta_data->>'ref', '')));
  v_referrer uuid;
begin
  insert into public.profiles (id, email, role, full_name)
  values (
    new.id, new.email,
    case when new.raw_user_meta_data->>'role' in ('coach', 'solo')
      then new.raw_user_meta_data->>'role' else null end,
    nullif(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do update set
    role = coalesce(public.profiles.role, excluded.role),
    full_name = coalesce(public.profiles.full_name, excluded.full_name)
  returning role into v_role;

  -- Referral attribution. Never blocks the signup (spec 12).
  if v_role = 'coach'
     and new.raw_user_meta_data->>'role' = 'coach'
     and v_ref ~ '^[0-9a-hjkmnp-tv-z]{10}$' then
    begin
      select coach_id into v_referrer from public.referral_codes where code = v_ref;
      if v_referrer is not null and v_referrer <> new.id then
        insert into public.referrals (referred_id, referrer_id)
        values (new.id, v_referrer)
        on conflict (referred_id) do nothing;
      end if;
    exception when others then
      raise warning 'referral attribution skipped for %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end $$;
-- The on_auth_user_created trigger itself is unchanged (it already points here).

-- The coach's own record, for the Profile section and the export. Never the
-- referrer (spec 18), never anything about coaches they referred (spec 7).
create or replace function public.my_referral()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code',        (select code from public.referral_codes where coach_id = auth.uid()),
    'referred',    exists (select 1 from public.referrals where referred_id = auth.uid()),
    'referred_at', (select created_at from public.referrals where referred_id = auth.uid())
  )
  where auth.uid() is not null;
$$;

-- Supabase's default privileges grant EXECUTE on new public functions to anon
-- and authenticated. Only my_referral is meant to be callable.
revoke all on function public.new_referral_code()          from public, anon, authenticated;
revoke all on function public.ensure_referral_code(uuid)   from public, anon, authenticated;
revoke all on function public.sync_referral_code()         from public, anon, authenticated;
revoke all on function public.handle_new_user()            from public, anon, authenticated;
revoke all on function public.my_referral()                from public, anon;
grant execute on function public.my_referral() to authenticated;
```

Notes:
- `ensure_referral_code` being uncallable from the API is load-bearing: if `authenticated` could execute it, any user could mint a code for any id. Probe it on prod (below).
- The 2FA pre-request hook (`check_request`) already gates `my_referral()` for an aal1 session with a verified factor; the section then shows Unavailable until the code step, which cannot occur in practice because the app does not render past `MfaChallenge`.
- The signup metadata key `ref` stays in the referee's `auth.users.raw_user_meta_data` (the referrer's code, which the referee already had). It is erased with the auth user, is not in the export (the export reads `profiles`, not user metadata) and identifies the referrer to nobody but the person who typed the link. Accepted; logged.
- AC 13: neither table holds a client or solo id (the trigger only writes coach ids, and the check is by role) and no health data.

### Probes on prod after the migration (founder, SQL editor)

Prod grants have drifted from local before. After `supabase db push`, run and expect:

1. Every coach has exactly one code, nobody else has one:
   `select count(*) from profiles p left join referral_codes r on r.coach_id = p.id where p.role = 'coach' and r.code is null;` → `0`
   `select count(*) from referral_codes r join profiles p on p.id = r.coach_id where p.role is distinct from 'coach';` → `0`
2. Table grants: `select grantee, table_name, privilege_type from information_schema.role_table_grants where table_schema = 'public' and table_name in ('referral_codes','referrals') order by 1,2,3;` → only `postgres` and `service_role` (`DELETE`, `INSERT`, `SELECT`). No `anon`, no `authenticated`.
3. RLS on: `select relname, relrowsecurity from pg_class where relname in ('referral_codes','referrals');` → both `true`.
4. Function privileges: `select p, has_function_privilege('authenticated', p, 'execute') as authn, has_function_privilege('anon', p, 'execute') as anon from unnest(array['public.new_referral_code()','public.ensure_referral_code(uuid)','public.sync_referral_code()','public.handle_new_user()','public.my_referral()']) p;` → all `false` except `my_referral()` for `authn`.
5. Triggers enabled: `select tgname, tgenabled from pg_trigger where tgname in ('on_auth_user_created','profiles_referral_code');` → both `O`.
6. From a browser console on gardnr.fit while signed out: `fetch('<SUPABASE_URL>/rest/v1/referral_codes?select=*', {headers:{apikey:'<anon key>'}})` → `401`/`42501`, never `200 []`.

## Browser: capture, hold, send, clear

### `src/utils/referral.js` (new, pure, unit-tested)

All functions take their dependencies (`storage`, `now`, `location`, `history`) as arguments with browser defaults, so vitest needs no DOM. Every storage access is in `try/catch` (private mode, blocked storage): failure means "no code", never an exception.

- `REFERRAL_STORAGE_KEY = 'gardnr.referral'`, `REFERRAL_TTL_MS = 30 * 24 * 60 * 60 * 1000`, `REFERRAL_CODE_PATTERN = /^[0-9a-hjkmnp-tv-z]{10}$/` (same as the SQL check).
- `normalizeReferralCode(raw)` → lowercased, trimmed code if it matches, else `null`.
- `captureReferral({ location, history, storage, now })`: if the URL has `ref`, (a) if it normalizes, write `JSON.stringify({ code, at: now })` (overwrites: most recent wins, AC 8; re-opening the same link restarts the window); a malformed value is ignored and does **not** overwrite a valid stored code; (b) in every case remove `ref` from the URL with `history.replaceState(history.state, '', newUrl)`, keeping every other parameter and the hash. No `ref` → no-op.
- `readReferral({ storage, now })` → the stored code if valid JSON, valid code and `now - at < REFERRAL_TTL_MS`; otherwise removes the key and returns `null` (AC 7).
- `clearReferral({ storage })`.
- `buildSignupMetadata({ role, fullName, ref })` → `{ role, full_name: fullName }` plus `ref` only when `role === 'coach'` and `ref` is truthy. Extracted so AC 9's "solo never carries a code" is a unit test.
- `referralLink(origin, code)` → `` `${origin}/?ref=${code}` ``.

### `src/referralCapture.js` (new, 3 lines)

Side-effect module: `captureReferral()` with browser defaults, skipped when `isNativeApp()` (the iOS shell never receives these links; see Q below).

### `src/main.jsx` (edited)

`import './referralCapture'` as the **first** import, above `./index.css` and `./sentry` (D11). ES modules evaluate in import order.

### `src/pages/Login.jsx` (edited, `handleSubmit`, :98-121)

- Before `signUp`: `const ref = role === 'coach' ? readReferral() : null`.
- `options: { data: buildSignupMetadata({ role, fullName, ref }) }` (replaces the literal at :104; keep the comment and extend it by one line).
- Right after `signUp` returns without `signUpError`: `clearReferral()` (AC 12; for solo too). On a signup error the code is kept so a retry still counts. The existing-email early return (:93-96) is not a signup and keeps the code.
- No UI change; no new state.

### `src/pages/Join.jsx` (edited)

In the new-account tail after the `redeem-invite` magic-link verify succeeds (:189-191), call `clearReferral()` before `navigate('/')` (AC 12, "after any signup"). The server already ignores it there (D6); this is browser hygiene. `acceptAsCurrentUser` (existing account) is not a signup and is unchanged.

### `src/pages/RolePicker.jsx` (edited)

After the upsert in `confirm` (:33-39), `clearReferral()`. OAuth signups are not attributed in v1 (spec 15); clearing keeps AC 12 true on that path too.

## UI (implements `ux.md`, no new primitive)

| File | Change | Reuses |
|---|---|---|
| `src/components/ReferralSettings.jsx` (new) | The S1 section body. On mount `supabase.rpc('my_referral')`; states Loading / Ready / Copied / Copy failed / Unavailable exactly per `ux.md` S1. Takes **no props** except `isMobile`, and reads nothing but `data.code` (AC 16 by construction: the RPC returns no count to render). Copy: `navigator.clipboard.writeText(link)`; on throw or missing API, select the field and show `referral.copy_failed`. Copied reverts after 2000 ms; a second click restarts the timer; clear the timer on unmount. Share: rendered only when `isMobile && typeof navigator.share === 'function'`; `navigator.share({ url: link })`, `AbortError` silent. Strings are a `COPY` const at the top, verbatim from `copy.md`. | `SettingRow` (stacked), `Field`/`controlStyle`, `Button` muted `sm`, `Skeleton`, `Icon name="check"` |
| `src/pages/Profile.jsx` (edited) | `destinations` Coaching group (:642-648): append `{ key: 'referral', label: <referral.nav_label>, show: profile?.role === 'coach' }` after `charts`. `sectionsJsx`: a `SectionPanel` for `referral` after Charts, rendered only for coaches, wrapping `<ReferralSettings isMobile={isMobile} />`. `exportData`: see below. | `SectionPanel`, rail, phone list, route validator (all fed by `destinations`) |
| `src/utils/sectionIcons.jsx` (edited) | `referral:` Feather user-plus paths from `ux.md` S1. | |
| `src/components/NavBar.jsx` (edited, :241-248) | Coach-only `<Link to="/profile/referral" className="gnav-menu-item">` between Profile and the separator; Profile's `active` becomes `startsWith('/profile') && pathname !== '/profile/referral'`; the new item is active on exactly `/profile/referral`. | `.gnav-menu-item` |
| `src/pages/Privacy.jsx` (edited, section 1 list :39-48) | One `<li style={li}>` at the end, text `privacy.referral` from `copy.md`. Section 4 (:103-110): append `privacy.referral_storage` as the paragraph's last sentence only if the PM accepts it (proposed in `copy.md`). | |

Size budget: as `ux.md` S1 (panel body ≤ 190px at 375, ≤ 150px at 768+; field max 480px; menu +36px). No new CSS file; the control row grid is an inline style per `ux.md`.

The section lives on coach Profile, which the iOS app never shows a coach (`CoachOnWeb`), so no native change (spec 8). The link opens in Safari on an iPhone: gardnr.fit has no universal links today (no `applinks` entitlement in `ios/`, no `apple-app-site-association` in `public/.well-known/`). If universal links are ever added for coach routes, `referralCapture` must run in the shell too (drop the `isNativeApp()` skip); nothing else changes.

## Data export (`Profile.jsx` `exportData`, :351-421, edited)

- Add `supabase.rpc('my_referral')` to the `Promise.all`.
- Add to `payload`, after `coach_note_entries`: `referral: referral.data ? { code: referral.data.code, referred: referral.data.referred, referred_at: referral.data.referred_at } : null`. Key name `referral` (designer's ask, `ux.md` S5). For a solo or client it is `{ code: null, referred: false, referred_at: null }`. It never contains the referrer or any coach they referred (spec 18).
- Extend the comment at :356-358: "Referral (`referral_codes`, `referrals`) is erased by cascade from the auth user, not by a delete-account list entry; the export carries only the user's own side of it (own code; whether and when they were referred), never another person."
- AC 14's sync rule: delete-account erases both tables (cascade); the export covers the user's own rows in both. The referrer-side rows (who *they* referred) are deliberately absent by founder decision Q2 and spec 18.

## Edge functions

**None new. None changed. `delete-account` needs no redeploy** (answers the PM's team-log question): the cascade chain `auth.users → profiles (prod_public.sql:514) → referral_codes.coach_id / referrals.referred_id / referrals.referrer_id` removes every referral row when `delete-account` deletes the auth user (`delete-account/index.ts:560`). That chain runs as the table owner, so it does not depend on `service_role` grants (the failure mode in `20261203000000`). Deleting a referred coach removes their attribution; deleting a referring coach removes their code and every attribution naming them (AC 14, spec 17). No rate limit is needed: there is no new public endpoint, and a guessed code reveals nothing (no lookup surface).

## `referrals.sql` (new, this folder, read-only)

```sql
-- Founder-only, read-only. Per referring coach: referred coaches, signup date,
-- whether each has at least one active client. Run in the SQL editor.
select ref.full_name  as referrer, ref.email as referrer_email,
       new.full_name  as referred, new.email as referred_email,
       r.created_at::date as referred_signup,
       exists (select 1 from coach_clients cc
               where cc.coach_id = new.id and cc.status = 'active') as has_active_client
from referrals r
join profiles ref on ref.id = r.referrer_id
join profiles new on new.id = r.referred_id
order by ref.full_name, r.created_at;
```

## Privacy and compliance

- Data touched: two coach-only tables (coach ids, a random code, timestamps) and one `localStorage` key holding a code and a timestamp for at most 30 days. No client or solo identity, no health data (AC 13), so FTC HBNR / WA MHMDA scope is unchanged.
- Erasure: covered by cascade (above). Export: covered (above).
- Privacy Policy: section 1 gains one line (AC 15, marketing's words, founder approves). Section 4 already says local storage is used for things "necessary for the Services"; a referral code is purpose-limited first-party storage, so whether section 4 needs a clause is marketing's call (logged by the designer).
- No analytics event, no third party receives the code; it is stripped from the URL before Sentry initialises (D11).

## Risks and rollback

| Risk | Mitigation |
|---|---|
| A bug in the new `handle_new_user` breaks every signup | The profile insert is copied verbatim; attribution is in its own exception block. The RLS test creates users through the trigger with and without `ref`. Rollback SQL below restores the old body. |
| Prod default privileges grant the API access to the new tables or functions | Explicit `revoke` in the migration plus probes 2 and 4. |
| Code collision | Unique index + 5 retries; at 50 bits and a handful of coaches, effectively nil. |
| Section shows Unavailable if the frontend ships before the migration | Order the go-live: migration first. Login's extra `ref` metadata is ignored by the old trigger, so a frontend-first deploy only loses attributions, never signups. |
| Self-referral with a second email in the same browser | Not prevented (spec does not ask). Visible in `referrals.sql`; the founder judges. Logged. |

Rollback (founder, only if needed): revert the frontend commit (Vercel redeploys), then in SQL: `drop trigger profiles_referral_code on public.profiles; drop function public.sync_referral_code(), public.ensure_referral_code(uuid), public.new_referral_code(), public.my_referral();` re-run the `create or replace function public.handle_new_user()` body from `20260803000000_handle_new_user_role_from_metadata.sql`, then `drop table public.referrals, public.referral_codes;` (drops the attribution record; export it first if any exists).

## Test plan

**Unit (`npm test`), `src/utils/referral.test.js` (new):**
- `normalizeReferralCode`: valid; uppercase and whitespace normalised; 9 and 11 chars, `i/l/o/u`, empty, `null` → `null`.
- `captureReferral`: stores `{code, at}`; strips `ref` and keeps other params and hash; malformed `ref` is stripped but does not overwrite a stored valid code (AC 10); two captures in order → second wins (AC 8); no `ref` → no write, no `replaceState`; throwing storage → no throw.
- `readReferral`: fresh → code (AC 6); at 30 days minus 1 ms → code; at 30 days → `null` and key removed (AC 7); corrupt JSON → `null`.
- `clearReferral` removes the key (AC 12).
- `buildSignupMetadata`: coach + ref → has `ref`; solo + ref → no `ref` (AC 9); coach without ref → no `ref`.
- `referralLink('https://www.gardnr.fit', 'k7m2q9xd3p').length <= 40`.

**Integration (`tests/rls/referrals.test.js`, new; its run is PENDING per the verification rules, needs local Supabase):**
- `makeUser('coach')` gets exactly one code matching the pattern; two coaches' codes differ; `makeUser('solo')` and a client have none; updating a coach to `solo` removes the code (AC 1, 2).
- As an authenticated coach and as anon: `select`, `insert`, `update`, `delete` on both tables are refused; `rpc('ensure_referral_code')` and `rpc('new_referral_code')` are refused (AC 11).
- `admin.auth.admin.createUser({ user_metadata: { role: 'coach', full_name, ref: <coach A code> } })` → one `referrals` row, referrer A (AC 6 server side). Same with `role: 'solo'`, with no role (the invited-client shape), with an unknown code, with a malformed code, with a deleted coach's code → user created, no row (AC 9, 10).
- `my_referral()` as A → own code, `referred: false`; as the referee → `referred: true`, a `referred_at`, and no key naming A; as B, nothing about A's referees (AC 16, spec 18).
- Delete the referee's auth user → row gone; delete A's auth user → A's code and A's rows gone (AC 14).
- Every refusal checked against rows that exist (admin read first), as in `twoFactor.test.js`.

**Lint and build:** `npm run lint`, `npm run build`, `npm test` all pass; `BILLING_ENABLED` untouched (AC 20).

**Screenshots (PENDING until the founder-approved local run):** the `ux.md` matrix: Loading, Ready, Copied, Copy failed, Unavailable × 375 / 768 / 1280 / 1512 × light / dark; 0/1/many identity at 1280 dark and 375 light; the account-menu item at 768 / 1280 / 1512 × both themes; the landing with and without `?ref=` (identical, AC 3).

## Go-live steps for the founder (nothing executed by the team)

1. Approve the Privacy line in `copy.md` (AC 15).
2. Apply the migration to prod: `supabase db push --linked` (prompts; `--yes` once you say go).
3. Run the six probes above; all must match before step 4.
4. Merge `feat/referral-tracking` to `main` (Vercel deploys the frontend).
5. Function deploys: **none**. `delete-account` is unchanged and needs no redeploy.
6. Smoke test on prod: as an existing coach, Profile → Refer a coach shows a 38-character `https://www.gardnr.fit/?ref=…` link and Copy works.
