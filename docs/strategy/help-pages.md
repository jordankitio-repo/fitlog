# Help pages (backlog #4): need, worth, timing

CMO verdict, 2026-12-04. Goes to the founder and the PM. The founder decides.

## Verdict

**Don't build in-app help pages yet.** Gather the answers first, from real setup calls and DMs. Build the pages once coaches start setting up without you, or once the same question has come from 3 coaches.

- **Need: low right now.** No coach is using Gardnr yet. Every founding coach gets a setup call from you, and you do their setup for them. Help pages are for people who set up alone, and today nobody does.
- **Worth: low now, good later.** I'd guess about one cycle of work (my estimate, not the architect's). That cycle would answer questions no coach has asked yet, in an app that changed five times on December 4 alone. The same cycle spent on outreach helps us get coaches. Help pages only help once we have them.
- **Timing: later, with clear triggers** (listed below). In the meantime, keep a list of answers. That costs almost nothing and turns into the pages when it's time.

## Why

### Facts (sources in the repo, dated)

- Prod has never had a real coach account (memory `prod_no_users`, confirmed 2026-12-01). Billing turns on at about 10 weekly-active coaches (memory `pricing_deferred`).
- Every founding coach is offered "we set up account + clients, direct line to the team" plus a 15-minute call every two weeks (memory `gtm_sprint`, `docs/coach-outreach.md`: "You do the setup. Zero work for them."). The outreach steps are: list of 30 coaches, then 5 DMs a day, then calls, then setup of one client. List-building started 2026-12-02. The DMs haven't been sent yet.
- The app already has a "Feedback" button in the top bar on every coach page. It opens an email to the team (`src/components/FeedbackButton.jsx`, `NavBar.jsx`). Coaches already have a way to ask a question.
- In-app guidance shipped this week: setup checklist on the empty roster (first-run guidance, live 2026-12-04), the 48-hour "Joined" state and visible fixes (first-week states, live 2026-12-04), and InfoTips on the roster, client view and compliance cards.
- Four help articles are already written and waiting: `first-run-guidance/launch.md` ("Getting your first client in"), `first-week-states/launch.md` ("What does Joined Tue mean?"), `referral-tracking/launch.md`, `meal-plans/launch.md` ("Suggested meals"). The referral one says outright: "there is no help centre yet... it is also the reply to send when a coach asks."
- The backlog's own case for #4 is "reduces the founder's support load as coach count grows" (`BACKLOG.md` #4). Right now the coach count is zero.

### Market evidence (searched 2026-12-04)

- Capterra and G2 reviews of Everfit and Trainerize talk about how fast and helpful support is (Everfit 4.8 for customer service on Capterra, Trainerize 4.5; some coaches name better support as a reason they left Trainerize for Everfit). I found no review where a coach picked or left a tool because of its help articles. Sources: [Capterra Everfit reviews](https://capterra.com/p/202837/Everfit/reviews/), [Capterra Trainerize vs Everfit](https://www.capterra.com/compare/140262-202837/Trainerize-vs-Everfit), [G2 Everfit reviews](https://www.g2.com/products/Everfit/reviews).
- CalCoach's 68 articles come from our 2026-12-03 review. I couldn't confirm that number from the web today, so treat it as our own note.
- **My read (inference):** for coaches with 5 to 50 clients, help pages are a nice-to-have. A coach doesn't pick a tool because it has them, and doesn't drop one because it lacks them. What coaches do notice is how fast a human answers. For our first 10 coaches, a reply from you within the hour beats any article. A help centre also can't make up for it if that reply is missing.

### What the pages would cost us beyond build time

- **Wrong questions.** The ten topics in the backlog are our guess at what coaches ask. Five setup calls will tell us which ones they really ask. They'll also show what our guess missed, like "how do I move my clients from Trainerize" or "what do my clients see on day one".
- **Stale pages.** Help text with screenshots goes out of date every time the UI changes. We shipped four features and a hotfix in one day. Until the app settles, any page we write will be wrong within weeks.
- **A hidden signal.** Before 10 coaches, every question a coach asks you shows a spot where the product is confusing. A help page answers that question quietly, so you never hear it. Often the right fix is in the screen itself (a better InfoTip, a clearer empty state), and that's how first-week states came about.

## What to do instead (this cycle)

1. **Spend the cycle on outreach.** Send the 5 DMs a day from the coach list and book the first calls. This is the only work that moves the 10-coach number.
2. **Keep one answers file, starting now.** After each setup call or DM thread, write down every question a coach asks, word for word, and the answer you gave. Put the four drafted help articles in the same file. This takes about 10 minutes a call. When it's time to build, the PM writes the spec from this file.
3. **Leave the Feedback button as it is.** It already lets coaches reach us. Answer within the same day.
4. **Fix confusing screens in the screen.** If a call shows a screen confuses coaches, log it as a product fix first and a help page second.
5. **About #5 branded posts:** the backlog already says to make these by hand for the first ten coaches. I agree. Make one by hand when a founding coach is switching apps. That isn't a build cycle either.

## Triggers to build (any one)

- **Coaches set up alone.** A coach signs up from the landing page or a referral link without a call. Self-serve has started, so help needs to be there.
- **The same question comes from 3 different coaches.** Build that page first.
- **5 founding coaches are active**, and you can no longer answer the same day.

When one fires, build the light version first: the 3 to 5 pages the answers file shows people need most, as static coach-side pages linked from first-run guidance and the Feedback area. Go to ten only if those get used.

## Risks of waiting

- A coach who signs up through a referral, with no call, hits a question and leaves. That's why "coaches set up alone" is the first trigger. Until then, the checklist and the Feedback button cover this case.
- App Store reviewers can ask for a support URL. That's one support page or a mailto on gardnr.fit (already on the checklist in `docs/app-store-submission.md` on branch `feat/app-store-prep`), not a help centre. Don't let it pull #4 forward.

## What would change my mind

- Setup calls show coaches want to read for themselves before a call ("send me something I can read"). If 2 of the first 5 say that, build the light version now.
- The founder decides to stop offering setup calls, for time or scale. Then self-serve starts and help pages come back up the list.
- A real churned or stalled coach tells us they got stuck and didn't want to ask.

## Questions for the founder

1. **Will you keep a running answers file from every call and DM?** Recommended: yes, one file next to the coach list, word-for-word questions. It's the input for #4.
2. **Does #4 leave the queue until a trigger fires?** Recommended: yes. The PM marks it "queued, waits on trigger" and names the three triggers.
3. **What gets this cycle?** Recommended: outreach (DMs and calls), not a feature. If you want a build anyway, the two small leftovers from #6 (the contrast fix for fix/sort buttons and the InfoTip accessibility fix) are cheaper and make the screens coaches already see clearer.

## Skills used

`competitor-profiling` approach (dated review sources, fact vs inference), `customer-research` lens (coach voice beats desk research), `anti-ai-writing`, `dumbify`.
