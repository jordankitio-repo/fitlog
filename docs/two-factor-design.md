# Two-step sign-in (2FA) — spec

> 2026-12-01. Status: **approved 2026-12-01** (optional for everyone, one nudge for coaches; enforced by the database). Built on `feat/two-factor`. Backlog item: `docs/settings-roadmap.md` §10, "Missing
> against the market" #1.

## Why

A coach account can read every client's weight, food log, check-ins and body photos. Today one
stolen password, or one compromised inbox (most clients sign in with emailed codes), opens all of
it. A second step from a phone closes that. Every serious account product offers it; coaching apps
holding health data mostly don't, so it is also a trust signal for the coaches we're courting.

## What the user sees

**Turning it on** (Profile › Security, a new row under Password):

> **Two-step sign-in** · Off · Ask for a code from an authenticator app when you sign in. [Turn on]

1. A sheet shows a QR code and, under it, the setup key as text with **Copy**. On the iPhone app,
   where you can't scan your own screen, the primary button is **Open in authenticator app**
   (an `otpauth://` link 1Password, Google Authenticator and Authy all accept).
2. "Enter the 6-digit code it shows." One field, auto-submits at 6 digits.
3. **Recovery codes**: ten one-time codes, shown once, with **Copy** and **Download**, and a
   checkbox "I've saved these" before **Done**. Copy: "If you lose your phone, each code gets
   you in once."
4. The row now reads **On** · "Since Dec 1" with **Turn off** and **New recovery codes**.

**Signing in** (any method: password, emailed code, invite link):
after the first step, a screen asks for the authenticator code before anything else loads.
Below the field: "Use a recovery code instead". A session stays at this level until sign-out,
so it's once per sign-in, not once per visit.

**Turning it off** needs a current authenticator code (or a recovery code), so someone holding an
unlocked laptop can't quietly remove it.

**Coaches get one prompt**, as a dismissible notice on the Clients page after their first week:
"Protect your clients' data. Turn on two-step sign-in." Not shown again once dismissed or done.

## Lost phone

A recovery code signs in, **removes the authenticator** (the old phone may be in someone else's
hands), and lands on Profile › Security with "Two-step sign-in was turned off because you used a
recovery code. Turn it on again with your new phone." The coach is not involved; support can
reset it by hand as a last resort (documented in `compliance/`, identity checked by email).

## Enforced by the database, not just the screen

If only the app asked for the code, a stolen password plus a direct API call would skip it. So
the database refuses a half-signed-in session itself (migration `20261202000000_two_factor.sql`):

- `public.mfa_satisfied()`: true when the session is `aal2`, or the user has no verified
  authenticator.
- **PostgREST's `db_pre_request` hook** (`public.check_request`) runs it before every API request
  and answers 403 `mfa_required`. This is the main lock: it covers every table AND every RPC
  (security-definer functions skip RLS, so RLS alone would leave them open).
- A **restrictive** RLS policy `mfa_required` on every public table, as a second layer for any
  path that doesn't go through PostgREST. A table added later should get it too (re-run the loop
  at the end of that migration); the pre-request hook already covers it meanwhile.
- Restrictive policies on the private storage buckets (progress photos, avatars).
- Every edge function that acts for a user checks the same thing
  (`supabase/functions/_shared/mfa.ts`), since they run with the service role.
- Tested in `tests/rls/twoFactor.test.js`: a password-only session for a 2FA user is refused on
  reads, writes, RPCs and photos, and opens after the code step.

## Data

Supabase Auth already stores authenticators (`auth.mfa_factors`) and issues `aal2` sessions; no
table of ours for that. Recovery codes are ours:

`mfa_recovery_codes` (user_id, code_hash, used_at). Stored as hashes, never readable by the
client. Created by `create-recovery-codes` (requires `aal2`), redeemed by `use-recovery-code`
(requires a signed-in `aal1` session, so the password or email step still has to pass first;
rate-limited 5 tries per hour). Redeeming deletes the user's authenticators through the admin API.
Covered by delete-account and the data export (as a count, not the hashes).

## States to screenshot (phone + desktop, light + dark)

Security row off / on · setup sheet (QR, iPhone variant) · wrong code · recovery codes screen ·
sign-in challenge · recovery-code sign-in · turned-off-by-recovery notice · coach prompt.

## Out of scope

Text-message codes (SIM-swap risk, cost), passkeys (later, a bigger change), required 2FA for
everyone, trusting a device for 30 days, a signed-in devices list (roadmap #2).
