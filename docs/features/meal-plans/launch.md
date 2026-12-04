# Suggested meals: launch

Rev 1 · 2026-12-04 · Marketing. Built from `research/verdict.md`, `research/marketing.md`, `spec.md` rev 1, `ux.md` rev 1 and `copy.md` rev 1.

## 0. Gates (read first)

Nothing in sections 2 to 4 goes out until **both** are true:

1. The feature is live on gardnr.fit (merged, prod migration applied, `delete-account` redeployed).
2. A lawyer has looked at the feature wording and the Terms health-disclaimer section (verdict.md legal guardrail 6; it folds into the legal-drafts phase of the compliance program).

The one exception is the research DM question in §3a. It asks about the coach's practice and does not describe a feature, so it can go out now.

Billing is off. No piece below mentions a price, trial, card or paid tier.

## 1. Positioning

**One line:** Write a few meals for a client. They log one with a tap, and you see how often they do.

Why this line: it says what the coach does, what the client does and what the coach gets back, and each part is something the code does (spec AC 2, 13, 7). It also ties back to the main pitch, "see who's slipping before they go quiet". When a client drifts, the coach can check whether the meals they suggested are being logged.

**Correction to my research line.** marketing.md §7 said "suggest meals from your own saved meals". The build does not do that: the coach writes each suggestion for one client through food search, or copies a meal the client already logged ("Suggest this meal"). There is no coach meal library (spec §6 cuts templates). Do not reuse the old line.

### Wording guardrails (all channels: landing, IG, DMs, help)

| Never say | Why | Say instead |
|---|---|---|
| meal plan, meal planning, nutrition plan, diet plan | Founder rule [F]; it is also the act certification bodies warn non-RDs about (marketing.md §5) | suggested meals |
| custom, personalized, tailored, built for each client, prescribe | Reads as individualized advice, the line US states draw (verdict.md legal) | "meals you write", "meals you suggest" |
| AI, smart, generated, auto-built | There is no AI in this feature, ever in v1 [F] | (nothing: the coach writes them) |
| recipes, grocery list, PDF, meal prep, swaps | None of these exist (spec §6) | |
| "see if clients follow your meals", "adherence score", "compliance grade" | The figure counts days the client tapped Log on that meal. Foods logged by hand do not count (AC 9), and there is no grade (AC 8) | "see how often each one gets logged" |
| diabetic, gut health, allergy-friendly, any condition | No condition fields (AC 26); condition-specific meals are medical nutrition therapy | |
| "your client sees how often they log it" | The client never sees the count (ux.md U10) | |
| "Gardnr suggests meals" | Gardnr suggests nothing. The coach does | "you suggest meals" |

Every IG post, DM and help page also follows the brand rules: plain, specific, no hype, no em dashes, signed with the founder's first name only from the Gardnr IG account.

## 2. Landing page

**No change now** (spec AC 29). Verdict.md also rules out any hero change, ever, for this feature.

After both gates in §0, one FAQ item may go into `faq.items` in `src/pages/landingContent.js`, in the same PR that adds its entry to the verified-claims comment at the top of that file. Not an `instruments` item: that section's h2 is "Three things a spreadsheet will never do for you.", so a fourth item would break the headline, and this feature is not one of the three reasons a coach signs up. Exact text for that later PR:

```js
// Claims comment, add under "Claims here, and how each was verified":
//   - "suggested meals, logged with one tap, days counted"
//                            → suggested meals table + coach section in
//                              ClientView; inline Log on the client's Today
//                              slot; figure counts distinct dates with a
//                              nutrition_log row linked to the suggestion
//                              (last 14 days). Coach-written only; no AI path.

// faq.items, insert after 'How many clients can I coach?':
{
  q: 'Can I give clients meals to eat?',
  a: 'Yes. You can write a few suggested meals for each client, like a lunch for training days. They show up in that slot on the client’s Today screen, and they log one with a tap. You see how many of the last 14 days each one was logged. Days are still graded against the targets you set.',
},
```

Uses curly apostrophes to match the file. "Days are still graded against the targets you set" is there for macro coaches who don't want a meal-plan app.

## 3. Outreach DMs (Gardnr IG, signed with the founder's first name)

### 3a. Research question: can send now

Add to the existing coach DMs, as verdict.md Q2 recommends:

> Quick one: do you send clients meal plans, sample days, or just targets? Trying to build the right thing.
> {founder first name}

This is the one place the words "meal plans" appear, because it quotes the coach's own world back to them as a question. Count replies in three buckets (plans / sample days / targets only) in `outreach/coach-list.csv`. Verdict.md: revisit a fuller version only if "plans" is about a third of replies or more **and** coaches already using Suggested meals ask for more.

### 3b. Feature angle: after both gates

Use only with a coach who said "sample days" or "plans" to 3a, or whose posts show sample meals. Do not lead cold outreach with it. The main pitch stays "see who's slipping".

> You mentioned you send clients sample meals. In Gardnr you can write those meals right on the client's page. They show up in their Breakfast or Lunch slot and they log one with a tap. Then you see how many of the last 14 days each one got logged, so when someone drifts you know if it's your meals they're skipping.
> Free while we're in early access. Want me to set you up?
> {founder first name}

Claim check: "write those meals right on the client's page" (coach section on ClientView), "they log one with a tap" (inline Log), "how many of the last 14 days" (figure). "Free while we're in early access" is an existing verified landing claim.

## 4. Instagram concepts (Gardnr IG, after both gates)

All three use real screens from the build (screenshots from the review matrix, demo data only, no real client names). No stock food photos: Gardnr shows the app, not plates.

### Concept 1: carousel, "The lunch you sent in a DM"

- Slide 1 (hook, over a mock DM screenshot): "You sent the lunch. Did they eat it?"
- Slide 2: the coach modal with "Chicken rice bowl" and three foods. Text: "Write the meal once, on the client's page."
- Slide 3: client Today screen, Lunch slot, "From your coach" row with Log. Text: "It shows up in their Lunch slot. One tap logs it."
- Slide 4: coach row, "Logged 4 of last 14 days". Text: "You see how many days it got logged."
- Slide 5 (CTA): "Suggested meals, in Gardnr. Free in early access. Link in bio."

Caption: "Most coaches send sample meals in DMs, then have no idea if the client ate them. Now you write them in Gardnr and they show up where your client already logs. Free in early access, link in bio."

### Concept 2: single post or reel, "They already ate a good lunch"

- Screen recording: coach scrolls the client's Nutrition log, presses "Suggest this meal" on a logged lunch, the modal opens with the foods filled in, coach names it and saves.
- On-screen text: "Your client already ate a lunch you like. Make it the one you suggest. Two clicks."
- Caption: "The easiest suggested meal is one your client already eats. Press 'Suggest this meal' on a logged meal and the foods and amounts come with it."

Check "Two clicks" against the build before posting: "Suggest this meal", then Save (if the slot held one named meal, the name is filled in too). If the name has to be typed, change the line to "A few seconds."

### Concept 3: carousel for macro coaches, "Targets stay the scorecard"

- Slide 1: "Suggested meals don't change how Gardnr scores a day."
- Slide 2: per-day grade vs targets (existing screen). "Days are still graded against your targets."
- Slide 3: Today slot with a suggestion. "A suggested meal is just a faster way to log."
- Slide 4: "Didn't add any? Your clients see nothing new."

Why this one: macro coaches are most of our list and many sell "no rigid meal plans" (marketing.md §1). This tells them the feature does not turn Gardnr into a meal-plan app. Claims: AC 21 (no grading change), AC 16 (nothing shows with zero suggestions).

## 5. Help article (publish after the feature is live)

Title: **Suggested meals**

**What it is.** You write a few meals for one client. Each one shows up on the client's Today screen, in the slot you picked, and they can log it with one tap. You see how many of the last 14 days each meal was logged.

**Add one.**
1. Open the client's page and go to **Suggested meals**.
2. Click **Add meal**.
3. Give it a name, pick where it shows (Breakfast, Lunch, Dinner or Snack), and search for each food. Change the amounts to what you want.
4. If the client has day types, like a training day, pick the days it shows on. Pick none and it shows every day.
5. Click **Save**. The client sees it the next time they open Today.

**Start from something they already ate.** In the client's Nutrition log, find a meal you like and click **Suggest this meal**. The foods and amounts are filled in. Name it, check it and save.

**What your client sees.** If a slot is empty that day, they see up to 2 of your meals there, labelled "From your coach". If you added more, they tap "more" to see the rest in Saved meals. They can tap a meal to see the foods before logging. Once they log anything in that slot, your suggestions stop showing there. A logged suggestion is a normal entry: they can change the amounts or delete it, like any food. Clients can't edit or delete your suggestions.

**What "Logged 4 of last 14 days" counts.** The number of days, out of the last 14, that the client logged that meal from your suggestion, with its Log button or with Repeat on a meal they logged from it. Logging the same meal twice in a day counts once. If they add the same foods by hand, or copy a day, it doesn't count. Days are still graded against the client's targets, not against your suggested meals.

**Edit or delete.** Click a meal in the list to change it or delete it. Meals the client already logged stay in their diary either way.

**If a client leaves.** They keep the meals you wrote and can still log them, but they can't change them. You lose access to them, like the rest of that client's page.

**Limits.** Up to 30 suggested meals per client and 20 foods per meal.

**If you delete your account.** If you delete your Gardnr account, the suggested meals you wrote are deleted too. Food your clients already logged stays in their diary.
