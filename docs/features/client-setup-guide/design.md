# Client setup guide: architecture

Owner: architect · 2026-12-04 · rev 1 · branch `feat/client-setup-guide` · backlog #7
Reads: `spec.md` rev 1 (PM), `ux.md` rev 1 (designer), `team-log.md`, `docs/strategy/kahunas-review.md` (Final list 1, Rulings, Founder answers), `docs/client-migration-design.md`, `docs/strategy/help-pages.md`. `copy.md` is not written yet: every string below is a key from ux.md §8, filled by marketing.
Skills: `grilling` (run on this doc; code-answerable branches settled here, the rest in `team-log.md`). No ICs staffed (small).

Code references are on this branch (base f2951ea).

**Summary:** no migration, no grant or RLS change, no new table, no new edge function. One edited edge function (`notify-invite`), one deploy, the founder's call. Everything else is client code that goes live on merge.

## 0. Decisions this doc makes

| # | Decision | Why |
|---|---|---|
| A1 | **Two copy files, one test that keeps them in step.** `src/utils/setupGuideCopy.js` holds every app string (ux §8 keys). `supabase/functions/_shared/setupGuideEmail.ts` holds the email subset and renders the email block. `src/utils/setupGuideCopy.test.js` imports both and asserts the shared strings are equal. | An edge function can't import from `src/` (it bundles only `supabase/functions/**`), and the app shouldn't import from the functions tree. Precedent for a cross-tree test: `inviteErrors.test.js` (`?raw`), `coachPlans.test.js` (`readFileSync`). Here the `.ts` file is pure (no `Deno.*`), so Vitest imports it directly; if that ever fails, fall back to `?raw` plus a regex like `inviteErrors.test.js`. |
| A2 | **The Login link label becomes a constant.** `CODE_SIGNIN_LABEL = 'Email me a sign-in code instead'` is exported from `setupGuideCopy.js`. `Login.jsx:432` renders it, and the guide interpolates it as `{codeLink}`. | Designer's finding: the guide has to name the exact link, and the two can't be allowed to drift. The rendered text stays the same, so login has no visible change. |
| A3 | **iOS detection moves into `platform.js` as a pure function.** `isIOSUserAgent(ua, maxTouchPoints)` is the logic already in `iosInputZoom.js:27-35` (iPhone/iPad/iPod, or `Macintosh` with more than 1 touch point for iPadOS). `isIOSWeb()` = `!isNativeApp() && isIOSUserAgent(navigator.userAgent, navigator.maxTouchPoints)`, wrapped in try/catch. `iosInputZoom.js` calls the pure function, so the codebase has one iOS rule. | The spec asks for `isIOSWeb()` beside `isNativeApp`. A second copy of the iPadOS check would drift. This is device detection, not in-app-browser sniffing, which stays out (Q3). |
| A4 | **One platform value per screen: `'native' \| 'standalone' \| 'ios' \| 'other'`.** It comes from the pure `setupPlatform({ native, ios, standalone })` in `setupGuideCopy.js`, and the hook `useSetupPlatform()` feeds it live inputs (`isNativeApp()`, `isIOSWeb()`, `useMediaQuery('(display-mode: standalone)')`, `navigator.standalone === true`). The order is fixed: native, then standalone, then ios, then other. | ux U2/U5 branch on these four cases, and one enum keeps Join, Today and Profile in agreement. Standalone is checked live and re-renders when the media query flips. It is never stored. `App.jsx:215-217` is left as it is: its `isStandalone` includes native for a different purpose (login-as-home), and changing it would put the boot path at risk for nothing. |
| A5 | **Dismissing the Today row writes one localStorage key per device: `gardnr-setup-row-dismissed`=`'1'`.** It is read and written through `readSetupRowDismissed()` / `writeSetupRowDismissed()`, both try/catch, the same shape as `firstRun.js:105-115`. Log keeps an in-memory `useState` that starts from the read. If storage throws, the row hides for the rest of the session (AC 10). | The ux says per device. The key holds no user id and no health fact, so it doesn't need to be cleared on sign-out or erasure. Nothing reaches Supabase (AC 12). |
| A6 | **The coach figure comes from the existing `history_imports` read, with a wider select.** `targetHistory.js` gets `fetchTargetHistory(supabase, ids)` → `{ lookups, imports }`. The select grows to `user_id, date_to, food_days, weigh_ins`. `imports` is `null` when that read errored, otherwise `{ [id]: { foodDays, weighIns } }`. `fetchTargetLookups` becomes a one-line wrapper that returns `.lookups`, so its contract and its four callers don't change, and neither does `latestImportedDates`. | Spec AC 22: no extra request. The roster already pays for this query through `computeClientStats → fetchTargetLookups` (`clientStats.js:51`). `null` vs a zero sum is what keeps AC 21 true: a failed read shows nothing, never "none". |
| A7 | **ClientView reads the figure in the call it already makes.** `fetchClientTargets` (`ClientView.jsx:1624`) switches from `fetchTargetLookup` to `fetchTargetHistory(supabase, [clientId])` and sets both `targetOn` and a new `importSum` state. On a throw, the fallback is the same as today (`constantLookup(data)`) and `importSum` is `null`. The refresh after a save (`:1679`) stays as it is. | Zero new requests on either surface (ux §6c). |
| A8 | **The 14-day roster window is a pure helper**, `inFirstDays(joinedAt, days, now)`, in `firstWeek.js`. It reads `coach_clients.created_at` (already selected, `CoachDashboard.jsx:320`). | It sits with the other join-relative rules. Testable. |
| A9 | **One new component file**, `src/components/SetupGuide.jsx`, exports `SetupGuideProfile` (Profile › Data, ux §5) and `SetupStepsJoin` (Join steps block, ux §3a), built on a shared internal `StepList`. The Today row stays inline in `Log.jsx` (≈15 lines, the same as the check-in row next to it). | It keeps Profile.jsx and Join.jsx from growing a second copy of the list grammar. The Join Safari line is a single `<p>` inline in Join. |
| A10 | **The jump from Today to the guide is instant**: `scrollIntoView({ block: 'start', behavior: 'auto' })`, then `focus({ preventScroll: true })` on the heading, run in a `useEffect` and one `requestAnimationFrame`. | Rulings: no animation in the app. `useEffect` runs after App's scroll-restore `useLayoutEffect` (`App.jsx:203-209`), which would otherwise reset scroll to 0 after us. |
| A11 | **Email: an added block only.** A static HTML string, no interpolation (so it can't be an injection surface), placed after the "Or paste this link" paragraph. Auth, MFA gate, rate limit (100/day), recipient derivation and `escapeHtml` are all untouched. The ux D3 contrast fix (`#888` → `#6b7280` on the two existing lines) is recommended and is the engineer's call. | AC 4. It is the smallest diff in the only server file this feature touches. |

## 1. What changes, file by file

| File | New / edited | Change |
|---|---|---|
| `src/utils/setupGuideCopy.js` | **new** | Every ux §8 key (filled from copy.md); `CODE_SIGNIN_LABEL`; source steps for MyFitnessPal, Cronometer and Spreadsheet, each with a `// checked YYYY-MM-DD: <app path or URL>` comment (AC 18); `setupPlatform()`; `showSetupRow()`; `readSetupRowDismissed()` / `writeSetupRowDismissed()`; `SETUP_ROW_KEY`. Budget ≤ 160 lines. |
| `src/utils/setupGuideCopy.test.js` | **new** | §8 tests 1-4. |
| `src/utils/historySummary.js` | **new** | `sumImports(rows)` → `{ [userId]: { foodDays, weighIns } }`; `historyLine(sum, { short })` → string or `null` (`null` for a `null` sum). Plurals and wording come from `setupGuideCopy.js` coach keys. Budget ≤ 50 lines. |
| `src/utils/historySummary.test.js` | **new** | §8 test 5. |
| `src/utils/platform.js` | edited | `+ isIOSUserAgent(ua, maxTouchPoints)`, `+ isIOSWeb()`. |
| `src/utils/platform.test.js` | edited | §8 test 6. |
| `src/utils/iosInputZoom.js` | edited | The private `isIOS()` calls `isIOSUserAgent(...)`. Behaviour is unchanged, and `iosInputZoom.test.js` must still pass without edits. |
| `src/hooks/useSetupPlatform.js` | **new** | ≤ 20 lines: live inputs → `setupPlatform(...)`. |
| `src/utils/targetHistory.js` | edited | `+ fetchTargetHistory`; the select is widened; `fetchTargetLookups` wraps it. |
| `src/utils/targetHistory.test.js` | edited | §8 test 7 (stubbed supabase). |
| `src/utils/clientStats.js` | edited | Calls `fetchTargetHistory`. Sets `stats[id].history = imports ? (imports[id] ?? { foodDays: 0, weighIns: 0 }) : null`. |
| `src/utils/firstWeek.js` (+ test) | edited | `+ inFirstDays(joinedAt, days, now = new Date())`. |
| `src/components/SetupGuide.jsx` | **new** | `SetupGuideProfile({ platform })`, `SetupStepsJoin({ platform })`. Reuses `Pill`, the `ds-chipstrip` class and `Icon`. Chip state is local (default MyFitnessPal, not remembered). No `Reveal`, no transition. Budget ≤ 220 lines. |
| `src/components/ui/Icon.jsx` | edited | `+ share` glyph (feather `share`: box with up arrow), per ux U11. |
| `src/pages/Join.jsx` | edited | The Safari line in all three modes (not native). `<SetupStepsJoin>` after the terms line / last button. The dead-link state gets the logo, a helper line and a muted full-width button to `/login`, labelled by `existingSession` (ux §3c, D1). Errors raised after load are untouched (AC 8). ≈ +35 lines. |
| `src/pages/Log.jsx` | edited | The Today row after the check-in row (ux §4): `showSetupRow(...)` gate, `Link` + `IconButton`, an `sr-only` live region, `tabIndex={-1}` on the day `<h1>` for the focus move. ≈ +25 lines. |
| `src/pages/Profile.jsx` | edited | `<SetupGuideProfile>` above `HistoryImport`, client only, and only once `profile` has loaded (no flash for a coach, AC 16). The hash effect (A10). ≈ +15 lines. |
| `src/pages/Login.jsx` | edited | `:432` renders `CODE_SIGNIN_LABEL`. No other change. |
| `src/pages/ClientView.jsx` | edited | `importSum` state; `fetchClientTargets` per A7; the History span in `cv-head-m-name` after `factsText` (`:3160`) and a `<p>` after the facts `<p>` (`:3181`). Never in the side panel (ux U8). ≈ +15 lines. |
| `src/pages/CoachDashboard.jsx` | edited | The History line under the name in the desktop "who" cell (`:905-913`) and as the last child of `rost-m-body` (`:818`), only when `stats.history != null && inFirstDays(c.created_at, 14)`. ≈ +12 lines. |
| `src/index.css` | edited | `.today-setup` wrapper, the ≤600 chevron override and the ✕ 44px rule (ux §4); `.rost-m-history` / roster history ellipsis. No colour, no `@keyframes`, no new transition (AC 27). |
| `supabase/functions/_shared/setupGuideEmail.ts` | **new** | Email strings and `setupGuideEmailHtml(): string` (ux §2 markup, inline styles, `<h3>` + `<ol>`). No imports, no `Deno.*`. Budget ≤ 70 lines. |
| `supabase/functions/notify-invite/index.ts` | edited | `import { setupGuideEmailHtml } from '../_shared/setupGuideEmail.ts'` and one `${setupGuideEmailHtml()}` after the paste-link `<p>`. Optional `#888` → `#6b7280` (D3). |

**Not touched:** `Landing.jsx`, `landingContent.js`, `landing.css` (#8's branch), `App.jsx`, `HistoryImport.jsx`, any migration, `delete-account`, `weekly-digest`, `_shared/targetHistory.ts`, `docs/features/BACKLOG.md` (PM).

## 2. Data

**No migration. No grant change. No RLS change (AC 24).**

| Read | Who | Policy that already allows it | Change |
|---|---|---|---|
| `history_imports (user_id, date_to, food_days, weigh_ins)` for roster ids | coach | `history_imports_coach_read` (active `coach_clients` only), `20261107000000_client_migration.sql:302-306`; `grant select ... to authenticated` (`:308`) | adds two columns to an existing select |
| same, one client id, from ClientView | coach | same | replaces the `fetchTargetLookup` call (same query, wider select) |
| `history_imports` from the client's own Profile | client | `history_imports_owner_read` | none (HistoryImport is untouched) |

**Writes:** none to Supabase. One per-device localStorage key (A5).

**Edge cases settled from code:**
- RLS hides a non-active relation's rows, which would read as "none". That can't happen: ClientView only loads for an active relation (`ClientView.jsx:1490`), and the roster only lists `status = 'active'` (`CoachDashboard.jsx:323`).
- PostgREST returns `[]` for "no rows" and `error` for a failed read. A6 maps the first to zeros ("History: none") and the second to `null` (no line).
- `food_days` and `weigh_ins` are `integer not null default 0`, so the sums never see `null`. `Number(x) || 0` is still applied as a guard.
- A client who removes an import: the row is deleted (`history_imports_owner_delete`), and the sum recomputes on the coach's next load (ux §6d).

**Prod probe after merge (read-only, founder, optional).** Nothing migrates, but prod grants have drifted before (memory, 2026-12-01). In the prod SQL editor:
```sql
select grantee, privilege_type from information_schema.role_table_grants
 where table_name = 'history_imports' and grantee in ('authenticated','service_role');
-- expect: authenticated SELECT, DELETE; service_role SELECT, DELETE
select polname from pg_policy where polrelid = 'public.history_imports'::regclass;
-- expect: history_imports_owner_read, history_imports_owner_delete, history_imports_coach_read
```
If either is missing, the coach line silently doesn't render (A6 `null`). Fail-safe, but tell the architect.

## 3. Edge function: `notify-invite`

- **What changes:** HTML body only. Subject, `from`, recipient, `joinUrl`, button, both `existing` variants: unchanged (AC 4).
- **Auth model:** unchanged. Caller JWT, then `mfaBlocked`, then the invitation read as the caller, then the ownership check, then the coach-role check.
- **Rate limit:** unchanged. `invite-email` bucket, 100 per coach per day, fails open.
- **Injection:** the new block has no variables. `coachName` and `firstName` still go through `escapeHtml` (AC 4).
- **Size:** about 1.5 KB of added HTML per email. No new links (ux §2: no deep link to `/profile/data`, since the client has no session yet).
- **Deploy:** `supabase functions deploy notify-invite --project-ref mlqaurxefttbqsrllbyj` (founder only, Q6). `_shared/setupGuideEmail.ts` is bundled by the import. No other function imports it.
- **Until it's deployed:** clients get the old email. Join, Today and Profile don't depend on it.

## 4. Platform and detection (pure, tested)

```js
// platform.js
export function isIOSUserAgent(ua = '', maxTouchPoints = 0) {
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1)
}
export function isIOSWeb() {
  try { return !isNativeApp() && isIOSUserAgent(navigator.userAgent || '', navigator.maxTouchPoints || 0) }
  catch { return false }
}

// setupGuideCopy.js
export function setupPlatform({ native, ios, standalone }) {
  if (native) return 'native'
  if (standalone) return 'standalone'
  return ios ? 'ios' : 'other'
}
export function showSetupRow({ role, platform, dismissed, isToday, loading }) {
  return role === 'client' && platform === 'ios' && !dismissed && isToday && !loading
}
```
- An in-app browser on iPhone (Gmail, Instagram) counts as `ios`, so the Today row shows there too. That's right: the guide it opens starts with "Open in Safari". We don't sniff for in-app browsers (Q3).
- A home-screen app on Android is `standalone`: Profile folds steps 1-3 into the "Done" row. Correct: it's on their home screen.
- Desktop and Android browsers are `other`: both platform wordings show, and there is no Today row.

## 5. UI reuse and budgets

All of it is reused from ux.md, with no new surfaces: `.today-due` (`index.css:3823`), `IconButton` + `Icon x`, `Pill` + `ds-chipstrip`, `Button variant="muted"`, `Logo`, `.cv-head-facts`, `.rost-m-body`, `.tnum`, `.sr-only`. "Done" uses `--color-success` as plain text, following the `SetupCard.jsx:62` precedent (no pill, no dot). The only new glyph is `share`. Pixel budgets are ux §3b, §4, §5d and §6c, unchanged. File budgets are in §1.

## 6. Privacy and compliance

- **Health data touched:** reads only. `history_imports.food_days` and `weigh_ins` are counts of consumer health data (FTC HBNR, WA MHMDA). The coach could already read the same rows under the active-relation policy, and the coach already sees the imported days themselves in charts. This adds no new recipient, purpose or collection. Coach-visible figures only, no sentence (founder rule).
- **New data stored:** none server-side. The localStorage key is a UI preference, not health data and not install state (spec Out of scope). Install state is never stored or shown to the coach.
- **Erasure:** `delete-account` already deletes `history_imports` by `user_id` (`delete-account/index.ts:414`), and the export already includes it (`Profile.jsx:400`). Both are unchanged, and both still cover everything this feature reads. Nothing new needs erasing.
- **Email:** the same recipient, sender and lawful basis as today. The added text contains no personal data.
- **Claims:** no offline, push, "no app store", price, trial or card wording (AC 25-26). The parity test also greps the email strings for those words.

## 7. Risks and rollback

| Risk | Mitigation |
|---|---|
| The widened select breaks grading on the roster or ClientView | `fetchTargetLookups` keeps its contract. The `latestImportedDates` input is a superset. Test 7 pins it. |
| UA change misses a new iPad | The fallback is "no Today row" (the guide is still in Profile). Same rule as the input-zoom guard, so both fail together and visibly. |
| The Login label constant changes the sign-in screen | Same string. Test 2 pins it. |
| The roster gets taller | First 14 days only, ≤ 18px per row (ux §6c). |
| The email renders badly in a client | Plain `<ol>`, no background. [S] checks in ux §9a. If it's bad, just don't deploy: the app ships without it. |
| The hash scroll fights App's scroll restore | A10: runs in `useEffect` + rAF after the layout effect. [S] check "arrived via #setup-guide". |

**Rollback:** the app is `git revert` of the merge commit (Vercel redeploys on push). There's no data to clean up, and stale localStorage keys are harmless. The email is redeployed from `main` after the revert: `supabase functions deploy notify-invite --project-ref mlqaurxefttbqsrllbyj`. Either can roll back without the other.

## 8. Test plan

**Unit (Vitest, `npx vitest run`):**
1. `setupPlatform`: native wins over standalone and ios; standalone wins over ios; ios; other.
2. Copy parity: every shared key in `_shared/setupGuideEmail.ts` equals its `setupGuideCopy.js` twin. `setupGuideEmailHtml()` contains steps in order as 4 `<li>` inside one `<ol>`, has both the iOS and the Android wording, has "optional", has no `${`, and has none of: offline, notification, push, "app store", price, trial, card. `Login.jsx` source contains `CODE_SIGNIN_LABEL` (via `?raw`), not a literal.
3. `showSetupRow`: all true gives true. Each of role≠client, platform∈{native, standalone, other}, dismissed, !isToday and loading gives false, one at a time (AC 9).
4. Dismiss storage: a write then a read returns true. With `localStorage.getItem` / `setItem` stubbed to throw, the read returns false and the write doesn't throw (AC 10).
5. `historyLine`: none (zero sum gives "History: none"), food only, weigh-ins only, both, singulars (1 day, 1 weigh-in), the `short` variants, a `null` sum giving `null`. `sumImports` sums several rows per user (AC 20-21).
6. `isIOSUserAgent`: an iPhone UA, an iPad UA, an iPadOS-as-Mac UA with 5 touch points (true), a Mac with 0 (false), Android (false). `isIOSWeb` is false when native.
7. `fetchTargetHistory` with a stub client: the imports error gives `imports === null` and the lookups still build; an empty list gives `{}`; rows sum per user; `fetchTargetLookups` returns the same lookups as before.
8. `inFirstDays`: day 0, day 13.9 (true), day 14 (false), `null` joinedAt (false).

**Gates:** `npm run build`, `npm run lint`, `npx vitest run` (AC 28). `iosInputZoom.test.js` passes with no edits.

**Diff checks (grep):** no file under `supabase/migrations/` (AC 24). No `.insert(`, `.update(` or `.upsert(` added (AC 12). No `@keyframes` or `animation:` added (AC 27). No `Landing.jsx`, `landingContent.js` or `landing.css` in the diff. No competitor coaching-app name.

**Screenshots:** the ux §9 matrix as written: email (9a), Join (9b), Today (9c), Profile (9d), ClientView (9e), roster (9f), at 375 / 768 / 1280 / 1512 × light / dark × none / one / many. No running app this cycle, so every [S] cell is **PENDING, not FAIL**, and the code-checkable part (guards, tokens, aria, budgets) is reviewed from source. Add to the founder's end-of-project real-iPhone pass: the Today row in Safari, gone in the home-screen app; the home-screen app opening on sign-in with the code link working; the invite email in Gmail iOS (light and dark) and Apple Mail; Android Chrome's install wording.

## 9. Go-live steps (founder only; nothing here is run by the team)

1. Merge `feat/client-setup-guide` to `main` (Vercel deploys on push; don't run `vercel deploy`). This puts Join, the Today row, the Profile guide and the coach History line live. **No migration to apply.**
2. Deploy the one changed function: `supabase functions deploy notify-invite --project-ref mlqaurxefttbqsrllbyj`. From then on, new invite emails carry the steps.
3. Optional: run the §2 read-only prod probe.
4. Smoke on gardnr.fit: send one invite to your own test address. The email shows 4 numbered steps. Open the link on an iPhone: the Safari line is above Accept. Accept, and the Today row shows in Safari; tap it, and you land on the guide in Profile › Data. Open the same link again: you get the used-link state with Sign in or Open Gardnr. As the coach, the roster row reads `History: none`, and ClientView reads `History: none`.

Order: 1 and 2 are independent. Doing 2 after 1 means an email never points at steps the join page doesn't show yet.

## 10. Answers to team-log questions addressed to the architect

- **PM handoff, one source for the steps:** A1. Two files plus a parity test, since the edge function can't import `src/`.
- **`isIOSWeb()` covering iPadOS-as-Mac:** A3, and the iOS rule is shared with `iosInputZoom.js`.
- **Wider `fetchTargetLookups` select without changing `latestImportedDates`:** A6.
- **Confirm no migration, no grant change, one `notify-invite` deploy:** confirmed (§2, §3).
- **Q3 (no in-app-browser detection):** yes. Q3 is settled for the architect: device detection only (§4).
- **Designer: put the Login label constant where both can import it:** A2, `CODE_SIGNIN_LABEL` in `setupGuideCopy.js`.
- **Designer D1 (Sign in or Open Gardnr):** feasible at no cost. `existingSession` is set before the invite lookup (`Join.jsx:69-71`), and `/login` already redirects a session to `/` (`App.jsx:278`). The ruling is the PM's.
- **Designer D3 (`#888` in the email):** supported. It's the same template and this branch is already deploying it. The engineer decides.
