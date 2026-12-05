# Client setup guide: sign-off (round 2)

Owner: PM · 2026-12-04 · branch `feat/client-setup-guide` (base f2951ea, head 267d73d) · backlog #7

## Round 2 (2026-12-04, head bf4dc91)

**Verdict: approved.** Round 2 re-checks only what changed since round 1 (head 267d73d → bf4dc91), which is one commit: design-review R1 / team-log D4.

- **Change:** `src/index.css:271-273`: light `--color-success` `#16a34a` → `#15803d`, with a comment. Dark `#34d399` (`:119`) and light `--compliance-good` `#16a34a` (`:281`) are unchanged. Docs: `docs/design-system.md` (Color tokens rule and Enforcement note) and `build-notes.md` "Design review fix R1".
- **Contrast, re-measured by PM** (WCAG relative luminance, from the token hexes): `#15803d` gives 4.88:1 on the `#fbfcfb` panel, 4.59:1 on the `#f4f5f4` page and 5.02:1 on white. `#16a34a` gave 3.20, 3.02 and 3.30. All three pass 4.5:1, so the "Done" status text (`index.css:3882`, `SetupGuide.jsx` "Done") meets WCAG 1.4.3 for 14px text in light mode.
- **Scope (D4):** accepted on this branch as a separate commit that can be reverted alone. The ruling is in team-log.md under D4. The darker light green on every other `--color-success` use is accepted.
- **Effect on the AC table:** no criterion changes result. AC 23 (History line is muted, with no status colour) does not use the token and stays PASS. AC 27 (no animation) stays PASS: this commit changes CSS only, with no keyframes or transitions. AC 28: `npx vitest run`, rerun by PM at bf4dc91, gives 825 of 825 tests passed. The engineer reports build and lint pass with 0 errors.
- **Still PENDING [S]:** AC 13 and AC 19, plus the light-mode screenshot of "Done" on the Profile guide, SetupCard and the ClientView rail. That screenshot confirms R1, and the designer closes it in design-review round 2.
- No migration, no edge-function change, and nothing pushed, merged or deployed.

---

## Round 1 (head 267d73d)

Checked against spec.md rev 2: `git diff main...HEAD` (33 files), build-notes.md, team-log.md rulings, and a fresh `npx vitest run` in the worktree (61 files, 825 tests passed). Nothing was started (no vite, Supabase, sandbox or seeds). Following the spec, [S] criteria are **PENDING** and not FAIL until screenshots or the founder's real-phone pass exist.

**Verdict: approved.** All 25 non-visual criteria PASS. AC 13 and 19 are PENDING (visual). Nothing is FAIL.

## Email

| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `supabase/functions/_shared/setupGuideEmail.ts:41-58`: one `<ol>` with 4 `<li>` in order (Open in Safari, Accept your invite, Add to Home Screen, Bring your history), plus the "iPhone:" and "Android:" Home Screen lines. Inserted at `notify-invite/index.ts:136`. Test: `setupGuideCopy.test.js` › "renders four numbered steps, in order, in one list" and "carries iOS and Android Home Screen wording". |
| 2 | PASS | `setupGuideEmail.ts:10,26`: `signInAgainLink` names `"Email me a sign-in code instead"`. Parity test "pins the sign-in label in both trees and on the Login screen" checks Deno label === `CODE_SIGNIN_LABEL`, and that `Login.jsx:433` renders the constant. |
| 3 | PASS | `setupGuideEmail.ts:28-31`: "(optional)", "Daily food totals and weigh-ins only", "Profile › Data". Test "marks history optional, totals and weigh-ins only, in Profile › Data". |
| 4 | PASS | Diff of `notify-invite/index.ts` touches only the import, the guide insert and two `#888` → `#6b7280` colours (D3). Subject (`:123`), button, `joinUrl` and the `escapeHtml` calls (`:104,106`) are unchanged. The guide block has no interpolated user data (test "has no placeholders, links or images"). |
| 5 | PASS | build-notes.md "What was built" and go-live step 2: **Not deployed**, the deploy is the founder's. |

## Join page

| # | Result | Evidence |
|---|---|---|
| 6 | PASS | `Join.jsx:571-575,297`: `safariLine` renders after "Your email" and before all three branches (connect = `existingSession`, code, accept). It is null on native. `Join.jsx:358` `<SetupStepsJoin>` follows the controls. `SetupGuide.jsx:126-152`: web = steps 2-4 in an `<ol>`, native = step-4 paragraph only. Tests: `SetupGuide.test.jsx` › SetupStepsJoin "web" and "native". (Deviation 2, the eyebrow kept above the native paragraph, is accepted.) |
| 7 | PASS | `Join.jsx:551-566`: this branch covers a used or invalid token (`fetchInvitation` → `DEAD_INVITE`, `:50`) and a missing token (`:77`). It shows the existing red error, then `JOIN_DEAD.helpSignedIn`/`helpSignedOut`, then a button to `/login` labelled **Open Gardnr** / **Sign in** by `existingSession`. Strings match copy.md:44-47. |
| 8 | PASS | `inviteErrors.js` is untouched. Expired, mismatch, coach-account and already-coached errors are raised after an invitation loads, so they render through the unchanged `errorLine` and never reach the dead-link branch (`error && !invitation`). |

## Today row

| # | Result | Evidence |
|---|---|---|
| 9 | PASS | `setupGuideCopy.js:174-176` `showSetupRow`; `Log.jsx:1999-2002` passes role, live platform (`useSetupPlatform`: native > standalone > ios), dismissed, today, `pageLoading`. Tests: `showSetupRow` › "shows when every condition holds" + 9 `hides for …` cases (coach, solo, no role, native, standalone, non-iOS, dismissed, past day, loading). |
| 10 | PASS | `setupGuideCopy.js:181-187` read/write in try/catch. `Log.jsx:626,660-661`: React state hides the row in the same render even if the write throws. Tests: "reads false until written, then true", "reads false and writes without throwing when storage throws". |
| 11 | PASS | `Log.jsx:2004` links to `/profile/data#setup-guide`. `SetupGuide.jsx:180-190` scrolls to the heading and focuses it on that hash, after App's scroll restore. `index.css` `scroll-margin-top: 72px` clears the nav (fix 76d4ddd). Seeing it land on a device is part of the founder's real-phone pass. |
| 12 | PASS | Diff grep: no `.insert(`, `.update(` or `.upsert(` added, and no file under `supabase/migrations/`. The dismiss key holds no user id (test "holds no user id in its key"). |
| 13 | **PENDING [S]** | No app run this cycle. On the founder's real-iPhone list (build-notes.md:71). |

## Profile guide

| # | Result | Evidence |
|---|---|---|
| 14 | PASS | `Profile.jsx:1425-1431`: `SetupGuideProfile` sits directly above `HistoryImport` in a 12px column. `SetupGuide.jsx:201-227`: a browser tab shows steps 1-4. Standalone folds 1-3 into "Home Screen app on this device · Done", and step 4 keeps "4". Tests: "a Safari tab: four numbered steps…", "the home-screen app: steps 1-3 fold into one Done row, step 4 keeps its number". |
| 15 | PASS | `SetupGuide.jsx:192-199`: native renders only "Get the file from your old app". HistoryImport gets the same props as before (`isClient` true). Test "the native app: no Safari or Home Screen steps". |
| 16 | PASS | `Profile.jsx:1425` gates on `role === 'client'`. Coaches get neither the guide nor HistoryImport (as before), and solo users get HistoryImport only (`:1434-1438`). |
| 17 | PASS | `setupGuideCopy.js:102-103`; `SetupGuide.jsx:168-169` renders the hedge under the MyFitnessPal steps and the fallback under every source. Tests: "hedges MyFitnessPal and carries the start-fresh fallback", "MyFitnessPal is selected first, hedged, and the start-fresh fallback shows". |
| 18 | PASS | Dated 2026-12-04 comments at `setupGuideCopy.js:66-72` (iOS, Android), `:112-114` (MyFitnessPal), `:125-127` (Cronometer). Table in build-notes.md:37-46 gives the URL and method. MyFitnessPal and Cronometer say "not verified in app" with hedged wording. Android matches the official Chrome page. No path was found wrong. |
| 19 | **PENDING [S]** | No screenshots this cycle (build-notes.md "Screenshot matrix"). |

## Coach History line

| # | Result | Evidence |
|---|---|---|
| 20 | PASS | `historySummary.js:7-33`, `ClientView.jsx:2973-2974` (both header layouts, `:3178`, `:3200`). Tests: `historyLine` › none / food only / weigh-ins only / both / singulars; `sumImports`. |
| 21 | PASS | `targetHistory.js:1399-1404` returns `imports: null` on a failed read; `historyLine(null)` → null. ClientView resets to null at load start and on error (`:1603`, `:1636-1638`). Roster `clientStats.js:166` keeps null. Tests: "a failed or pending read shows nothing, never 'none'", "a failed imports read gives null figures and still builds lookups". |
| 22 | PASS | `CoachDashboard.jsx:807` gates on `inFirstDays(c.created_at, 14)` (`coach_clients.created_at`, selected at `:322`). Figures come from the existing `history_imports` read, now widened (`targetHistory.js:1387`), via `computeClientStats`. Tests: "makes exactly one history_imports read, with the counts selected", `inFirstDays` (day 0 / 13.9 in, day 14 out). |
| 23 | PASS | `.rost-history` and `.cv-head-facts` are `--color-muted`, regular weight (`index.css` diff). No Pill, no dot, no status class. The text is figures only (`setupGuideCopy.js:153-161`). |
| 24 | PASS | `git diff main...HEAD --name-only` has no `supabase/migrations/` entries. No SQL, grant or policy text in the diff. |

## Copy and rules

| # | Result | Evidence |
|---|---|---|
| 25 | PASS | Test "no string matches …" covers offline, push, notification, app store and competitor names, run over every shipped string and the email HTML. A diff grep found these words only in docs. |
| 26 | PASS | The same test covers `$n`, price, trial and card. No billing code was touched. |
| 27 | PASS | Diff grep: no `@keyframes`, `animation:` or `transition` added. The chip swap and the jump are instant (`behavior: 'auto'`). |
| 28 | PASS | `npx vitest run` (rerun by PM): 61 files, 825 tests passed. AC 9 and AC 20 tests exist and pass (above). Build and lint as in build-notes.md (0 errors, 9 warnings on existing effects). |

## Not blocking, for the owners

- **E1 (marketing):** the "iPhone:" / "Android:" labels (`GUIDE.label`) were added by the engineer, where copy.md asked for them in its notes but gave no key. I accept them. Marketing should confirm them in copy.md on its next pass.
- **E2 (marketing, founder):** MyFitnessPal's own help page makes the export Premium-only. My recommendation is to keep "may require Premium" until someone checks the app with a Premium login: the soft wording still guides correctly and is backed up by the start-fresh fallback. If the founder's real-phone pass shows Share behind ••• on iOS 26, marketing adds "(under ••• if you don't see it)" to `step2.ios` in both copies. The parity test will catch any drift.
- **Screenshot matrix (designer):** ux §9 cells 9a-9f still need shooting before design-review.md. AC 13 and 19 close then.
- **Go-live (founder only):** merge; then `supabase functions deploy notify-invite --project-ref mlqaurxefttbqsrllbyj`; smoke as in build-notes.md:64-69. There is no migration to apply.
