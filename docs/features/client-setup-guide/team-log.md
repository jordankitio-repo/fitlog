# Client setup guide: team log

## 2026-12-04 · PM

- Wrote `spec.md` rev 1 from `docs/strategy/kahunas-review.md` (Final list item 1, Rulings, Founder answers Q1-Q7 = yes). Ran **grilling** on my own draft. I settled what the code could settle; the rest is under Open questions with my recommendation. Skills used: `grilling`. I didn't use `customer-research` or `competitor-profiling`: the brief already covers the comparison, and this spec doesn't depend on any new competitor claim.
- Re-checked on this branch (base f2951ea):
  - Standalone check: `App.jsx:215-217`. Native check: `utils/platform.js:12`. PWA `start_url: '/'` (`vite.config.js:87`), so the home-screen app opens to sign-in (`showLoginAsHome`, `App.jsx:238`).
  - Clients join without a password (`Join.jsx:11-22`), so "sign in once more" means an emailed 6-digit code (`Login.jsx:164`). Copy must say that, not "your password".
  - Coach can already read imports (`history_imports_coach_read`, migration `20261107000000_client_migration.sql:302-306`). `fetchTargetLookups` (`utils/targetHistory.js:130`) already loads `history_imports` for the roster's ids, so the roster figure needs a wider select and no new request.
  - The Profile section is labelled "Data" (`key: 'data'`, `Profile.jsx:674`, route `/profile/data`). The brief's "Your data" refers to this section.
- **Found while checking, now in spec (Smallest version 2, AC 7):** a used invite link is a dead end (`Join.jsx:243-247`, no way forward). Step 0 makes it more likely: a client accepts in Gmail's browser, then reopens the same link in Safari. Fix: a Sign in link on that state. Small, and it stays on the Join page.

### Handoffs

- **Designer (ux.md):** where the Safari line and steps 1-3 go on Join (all three modes), and the used-link state. The Today row reuses the #6 `today-due` row grammar (`Log.jsx:1982`) plus a dismiss control. How the Profile guide reads in standalone (collapsed or marked done for this device). Where the History line goes in ClientView and the roster row, desktop and phone. No animation, no pills. Status stays plain coloured text.
- **Architect (design.md):** one steps-content source. The edge function can't import `src/`, so either duplicate it with a test that keeps the two in step, or keep a Deno-side copy; you decide. An `isIOSWeb()` helper beside `isNativeApp` that covers iPadOS reporting as a Mac. A wider `history_imports` select in `fetchTargetLookups` (`food_days, weigh_ins`) without changing `latestImportedDates`. Confirm: no migration, no grant change, one `notify-invite` deploy.
- **Marketing (copy.md):** every string, within ux.md's limits. Hedged MyFitnessPal line plus the start-fresh fallback. "Sign in once more with a code we email you". The used-link line. Never claim offline, push or "no app store". Never name a competitor coaching app; say "your old app". Run `anti-ai-writing` / `dumbify`.
- **Engineer:** build from design.md. Re-check the MyFitnessPal export path, the Cronometer CSV export and Android Chrome's "Add to Home screen / Install app" wording on the live apps, and date each (AC 18). Don't deploy `notify-invite`.

## Open questions

Founder answers. "Yes" accepts the recommendation.

**Q1 (PM → founder) · The join page gets a "Sign in" way out on a used invite link.** This wasn't in the brief. Without it, a client who follows "open in Safari" after accepting hits a dead page, and the guide would cause the problem it's meant to stop. It's about 10 lines on Join and changes no server code.
Recommended: yes, include it in #7.

**Q2 (PM → designer, founder tiebreak) · The roster shows the History figure only in a client's first 14 days.** The brief puts the line in ClientView and the roster. On a 30-client roster, "History: none" on every row is noise long after it stops mattering. The question matters while the switch is fresh, and the 14 days matches the brief's "2 weeks of weigh-ins" baseline. ClientView shows it always.
Recommended: yes, roster only in the first 14 days. ClientView always.

**Q3 (PM → architect) · No in-app-browser detection.** We show the Safari line to every iOS and Android visitor on Join, and in email, rather than sniffing Gmail or Instagram user agents. Sniffing would let us hide the line for people already in Safari, but user agent strings change silently, and a wrong guess hides the one step that unblocks them.
Recommended: yes, a plain line for everyone, no detection.

**Q4 (PM → designer) · The Today row shows for any client role on iOS web, coached or not.** Adding to the home screen helps every client, and checking for a coach adds a condition for nothing. Coaches never see it.
Recommended: yes.

**Q5 (PM → founder) · "N days" counts food days, and weigh-ins are counted separately.** The brief said "N days imported". `history_imports` stores `food_days` and `weigh_ins` per import, and a date can have both, so adding them would double count. Exact distinct days would need reading the log rows, for a number the coach doesn't need exactly. Line: "History: 84 days · 31 weigh-ins imported".
Recommended: yes.

**Q6 (PM → founder) · The email change ships with the branch, but the deploy waits for you.** Merging changes nothing for clients until you deploy `notify-invite`. The join page, Today row and Profile guide go live on merge.
Recommended: yes. Deploy `notify-invite` at go-live, same as past function changes.

## 2026-12-04 · Designer

- Wrote `ux.md` rev 1 from `spec.md` rev 1. Skills: `gardnr-design` (read `docs/design-system.md` in full); `onboarding` lens applied by hand. No ICs staffed (small).
- **Q2 (designer):** yes. Roster line only in the first 14 days, `--text-xs` muted under the name; ClientView always, in the header under the facts line, never in the fixed side panel (ux §6).
- **Q4 (designer):** yes, any client role on iOS web. Added one condition: today only (`selectedDate` is today), since Today is today (ux U10).
- Found while designing: the home-screen app opens on the password form, so "sign in once more with a code" only works if the client taps **"Email me a sign-in code instead"** (`Login.jsx:432`). The guide names that link, interpolated from one shared constant so the two can't drift. Architect: please put that constant where both can import it.

### Open questions (designer)

**D1 (designer → PM) · Join used-link button says "Open Gardnr" when this browser already has a session.** Spec AC 7 says "a working Sign in link to `/login`". `/login` redirects a session to `/` (`App.jsx:278`), so the route stays the same; only the label and helper line change. A client who accepted in Safari and then reopens the email lands here already signed in, and "Sign in" would be wrong for them. Proposal: AC 7 reads "Sign in (no session) or Open Gardnr (session), both reaching the app". Why: the label should match what happens.

**D2 (designer → PM, FYI) · Steps are shown to people as 1-4, not 0-3.** The order and content don't change; ids `step0`-`step3` stay in code, spec and copy keys. A list that starts at 0 reads as a typo. AC 1 ("each numbered") still holds. No action needed unless you object.

**D3 (designer → engineer, optional) · The invite email's two existing `color:#888` lines are 3.5:1 on white (below AA).** `#6b7280` is 4.8:1. It's the same template this branch already edits. Owner of the call: engineer; marketing owns the em dashes and the emoji in that email.

## 2026-12-04 · Architect

- Wrote `design.md` rev 1 from `spec.md` rev 1 and `ux.md` rev 1. Skills: `grilling` (self-run; every branch the code could answer is settled in design.md §0/§2/§10). No ICs staffed.
- Confirmed: no migration, no grant/RLS change, one `notify-invite` deploy (founder). Coach figure rides the existing `history_imports` read (`fetchTargetHistory`, select widened to `food_days, weigh_ins`); a failed read yields `null` → no line (AC 21).
- Copy lives in `src/utils/setupGuideCopy.js` (app) + `supabase/functions/_shared/setupGuideEmail.ts` (email), held in step by a Vitest parity test. `CODE_SIGNIN_LABEL` is exported there and rendered by `Login.jsx:432` (designer's request).
- iOS rule moves to `platform.js` (`isIOSUserAgent`, `isIOSWeb`) and is shared with `iosInputZoom.js`; `App.jsx` untouched.
- **D1:** feasible at zero cost (session is known before the invite lookup); PM rules. **D3:** supported; engineer's call.
- **Marketing:** design.md uses ux §8 keys only; copy.md fills them. The email has no variables in the guide block, so keep it free of `{name}`-style placeholders.

No new open questions from the architect.

## 2026-12-04 · PM · alignment review (spec rev 2)

Read spec.md rev 1, ux.md rev 1, design.md rev 1, copy.md rev 1 and launch.md rev 1 together, and re-checked the code they cite on this branch (`targetHistory.js:125-139`, `clientStats.js:51`, `Login.jsx:432`, `Join.jsx:243-247` and `:69-71`, `ClientView.jsx:1624`, `CoachDashboard.jsx:320`, `Log.jsx:1981-1986`, `App.jsx:215-238`, `historyImport.js:49-52`). All hold. The import parser already reads MyFitnessPal summaries, Cronometer `dailysummary`/`biometrics` and a sheet with `Weight (lb)`, so the source steps in copy.md match what the code accepts. Skills: `grilling` (re-run on the merged set).

### Rulings (every open question; the engineer builds to these)

- **Q1 (used-link way out):** IN. It's part of #7. The founder approved the scope, and this keeps step 0 from causing a dead end. The founder can still pull it at go-live.
- **Q2 (roster line, first 14 days only):** YES (designer agreed). ClientView always shows it.
- **Q3 (no in-app-browser detection):** YES (architect agreed). Only device detection (`isIOSUserAgent`).
- **Q4 (Today row for any client on iOS web):** YES. The designer's extra conditions (today only, not while loading) are accepted and are now in AC 9.
- **Q5 (food days and weigh-ins counted separately):** YES. Line: `History: {N} days · {M} weigh-ins imported`. The roster drops "imported".
- **Q6 (email ships with the branch, deploy waits):** YES. The engineer does not deploy `notify-invite`. Go-live steps are design.md §9.
- **D1 (Sign in / Open Gardnr):** ACCEPTED. AC 7 and Smallest version 2 are rewritten to match (spec rev 2).
- **D2 (people see steps 1-4, code keeps step0-3):** ACCEPTED. AC 1's "each numbered" means the real `<ol>` numbers 1-4.
- **D3 (`#888` → `#6b7280` in the email):** DO IT. It costs nothing and the template is open anyway. Leave the existing em dashes and the 🌱 as they are. This branch only adds the guide block and doesn't rewrite the email's voice.
- **Copy split of `guide.step1.title` (marketing):** ACCEPTED. `Accept your invite` goes in email and Join, `Open your invite link` (`titleProfile`) in Profile.

### PM changes from the review (spec rev 2, no new scope)

1. **The email names the code link (AC 2).** copy.md gives the email `guide.step2.signInAgain` ("...We email you a code, so there's no password to remember."). The designer found that the home-screen app opens on the password form, and the code only comes if the client taps "Email me a sign-in code instead". The email is the only guide some clients read before they install, so it has to name that link. **Engineer:** the email uses `guide.step2.signInAgainLink`, with `{codeLink}` filled in `_shared/setupGuideEmail.ts` by a literal copy of the label. The parity test (design.md §8 test 2) asserts that literal equals `CODE_SIGNIN_LABEL`. `guide.step2.signInAgain` isn't used anywhere: don't ship it. That also drops "no password to remember", which isn't true for a client who joined in code mode with an existing account. It adds about 5 words to the email, still under the 120-word budget.
2. **AC 6:** adds the native exception that ux §3a already specifies.
3. **AC 9:** lists every condition `showSetupRow` checks (role, platform, dismissed, today, loading).
4. **AC 14:** standalone folds steps 0-2 into one Done row (ux §5b). The AC used to read as if all four steps always show.
5. **AC 18:** when a step can't be verified in the live app (behind a login), the engineer records the date, the official URL used and "not verified in app". The hedged wording stays, and that passes. If a check shows a path is wrong, copy gets fixed before merge, with marketing reviewing the new words in build-notes.md. Marketing's dates in copy.md are search-only and don't count toward AC 18.

### Settled, no change

- Both copy files plus a parity test (A1), `fetchTargetHistory` wrapping the same request (A6, meets AC 22), and `null` vs zeros (meets AC 21): agreed.
- ux §8 vs copy.md: every key has a string within its limit. The one exception is `guide.step2.signInAgain`, which is retired above.
- BACKLOG.md: rows #7 (in build, spec link) and #8 (in build on `feat/landing-features-menu`, no spec link) are in, and the parked Next/Landing/Not now items carry their triggers. Only this branch edits it.
- launch.md: nothing in it runs before go-live. The landing "Switch" lines are an offer to #8's team, not an edit.

No open questions remain. The engineer can build from design.md §1 with spec rev 2.

## 2026-12-04 · Engineer

- Built to spec rev 2, ux rev 1, design rev 1, copy rev 1 (verbatim). Skills: `gardnr-design`. No ICs. Details, test/build output and the go-live checklist are in `build-notes.md`. Nothing deployed; `notify-invite` waits for the founder.
- AC 18 checks dated 2026-12-04: MyFitnessPal and Cronometer not verifiable in app (login/Premium); official sources recorded, hedged wording kept. Android Chrome matches the official Chrome page.

### Open questions (engineer)

**E1 (engineer → marketing) · Platform labels on the Home Screen lines.** Where both lines show (email, non-iOS browsers), I prefixed them with "iPhone:" and "Android:" (`GUIDE.label`), as copy.md's notes describe, since no key carried them. Proposal: keep them; marketing confirms or rewords in its next pass. Why: without them the two lines have no platform.

**E2 (engineer → marketing) · MyFitnessPal export looks Premium-only, and iOS 26 may hide Share.** MyFitnessPal's own help article says Data Export is for Premium/Premium+; our line says "may require Premium". Proposal: keep the hedge until the founder confirms on a free account; marketing may firm it. Also, on iOS 26 Safari, Share can sit behind •••; proposal: if the founder's real-phone pass confirms it, add "(under ••• if you don't see it)" to `guide.step2.ios`. Why: both are cheap to fix in copy and both decide whether a client gets stuck.

## 2026-12-04 · Designer (design review, round 1)

- Wrote `design-review.md` round 1 from the code. Skill: `gardnr-design`. No app run; every [S] cell is PENDING. One FAIL (R1), everything else code-checkable passes.

### Open questions (designer, round 1)

**D4 (designer → PM, scope FYI) · Light `--color-success` goes from `#16a34a` to `#15803d`.** The guide's "Done" is 3.20:1 on the light panel (AA needs 4.5:1 for 14px text). Proposal: engineer changes the one light token (`src/index.css:271`), giving 4.88:1 on panel, 4.59:1 on page. Why on this branch: it is the only lint-clean fix, and it also fixes SetupCard's "Done" and the ClientView rail's success meta, which fail the same way today. It is a design-system contrast fix (designer-owned), not new scope; the PM can move it to its own commit or branch if preferred.

  **PM ruling (2026-12-04): accepted on this branch.** It ships as its own commit (bf4dc91), so it can be reverted alone. It is a contrast fix that WCAG 1.4.3 requires, not new scope. The side effect (every light `--color-success` use is slightly darker; `--compliance-good` is untouched) is accepted. The designer closes R1 after the light screenshots.

## 2026-12-04 · Designer (design review, round 2)

- Re-checked bf4dc91 only (one token, the design-system note, build notes). Skill: `gardnr-design`. No app run. R1 passes from code: light `--color-success` `#15803d` is 4.88:1 on the panel and 4.59:1 on the page. Every other use of the token paints text, so none gets worse. 0 FAIL. Per the PM ruling, the rendered light "Done" stays PENDING [S] until a light screenshot exists; R1 is closed from code now.

### Open questions (designer, round 2)

**D5 (designer → PM, follow-up, not this branch) · Email button label contrast.** The white bold 16px label on the `#16a34a` button in `notify-invite`, `notify-report`, `milestone-reached`, `offboard-client` and `stripe-webhook` is 3.30:1. 16px bold is not "large text", so it needs 4.5:1. This was there before this feature and the feature did not change it. Proposal: one small fix on its own branch that changes the email button and heading hex to `#15803d` (5.02:1), matching the app token. Why: it is a WCAG AA failure on the first thing every invited client sees. The PM decides when it is scheduled.
