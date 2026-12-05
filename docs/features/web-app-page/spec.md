# Web app page (spec)

Rev 2 · 2026-12-05 · PM. Job #10, branch `feat/web-app-page` (worktree `/Users/jordankitio/fitlog-web-app-page`, from `main` 79eaef7). Status: in build (round 1 sign-off: changes requested, see signoff.md).

Rev 2 changes (PM rulings at round 1, team-log 2026-12-05 "PM rulings at sign-off round 1"): AC 23 and AC 26 reworded (one iPhone under 600 px; what reduced motion shows); new AC 30 (the iPhone words match the iOS the demo draws). FAQ stays cut (§5). Rev 1 wording of AC 23/26 is kept struck below each for the record.

Founder ask (2026-12-05): "we don't have a page for the webapp to PWA for both the coach and client", modelled on a competitor's web-app feature page (frames in the session scratchpad; never named or copied on our pages).

Read before writing: `docs/features/feature-pages/{spec,team-log,signoff}.md` (the template this page joins), `docs/features/client-setup-guide/spec.md` and `src/utils/setupGuideCopy.js` (the approved install steps), `docs/design-system.md` (rejected pattern 6: no leaf for the logo), and the code behind each claim, cited inline. Skills used: `grilling` (run on this draft; what code could not settle is in `team-log.md` "Open questions" with a recommended answer). `competitor-profiling` not needed: nothing on the page names or compares a competitor; the reference was used for structure only.

**Page decision (PM):** slug `/features/web-app`. Served `<title>`: **"Nutrition Coaching Web App for Coaches and Clients | Gardnr"** (59 chars). Menu name and `moreLabel` working value: **"Web app"**. The h1, description and every other word are marketing's (copy.md), bound by §6 and AC 11-16.

## 1. Problem

The first question a coach asks about any coaching tool is "is there an app my clients can download?" Gardnr's answer today is "yes, from your link, it goes on the home screen", but nothing public says so. The landing never explains it, and the install steps live only in the invite email, the join page and Profile › Data (job #7), which a coach does not see before signing up. A coach who cannot picture their clients using Gardnr on a phone does not start. A client the coach sends a link to has no public page that shows how.

## 2. Who it is for

- **A coach deciding whether clients can use it.** From an IG DM or Google ("coaching app for clients", "nutrition coach web app"). Needs, in one screen: clients get it on their phone from the coach's link, it opens like an app with its own icon, and the coach gets the same app on their own phone and computer. Then Start free.
- **A client sent the link.** A coach pastes `gardnr.fit/features/web-app` when a client asks "how do I get the app?" Needs the exact steps for their phone, in the same words the invite email uses, and nothing that asks them to sign up as a coach.

Product lens: a "find, start and stay with Gardnr" job. It removes the "no app?" objection before signup (distribution) and gets clients onto the home screen, where opening Gardnr daily is one tap (compliance: a client who cannot find the app does not log).

## 3. Success measure (no new tracking)

Uses what exists: Vercel Analytics on marketing paths (`marketingPaths.js`), `cta_click` with `location` (`FeaturePage.jsx:65`), `signup_started` (`Login.jsx:40`), and coach rows in `profiles`. No new event, table or vendor.

- **Leading (4 weeks after go-live):** `/features/web-app` gets visits in Vercel Analytics; the URL is indexed (`site:gardnr.fit/features/web-app`).
- **Primary:** `cta_click` with `location` `feature-web-app` or `feature-web-app-end` is non-zero, and weekly `signup_started` does not fall after go-live.
- **Client side (proxy, no new tracking):** visits that arrive with no referrer or from a coach's messaging app are the coach sharing it; the founder reads that from the Vercel referrer list. We do not record installs and will not start to for this page.
- **Kill signal:** after 6 weeks with no visits beyond the founder's own sends, fold the content into the landing. Founder's call.

## 4. Smallest version that solves it

One page on the existing `/features/:slug` system (`featureSlugs.js:4`, `FeaturePage.jsx`, `featurePagesContent.js`, `vite.config.js` head generation, `vercel.json` rewrites, `public/sitemap.xml`; the SW denylist already covers `^/features/`, `vite.config.js:137`). Same template, same always-dark chrome. Sections, in order, and what each proves:

1. **Hero.** Outcome h1 (the coach's clients have Gardnr on their phone from the coach's link), one line on how, Start free (`/login?mode=signup&role=coach`). Under it, one small text link for the other reader: something like "Sent here by your coach? See the steps" jumping to section 3. *Proves: it is an app on the phone, and a client is not being sold to.*
2. **Install demo.** A step list beside a faithful iPhone that acts each step, a connector to a second iPhone showing the home screen, where the Gardnr icon lands and opens. Steps: **Your link → Share → Add to Home Screen → Add**, then the result. The phone: Safari on the coach's invite / gardnr.fit page; Share is tapped; a believable iOS share sheet; "Add to Home Screen"; the iOS Add sheet with the real Gardnr icon (`public/icon-192.png` / `apple-touch-icon.png`) and the name "Gardnr"; Add. The home screen gets the icon; it opens full screen to the real **sign-in screen** (a home-screen launch at `/` shows sign-in, `App.jsx:210-218,240`), which is also where the client signs in once more. Optional final beat: the client's Today after sign-in, as a faithful excerpt. Built on the existing engine (`useFlowPlayer.js`, `DuoFlow.jsx`, `flowEngine.js`). *Proves: three taps, and what it looks like when it is done.*
3. **Install it on your device** (`id` anchor for the hero link). Three short blocks, text only: **iPhone**, **Android**, **Computer**. iPhone and Android reuse `setupGuideCopy.js` verbatim: step 0 (`:16`), step 2 iOS (`:33`) and Android (`:36`), and the sign-in-once-more line with the real label "Email me a sign-in code instead" (`:11,37`, rendered at `Login.jsx:433`). Computer: install from Chrome or Edge as an app (wording and a dated official source are marketing's, same convention as `setupGuideCopy.js:30-36`). *Proves: the steps for the reader's own device, in the words the invite already uses.*
4. **One app, coach and client.** Four facts, text with an icon each, no new mock:
   - Opens full screen with its own icon (`vite.config.js:111-123`, `display: 'standalone'`, icons 192/512).
   - Updates itself: signed out silently; signed in, a "A new version of Gardnr is available." bar with Update (`swUpdate.js:33-46`, `PWAUpdatePrompt.jsx:102,111`). Copy must not say it updates without the user ever doing anything.
   - Light, dark, or System (matches the device) in Profile › Appearance, for coaches and clients (`ThemeToggle.jsx:14-16`, `AppearanceControls.jsx:63`, `Profile.jsx:653,784`).
   - One app for both: the coach signs in and gets the client list; the client signs in and gets Today. Same link, same icon; the account decides the screens (`App.jsx` role routing, e.g. `:176`, `:594`).
   *Proves: the coach gets it too, and it behaves like an app.*
5. **More features** (the four existing pages) and **closing Start free**, from the template.

### Features menu

One new item in the existing **Switch** group, after "Bring their history": name "Web app" (working; marketing may change within ux.md limits: name 26, line 46), icon from `icons.jsx` (an existing one; a phone glyph only if the designer adds it within budget), `href: '/features/web-app'`. No new group: a fifth group for one item crowds the menu and "getting set up" is what Switch already covers.

## 5. Out of scope (cut, and why)

- **Any "no app store" / "skip the store" / store fees / store-vs-web comparison table.** The native iPhone app is in App Store review; that claim goes false the day it ships. The reference's comparison section is cut entirely.
- **Offline logging and push notifications sections.** Neither exists (`BACKLOG.md` "Parked": both queued behind triggers). Not even "coming soon".
- **Any mention of the App Store app.** Coaches are refused in the native app (`App.jsx:613`, `platform.js:49-51`); mentioning it invites "can I use it there?" Founder may overrule (team-log Q2).
- **An Android or desktop animation.** Text steps cover them. One animation, iPhone, because that is where installs fail (job #7: Gmail/Instagram in-app browsers cannot add to Home Screen).
- **A real "Install" button (`beforeinstallprompt`)** or device detection that shows only the reader's steps. That is in-app behaviour, not a marketing page; static blocks are enough.
- **Changes to the four existing pages' bodies**, including adding "Web app" to their More lists (team-log Q1). Their only visible change is the shared menu's new item.
- **Changes to the invite email, join page or Profile guide** (e.g. linking to this page). Would need a `notify-invite` deploy; revisit after go-live.
- **"Trusted by" counts, testimonials, FAQ, per-page OG image, structured data beyond the template's.** Same reasons as job #9.
- **Landing flows** (`FlowDemo.jsx`, `flowFrames.jsx`, `landing.css`): another team owns them on `feat/data-flow`. Not touched.

## 6. Rulings (from code; binding on words and frames)

1. **Steps are Apple's and Google's labels, as in job #7.** "Share › Add to Home Screen › Add" (iPhone), "Chrome menu › Add to Home screen (or Install app)" (Android). The demo's step list uses the same three iPhone labels. iOS version shown in the frames: team-log Q3.
2. **The home-screen app opens to sign-in, not straight into the coach's program.** True on first launch (separate storage on iPhone; `App.jsx:240` shows sign-in at `/` in standalone). The demo may show sign-in then Today; it may not skip sign-in.
3. **"Updates itself" is hedged to the code.** Signed-in users see an Update bar and choose when. No "always the latest version automatically".
4. **No offline claim of any kind**, including "works without signal", "fast offline", "offline-ready". The SW precache comment in `vite.config.js:97-98` is not a product promise.
5. **Logo: the real icon only** (`public/icon-192.png`, `apple-touch-icon.png`, `logo.svg`, `Logo` component). Never a leaf (design-system rejected pattern 6).
6. **Devices: a faithful iPhone** (full status bar with time, signal, wifi, battery; Dynamic Island; home indicator) or no device chrome. Never a lone "9:41". The share sheet and Add sheet look like real iOS (system font, system layout), with no invented branding; each frame is drawn from a reference image saved in `docs/features/web-app-page/reference/` (dated source: Apple support page images or a simulator capture of public `gardnr.fit`, signed out).
7. **Any app screen is a faithful excerpt** of the real screen: sign-in from the real `Login.jsx` render, Today from `/Users/jordankitio/fitlog-true-to-ui/docs/features/true-to-ui/reference/` (e.g. `switch-phone-3-client-today-targets-nothing-logged.png`). Every string in a mock carries a `// source: file:line` comment or is sample data.
8. **"Free in early access" stays** in the meta description, same as the other pages. No price, trial, card.

## 7. Acceptance criteria

Each is yes/no. Evidence = file:line, test name, command output, or a screenshot under `docs/features/web-app-page/screenshots/` named `web-app-<state>-<width>.png` (states `mid`, `result`, `reduced`, `menu`).

### Page and routes
1. `/features/web-app` renders the page signed out and signed in (`FEATURE_SLUGS` includes `web-app`; `FeatureRoute.jsx` serves it); unknown `/features/<x>` still falls through to the catch-all.
2. The page has, in order: landing nav; hero with one `<h1>`, one line, Start free to `/login?mode=signup&role=coach`, and a text link to the install-steps section; the install demo; "Install it on your device" with iPhone, Android and Computer blocks; the four "one app" facts; More features links; closing Start free; landing footer.
3. The Features menu has "Web app" (or marketing's name) as the last item of the Switch group, linking to `/features/web-app`; the menu-href test covers it; no other menu item changes.
4. The four existing pages render the same body as on `main` 79eaef7: before/after screenshots at 1512 and 390 of each, plus a DOM diff of `<main>` (only the nav's menu contents may differ). Their More lists still show the same three pages each.
5. The web-app page's More list shows the four existing pages plus `/#features`.

### Install demo
6. One animation: step list (Your link, Share, Add to Home Screen, Add) beside an iPhone that acts each step, a connector to a home-screen iPhone where the Gardnr icon appears, then the app opens full screen to the sign-in screen (optionally then Today). Loops; one loop 10-14 s.
7. Same engine and behaviour as job #9: autoplay only when >= 35% in view, pauses off screen and when the tab is hidden, tap/click the device to pause and play (`role="button"`, "Pause animation"/"Play animation", Enter/Space), a visitor's pause holds across scroll. The existing motion guard tests run against this flow and pass.
8. The iPhones meet §6.5-6.7: real icon (asset path cited), full status bar + Dynamic Island + home indicator, iOS-faithful share and Add sheets, each frame paired with its reference image in `reference/` and shown side by side in design-review.md.
9. The sign-in frame matches the real `Login.jsx` render (including "Email me a sign-in code instead"); any Today frame matches a reference screenshot. Mock strings carry `// source:` comments.

### Claims and copy
10. Every claim has a verified-claims entry (claim → file:line) in `featurePagesContent.js`'s comment block for `web-app`; desktop install wording carries a dated official source.
11. iPhone and Android step text is imported from `setupGuideCopy.js` (not retyped); a test asserts equality.
12. No copy (UI, title, description, OG, menu) says or implies: offline, without signal, push, notifications, "no app store", "skip the store", store fees, download from the App Store, price, trial, card, paid, live, real time, instant, or names a competitor (grep of the new copy and the built HTML; output in build-notes.md).
13. "Updates" copy matches §6.3 (no "automatically, always"; signed-in Update named or not contradicted).
14. Theme copy names Light, Dark and System, and says it is in Appearance (or Profile); no claim it follows the device unless set to System.
15. No em dash (U+2014) in any new UI, title, description or OG string.
16. The hero's client link does not lead into coach signup.

### SEO in the served HTML
17. `npm run build` produces `dist/features/web-app.html` with, before JS: the title from the page decision above; a unique meta description of 70-160 chars; canonical `https://www.gardnr.fit/features/web-app`; matching `og:title`, `og:description`, `og:url`, `twitter:` title/description; no `__LANDING_` placeholder; no `Offer`/price (grep output in build-notes.md).
18. `vercel.json` has a literal `/features/web-app` → `/features/web-app.html` rewrite ahead of the catch-all; nothing else in `vercel.json` changes. `public/sitemap.xml` lists the URL; `robots.txt` unchanged and allows it.
19. Client-side navigation to the page updates `document.title` and description; back to `/` restores the landing's.
20. Analytics: the path is a marketing path recorded as itself; Start free fires the existing `cta_click` with `location` `feature-web-app` / `feature-web-app-end` / `feature-web-app-nav`. No new event name.

### Accessibility
21. One `<h1>`, headings in order, `nav`/`main`/`footer` landmarks. Mock contents `aria-hidden`; one visually hidden summary (<= 300 chars) describing the install; the step list is an `<ol>` with `aria-current="step"`. The device blocks in section 3 are real lists/headings, not images.
22. All links and controls keyboard reachable with a visible focus ring; text contrast >= 4.5:1 (3:1 large) on the dark background; controls >= 44px tall at 390.

### Reduced motion
23. Under `prefers-reduced-motion: reduce`: nothing animates or autoplays, all steps show done, the device is not a control. At >= 600 px: iPhone A shows the Add to Home Screen sheet (real icon, "Gardnr"), the connector is drawn, iPhone B shows the sign-in screen. Under 600 px: the one iPhone shows the Home Screen with the Gardnr icon landed. Screenshots at 1512 and 390.
    ~~Rev 1: "the home-screen phone shows the result (icon landed, app open), connector drawn"~~ (both cannot show at once: the open app covers the icon; designer, team-log).

### Performance
24. The landing's entry JS grows <= 0.5 KB gzip vs `main` 79eaef7 (one menu item). The feature-page chunk(s) grow <= 6 KB gzip; added CSS <= 2.5 KB gzip, loaded on feature pages only. Icon images reuse existing `public/` files (no new image > 10 KB, no video, GIF or font, no new dependency). Recorded in build-notes.md.
25. Only `opacity`/`transform` animate; one `setTimeout` per flow at a time, cleared on unmount; no `setInterval` or rAF loop. CLS 0.00 at 1512 and 390 over a full loop (Playwright `layout-shift`).

### Phone width
26. At 375 and 390: 16px gutters; `scrollWidth == clientWidth` with the menu open and closed and the demo on screen; h1, line and Start free visible within the first 1.5 screens. Under 600 px the demo is **one iPhone** that acts all four steps, with Add closing onto the Home Screen where the icon lands and opens to sign-in (what iOS does); no second phone, no connector. The iPhone, the stepper and the caption fit together in one 390 x 844 screen below the nav (<= 737 px), so the step words and the phone acting them are always seen together. The tapped row of each step (the page menu's Share, the sheet's Add to Home Screen, the Add sheet's title, name and Add, and the sign-in's "Email me a sign-in code instead") renders at >= 10px, measured (smallest rendered size in build-notes.md). Incidental mock chrome (tab-bar labels, action-circle captions, footnotes) may be smaller, as on the approved switch page (measured 5.96px there at 390).
    ~~Rev 1: "the two iPhones stack (or scale) with a vertical connector and no rendered text under 10px"~~ (stacked phones are 992 px: the step words sit a screen below the acting phone and the icon lands off screen; measured 70 text nodes under 10px, min 5.96px).

### Evidence and housekeeping
27. Screenshots: `mid`, `result`, `reduced` at 1512 and 390, `menu` at 390, plus AC 4's before/after set, taken on `npm run build` + `npx vite preview --port 5314 --strictPort`, preview stopped afterwards.
28. Changed paths only: `src/pages/` (featurePagesContent, featureSlugs, FeaturePage/FeatureRoute, featurePage.css, landingContent menu item), `src/components/landing/` new frame files and `featureFrames.jsx`/`icons.jsx`/`marketingPaths.js` additions, `vite.config.js` (only if the slug list needs it), `vercel.json` (one rewrite), `public/sitemap.xml`, their tests, this folder. Not touched: `FlowDemo.jsx`, `flowFrames.jsx`, `landing.css`, in-app screens, `supabase/`, `BACKLOG.md`.
29. `npm run build` and `npm test -- --run` pass. Nothing pushed, merged or deployed.

### Words that match the iPhone the demo draws (rev 2)
30. The demo draws iOS 27.1 (`reference/`), where Share sits in Safari's page menu and Add to Home Screen sits behind View More. (a) The step 2 and step 3 captions say so (marketing's words, <= 60 chars each; designer's proposal "Open Safari's menu, then tap Share." / "Tap View More, then Add to Home Screen."), and if step 3's caption names View More, the frame shows that press. (b) The iPhone block in "Install it on your device" keeps the imported `GUIDE.step2.ios` line verbatim (AC 11) and adds **one page-only line** after it that gets a current-iOS reader to the same place (marketing's words; e.g. "No Share button? Tap the menu beside the address, then Share. Add to Home Screen may be under View More."), with a claims-block entry citing `reference/ref-ios-safari-menu.png` and `ref-ios-share-sheet-more.png`. No count of taps anywhere. Changing `GUIDE.step2.ios` itself (invite email, join page, Profile) stays out of scope: a job #7 follow-up for the founder, since the email needs a `notify-invite` deploy.
