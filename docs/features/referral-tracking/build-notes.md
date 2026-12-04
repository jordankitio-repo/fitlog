# Referral tracking: build notes

Owner: full-stack engineer. Built 2026-12-03 on `feat/referral-tracking` from spec rev 2.2, `ux.md`, `design.md` and `copy.md` (strings verbatim). Nothing was run against any database: no vite, no Supabase, no sandbox, no seed. The migration is written, not applied.

## What was built

- **Data** (`supabase/migrations/20261203000500_referral_tracking.sql`): `referral_codes` (one random 10-character lowercase Crockford base32 code per coach) and `referrals` (referred, referrer, when), both RLS-on with no policy and no grant for `anon`/`authenticated`, explicit `service_role` grants, and the `mfa_required` restrictive policy for parity with 2FA. `new_referral_code()`, `ensure_referral_code()` (idempotent, retries on collision), the `profiles_referral_code` trigger (code on becoming a coach, removed on leaving the role), a backfill, `handle_new_user` with attribution in its own exception block, and the self-only `my_referral()` RPC. Function EXECUTE revoked from the API except `my_referral()` for `authenticated`. As `design.md`, behaviour unchanged.
- **Browser** (`src/utils/referral.js`, `src/referralCapture.js`): `?ref=` captured as the first import in `main.jsx` (before Sentry and React), stored as `{code, at}` in `localStorage` key `gardnr.referral`, most recent valid link wins, malformed values ignored, `ref` stripped from the URL keeping other params and the hash. 30-day read window. Skipped in the iOS shell.
- **Signup** (`Login.jsx`): a coach signup sends `ref` through `buildSignupMetadata`; solo never does. The code is cleared after a successful `signUp`, and kept on a signup error so a retry counts. `Join.jsx` (new account via invite) and `RolePicker.jsx` (OAuth role pick) clear it too.
- **UI**: `src/components/ReferralSettings.jsx`, the coach-only Profile section **Refer a coach** (destinations entry after Charts, `SectionPanel` after Charts, glyph `referral` = Feather user-plus). States Loading (Skeleton the field's size), Ready, Copied (label swap with check for 2000 ms, restartable, width-stable, announced once through an `.sr-only` span in the always-mounted `<p role="status">`), Copy failed (field focused and selected, dim text), Unavailable (dim text, Try again as a sibling after the `<p>`). Share renders only when `isMobile && navigator.share`, sharing `{ url }` only. The component takes only `isMobile` and reads only `data.code` (AC 16 by construction). `NavBar.jsx`: coach-only account-menu item between Profile and the separator, active on exactly `/profile/referral`, where Profile is not active.
- **Export** (`Profile.jsx` `exportData`): `my_referral()` added to the `Promise.all`; payload key `referral: { code, referred, referred_at }`; the sync comment extended as `design.md` words it.
- **Privacy** (`Privacy.jsx`): `privacy.referral` as the last `<li>` of section 1; `privacy.referral_storage` as the last sentence of the section 4 paragraph. "Last updated" untouched.
- **Founder query**: `docs/features/referral-tracking/referrals.sql` (read-only, AC 18).

## Files touched

| File | Change |
|---|---|
| `supabase/migrations/20261203000500_referral_tracking.sql` | new |
| `src/utils/referral.js`, `src/utils/referral.test.js` | new (33 unit tests) |
| `src/referralCapture.js` | new |
| `src/main.jsx` | first import is `./referralCapture` |
| `src/pages/Login.jsx` | `readReferral` / `buildSignupMetadata` / `clearReferral` in `handleSubmit` |
| `src/pages/Join.jsx` | `clearReferral()` after a new account's session is set |
| `src/pages/RolePicker.jsx` | `clearReferral()` after the role upsert |
| `src/components/ReferralSettings.jsx`, `src/components/ReferralSettings.test.jsx` | new (6 component tests) |
| `src/pages/Profile.jsx` | destination, section, export |
| `src/utils/sectionIcons.jsx` | `referral` glyph |
| `src/components/NavBar.jsx` | account-menu item |
| `src/pages/Privacy.jsx` | sections 1 and 4 |
| `tests/rls/referrals.test.js` | new RLS harness test (run PENDING) |
| `docs/features/referral-tracking/referrals.sql` | new |

## Test and build output

Run in `/Users/jordankitio/fitlog-referral-tracking` after `npm install`.

- `npm test -- --run` (with `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` set to placeholders):
  `Test Files  52 passed (52)` / `Tests  578 passed (578)`.
  Without them, the same run shows `Test Files  2 failed | 50 passed (52)` / `Tests  559 passed (559)`: `useSessionPolicy.test.js` and `messageThread.test.js` fail to import with `supabaseUrl is required` because this worktree has no `.env` (gitignored). Neither file is touched by this branch; with any URL set both pass.
- `npm run build`: `✓ 840 modules transformed.` / `✓ built in 280ms`, PWA `precache 73 entries`.
- `npm run lint`: every file this branch touches is clean. The repo-wide run reports `15 problems (8 errors, 7 warnings)`, all in files this branch does not touch (`public/coach-demo.js`, `ClientView.jsx`, `CoachDashboard.jsx`, `Dashboard.jsx`, `Log.jsx`, `tests/rls/twoFactor.test.js`; unchanged since `88dfaf9`).
- `npm run test:rls` (`tests/rls/referrals.test.js`): **PENDING**, needs the local Supabase stack (verification rules). It covers AC 1, 2, 6 (server side), 9, 10, 11, 14, 16 and spec 18.
- Screenshots of the `ux.md` matrix: taken in the founder-approved local run (`design-review.md` § Round 2).
- Round 3 (R2-1), 2026-12-03, `.env` present: `npm test -- --run` `Test Files  52 passed (52)` / `Tests  579 passed (579)` (one new test: the Loading ghost field carries the Ready field's exact inline style, is `tabIndex -1` and `aria-hidden`, and the Skeleton overlays it). `npm run build`: `✓ 840 modules transformed.` / `✓ built in 478ms`, `precache 73 entries`.
- Round 3 live check against the running app (Playwright, `my_referral` held then released, throwaway `reftest-` coach created and purged after): Loading and Ready measure the same at all 8 cells. Slot and Skeleton 42px at 375, 39px at 768, 1280 and 1512, light and dark; panel body 168 / 145.5 in both states, so no shift. The 8 `loading-*.png` screenshots are replaced with the fixed render.

## Deviations

1. **Copy button width** (`ux.md` S1 Copied row, "set `min-width` to the wider of the two"): done with both labels stacked in one grid cell, the idle one `visibility: hidden`, instead of a fixed `min-width`. Same result (width never changes) without a pixel literal, and the hidden label is out of the accessibility tree.
2. **Control row at 601px and wider** is `minmax(0, 480px) auto` (no third column), because Share never renders there; at 600px and narrower it is `minmax(0, 1fr) auto` plus `auto` only when Share renders. Same layout as drawn.
3. **Spacing**: the control row, status line and Try again sit in one wrapper inside `SettingRow` (stacked) so an empty or screen-reader-only status line adds no gap. Description to control row is SettingRow's 8px plus the wrapper's 4px = 12px; 8px to a visible status line; 8px to Try again. As `ux.md` specifies.
4. **Skeleton height** (fixed in round 3, design-review R2-1): the Loading slot holds an invisible copy of the real field (`<Field readOnly tabIndex={-1} value="">` with `visibility: hidden`, inside an `aria-hidden` wrapper) with the Skeleton laid over it (`position: absolute; inset: 0`). The slot's height therefore comes from the same `controlStyle` and `index.css` rules as the Ready field, with no number in the component. The round 1 `calc(var(--text-base) * 1.5 + 22px)` assumed a 1.5 line-height the input does not use, so it was 43px against the field's 39px (42px at 375).
5. **`readReferral`** also rejects a stored entry whose `at` is not a finite number (treated like corrupt JSON). Not in `design.md`'s list; no behaviour change for any value the app writes.
6. **Component tests added** (`ReferralSettings.test.jsx`, not in `design.md`'s test plan): AC 16 identity (render with `referred: true` and extra keys equals render with `referred: false`), Unavailable and retry, Copy and its 2 s revert, Copy failed, Share gating.

No design, copy or scope disagreement was found, so nothing was added to `team-log.md` open questions.

## Go-live checklist (from `design.md`, nothing executed by the team)

1. Founder approves both Privacy strings (`privacy.referral`, `privacy.referral_storage`) and sets the "Last updated" date at `Privacy.jsx:17` (AC 15).
2. Apply the migration to prod: `supabase db push --linked` (prompts; `--yes` once the founder says go).
3. Run the six probes in `design.md` § "Probes on prod after the migration"; all must match before step 4:
   1. every coach has one code, nobody else has one (both counts `0`);
   2. table grants on `referral_codes`/`referrals`: only `postgres` and `service_role` (`DELETE`, `INSERT`, `SELECT`);
   3. `relrowsecurity` true on both;
   4. EXECUTE: all `false` except `my_referral()` for `authenticated`;
   5. triggers `on_auth_user_created` and `profiles_referral_code` both `O`;
   6. anon REST select on `referral_codes` from a signed-out browser returns `401`/`42501`, never `200 []`.
4. Merge `feat/referral-tracking` to `main` (Vercel deploys the frontend). Migration first: the old trigger ignores the extra `ref` metadata, so the reverse order only loses attributions, but the section would show Unavailable.
5. Function deploys: **none**. `delete-account` is unchanged and needs no redeploy (cascade from `auth.users`).
6. Smoke test on prod: as an existing coach, account menu → Refer a coach shows a 38-character `https://www.gardnr.fit/?ref=…` link and Copy works.
7. Before go-live, with the local stack up (founder-approved run): `npm run test:rls` including `tests/rls/referrals.test.js`, and the `ux.md` screenshot matrix.

Rollback SQL is in `design.md` § Risks and rollback.

Merge notes carried from the PM: `docs/features/BACKLOG.md` lives on `feat/first-run-guidance`; its #2 entry is stale after Q2, and the "Profile tablet layout (601 to 1023px)" backlog item needs adding when the branches meet. The landing note "export does not ship" (`landingContent.js:33-34`) is stale and flagged to the founder.
