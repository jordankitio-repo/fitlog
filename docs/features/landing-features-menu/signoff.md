# Landing: Features menu + flow graphics (sign-off)

## Round 2 · 2026-12-04 · PM

Branch `feat/landing-features-menu` at a47512f (a2bd519 fix + a47512f notes on top of round 1). I re-checked only what changed.

**Verdict: changes requested, on AC 29 only.** 34 of 35 criteria pass. AC 28 now passes and the nav bleed-through is fixed. AC 29 (Lighthouse) is still not run, and it cannot be run by the team: it needs the founder. There is no engineering work left. Once the founder records the two Lighthouse scores and they meet the bar, this is a pass with no further review round.

What I checked this round:
- `git show a2bd519`: 3 files (`landing.css`, `FlowDemo.jsx`, `landingFeatures.test.jsx`), all inside the allowed paths. `git diff main...HEAD --stat` is still 19 files, all allowed.
- `npx vitest run src/components/landing`, re-run: 4 files, 47 tests, all passing (44 + the 3 motion-guard tests).
- `npm run build`, re-run: built, JS `index` 113.21 KB gz (unchanged).
- Every `transition` line in `landing.css` from the FEATURES MENU block on (lines 630-985): each names only `opacity` or `transform`.
- The new screenshots `nav-over-heading-390-dark.png`, `flow-a-result-1512-dark.png`, `flow-b-result-390-dark.png`, plus the 768 set.

| # | Round 1 | Round 2 | Evidence |
|---|---|---|---|
| 28 | FAIL | **PASS** | The tint is on `.lp-flow-step-btn::before`, faded by `opacity` (`landing.css:737-743`). The `background-color` transition is gone. The `color` transitions on `.lp-flow-step-name` (`:752`) and `.lp-fm-ico` (`:658`) are removed. The reduced-motion and `.is-static` switches now cover `::before` (`:983`, `:985`). The guard tests "every transition names only opacity or transform" and "every keyframe set changes only opacity or transform" pass, and the engineer confirmed they fail when a colour transition is injected (build-notes Round 2). The `border-color`/`box-shadow` transitions inherited from the app-wide `button` rule in `index.css` do not fire on step changes, so they are accepted. |
| 29 | FAIL (not run) | **FAIL (not run, founder)** | No Lighthouse score exists yet. build-notes.md "Lighthouse (AC 29), to fill in" has an empty table. The stand-in is Playwright CLS 0 at 375, 390, 768 and 1280. It is useful but it is not the criterion. |
| all others | PASS | PASS | Unchanged by a2bd519, except AC 13, 19 and 20, which were re-checked below. |

Re-checked after the layout changes:
- **AC 13, 19 (Flow A result).** `flow-a-result-1512-dark.png`: the connector reaches the card. The card is 260x320 with "Nudge sent to Hugo Bennett.", "In the app" and "Email, if he gets nudge emails" each on one line, and SAMPLE DATA sits clear below. The words are unchanged. Sentence-case labels (deviation 11) are accepted. They read better and claim nothing new.
- **AC 20 (Flow B result).** `flow-b-result-390-dark.png`: Maya Ortiz, Today, with 1,840 / 2,000, 142 / 150 g, 188 / 200 g and 57 / 60 g. The figures and metric colours are the same as round 1. There is no grade colour and no new content. The frame is now filled. The stacked rows (deviation 12) are accepted.
- **Nav ask (round 1, ask 3).** `nav-over-heading-390-dark.png`: the heading is cut cleanly at the nav's bottom edge, and nothing shows through. `.lp-nav` is `background: var(--lp-bg)` with no `backdrop-filter` (`landing.css:166-171`), as in the app nav. The engineer re-checked all 9 menu jumps at 1512 and 390, and they still land below the nav. **Closed.**
- **AC 31.** The engineer re-ran the width checks: no sideways scroll at any width and no phone control under 44px.

### Still open

1. **AC 29, founder.** This is the only thing between this branch and a PASS. Option (b) in team-log ("PM to founder: Lighthouse for AC 29") is still my recommendation. Open Chrome DevTools, go to Lighthouse, choose Mobile and Performance, and run it against `npx vite preview --port 5310` once on `main` and once on this branch. Then paste both Performance scores and CLS into the build-notes table. It passes if this branch scores no more than 2 points below main and its CLS is 0.00. If it misses, it goes back to the engineer with the Lighthouse opportunities list. Option (a) is to approve the one `npx lighthouse` download so the engineer can run it.

### Nits (not blocking)

- In `nav-over-heading-390-dark.png`, the Flow B phone shows the compact rows with a gap above them, not the new stacked layout. It is probably a frame caught mid-change. `flow-b-result-390-dark.png` shows the settled result correctly. Designer to glance at it in their next pass.

---

## Round 1
Round 1 · 2026-12-04 · PM. Branch `feat/landing-features-menu` at 728c067 (8 commits on f2951ea). Checked against spec.md rev 1 §6.

**Verdict: changes requested.** 32 of 35 criteria pass. AC 28 fails on three colour transitions. AC 29 (Lighthouse) has not been run. One problem outside the criteria also blocks: since the nav became sticky, text scrolls visibly under it on phones. All three fixes are small. Nothing else needs rework.

What I checked:
- `git diff main...HEAD` (17 files, all inside the allowed paths)
- build-notes.md and team-log.md
- the landing tests, re-run: `npx vitest run src/components/landing` gave 4 files and 44 tests, all passing
- `npm run build`, re-run: JS 113.21 KB gz and CSS 22.76 KB gz
- the engineer's 30 screenshots
- one Playwright check of my own at 390 on `vite preview :5310` (server stopped afterwards; shot saved at `/private/tmp/claude-501/-Users-jordankitio-fitlog/1752aab4-e780-475a-b4f9-bdc21167b4f7/scratchpad/pm-nav-overlap-390.png`)
- a spot-check of every `// source:` line in `mock` against the app code

## Criteria

| # | Result | Evidence |
|---|---|---|
| 1 | PASS | `FeaturesMenu.jsx:141-146` is a `<button type="button" aria-expanded aria-controls={panelId}>`. Test "is a button with aria-expanded and aria-controls pointing at the panel". |
| 2 | PASS | `FeaturesMenu.jsx:101-108` handles Enter, Space and ArrowDown. There is no hover handler. Test "never opens on hover". The engineer's real-browser check is in build-notes "Keyboard in a real browser". |
| 3 | PASS | Escape: `FeaturesMenu.jsx:85`. Outside click and scrim: `:86`, `:153`. Tab-out: `:121-124`. Tests "Escape closes it and returns focus to the button", "an outside click closes it without moving focus" and "tabbing past the last item closes it". |
| 4 | PASS | `FeaturesMenu.jsx:76-79` (focus first item on keyboard open) and `:110-119`. Test "ArrowDown / ArrowUp move between items and wrap; Home and End jump". |
| 5 | PASS | `liveMenuGroups` in `landingContent.js` filters `gated`. Test "renders 9 live items in 4 groups (Spot 2, See why 3, Act 2, Switch 2); Suggested meals is not in the DOM". The targets match the §3 table (`landingContent.js` `featureMenu`). |
| 6 | PASS | `icons.jsx:32` sets `aria-hidden`. `landing.css:656` makes the icon muted with no tile. The line is hidden at ≤768 (`landing.css` phone block, `.lp-fm-line { display: none }`). Test "copy limits › menu" checks lines ≤ 46. Screenshot `menu-open-1512-dark.png`. |
| 7 | PASS | `FeaturesMenu.jsx:126-139`. Test "choosing an item closes it, puts the hash in the URL and focuses the target heading". The engineer checked all 9 jumps at 1512 and 390. I re-checked `#f-trends` at 390: heading top 170px, nav bottom 116px, hash `#f-trends`, focus on `f-trends-h`. Screenshots `menu-after-jump-{1512,390}-dark.png`. |
| 8 | PASS | Test "every menu href resolves to an element on the page". |
| 9 | PASS | `landing.css:637` (960x300), `:669` (560x520), `:673-683` (full width, 48px rows). Sizes are fixed in px, so a 10th item cannot resize the box. Act would hold 3 rows, the same as See why does now. |
| 10 | PASS | `menu-open-390-{dark,light}.png` show a single column of icon + name. The scroll lock is `FeaturesMenu.jsx:69` with `landing.css:615`. build-notes measured `scrollWidth == clientWidth` with the menu open. |
| 11 | PASS | `Landing.jsx` `#how` and `#switch` sections. Test "renders an ordered list of 3 steps plus the result, a hidden device and one summary". |
| 12 | PASS | `landing.css:735` tints the active step with no edge bar and no pill. Done steps show a check (`FlowDemo.jsx:108-112`). Test "waits until in view, then steps through with the matching frame, and loops". Screenshot `flow-b-step2-1512-dark.png`. |
| 13 | PASS | Connector and card at ≥1024: `landing.css:793-796`, connector `scaleX` at `:776-781`. At <1024 the result is the 4th frame and row (`landing.css:797-803`). Screenshots `flow-a-result-1512-dark.png` and `flow-a-result-390-dark.png`. |
| 14 | PASS | `flowEngine.js` `HOLDS` gives 11.4s and 11.6s. Test "loops in about 11.4s (Flow A) and 11.6s (Flow B), within a second". |
| 15 | PASS | `FlowDemo.jsx:123-133` (`aria-pressed`, "Pause animation"/"Play animation"). Test "clicking a step shows it and stops autoplay; the button then offers Play". |
| 16 | PASS | Stage `aria-hidden` at `FlowDemo.jsx:136`. One `.lp-sr` summary at `:122`, both under 300 characters (copy-limits test). `<ol>` with `aria-current="step"` at `:105`. |
| 17 | PASS | Every app string in `mock` carries `// source:`. I spot-checked these against the code and they match: CoachDashboard.jsx:376 and :867, NotificationCenter.jsx:210, nudgeEmail.ts:57, InviteListSheet.jsx:149-150, :177, :185, :207, :220, :228 and :237, BLOCKED `duplicate-pending`, attentionLevel.js:66-70. The "Sample data" tag is at `FlowDemo.jsx:139` and `:159`. Small nit: the CoachDashboard cites omit the `pages/` folder. |
| 18 | PASS | Status is plain coloured text (`landing.css:833-835`). The weight change is a grey ↓ 1.2 (`flow-a-step2-390-dark.png`). No sentence appears in any mock card. |
| 19 | PASS | `flow-a-step{1,2,3}-1512-dark.png` and `flow-a-result-1512-dark.png`. Hugo is on top with "6 days no log". The record has stats and a 14-day grid. "Nudge" is pressed and the toast reads "Nudge sent to Hugo Bennett.". The result card shows the in-app notice and "Email, if he gets nudge emails" (ruling 4). |
| 20 | PASS | `flow-b-step{1,2,3}-1512-dark.png` and `flow-b-result-*`. The check step shows "3 ready · 1 won't be sent" and Ben Ruiz with "Won't be sent: already invited" (app format at InviteListSheet.jsx:203). Sending turns into "Invites sent". The result is Maya's Today against the pasted targets, with no grade colour (ruling 6). |
| 21 | PASS | `landingContent.js` verified-claims block (job #8 section) plus a `// fact:` on every new line. |
| 22 | PASS | Test "no price, trial, card, offline, push, app store, meal plans or competitor names". My own grep of the `+` lines in `src/` found only code (`pushState`, `observers.push`) and test regexes. The hero's existing "No card required" is outside this job (spec §4). |
| 23 | PASS | Test "no em dashes in the new copy". A U+2014 grep of the added lines finds only the test's own regex. |
| 24 | PASS | Test "nudge copy never promises the email; history says the client imports; Flow B does not say graded". The trends copy claims only the record's charts and measurements (`more.items[1]`). |
| 25 | PASS | Tests "copy limits › menu / flows / more rows and history". |
| 26 | PASS | Test "reduced motion: final state, all steps done, no Pause button, clicks still switch". The `.is-static` kill switch is at `landing.css:963-966`. Screenshots `flow-{a,b}-reduced-{1512,390}-{dark,light}.png`. |
| 27 | PASS | `FlowDemo.jsx:78` (`useInView(0.35)`) and `nextDelay` gating. Tests "does not run before it is in view, off screen, or with the tab hidden", "pauses off screen and resumes at the same step" and "resumes at the step it was on". |
| 28 | **FAIL** | The timer side passes: one `setTimeout`, cleared on change and unmount, with no interval, no rAF loop and no new dependency or asset. But three properties other than `opacity` and `transform` are animated. `landing.css:733` transitions `background-color` on `.lp-flow-step-btn` and `:744` transitions `color` on `.lp-flow-step-name`, and both fire on every autoplay step change. `:656` transitions `color` on `.lp-fm-ico`. |
| 29 | **FAIL (not run)** | Lighthouse was not run because the sandbox refused the `npx lighthouse` download (build-notes). The stand-in measurement is Playwright CLS 0 at 375, 390, 768 and 1280. That is useful, but it is not the criterion. |
| 30 | PASS | +6.61 KB JS gz (limit 11.5) and +2.96 KB CSS gz (limit 6), recorded in build-notes. My re-run of the build gives the same branch totals (113.21 / 22.76). |
| 31 | PASS | The 390 shots show 16px gutters. build-notes measured `scrollWidth == clientWidth` at 375 and 390 with the menu closed, the menu open and each flow on screen, and no control under 44px. My 390 check also gave `scrollWidth` 390 = `clientWidth` 390. |
| 32 | PASS | `menu-open-*-light` and `-dark` are byte-identical (build-notes). Test "no app colour tokens (var(--color-*)) in any landing file". |
| 33 | PASS | All required shots are in `screenshots/` (30 files). They are local only, because `.git/info/exclude` ignores the folder. |
| 34 | PASS | `git diff main...HEAD --stat` lists only allowed paths. The build and the landing tests pass (re-run above). |
| 35 | PASS | Test "has the two flow sections and no per-item #loop section". |

## Sent back (round 2 asks)

1. **AC 28, engineer.** Animate the active-step tint through opacity. Put the tint on a `::before` of `.lp-flow-step-btn` and fade its `opacity`, and remove the `background-color` transition at `landing.css:733`. Remove the `color` transitions at `:744` and `:656` and let the colour change instantly. Add a test or grep that fails if any `transition`/`animation` in the new landing CSS names a property other than opacity or transform.
2. **AC 29, founder (blocked on permission), then engineer.** Lighthouse needs either a one-time approval of the `npx lighthouse` download or a run in Chrome DevTools' Lighthouse panel, which needs no download. Run it in mobile mode on `vite preview` for both `main` and this branch, on the same machine, and record both Performance scores and CLS in build-notes.md. Pass: no more than 2 points below main, and CLS 0.00 from the new parts. My recommendation is the DevTools panel. The question is logged in team-log.
3. **Nav bleed-through, engineer (blocking, outside the ACs).** Making the nav sticky (7e040f0) is right, but on main it never sat over content, and now it does. At 390 the flow headings are readable through the nav and run into "Features / Founding coaches / FAQ". Evidence: `flow-a-step2-390-dark.png`, `flow-b-reduced-390-light.png`, and my `pm-nav-overlap-390.png`. Chromium also reports `backdrop-filter: none` for `.lp-nav`, so the blur at `landing.css:169` is not applying. Make `.lp-nav` an opaque background at all widths, matching the app's own precedent at `src/index.css:1664` ("Solid (not translucent)"). Re-shoot one 390 frame with a heading scrolled under the nav.

## Accepted deviations (build-notes "Deviations")

- 1-3, copy trims and new words: accepted on scope and claims. Every line is true to the code and within the limits. Marketing still owns the wording and can replace any of it within the same limits. That review does not block sign-off.
- 4, panel footer "Free while we're in early access" dropped: accepted. The hero already says it, and the panel is for navigation.
- 5, Flow B header row: accepted. It is what the real parser needs, so the mock stays honest.
- 6, record stat labels from the app: accepted.
- 7, 9, 10 (step column 320px, `scaleX` connector, sticky fix): accepted. See ask 3 for the sticky fix's side effect.
- 8, "Pause animation" at 15 characters: accepted. The spec named it.

## For the designer (design-review.md, not blocking this sign-off)

- At 390 the record frame truncates the app labels to "LAST LOGG…" and "COMPLIA…" (`flow-a-step2-390-dark.png`). Either drop a column or shorten it with a tighter type step.
- In the record and Today frames, the lower half of the phone is empty (`flow-a-step2-390-dark.png`, `flow-b-reduced-390-light.png`). Check whether the 560/620px device height can shrink or the frames can sit lower.

## Outside this job

- `vite.config.js` JSON-LD `offers.price: '19'` (engineer's flag). It shows a price in search results while billing is off, which breaks a founder rule. Ruling: fix it as its own small change on its own branch, not on this one. The founder decides when it ships. The ruling is logged in team-log.
