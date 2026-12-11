# Today tab template: coach review

Coach lead, 2026-12-10. Design template only, not a build.

Reviewed: the four exported frames from Figma Ge7GpgAfxHFatUtykrkroN, "Today – templates" (logged dark 390, over target + measuring day light 390, 320, 1280 web). Also read `design-verdict.md` (round 1), `src/utils/measurementCadence.js`, `src/utils/targetChecks.js` (day plans), `src/utils/checkinQuestions.js`, `docs/team/decisions.md`.

The question I judged against: does this screen get clients to log every day, including the bad days? And does what they log give the coach enough to spot a slipping client and see why?

## 1. Verdict: SUPPORT WITH CHANGES

The bones are right. The meals are always visible. "Log food" sits in thumb reach. Over target shows no red and no "over" word. There's no streak and no 7-day chart pushing the client to grade their week. "Mark day complete" is back. Most clients stop logging on the day they overeat, and none of this layout punishes them for logging that day. That's the most important thing a Today screen can get right, and this one does.

What it lacks is the "why". A coach can see a client went quiet or overshot, but this screen gives the client no cheap way to say what happened. Below are four changes I'd hold the build for (A to D), and a few smaller ones.

## 2. What will change logging behaviour

### Good

- **Over target in the same hue, lighter, no red** (calorie ring at 2,380 of 2,100, light frame). A client who sees red after a big dinner closes the app and stops logging for the night, often for days. The most useful data a coach gets is an honest bad day. `Practitioner consensus`: this is the common pattern coaches describe. The founder rule already covers it.
- **Pinned "Log food" and "Saved meals".** Each extra tap costs some logs, and repeat meals make up most of what clients eat. `Evidence-based`: digital self-monitoring tracks with weight loss in 74% of reported cases, and few programmes got clients logging on 75% or more of days (Patel, Wakayama & Bennett, *Obesity* 2021, 29(3):478-499). Consistency is the hard part, so reducing friction is the job.
- **Meals shown with "Not logged yet" and "+ Add" in muted type,** not green and not a warning. That reads as a gap to fill, not a failure.
- **No weight change since the last weigh-in on Today.** I agree. Day-to-day swings of 0.5 to 1.5 kg (water, salt, cycle) teach clients to fear the scale. Coaches read the weekly average, and that belongs on Progress.
- **No 7-day charts on Today.** I agree. A week of bars is a scoreboard. On a bad Tuesday it tells the client the week is already lost, and that's when "I'll restart Monday" sets in.

### Bad or risky

- **A. The "Mark day complete" hint reads like surveillance and never says what "complete" means.** "Your coach sees when you mark your day complete" tells the client they're being watched. It doesn't tell them what the coach needs: "this is everything I ate". Clients will mark good days and skip bad ones, so the coach's strongest signal ends up measuring the client's mood, not how complete the log is. Fix (copy for marketing to finalise): "Tells your coach this is everything you ate today." Keep it one line at 375.
- **B. Workout kcal on the client's Today ("310 kcal · Apple Watch").** If clients see calories burned next to calories eaten, they eat them back, or restrict to "earn" food. Watch estimates are poor too. `Evidence-based`: seven wrist devices were off by 27% to 93% on energy expenditure (Shcherbina et al., *J Pers Med* 2017). Fix: drop the kcal from the client's workout row and keep duration, heart rate and source. The coach still sees it. The ring target must never move with logged exercise. It doesn't as drawn, so keep it that way.
- **C. "0.7 kg to goal" every morning.** That's fine when the client is 0.7 kg away. At "11.4 kg to goal" on day 3 of a cut, it puts a demotivating number on the screen every morning, and a salty dinner makes it go up the next day. Many coaches hide goal weight from anxious clients or run blind weigh-ins. `Practitioner consensus` from my own roster and coach peers. `Assumption` on how common it is: test it by asking setup-call coaches whether they show clients their goal weight. Fix: give the coach a "Show distance to goal to client" switch on the target. When it's off, the tile uses the shipped "no goal, logged today" state (reading and unit only), so there's no new design. Log a "blind weigh-in" coach setting as a backlog item for clients with a history of disordered eating.
- **D. Protein's hue reads as alarm red in light theme when over target** (175 of 160 g, light frame). The founder rule says "never red", and a deep coral-red bar running past the notch reads as red to a client even if the token is technically "protein". Going over on protein is almost never a problem in practice. A red-looking bar teaches clients to undershoot it. Fix: designer checks the light-theme protein token so it doesn't read as an error colour. I'm not asking for a new colour system, only that this one case gets looked at on the drawing.
- **"Not cardio" under Strength training.** To a client this sounds like a mark against them. Fix: drop the sub-label. The coach knows what strength training is. If the grading needs a cue, use "Training".
- **"Activity" holds Weight.** It's a small thing, but clients look for weight under body, not activity. Section name is marketing's call. Something like "Today's targets" fits all three tiles.

## 3. Missing or wrongly prioritised for the coach

| Item | Ruling | Why |
|---|---|---|
| **Note to coach on the day** | **Add (change E, required)** | This is the "see why" in our product lens. Two words like "work dinner" or "sick, ate little" save a check-in DM. Gardnr has no day-level note today. The only notes are in the weekly check-in (`checkinQuestions.js`). Place it as an optional single line ("Anything your coach should know?") that shows after Mark day complete is tapped, and on past days. It's never required and never prompted by a nudge. |
| **"Ate off-plan" button or flag** | **Do not add** | It asks the client to confess, and "off-plan" is diet-culture language. Clients won't press it. They'll just stop logging. The free-text note covers the same ground without a verdict. |
| **"Copy yesterday's [meal]"** | **Upgrade from nice-to-have to required (change F)** | Repeat meals are why clients get tired of logging. Saved meals only covers what the client remembered to save. Put it in the "+ Add" sheet on an unlogged meal. No new screen. `Practitioner consensus`. It's the most-used shortcut in every logger I've had clients on. |
| **Hunger / energy / sleep daily ratings** | **Not on Today in v1. Backlog as `useful`** | Coaches use these weekly, and Gardnr's check-in already asks for energy, with custom rating questions. A daily rating adds 3 to 5 taps a day, and in my experience clients drop it by week two. If it's built later: coach turns it on, 2 items at most, one tap each, and sleep comes from Apple Health where possible so the client types nothing. |
| **Water** | **Not relevant for Today** | Little coaching value and a lot of logging burden. Coaches who care set it as a habit and rarely check it daily. |
| **Logging yesterday** | **Confirm in the past-day state** | Many clients log or finish the day the next morning. The past-day state must keep "+ Add", Mark day complete and the note live for at least yesterday. The template lists a past-day state but I couldn't see it drawn. Designer to confirm. |
| **Per-day logged marks on the week strip** | **Keep them off** | They turn into a streak, and a gap in the strip is a reason to give up on the week. The coach already sees gaps on the dashboard. |
| **Check-in pointer** | Keep. One copy point | On the day it's due it should say "Check-in due today". For fortnightly clients, include the date when it's more than 6 days away. |

## 4. Ruling: weekly cardio target

**Today shows the daily cardio target. Keep change 6 as the design lead wrote it. A weekly target goes to the backlog as `useful`, not `core`, and if it's ever built, the running total belongs on Progress and the coach dashboard, not on Today.**

Reasons:

1. **Today's job is today.** "80 of 120 this week" is a running total, and that's Progress's question (log-scope rule).
2. **Day plans already cover most real prescriptions.** Coaches mostly prescribe cardio as fixed sessions ("3 × 30 min LISS, Mon/Wed/Fri") or as a daily floor. Both fit per-weekday `day_plans`. One limit for the PM: `MAX_DAY_PLANS = 2` (`targetChecks.js`). A coach who already uses both slots for training-day and rest-day carbs can only add cardio days if they line up with those days. `Assumption` that this rarely bites: test it in setup calls.
3. **The real weekly case is flexible weekly minutes** ("150 min this week, your choice of days"). It matches how public guidelines frame activity (150 to 300 min of moderate activity a week, *Physical Activity Guidelines for Americans*, 2nd ed., 2018). Grading it per day makes every rest day look like a miss and makes Saturday's 60-minute ride look like over-compliance. That's a coach-side grading error, not a Today layout problem, so it's the reason for the backlog item. Nobody in `feedback.md` has asked for it yet. `Assumption`. Test: in the next 5 coach DMs or setup calls, ask "Do you set cardio per day, sessions per week, or minutes per week?"
4. **One state is missing from the template and must be drawn:** a day where the day plan sets cardio to 0 or blank while other days have a target. The tile then shows minutes only, with no "of" line and no bar. It must never show "0 of 0" and never "Rest day" in a tone that sounds like permission or a scolding. If the client logs nothing, "— min" is enough.

## 5. Measurements and photos

**Sites.** The six drawn (neck, chest, waist, hips, arm, thigh) are enough. Don't add more. More sites mean more tape error and more time with a tape on check-in day. What's missing is landmarks, not sites:
- "Waist" without a landmark means two clients measure two different things, and the same client measures differently from one month to the next. Default to "at the navel" and show a one-line landmark hint per site in the log sheet ("Hips: widest point", "Arm: relaxed, midway shoulder to elbow, same side each time", "Thigh: midway hip to knee, same side").
- Let the coach choose which sites a client measures. Many only want waist and hips, and for them six fields is a burden with no payoff. Neck matters only for a Navy-method body fat estimate, which Gardnr doesn't compute. Keep it, but don't select it by default.
- Calf and glute are sometimes asked for in physique coaching. Backlog them as optional sites the coach can switch on. Don't add them to the default grid.

**Reminder cadence: the template is wrong.** The brief says a 31-day reminder. The shipped logic is 28 days for the client reminder (`measurementCadence.js`, `STEADY_DAYS`), and 14 days for coach-side reads on a cut, based on a decision already made. Use the shipped helper, not a new number. Tape error is about 1 to 1.5 cm, so measuring more often than every 2 weeks is mostly noise and discourages clients (already recorded in that file).

**Photos.** "Progress photos · Last set Dec 1" as a quiet row is fine. Practice points:
- **No thumbnail on Today, ever.** A daily look at your own body on the home screen invites body checking.
- **Photos due should follow the measurement cadence and the check-in day,** not a separate clock. Coaches take photos and tape on the same morning (fasted, after the bathroom, same light and same clothes). Two separate reminders on two dates doubles the chore. When both are due, one line: "Photos and measurements due". Before that, the row stays muted with "Last set" and no nudge.
- **Never prompt photos more often than every 2 weeks.** A body doesn't change visibly faster than that, and weekly photos mostly produce disappointment. `Practitioner consensus`.

## 6. Change list for the next Figma pass

| # | Change | Owner |
|---|---|---|
| A | Mark day complete hint says what complete means: "Tells your coach this is everything you ate today." | Marketing (copy), designer (fit) |
| B | Drop kcal from the client's workout rows. The ring never adds exercise | Designer |
| C | Coach switch "Show distance to goal". Off = reading only. Backlog: blind weigh-ins | PM (scope), designer |
| D | Check that light-theme protein doesn't read as an error colour, especially past the notch | Designer |
| E | Optional one-line day note to the coach, after Mark day complete and on past days | PM (scope), architect (data), designer |
| F | "Copy yesterday's [meal]" in the "+ Add" sheet. Promote it to required | PM |
| G | Draw: cardio day with no target that day; past day with Mark day complete and note live | Designer |
| H | Measurement reminder uses `measurementStatus` (28 days), not 31. Landmark hint per site. Coach-picked sites | Designer, PM |
| I | Photos and measurements share one due line, tied to check-in day. No thumbnail on Today | Designer |
| J | Drop "Not cardio". Rename "Activity" if marketing agrees | Marketing |

A to F decide whether this screen gets honest, complete logs. G to J are polish and consistency.

## Open questions

- **PM, 2026-12-10:** day note (E). It's the cheapest way to answer "see why" and doesn't exist today. My proposal: one optional free-text line per day, visible to the coach on the client's day view. Risk if we skip it: coaches keep chasing context in DMs, which is the work Gardnr is meant to remove.
- **PM + architect, 2026-12-10:** flexible weekly cardio target. Backlog as `useful`. Don't size it until at least 3 coaches tell us they prescribe minutes per week.
- **Designer, 2026-12-10:** protein token in light theme past target (D). Raised here and not in the design system file, because it's a case for the drawing, not a new rule.

## Sources

- Patel ML, Wakayama LN, Bennett GG. Self-monitoring via digital health in weight loss interventions: a systematic review among adults with overweight or obesity. *Obesity* 2021;29(3):478-499. https://pmc.ncbi.nlm.nih.gov/articles/PMC8928602 (checked 2026-12-10)
- Shcherbina A et al. Accuracy in wrist-worn, sensor-based measurements of heart rate and energy expenditure in a diverse cohort. *J Pers Med* 2017;7(2):3. https://pubmed.ncbi.nlm.nih.gov/28538708/ (checked 2026-12-10)
- U.S. HHS. *Physical Activity Guidelines for Americans*, 2nd ed., 2018 (150 to 300 min a week of moderate activity). From memory, not re-checked today.
- Tape error and re-measure cadence: `src/utils/measurementCadence.js` and the decision it cites.

## Founder ask: merge Activity and Workouts (2026-12-10)

**Verdict: approve with changes.** One section is fine for clients and costs the coach nothing, as long as the button keeps the shipped label and every session row stays visible under the tiles. One correction to the reasoning: only cardio sessions feed a tile. Strength sessions feed no number, and Weight has nothing to do with workouts. So the session list is the only place a strength session shows up on Today, which is why it has to stay a full list. `Practitioner consensus`, from my own roster: clients describe a lifting session as "my workout", never as "activity".

**1. Button label: "Log workout" (the shipped string, `today.workouts.add`).** A client who just lifted is looking for "workout". "Activity" reads as steps and walking, and a section called Activity that holds Weight already blurs that (change J). "Add activity" beside that heading could also read as "add steps" or "add weight". "Log" matches "Log food" and the other verbs on the page. Keeping the shipped string also keeps this a look-only change with no copy reopened. `Assumption`: a quick test would settle it. Give 5 clients the merged page and ask "Where would you log today's leg session?"

**2. What the coach loses: nothing, provided three things hold.** The coach reads sessions in their client view, not on the client's Today, so the move itself hides nothing from them. What matters is that the client can still check what's logged:
- **One row per session**, with duration, detail line, source ("Logged by you" vs Apple Watch) and the more menu for edit and delete. A client who can't see that the watch already imported their run logs it twice, and the cardio minutes the coach grades on come out inflated. Strength rows must not be folded into the cardio tile or hidden behind it.
- **"No workouts yet" stays** when the list is empty, so a missed session looks like a gap to fill, not a blank.
- **The link row's "Log a workout" goes** once the button sits by the heading (design-verdict line 232 already says so). Two entry points one block apart is clutter, not help.

Not reopened: workout kcal on client rows (founder declined my change B). It stays as shipped.
