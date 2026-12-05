# Client setup guide: build notes

Owner: engineer · 2026-12-04 · branch `feat/client-setup-guide` (base f2951ea) · backlog #7
Built from spec.md rev 2, ux.md rev 1, design.md rev 1, copy.md rev 1 and the PM's rulings in team-log.md. Copy is verbatim from copy.md. Skills: `gardnr-design` (read `docs/design-system.md`). No ICs staffed (small). Nothing was run against a live app, Supabase, a sandbox or seeds; nothing was pushed, merged or deployed.

## What was built

- **Invite email** (`notify-invite`): a static "Getting set up" block after the paste-link line: one `<h3>`, one `<ol>` of 4 steps, iOS and Android Home Screen lines, the sign-in line naming "Email me a sign-in code instead", step 4 marked optional. No variables, no links, no background. The two existing `#888` lines are now `#6b7280` (D3 ruling). Subject, button, `joinUrl` and `escapeHtml` are unchanged. **Not deployed.**
- **Join page**: the Safari line (step 1) after "Your email" in accept, code and connect modes; a "What happens next" list (steps 2-4) after the controls; native app shows only step 4 as a paragraph. Used, invalid or missing link: logo, the existing red line, a helper line and a muted full-width button to `/login` reading **Sign in** (no session) or **Open Gardnr** (session). Errors raised after load are untouched.
- **Today row** (`Log.jsx`): "Add Gardnr to your Home Screen ›" plus a ✕, after the check-in row. It shows only for a client, in an iOS browser tab, not standalone, not native, not dismissed, today, page loaded (`showSetupRow`). Dismiss writes `gardnr-setup-row-dismissed` to localStorage (try/catch), hides the row in the same render, moves focus to the day `<h1>` and announces the hidden line in a polite live region.
- **Profile › Data guide** (`SetupGuideProfile`), clients only, directly above HistoryImport. Browser tab: 4 numbered steps, step 2 "Done". Home-screen app: steps 1-3 fold into "Home Screen app on this device · Done", step 4 keeps "4". Native: only "Get the file from your old app". Step 4 has three chips (MyFitnessPal default, not remembered), the source's steps, the MyFitnessPal hedge and the start-fresh fallback. `#setup-guide` jumps there instantly and focuses the heading.
- **Coach History line**: ClientView header (both layouts, never in the side panel): `History: {N} days · {M} weigh-ins imported` / one part / `History: none`. Roster (desktop under the name, compact as the last line of the row body): short form, only in the client's first 14 days. Grey `--text-xs`/`--text-sm` text, `.tnum`; no pill, no dot, no colour, no sentence. No line while loading or when the read fails.
- **Plumbing**: `fetchTargetHistory` widens the existing `history_imports` select to `food_days, weigh_ins` and returns `{ lookups, imports }` (`imports` null on a failed read). `fetchTargetLookups` wraps it, so its callers are unchanged. `isIOSUserAgent`/`isIOSWeb` in `platform.js`, now also used by `iosInputZoom.js`. `CODE_SIGNIN_LABEL` is rendered by Login and named by the guide.

## Files touched

New: `src/utils/setupGuideCopy.js` (+ test), `src/utils/historySummary.js` (+ test), `src/hooks/useSetupPlatform.js`, `src/components/SetupGuide.jsx` (+ `SetupGuide.test.jsx`), `supabase/functions/_shared/setupGuideEmail.ts`.
Edited: `src/utils/platform.js` (+ test), `src/utils/iosInputZoom.js`, `src/utils/targetHistory.js` (+ test), `src/utils/clientStats.js`, `src/utils/firstWeek.js` (+ test, `inFirstDays`), `src/components/ui/Icon.jsx` (`share`), `src/index.css`, `src/pages/Join.jsx`, `src/pages/Log.jsx`, `src/pages/Profile.jsx`, `src/pages/Login.jsx`, `src/pages/ClientView.jsx`, `src/pages/CoachDashboard.jsx`, `supabase/functions/notify-invite/index.ts`.
Not touched: `Landing.jsx`, `landingContent.js`, `landing.css`, `App.jsx`, `HistoryImport.jsx`, any migration, grant or RLS.

## Tests and build

```
npx vitest run
 Test Files  61 passed (61)
      Tests  825 passed (825)
npm run build
✓ 854 modules transformed.   (PWA: 76 precache entries, dist/sw.js)
npm run lint
✖ 9 problems (0 errors, 9 warnings)   (all react-hooks/exhaustive-deps warnings on existing effects)
```

New tests, one per rule: `setupPlatform` order; `showSetupRow` with each condition failing alone (AC 9); dismiss flag read/write and throwing storage (AC 10); email/app copy parity including `CODE_SIGNIN_LABEL` and Login's use of it (AC 2); email structure: 4 `<li>` in one `<ol>` in order, both platforms, optional, no placeholders, links or images, ≤ 120 words (AC 1, 3); no offline/push/app-store/price/trial/card/em dash/competitor wording in any shipped string (AC 25-26); MyFitnessPal hedge and fallback (AC 17); source steps ≤ 4 × 70; `historyLine` none/food/weigh-ins/both/singular/short/null (AC 20-21); `sumImports`; `fetchTargetHistory` sums, null on error, one request, `fetchTargetLookups` contract (AC 22); `isIOSUserAgent`/`isIOSWeb`; `inFirstDays`; rendered guide per platform (AC 6, 14, 15). `iosInputZoom.test.js` passes unedited.

Diff checks: no file under `supabase/migrations/` (AC 24); no `.insert(`/`.update(`/`.upsert(` added (AC 12); no `@keyframes`/`animation:` added (AC 27); no landing files.

## AC 18: dated source checks (2026-12-04, engineer)

| Source | Path in the guide | Checked how | Result |
|---|---|---|---|
| MyFitnessPal | Settings › "Export Data or Download Your Data", emailed zip, "may require Premium" | Official help article `support.myfitnesspal.com/hc/en-us/articles/360032623371` (403 to a direct fetch; its search summary says Data Export is for Premium or Premium+), plus `community.myfitnesspal.com` staff replies | **Not verified in app** (needs a Premium login). The official page makes the export Premium-only, so "may require Premium" is if anything soft; the hedge and the start-fresh fallback stay. Founder may want marketing to firm it to "needs Premium". |
| Cronometer | Account › "Export Data"; Daily Nutrition plus Biometrics as CSV | `forums.cronometer.com/discussion/460/exporting-data` (staff: account settings › Export Data; Daily Nutrition = per-day totals); third-party guides agree on web-only CSV | **Not verified in app** (needs a login). The forum post is from 2017; "look for" covers a moved menu. The import parser already reads `dailysummary` and `biometrics` files. |
| Android Chrome | Chrome menu › Add to Home screen (or Install app) | `developer.chrome.com/blog/how_chrome_helps_users_install_the_apps_they_value` (official): More menu › "Add to Home screen" / "Install app" | Matches. Not checked on a device. |
| iPhone Safari | Share › Add to Home Screen › Add | Search (`macrumors.com/how-to/add-a-web-link-to-home-screen-iphone-ipad`) | Labels match. **Risk:** on iOS 26 Safari's compact layout, Share can sit behind the ••• button. Added to the founder's real-phone pass below; if confirmed, marketing adds "(under ••• if you don't see it)". |

Each check is also dated in a comment beside its strings in `src/utils/setupGuideCopy.js`. No path was found wrong, so no copy changed.

## Deviations (minimal, noted for the owners)

1. **"iPhone:" / "Android:" before the two Home Screen lines** where both show (the email, and Join/Profile on any non-iOS browser). copy.md's notes ask for these labels but give no key; without them "Share › Add…" and "Chrome menu ›…" sit side by side with no platform. Added as `GUIDE.label` (and the email twin, held by the parity test). Logged for marketing in team-log.md.
2. **Join, native app:** the "What happens next" eyebrow stays above the single step-4 paragraph, so the paragraph isn't orphaned.
3. **Spacing inside existing flex columns:** Join's steps block takes `--space-8` on top of the column's 16px gap (24px total, as ux §3a asks); in Profile the guide and HistoryImport share a `--space-12` column (ux §5a), inside the panel's existing gap.
4. **Profile, client HistoryImport:** it now renders in the client branch, so for a client it appears once the profile has loaded (it moves trees once at load). Solo users and the not-yet-loaded case render as before.
5. **Share glyph:** sits on the iPhone line wherever that line shows (U11 ties it to the iOS line), so non-iOS browsers see it on the "iPhone:" line too.
6. **`inFirstDays`:** a `created_at` slightly in the future (clock skew) counts as inside the 14 days rather than hiding the line.
7. **ClientView** clears the figure at the start of each targets load so a previous client's figure can't show while the next one loads.

## Design review fix R1 (2026-12-04): light "Done" contrast

- Light `--color-success` changed `#16a34a` → `#15803d` (green-700) in `src/index.css` (light override block), per design-review R1 and team-log D4. Measured: 4.88:1 on the `#fbfcfb` panel, 4.59:1 on the `#f4f5f4` page, 5.02:1 on white (was 3.20 / 3.30). Dark `#34d399` unchanged.
- One token, so it also fixes SetupCard's "Done" and `.cv-rail-meta[data-tone="success"]`. Every other light `--color-success` use gets slightly darker; `--compliance-good` is a separate token and is untouched.
- `docs/design-system.md`: added the rule under Color tokens and updated the light value in the Enforcement note.
- Tests: `Test Files 61 passed (61) · Tests 825 passed (825)`. Build: passes (PWA `dist/sw.js` generated). Lint: 0 errors, 9 warnings (pre-existing).
- Light-mode screenshot of the guide, SetupCard and ClientView rail: PENDING (no running app).

## Screenshot matrix

No running app this cycle (no vite, Supabase, sandbox or seeds). Every [S] cell in ux.md §9 (email 9a, Join 9b, Today 9c, Profile 9d, ClientView 9e, roster 9f, at 375/768/1280/1512, light and dark) is **PENDING**.

## Go-live checklist (from design.md §9; founder only, nothing here was run)

1. Merge `feat/client-setup-guide` to `main` (Vercel deploys on push; don't run `vercel deploy`). Join, the Today row, the Profile guide and the coach History line go live. **No migration to apply.**
2. Deploy the one changed function: `supabase functions deploy notify-invite --project-ref mlqaurxefttbqsrllbyj`. From then on, new invite emails carry the steps. (`_shared/setupGuideEmail.ts` is bundled by the import.)
3. Optional: the read-only prod probe from design.md §2 (`history_imports` grants: authenticated SELECT, DELETE; policies `history_imports_owner_read`, `_owner_delete`, `_coach_read`). If missing, the coach line silently doesn't render.
4. Smoke on gardnr.fit: send one invite to your own test address. The email shows 4 numbered steps. Open the link on an iPhone: the Safari line is above Accept. Accept, and the Today row shows in Safari; tap it and you land on the guide in Profile › Data. Open the same link again: the used-link state offers Sign in or Open Gardnr. As the coach, the roster row and ClientView read `History: none`.

Order: 1 and 2 are independent; 2 after 1 means an email never points at steps the join page doesn't show yet.

**Add to the founder's end-of-project real-iPhone pass:** the Today row in Safari, gone in the home-screen app and the native app; the home-screen app opening on sign-in with the code link working; where Share sits in iOS 26 Safari; the invite email in Gmail iOS (light and dark) and Apple Mail; Android Chrome's "Add to Home screen / Install app" wording.

**Rollback:** `git revert` the merge commit (Vercel redeploys). Redeploy `notify-invite` from `main` after the revert. No data to clean up; stale localStorage keys are harmless.
