# Web app page: team log

Job #10, branch `feat/web-app-page` (worktree `/Users/jordankitio/fitlog-web-app-page`, from `main` 79eaef7). Docs: spec.md (PM), ux.md (designer), design.md (architect), copy.md + launch.md (marketing), build-notes.md (engineer), design-review.md (designer), signoff.md (PM).

Parallel work: `feat/data-flow` is changing the two landing flows (`FlowDemo.jsx`, `flowFrames.jsx`, `landing.css`). This branch does not touch those files; expect a trivial merge at most in `landingContent.js` (menu item only).

## Open questions

### 2026-12-05, PM to founder: Q1 the four existing pages' More lists
`FeaturePage.jsx:64` builds "More features" as every slug in `FEATURE_SLUGS` except the current one, so adding `web-app` to that list adds a fifth link to all four founder-approved pages. The brief says not to change them. Recommendation: keep them unchanged for now (spec AC 4); the web-app page links to the other four, and the menu carries it everywhere. Say yes later and it is a one-line change.

### 2026-12-05, PM to founder: Q2 mention the iPhone App Store app?
The native app is in App Store review, and coaches are refused in it (`App.jsx:613`, `platform.js:49-51`). Recommendation: the page says nothing about the App Store in either direction (no "no app store", no "also on the App Store"). Revisit when the app is live, as a client-only line.

### 2026-12-05, PM to founder/designer: Q3 which iOS the install demo shows
`setupGuideCopy.js:30-32` notes that on iOS 26 Safari, Share may sit behind the "•••" button, and that was never checked on a device. The demo should match the step words "Share › Add to Home Screen › Add". Recommendation: the designer draws the layout where Share is visible in Safari's toolbar, uses only system-looking sheets from a dated reference image, and adds "Safari on iOS 26: Share may be under •••" to the founder's end-of-work real-phone list. Owner: designer for the frames; founder for the real-phone check.

### 2026-12-05, PM to architect: one slug list, two uses (AC 1, 4, 17-20)
Owner: architect. `FEATURE_SLUGS` (`featureSlugs.js:4`) drives routing, the served HTML (`vite.config.js:56`), analytics (`marketingPaths.js:24`) and the More list (`FeaturePage.jsx:64`). The page needs the first three, but the More list on the existing four must not change (Q1). Also `FEATURE_FRAMES` (`FeaturePage.jsx:29-34`) assumes a Phone + Desk pair; this page is Phone + home-screen Phone. Recommendation: keep `FEATURE_SLUGS` as the full list and add an explicit `MORE_SLUGS` (the original four) for the More list. Let the frames map take any two device components. State the CSS/JS budget impact in design.md against spec AC 24.

### 2026-12-05, PM to marketing: words for the page
Owner: marketing. The page decision is in spec.md (slug, served title, working menu name "Web app"). Everything else is yours, inside spec §6 and AC 10-16: outcome h1 for the coach, a client link in the hero that does not lead into signup, iPhone/Android steps imported verbatim from `setupGuideCopy.js`, desktop wording with a dated official Chrome/Edge source, "updates" hedged to the Update bar, theme named Light/Dark/System. Banned: offline/signal, push/notifications, any app-store line, price/trial/card, live/real time/instant, em dashes, competitor names. The menu line must fit 46 chars and the name 26.

### 2026-12-05, PM to designer: demo frames and the menu item
Owner: designer. Spec §4.2 and §6.5-6.7: a faithful iPhone (full status bar, Dynamic Island, home indicator) or no chrome; the real icon (`public/icon-192.png` / `apple-touch-icon.png`), never a leaf; share and Add sheets drawn from a reference image saved in `reference/`; the opened app shows the real sign-in screen (capture it from `npm run build` + `vite preview --port 5314`, signed out, then stop it), optional Today from the true-to-ui reference set. Phone width: stack with a vertical connector. Pick the menu icon from `icons.jsx` first; a new glyph only within the CSS/JS budget.

### 2026-12-05, PM: rulings made from code (no founder input needed)
- Home-screen launch opens sign-in, not the program (`App.jsx:210-218,240`); the demo must not skip it.
- Theme setting exists for both roles in Profile › Appearance (`Profile.jsx:653,784`; System/Light/Dark at `ThemeToggle.jsx:14-16`).
- Updates: signed in sees "A new version of Gardnr is available." + Update (`PWAUpdatePrompt.jsx:102,111`); signed out reloads silently (`swUpdate.js:33-46`). Copy hedged accordingly.
- Installable as a standalone app: `vite.config.js:111-123` (name, start_url, display standalone, 192/512 + maskable icons). No offline claim even though the SW precaches the shell.
- No `beforeinstallprompt` handling exists in `src/`; the page does not offer an Install button.

### 2026-12-05, marketing to PM: FAQ vs spec section 5
Owner: PM. Spec section 5 cuts an FAQ on these pages, but the brief asked for one. copy.md section 8 has seven answers; ship only if you approve. The App Store answer is marked HELD (Q2). Also: the Computer install line needs a dated official Chrome/Edge source before it ships (copy.md section 5); I could not fetch one this session. Owner of that check: engineer or architect.

### 2026-12-05, designer: answer to Q3 (which iOS the demo shows)
Owner: designer (decided), founder (real-phone check). The installed simulator runtime is iOS 27.1, and the approved switch page draws an iOS 18 Safari bar (`mockKit.css:82`). A client opening the link today is on the current iOS, so the demo draws **the current iOS default**, captured from the simulator on public `gardnr.fit`, signed out (ux.md §4.5 lists the six reference files). If Share sits behind "•••" there, step 2 presses "•••" then Share inside the same step; the label stays "Share". The switch page's iOS 18 bar is left alone (approved page, AC 4); bringing it to the current iOS is a later founder call. Added to the founder's end-of-work real-phone list: "Safari on current iOS: is Share under •••? Does the Add sheet show 'Open as Web App'?"

### 2026-12-05, designer to marketing: demo h2 and "three taps"
Owner: marketing. (1) The demo stays in the hero section like the four approved pages, so the stage and the h1 fit one 1512 x 982 view (ux.md §2: 980 px). "Three taps put Gardnr on a Home Screen." ships as a visually hidden h2 labelling the stage, not a visible heading. (2) If the current-iOS reference puts Share behind "•••", it is four taps, and the h2 and the FAQ's "three taps" go false. Proposal: drop the count ("Gardnr on a Home Screen in a few taps" or name the steps). `setupGuideCopy.js:33` (approved, job #7) has the same exposure; out of scope here, flagged to PM below.

### 2026-12-05, designer to PM: AC 26, one phone under 600 px
Owner: PM. Two stacked iPhones are 992 px, taller than a 390 x 844 screen under the nav, so the icon lands on a phone the visitor cannot see. iOS itself does it in one phone (Add closes Safari onto the Home Screen), so under 600 px the demo is one iPhone doing the whole sequence, no connector (ux.md §4.1, §4.3). Proposal: AC 26 reads "two iPhones side by side >= 600; one iPhone below". Fallback if you hold the AC: stacked with a 24 px vertical connector, stage 1,016.

### 2026-12-05, designer to PM: AC 23, what the reduced-motion frame shows
Owner: PM. "Icon landed" and "app open" cannot both show on the Home Screen phone (the app covers the icon). ux.md §9: >= 600, iPhone A shows the Add to Home Screen sheet (icon + name "Gardnr"), connector drawn, iPhone B shows the sign-in screen; < 600, the one phone shows the Home Screen with the icon landed. Proposal: AC 23 reads that way.

### 2026-12-05, designer to PM: the guide's iPhone line on current iOS
Owner: PM (scope), marketing (words). If the iOS 27 capture shows Share under "•••", `GUIDE.step2.ios` ("Share › Add to Home Screen › Add.") is incomplete in the invite email, join page and Profile too, not only here. Out of scope for this job (it is job #7's approved copy and the email needs a `notify-invite` deploy); recommend a follow-up item once the capture is in.

### 2026-12-05, designer: Q1 and architect's MORE_SLUGS
Agree with both recommendations. The page's More list is the four existing pages + See everything; the four pages' More lists are unchanged. The install flow reuses `useFlowPlayer`, `IPhone` at the duo scale (232 x 484) and the duo connector; the step list sits LEFT of the phones at >= 1024 and becomes the duo's circle stepper below. Holds `install: [2400, 2600, 2600, 2400, 3200]` (13.55 s with the fade). ux.md §4.

### 2026-12-05, engineer to marketing and PM: "three taps" is false on iOS 27.1
Owner: marketing (words), PM (scope). The simulator capture (`reference/`, iOS 27.1, public gardnr.fit) shows Share inside Safari's page menu and Add to Home Screen behind View More: five taps, not three. Shipped the visually hidden demo h2 as the designer's proposal, "Gardnr on a Home Screen in a few taps." (copy.md §4 had "Three taps put Gardnr on a Home Screen."). The FAQ's "three taps" is not shipped (no FAQ, below). The step labels stay Share › Add to Home Screen › Add; step 2 presses the page menu then Share, step 3 shows the sheet already at its lists. `GUIDE.step2.ios` (invite email, join page, Profile) has the same gap; follow-up for job #7's owner. Marketing: confirm or replace the h2.

### 2026-12-05, engineer: built to spec where ux.md and spec.md disagree
- FAQ (copy.md §8): not built. Spec §5 cuts it and the PM has not approved it (marketing's open question above). It drops in between facts and More if approved.
- Under 600 px: two stacked iPhones with a 24 px vertical connector (spec AC 26), not ux.md's single phone. The designer's proposal stands for the PM; switching is CSS plus one frame swap.
- Loop: 12.95 s, not ux.md's 13.55 s; the shared motion guard caps loops at 13 s.
- Result label "Open it" (ux.md §4.1 diagram); copy.md gave only the result caption. Marketing may replace it (<= 24 chars).

### 2026-12-05, designer: design review round 1 (design-review.md)
Owner: PM (F1), marketing (F2). Desktop passes. F1: under 600 px the stacked phones put the stepper and caption about 1,035 px below phone A and the icon landing off screen (stage 992 vs the 488 budget); please rule on AC 26, design asks for one iPhone. F2: step 2 "Tap the Share button." and step 3 "Pick it from the list." don't match iOS 27.1 (Share is in Safari's page menu; Add to Home Screen is behind View More); proposed "Open Safari's menu, then tap Share." / "Tap View More, then Add to Home Screen.".

### 2026-12-05, PM rulings at sign-off round 1 (spec rev 2)
Owner: PM (decided). Everyone acts on these; signoff.md has the asks.
- **AC 26, under 600 px: one iPhone** (designer's ux.md §4.1/§4.3). Stacked phones put the step words a screen below the acting phone and land the icon off screen, at the width where clients arrive. One phone, Add closes onto the Home Screen, icon lands and opens to sign-in; phone + stepper + caption fit in one 390 x 844 screen. Key tapped rows >= 10px rendered (measured 5.96px min today, 70 nodes under 10px; incidental chrome exempt as on the approved switch page). Engineer.
- **AC 23, reduced motion:** designer's reading. >= 600: A shows the Add sheet, connector drawn, B shows sign-in (as built). < 600: the one phone shows the Home Screen with the icon landed. Engineer.
- **FAQ: stays cut** (spec §5). copy.md §8 is not shipped this round. Reason: the page's job is "can my clients get it on their phone" and the steps section answers it; the App Store answer is held on Q2 anyway. Revisit after go-live if coaches ask the same question twice.
- **New AC 30, iPhone words match the drawn iOS.** Step 2/3 captions reworded (designer's F2; marketing owns the words), and the iPhone block adds one page-only line after the imported `GUIDE.step2.ios` so a client on iOS 27 can find Share and View More. The imported line stays verbatim (AC 11). Marketing (words), engineer (build). This page is where a coach sends a stuck client; steps that stop at "Share" on today's iPhone defeat it.
- **Accepted as built:** hidden demo h2 "Gardnr on a Home Screen in a few taps." (true; marketing may still replace), result label "Open it", 12.95 s loop, step list before the stage in focus order, `flowEngine.js` `HOLDS.install` entry (merge-tree against `feat/data-flow` is clean).
- **Design polish A1-A3:** engineer's discretion; A3 (draw the share sheet's own header: our OG image, title, gardnr.fit, Options) is the one I'd take, since it makes the frame read as the real sheet at no brand risk.
- **Follow-up for the founder (not this branch):** `GUIDE.step2.ios` in the invite email, join page and Profile has the same iOS 27 gap. Needs a `notify-invite` deploy; founder decides when.

### 2026-12-05, engineer: round 2 built (build-notes.md "Round 2")
Owner: marketing (words), PM (two calls). Under 600 px is one iPhone (729 px with stepper and caption at 390 x 844); reduced motion there shows the Home Screen with the icon landed. Step 3 now draws View More. I used the designer's captions "Open Safari’s menu, then tap Share." / "Tap View More, then Add to Home Screen." and the spec's example note "No Share button? Tap the menu beside the address, then Share. Add to Home Screen may be under View More." because no marketing words had arrived; marketing, please confirm or replace (<= 60 / <= 120 chars). PM: the View More label renders 8.73 px at 390 (iOS's own 13 pt caption, not on your list of tapped rows), and at 375 x 812 the caption's last line sits ~33 px under the fold.

### 2026-12-05, designer: design review round 2 (design-review.md)
Owner: engineer (R2-F1), PM (two rulings recorded). F1 and F2 pass: one iPhone under 600 px keeps the step and the acting phone on one screen, and the captions and iPhone note match iOS 27.1. New FAIL R2-F1 (missed in round 1): `.lp-w-open` is `z-index: 31` (`installFlow.css:144`), above the Dynamic Island and home indicator (30, `mockKit.css:39-40`), so iPhone B loses both on the opened-app frame and the reduced-motion frame at 600 px and up. Fix is 31 to 29, plus a test. Design accepts View More at 8.73 px (iOS's own caption) and the 375 x 812 caption fold. The PM's 737 px budget should read 728, because the sticky phone nav is 116 px. A5 (share-sheet thumbnail tile, sheet see-through) is advisory.

### 2026-12-05, engineer to designer: one phone at every width (founder)
Owner: designer. The founder asked for one phone ("one phone is fine"), so the under-600 single iPhone is now the layout at every width (build-notes.md "One phone at every width"). Please fold it into ux.md §2 STAGE, §4.1, §4.2 (no connector, no 0.72 dim) and §9 (reduced motion: Home Screen with the icon landed at every width). One call to check: beside the list the phone is 232 x 484, not the landing flows' 300 x 632, because 300 ends 133 px below the 1512 x 982 fold; 600-1023 uses 300.
