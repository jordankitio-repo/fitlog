# Web app page: copy

Rev 1 · 2026-12-05 · marketing. Page `/features/web-app`. Skills used: grilling (PM's, read), copywriting, anti-ai-writing, dumbify. Rules held: no offline, push, "no app store", price, trial, card, "live", "real time", "instant"; no em dashes; no competitor named; the reference page was used for structure only.

Keys follow `featurePagesContent.js` (`meta`, `hero`, ...). `[src]` = import from `setupGuideCopy.js`, do not retype; a test asserts equality (AC 11).

## 1. Head (served HTML, AC 17)

| key | text | limit |
|---|---|---|
| meta.title | Nutrition Coaching Web App for Coaches and Clients \| Gardnr | 59 / 60 |
| meta.description | Your clients open Gardnr from your link and add it to their Home Screen. You get the same app on your phone and computer. Free in early access. | 143 / 155 |
| og:title / twitter:title | same as meta.title | |
| og:description / twitter:description | same as meta.description | |

## 2. Menu (landingContent.js, last item in Switch)

- id `webapp`, href `/features/web-app`
- name: **Web app** (7 / 26)
- line: **Clients add Gardnr to their Home Screen.** (40 / 46)
- moreLabel: **Web app**
- icon: designer's pick from `icons.jsx`.

## 3. Hero

- h1: **Your clients get Gardnr on their phone from one link.**
- subhead: **They add it to their Home Screen. It opens full screen with its own icon. You get the same app on your phone and computer.**
- primary CTA: **Start free** (`/login?mode=signup&role=coach`, location `feature-web-app`)
- note under CTA: **Free while we’re in early access.** (shared.final.note)
- client link (text link, jumps to `#install`, never to signup): **Sent here by your coach? See the steps.**

## 4. Install demo

- h2: **Three taps put Gardnr on a Home Screen.**
- Step list (`<ol>`, `aria-current="step"`). Labels are Apple's words, as in job #7.

| # | label | detail line |
|---|---|---|
| 1 | Your link | Your coach’s invite link, opened in Safari. |
| 2 | Share | Tap the Share button. |
| 3 | Add to Home Screen | Pick it from the list. |
| 4 | Add | Tap Add. The Gardnr icon lands on your Home Screen. |

- Result caption (shown with the home-screen phone and in the reduced-motion frame): **Open it from your Home Screen and sign in.**
- Visually hidden summary (aria, 196 chars): "Install demo. A client opens the coach's invite link in Safari, taps Share, then Add to Home Screen, then Add. The Gardnr icon appears on the Home Screen. Opening it shows the Gardnr sign-in screen."
- Pause / play labels: "Pause animation" / "Play animation" (existing).
- Frame strings are real app strings only (sign-in screen from `Login.jsx`, incl. "Email me a sign-in code instead"). iOS sheet text is Apple's system text from the dated reference image, not ours.

## 5. Install it on your device (`id="install"`)

- h2: **Install it on your device.**
- intro: **Same steps for you and your clients.**

**iPhone** (h3)
1. [src] `GUIDE.step0.joinIOS`, minus the "1. " number: "Open this page in Safari. Gmail and Instagram can't add Gardnr to your Home Screen."
2. Open your Gardnr link. (new, plain; the link is the coach's invite or gardnr.fit)
3. [src] `GUIDE.step2.ios`: "Share › Add to Home Screen › Add."
4. [src] `GUIDE.step2.signInAgainLink`: "You'll sign in once more there. Tap "Email me a sign-in code instead" and we email you a code."

**Android** (h3)
1. On Android, use Chrome. (the last sentence of `GUIDE.step0.joinOther`; test asserts it is contained)
2. Open your Gardnr link. (same new line)
3. [src] `GUIDE.step2.android`: "Chrome menu › Add to Home screen (or Install app)."
4. [src] `GUIDE.step2.signInAgainLink` (same as iPhone).

**Computer** (h3)
1. Open gardnr.fit in Chrome or Edge.
2. Look for the install icon at the right end of the address bar. Or open the browser menu and look for Install.
3. Gardnr opens in its own window, with its own icon.
- Hedge on purpose: "Look for" survives a moved menu, same convention as `setupGuideCopy.js:30-36`.
- DATED SOURCE STILL OWED: I could not fetch a page this session. Engineer or architect: check the current official Chrome and Edge install pages, write the URL and date in the code comment (like `setupGuideCopy.js:34`), and if the wording differs, change my line 2 to match. Do not ship line 2 without that check.

## 6. One app, coach and client (four facts)

h2: **One app for you and your clients.**

| # | heading | text |
|---|---|---|
| 1 | Opens full screen | Tap the Gardnr icon and it opens without the browser bars around it. |
| 2 | Tells you about new versions | When a new version is ready, a bar says "A new version of Gardnr is available." Tap Update when you’re ready. |
| 3 | Light, dark, or your device | In Profile › Appearance, choose System, Light or Dark. System follows your device. |
| 4 | Same app, different screens | Coaches sign in and get their client list. Clients sign in and get Today. Same link, same icon. |

Not said: "always the latest", "updates itself" (signed-in users must tap), anything about signal.

## 7. More features and close

- More: **More ways Gardnr helps** (shared.moreH2); See all: **See everything** (`/#features`).
- Closing h2: **Try it with your own clients.** CTA **Start free**, note **Free while we’re in early access.** (shared.final)

## 8. FAQ (optional block)

PM spec §5 cut an FAQ on these pages. The brief asked for one, so it is here. Ship it only if PM approves; the same text works as the help article and as IG replies. If shipped, no FAQ structured data beyond the template.

**Do my clients need to download anything?**
No. They open your invite link in Safari or Chrome and add Gardnr to their Home Screen. On an iPhone that is three taps: Share, Add to Home Screen, Add.

**Does it work on Android?**
Yes. Open your link in Chrome, then menu › Add to Home screen (or Install app).

**Can I use it on my computer?**
Yes. Open gardnr.fit in Chrome or Edge and look for the install icon in the address bar. You can also just use it in a browser tab.

**Do I sign in again after I add it to the Home Screen?**
Yes, once. Open Gardnr from the Home Screen, tap "Email me a sign-in code instead", and we email you a code.

**Why does it have to be Safari on an iPhone?**
Gmail and Instagram can't add Gardnr to your Home Screen. Open the link in Safari instead.

**Is there an App Store app?**
HELD, founder Q2 (team-log). Recommended: leave this question out. If the founder overrules: "An iPhone app is in App Store review. Until then, the steps above put Gardnr on your phone." No date, no "soon", nothing about coaches.

**Is it free?**
Free while we’re in early access.

## 9. Claims and code facts

| claim | code |
|---|---|
| Opens full screen with its own icon | `vite.config.js:111-123` (display `standalone`, icons 192/512); name and icon `Gardnr` |
| Home Screen launch opens sign-in | `App.jsx:210-218,240` (`showLoginAsHome` when standalone at `/`) |
| Install via Add to Home Screen on iPhone / Android | `setupGuideCopy.js:33,36` (checked 2026-12-04, sources in comments there; not device-verified, iOS 26 Share may sit under "•••", founder's real-phone pass) |
| "Open in Safari", Gmail/Instagram cannot add | `setupGuideCopy.js:16,19` |
| Sign in once more, "Email me a sign-in code instead" | `setupGuideCopy.js:11,37`; rendered `Login.jsx:433` |
| Three taps on iPhone | Share, Add to Home Screen, Add = `setupGuideCopy.js:33` |
| Update bar text and button | `PWAUpdatePrompt.jsx:102,111`; signed-in users get the prompt, `swUpdate.js:33-46` |
| Light / Dark / System in Profile › Appearance, coach and client | `ThemeToggle.jsx:14-16`; `AppearanceControls.jsx:63`; `Profile.jsx:653,784` |
| Coach gets client list, client gets Today | `App.jsx:176-178` (coach `CoachDashboard`, else `HomeLanding`); Today per true-to-ui reference |
| Computer install in Chrome or Edge | manifest exists (`vite.config.js:111-123`); wording needs the dated official source (section 5) |
| Free in early access | `featurePagesContent.js` shared.final.note; billing off |

## 10. Search phrases (where they sit)

- "nutrition coaching web app", "web app for coaches and clients": title, h1 context, h2 "One app for you and your clients".
- "app for nutrition coaching clients" / "coaching app for clients": hero subhead ("on their phone"), FAQ.
- "add to home screen", "install on iPhone", "install on Android": section 5 h3s, demo step labels, FAQ.
- "use on computer": Computer h3, FAQ.
- Not targeted: "offline", "push", "free app store app", any competitor name.

## 11. Self-audit

- Em dashes: none. Banned words (offline, signal, push, notification, store, live, real time, instant, price, trial, card): none in shipped copy; "App Store" appears only in the HELD FAQ answer.
- Anti-ai pass: no "not X but Y", no hype words, no analogies. Dumbify pass: plain words, one idea per sentence, steps are Apple's and Google's labels.
- Reading level about 6th to 7th grade.
