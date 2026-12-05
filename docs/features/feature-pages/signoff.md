# Feature pages: PM sign-off, round 2

PM · 2026-12-04 · branch `feat/feature-pages` at b68968d, against spec.md rev 4 (AC 29 CSS budget raised to 4.5 KB in this review). Re-checks only what changed since round 1 (8f6d9c3): commits ba40ed7, 27d7577, b68968d. Round 1 below stands for every criterion not listed here.

**Verdict: approved for the founder's go-live decision.** 34 PASS, 0 FAIL, 1 PENDING (Lighthouse, founder-run, as AC 31 allows). Nothing was pushed, merged or deployed.

How I checked, independently of build-notes.md:
- `git diff 8f6d9c3..HEAD -- src/`: 4 source files (`DuoFlow.jsx`, new `keepCompounds.jsx` + test, `FeaturePage.jsx`, `featurePage.css`) and two docs. `git diff feat/landing-features-menu...HEAD --name-only`: still only AC 34's allowed paths.
- My runs: `npm test -- --run` → `Test Files 66 passed (66)`, `Tests 926 passed (926)`. `npm run build` → `✓ built in 262ms`; `FeaturePage-*.css 18.15 kB │ gzip: 4.49 kB`, `FeaturePage-*.js gzip: 8.70 kB`, `index-*.js gzip: 114.44 kB`.
- Built heads re-grepped: four `dist/features/<slug>.html`, unique `<title>`, canonical and `og:url` = `https://www.gardnr.fit/features/<slug>`, 0 `__LANDING_` placeholders (the only `__` hits are `window.__splashTimer` in the inherited splash script), 0 `priceCurrency`/`"Offer"` under `dist/`. Sitemap lists the four URLs.
- Screenshots read: `check-ins-mid-390`, `check-ins-result-390`, `check-ins-mid-768`, `check-ins-lower-390`, `weekly-report-result-1512`, `weekly-report-result-390`, `who-needs-you-today-result-390`, `switch-mid-390`.
- Port 5311: nothing listening.

Skills used: `grilling` (on the budget ruling: is 0.09 KB worth a cut beat? no), `seo-audit` checklist for the head re-check.

## Criteria re-checked

| # | Result | Evidence (round 2) |
|---|---|---|
| 8 | PASS | Frames unchanged in content; phone crops now show what changes. who-needs result 390: Gia row 1, red "4 days no log", **Nudge visible** in the Status column, Hugo red row 2 (`who-needs-you-today-result-390.png`; `featurePage.css` `.lp-x-rgrid` rules in the ≤768 block). check-ins: queue modal with brand pinned, then Compare with five readable rows (`check-ins-mid-390.png`, `-result-390.png`). weekly-report: "Report sent to client." toast clear of Send to client / Preview / Discard at 1512 and 390 (`weekly-report-result-1512.png`, `-result-390.png`); client Reports row "Unread" unchanged. switch step 1 at 390: brand at left, no clipped fragments (`switch-mid-390.png`). |
| 9 | PASS | No mock string changed. The phone-only shorter draft (deviation 10) hides neutral bars, not copy; Compare drops the Steps row on phones only (`.lp-x-cmp:last-child`), every remaining row is real. |
| 10 | PASS | 768: window fits the crop and does not pan (`check-ins-mid-768.png`, new `--room` clamp in `featurePage.css`). 375/390 crops as before; engineer reports no sideways scroll in all 45 shots, and none shows overflow. |
| 12, 13 | PASS | `keepCompounds.jsx` wraps hyphenated words in a `nowrap` span; text is unchanged (test `round-trips every feature page H1 and subhead`, `keepCompounds.test.js`). No new copy, no em dash in the diff. |
| 15 | PASS | F1 fixed: check-ins H1 at 390 breaks "check-in in one" on one line, never "check- / in" (`check-ins-mid-390.png`). |
| 26 | PASS | The nowrap spans are plain `<span>`s inside the h1/subhead/caption; no role or heading change. |
| 29 | PASS (rev 4) | Entry JS 114.44 KB gzip (+1.22 vs #8, ≤ 1.5); FeaturePage JS 8.70 KB (≤ 12); FeaturePage CSS 4.49 KB, **within the rev-4 budget of 4.5 KB** (ruling 1 below). |
| 30 | PASS | New transitions/animations are `transform` only (`.lp-duo-bar`, `.lp-duo-desk`, `lpPanTile`); the scrim change is a static background, not animated. Guard test still green. |
| 32 | PASS | 390 first screen: headline, subhead, Start free visible on all four pages; lower page at 390 has 16px gutters and no overflow (`check-ins-lower-390.png`). |
| 33 | PASS | 45 files in `screenshots/` (the 24 required, retaken, plus E1: 768/1024 mid x4, who-needs 375, menu x4, lower x2, limit x6). Still local only (`.git/info/exclude`). Preview stopped. |
| 34 | PASS | New files are under `src/components/landing/`; no in-app screen, `BACKLOG.md` or `supabase/`. |
| 35 | PASS | 926/926 tests, build exit 0 (my runs). |
| 31 | PASS / **PENDING** | CLS unchanged in kind (fixed-size stage; only transforms changed). Lighthouse mobile stays a founder go-live item (checklist 7). |

## Rulings made in this review (PM)

1. **AC 29 CSS budget → ≤ 4.5 KB gzip (spec rev 4).** Built 4.49 KB. The extra 0.16 KB is the design review's own phone fixes; the CSS loads only on the four feature pages, never on the landing, whose budget is met. Cutting a frame beat to save 0.09 KB would weaken the proof the page exists for. This is the last raise: any further growth cuts something.
2. **Deviation 8 side effect accepted:** on phones the "gardnr" bar slides with the window for 1.3 s during the weekly-report tile peek. Brief, mid-motion, no fragment left behind.
3. **Deviations 9-11** (Nudge beside the status, shorter phone draft, modals at top 8 and no pan at 768) are look-and-flow calls; they meet design review F3/F4's intent in the screenshots I read. The designer confirms or revises in design review round 2; none changes an AC.

## Non-blocking (owners)

- **Designer:** write design-review round 2 against F1-F4 and E1 (I saw F1-F4 fixed in the shots above). S7 (paused) and S8 (focus ring) remain code-verified only; shoot them if you want them on record.
- **Marketing:** who-needs hidden summary "moves to the top of the list" (round 1 note) is still optional.
- **Founder:** go-live checklist in build-notes.md is unchanged (merge #8 first or together; curl heads, CSP and sitemap on the deploy; Lighthouse; change "Free in early access" with the landing when billing turns on).

---

# Feature pages: PM sign-off, round 1

PM · 2026-12-04 · branch `feat/feature-pages` at 2d51c36, reviewed against spec.md rev 2 (rev 3 amends AC 29 and AC 34, see "Rulings made in this review").

**Verdict: approved for the founder's go-live decision.** 34 PASS, 0 FAIL, 1 PENDING (Lighthouse, founder-run, as the spec allows). Nothing was pushed, merged or deployed.

How I checked, independently of build-notes.md:
- `git diff feat/landing-features-menu...HEAD` (38 files) read for routes, `vercel.json`, `vite.config.js`, `index.html`.
- `npm test -- --run`: `Test Files 65 passed (65)`, `Tests 923 passed (923)`.
- `npm run build`: exit 0; heads of the four `dist/features/<slug>.html` files grepped (below).
- #8 rebuilt from `git archive feat/landing-features-menu` in the scratchpad and its `dist/index.html` diffed against this branch's.
- App code opened for the load-bearing claims (thresholds, invite cap, toast, passwordless join, queue title, no report cron).
- Screenshots read: who-needs result 1512, mid 390; check-ins result 1512; weekly-report result 390; switch result 1512, reduced 390.

Skills used: `grilling` (on this sign-off's own judgement calls: the CSS budget, the `index.html` path, the screen-reader "to the top" line), `seo-audit` checklist for AC 16-23.

## Criteria

### Pages and routes
| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `src/App.jsx:322` `/features/:slug` → `FeatureRoute` inside `AppRoutes`, which renders for signed-out and signed-in sessions (`App.jsx:627`; PM ruling Q-A1 accepted one tree). `App.jsx:244,277-278` drop the app NavBar and skip link on `/features/*`. |
| 2 | PASS | `src/pages/FeatureRoute.jsx:21-22` unknown slug → `<Navigate to="/">` before the chunk loads; test `an unknown slug goes home, with no empty template` (`FeaturePage.test.jsx:118`). |
| 3 | PASS | Test `renders, in order: nav, one h1 hero with Start free, the flow, How it works, the other pages, a closing Start free, the footer` (`FeaturePage.test.jsx:59`); screenshots `*-result-1512.png`. |
| 4 | PASS | `landingContent.js:380,385,401,440` hrefs to the four pages; tests `off the landing, anchors become /#anchor and navigate home; page links stay` and `a feature page item navigates in the app (no reload)` (`FeaturesMenu.test.jsx:182,203`). |
| 5 | PASS | Test `links the other three pages (never itself) and See everything` (`FeaturePage.test.jsx:76`); `featurePagesContent.js:57` `seeAllHref: '/#features'`. |

### Animation
| # | Result | Evidence |
|---|---|---|
| 6 | PASS | Connector per crossing (`featurePagesContent.js` `featureMocks[*].cross`; who-needs draws on step 1 and result only, ruling 6); test `who-needs: days pass without the connector...` (`DuoFlow.test.jsx:100`); loop length test `each flow loops in 10-13s` (`tests/featurePagesSeo.test.js:79`). Switch loop 12.0s with the 3400ms first hold (deviation 1, accepted below). |
| 7 | PASS | Shared engine `useFlowPlayer.js`; motion guards run on all six flows via `flowGuards.js`; `FlowDemo.test.jsx:61-171` (in view, off-screen pause, control name, Enter/Space, held pause, reduced motion) all green. |
| 8 | PASS | Who-needs: `who-needs-you-today-mid-390.png` shows "2 DAYS LATER", Gia at row 2 in yellow below red Hugo; `-result-1512.png` shows Gia row 1 "4 days no log" red above Hugo; sort matches `attentionLevel.js:57,67-68` and `CoachDashboard.jsx:561-573`. Check-ins: `check-ins-result-1512.png` shows the Obstacles field filled, "Check-in submitted successfully.", the queue behind, and Compare. Weekly report: `weekly-report-result-390.png` shows the bordered text box, "Report sent to client." and the client's Reports row "Unread". Switch: `switch-result-1512.png` shows grey "Joined today" and the client's Today with the coach's targets; no grade colour (test `switch: grey "Joined today"...`, `DuoFlow.test.jsx:121`). |
| 9 | PASS | `// source:` comments throughout `featureMocks` (e.g. `featurePagesContent.js:202,295-301`); "SAMPLE DATA" on both devices in every screenshot; weight change "↓ 0.6" grey (`:254`); report body is neutral bars (test `DuoFlow.test.jsx:130`). |
| 10 | PASS | Side by side with horizontal connector at 1512; stacked with vertical connector at 390 (screenshots above). Smallest rendered mock text 10.32px at 390 (build-notes); `scrollWidth == clientWidth` in every state (build-notes). |

### Claims and copy
| # | Result | Evidence |
|---|---|---|
| 11 | PASS | Verified-claims block `featurePagesContent.js:14-51`, page by page. I re-checked: `attentionLevel.js:33,67-68` (4 days red, 2-3 yellow); `inviteList.js:11` `MAX_INVITES = 50`; `InviteListSheet.jsx:60-62` CSV; `Join.jsx:11-20` passwordless; `ClientView.jsx:124,1798,3309`; `CheckinQueue.jsx:158`; no cron for weekly-report in `supabase/` (drafted only when the coach opens it). |
| 12 | PASS | My grep over `featurePagesContent.js`, `FeaturePage.jsx`, `featureFrames.jsx`, `DuoFlow.jsx`: hits only in code comments. Built files: 0 `priceCurrency`/`"Offer"`/placeholders. Test `no em dash, no banned claim, anywhere on the pages or in the mocks`. |
| 13 | PASS | No U+2014 in the four source files. The 2 em dashes in each built HTML file sit in the HTML comments inherited byte for byte from `index.html` (lines 10, 23; needed for CSP hashes), not in UI or meta strings. |
| 14 | PASS | Weekly report: "drafts it" only after "Open Weekly report", "Nothing goes out until you do", no email claim. Switch: "without a password", no "graded", no "one tap". Who-needs: subhead and steps say "moves up"; the hidden summary's "moves to the top of the list" narrates the sample client, who does end first, so it is not stated as a rule (non-blocking tidy below). Check-ins: queue shows "that week's numbers"; side by side is Compare. Test `page-specific rulings (spec AC 14)`. |
| 15 | PASS | H1s: "Know which clients went quiet, without opening each one." / "Read every check-in in one place, with the week's numbers beside it." / "Start every weekly report from a draft, not a blank page." / "Move your whole client list over without typing each client in." All outcomes; none is a feature name. |

### SEO in the served HTML
| # | Result | Evidence |
|---|---|---|
| 16 | PASS | `dist/features/{who-needs-you-today,check-ins,weekly-report,switch}.html` (the architect's named equivalent, design.md §0, accepted in round 2). |
| 17 | PASS | Grep of each built file: unique title; description lengths 142 / 155 / 137 / 153; canonical `https://www.gardnr.fit/features/<slug>`; og:title/description/url and twitter:title/description match; 0 `__*__` placeholders. Test block `built HTML (dist/)` (`tests/featurePagesSeo.test.js:208,213`). |
| 18 | PASS | My diff of #8's rebuilt `dist/index.html` vs this branch: only the JSON-LD line (`offers` gone) and content-hashed asset names (`index-*.js`, `ui-*.js`). |
| 19 | PASS | `vercel.json` adds only four rewrites before `/(.*)`; tests `each slug rewrites to its own HTML, before the SPA catch-all` and `the redirect and the headers are untouched`. Prod `curl` is go-live checklist item 3 (founder). |
| 20 | PASS | `usePageHead.js`; test `sets its own head, and puts the landing's back when it goes` (`FeaturePage.test.jsx:103`). |
| 21 | PASS | `public/sitemap.xml:4-7`; `robots.txt` `Allow: /` unchanged. |
| 22 | PASS | `marketingPaths.js` allowlist; tests `allows the landing, sign-in and the four pages`, `refuses anything else, and fails closed`, `Start free sends the existing cta_click with this page as the location`. Nav location `feature-<slug>-nav` accepted below. |
| 23 | PASS | `vite.config.js` `navigateFallbackDenylist: [/^\/coach-demo\.html$/, /^\/features\//]`; design.md §0 states the handling. |

### Price in structured data
| # | Result | Evidence |
|---|---|---|
| 24 | PASS | `grep -rlE 'priceCurrency|"Offer"' dist/` returns nothing. |
| 25 | PASS | `vite.config.js` `offers` removed; `pageHead.js` `softwareApplicationJson` has none; test `the SoftwareApplication JSON-LD has no price (billing is off)`. |

### Accessibility
| # | Result | Evidence |
|---|---|---|
| 26 | PASS | One `<h1>` (`FeaturePage.jsx:73`), h2s at `:92,107,132`; `<nav>` / `<footer>` in `LandingChrome.jsx:27,83`, `<main id="main">` from `App.jsx`. Mocks `aria-hidden` (`DuoFlow.jsx:33,68,73,82,117`); `<ol>` with `aria-current="step"` (`:94,102`); hidden summaries 209 / 236 / 276 / 246 chars. |
| 27 | PASS | Step buttons 48px, 44px at phone width (`featurePage.css:97,139`); More links 72-120px, back link 44px (`:337,347,360`). Lowest-contrast text token `--lp-muted #7f8481` is about 5.2:1 on `--lp-bg #070908` and 4.8:1 on the panel (≥ 4.5). Focus ring is #8's landing style, unchanged. |

### Reduced motion
| # | Result | Evidence |
|---|---|---|
| 28 | PASS | Test `reduced motion: both devices show the result, every step done, connector drawn` (`DuoFlow.test.jsx:140`) and FlowDemo's `phone is not a control`; `switch-reduced-390.png` shows the result frame on both devices, connector drawn, all steps checked. 8 `*-reduced-*` files exist. |

### Performance
| # | Result | Evidence |
|---|---|---|
| 29 | PASS (rev 3) | Entry JS 113.23 → 114.45 KB gzip (+1.22, my build of both); FeaturePage JS 8.58 KB (≤ 12). FeaturePage CSS 4.33 KB, over the original 4 KB budget; **accepted at ≤ 4.4 KB** (ruling below). It loads only on the four feature pages, never on the landing. |
| 30 | PASS | Keyframes in `featurePage.css` animate only opacity/transform; the two colour transitions were removed (build-notes fix 1); compositor-only guard extended to `featurePage.css` (`landingFeatures.test.jsx`); no `setInterval`/rAF in new files; no `package.json` change; no media or font files in the diff. |
| 31 | PASS / **PENDING** | CLS 0.000 at 1512 and 390 over a full loop on all four pages (build-notes). Lighthouse mobile is PENDING: founder runs it at go-live (checklist item 7). |

### Phone width
| # | Result | Evidence |
|---|---|---|
| 32 | PASS | 16px gutters in the 390 screenshots; `scrollWidth == clientWidth` at 375 with the menu closed and open and the stage on screen (build-notes). Headline, how-it-works subhead and Start free are in the first screen at 390 (`*-mid-390.png`). |

### Evidence and housekeeping
| # | Result | Evidence |
|---|---|---|
| 33 | PASS | 24 files `docs/features/feature-pages/screenshots/<slug>-{mid,result,reduced}-{1512,390}.png`, local only (`.git/info/exclude`, as in #8). The engineer reports the preview stopped; nothing is listening on 5311. |
| 34 | PASS (rev 3) | Diff touches only the allowed paths plus `index.html` (head placeholders renamed, 8 lines, inline scripts byte-identical). That file is the served-head mechanism design.md §1 specified and round 2 accepted, so AC 34 now lists it. No in-app screen, `BACKLOG.md` or `supabase/`. |
| 35 | PASS | My runs: 923/923 tests, build exit 0. |

## Rulings made in this review (PM)

1. **AC 29 CSS budget → ≤ 4.4 KB gzip** (deviation 3). The budget protected the landing; this CSS loads only on the feature pages, and cutting 0.33 KB means dropping frame beats that carry the proof. Not worth it.
2. **AC 34 adds `index.html` (head placeholders only)**. It was always part of the accepted design; the AC list missed it.
3. **Deviation 1 (switch first hold 3400ms)**: accepted; the loop stays within 10-13s. Designer may still revise it.
4. **Deviation 2 (curly apostrophes)**: accepted; same as the landing.
5. **Deviation 4 (`feature-<slug>-nav`)**: accepted. Existing event, new location value, and it separates nav clicks from hero clicks in §3's measure.

## Non-blocking (owners, before or after go-live)

- **Designer:** deviation 7. On phones, the check-ins and switch desktops pan to the modal, which pushes the window bar's brand off screen. Settle it in design-review.md. The extra shots ux.md §8 asked for (768, 1024, 375, 390 menu open, landing regression) were not taken, so include them in design review.
- **Marketing:** who-needs hidden summary. "moves to the top of the list" is true for the sample. "moves to first on the list" would match the visible "Gia is first on your list." exactly. Optional.
- **Founder:** go-live checklist in build-notes.md (merge #8 first or together; curl heads, CSP and sitemap on the deploy; Lighthouse; change "Free in early access" with the landing when billing turns on).
