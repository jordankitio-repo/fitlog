# Guided tours: marketing research

Owner: marketing. Date: 2026-12-04. Branch `research/guided-tours`, not committed.

Founder question: "The walkthrough in the coach and client account hasn't been implemented. Review and research whether tours actually help."

My part: do tours or a welcome video change how a small coach judges a tool while trying it, and if a short demo video is worth making, does it go in the app, on the landing page or in the DMs?

## Short answer

1. **Keep the cut.** I found no evidence that a tour or welcome video makes a coach more likely to keep a tool. The measured data says auto-started, multi-step tours mostly go unfinished. The one controlled study I found showed tutorials did not help people do the task, and the people who read them rated the task as harder. The setup card already does what a tour claims to do, with real actions.
2. **Coaches judge a trial on three things in their reviews:** is it simple, can my clients use it, and what does it cost per client. None of the reviews I read mention a tour, for or against.
3. **The walkthrough that will matter for the first ten coaches is a person.** The founding offer already says "we set up your account and clients." For this cohort a 15-minute call where we set it up with them does the job of any tour, and we learn from it.
4. **A short demo video is worth making, but not for the app.** Make it once from the current UI. Put it on the landing page (click to play) and post the parts as Instagram Reels. Keep it out of the first DM. Send it only when a coach asks to see something.

## Facts (with sources)

### Tour completion, measured

All of these come from companies that sell tour software. They have a reason to make tours look good, so the low numbers are more believable than the high ones.

- **Produktly, 2026** (sells tours). Jan to Jun 2026, 464 companies, 88 with 100+ users starting a tour. Median completion: 29% per company, 26% per tour. By length: 1-2 steps 73%, 3-5 steps 38%, 6-8 steps 25%, 9+ steps 8%. Auto-started tours 23%, tours the user opened 69%. Produktly itself says the opt-in gap is partly self-selection: people who open a tour already wanted it. Completion means "reached the last step," which is not the same as activation. https://produktly.com/research/saas-onboarding-benchmarks-2026
- **Chameleon, 2024** (sells tours). Average completion about 33.5%. Five-step tours about 21.6%. https://www.chameleon.io/benchmark-report-24
- **Intercom** (sells tours). Five-step tours: median completion 34%. https://www.intercom.com/help/en/articles/3027087-see-how-your-product-tours-are-performing

CalCoach's set-up was a 5-step dashboard tour plus 3-step tours per section. On these numbers, about 1 in 5 coaches would finish the dashboard tour if it starts on its own.

### Do tutorials help people do the task?

- **Nielsen Norman Group** ran a test with 70 people on 4 iOS apps. Half read the swipe-through tutorial, half skipped it. Then both groups did the task the tutorial taught.
  - Task success: 91% (read) vs 94% (skipped). Not significant.
  - Time: 93s vs 85s. Not significant.
  - Ease rating (1 to 7): 4.92 vs 5.49. Significant. Readers found the task harder.
  - NN/g's advice: "Think twice about creating a tutorial for simple applications." Put the effort into the screen itself, and use help in context if you need any.
  - https://www.nngroup.com/articles/mobile-tutorials/
  - Limits: mobile, swipe-through cards (not tooltip tours), simple apps, one task each. Gardnr's coach side is denser than those apps.

### Did removing a tour raise activation anywhere?

I looked for a published A/B test with a sample size and an activation definition. I did not find one. The posts that claim big lifts from checklists or "task-based" flows are vendor blogs, and the numbers are projections or have no method attached (for example https://kompassify.com/blog/ab-testing-onboarding-guide). I would not quote any of them.

### What coaches say when they judge a tool

I found no Reddit threads, coach forum posts or YouTube comments that talk about tours or welcome videos. Searches aimed at Reddit came back with review sites and vendor pages. What I did find, on review sites:

- Trainerize, Capterra and Trustpilot: "quite complicated to use," "way too overcomplicated," "so many glitches," and coaches leaving because per-client pricing climbed past 30 clients. Some clients, "especially older adults," found the client app confusing at first and needed extra onboarding time. https://www.capterra.com/p/140262/Trainerize/reviews/ and https://uk.trustpilot.com/review/trainerize.com?page=5
- GetApp's Trainerize summary: users "note a learning curve." https://www.getapp.com/customer-management-software/a/trainerize/
- Trainerize includes 8 weeks of "premium onboarding" on enterprise plans. Live help sits on higher tiers. https://www.softwareadvice.com/fitness/trainerize-profile/
- Everfit and Coach Catalyst reviewers praise ease of use "for clients" and "as a coach." https://www.capterra.com/p/202837/Everfit/reviews/?page=4 and https://www.capterra.com/p/187707/Coach-Catalyst/reviews/
- Comparison pages from My PT Hub and Gymkee are written by competitors. I left their claims out.

### Do buyers want to try it alone?

- Gartner, March 2026: 67% of B2B buyers prefer a buying experience without a sales rep (646 buyers). https://www.gartner.com/en/newsroom/press-releases/2026-03-09-gartner-sales-survey-finds-67-percent-of-b2b-buyers-prefer-a-rep-free-experience
- This is mid-size and enterprise B2B, not solo coaches. I use it only to say most buyers want to see the product without a call. It does not say anything about tours.

### Video

- **Landing page.** Wistia hosts video, so it wants you to use more of it. Its own guide still says: keep it short, and don't autoplay. Its 2024 report shows a 1-3 minute video holds about twice the engagement rate of a 30-60 minute one. I found no Wistia number tying video to signups. https://wistia.com/learn/marketing/how-to-use-video-on-landing-pages and https://wistia.com/blog/insights-state-of-video-report
- **Outreach.** Every number saying video lifts reply rates 2x to 4x comes from companies that sell video tools (for example https://blog.sendspark.com/cold-email-vs-video-email-replies). The one non-vendor number is a single sender's report: 15% replies with Loom vs 5-8% with text, by email, not Instagram (https://community.revgenius.com/members/4df870b1-30f2-4606-8730-80dafdf9a94f). There is nothing on Instagram DMs to small coaches.

## What I think this means (inference)

- **Coaches judge a trial on whether it is simple and whether their clients can use it.** "Complicated" is the most common complaint about the market leader. A tour on Gardnr's busiest screen tells a coach, on day one, that the screen needs explaining. That is the impression we are trying to avoid. The setup card says "here are three things to do," which reads as simple.
- **The client side matters more to a coach's judgement than the coach side.** The complaints about confused clients came up more than complaints about the coach screens. A coach who invites a client and gets "how do I use this?" texts back will drop the tool. Gardnr's client side is one question at onboarding, then one "Log your first meal" button. A client tour would add steps to the one flow we already made short.
- **For the first ten coaches, a person beats a tour.** The founding offer promises setup help and a call every two weeks. A tour built now would be tested on about ten people, which is too few to read, and every one of them will already have had a human walkthrough. The money and time go further on the calls.
- **The thing a coach wants to see before inviting a real client is what the client sees.** The first-run spec cut "preview as your client" and called it the strongest idea it cut. If coaches stall at the invite step, that is the gap to fill, and a tour would not fill it.

## Where a short demo video belongs

| Place | Verdict | Why |
|---|---|---|
| In the app (welcome video) | No | Goes stale with every UI change. The landing video and product video were already pulled on 2026-12-03 because they showed the old UI. Coaches in the app have the real thing in front of them. |
| Landing page | Yes, once rebuilt | Coaches who come from Instagram want to see it before giving an email. Under 90 seconds, click to play, captions on, real screens on sample data labelled "Sample client." Same claims rules as `landingContent.js`: show only what the code does. No price, trial or card. |
| Instagram Reels | Yes | Cut the same recording into one job per Reel, 15 to 30 seconds: "who slipped this week," "the weekly report drafts itself from the log," "a client's first day, graded." Each one is a post the IG grid needs anyway. |
| First DM | No | The settled DM asks for a 15-minute chat about how the coach runs check-ins. It works by not pitching (`docs/coach-outreach.md`). A video link turns it into a pitch, and the founder already rejected DM drafts as salesy. |
| Follow-up DM | Yes, on request | When a coach says "send me something" or "what does it look like," reply with the matching 30-second Reel, not a link to a long video. After a call, send it as a recap. |

One recording session gives the landing video and three Reels. Re-record when a shown screen changes.

## Recommendation

1. Do not build a coach tour or a client tour now. The first-run spec's cut holds.
2. Keep the human walkthrough in the founding offer as the onboarding for the first cohort. Write down what each coach asks during setup. The questions they ask more than once become the help articles (backlog item) or a single hint in the app.
3. Make one short demo recording from the current UI for the landing page and Reels. Leave it out of the app and the first DM.
4. Check `activation.sql` after the first ten coaches. If many sign up but never invite, raise "preview as your client" with the PM before anyone proposes a tour.
5. Proposal for the founder (not an edit to `docs/coach-outreach.md`, which the founder owns): add one past-tense question to the call, "The last time you tried a coaching app, what did you do in the first ten minutes?" It answers this question with real coaches instead of vendor data.

## What I could not find

- Any Reddit, Facebook group or YouTube comment where a coach talks about tours or welcome videos.
- A published A/B test, with a sample size, where adding or removing a tour changed activation.
- Any data on video in Instagram DMs.
- What CalCoach's tours do to its own activation. Its help centre has 68 articles, which says its product needs explaining, but that is my reading, not a fact.

These gaps are why recommendation 5 exists. Ten calls will tell us more than another round of desk research.
