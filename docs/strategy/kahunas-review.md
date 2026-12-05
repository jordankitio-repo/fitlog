# Kahunas review: import flow, features menu, web app page

2026-12-04 · draft for team review · source: three screen recordings of kahunas.app in `videos/` (frames extracted to the scratchpad paths below).

## What the recordings show

1. **Web app install animation** (17 s). Left: "Your link ben.kahunas.app" then steps **1 Share → 2 Add to Home Screen → 3 Add**. A phone acts out the current step while that step highlights; a line runs to a second phone where the icon lands on the home screen and opens the client's program. Steps tick off; it loops.
2. **Features mega menu** (30 items in 5 columns):
   - Coach: Workouts, Nutrition (meal plans, 1.5m foods), Recipes, Supplement plans, Habits, Screen recorder, Exercise analysis (new)
   - Track: Check-ins, Metrics, Labs, Wearables, Menstrual cycle
   - Grow: Communities, Group chats, Education (courses), Challenges, Content library
   - Automate: Intelligent insights ("who needs you today, and why"), Assistant (AI, new), Automations, Roadmaps
   - Brand and get paid: Web app (new), Branded app, Your own domain, Personalisation (choose the tabs clients see), Team hub, Calendar, Payments (Stripe/PayPal, 0% commission)
3. **Web app landing page**: hero "Your app on every client's phone, in 3 taps"; four promises (installs from your link · always the latest version · works without signal · no app store fees); "their whole program in one app" (light/dark/match device, iPhone/Android/computers); push notifications with quiet hours and an unread badge; "keeps working when the signal drops" (items marked "Saved on this device", "4 waiting to sync"); a table "App store apps vs Kahunas web app" (getting the app, updates, payments, staying available, setup); "Installed in 3 taps" with 4 illustrated steps (Tap Share, Tap Add to Home Screen, Tap Add, All done) and a one-line Android note; FAQ; footer repeating the feature menu.

Key frames: `/private/tmp/claude-501/-Users-jordankitio-fitlog/1752aab4-e780-475a-b4f9-bdc21167b4f7/scratchpad/kahunas/f_15.jpg`, `.../kahunas/f_19.jpg`, `.../kv/menu.jpg`, `.../kv/tA.jpg`, `.../kv/tB.jpg`. Raw videos: `/Users/jordankitio/fitlog/videos/`.

## Gardnr today (checked in code 2026-12-04)

**Import flow** (client migration, live since 2026-11-10; design in `docs/client-migration-design.md`): bulk invite by paste/CSV (≤50 rows, Trainerize-style first/last name read), plan on invite, client imports their own daily totals + weigh-ins from MyFitnessPal / Cronometer / spreadsheet (`src/components/HistoryImport.jsx`), imported days never graded, one-tap remove. Day-0 lock and first-week false alarms fixed (4310cb0, f2951ea).

**Gaps found:**
1. Clients are never told they can import history: it lives only in Profile › Your data. Not in the invite email (`supabase/functions/notify-invite`), not in onboarding (which offers Apple Health, iPhone app only), not on Today.
2. MyFitnessPal's export is Premium-only and starts on its website (third-party sources; MFP help page cited secondhand). Our screen only says "Unzip the export first." Cronometer CSV export appears free (sources conflict).
3. No "Add to Home Screen" guide anywhere, and the iPhone app is not in the App Store yet, so every client is on the web app.
4. The coach can't see whether a client has imported history or ask for it.
5. The landing page (`src/pages/landingContent.js`, nav: Features · Founding coaches · FAQ) never mentions switching or importing.
6. Client-list export formats confirmed only for Trainerize; Everfit, TrueCoach, Kahunas, CalCoach unknown.

**Web app comparison:**
| Kahunas | Gardnr |
|---|---|
| Install guide, 3 steps | none |
| Works without signal (logs queue and sync) | app shell opens offline (vite-plugin-pwa), but a log made offline fails; no queue |
| Push notifications, quiet hours, badge | none; email + in-app bell (push is a known settings leftover) |
| Always latest version | yes |
| Light / dark / match device | yes |
| Insights, who needs you today | yes (attention ranking, weekly report, call prep): our core |

## Proposed list (draft, for the team to challenge)

**Build now**
1. Client setup guide, Kahunas-style: **1 Open your link → 2 Add to Home Screen → 3 Bring your history**, in app and in the invite email, with real per-source export steps (incl. MFP Premium caveat).
2. Coach sees each new client's setup: Joined · Targets · History, with "Ask for history".

**Next**
3. Offline logging: queue meals and weigh-ins on the device, sync on reconnect.
4. Web push with quiet hours for nudges and check-in reminders (iOS only works once installed to the home screen, which is why 1 comes first).

**Landing, once 1-2 are true**
5. "Switch to Gardnr in 3 steps" section in the Kahunas layout, plus a short "no app store needed" line.

**Not now (named trigger)**: branded app and own domain (coaches ask); menstrual cycle (coaches ask; sensitive health data); calendar and payments (billing on); a full features menu (when there are feature pages to link to).

**Never (out of the job or already cut)**: workouts, exercise analysis, labs, communities, group chats, courses, challenges, AI assistant, team hub.

## Team review

2026-12-04. Five leads reviewed the draft; the PM broke ties (skills used by the PM: grilling, as a check on the rulings, with no interview).

- **CMO:** keep 1 and 2 small, because the founder does setup by hand for now (`docs/coach-outreach.md:168`). Cut 2 to a status line. Gate landing behind 3 real switches and drop "no app store needed". Put push ahead of offline. Ask about client-list formats on setup calls.
- **PM:** fold 2 into 1 as one "History" line. No migration is needed (`history_imports_coach_read`). Cut "Ask for history". Put push ahead of offline.
- **Architect:** 1 and 2 are small, and 3 and 4 are each 3 to 5 times that. Add an "Open in Safari" step and a "sign in again" note. Hide the install step in the native app. In push, message alerts come before quiet hours.
- **Designer:** the guide's main home is the invite email plus the join page. Today gets at most one dismissible row, and the full guide lives in Profile › Your data. Reuse the SetupCard grammar for status. Mark history as optional. No animation in the app.
- **Marketing:** history is optional and covers daily totals and weigh-ins only, not meals. The MyFitnessPal line must be hedged. Never claim offline or push. Add verified-claim entries in `landingContent.js` alongside any copy. Don't name Kahunas.

### Rulings on disagreements
- **"Ask for history" button:** sided with PM and CMO. Cut it. The coach can ask in their own DM, and the founder runs setup. Designer and architect wanted to keep it because it is cheap; it returns if a coach asks for it on a setup call.
- **Where the guide lives:** sided with the designer. Email and join page first, one dismissible Today row, full guide in Profile. The PM's standing Today card is dropped. Architect's additions are kept: the Safari step, the re-sign-in note, nothing shown on native, and install state not stored.
- **MyFitnessPal Premium wording:** sided with marketing on the hedge ("may require Premium, check in their app") and added the CMO's fallback ("No export? Start fresh: 2 weeks of weigh-ins is enough"). The engineer re-checks the MyFitnessPal, Cronometer and Android steps and dates them before ship.
- **Push vs offline:** sided with CMO, PM and architect. Push goes ahead of offline. The designer's naming point (PushPanel is not web push) stands, but it does not change the order.
- **Landing section:** sided with the CMO over marketing. Hold it until 3 real switches, and drop "no app store needed" because the App Store submission is in progress. Marketing's ban on offline and push claims applies now.

## Final list

**Build now: backlog #7 "Client setup guide", one feature, ahead of #4 and #5. Runs alongside outreach, not in place of it.**
1. **Setup guide plus History line.** Owner: PM (spec), with designer, architect, engineer and marketing. Size: small, under one cycle, no migration, one `notify-invite` deploy (founder's call).
   - Client steps: **0 Open in Safari → 1 Open your link → 2 Add to Home Screen (you'll sign in once more) → 3 Bring your history (optional)**.
   - Where it appears: in the invite email and on the join page. Today gets one dismissible row, shown only on iOS when the app is not running from the home screen. The full guide lives in Profile › Your data, next to HistoryImport.
   - Import notes: the hedged MyFitnessPal line and the start-fresh fallback.
   - Coach side: a "History: N days imported / none" line in ClientView and the roster, as figures only.
   - Why: a client who gets stuck in the first week takes the coach's switch down with them.

**Next**
2. **Push notifications**, message alerts first, then nudges and check-in reminders, then quiet hours. Owner: architect. Size: large, about 1.5 cycles. Web push only at first. Trigger: a coach says clients ignore email. Why: it reaches a slipping client, which is the "act" step.
3. **Logging without signal**, for weigh-ins and quick-add totals only. Owner: architect. Size: large, about 2 cycles. Trigger: a client reports a lost log. Why: it is an edge case for now.

**Landing**
4. **"Switch in 3 steps" section**, plain text, worded "works from your link". Owner: marketing. Size: small. Trigger: 3 real switches, used as proof. Why: visitors come from DMs, and a claim that goes stale costs trust.

**Not now (trigger)**
- Branded app and own domain: a coach asks.
- Menstrual cycle: a coach asks, and it is sensitive health data.
- Calendar and payments: billing turns on.
- Features menu: separate feature pages exist.
- Client-list formats for Everfit, TrueCoach and CalCoach: ask one question on each setup call, with no build until two coaches need one.

**Never:** workouts, exercise analysis, labs, communities, group chats, courses, challenges, AI assistant, team hub.

## Open questions for the founder
1. Add the setup guide as backlog #7, ahead of #4 and #5, and build it alongside outreach? **Team: yes.**
2. Cut "Ask for history" until a coach asks for it? **Team: yes.**
3. Move push ahead of offline, with message alerts first? **Team: yes.**
4. Hold the landing section until 3 real switches? **Team: yes.**
5. Until 10 coaches are active, does the founder run setup and paste the guide himself? **Team: yes.**
6. Market the App Store app once it's approved, and say "works from your link" until then? **Team: yes.**
7. Avoid naming Kahunas in public copy and say "your old app" instead? **Team: yes.**

## Founder answers (2026-12-04)
- Q1-Q7: **yes to all**. #7 "Client setup guide" goes in as one feature ahead of #4 and #5, built alongside outreach.
- Clarification: the features-menu point was about the **landing-page pattern** (a "Features" dropdown in the top bar), not about adopting Kahunas' features. Founder approved a Gardnr-sized Features menu (~8 live features in Spot / See why / Act, plus Switch), each jumping to a short block on the landing page.
- Founder also wants a version of Kahunas' **graphic flow animations** on the landing page (a step list beside a device that acts each step out, looping). Similar, not identical. This supersedes "hold the landing section until 3 real switches" for flows that show features already live; claims stay limited to what the code does (no "no app store", offline or push claims; never name Kahunas).
- Both build now, in parallel: #7 on feat/client-setup-guide, the landing job (#8) on feat/landing-features-menu.
