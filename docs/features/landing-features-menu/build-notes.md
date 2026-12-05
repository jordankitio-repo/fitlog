# Landing: Features menu + flow graphics (build notes)

2026-12-04 · Engineer. Branch `feat/landing-features-menu`. Built from spec.md rev 1, ux.md rev 1 and copy.md as corrected by the PM rulings (spec.md §5). Skills loaded: `gardnr-design` (read `docs/design-system.md`). `hallmark` was not applied, because this job extends the existing landing and ux.md says the same. `frontend-design` was not loaded because ux.md already fixes every visual decision. Copy edits were kept to minimal trims of marketing's lines. Nothing was pushed, merged or deployed.

## What was built

- **Features menu** (`FeaturesMenu.jsx`): the nav's "Features" link is now a `<button aria-expanded aria-controls="lp-features-menu">` that opens a fixed-size panel. The panel is 960x300 at 1100px and wider, 560x520 from 769 to 1099px, and a full-width list with 48px rows at 768px and below.
  - The menu has 9 live items in 4 groups (Spot 2, See why 3, Act 2, Switch 2). Suggested meals stays in content with `gated: true` and is not rendered.
  - It opens on click, Enter, Space or ArrowDown, never on hover. Opening by keyboard focuses the first item. ArrowUp/ArrowDown wrap, and Home/End jump to the ends.
  - Escape closes it and returns focus to the button. An outside click or a scrim tap closes it without moving focus. Tabbing past the last item closes it and carries on to "Founding coaches".
  - Choosing an item scrolls to the target (instantly under reduced motion), pushes the hash and focuses the target heading. On phones, page scroll is locked while the menu is open. Crossing the 768 or 1100 breakpoint closes it.
  - Analytics: `features_menu_open` and `features_menu_item`.
- **Flow demos** (`FlowDemo.jsx`, `flowFrames.jsx`, `flowEngine.js`).
  - **Flow A** (`#how`, after the Problem band): ranked roster, then Hugo's record (Last logged, Compliance and Weight with a grey ↓, plus a 14-day calorie strip), then the roster with "Nudge" pressed and the toast "Nudge sent to Hugo Bennett.", then a result showing the in-app notice and "Email, if he gets nudge emails" with the subject "Time to log your day".
  - **Flow B** (`#switch`, before `#founding`): "Invite a list" with the pasted rows, then "Check the list" ("3 ready · 1 won't be sent", with Ben Ruiz shown as "Won't be sent: already invited"), then "Sending n of 3…" turning into "Invites sent" / "3 invites emailed.", then Maya's Today with the bars filling against the pasted targets.
  - **Layout by width:** at 1024px and wider, a connector line draws to a result card. Below that, the result is the phone's 4th frame and a 4th step row.
  - **Controls:** Pause/Play (`aria-pressed`). Clicking a step shows its frame and stops autoplay for the page view.
  - **Accessibility:** the device is `aria-hidden`, there is one `.lp-sr` summary per flow, and the active step carries `aria-current="step"`.
  - **Timing:** nothing starts until the flow is 35% in view. It pauses off screen and when the tab is hidden, and resumes at the same step. Only one `setTimeout` runs at a time. Only opacity and transform animate. The connector is a `scaleX` line, not an SVG dash.
  - **Reduced motion:** all steps show done, the final frame and the result card are shown, there is no Pause button, and clicks still switch frames.
- **More in Gardnr** rows (text only) under the three instruments: `#f-checkins`, `#f-trends`, `#f-prep`. The **history row** `#f-history` sits under Flow B. The instruments got the ids `#f-attention`, `#f-report` and `#f-grading`.
- **Sticky nav fix**: `.lp { overflow-x: clip }` replaces `hidden`. Before this, `hidden` made `.lp` a scroll container, so the "sticky" nav scrolled away on main. It is needed so menu jumps land below the nav and the menu stays reachable.

## Files touched

- `src/pages/Landing.jsx`, `src/pages/landingContent.js`, `src/pages/landing.css`
- `src/components/landing/FeaturesMenu.jsx`, `FlowDemo.jsx`, `flowFrames.jsx`, `flowEngine.js`, `icons.jsx`
- Tests: `src/components/landing/FeaturesMenu.test.jsx`, `FlowDemo.test.jsx`, `flowEngine.test.js`, `landingFeatures.test.jsx`
- This folder: `build-notes.md`, `team-log.md`

The uncommitted earlier draft (`#loop` section and per-item blocks) was discarded rather than reworked. A copy of it is in the session scratchpad only.

## Test and build output

- `npm test -- --run`: **Test Files 62 passed (62) · Tests 798 passed (798)**. Of these, 44 tests are new landing tests covering menu behaviour, flow sequencing, the rendered flows, every menu href resolving on the page, copy limits and the claims and colour-token greps.
- `npm run build`: passes.

| | main (f2951ea) | branch | delta | limit |
|---|---|---|---|---|
| JS gzip (`index-*.js`) | 106.60 KB | 113.21 KB | **+6.61 KB** | 11.5 KB |
| CSS gzip (`index-*.css`) | 19.79 KB | 22.75 KB | **+2.96 KB** | 6 KB |

No new dependency, image, font, video or GIF.

- **Lighthouse: NOT RUN.** `npx lighthouse` needed a package download, and the sandbox's permission check refused it. AC 29 is open until someone runs Lighthouse (mobile, `vite preview`) on main and on this branch and records both scores here.
- **Stand-in measurements** (Playwright, Chromium, `vite preview`, full-page scroll):
  - CLS was **0** at 375, 390, 768 and 1280.
  - Every width had `scrollWidth == clientWidth`, with the menu closed, with the menu open, and with each flow on screen.
  - At 375 and 390, no menu, step or Pause control measured under 44px.
- **Keyboard in a real browser:** hovering the button left it closed. Space opened it and focused "Who needs you today". ArrowDown moved to "Check-ins". Escape closed it and returned focus to the button. Enter, then End, then Tab closed it with focus on "Founding coaches".
- **Jumps** (all 9 targets at 1512 and 390): each focused the H2/H3, put the right hash in the URL, and left the heading top below the sticky nav.
- **Light vs dark:** menu-open screenshots with OS light and OS dark are byte-identical at 1512 and at 390. The grep test finds no `var(--color-*)` in any landing file.

## Screenshots

`docs/features/landing-features-menu/screenshots/` is local only: `.git/info/exclude` ignores `docs/features/*/screenshots/`.
- Menu open: `menu-open-{1512,390}-{dark,light}.png`
- After a jump: `menu-after-jump-{1512,390}-dark.png`
- Flow frames while playing: `flow-{a,b}-{step1,step2,step3,result}-{1512,390}-dark.png`
- Reduced motion: `flow-{a,b}-reduced-{1512,390}-{dark,light}.png`

## Deviations (minimal; owners please confirm)

1. **Three menu lines trimmed to fit 46 characters** (marketing). "Your client list, sorted by who needs you first." became "Your clients, sorted by who needs you first." "Every day graded against that client's target." became "Each day graded against that client's target." "Drafted from the week's logs. You edit and send." became "Drafted from their logs. You edit and send."
2. **Step details trimmed to fit 72 characters** (marketing):
   - A1 "…is at the top." became "…is on top."
   - A2 became "Each day is graded against his target. Grey days are where he stopped."
   - B1 became "Names and emails, or a CSV. Up to 50 at a time, with starting targets."
   - B2 became "Each row is checked first. Anyone who can't be invited says why."
3. **New words where copy.md had no slot or was overruled** (marketing): the Flow B result "Today shows your targets" (ruling 6), the result lines "In the app" and "Email, if he gets nudge emails" (ruling 4), the More sub-heading "More in Gardnr", and both `srSummary` texts. The Flow B lede reuses marketing's Switch lede.
4. **Dropped the panel footer** "Free while we're in early access". It was not in ux.md's layout, and the 960x300 panel has no room for it at two-line item heights. Items are 70px, not 64, so the one-liners fit 2 lines.
5. **Flow B paste has a header row** (`name,email,calories,…`). Without one, `parseInviteList` reads every non-email cell as part of the name (inviteList.js:60-70), so ux.md's headerless lines would not set targets in the real app. Sample names follow ux.md (Maya, Leo, Sam, Ben "already invited") rather than copy.md (Sam, Ava, Dan "already your client"), because Ava is already on Flow A's roster.
6. **Record stat labels** use app labels: "Last logged" and "Compliance" (CoachDashboard.jsx:706-707) and "Weight". ux.md's "Check-in: Not in" was dropped because it is not an app string.
7. **Step-list column is 320px**, not 280. At 280px the 72-character details clipped to an ellipsis. The total still fits 1040.
8. **Pause label "Pause animation" is 15 characters.** Spec AC 15 names it, so it takes precedence over ux.md's 14-character limit.
9. **Connector is a CSS `scaleX` line**, not an SVG `stroke-dashoffset`, so the build keeps AC 28 (only opacity and transform animate).
10. **Sticky-nav fix** in `landing.css` (above). It is outside the spec's list but inside the allowed files, and it changes pre-existing behaviour back to what the CSS comments intended.

## Round 2 (2026-12-04): fixes for signoff.md round 1 and design-review.md round 1

Skills loaded: `gardnr-design` (tokens and founder rules). Copy unchanged.

| Ask | Fix | Where |
|---|---|---|
| PM 1 / AC 28: three non-compositor transitions | The active-step tint now sits on `.lp-flow-step-btn::before` (absolute, `z-index: -1`, button `isolation: isolate`) and fades with `opacity`. The `background-color` transition is gone. The `color` transitions on `.lp-flow-step-name` and `.lp-fm-ico` are removed, so those colours change instantly. The reduced-motion and `.is-static` kill switches now cover `::before` too. New guard tests in `landingFeatures.test.jsx` ("motion is compositor-only in the new landing CSS") read `landing.css` from the FEATURES MENU block to the end and fail on any `transition`/`transition-property` naming something other than opacity, transform or none, and on any `@keyframes` that sets another property. I checked that the guard fails on an injected `transition: color` and an injected `background-color` keyframe, then removed both. In Chromium the step button's computed transition is `opacity, border-color, box-shadow`. The last two come from the app-wide `button` rule in `index.css` and never change between steps, so nothing but opacity animates on autoplay. | `landing.css` flow steps and menu icon, `landingFeatures.test.jsx` |
| PM 2 / AC 29: Lighthouse | **Still NOT RUN, blocked on the founder.** There is no local Lighthouse binary, and the `npx lighthouse` download was refused last round. I did not retry it. One of two things unblocks it: the founder approves that download, or someone runs Chrome DevTools > Lighthouse (Mobile, Performance) on `npx vite preview --port 5310` for main and for this branch. Fill in the table below. Stand-in for this round: Playwright CLS was **0** at 375, 390, 768 and 1280 across a full-page scroll. | below |
| PM 3 + Design F1: nav see-through on phone | `.lp-nav` background is now solid `var(--lp-bg)` at every width. `backdrop-filter` is removed because it does nothing on an opaque bar, which is the same call the app made for `.gnav` (index.css:1664). The menu panel and scrim are still `position: absolute` off the sticky nav, and with the menu open, all 9 jumps still land below the nav. The comment on the menu block is updated. Computed in Chromium: `rgb(7, 9, 8)`, `backdrop-filter: none`. | `landing.css` NAV |
| Design F2: Flow A result card cramped | The card is now 260x**320** (it was 300; the stage is 620 tall, so the size is still fixed). The tag gets `padding-top: 16px` above "SAMPLE DATA". The message heads ("In the app", "Email, if he gets nudge emails") change from mono caps to sentence-case 0.75rem/500 muted. That style fits the label on one line in the 260px card. In caps it wrapped. The words did not change. | `landing.css` `.lp-flow-card`, `.lp-m-msg-head` |
| Design F3: Flow B result frame on phone half empty | Only in the phone-frame version (`.lp-m-pad.is-fill`), each of the four rows now reads label, then the figure at 1.5rem/600 with "/ target" small, then an 8px bar. The rows sit 26px apart. The figures, labels and colours are unchanged, and the frame adds no new content. The bars now run to about 85% of the screen. The 260px result card on desktop keeps the compact rows. I tried a first pass that centred the bars vertically. It left a gap above and below, so I dropped it. | `landing.css` Flow B result, `FlowDemo.jsx` (adds `is-fill` to the result frame) |

**Lighthouse (AC 29), to fill in**

| | main (f2951ea) | this branch | pass rule |
|---|---|---|---|
| Performance (mobile) | not run | not run | branch >= main - 2 |
| CLS | not run | not run | 0.00 |

**Round 2 test and build output**
- `npx vitest run src/components/landing`: **Test Files 4 passed (4) · Tests 47 passed (47)**. That is 3 more than round 1, all from the compositor guard.
- `npm test -- --run`: **Test Files 62 passed (62) · Tests 801 passed (801)**
- `npm run build`: passes, `✓ built in 279ms`. Sizes: JS gz 113.21 KB (unchanged) and CSS gz 22.83 KB (+0.08 KB on round 1; +3.04 KB on main, inside the 6 KB limit).
- Playwright re-run on `vite preview :5310` (preview stopped afterwards):
  - No horizontal scroll and CLS 0 at 375, 390, 768 and 1280.
  - No control under 44px at 375, 390 and 768.
  - Keyboard behaviour is the same as round 1.
  - All 9 jumps are below the nav at 1512 and 390.
  - With reduced motion, both flows show 3 done steps, no Pause button and the card live.
  - Menu light and dark are still byte-identical.
  - No page errors.

**Round 2 screenshots** (all of round 1's set were retaken, plus the new ones)
- `nav-over-heading-390-dark.png` is new. It scrolls the "Switch in three steps." heading under the nav, and the nav is opaque.
- `flow-a-result-1512-dark.png` shows the F2 fix.
- `flow-b-result-390-dark.png`, `flow-b-reduced-390-{dark,light}.png` and `flow-b-reduced-768-dark.png` show F3.
- `menu-open-768-dark.png` and `flow-a-reduced-768-dark.png` are new and close design gap G1 at 768.
- `flow-a-step3-390-dark.png` and `menu-after-jump-390-dark.png` were retaken with the opaque nav.

**Round 2 deviations**
11. The message-head labels in Flow A's result change from mono caps to sentence case. This is a style change only (F2).
12. The Flow B result phone frame uses the stacked "label / big figure / bar" layout, not the compact rows. This is a style change only (F3).

## Founder follow-up (2026-12-04): tap the phone to pause, F4

**What changed**
- **No visible Pause/Play button.** It is gone from both flows, along with its CSS and the two icons only it used.
- **The phone is the control.** Tap or click the device mock to pause or play. It is a `div` with `role="button"` and `tabIndex=0`. Enter toggles on keydown. Space toggles on keyup, as a native button does, and its keydown is prevented so the page does not scroll. The accessible name is "Pause animation" or "Play animation" (`flows.pause` / `flows.play`) and changes with the state. The screen inside is `aria-hidden`, and so are the connector and result card. There is a 2px accent focus ring at `:focus-visible` that follows the phone's radius. A pointer cursor shows only under `@media (hover: hover)`. A press is `scale(0.99)`, which is transform only, so the compositor guard still passes. The whole mock is the target: 300x620 on desktop and 272x560 on phone.
- **Kept.** Autoplay runs only while the flow is 35% in view and the tab is visible. Reduced motion shows the final state, and there the phone is not a control (no role, not focusable, `aria-hidden`). Clicking a step jumps to that step and stops autoplay. A visitor's pause, from the phone or from a step, holds when the flow scrolls out and back in. The engine's `auto` flag only changes on visitor actions, and the in-view check only gates the timer.
- **F4 (Flow A result in the phone).** The phone result frame (`.lp-m-pad.is-balance`, below 1024 only) now centres the heading and the two message cards vertically. The cards are a size up: padding 18/16, title 1rem, sub 0.875rem. The strings are unchanged. At 390 and 768 the gaps are now 103px above the heading and 111px below the cards, on a 542px screen. Before, the cards sat at the top and about 45% of the screen was empty below them. This is the designer's "centre the heading and two cards" option. I first tried pinning the heading to the top and centring only the cards. It left a hole under the heading, and the email label wrapped at the bigger size, so I dropped it.

**Deviation**
13. No `aria-pressed`. The founder asked for "aria-pressed or equivalent state". The name already flips between "Pause animation" and "Play animation". Adding `aria-pressed` as well would make a screen reader say "Play animation, pressed", which is the ARIA anti-pattern of a toggle whose label changes (WAI-ARIA APG, button pattern). So the changing name is the state. Spec AC 15 has been reworded to match.

**Tests** (`FlowDemo.test.jsx`, run for both flows): no visible button and the phone is a named focusable control; a click pauses and plays and the name follows; Enter toggles, Space toggles on keyup and its keydown is prevented; a visitor pause holds across scrolling out and back in; a step click shows that frame, stops autoplay through an in-view change, and the phone then offers Play; under reduced motion the phone is not a control.
- `npx vitest run src/components/landing`: **Test Files 4 passed (4) · Tests 55 passed (55)**
- `npm test -- --run`: **Test Files 62 passed (62) · Tests 809 passed (809)**
- `npm run build`: passes, `✓ built in 289ms`. JS gz 113.23 KB, CSS gz 22.89 KB.

**Browser check** (Playwright Chromium on `npm run build` + `npx vite preview --port 5310 --strictPort`; the preview was stopped afterwards). At 1512 and 390: Tab reaches the phone with a `solid 2px rgb(34, 197, 94)` outline. Space pauses without scrolling. Enter plays. A click pauses. The cursor is `pointer`. After scrolling to the top, waiting and coming back, the flow is still paused on the same step. No page errors. Under reduced motion, both flows at 1512, 390 and 768 have no role, no tabindex and `aria-hidden="true"` on the phone.

**Screenshots retaken** (`screenshots/`)
- `flow-{a,b}-{step1,step2,step3,result}-{1512,390}-dark.png`, which are the playing flows with no button under the steps.
- `flow-{a,b}-reduced-{1512,390}-{dark,light}.png` and `flow-{a,b}-reduced-768-dark.png`.
- `flow-a-result-390-dark.png`, `flow-a-reduced-390-{dark,light}.png` and `flow-a-reduced-768-dark.png` show F4.
- `nav-over-heading-390-dark.png` now shows Flow B's stacked result rows. It is held at the result with reduced motion, so it is not a mid-transition capture.
- New: `flow-a-focus-1512-dark.png` (keyboard focus ring on the phone), and `flow-a-paused-{1512,390}-dark.png` (paused by a click, no visible label).

## Seen, not touched

- `vite.config.js` JSON-LD `offers.price: '19'` ships a price in structured data while billing is off. That file is outside this job's paths. Flagged to the PM in team-log.

## Go-live checklist (from spec.md / ux.md)

- [ ] Run Lighthouse (mobile, `vite preview`) on main and on this branch. Performance must be no more than 2 points lower and CLS must be 0.00. Record both scores here (AC 29).
- [ ] Designer review of the screenshot set (design-review.md), including the 768 and 1280 cells and the paused state.
- [ ] Marketing confirms the trimmed lines and the new words (Deviations 1-3).
- [ ] PM sign-off against the 35 acceptance criteria (signoff.md).
- [ ] Suggested meals stays gated until meal-plans launch.md §0 is met (prod live AND lawyer review). Flipping `gated` is a founder decision.
- [ ] Real-phone check (founder's end-of-work pass): menu open and scroll lock, both flows, tap the phone to pause and play (and that a scroll swipe starting on the phone does not toggle it), the reduced-motion setting.
- [ ] Founder says go-live. Merge to main and Vercel deploys it; nothing to migrate.

## AC 29 stand-in measurement (2026-12-04)

Lighthouse could not be downloaded (unapproved package), so the founder approved a stand-in: Playwright, Moto G4 profile, 4x CPU slowdown, 150 ms latency / 1.6 Mbps (Lighthouse's mobile settings), production builds via `vite preview`, median of 3 loads, scrolling through the flows.

| | FCP | LCP | TBT | CLS |
|---|---|---|---|---|
| main (current site) | 1.84 s | 2.78 s | 33 ms | 0.000 |
| this branch | 1.95 s | 2.82 s | 78 ms | 0.000 |

CLS stays 0. LCP is within 0.04 s; blocking time rises 45 ms (the flow step engine), still far under Lighthouse's 200 ms "good" line. Not a Lighthouse score, but the inputs the score is built from barely move.

## Post-launch fix (2026-12-04)

Branch `fix/landing-sw-update`. Found on the iOS simulator: Safari that had visited gardnr.fit before kept showing the previous landing (no Features menu) until Safari was killed.

**Cause.** `vite.config.js` registers the service worker with `registerType: 'prompt'` and no `skipWaiting`, and workbox serves the precached `/index.html` for every navigation (`navigateFallback`). A new deploy therefore installs as a *waiting* worker and never takes over until every tab on the origin closes; reloading just serves the old precached shell again. The only way forward was the "new version available" banner (`src/components/PWAUpdatePrompt.jsx`, mounted in `AppRoutes`, `src/App.jsx:341`). It does mount on `/` for signed-out visitors (Playwright on the old build showed it about 10 s after load, once the 76-file precache had downloaded), but it appears late, is easy to miss or dismiss, and a marketing visitor should never need it. It was not mounted at all on the legal pages (`PUBLIC_ROUTES` branch, `src/App.jsx:537`), which the worker also serves from cache.

**Fix.** `src/utils/swUpdate.js` (`decideSwUpdate`, unit-tested): signed in, or the native app, gets the banner as before; signed out takes the new build silently: it activates the waiting worker and reloads once. If a signed-out visitor has typed into a field (`/join`, `/login`) the reload waits for their next route change. A sessionStorage timestamp limits auto-reloads to one a minute; inside that window it shows the banner instead, so a worker that fails to take over cannot loop (and a 5 s fallback shows the banner if the reload never happens). `PWAUpdatePrompt` takes `signedIn` and is also mounted on the legal pages (unknown session there counts as signed in). The existing update checks (on load, every 30 min, on focus/visibility/online) are unchanged. The native app bundles its web files and does not use the worker; it is excluded explicitly anyway.

**Verified** (Playwright Chromium, `vite preview --port 5330`, persistent profile, phone viewport): load build A, rebuild as B, revisit. Before the fix: page stays on A, banner shows, a second visit still serves A. After the fix: the page reloads itself once onto B within the 12 s window, no banner, no further reloads. Preview stopped afterwards. Not checked in a browser: the signed-in banner (needs a session; covered by the unit tests) and the deferred-after-typing path. Real-phone Safari check is added to the founder's end-of-work pass.

**Flow A, the empty Calories row.** Intended, not a rendering gap. ux.md (Frame A2) specifies "Cells fill left to right, 40ms apart, from 0.4s into the frame", and `landing.css` `.lp-m-day` does exactly that (opacity 0 / scale 0.8 to 1, `transition-delay: calc(400ms + var(--i) * 40ms)`), so the label sits over an empty row for about 0.15 s after the 250 ms frame fade, and the last cell lands about 1.2 s in. All 14 cells render on every loop (the transition is driven by the `is-live` class toggle). No change made.

Tests: `npm test -- --run`: 66 files, 889 tests passed. `npm run build`: built, precache 76 entries.

Go-live checklist addition:
- [ ] Real-phone check: Safari that has visited gardnr.fit before picks up the new landing on its own after this deploys (the first visit after deploy still runs the old code, which has no auto-update; the fix applies from the deploy after this one, or on the next visit once this build is cached).
