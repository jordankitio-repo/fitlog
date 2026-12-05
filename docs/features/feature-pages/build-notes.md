# Feature pages: build notes

Engineer · 2026-12-04 · branch `feat/feature-pages` (on unmerged `feat/landing-features-menu`, #8). Built from spec.md rev 2, ux.md, design.md, copy.md, team-log.md (PM rulings round 2).

Skills used: `gardnr-design` (read `docs/design-system.md`; rules applied in every mock), `webapp-testing`-style Playwright checks against `vite preview` only (no Supabase, sandbox or seed). `seo-audit` checklist as written in design.md §2.

This run resumed a cut-off engineer run: reviewed the uncommitted work against the docs, kept it, fixed what was wrong (below), verified, committed.

## What was built

- Four pages at `/features/who-needs-you-today`, `/features/check-ins`, `/features/weekly-report`, `/features/switch`, one lazy chunk (`FeaturePage`). Order per AC 3: landing nav, hero (eyebrow from the menu, one outcome `<h1>`, subhead, Start free), the two-sided flow, How it works (3 steps), More ways Gardnr helps (other three + See everything → `/#features`), closing Start free, landing footer. Always dark (`.lp`).
- `DuoFlow`: phone, connector, desktop inside one control (ux.md §2.5) on the shared `useFlowPlayer` engine: 35% in-view start, pause off screen / hidden tab, tap/Enter/Space toggles with "Pause animation"/"Play animation", visitor pause holds, step click stops autoplay, reduced motion = result on both devices, connector drawn, not a control. Connector draws on crossings only (PM ruling, AC 6). Desktop scale steps 1 / 0.88 / 0.9 / 0.86 with crop + `focusX` pan and mask fades below 769.
- Frames per ux.md §3 with app strings and `// source:` lines in `featureMocks` (`featurePagesContent.js`). Who-needs roster sorts as the code does (Gia 5 → 2 → 1); check-ins form draws the required Obstacles field, queue, then Compare; weekly report draft is neutral bars, edit box, Send to client, toast, client's Reports row "Unread"; switch ends on grey "Joined today", no grade colour.
- Served head: `index.html` placeholders renamed to `__PAGE_*__`; `vite.config.js` `pageMetadata()` fills the landing in `generateBundle` and emits `dist/features/<slug>.html` per slug (with modulepreload + CSS of the page chunk), failing the build on any leftover placeholder. `vercel.json`: four rewrites ahead of the catch-all (nothing else changed). SW `navigateFallbackDenylist` adds `^/features/`. Sitemap lists the four URLs. JSON-LD `offers` removed (AC 25).
- Menu: Who needs you today, Check-ins, Weekly report, Invite your whole list link to their pages; the other five keep anchors (`/#x` off the landing; Landing scrolls to and focuses the target on arrival). Current page gets `aria-current="page"`.
- Analytics: guards moved unchanged to `MarketingAnalytics.jsx` / `marketingPaths.js`; allowlist = `/`, `/login` + the four paths; each page reports its own path; Start free sends existing `cta_click` with `location: feature-<slug>` (hero), `feature-<slug>-end` (closing), `feature-<slug>-nav` (nav).
- `App.jsx`: `/features/:slug` in AppRoutes via `FeatureRoute` (unknown slug → `<Navigate to="/">` before the chunk loads); no app NavBar or skip link on `/features/*`, full width.

## Files touched

New: `src/pages/{FeaturePage.jsx,FeaturePage.test.jsx,FeatureRoute.jsx,featurePage.css,featurePagesContent.js,featureSlugs.js,pageHead.js}`, `src/components/landing/{DuoFlow.jsx,DuoFlow.test.jsx,LandingChrome.jsx,MarketingAnalytics.jsx,featureFrames.jsx,flowGuards.js,marketingPaths.js,menuLinks.js,usePageHead.js,useFlowPlayer.js}`, `tests/featurePagesSeo.test.js`.
Edited: `index.html` (head placeholders only), `vite.config.js`, `vercel.json` (rewrites only), `public/sitemap.xml`, `src/App.jsx` (route + layout flags), `src/pages/Landing.jsx`, `src/pages/landingContent.js` (4 menu hrefs), `src/components/landing/{FeaturesMenu.jsx,FeaturesMenu.test.jsx,FlowDemo.jsx,FlowDemo.test.jsx (appended only),flowEngine.js,icons.jsx,landingFeatures.test.jsx}`.
Not touched: any in-app screen, `docs/features/BACKLOG.md`, `supabase/`.

## Fixes made in this run (on top of the cut-off run's work)

1. `featurePage.css`: removed two `color` transitions on the More links (AC 30: only opacity/transform animate). Hover colour now changes instantly.
2. `landingFeatures.test.jsx`: the compositor-only guard now also runs over all of `featurePage.css`, and the `var(--color-*)` grep covers the new files.
3. Weekly-report result phone: the Reports row ("Weekend held, steps up · just now") overflowed the phone; the grid column is now `minmax(0, 1fr)` and the name ellipsizes.
4. Check-ins phone: the energy slider knob overlapped "Any obstacles or challenges?"; the track got 10px below it.

## Design review round 1 fixes (2026-12-04, engineer)

Against `design-review.md` round 1 (F1-F4, E1). Skills: `gardnr-design` (read `docs/design-system.md`), `webapp-testing`-style Playwright on `vite preview --port 5311` (stopped afterwards; no Supabase, sandbox or seed).

| # | Fix | Where |
|---|---|---|
| F1 | Hyphenated words never break at the hyphen: `KeepCompounds` wraps each compound ("check-in") in a `white-space: nowrap` span. Text is unchanged (copy stays verbatim, H1 textContent identical). Applied to the H1, the subhead and the stepper caption on all four pages. | `src/components/landing/keepCompounds.jsx` (+ test), `FeaturePage.jsx:74-75`, `DuoFlow.jsx:120`, `featurePage.css` `.lp-fp .lp-nowrap` |
| F2 | weekly-report toast moved into the empty foot of the tools column, level with the action row (`right: 24px; bottom: 11px; width: 216px`). Send to client / Preview / Discard are fully visible; no fragment. Also fixed a latent bug the move exposed: `.lp-x-btn.lp-x-swap` was blockified to `flex` (inside the flex action row), so Edit/Preview sat side by side and Preview was off-centre; it is now `inline-grid` as intended. | `featurePage.css` (toast, `.lp-x-btn.lp-x-swap`) |
| F3 | Phones: the window bar counter-pans (`translateX(var(--pan))`), so "gardnr" stays at the crop's left edge. Modal scrims are opaque page colour under the crop, so no list fragments show behind a modal. Step 2 pans only from 1500 ms (when the check-ins modal opens / the switch modal closes), so the list is never shown half off screen mid-pan. Checked on switch step 1 as asked. | `featurePage.css` phone block |
| F4 | who-needs: on phones Nudge shares the Status column (right-aligned) and the name column is 160 px, so Nudge sits inside the crop at 375 and 390. weekly-report: on phones the editor is 120 px tall (draft shows 2 sections x 1 bar; edit box 3 bars) and the action row sits at app y 220-250, inside the crop; the toast sits over the editor's lower bars, clear of the row. check-ins: on phones modals sit at top 8, Compare rows are 24 px and the Steps row is dropped, so all five rows read above the bottom fade. Desktop untouched. | `featurePage.css` phone block |
| new | **768 found broken while shooting E1**: the phone crop applies at <= 768, where the box (728 px = 846 design px) is wider than the window (732), so `focusX 140` panned the window left and left 120 px of empty box. The pan is now clamped to what the box cannot show: `--room: max(0px, 732px - 100cqw / 0.86)` (container query on the crop box), `--pan: min(fx, room)`. At 768 nothing pans; at 375/390 the pans are unchanged. The weekly-report tile peek uses the same clamp. | `featurePage.css` |

Not changed: switch roster order (review: "minor, optional").

### Tests and build (round 2)
- `npm test -- --run`: `Test Files 66 passed (66)`, `Tests 926 passed (926)` (new: `keepCompounds.test.js`, 3 tests: text round-trips for every H1/subhead, compounds isolated).
- `npm run build`: `✓ built in 264ms`, exit 0.
- Sizes: FeaturePage CSS **4.49 KB gzip** (was 4.33; budget 4.4, rev 3): over by 0.09 KB, see deviation 8. FeaturePage JS 8.70 KB (≤ 12). Entry JS 114.43 KB (unchanged).
- `scrollWidth == clientWidth` in every new shot (375/390/768/1024/1280/1512, menu open, copy at limit): all true. Only console errors: the known `/_vercel/insights` 404.

## Tests and build

- `npm test -- --run`: `Test Files 65 passed (65)`, `Tests 923 passed (923)`.
- `npm run build`: `✓ built`, exit 0. The vitest "built HTML (dist/)" block asserts on the built files when `dist/` exists.
- Covered: routing and unknown slug (`FeaturePage.test.jsx`), section order, other-three links, cta_click locations, head set/restore; served head per built file and uniqueness, placeholder fill, escaping, CSP inline scripts byte-identical, no `offers` (`tests/featurePagesSeo.test.js`); Vercel rewrites before catch-all, redirect/headers unchanged, sitemap/robots, analytics allowlist; two-device sequencing, connector crossings, Gia's order, switch grey, report bars, reduced motion (`DuoFlow.test.jsx`); shared motion guards on all six flows (`flowGuards.js`); every menu href resolves, `/#x` off landing, `aria-current` (`FeaturesMenu.test.jsx`, `landingFeatures.test.jsx`); copy limits, banned words, em dashes, holds 10-13s.

### Served HTML (AC 16-17), grep of the built files

```
== dist/features/who-needs-you-today.html
<link rel="canonical" href="https://www.gardnr.fit/features/who-needs-you-today" />
<title>Client Compliance Tracking for Nutrition Coaches | Gardnr</title>
<meta name="description" content="See which clients stopped logging. Gardnr sorts your client list by who needs you first, with days since their last log. Free in early access." />
<meta property="og:url" content="https://www.gardnr.fit/features/who-needs-you-today" />
== dist/features/check-ins.html
<link rel="canonical" href="https://www.gardnr.fit/features/check-ins" />
<title>Client Check-in App for Nutrition Coaches | Gardnr</title>
<meta property="og:url" content="https://www.gardnr.fit/features/check-ins" />
== dist/features/weekly-report.html
<link rel="canonical" href="https://www.gardnr.fit/features/weekly-report" />
<title>Weekly Client Report for Nutrition Coaches | Gardnr</title>
<meta property="og:url" content="https://www.gardnr.fit/features/weekly-report" />
== dist/features/switch.html
<link rel="canonical" href="https://www.gardnr.fit/features/switch" />
<title>Move Your Coaching Clients Over in One List | Gardnr</title>
<meta property="og:url" content="https://www.gardnr.fit/features/switch" />
placeholders / priceCurrency / "Offer": 0 in each file; landing: 0
```
og:title, og:description, twitter:title, twitter:description match title/description in each file (full output checked; test asserts it).
`curl -s localhost:5311/features/<slug> | grep '<title>'` on `vite preview` returned each page's own title; `/` returned the landing's.

### Landing HTML vs #8 (AC 18)
`diff` of #8's built `dist/index.html` and this one: only the JSON-LD line (`"offers":{...}` gone) and the entry script hash.

### Sizes (AC 29)
| | #8 | this branch | budget |
|---|---|---|---|
| entry JS gzip (vite) | 113.22 KB | 114.44 KB (+1.22) | ≤ +1.5 |
| entry CSS gzip | 22.89 KB | 22.89 KB | |
| FeaturePage JS gzip | n/a | 8.58 KB | ≤ 12 |
| FeaturePage CSS gzip | n/a | 4.33 KB | ≤ 4 (**over by 0.33**, deviation 3) |
vs `main` (gzip -c, so not the same scale as vite's numbers): entry JS 105.5 KB on main, 113.3 KB here; almost all of that is #8.

### Browser checks (Playwright on `vite preview --port 5311`, stopped afterwards)
- CLS over a full loop (13.5s) on every page: 0.000 at 1512 and 390.
- `scrollWidth == clientWidth` at 375 (menu closed, stage on screen, menu open) and at 1512/390 in every screenshot state: all true.
- Current page item has `aria-current="page"` with the menu open at 375 on all four pages.
- Smallest rendered desktop-mock text at 390: 10.32px (AC 10).
- Only console errors: 404 for `/_vercel/insights/script.js` (Vercel Analytics, absent on local preview; same on the landing).
- Chunk-failure state (ux.md §5): the app's `Sentry.ErrorBoundary` (`main.jsx:42-48`) shows "Something went wrong. Please refresh the page.", not a blank screen.

## Screenshots

`docs/features/feature-pages/screenshots/` (local only; `docs/features/*/screenshots/` is in `.git/info/exclude`, as in #8). 24 files, `<slug>-<state>-<width>.png` for slugs who-needs-you-today, check-ins, weekly-report, switch; states mid, result, reduced; widths 1512, 390. Each is the hero section including the stage and stepper.

Round 2 (all retaken after the fixes; 45 files):
- The 24 above, retaken.
- E1, 768 and 1024 `mid` for all four pages: `<slug>-mid-768.png`, `<slug>-mid-1024.png`.
- 375 `mid` (narrowest crop): `who-needs-you-today-mid-375.png`.
- S9 menu open with current item (check-ins): `check-ins-menu-{375,390,768,1512}.png` (viewport shots).
- S10 lower page (How it works, More, Final, footer): `check-ins-lower-{1512,390}.png`.
- S11 copy at limit (check-ins, mid step): every ux.md §7 slot filled to its limit in the DOM (H1 70, subhead 160, step names 28, result 40, caption 90, how 40/140, More name 26, moreH2 36, final h2 40, note 60): `check-ins-limit-{375,390,768,1024,1280,1512}.png` (full page; the sticky nav shows mid-page in these full-page captures, a capture artefact). No horizontal scroll at any width.
- Not shot: S7 paused, S8 focus ring (not requested in E1).

## Deviations (owners please confirm)

1. **Switch step 1 hold is 3400ms**, not ux.md's 3000 (`flowEngine.js` `HOLDS.invite`), so the connector that draws after "Send 2 invites" (+2.6s) finishes before the step changes. Loop 12.0s, inside 10-13s. (Designer)
2. **Apostrophes are typographic (’)** in page copy, as in `landingContent.js`; copy.md uses straight ones. Words unchanged. (Marketing)
3. **FeaturePage CSS is 4.33 KB gzip vs the 4 KB budget** (AC 29). The file is already shared-rule dense; cutting further means dropping frame beats. Proposal: accept 4.4 KB, or the designer names beats to cut. (PM / designer)
4. **Nav Start free on a feature page** sends `cta_click` with `location: feature-<slug>-nav` (existing event, new location value), alongside the hero and closing values in design.md. (PM)
5. **More links eyebrow**: each More cell shows the menu group label (Spot / See why / Switch) as ux.md §1.4 draws; no new copy.
6. **who-needs Alt** keeps copy.md's "moves to the top of the list": it describes Gia in the sample, where she is first; the subhead and steps say "moves up". Flagged against AC 14 for marketing to confirm.
7. ~~Phone pan moves the bar brand and leaves fragments~~: rejected in review (F3), fixed in round 2.
8. **FeaturePage CSS 4.49 KB gzip vs the rev-3 budget of 4.4 KB** (AC 29). The F2-F4 fixes and the 768 pan clamp added 0.16 KB after compaction (shorter selectors, `mask-image` longhand instead of the `mask` shorthand, which the minifier was expanding into every prefixed default; dropped a bar animation during the weekly-report tile peek, so the brand slides with the window for 1.3 s there). No dead rules left (checked every class against the source). Raised in team-log for the PM. (PM)
9. **F4 who-needs: Nudge sits beside the status, not under it** (ux review asked "under"): a 44 px row cannot hold two stacked lines plus a button; beside it, in the same column, it is inside the crop at 375. (Designer)
10. **F4 weekly-report on phones shows a shorter draft** (2 sections, 1 bar each; edit box 3 bars) so the action row fits the crop. Bars are neutral placeholders, no copy changed. (Designer)
11. **Modals sit at top 8 on phones** (both check-ins and switch), and the phone crop no longer pans at 768 (box wider than the window). (Designer)

## Go-live checklist (from design.md §6; founder only, nothing here was run)

1. Merge `feat/landing-features-menu` (#8) first, or together with this branch (PM Q2). Never #9 alone.
2. Merge `feat/feature-pages` to `main`. No migration, no function deploy. Vercel auto-deploys on push; do not `vercel deploy` by hand.
3. On the deploy, for each slug: `curl -s https://www.gardnr.fit/features/check-ins | grep -E '<title>|canonical|og:url'`. Expect the page's own values, not the landing's.
4. `curl -sI https://www.gardnr.fit/features/check-ins | grep -i content-security-policy`: present and identical to `/`.
5. `curl -s https://www.gardnr.fit/sitemap.xml` lists four `/features/` URLs; resubmit in Search Console if set up.
6. Open one page signed in: no app NavBar. Paste one URL into an Instagram DM to check the preview title and description.
7. Lighthouse mobile on one page vs the landing (spec AC 31; not run in this sandbox).
8. When billing turns on: change "Free in early access" in the four meta descriptions and "Free while we’re in early access." on the pages together with the landing's strings.

## Founder follow-ups (2026-12-04)

### 1. Rebased onto main
`git rebase --onto main c456545 feat/feature-pages`: 13 commits replayed, **no conflicts**. To check out, the untracked `docs/strategy/` copy had to move aside for the rebase. It matched main's tracked files byte for byte, so it now comes from main. App.jsx still has both sides. df913fa mounts `<PWAUpdatePrompt signedIn={Boolean(session)} />` at the end of `AppRoutes` and `signedIn={loading || Boolean(session)}` on the legal-page branch. #9 adds `<Route path="/features/:slug">`, which renders inside `AppRoutes`, so feature pages take new deploys silently when signed out. `navigateFallbackDenylist` keeps `/^\/features\//`. `git log main..HEAD` lists only #9 commits.

### 2. Flow A ends on Hugo's phone
The floating "Nudge sent to Hugo Bennett." card with its "In the app" / "Email, if he gets nudge emails" boxes is gone. The result is the client's phone, drawn in `SpotHugo` (flowFrames.jsx):
- His app bar (Gardnr wordmark, NavBar.jsx:119; bell).
- The notifications list open under the bell: "Notifications" / "Done" (NotificationCenter.jsx:323, :345), then one new alert row with the app's 12% green tint: avatar AR, "Alex sent a reminder", and "Log your meals today" in amber text (:210, level yellow). No dot.
- An iOS email banner at the top: mail glyph, "Gardnr", "now", "Time to log your day" (nudgeEmail.ts:57). The banner carries no "if" label.
- Result step: name "On Hugo’s phone", detail "Hugo sees it in the app, and by email if he gets nudge emails." The sr summary ends "On Hugo’s phone: Alex sent a reminder. If he gets nudge emails, one from Gardnr arrives too." (289/300).

Layout: at 1024 and wider, a second fixed-size phone (248×480) replaces the 260×320 card, with the caption under it. It stays dimmed until the result. The connector now leaves the coach's phone level with Hugo's row (Nudge) and meets his banner. Below 1024, the one phone shows his screen as the result frame. At 768 and below, Flow A's result row keeps its detail line (76px row), so the email's "if" is visible on phones too. Beats on the second phone wait 500ms for the connector to draw. They are opacity/transform only. Reduced motion shows the final state.

**Deviation (designer/architect please confirm):** I kept FlowDemo and did not use DuoFlow. The landing section is a step list beside one stage, and DuoFlow's coach desktop would repeat the hero. FlowDemo's result slot already sat where a second device fits. Tap-to-pause, in-view autoplay, reduced motion and the shared motion guards are unchanged and still pass.

### 3. No "Sample data" labels
Removed from the hero figcaption, the three instruments figcaptions, both landing flow phones and the Flow B result card, and both devices on the four feature pages (DuoFlow). Also removed: `hero.shots.note`, `instruments.sampleNote`, `flows.sample`, `.lp-dev-tag` and the figcaption CSS. The shared `LandingFooter` (landing and every feature page) gains one line, `footer.examples`: "Names and numbers in product images are examples." The flows' sr summaries keep their "sample data" wording. Proof: in a built preview, every text node matching /sample data/i on `/` and all four `/features/*` pages is inside `.lp-sr`. New tests assert the same: landingFeatures.test.jsx, and FeaturePage.test.jsx per slug.

Not changed: `scripts/og-card/og.html` still prints "Sample data" on the OG image source. That is the share-card image, not the landing page, and changing it means regenerating the PNG. Marketing should decide.

### Checks
- `npm test -- --run`: 70 files, 1013 tests passed.
- `npm run build`: passes.
- Sizes (gzip -9), at 5957e69 (rebased, before follow-ups), then after:
  - Entry JS: 115,158 → 115,352 (+194 B)
  - Entry CSS: 22,890 → 23,167 (+277 B)
  - FeaturePage JS: 8,666 → 8,643
  - FeaturePage CSS: 4,496 → 4,484 (AC 29 ≤ 4.5 KB still holds)
- No horizontal scroll at 390 or 1512 on `/` and `/features/who-needs-you-today`.
- `npx eslint src/components/landing`: 2 pre-existing `react-refresh/only-export-components` errors in `keepCompounds.jsx` (from #9, untouched here).
- Screenshots, local only, in `docs/features/feature-pages/screenshots/followup-*.png`: flowA-result-{1512,390}, flowA-reduced-1512, landing-footer-{1512,390}, feature-footer-{1512,390}, feature-top-{1512,390}, hero-{1512,390}, instruments-{1512,390}. Taken from `npm run build` + `vite preview --port 5311`; the preview was stopped.

### Go-live checklist additions
- On the live landing, watch Flow A play once at desktop width and once on a phone. On the 1024+ second phone, the connector should meet Hugo's banner.
- Decide whether the OG card (`scripts/og-card/og.html`) also drops "Sample data", then regenerate it.

## Doc note at merge (2026-12-04)

copy.md, ux.md and design.md describe the pre-follow-up landing Flow A ending (a floating result card) and "Sample data" tags. Both were replaced by founder decision: Flow A now ends on Hugo's phone (bell alert "Alex sent a reminder · Log your meals today" + email banner "Gardnr · Time to log your day"), and visible "Sample data" labels became one footer line, "Names and numbers in product images are examples." This section is the source of truth where those docs disagree. Open: the share image (scripts/og-card/og.html) still prints "Sample data".
