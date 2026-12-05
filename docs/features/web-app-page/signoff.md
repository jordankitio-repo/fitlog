# Web app page: sign-off

## Round 1 · 2026-12-05 · PM

Branch `feat/web-app-page` at 8e13619 (worktree `/Users/jordankitio/fitlog-web-app-page`), judged against spec.md **rev 2** (rulings made this round are in team-log, "PM rulings at sign-off round 1"). Inputs: `git diff main...HEAD`, the built `dist/features/web-app.html`, the test run, the 23 screenshots in `screenshots/`, the 9 references in `reference/`, design-review.md round 1, and a claims audit against the code.

**My own runs** (preview on 5314, stopped after each; no Supabase, sandbox or seed):
- `npm run build`: passes. FeaturePage CSS 7.74 KB gz, JS 15.82 KB gz, entry 122.30 KB gz (same as build-notes).
- `npm test -- --run`: 72 files, 1053 passed, 2 skipped. `InstallFlow.test.jsx` verbose: 8 shared motion guards + 5 sequencing tests pass.
- **AC 4 DOM diff:** built `main` 79eaef7 (`git archive` into the scratchpad) and the branch; Playwright dumped `<body>` minus `<nav>` for all four approved pages at 1512 and 390. **All 8 identical.** `scrollWidth == clientWidth` on every page at both widths. `installFlow.css` selectors are all scoped `.lp-w*` / `.lp-fp-webapp` (grep), so no style leaks into the four pages.
- **Merge check:** `git merge-tree --write-tree feat/data-flow HEAD` exits 0 (the `flowEngine.js` and `landingContent.js` hunks don't collide).
- **Smallest rendered mock text** (font-size x scale, every visible text node in the stage): web-app at 390, 375 and 1512: **5.96px, 70 nodes under 10px**, phone 232px wide. Approved switch page at 390: 5.96px too (its tab bar).

Skills used: `grilling` (on my rulings), `gardnr-design` rules via design-review.md and `docs/design-system.md` rejected pattern 6. `webapp-testing` pattern for the DOM diff and text measurement.

**Verdict: changes requested.** The desktop page is right and the claims are honest. Two things send it back: the phone-width demo (where clients arrive), and iPhone words that describe an older iOS than the one the demo draws.

| # | Verdict | Evidence |
|---|---|---|
| 1 | PASS | `featureSlugs.js:4` adds `web-app`; `FeaturePage.test.jsx:146-164` renders it; catch-all unchanged (`FeatureRoute` untouched). |
| 2 | PASS | `FeaturePage.jsx:128-144` (hero, Start free, client link), `:145-164` (InstallFlow), `InstallSections` `:42-76` (devices, facts), More + closing CTA unchanged; `web-app-top-1512.png`, `-install-*`, `-facts-*`. |
| 3 | PASS | `landingContent.js:451-455` (item at `:452`), last in Switch, `href: '/features/web-app'`; `tests/featurePagesSeo.test.js:149`; `FeaturesMenu.test.jsx`. |
| 4 | PASS | My DOM diff above: four pages x two widths identical to `main`. `MORE_SLUGS` (`featureSlugs.js:8`) keeps their More lists; `FeaturePage.test.jsx:91`. Engineer's check-ins pixel diff identical. |
| 5 | PASS | `FeaturePage.jsx:118` `MORE_SLUGS.filter(...)` gives the four pages; See everything from the template. |
| 6 | PASS (>= 600) | `InstallFlow.jsx:31` rows Your link, Share, Add to Home Screen, Add + Open it; connector, icon lands, sign-in: `web-app-landed-1512.png`, `-result-1512.png`. Loop 12.95 s (`flowEngine.js:37`), inside 10-14. Under 600 is AC 26. |
| 7 | PASS | `InstallFlow.test.jsx` "motion guards: web-app" (35% in view, one timer, off-screen/hidden-tab pause, button named, Enter/Space, pause holds, step choose, reduced). |
| 8 | PASS | Status bar + Dynamic Island + home indicator in every shot (mockKit `IPhone`); real `apple-touch-icon.png` / `Logo`, test "the real icon, never a leaf". Frame-to-reference pairs in design-review.md §4; I compared share sheet (`web-app-mid-1512.png` vs `ref-ios-share-sheet-more.png`) and sign-in (`web-app-result-1512.png` vs `ref-standalone-signin.png`) myself: strings, order, grouping match. |
| 9 | PASS | Sign-in mock strings cite `Login.jsx:242-448` (`featurePagesContent.js` mock block), code label is `CODE_SIGNIN_LABEL`; Today is the switch page's approved mock. |
| 10 | PASS | Claims block `featurePagesContent.js:52-83`; Chrome and Edge sources dated 2026-12-05. Spot-checked: manifest `vite.config.js:111-123`; update bar `PWAUpdatePrompt.jsx:102,111`, `swUpdate.js:39`; theme `ThemeToggle.jsx:14-16`, `Profile.jsx:653,784`; role routing `App.jsx:175-177`. All hold. |
| 11 | PASS | `featurePagesContent.js:244-262` import `GUIDE.step0`, `step2.ios`, `step2.android`, `signInAgainLink`; equality test in `tests/featurePagesSeo.test.js`. |
| 12 | PASS | `dist/features/web-app.html` banned-word grep: the only hits are em dashes inside the shared template's HTML comments (same on `check-ins.html`), none in served text. Copy test covers the new strings. "Notify Me" appears only as Safari's own menu row, `aria-hidden`, drawn from `ref-ios-safari-menu.png`: not a Gardnr claim. |
| 13 | PASS | "When a new version is ready, a bar says ... Tap Update when you're ready." No "automatic"/"always". |
| 14 | PASS | "In Profile › Appearance, choose System, Light or Dark. System follows your device." |
| 15 | PASS | No U+2014 in new UI, title, description, OG (test + grep). |
| 16 | PASS | `#install` anchor, `toInstall` (`FeaturePage.jsx:81-87`) scrolls and focuses the h2; never sign-up. |
| 17 | PASS | Built head: title as decided, description 143 chars, canonical, og:title/description/url, twitter title/description; no `__LANDING_`, no Offer (my grep). |
| 18 | PASS | `vercel.json:15` literal rewrite before the catch-all, one line added; `sitemap.xml` one URL; `robots.txt` unchanged, `Allow: /`. |
| 19 | PASS | `FeaturePage.test.jsx:118-142` title swap and restore, run for every slug incl. web-app. |
| 20 | PASS | `marketingPaths.js:24` via `FEATURE_SLUGS`; `cta_click` `feature-web-app` / `-end` (`FeaturePage.jsx:213`) / `-nav`; no new event name. |
| 21 | PASS | One h1; h2s in order; mock `aria-hidden`; srSummary 198 chars; `<ol>` with `aria-current="step"` (`InstallFlow.jsx:39-47`); device blocks are h3 + `<ol>`. |
| 22 | PASS | Focus rings `installFlow.css:19,38`; client link and step buttons >= 44px; contrast per design-review §5 (muted 5.3:1). |
| 23 | **FAIL** (rev 2) | >= 600 correct (`web-app-reduced-1512.png`). Under 600 shows two stacked phones (`web-app-reduced-390.png`), not one phone with the icon landed. Follows AC 26. |
| 24 | PASS | Entry +0.21 / 0.5 KB; chunk +3.45 / 6 KB; CSS +2.24 / 2.5 KB; no new image, font or dependency. |
| 25 | PASS | Opacity/transform only (`installFlow.css:141-177`); one timer guard test; CLS 0.0000 at 1512 and 390 (build-notes). |
| 26 | **FAIL** (rev 2) | Two stacked iPhones, stage 992px (`installFlow.css:229-233`): at 390 the step words sit ~1,035px below the acting phone, and the icon lands on a phone the visitor can't see (`web-app-mid-390.png`). Tapped rows render under 10px (sheet rows 17px x 0.577 = 9.8px; my measurement, 70 nodes under 10px). Gutters, no sideways scroll, hero in first screen: pass. |
| 27 | **FAIL** | AC 4's before/after screenshot set has check-ins only; who-needs-you-today, weekly-report and switch are missing (12 shots). The DOM diff makes them a formality, but the AC asks for them. |
| 28 | PASS, one note | `flowEngine.js` (+6 lines, `HOLDS.install`) is outside the listed paths; accepted, the holds live there and merge-tree with `feat/data-flow` is clean. `FlowDemo.jsx`, `flowFrames.jsx`, `landing.css`, `vite.config.js`, `supabase/`, `BACKLOG.md` untouched (grep of the diff names). |
| 29 | PASS | Build and tests pass (my runs). Nothing pushed, merged or deployed. |
| 30 | **FAIL** (new, rev 2) | Step 2 caption "Tap the Share button." and step 3 "Pick it from the list." (`featurePagesContent.js:233-234`) describe a Share button and a list that iOS 27.1 doesn't show (`reference/ref-ios-safari.png`, `ref-ios-share-sheet.png`). The iPhone block's "Share › Add to Home Screen › Add." gives a current-iOS client no way to find Share. |

### Asks (round 2)

1. **Engineer, AC 26 + 23.** Under 600 px: one iPhone, no second phone or connector. Sequence: Safari, page menu, Share, sheet, Add to Home Screen, Add sheet, Add closes onto the Home Screen, icon lands, tap, sign-in. Size the phone so the phone, the stepper and the caption fit together in <= 737px at 390 x 844, and the tapped rows (Share, Add to Home Screen, the Add sheet's title/name/Add, "Email me a sign-in code instead") render >= 10px. A phone about 280px wide gives 11.8px rows and about 584 + 148px. Reduced motion under 600: the Home Screen with the icon landed. Record the smallest rendered size of those rows at 375 and 390 in build-notes. Keep the motion guard tests green (loop <= 13 s).
2. **Marketing then engineer, AC 30.** (a) Reword the step 2 and 3 captions (<= 60 chars each); the designer's "Open Safari's menu, then tap Share." / "Tap View More, then Add to Home Screen." is fine by me. If step 3 names View More, the engineer adds that press to the frame inside the 2,600 ms hold. (b) Add one page-only line after the imported iPhone step 3, so a client on iOS 27 can find Share and View More. Keep `GUIDE.step2.ios` verbatim, add a claims-block entry citing the two reference images, and count no taps.
3. **Engineer, AC 27.** Before/after shots at 1512 and 390 of who-needs-you-today, weekly-report and switch (`main` 79eaef7 vs branch). Re-shoot `web-app-mid/result/reduced-390` and add 375 after ask 1.
4. **Designer, round 2** on the new 390/375 frames and the §6 matrix it owes (375, 768, 1024, 1280, paused focus ring, `#install` after the client link). A1-A3 are the engineer's call; I'd take A3.

### Not blocking, recorded

- **FAQ stays cut** (ruling). Hidden h2 "a few taps", "Open it" and the 12.95 s loop are accepted.
- **Founder decisions still open:** Q2 (whether to mention the App Store); when to fix `GUIDE.step2.ios` in the invite email, join page and Profile (`notify-invite` deploy).
- **Founder's real-phone list:** iOS 27 page menu, View More and "Open as Web App"; Android Chrome menu wording; Chrome/Edge desktop install icon; VoiceOver reading "›".
- **Product note:** the menu line "Clients add Gardnr to their Home Screen." covers only the client side of the founder's "coach and client" ask. The page body covers both, so this is not a FAIL; marketing may widen it within 46 chars.

## Round 2 · 2026-12-05 · PM

Branch at 25cd213 (round 2 commits 7c4985f, dac50b9, 25cd213), against spec.md rev 2. Re-checked what changed (AC 23, 26, 27, 30) and every AC the change could touch (7, 8, 11, 12, 15, 21, 24, 28, 29). ACs 1-6, 9, 10, 13, 14, 16-20, 22 and 25 stand from round 1: round 2 touched no route, head, rewrite, sitemap, menu, analytics or animated property other than opacity/transform.

**My own runs** (preview on 5314, stopped after the run; no Supabase, sandbox or seed):
- `npm test -- --run`: 72 files, 1054 passed, 2 skipped. `npm run build`: FeaturePage CSS 8.00 KB gz, JS 16.09 KB gz, entry 122.30 KB gz.
- Playwright on the built preview (`scratchpad/pm2/m.mjs`): at 390 x 844 and 375 x 812, one stage cell, phone 280 x 588, stage top to caption bottom **729 px**, `scrollWidth == clientWidth`. Reduced motion at 390: phone B opacity 1, opened app 0 (Home Screen, icon landed). Reduced at 1512: B shows sign-in (opened app 1). Tapped rows 17px and the code link 15px inside a 0.67176 phone: 11.42px and 10.08px, matching build-notes.
- `cmp` on the before/after pairs: who-needs-you-today, weekly-report, switch, check-ins at 1512 and 390, **all 8 byte-identical**.
- `git merge-tree --write-tree feat/data-flow HEAD`: exit 0. Diff names: no `FlowDemo.jsx`, `flowFrames.jsx`, `landing.css`, `vite.config.js`, `supabase/`, `BACKLOG.md`. No U+2014 in any added `src/` line.
- Frames viewed: `web-app-{share,viewmore,mid,landed,reduced}-390.png`, `web-app-result-375.png`, `web-app-result-1512.png`, `web-app-iphone-steps-390.png`, against `reference/ref-ios-share-sheet.png`.

Skills used: `webapp-testing` pattern (Playwright measurement), `gardnr-design` rules (`docs/design-system.md`, faithful-device rule), `grilling` on my calls below.

**Verdict: changes requested, one line.** All four round-1 FAILs are fixed. Checking the result frames I found a device-fidelity defect I missed in round 1: the opened app covers the Dynamic Island and home indicator.

| # | Verdict | Evidence |
|---|---|---|
| 7 | PASS | Motion guard and sequencing tests green (my run); DOM same at every width, the under-600 change is CSS only (`installFlow.css` `max-width: 599px` block). |
| 8 | **FAIL** (found this round, present since round 1) | `.lp-w-open { z-index: 31 }` (`src/pages/installFlow.css:144`) sits over `.lp-ios-island` and `.lp-ios-home` (`z-index: 30`, `src/pages/mockKit.css:39-40`; measured islandZ 30, openZ 31). The sign-in frame shows a bare status bar with no Dynamic Island and no home indicator: `web-app-result-1512.png` (phone B), `web-app-result-375.png`. Founder rule and §6.6: a faithful iPhone has both, on every frame. Under 600 px this is now the loop's last frame where clients arrive. Also: the new share sheet as it opens is not yet paired with `ref-ios-share-sheet.png` in design-review.md (I compared it myself: header, gardnr.fit, Options, Copy / Add to Bookmarks / Add to Reading List / View More, all match; title matches the reference's own truncation). |
| 11 | PASS | `GUIDE.step2.ios` still imported verbatim (`featurePagesContent.js:262`); the note is a separate `{ note }` item; equality and position tests in `tests/featurePagesSeo.test.js`. |
| 12 | PASS | New strings ("Open Safari’s menu, then tap Share.", "Tap View More, then Add to Home Screen.", the iPhone note, srSummary) contain none of the banned words and no tap count. |
| 15 | PASS | No U+2014 in added source lines (grep). |
| 21 | PASS | srSummary 236 chars, names the menu and View More; note `<li>` keeps the number span `aria-hidden` and empty; steps stay 1-4 (`FeaturePage.jsx` `numbered()`, `FeaturePage.test.jsx`). |
| 23 | PASS | >= 600 unchanged (`web-app-reduced-1512.png`); < 600 one iPhone on the Home Screen with the icon landed (`web-app-reduced-390.png`, `-375.png`; my measurement B 1, open 0). |
| 24 | PASS, at the limit | CSS +2.50 / 2.5 KB gz, chunk +3.72 / 6, entry +0.21 / 0.5. No new image. Any further CSS must be paid for by removing some. |
| 26 | PASS | One iPhone, no connector, Add closes onto the Home Screen (`web-app-landed-390.png`), opens to sign-in. 729 <= 737 at 390 x 844. Tapped rows 11.42px, code link 10.08px at 390 and 375. Gutters and no sideways scroll at both. |
| 27 | PASS | Before/after pairs for all four approved pages at 1512 and 390, byte-identical; web-app share/viewmore/mid/add/landed/result/reduced at 390, 375, 1512. |
| 28 | PASS | Round 2 touched only `src/pages/`, `src/components/landing/installFrames.jsx`, tests and this folder. |
| 29 | PASS | Build and tests pass (my run). Nothing pushed, merged or deployed. |
| 30 | PASS | (a) Captions `featurePagesContent.js:245-246` (35 and 39 chars); step 3 draws View More (`installFrames.jsx` `.lp-w-peek`, hit test in `InstallFlow.test.jsx`; `web-app-viewmore-390.png` then `-mid-390.png`). (b) Unnumbered note after `GUIDE.step2.ios` (`web-app-iphone-steps-390.png`); claims entry cites `ref-ios-safari-menu.png`, `ref-ios-share-sheet.png`, `ref-ios-share-sheet-more.png`; no tap count. Words are the designer's, approved by me in round 1; marketing may replace within 60 / 120 chars before go-live. |

### Asks (round 3)

1. **Engineer, AC 8.** In `src/pages/installFlow.css:144` drop `.lp-w-open` to `z-index: 29` (under the island and home indicator at 30, above the Home Screen and sheets), so the opened sign-in shows the Dynamic Island and home indicator like every other frame. Zero bytes of CSS budget. Re-shoot `web-app-result-{1512,390,375}.png` and `web-app-reduced-1512.png`; add one assertion that the opened layer stacks below `.lp-ios-island`.
2. **Designer, AC 8 and round-1 ask 4.** design-review.md round 2: pair the share sheet as it opens with `ref-ios-share-sheet.png`, and review the one-phone 390/375 frames. Nothing else is re-opened.

### PM calls on the engineer's open points

- **View More label 8.73px at 390: accepted.** AC 26 exempts action-circle captions; the pressed target is the 43px circle.
- **375 x 812, caption's last line ~33px below the fold: accepted.** AC 26's budget is set at 390 x 844; at 375 the phone and the step words are still on one screen.
- **Plain dark thumbnail and no app-suggestions row: accepted.** A tile reads as the page snapshot at 64px; drawing Apple and third-party icons is the brand risk §6.6 forbids.
- **A1 (glass menu) not taken: accepted**, the CSS budget is spent.

### Still open, not blocking

- Marketing: confirm or replace the step 2/3 captions and the iPhone note (go-live checklist).
- Founder: Q2 (App Store mention); `GUIDE.step2.ios` fix in invite email / join page / Profile (`notify-invite` deploy); real-phone list in round 1 plus the iOS 27 share sheet as it opens.
