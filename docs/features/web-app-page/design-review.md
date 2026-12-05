# Web app page: design review

## Round 2 · 2026-12-05 · Designer

Branch `feat/web-app-page` at 25cd213 (worktree `/Users/jordankitio/fitlog-web-app-page`). I re-checked only what changed since round 1 (7c4985f, dac50b9) and the matrix frames round 1 still owed.

**Evidence.** I opened all 22 round-2 PNGs in `screenshots/`: share, viewmore, mid, add, landed, result and reduced at 390, 375 and 1512, plus `web-app-iphone-steps-390.png`. I compared them with `reference/ref-ios-share-sheet.png` and `-more.png`. I also ran `cmp` on the 8 before/after pairs, and all are byte-identical.

For the frames round 1 owed, I ran `npm run build` and `npx vite preview --port 5314 --strictPort`, ran one Playwright pass, then stopped the preview (port 5314 is free). That pass saved 8 `r2-*.png` shots in `screenshots/`: 768, 1024 and 1280, each animated and with reduced motion, plus the paused state and `#install` after the client link. It also ran a hit-test on iPhone B's Dynamic Island and home indicator. Supabase, sandboxes and seeds were not started. Screenshots stay local only (`.git/info/exclude`).

Skills used: `gardnr-design` (`docs/design-system.md`), `webapp-testing` pattern for the Playwright pass, and `frontend-a11y` checks folded into the table below.

**Verdict: changes requested, one line.** F1 and F2 are fixed, and both are fixed well. A new FAIL breaks the founder's device rule: in the opened app frame, iPhone B loses its Dynamic Island and home indicator. Round 1 missed this, and it is my miss. The fix is one value.

### R2-F1. The opened app covers iPhone B's Dynamic Island and home indicator (FAIL)

Evidence:
- `installFlow.css:144`: `.lp-w-open { z-index: 31 }`. The island and home indicator are `z-index: 30` (`mockKit.css:39-40`).
- `web-app-result-1512.png`, `-result-390.png`, `-result-375.png`, `-reduced-1512.png`, `r2-w1024-reduce.png`: phone B shows the sign-in screen with no island and no home indicator. Phone A beside it has both.
- Hit-test with reduced motion at 1512: the element at the island's centre is `.lp-ios-status` and the one at the home indicator is `.lp-w-signin`. Both cover the hardware layer.

A standalone web app on a real iPhone still shows both. This is the "faithful iPhone (status bar, Dynamic Island, home indicator)" rule. The frame is the one moment the demo exists for, and it is also the reduced-motion frame at 600 px and up.

**Ask (engineer):** set `.lp-w-open` to `z-index: 29`. It stays above the Home Screen's own status bar (also 29, earlier in the DOM) and below the island and home indicator. The CSS cost is zero bytes. On the sign-in screen's `--k-bg` #0a0a0a the island will be faint, which is how it looks on the device. Add `expect` lines to `InstallFlow.test.jsx` that pin the order: open layer below 30. Then re-shoot `result` and `reduced` at 1512, 390 and 375.

### Round 1 findings re-checked

| Item | Verdict | Evidence |
|---|---|---|
| F1 / AC 26: one iPhone under 600 px; the step and the acting phone share a screen | PASS | `installFlow.css:255-268`; `web-app-share/viewmore/mid/add/landed/result-390.png`. Phone 280 x 588, and the stepper and step name sit right under it at 390 and 375. The icon lands on the phone the visitor is watching (`landed-390`). The Add sheet closes onto the Home Screen, as on iOS. |
| AC 26: tapped rows 10 px or larger | PASS | Engineer's numbers: 11.42 px for the rows and 10.08 px for "Email me a sign-in code instead" at 390 and 375. Legible in `mid-390`, `add-390` and `result-390`. |
| AC 23: reduced motion under 600 shows the Home Screen with the icon landed | PASS | `web-app-reduced-390.png`, `-375.png`; `installFlow.css:263-264`. |
| AC 23: reduced motion at 600 and up | PASS except R2-F1 | `web-app-reduced-1512.png`, `r2-w768-reduce.png`, `r2-w1024-reduce.png`, `r2-w1280-reduce.png`. |
| F2 / AC 30: captions match iOS 27.1 | PASS | `featurePagesContent.js:245-246`. "Open Safari’s menu, then tap Share." matches the step 2 end frame (`share-390`, `share-1512`). "Tap View More, then Add to Home Screen." matches step 3: View More (`viewmore-*`), then the expanded lists with Add to Home Screen lit (`mid-*`). Both are 60 characters or fewer, with no em dash and no tap count. Marketing may still replace the words. |
| AC 30: page-only iPhone note after the imported step | PASS | `featurePagesContent.js:265`; `web-app-iphone-steps-390.png`, `r2-install-after-link-390.png`. Unnumbered and indented to the text column, so the four imported steps keep numbers 1 to 4. "may be under" is a fair hedge. |
| Share sheet as it first opens (A3 in part): title, gardnr.fit, Options, action row ending in View More | PASS | `web-app-share-1512.png` against `ref-ios-share-sheet.png`: strings, order, the Options pill and the action row match. Leaving out the app-icon row (Apple and third-party art) is correct. |
| A2: empty dock 0.07 | PASS | `installFlow.css:143`; `landed-1512`, `landed-390`. Now a faint glass shape, no longer the brightest thing on phone B. |
| A1: glass page menu | Skipped, accepted | The CSS is at budget (+2.50 / 2.5 KB). The menu beat is not re-shot this round. Back to the backlog with A5. |
| AC 27: before/after on the other four pages | PASS | All 8 pairs are byte-identical (my `cmp`): who-needs-you-today, weekly-report, switch and check-ins, at 1512 and 390. |
| AC 28: no landing-flow files touched | PASS | `git diff 10e8cfc..HEAD --stat`: 9 files, none of them `FlowDemo.jsx`, `flowFrames.jsx` or `landing.css`. |

### Engineer's open decisions: design rulings

- **View More label at 8.73 px.** Accepted. It is iOS's own 13 pt caption. The tap target is the 54 px circle with the chevron, and the step 3 caption names "View More" in full at body size. Enlarging it would make the sheet less believable.
- **At 375 x 812 the caption sits about 33 px below the fold.** Accepted, with the reason recorded. The PM's 737 px budget assumed a shorter nav, but the phone nav is sticky and 116 px tall (`landing.css:167`). That leaves 728 px at 390 x 844, where everything fits within 1 px (`landed-390`: the second caption line touches the bottom edge, which a few px of scroll clears). At 375 x 812 (696 px) the phone, the stepper and the step name share the screen, and only the one-sentence caption needs a short scroll. Fitting it would mean a smaller phone, which pushes "Email me a sign-in code instead" under the 10 px floor. Of the two, I take the 10 px floor. That is F1's real goal: the step and the phone acting it are seen together.
- **Header thumbnail is a plain dark tile.** Accepted for now as A5 below. iOS shows a snapshot of the page there, so a tile is honest but reads a little like a missing image.
- **The sheet's row of app icons is not drawn.** Correct; never draw Apple or third-party artwork.

### Polish (advisory, not blocking)

- **A5. The share sheet as it opens.** `installFlow.css:85-90`; `share-390`. (a) The 64 px header tile (`--k-bg`) is black on a grey sheet and reads as an empty image. A 64 px crop of the Today screen's top, or our `og.png` scaled, would read as the page snapshot iOS shows. (b) At `rgba(58,58,62,0.96)` the page's "Nothing logged yet today" ghosts through the sheet, sharp and unblurred, which looks like a render glitch, not glass. Go to 1.0 (costs nothing), or add the blur from A1 when there is budget. Engineer's call. If budget is tight, (b) first.

### Matrix: state x width (always dark, so one theme; data is fixed demo content)

| State | 375 | 390 | 768 | 1024 | 1280 | 1512 |
|---|---|---|---|---|---|---|
| Step 2 Share (peek sheet) | PASS `share-375` | PASS `share-390` | (same CSS as 1024) | n/a | n/a | PASS `share-1512` |
| Step 3 View More, then lists | PASS `viewmore/mid-375` | PASS `viewmore/mid-390` | | | | PASS `viewmore/mid-1512` |
| Add sheet | PASS `add-375` | PASS `add-390` | | | | PASS `add-1512` |
| Icon landed | PASS `landed-375` | PASS `landed-390` | PASS `r2-w768-no-preference` | | PASS `r2-w1280-no-preference` | PASS `landed-1512` |
| Opened app (sign-in) | **FAIL** R2-F1 `result-375` | **FAIL** R2-F1 `result-390` | | | | **FAIL** R2-F1 `result-1512` |
| Reduced motion | PASS `reduced-375` | PASS `reduced-390` | FAIL R2-F1 `r2-w768-reduce` | FAIL R2-F1 `r2-w1024-reduce` | FAIL R2-F1 `r2-w1280-reduce` | FAIL R2-F1 `reduced-1512` |
| Animated, mid-loop | | | PASS `r2-w768-no-preference`: two phones, stepper below, no sideways scroll (768 = 768) | PASS `r2-w1024-no-preference`: list left of phones | PASS `r2-w1280-no-preference` | PASS |
| Paused: focus ring, label | | | | | | PASS `r2-paused-1512`: 2 px accent ring, `aria-label` "Play animation", focus kept on the stage |
| Client link, then `#install` | | PASS `r2-install-after-link-390`: the h2 lands at 139 px, under the 116 px nav, and has focus | | | | (round 1) |
| Sideways scroll | none | none | none | none | none | none |

Blank cells use the same CSS rules as a neighbouring shot that passed: under 600, 600 to 1023, and 1024 and up. Light vs dark is n/a because the landing is always dark (`.lp` scope) and this page adds no theme rules.

### Brand, device and claims (changed frames only)

| Check | Verdict | Evidence |
|---|---|---|
| Real logo only, no leaf stand-in | PASS | `apple-touch-icon.png` on the Home Screen and Add sheet; mockKit `Logo` on sign-in. |
| Faithful iPhone | **FAIL** on the opened-app frame only (R2-F1); PASS on every other frame | All other shots show the status bar, island and home indicator. |
| iOS believability: peek sheet, expanded sheet, Add sheet | PASS (A5 advisory) | Against `ref-ios-share-sheet.png`, `-more.png`, `ref-ios-add-sheet.png`. |
| No em dash, no banned claims, no tap count | PASS | `featurePagesContent.js:245-246, 265`. |
| Calm: one acting phone under 600, nothing brighter than the step it shows | PASS | `*-390`, `*-375`. |

### Hand-off

- **Engineer:** R2-F1 (`.lp-w-open` z-index 31 to 29, a test pinning the order, re-shoot result and reduced at 1512, 390 and 375). A5 at your discretion.
- **PM:** two design rulings above (View More 8.73 px; the 375 caption fold). Both are accepted by design. No AC change asked beyond correcting the 737 px figure to 728.
- **Marketing:** confirm or replace the two captions and the iPhone note (open in team-log).
- **Founder real-phone list (unchanged, plus one):** on a real iPhone, check that the installed Gardnr shows the island over the sign-in screen, as R2-F1 assumes.

---

## Round 1 · 2026-12-05 · Designer

Branch `feat/web-app-page` at e0aeefa (worktree `/Users/jordankitio/fitlog-web-app-page`). Page `/features/web-app`.

Judged against `ux.md` rev 1, `docs/design-system.md` (read in full via `gardnr-design`), the founder's brand and device rules, the iOS 27.1 references in `reference/`, and calm aesthetics. Evidence: the 23 PNGs in `screenshots/` (all opened), the code at the lines cited, and a byte compare of the check-ins before/after shots. No app was started for this review.

Skills used: `gardnr-design`. `frontend-a11y` checks are folded into §5 from the code; no new Playwright run.

**Verdict: changes requested.** The desktop page is right: faithful, calm, on budget, above the fold at 1512. One blocking failure at phone width, one words fix for marketing, three small polish items.

---

### 1. Blocking

#### F1. Under 600 px the visitor can't see the step and the phone acting it at the same time (FAIL)

Evidence: `installFlow.css:229-233` (stage 992 tall, two stacked iPhones); `web-app-mid-390.png`, `web-app-result-390.png`, `web-app-reduced-390.png` (each 1,161 CSS px tall).

At 390 x 844 the viewport under the nav is about 737 px. The stage is 992 tall and the stepper and caption sit under **both** phones, about 1,035 px below the top of phone A. So:
- While phone A acts steps 1 to 3 (Share, the sheet, Add to Home Screen), the step label and caption are a screen below it. The words and the picture never share a screen.
- In step 4 the icon lands on phone B, which is off screen for anyone still watching phone A. The one moment the demo exists for happens out of sight.
- For four of five steps, phone B is a full screen of empty wallpaper (`web-app-mid-390.png`): about 480 px of dead dark space in the middle of the page.
- Budget: ux.md §2 allows 488 for the stage at 390/375. 992 is double, and the page total goes over 3,700.

The phone is where clients arrive (ux.md §1, the client flow). On that width the demo is weakest.

The engineer built spec AC 26 as written, which was correct: spec wins until the PM rules. **Ask (to PM, already open in team-log):** rule on AC 26. Design's fix is ux.md §4.1/§4.3: one iPhone under 600 px, doing all four steps, with Add closing onto the Home Screen (which is what iOS does). Then the stepper and caption sit right under it: 488 + 148 = 636, which fits one screen. Reduced motion under 600 then shows the Home Screen with the icon landed (ux.md §9). The engineer estimates this as CSS plus one frame swap.

If the PM holds the stacked layout, the minimum fix is to move the stepper and caption **between** the two phones, under phone A. Then the label and the acting phone share a screen for steps 1 to 3. The icon landing would still be off screen.

### 2. Required, owned by marketing (words)

#### F2. The step 2 and 3 captions describe an older iOS than the frames show (FAIL)

Evidence: `featurePagesContent.js:233-234`; `reference/ref-ios-safari.png`, `ref-ios-safari-menu.png`, `ref-ios-share-sheet.png`, `ref-ios-share-sheet-more.png`; `web-app-menu-vs-ref.png`.

The frames are faithful to iOS 27.1. Step 2 presses Safari's page menu and then Share inside it. The captions are not:
- Step 2, "Tap the Share button." On iOS 27.1 there is no Share button in Safari's bar. A client who reads the caption and looks at their own Safari won't find one.
- Step 3, "Pick it from the list." In the real sheet, Add to Home Screen is behind "View More". The demo skips that tap: deviation 6 draws the sheet already open at its lists.

Neither line is false, but on the iOS a client has today both leave them stuck. This is the same gap as `GUIDE.step2.ios` (`setupGuideCopy.js:33`), which this page imports for the iPhone block. That line is approved job #7 copy and out of scope here; the follow-up is already in team-log.

**Ask (to marketing):** reword the two captions, each <= 60 chars, for example "Open Safari's menu, then tap Share." and "Tap View More, then Add to Home Screen.". The current frames already match the first. If the second is used, the engineer adds one beat to step 3: the sheet opens at its default height, View More is pressed, and the sheet expands. That fits inside the 2,600 ms hold.

### 3. Polish (advisory, not blocking)

- **A1. The page menu is solid; iOS 27's is glass.** `installFlow.css:74-78`, `web-app-menu-vs-ref.png`. The real menu is translucent with a heavy blur, so the page shows through as colour. The mock is an opaque grey slab. Add `backdrop-filter: blur(24px) saturate(1.4)` and drop the fill to about 0.78. It's cheap, and it is the one frame where the mock reads as drawn rather than captured.
- **A2. The empty dock reads as a grey slab.** `installFrames.jsx:158`, `installFlow.css:125`; `web-app-top-1512.png`, `web-app-landed-1512.png`. At 0.13 white on a dark wallpaper, and dimmed to 0.72 while phone A acts, the dock is the brightest shape on phone B. iOS's empty dock is a faint glass. Lower it to 0.07 and keep the 1 px highlight.
- **A3. The share sheet's top-left is empty.** `installFrames.jsx:100-102`, `installFlow.css:92`; `web-app-mid-1512.png`. With the header left out, the close button floats over 62 px of nothing. The real sheet's header is the page's own OG image, its title, `gardnr.fit` and "Options" (`ref-ios-share-sheet-more.png`). All of it is ours, so drawing it adds no Apple or third-party artwork and makes the frame read as the real sheet. The app-icon row stays undrawn, as now.

---

### 4. PASS by area

| Area | Verdict | Evidence |
|---|---|---|
| Real logo only, no leaf stand-in | PASS | Home Screen and Add-sheet icon are `apple-touch-icon.png` (`installFrames.jsx:58-61`); sign-in uses mockKit `Logo` (`installFrames.jsx:130-135`); the app header in Safari is mockKit `AppScreen`. Matches `ref-ios-add-sheet.png` and `ref-ios-home-screen.png`. |
| Faithful iPhone (status bar with time, signal, Wi-Fi, battery; Dynamic Island; home indicator) | PASS | All shots; mockKit `IPhone`. No lone 9:41. |
| Safari bar (iOS 27 floating: back, menu + URL + reload, tabs) | PASS | `installFrames.jsx:64-76` vs `ref-ios-safari.png`. |
| Share sheet lists (Add Bookmark to, Favorites, Find on Page, Add to Home Screen / Markup, Print, Open in Safari; Copy, Bookmarks, Reading List, View Less) | PASS (see A3) | `web-app-mid-1512.png` vs `ref-ios-share-sheet-more.png`: strings, order and grouping match. |
| Add to Home Screen sheet (close, title, blue Add, icon, name, URL, "Open as Web App" on, footnote) | PASS | `web-app-add-1512.png` vs `ref-ios-add-sheet.png` / `-light.png`. No keyboard, which is acceptable: it is the sheet before the name field is focused. |
| Home Screen (icon in slot 1, "Gardnr" label, Search pill) | PASS (see A2) | `web-app-landed-1512.png`. No Apple app icons drawn; plain dark wallpaper. |
| Opened app is the real sign-in | PASS | `web-app-result-1512.png` vs `ref-standalone-signin.png`: Logo, "Sign in", Email, Password with eye, Sign in, Forgot password?, "Email me a sign-in code instead", Sign up, Terms · Privacy. |
| Honest sequence (signed in to Safari, then sign-in again from the icon) | PASS | Matches `App.jsx:210-240` and the guide's "sign in once more". |
| Status as plain text, no pill or dot | PASS (n/a) | No status on the page. |
| No left-edge bar, no emoji, one forward mark | PASS | The active step is a uniform tint (approved duo pattern); the client link uses `chevronRight` (`FeaturePage.jsx:139`). |
| No em dash in UI copy | PASS | `grep "—"` over the page's source returns comments only. |
| Banned claims (offline, push, app store, price, trial, live, instant) | PASS | `featurePagesContent.js:211-282`; claims block `:61-84`. |
| Hero at 1512 x 982: H1 2 lines, subhead 2, note and client link 1 each, whole stage above the fold | PASS | `web-app-top-1512.png` (stage bottom at y 970 of 982). `installFlow.css:11` (40 top). |
| Hero at 390: H1, subhead, Start free and client link in the first screen | PASS | `web-app-top-390.png`. |
| Step list beside the phones at >= 1024, fixed 48 rows, caption fixed 72 | PASS | `installFlow.css:23-29`; no reflow across `top`, `mid`, `add`, `landed`, `result` 1512 shots. |
| Result row shows a check before it's reached | PASS | `InstallFlow.jsx:51`, the same as approved `DuoFlow.jsx:104`. Consistent with the four pages. |
| Acting phone at 1, other at 0.72; connector draws on Add and stays | PASS | `web-app-landed-1512.png`, `web-app-result-1512.png`. |
| Reduced motion >= 600 (A: Add sheet, connector drawn, B: sign-in, not a control) | PASS | `web-app-reduced-1512.png`; `installFlow.css:181-187`. |
| Reduced motion < 600 | FAIL (follows F1) | `web-app-reduced-390.png` shows two stacked phones, 1,161 px tall. |
| Install section: three columns >= 1024, one column < 768, h3 + glyph + `<ol>`, iPhone/Android imported from `setupGuideCopy.js` | PASS | `web-app-install-1512.png`, `web-app-install-390.png`; `featurePagesContent.js:244-262`. Computer line has dated Chrome/Edge sources (`:61-66`). |
| Four facts: 2 x 2 >= 768, hairlines < 768, no card, tint or edge | PASS | `web-app-facts-1512.png`, `web-app-facts-390.png`. The update fact quotes the real bar text, and no bar is drawn. |
| Features menu: "Web app" last in Switch, `phone` glyph, accent on current page, desktop panel height unchanged | PASS | `web-app-menu-1512.png`, `-900`, `-390`; `landingContent.js:452-453`. |
| Four approved pages unchanged | PASS | `check-ins-before/after-1512.png` and `-390.png` are byte-identical. |
| Always dark | PASS | `.lp` scope; the page adds no theme rules. |
| Size budget: CSS +2.24 / 2.5 KB, JS +3.45 / 6 KB | PASS | build-notes.md. |
| Size budget: stage 488 at 390/375 | FAIL | F1. |

### 5. Accessibility (from code)

| Check | Verdict | Evidence |
|---|---|---|
| Stage is the one control (Pause/Play), contents `aria-hidden`; reduced motion makes it inert | PASS | `InstallFlow.jsx:65-75` (`useFlowPlayer.controlProps`). |
| Step buttons: `aria-current="step"`, caption as `.lp-sr`, list `aria-describedby` summary | PASS | `InstallFlow.jsx:39-58, 77`. |
| Step list before the stage in focus order at every width | PASS | DOM order `InstallFlow.jsx:38` then `:65`. ux.md wanted stage first below 1024. List first is fine and simpler, so I accept it. |
| Client link: 44 tall, focus ring, scrolls (auto under reduced motion) and focuses `#install-h2` | PASS | `installFlow.css:14-19`; `FeaturePage.jsx:81-87`. |
| Headings: one h1; h2 demo (sr), install, facts, more, final; h3 per device and fact | PASS | `FeaturePage.jsx:42-75`. |
| Contrast on `--lp-bg` #070908: text #f2f4f3 ~18:1, body #a7aca9 ~8.9:1, muted #7f8481 ~5.3:1 | PASS | `landing.css:19-27`. |
| Motion: opacity/transform only; pauses off screen and on hidden tab; visitor can pause | PASS | `installFlow.css:141-177`; engine. |
| `›` read by VoiceOver in "Share › Add to Home Screen › Add" | NOT CHECKED | Needs a VoiceOver pass. Goes on the founder's real-phone list. |

### 6. Matrix coverage

Shot and judged: 1512 and 390 for top, mid, result, reduced, install and facts; 1512 for add and landed; the menu at 390, 900 and 1512.

Not evidenced in round 1: 375, 768, 1024 and 1280 frames; the paused state with its focus ring; `#install` after the client link; OS light vs dark identical. None of these needs a code change I can see: widths come from fixed grid columns, and the `.lp` scope is always dark. They are owed in round 2 on `model: sonnet`, after F1 lands, since F1 changes the 375/390 frames.

### 7. Hand-off

- **PM:** rule on AC 26 (F1). Design asks for one iPhone under 600 px. Rule on AC 23 for under 600 at the same time.
- **Marketing:** step 2 and 3 captions (F2), and confirm the hidden h2 "Gardnr on a Home Screen in a few taps." and the result label "Open it".
- **Engineer:** F1 once the PM rules, F2 once marketing words it, A1 to A3 at your discretion. Then round 2 screenshots for §6.
- **Founder real-phone list:** VoiceOver on `›`; iOS 27 page menu and View More on a real iPhone; Android menu wording; Chrome/Edge desktop install icon.
