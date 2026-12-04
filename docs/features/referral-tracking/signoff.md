# Referral tracking: sign-off

Owner: PM. **Final, round 2, 2026-12-03**, against spec rev 2.2 on `feat/referral-tracking` at `4c6fe51`. Round 1 (at `a57c887`) passed every non-visual criterion and left AC 11's run, AC 17 and the visual halves of AC 4 and AC 16 PENDING. This round closes all of them.

**Verdict: APPROVED. 20/20 acceptance criteria PASS.** The feature is now awaiting go-live. Only the founder runs the go-live checklist below. Nothing was pushed, merged, deployed or applied to prod.

## What closed this round

- **Security run (AC 11, and the server halves of AC 1, 6, 9, 10, 14, 19).** The orchestrator ran `tests/rls/referrals.test.js` against local Supabase on 2026-12-04 and got **23/23 passed**. The full RLS suite gave **393 passed, 5 skipped, 0 failed**. It was never run against prod.
- **Design review rounds 2 and 3 (AC 17, and the visual halves of AC 4 and AC 16).** These were run on the app at `localhost:5200` against local Supabase. The designer's verdict is **approved, no FAIL** (`design-review.md` top, and "Round 3"). It has 64 screenshots in `docs/features/referral-tracking/screenshots/`. The one code FAIL from round 2, R2-1 (the Loading skeleton was 4px taller than the field), is fixed in `244d248` (`ReferralSettings.jsx:159-162`). Round 3 re-measured it live at all 8 width × theme cells: the skeleton is the same size as the field, with zero shift. R2-2 and R2-3 were budget misses inside `ux.md`. The designer fixed the budget itself, and the build meets the new budget with no code change. I accept that ruling, because both were inconsistencies in the budget table, not broken states.
- **Unit tests re-run by the PM** in `/Users/jordankitio/fitlog-referral-tracking`, with the local stack's URL and anon key as env (no vite, nothing started): `Test Files 52 passed (52)`, `Tests 579 passed (579)`. That is one more than round 1: the new R2-1 test "Loading sizes the skeleton by a hidden copy of the field". `npm run build` succeeds. `npx eslint` on every JS/JSX file the branch changes under `src`, `supabase` and `tests` exits 0.

## Acceptance criteria

| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `20261203000500_referral_tracking.sql:14-18`: `coach_id` is the primary key of `referral_codes`, so a coach has at most one code. The backfill is at `:119`. The `profiles_referral_code` trigger (`:97-116`) gives a new coach a code and removes it when a profile leaves the coach role. RLS: `tests/rls/referrals.test.js` "codes (AC 1, 2)", part of the 23/23 run. |
| 2 | PASS | `new_referral_code()` `:50-66` builds 10 Crockford base32 characters from 50 random bits of `gen_random_uuid()`. No id, email or name goes into it, and it is not sequential. The CHECK at `:16` enforces the pattern. |
| 3 | PASS | The link is `${origin}/?ref=<code>` (`src/utils/referral.js:83-85`). `src/referralCapture.js` is the first import in `main.jsx:3` and removes `ref` before React renders. `Landing.jsx` and `landingContent.js` are not in the diff. |
| 4 | PASS | Code: desktop avatar → **Refer a coach** (`NavBar.jsx:250-260`), and on phone, Profile → list row (`Profile.jsx:659`). That is two clicks either way. Copy is one action and confirms with "Copied" plus the sr-only "Link copied" (`ReferralSettings.jsx`; test "Copy writes the link, says Copied, announces once and reverts after 2s"). Visual: `menu-referral-{768,1280,1512}-{light,dark}.png`, `menu-clients-*.png`, `phone-list-375-{light,dark}.png`, `rail-{1280,1512}-{light,dark}.png`, `copied-{375,768,1280,1512}-{light,dark}.png` (design-review round 2, rows 1, 8, 9). The clipboard held exactly the field's URL. `CoachDashboard.jsx` and the first-run card are not in the diff. |
| 5 | PASS | Reward-word scan (round 1) over every added line found none of the banned words. Share sends `{ url }` only. Neither Privacy line names a reward. Design review, founder rules: "No reward, price, trial or credit word or glyph". |
| 6 | PASS | Browser: `captureReferral` / `readReferral` (tests "stores {code, at} and strips ref…", "returns a fresh code (AC 6)"). Server: `handle_new_user` `:155-169`. RLS: "a new coach with a valid code is attributed to its owner" (23/23). |
| 7 | PASS | `referral.js:66`. Tests "still returns it at 30 days minus 1 ms" and "at 30 days returns null and removes the key (AC 7)". |
| 8 | PASS | `referral.js:46-48`. Test "most recent link wins (AC 8)". |
| 9 | PASS | `buildSignupMetadata` adds `ref` only for a coach (test "a solo signup never carries ref…"). The server requires a coach role (`:156-158`). RLS: the solo and client signup cases, and "an existing user signing in records nothing" (23/23). |
| 10 | PASS | Browser: `normalizeReferralCode` (test "a malformed ref is stripped but does not overwrite…"). Server: `:158`, with an unknown code giving a null referrer, all inside `exception when others` (`:166-168`). RLS: "a deleted coach's code is created and records nothing" (23/23). |
| 11 | PASS | `:34-35` revokes everything from `public`, `anon` and `authenticated`, and grants `service_role` only. `:38-43` is the restrictive `mfa_required` policy. `:198-203` grants EXECUTE on `my_referral()` only. **Run:** `tests/rls/referrals.test.js` "the API is closed (AC 11, AC 16)", 23/23 passed against local Supabase. The full RLS suite gave 393 passed, 5 skipped, 0 failed (orchestrator, 2026-12-04). Never run against prod. |
| 12 | PASS | `clearReferral()` runs after a successful signup (`Login.jsx`), after a new invite account (`Join.jsx:191-193`) and after the OAuth role pick (`RolePicker.jsx:40-42`). Test "removes the key (AC 12)". |
| 13 | PASS | Both tables hold only coach `profiles` ids and timestamps (`:14-25`). |
| 14 | PASS | `on delete cascade` to `profiles(id)` (`:15,21,22`), and `profiles` cascades from `auth.users`. RLS: "deleting the referee removes their attribution" and "deleting the referrer removes their code and every attribution naming them" (23/23). Export: `Profile.jsx:401` and `:444-446` write `referral: { code, referred, referred_at }`, never the referrer. |
| 15 | PASS | `Privacy.jsx:48` and `:110` match `copy.md` `privacy.referral` and `privacy.referral_storage` word for word. "Last updated" (`Privacy.jsx:17`) is unchanged. The founder approves both lines and sets the date at go-live (checklist step 1). |
| 16 | PASS | Code: `ReferralSettings` keeps only `data.code` (test "renders identically whatever the referral record holds (AC 16)"). Visual: `ac16-{0,1,many}-1280-dark.png` and `ac16-{0,1,many}-375-light.png`, with 6 real `referrals` rows for "many". The pixel diff of 0 against 1 and 0 against many is **0 differing pixels**, in both the section and full-page shots (design-review round 2, row 10). RLS: no browser read of another coach's row (AC 11 run). |
| 17 | PASS | `design-review.md` verdict for round 3: approved, no FAIL. Every `ux.md` matrix cell is PASS. Screenshots, all in `docs/features/referral-tracking/screenshots/`: state matrix `{loading,ready,copied,copyfailed,unavailable}-{375,768,1280,1512}-{light,dark}.png` (40, with the 8 Loading shots re-shot in round 3), `menu-referral-*` and `menu-clients-*` (12), `rail-*` (4), `phone-list-375-*` (2), `ac16-*` (6). Two items are left for the founder's single real-phone end pass, by standing rule. Neither is a FAIL. They are listed under "Real-phone end pass" below. |
| 18 | PASS | `docs/features/referral-tracking/referrals.sql` is one read-only `select`. For each referrer it returns the referred coaches, their signup dates and `has_active_client`. |
| 19 | PASS | Unit tests 579/579 (PM re-run), build OK, lint clean. The browser rules for AC 6-8, 10 and 12 are covered in `src/utils/referral.test.js`. The server rules for AC 9-11 are in `tests/rls/referrals.test.js`, 23/23. |
| 20 | PASS | Strings match `copy.md` (round 1, unchanged since). `BILLING_ENABLED = false` (`App.jsx:43`). The billing code is not in the diff. |

## Real-phone end pass (founder, at the very end; not blocking)

1. Copy failed on iOS Safari: `select()` highlights the URL (design-review item 11).
2. The Share sheet on a real phone carries the URL only, with no text (design-review item 12).

## Go-live checklist (founder only; nothing here has been executed)

1. **Approve the two Privacy lines.** These are `privacy.referral` (`Privacy.jsx:48`, section 1) and `privacy.referral_storage` (`Privacy.jsx:110`, section 4). Then set the "Last updated" date at `Privacy.jsx:17`.
2. **Apply the migration to prod:** `supabase db push --linked` (it prompts; add `--yes` once you say go). This applies `20261203000500_referral_tracking.sql` only.
3. **Run the six probes** (`design.md` § "Probes on prod after the migration"). All six must match before step 4:
   1. Every coach has one code and nobody else has one (both counts `0`).
   2. Grants on `referral_codes` and `referrals` go to `postgres` and `service_role` only (`DELETE`, `INSERT`, `SELECT`).
   3. `relrowsecurity` is true on both tables.
   4. EXECUTE is `false` everywhere except `my_referral()` for `authenticated`.
   5. Triggers `on_auth_user_created` and `profiles_referral_code` are both `O`.
   6. An anon REST select on `referral_codes` from a signed-out browser returns `401`/`42501`, never `200 []`.
4. **Merge** `feat/referral-tracking` to `main`. Vercel deploys the frontend. Do the migration first: in the reverse order the section would show Unavailable until the migration lands.
5. Function deploys: **none**. `delete-account` is unchanged, and the cascade covers it.
6. **Smoke test on prod.** As a coach, open account menu → Refer a coach. It should show a 38-character `https://www.gardnr.fit/?ref=…` link, and Copy should work.

Rollback SQL is in `design.md` § Risks and rollback.

## BACKLOG.md note (for when branches meet; not edited here)

`docs/features/BACKLOG.md` lives on `feat/first-run-guidance`. This branch does not edit it. When the branches meet:

- Section 2 (Referral tracking): **drop "a count the referrer can see"** (founder Q2: coaches see only their link) and set status to **awaiting go-live**.
- Add a queued item: "Profile tablet layout (601 to 1023px has no rail and no phone list)" (PM ruling, team-log).

## Notes for the founder (not blocking)

- The landing note "export does not ship" (`landingContent.js:33-34`) is stale. Export ships, and this feature adds `referral` to it.
- Self-referral through a second email in the same browser is not prevented in v1 (PM ruling). It shows in `referrals.sql`. Judge it before any reward exists.
