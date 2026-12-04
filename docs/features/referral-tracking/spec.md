# Referral tracking: spec

Status: awaiting go-live (signed off 20/20, 2026-12-03; spec rev 2.2, founder questions answered; team starting 2026-12-03). Owner: PM. Branch: `feat/referral-tracking`. Go-live: founder's call only.

Revision 2.2 (2026-12-03, PM alignment pass). AC 14's sync rule states the deliberate referrer-side gap; AC 15 also covers the Privacy section 4 sentence (accepted from `copy.md`); the go-live note follows `design.md` (no edge-function redeploy); the phone Share button is in scope. Still 20 criteria.

Revision 2.1 (2026-12-03). The coach's own referral record is in the Profile data export (requirement 18, folded into AC 14). Adds the verification rules below (no scope change). Still 20 criteria.

Revision 2 (2026-12-03). The founder answered Q1 to Q5 (recorded under Decisions). Changes from rev 1: no count or any detail of referred coaches is shown to the referrer (old E19 and AC 16 replaced by a no-count criterion); the data-export requirement stays (export ships: `src/pages/Profile.jsx:351`; the "does not ship" note in `landingContent.js:33-34` is stale and flagged to the founder); the reward ban now covers every surface.

Revision 1 (2026-12-03). Written before `ux.md`, `design.md`, `copy.md` and `launch.md` exist. This spec says what has to be true and why. How it looks and where it sits belong to the designer (`ux.md`). The words belong to marketing (`copy.md`). The data model, capture mechanism and feasibility belong to the architect (`design.md`).

## Problem

Distribution is Gardnr's only real constraint: billing stays off until about ten coaches are weekly-active, and today every coach arrives through the founder's own DMs or the landing page. Coaches know other coaches (they train together, share Instagram audiences, sit in the same Facebook groups and mentorships). A coach who likes Gardnr has no way to bring a peer in that Gardnr can see, and Gardnr has no record of which coaches brought whom.

What exists today (read on `main` at `4535cf4`):

- **No referral concept anywhere.** No column, table, URL parameter or edge function mentions a referrer (`grep -ri referr src supabase` finds only `rel="noreferrer"` and Privacy prose).
- **Coach signup is one path.** Every landing CTA links to `/login?mode=signup&role=coach` (`src/pages/Landing.jsx:19`). `Login.jsx` calls `supabase.auth.signUp` with `options.data = { role, full_name }` (`src/pages/Login.jsx:98-104`), and the `handle_new_user` trigger (`supabase/migrations/20260803000000_handle_new_user_role_from_metadata.sql`) writes the profile from that metadata atomically. That trigger is the natural place a signup can carry one more fact.
- **The query string does not survive the landing page.** A link like `gardnr.fit/?x=…` lands on `Landing`, whose CTAs are fixed `<Link to={signupPath}>`. Anything in the arrival URL is gone by the time the visitor reaches signup.
- **Invite links are a different thing.** `/join?token=…` (`Join.jsx`, `invite-info`, `redeem-invite`) is a coach inviting a *client*: single-use, email-bound, creates a `client` account. Referral is a coach inviting a *coach*: reusable, not email-bound, leads to the ordinary coach signup. The two must not share a mechanism, a URL or a word on screen.
- **Billing is off** (`BILLING_ENABLED = false`, `src/App.jsx:43`). There is no reward Gardnr can pay or promise today. The landing already carries one deferred promise (founding coaches get "60 days after" early access, `src/pages/landingContent.js:209-216`), which is the precedent for honouring something later, and also the reason not to stack a second vague promise next to it.

CalCoach (competitor, as briefed 2026-12-03) runs separate coach and gym links on a Referrals page; the referee gets a first month free and the referrer is rewarded after the referee pays three months, with Pending / Qualified / Paid counters. We borrow the convention a coach will recognise (a personal link they copy from their settings) and nothing that needs money. We also leave out the counters: the founder decided coaches see only their link.

## Who it is for

1. **The referring coach.** An existing Gardnr coach on web who wants to send a peer to Gardnr. They need one link that is theirs and a one-tap way to copy it. They see nothing about who used it (founder, Q2).
2. **The referred coach.** Someone who opens that link in a browser, reads the landing page, and signs up as a coach. They should notice nothing different from an ordinary signup.
3. **The founder.** Needs a durable, queryable record of who referred whom and when, so that rewards can be granted retroactively once billing turns on, and so outreach can lean on the coaches who bring others.

Clients and solo users are not part of this feature in any role.

## Success

- **Primary:** referred coach signups, counted from the database. Target for the first 60 days after go-live: at least 3 coach signups attributed to a referral link, from at least 2 different referring coaches.
- **Guard:** zero attributions that should not exist (client or solo accounts, a coach credited for their own signup, attributions to a deleted coach).

No baseline exists: prod has no real accounts yet. Measured by hand with a read-only `referrals.sql` in this folder (like `first-run-guidance/activation.sql`): per referring coach, the referred coaches' signup dates and whether each has at least one active client. No new tracking events.

Why these targets are small: there are only a handful of coaches to refer from. Three attributed signups would be a measurable share of the ten-coach gate.

## Smallest version (what has to be true)

### A. Every coach has one personal referral link

1. Every coach account, new and existing, has exactly one referral code, and so one link. Existing coaches get theirs without doing anything.
2. The code identifies the referring coach to Gardnr's database only. It does not contain or reveal the coach's id, email or name, and it is not sequential, so it can't be guessed or enumerated.
3. The code is stable: it never changes in v1, and a link shared months ago still works for as long as the referring coach's account exists.
4. The link opens Gardnr's public landing page (not straight to the signup form), so the referred coach sees the same pitch as any visitor. The exact URL shape is the architect's call.

### B. The coach can find and share it

5. A coach on web can reach their link from the coach's own settings area in at most two clicks from the client list, and copy it in one tap. Where exactly it sits and how it looks is the designer's call, with one constraint: it does not compete with the first-run setup card on the empty roster (feature 1), which owns that space until the coach has their first logging client.
6. The screen says what the link does today (it tells Gardnr you sent them) and promises nothing else. No copy anywhere in the product, emails, landing page or Privacy Policy mentions or hints at a reward, price, free month, trial, credit or "rewards coming" (founder, Q1 and Q3). Words are marketing's, inside that constraint.
7. The coach sees only their link. No count, name, email, date or activity of any coach who joined through it appears anywhere in the app (founder, Q2). The founder reads the numbers in `referrals.sql` only.
8. Coaches on the iOS app see `CoachOnWeb` today and are unchanged.

### C. A signup through the link is attributed, once, correctly

9. A visitor who arrives through a referral link and signs up as a coach **in the same browser within 30 days** is recorded as referred by that coach (founder, Q4). This holds if they browse the landing page first, reload, close the tab and come back, or go to `/login?mode=signup&role=coach` directly.
10. If the visitor opened more than one referral link before signing up, the most recent one wins (founder, Q4).
11. Only new coach accounts are attributed. A solo signup, a client accepting an invite (`/join`), or an existing account signing in records nothing, even with a code present.
12. An unknown, malformed or deleted-coach code never blocks or slows signup and never shows an error. The signup simply goes through unattributed.
13. The attribution is written by the server at account creation and cannot be set, changed or removed by any signed-in user afterwards (not the referred coach, not the referrer). Only the service role and the founder via SQL can touch it.
14. After a signup (attributed or not) the stored code is cleared from that browser, so a second account made later on the same machine is not credited to the same coach.
15. Signups through the paused Google OAuth path (`RolePicker.jsx`) are not attributed in v1. Known gap, accepted: OAuth is on hold.

### D. Privacy and erasure

16. Referral data is about coaches only. It holds no client or solo identity and no health data.
17. Delete-account covers it in both directions: deleting the referred coach removes their attribution; deleting the referring coach removes their code, and no attribution row keeps pointing at an account that no longer exists.
18. The coach's own referral record is in their data export (`src/pages/Profile.jsx` `exportData`): their own code and, if they were referred, that they were and when. It shows no list or count of coaches they referred (founder, Q2) and does not identify the referrer, who is another person. The export and the delete-account erasure list stay in sync, as the `exportData` comment requires.
19. The Privacy Policy (`src/pages/Privacy.jsx`, section 1) names referral attribution in plain words: that a referral code may be kept in the browser until signup and that Gardnr records which coach referred a new coach. Words are marketing's; the legal draft stays the founder's call before go-live.

## Out of scope (cut, and why)

- **Any reward, discount, free month, credit or payout.** Billing is off and no spec may promise money. Attribution is stored so a reward can be granted later; the founder has decided to promise nothing now (Q1); any reward is a billing-era decision.
- **Any count or list of referred coaches shown to the referrer, including Pending / Qualified / Paid counters** (CalCoach). Founder decision (Q2): coaches see only their link. With no billing there is also only one state, "joined"; a qualification rule is decided with any future reward, not before.
- **Gym referral links.** Gyms are out of scope for Gardnr (BACKLOG: no gym seats).
- **Clients or solo users referring anyone, and coaches referring clients.** Coaches already bring clients through invites; that is a different, existing flow.
- **"Sam invited you" on the landing page.** It would lift conversion, but it needs a public code-to-name lookup, which is an enumeration surface over coach names. The referring coach is DMing the link personally, so the referee already knows who sent it. Revisit if attributed signups stall.
- **Invite-a-coach by email from inside Gardnr.** A second email flow, sender reputation and unsubscribe handling for a step a coach already does in their own DMs. The link is enough.
- **Custom or vanity codes, regenerating a code, multiple links per coach, per-campaign links.** One stable link is the whole job.
- **A leaderboard or ranking of referrers.** Gamifies volume, and shows coaches each other's numbers.
- **Notifying the referrer when someone joins** (email or in-app). It would reveal exactly what the founder chose not to show (Q2), and it is a new notification type for an event that will happen a handful of times.
- **Analytics events carrying the code** (Vercel `track`). The database answers the question that matters (who signed up through whom). A landing-visit count per code would also tie browsing data to a named coach.
- **Codes on Gardnr's own outreach DMs** (founder, Q5). Referral links belong to coaches only; founder-driven signups are read from timing at this scale.
- **Attribution across devices or after 30 days.** Would need fingerprinting or an account-level claim flow. A coach who switches device before signing up is lost; acceptable for v1.
- **A "who referred you?" field at signup.** Adds a field to the form every coach sees, to catch a case the link already covers.
- **An admin screen for referrals.** The founder reads `referrals.sql`. A screen comes with rewards, if at all.
- Anything about price, trial or card. iOS-native coach surfaces.

## Verification rules (founder, 2026-12-03)

- Nobody on the team starts vite, Supabase, sandboxes or seeds. A founder-approved local run happens separately after the build.
- Items that can only be proven by a screenshot or by a running local stack (AC 17's screenshots, the visual part of AC 4 and AC 16, and running the RLS test of AC 11 via `npm run test:rls`, which needs local Supabase) are marked **PENDING** in `design-review.md` and `signoff.md`, not FAIL, and are not sent back to the engineer. The test itself must still exist in the repo; only its run is pending.
- Everything else is proven from code, migrations, unit tests (`npm test`), lint and `npm run build`.

## Acceptance criteria

Each is yes/no. Evidence in `signoff.md` is file:line, a test name, a SQL result or a screenshot path. Look and states are checked against `ux.md` in the designer's `design-review.md`; a FAIL there blocks sign-off (AC 17).

1. Every coach profile has exactly one referral code after the migration, including coaches who existed before it; a newly created coach gets one at signup. Solo and client profiles have none.
2. The code contains no part of the coach's id, email or name, and codes are not sequential or derivable from each other.
3. The referral link opens the public landing page, and the landing page renders exactly as it does without a code.
4. A coach on web reaches their link in at most two clicks from the client list and copies it in one action; the copy confirms it happened. The referral entry point does not appear inside or above the first-run setup card on an empty roster.
5. No screen, string, email, landing copy or Privacy Policy text added or changed by this feature mentions or hints at a reward, price, free month, trial, credit, discount or "rewards coming".
6. Visiting the link, browsing the landing page, reloading, and then signing up as a coach in the same browser records that coach as referred by the link's owner, with a timestamp. Same result when the visitor goes straight to `/login?mode=signup&role=coach` after opening the link, and when they return in a new tab within 30 days.
7. After 30 days in the browser, the stored code no longer attributes a signup.
8. With two different referral links opened in order, the signup is attributed to the second.
9. A solo signup, a client accepting a `/join` invite, and an existing user signing in all record no attribution, with a code present.
10. A signup carrying an unknown, malformed or deleted-coach code succeeds, shows no error, and records no attribution.
11. No signed-in user can insert, update or delete an attribution or a code through the API: the RLS and grants deny it, proven by an automated test in the repo, never against prod.
12. After any signup in that browser, the stored code is gone.
13. Referral data holds no client or solo identifier and no health data (checked against the migration).
14. Deleting the referred coach removes their attribution. Deleting the referring coach removes their code and leaves no attribution pointing at a missing account. Proven by an automated test or by the migration's foreign keys and `delete-account` code, cited file:line. The Profile data export includes the coach's own referral record (own code; referred yes/no and when) and nothing about coaches they referred, and every referral table that delete-account erases is represented in the export by the user's own side of it (own code from `referral_codes`; own referred status and date from `referrals`). Rows where the user is the referrer are erased but deliberately not exported (founder Q2, spec 18).
15. `src/pages/Privacy.jsx` section 1 describes referral attribution (`privacy.referral`), and section 4 carries the one matching local-storage sentence (`privacy.referral_storage`), both in words from `copy.md`. The "Last updated" date is left unchanged in the build (founder sets it at go-live).
16. With 0, 1 and several coaches referred, the referrer's screens look identical: no count, name, email, date or activity of a referred coach appears anywhere in the app, and no query from the browser can read another coach's attribution (RLS).
17. The designer's `design-review.md` shows PASS for every state in the `ux.md` matrix (light and dark, the design-system rules), with screenshot paths listed in `signoff.md`.
18. `referrals.sql` exists in this folder, is read-only, and returns per referring coach the referred coaches with signup date and whether each has at least one active client.
19. Existing tests pass, new unit tests cover the browser-side capture rules (AC 6 to 8, 10, 12) and the server-side attribution rules (AC 9 to 11), and a production build succeeds.
20. Every user-facing string matches `copy.md`. No price, trial or card flow is touched, and `BILLING_ENABLED` is unchanged.

Go-live note for the founder (not an AC): this feature needs one prod migration (`20261203000500_referral_tracking.sql`: code and attribution tables, backfill, `profiles` trigger, `handle_new_user` change), then the six probes in `design.md`, then the merge. No edge function is added, changed or redeployed (`design.md` § Edge functions). All of it is the founder's call.

## Decisions (founder, 2026-12-03)

- **Q1. Reward later?** Resolved, founder, 2026-12-03: promise nothing now. No copy anywhere hints at a reward. Attribution is still stored so the founder can decide a reward when billing turns on (requirement 6, AC 5).
- **Q2. Show the referrer a count?** Resolved, founder, 2026-12-03: no. Coaches see only their link, no count, no names. The founder sees numbers via `referrals.sql` only (requirement 7, AC 16, AC 18).
- **Q3. Hint that rewards are coming?** Resolved, founder, 2026-12-03: no (requirement 6, AC 5).
- **Q4. 30 days, most recent link wins?** Resolved, founder, 2026-12-03: yes (requirements 9 and 10, AC 6 to 8).
- **Q5. Codes on Gardnr's own outreach DMs?** Resolved, founder, 2026-12-03: no (out of scope).

No open founder questions remain on this spec.
