# Web app page: build notes

2026-12-05 · Engineer. Job #10, branch `feat/web-app-page` (worktree `/Users/jordankitio/fitlog-web-app-page`, from `main` 79eaef7). Nothing pushed, merged or deployed.

Built from spec.md rev 1, ux.md rev 1, copy.md rev 1 and team-log.md. There is no design.md (architect) on this branch; the architecture points in team-log (`MORE_SLUGS`, frames that take any two devices) were followed. Where spec and ux disagree, spec wins (listed under Deviations).

Skills used: `gardnr-design` (design-system.md read; rejected pattern 6 held), `webapp-testing` patterns (Playwright against `vite preview`, stopped after), `react-testing` style for the new tests. The iOS references were captured in the iOS Simulator (Safari on public gardnr.fit, signed out); no Supabase, sandbox or seed was started.

## What was built

`/features/web-app`, one more page on the `/features/:slug` system:

1. **Hero.** Eyebrow "Switch · Web app", h1, subhead, Start free (`cta_click` `feature-web-app`), the shared "Free while we're in early access." note, and the client link "Sent here by your coach? See the steps." to `#install` (scrolls, focuses the section h2, never sign-up, not tracked).
2. **Install demo** (`InstallFlow.jsx`, `installFrames.jsx`, `installFlow.css`) on `useFlowPlayer`: a step list (Your link, Share, Add to Home Screen, Add, Open it) beside two whole iPhones (status bar, Dynamic Island, home indicator) and a connector. iPhone A: Sam's Today in Safari's iOS 27 floating bar; Share presses the page menu, then Share; the share sheet rises at its lists; Add to Home Screen highlights; the Add to Home Screen sheet (real icon, "Gardnr", Open as Web App on); Add. The connector draws, the real icon lands on iPhone B's Home Screen, is tapped, and the app grows open to the real sign-in screen (with "Email me a sign-in code instead"). Loops in 12.95 s. Autoplay at 35% in view, pauses off screen and on a hidden tab, the stage is the one play/pause control, a visitor's pause holds, reduced motion shows the result (A: Add sheet, B: sign-in, connector drawn) and is not a control.
3. **Install it on your device** (`#install`): iPhone, Android, Computer as h3 + `<ol>`. iPhone/Android lines are imported from `setupGuideCopy.js`; Computer is marketing's three lines, with the Chrome and Edge sources dated in `featurePagesContent.js`.
4. **One app for you and your clients**: four facts (Opens full screen, Tells you about new versions, Light/dark/your device, Same app/different screens), line icon + h3 + text.
5. **More** (the four existing pages + See everything) and the closing Start free (`feature-web-app-end`).
6. **Features menu**: "Web app" / "Clients add Gardnr to their Home Screen." last in Switch, new `phone` glyph.
7. Served head (`dist/features/web-app.html`), `vercel.json` rewrite before the catch-all, sitemap entry, analytics allowlist (via `FEATURE_SLUGS`).

The four existing pages: body DOM identical to `main` (More lists unchanged through `MORE_SLUGS`); only the shared menu gains its item.

## Files touched

- `src/pages/featureSlugs.js` (slug, `MORE_SLUGS`), `featurePagesContent.js` (page, claims block, mocks), `FeaturePage.jsx` (install branch, `InstallSections`, client link), `installFlow.css` (new), `landingContent.js` (menu item)
- `src/components/landing/InstallFlow.jsx`, `installFrames.jsx` (new), `flowEngine.js` (`HOLDS.install`), `icons.jsx` (`phone`, `monitor`, `refresh`, `contrast`)
- `vercel.json` (one rewrite), `public/sitemap.xml` (one URL)
- Tests: `InstallFlow.test.jsx` (new), `FeaturePage.test.jsx`, `DuoFlow.test.jsx` (scoped to the four duo pages), `FeaturesMenu.test.jsx`, `landingFeatures.test.jsx`, `tests/featurePagesSeo.test.js`
- Docs: `reference/` (9 simulator captures + README), `team-log.md`, this file
- Not touched: `FlowDemo.jsx`, `flowFrames.jsx`, `landing.css`, `vite.config.js`, in-app screens, `supabase/`, `BACKLOG.md`

## Test and build output

```
npm test -- --run
 Test Files  72 passed (72)
      Tests  1053 passed | 2 skipped (1055)      (with dist/ present; built-HTML tests run)

npm run build
dist/assets/FeaturePage-*.css   35.63 kB │ gzip:   7.74 kB
dist/assets/FeaturePage-*.js    60.72 kB │ gzip:  15.82 kB
dist/assets/index-*.js         389.64 kB │ gzip: 122.30 kB
✓ built
```

No flaky unit test seen. One flaky screenshot, not a test: the Playwright full-page capture of `/features/check-ins` sometimes paints "check-in" in the h1 small (a font paint race seen on both the `main` and branch builds, computed style identical); retaken after `document.fonts.ready` + 2.5 s.

New tests: page copy limits, banned words (offline, signal, push, notification, store, fees, download, three taps, always the latest, updates itself, automatic, live, real time, instant, price, trial, card, competitor names) and no em dash across page + mocks; update and theme wording; setupGuideCopy equality (AC 11); served head for the slug and `dist/features/web-app.html` (title, description, canonical, OG/Twitter, no placeholder, no Offer); vercel rewrite and sitemap; analytics allowlist (7 paths); menu item last in Switch; route order, headings, client link focus, More list; the shared motion guards on the install flow; sequencing (is-s classes, acting phone, loop fade), reduced motion, step buttons.

Built HTML grep (`dist/features/web-app.html`): title "Nutrition Coaching Web App for Coaches and Clients | Gardnr"; description 143 chars; canonical `https://www.gardnr.fit/features/web-app`; 0 matches for offline|push|app store|real time|live|instant|priceCurrency|"Offer"|`__LANDING_`|`__PAGE_`.

## Sizes (vs `main` 79eaef7, same machine)

| | main | branch | delta | budget (AC 24) |
|---|---|---|---|---|
| Landing entry JS (gzip) | 122.09 KB | 122.30 KB | +0.21 KB | <= 0.5 KB |
| FeaturePage chunk JS (gzip) | 12.37 KB | 15.82 KB | +3.45 KB | <= 6 KB |
| FeaturePage CSS (gzip) | 5.50 KB | 7.74 KB | +2.24 KB | <= 2.5 KB |

No new image (the icon is the shipped `public/apple-touch-icon.png`, the logo `logo-icon.svg`), font, video or dependency.

## Checks on `npm run build` + `npx vite preview --port 5314` (stopped after)

- CLS over a full loop: 0.0000 at 1512 and 390.
- `scrollWidth == clientWidth` at 1512 and 390, menu closed and open.
- 1512 x 982: hero and the whole stage above the fold (stage bottom ~970).
- Menu: "Web app" inside the panel at 390 (panel scrolls), 900 and 1512.
- OS light vs dark: 390 pixel-identical; 1512 differs only where the demo is mid-animation.
- `/features/check-ins` before (`main`) vs after: body DOM identical at 1512 and 390 (nav excluded); full-page pixels identical at both widths.

Screenshots in `docs/features/web-app-page/screenshots/` (local only: `docs/features/*/screenshots/` is in `.git/info/exclude`, as on earlier jobs): `web-app-top-{1512,390}`, `web-app-mid-{1512,390}` (share sheet), `web-app-add-1512`, `web-app-landed-1512`, `web-app-result-{1512,390}`, `web-app-reduced-{1512,390}`, `web-app-install-{1512,390}`, `web-app-facts-{1512,390}`, `web-app-menu-{390,900,1512}`, `web-app-menu-beat-1512` and `web-app-menu-vs-ref.png` (page menu beside its reference), `check-ins-{before,after}-{1512,390}`. No FAQ shot: the FAQ is not built (below).

## Deviations

1. **No FAQ.** Spec §5 cuts it; the PM has not approved copy.md §8 (team-log). Ready to add as `<details>` rows between facts and More.
2. **Demo h2** "Gardnr on a Home Screen in a few taps." instead of "Three taps put Gardnr on a Home Screen.": iOS 27.1 takes five taps (page menu, Share, View More, Add to Home Screen, Add; `reference/`). Visually hidden. Marketing to confirm (team-log).
3. **Under 600 px: two stacked iPhones + 24 px vertical connector** (spec AC 26), not ux.md's one phone. Stage 992 px tall, so at 390 the Home Screen phone sits below the first screen while A acts. The designer's proposal is with the PM.
4. **Loop 12.95 s** (`[2200, 2800, 2600, 2200, 2800]`), not 13.55 s: the shared motion guard caps loops at 13 s.
5. **Result label "Open it"** from ux.md §4.1; copy.md had only the caption.
6. **Share sheet drawn at its lists** (after View More, scrolled), so no Apple or third-party app icon is drawn; the View More press is not shown as its own beat. The Add sheet is drawn without the keyboard (light reference).
7. **Focus order:** the step list comes before the stage in the DOM at every width (CSS `order` puts the stepper under the phones below 1024).
8. **Copy apostrophes:** new strings use ’ like the rest of `featurePagesContent.js`; imported guide strings and the Login string keep their straight quotes.
9. **"Clients sign in and get Today."** True for a client with no lapse lock; a client paused by a coach lapse lands on Progress (`App.jsx:71-128`). Noted in the claims block, copy kept.
10. `featurePagesContent.js` now imports `setupGuideCopy.js` (it has no imports of its own, so `vite.config.js` still reads it in Node).

## Go-live checklist

There is no design.md, so no architect checklist to copy; this is spec §3 / AC 17-29 and the team-log items, for the founder:

- [ ] Marketing confirms the demo h2 and the result label "Open it" (team-log).
- [ ] PM rules on: FAQ (yes/no), one phone vs stacked under 600 px, AC 23 reading (A shows the Add sheet in reduced motion).
- [ ] Founder decides Q2 (App Store mention): nothing said either way today.
- [ ] Real-phone pass (end of work list): Safari on current iOS, Share in the page menu, Add sheet shows "Open as Web App"; Chrome on Android, menu wording; Chrome and Edge desktop install icon.
- [ ] Follow-up for job #7's owner: `GUIDE.step2.ios` ("Share › Add to Home Screen › Add.") misses the page menu and View More on iOS 27 (invite email needs a `notify-invite` deploy).
- [ ] Merge `feat/web-app-page` to `main` (founder). Expect a menu-only touch in `landingContent.js` if `feat/data-flow` lands first. Vercel builds `dist/features/web-app.html` and serves it through the new rewrite; no Supabase migration, function or env change.
- [ ] After deploy: `curl -s https://www.gardnr.fit/features/web-app | grep '<title>'` shows the page title; the sitemap lists it; Search Console: request indexing.
- [ ] Analytics: `/features/web-app` pageviews and `cta_click` `feature-web-app` / `feature-web-app-end` / `feature-web-app-nav` appear in Vercel Analytics.

## Round 2 · 2026-12-05 · Engineer

Fixes for signoff.md round 1 (spec rev 2) and design-review.md F1/F2. Skills used: `gardnr-design` (design-system.md), `webapp-testing` patterns (Playwright against `npx vite preview --port 5314 --strictPort`, stopped after every run), `react-testing` style for the new tests. No Supabase, sandbox or seed started.

### What changed

1. **AC 26 / F1, one iPhone under 600 px** (`installFlow.css`, the `max-width: 599px` block). iPhone B now sits on top of A in the same grid cell, 280 px wide (`--ps: 0.67176`), hidden until step 4: as Add closes the sheet, B (the Home Screen) fades in over A, the icon lands, and on Open it the app opens to sign-in. No connector, no second phone. Stage 589 px, stepper 60, caption 80 (2-line clamp): **729 px** for phone + stepper + caption (budget 737). CSS only; the DOM is the same at every width, so the motion guards and sequencing tests are unchanged.
2. **AC 23, reduced motion under 600:** the one iPhone shows the Home Screen with the icon landed (B opaque, `.lp-w-open` held at 0). 600 px and up unchanged (A: Add sheet, connector drawn, B: sign-in).
3. **AC 30a / F2, captions:** step 2 "Open Safari’s menu, then tap Share." and step 3 "Tap View More, then Add to Home Screen." (the designer's words, PM-approved in signoff.md; marketing has not yet sent its own, see team-log). srSummary now names the menu and View More.
4. **The View More beat** (`installFrames.jsx` `.lp-w-peek`, beats in `installFlow.css`). Step 2 now ends on the share sheet as it opens (`ref-ios-share-sheet.png`): a floating card with the page header (title, gardnr.fit, Options ›) and the action row Copy, Add to Bookmarks, Add to Reading List, View More. Step 3, inside its 2,600 ms hold: View More pressed (200 ms), the card gives way to the expanded sheet rising to its lists (600 ms), Add to Home Screen lit (1,250 ms), the sheet swaps for the Add sheet (1,750-2,280 ms).
5. **AC 30b, the iPhone note:** after the imported `GUIDE.step2.ios` (kept verbatim), one unnumbered line on this page only: "No Share button? Tap the menu beside the address, then Share. Add to Home Screen may be under View More." (spec AC 30's example; marketing may replace). Steps keep their numbers 1-4 (`FeaturePage.jsx` `numbered()`). Claims-block entry cites `ref-ios-safari-menu.png`, `ref-ios-share-sheet.png`, `ref-ios-share-sheet-more.png`. No tap count anywhere (the copy test still bans "three taps").
6. **A2 taken:** the empty dock is 0.07 white (was 0.13). A1 (glass menu) not taken: the CSS budget is at its limit (below). A3 taken in part: the share sheet's header is drawn on the sheet as it opens; see deviation 11.

### Measured sizes (Playwright, rendered font size x scale)

| Tapped row | 390 x 844 | 375 x 812 | 1512 (unchanged) |
|---|---|---|---|
| Share (page menu) | 11.42 px | 11.42 px | 9.34 px |
| Add to Home Screen (sheet row) | 11.42 | 11.42 | 9.34 |
| Add sheet title / name / Add | 11.42 / 11.42 / 11.42 | 11.42 / 11.42 / 11.42 | 9.34 |
| "Email me a sign-in code instead" | 10.08 | 10.08 | 8.24 |
| View More label (13 pt iOS caption; the 43 px circle is what's pressed) | 8.73 | 8.73 | 7.15 |
| Home Screen icon label "Gardnr" | 8.06 | 8.06 | 6.60 |

Phone 280 x 588.3 at 390 and 375; phone + stepper + caption 729 px at both; `scrollWidth == clientWidth` at 390, 375 and 1512. At 375 x 812 with the 116 px nav, the block's last caption line falls ~33 px below the fold; at 390 x 844 it all fits under the nav (`web-app-*-390.png` are viewport shots).

### Test and build output

```
npm test -- --run
 Test Files  72 passed (72)
      Tests  1054 passed | 2 skipped (1056)

npm run build
dist/assets/FeaturePage-*.css   37.10 kB │ gzip:   8.00 kB
dist/assets/FeaturePage-*.js    62.00 kB │ gzip:  16.09 kB
dist/assets/index-*.js         389.64 kB │ gzip: 122.30 kB
✓ built
```

Sizes vs `main`: CSS +2.50 / 2.5 KB (at the limit), chunk JS +3.72 / 6 KB, entry +0.21 / 0.5 KB. No new image (the thumbnail is a CSS block, not `og.png`).

New/changed tests: View More is the peek's hit and Add to Home Screen the expanded sheet's, no image in the peek (`InstallFlow.test.jsx`); captions name the menu and View More, exactly one note, on iPhone, right after `GUIDE.step2.ios` (`tests/featurePagesSeo.test.js`); the iPhone list renders the note unnumbered and keeps 1-4 (`FeaturePage.test.jsx`).

### AC 27 screenshots

Before (`main` 79eaef7, `git archive` built in the scratchpad) vs after (branch), reduced motion so frames are deterministic, full page: `who-needs-you-today`, `weekly-report`, `switch` at 1512 and 390, `{slug}-{before,after}-{1512,390}.png`. **All six pairs byte-identical (`cmp`).** With round 1's check-ins pair, all four approved pages are covered.

Web-app, re-shot as viewport shots with the demo parked under the nav: `web-app-{share,viewmore,mid,add,landed,result,reduced}-{390,375,1512}.png`, plus `web-app-iphone-steps-390.png` (the note). Local only, like round 1.

### Deviations (round 2)

11. **The share sheet as it opens** is drawn without its app suggestions row (Apple and third-party icons), and its thumbnail is a plain dark tile: iOS shows a snapshot of the page there, not `og.png`, and a dark Today at 64 px reads as a dark tile. Its title is the landing's, which every app route carries (`usePageHead.js:9-10`).
12. **View More label renders 8.73 px at 390**, under the 10 px line. It is iOS's 13 pt caption under a 64 pt circle; the PM's list of tapped rows does not include it, and enlarging it would make the sheet unfaithful. Flagged for the PM.
13. **Captions are the designer's words**, used because the PM approved them in signoff.md and marketing has not sent replacements; same for the iPhone note (spec's example). Marketing to confirm (team-log).

### Go-live checklist (round 2 additions)

- [ ] Marketing confirms or replaces the step 2/3 captions and the iPhone note.
- [ ] PM: View More label at 8.73 px (deviation 12); 375 x 812 caption ~33 px below the fold.
- [ ] Real-phone pass adds: the iOS 27 share sheet as it opens and View More, compared with the demo.

## One phone at every width (founder, 2026-12-05)

Founder on the live page: "do we need another phone on the side to show that the app was installed? one phone is fine." **This supersedes the two-phone layout in ux.md §2 (STAGE row), §4.1 (>= 600 rows), §4.2 (the connector and the 0.72 acting-device dim) and the >= 600 reduced-motion frame in §9.** The under-600 behaviour (ux.md §4.1 "< 600", §4.3 "Under 600") is now the behaviour at every width.

### What changed

- **One iPhone, two layers** (`InstallFlow.jsx`): `<IPhone>` holds `SafariPhone` and, on top, `HomePhone` (`.lp-w-home`, `z-index: 4`: above Safari's sheets at 3, under the island and home indicator at 30; the opened app's 28 stays inside it). The Home Screen is `opacity: 0` until step 4, fades in at 600 ms (300 ms) as Add closes the sheet, the icon lands at 1,300 ms, and the result opens sign-in at 550 ms. Step sequence, holds (`HOLDS.install`) and beat timings are unchanged. Removed: the second `IPhone`, `.lp-w-link` and its `lpWDraw` keyframes, `data-act` and the `ACT` table, and the whole under-600 overlay block (now the base rule).
- **Sizes.** >= 1024: step list 280 beside the phone, 48 gap, the group centred; phone at the feature pages' duo scale **232 x 484** (stage 488). 600-1023: phone above the stepper and caption at the landing flows' scale **300 x 632** (`--ps 0.71756`, as `.lp-dev`). < 600: **280 x 588** as before (729 px with stepper and caption at 390).
- **Reduced motion** at every width: one iPhone on the Home Screen with the Gardnr icon landed (`.lp-w-open` held at 0). Picking step 1-3 under reduced motion now shows Safari (the Home Screen layer shows on steps 4 and the result only); before, under 600 it stayed on the Home Screen.
- Tap-to-pause, in-view autoplay, the motion guards (opacity/transform only) and the a11y tree are unchanged.

### Deviation

14. **The phone beside the list is 232 wide, not the landing flows' 300.** At 1512 x 982 the stage starts at y = 483 (hero copy unchanged). A 300 x 632 phone would end at 1,115, 133 px below the fold, which breaks the spec's one-screen budget. The 232 x 484 phone ends at 971, so the hero and the whole demo fit. 300 is used where the list sits under the phone (600-1023), since one-screen fit is not budgeted there.

### Measured (Playwright, `npx vite preview --port 5315`, stopped after the run)

| Width | Phone | Stage top / bottom | iPhones in stage | scrollWidth == clientWidth |
|---|---|---|---|---|
| 1512 x 982 | 232 x 484 | 483 / 971 | 1 | yes |
| 1024 x 768 | 232 x 484 | 411 / 899 | 1 | yes |
| 768 x 1024 | 300 x 629 | 500 / 1,132 | 1 | yes |
| 390 x 844 | 280 x 588 | 565 / 1,154 | 1 | yes |
| 375 x 812 | 280 x 588 | 565 / 1,154 | 1 | yes |

At 1512 the list (476-756) and the phone (804-1036) are centred as a group on the 756 midline.

### Tests and build

Tests: `InstallFlow.test.jsx` now asserts one iPhone, one island and one home indicator, the Safari and Home Screen layers inside it, no `.lp-w-link` and no `data-act`; the sequencing test drops the acting-phone checks. `FeaturePage.test.jsx` expects one aria-hidden screen. `installFlowLayers.test.js` adds: the Home Screen layer sits above Safari's sheet and peek and below the island and home indicator; the CSS has no `lp-w-link`, `lp-w-pa/pb` or `data-act`.

```
npm test -- --run
 Test Files  74 passed (74)
      Tests  1062 passed | 2 skipped (1064)
```
No flaky test (passed first time on both runs).

```
npm run build
dist/assets/FeaturePage-*.css   36.41 kB │ gzip:  7.92 kB   (main: 37.10 / 8.00)
dist/assets/FeaturePage-*.js    61.78 kB │ gzip: 16.05 kB   (main: 62.00 / 16.09)
✓ built
```
gzip -9 bytes: CSS 7,905 → 7,828 (−77), JS 15,919 → 15,882 (−37). The chunk shrank. The entry chunk only changed its hash.

### Screenshots (local only, `docs/features/*/screenshots/` is excluded)

`docs/features/web-app-page/screenshots/one-phone-{share,add,landed,result}-{1512,1024,768,390}.png` (steps 2, 3, 4 and the result, picked from the step list) and `one-phone-reduced-1512.png`. 1512 shots are the top of the page (the fold check); the others are scrolled to the demo.

### Go-live checklist (additions)

- [ ] Designer: fold this into ux.md §2/§4.1/§4.2/§9 (team-log).
- [ ] Real-phone pass: the Home Screen fade over Safari at Add on a real iPhone-width browser.
