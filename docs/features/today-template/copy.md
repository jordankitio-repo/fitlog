# Today template: copy deck

Marketing, 2026-12-10. Reads: `design-verdict.md` (Copy keys + limits), `docs/design-system.md` rule 0 (no em dash in strings; "—" only as an empty value), `src/pages/Log.jsx`, `src/utils/todayCells.js`, `src/utils/firstWeekCopy.js`, `src/utils/reelPolishCopy.js`. Voice: plain, client-facing, no grading words, no guilt around misses or over-target days.

SHIPPED = already in code, keep verbatim. NEW = engineer pastes. CHANGED = drawn text I would not ship as drawn; the final string is in the table.

## Copy deck

| Key | Final string | Status | Len | Limit | Note |
|---|---|---|---|---|---|
| `today.title` | Today | SHIPPED | 5 | | Past day: day label ("Mon, Dec 8"), as Log.jsx does. |
| `today.date` | Tue, Dec 9 | SHIPPED | 10 | | Formatted date, not a string. |
| `today.checkinDue` | Weekly check-in due Fri | SHIPPED | 23 | | `firstWeekCopy.client.today.checkinDue(cadence, day)`. At 320 it must truncate or wrap to 2 lines, never push the chevron out. |
| `today.nutrition.heading` | Nutrition | NEW | 9 | 12 | |
| `today.nutrition.calories.of` | of 2,100 kcal | SHIPPED (format) | 13 | | Today's `todayCells` gives "of 2,100" with no unit. Add " kcal" on the ring only. |
| `today.nutrition.noTarget` | No target | SHIPPED | 9 | | Same for ring and macros. Grey, not amber. |
| `today.meals.empty.title` | No meals yet | NEW | 12 | 20 | Replaces shipped "Nothing logged yet today" (24) on this screen. |
| `today.meals.empty.body` | Meals show up here once you log them. | CHANGED | 37 | 60, one line at 375 | Drawn line is 49 chars and lists "snacks", but the slot is labelled "Snack". Drawn line likely wraps at 375 inside the card padding (about 44 chars fit at `--text-sm`). |
| `today.meal.notLogged` | Not logged | CHANGED | 10 | 16 | Drawn "Not logged yet" is a third variant. Unify with the activity tiles. |
| `today.meal.add` | Add | NEW | 3 | 6 | Aria-label per row: "Add to Breakfast" etc. (see below). |
| `today.meal.addAria` | Add to {meal} | NEW | 18 max | | Screen reader only. |
| `today.dayComplete.button` | Mark day complete | SHIPPED | 17 | | Existing key, unchanged. |
| `today.dayComplete.done` | Day marked complete. Tap to undo | SHIPPED | 32 | | Unchanged. |
| `today.dayComplete.hint` | Your coach sees when you mark your day complete. | SHIPPED | 49 | | `dayCompleteHintNoName`. With a name: "{First} sees when you mark your day complete." Wraps to 2 lines at 320, fine under the button. |
| `today.activity.heading` | Activity | NEW | 8 | | Omitted when 0 tiles are visible. |
| `today.tile.steps.of` | of 10,000 | SHIPPED (format) | 9 | | Must hold "12,450" and "of 10,000" in a third-width tile at 320 (see section 4). |
| `today.tile.cardio.of` | of 40 min | SHIPPED (format) | 9 | | Daily target, per verdict change 6. |
| `today.tile.weight.toGoal` | 0.7 kg to goal | CHANGED | 14 | | Shipped sub is "0.7 to go" / "0.4 below goal" with no unit (todayCells). Proposed: "{n} {unit} to goal" and "{n} {unit} past goal". Also "At goal" (SHIPPED). |
| `today.tile.weight.last` | Last Dec 6 | SHIPPED | 10 | | Coached, not logged today. |
| `today.tile.notLogged` | Not logged | SHIPPED | 10 | | Solo, not logged. |
| `today.tile.empty` | — | SHIPPED | 1 | | Empty value only. |
| `today.links.workout` | Log a workout | SHIPPED | 13 | | `REEL_TODAY.workoutLink`. |
| `today.links.steps` | Log steps | SHIPPED | 9 | | `REEL_TODAY.stepsLink`. |
| `today.links.weight` | Log weight | SHIPPED | 10 | | `REEL_TODAY.weightLink`. |
| `today.links.label` | Log something else | SHIPPED | 18 | | Screen-reader name of the link row. |
| `today.workouts.heading` | Workouts | SHIPPED | 8 | | |
| `today.workouts.empty` | No workouts yet. | SHIPPED | 16 | | |
| `today.workouts.add` | Log workout | SHIPPED | 11 | | Shipped is "+ Log workout" (plus is an icon, not typed). |
| `today.workouts.rowMeta` | {Type} · Logged by you | CHANGED | | | See section 2. "Not cardio" is not a label a client should read. |
| `today.measurements.heading` | Measurements | SHIPPED | 12 | | |
| `today.measurements.log` | Log | SHIPPED (check) | 3 | | Add aria-label "Log measurements". |
| `today.measurements.due` | It's been 31 days since your last measurements. A good time to update them. | SHIPPED | 75 | | `{n}` is a number from `measurementStatus`. Wraps to 3 lines at 320; acceptable in a callout. |
| `today.photos.heading` | Progress photos | SHIPPED | 15 | | |
| `today.photos.last` | Last set Dec 1 | SHIPPED | 14 | | |
| `today.photos.none` | Front, side and back | SHIPPED | 20 | | |
| `today.cta.logFood` | Log food | NEW (as pinned label) | 8 | 12 | Primary. The one green on the page. |
| `today.cta.savedMeals` | Saved meals | SHIPPED (without the count) | 11 | 12 | Drop the "(n)" in the pinned bar; it will not fit with Log food at 320. Count stays inside the sheet. |
| `today.notice.offline` | You're offline. Reconnect to log. | CHANGED | 33 | | See section 2. The drawn line promises a save the app does not make. |
| `today.notice.loadFailed` | Couldn't load today. | NEW | 20 | | When a past day is open, use "Couldn't load that day." |
| `today.notice.retry` | Try again | SHIPPED | 9 | | Same label as existing toasts. |

## Strings to change, with reasons

1. **Offline notice.** Drawn: "You're offline. What you log saves when you're back." The code has no write queue. `featurePagesContent.js` lists offline as NOT claimed anywhere, and the service worker precache is not a product promise. A client who logs a meal on a train and loses it will not forgive that line. Final: "You're offline. Reconnect to log." (33). Plain, true, no blame.
2. **Meals empty body.** Drawn: "Breakfast, lunch, dinner and snacks show up here." Final: "Meals show up here once you log them." Shorter (49 to 37), fits one line at 375, and drops the plural "snacks" that does not match the "Snack" slot label. If the designer wants the slot names named, use "Your meals show up here." and let the empty slot rows do the naming.
3. **Meal "Not logged yet" to "Not logged".** "Yet" adds an expectation, which reads as a nudge on a day the client is not logging. It also makes a third string for the same state ("Not logged" on tiles, "Nothing logged yet today" in the shipped empty card). Final: "Not logged" everywhere. Saves 4 chars at 320.
4. **Weight sub.** Drawn "0.7 kg to goal" is clearer than what ships ("0.7 to go", no unit), and the unit matters because the tile's value may be in lb while the goal is in kg. The shipped "0.4 below goal" is direction language that is wrong for a bulk. Final: "{n} {unit} to goal" either side of the goal, or "{n} {unit} past goal" if the founder wants the side said. I recommend "to goal" both ways so the line never reads as good or bad. Engineer: this touches `todayCells.js` and its test; PM to confirm it is in scope.
5. **Workouts row meta, "Not cardio · Logged by you".** Cannot tell what this is. If it is a type label, a negative type ("Not cardio") is jargon and reads like an error. Final: type name as the client logged it ("Strength", "Run") then " · Logged by you" only on a coached account where the coach also writes entries. Otherwise omit the source. Designer to confirm what the Figma row stands for.
6. **Saved meals count.** Shipped button is "Saved meals (3)". In the pinned pair the count is dropped (see table).
7. **"of 2,100 kcal".** Fine, but the unit exists only on the ring. Macro rows stay "of 160g" as shipped. Do not add "kcal" to the macro rows.
8. **Over-target.** No string. No "over", no "left", no "remaining", no tone (verdict change 4 already says so). The ring numeral and "of 2,100 kcal" carry it. Screen reader label: "Calories 2,350 of 2,100". Do not add "over".
9. **Check-in pointer.** "Weekly check-in due Fri" is a date, not a nag. Once the day passes unsubmitted, keep the shipped wording on the due day only; do not add "overdue" or "missed" to this screen.

## Inconsistencies

| Pair | Verdict |
|---|---|
| "Log workout" (button) vs "Log a workout" (link row) | Both shipped, different jobs. The link row is `REEL_TODAY` (tested, verbatim from reel-polish copy.md): "Log a workout · Log steps · Log weight". The button is the empty-state action. Leave both. If one pass is wanted, change the link, not the button, but that reopens a tested file, so I would not. |
| "Not logged" (tiles) vs "Not logged yet" (meals) | Make both "Not logged". |
| "Snack" (slot label in `meals.js`) vs "snacks" (empty body) | Fixed by dropping the list from the empty body. |
| "Nothing logged yet today" (shipped Log empty card) vs "No meals yet" (template) | Different screens once the template ships; on Today use only "No meals yet". Retire the old line there. |
| "Last Dec 6" vs "Last set Dec 1" | Different objects (weigh-in vs photos). Fine. |
| "Log" (measurements button) vs "Log food" / "Log workout" | A bare "Log" under a "Measurements" heading is clear; add `aria-label="Log measurements"`. |
| "to go" (shipped weight) vs "to goal" (drawn) | Use "to goal". |
| "Saved meals" with and without count | Count inside the sheet only. |

## Fails at 320 px or breaks a limit

- `today.meals.empty.body` (drawn): within the 60 limit on paper, but 49 chars cannot be one line at 375 with card padding, so it breaks the "one line at 375" requirement. Fixed by the shorter string (37).
- `today.tile.weight.toGoal` "0.7 kg to goal" (14) in a third-width tile at 320 (about 88 px of text width): will wrap or clip at `--text-xs`. Allow 2 lines for the sub, or fall to the 2 + 1 layout the verdict already allows. The tile value row also has to hold "104.6 kg" with unit. Needs a size check in the build.
- `of 10,000` under "12,450" in a third-width tile at 320: tight. Verdict's fallback (2 + 1) applies.
- `today.checkinDue` "Weekly check-in due Fri": 23 chars plus icon and chevron at 320 is about 250 px of a 288 px row. Holds at `--text-sm`, but "Biweekly check-in due Wed" (25) may not. Allow one wrap.
- `today.measurements.due` (75 chars): 3 lines at 320 in a callout. Not a limit break (no limit set), but check the callout does not push Progress photos off the first scroll.
- Pinned bar: "Saved meals" (11) + "Log food" (8) in two `md` buttons at 320 with a 12 px gap and 16 px side padding: 288 px total, each button ~138 px. "Saved meals" at `--text-sm` medium is about 80 px. Holds, but only without the "(n)" count and without an icon. Keep both icon-free in the pinned bar.
- `today.notice.offline` (33) and `today.notice.loadFailed` + "Try again" on one row: wraps to 2 lines at 320; Notice must allow that.

No string breaks a designer limit on character count. The one that fails by fit, not count, is the meals empty body.

## Rules check

- No em dash in any string. "—" appears only as `today.tile.empty`.
- Middle dot is used only as a separator in the link row and workout meta, both shipped patterns.
- No grading words (over, under, missed, behind, good, bad), no streak-loss lines, no price, trial or card.
- Nothing claims offline saving, sync speed, or anything the code does not do.

## Sheet verbs + empty day (2026-12-11)

Marketing, answering design-verdict.md "Build QA (2026-12-11)" items 4 and 18. Strings read from `src/pages/Log.jsx` on `feat/today-redesign`.

### Item 4: one verb pattern

- **Create: "Log {thing}".** The page already says "+ Log" on section buttons and "Log food" on the pinned button, and the link row says "Log steps", "Log weight". Opening a sheet with "Log food" and submitting it with "Add entry" is two words for one act. "Add entry" is the outlier. Retire it.
- **Edit: "Update {thing}"**, same noun as the create label. Bare "Update" goes: it is the only submit that names nothing.
- **Noun is the thing, not the word "entry".** "Update entry" is system language; a client edits a food, a workout, a weight.
- **Copy from another day:** "Log {n} item(s)" plus where it goes, only when the day is not today: "Log 3 items" today, "Log 3 items to Dec 8" on a past day. "Add" is dropped for the same reason as above. The shipped line also prints `selectedDate` raw (`2026-12-08`) on a past day; use the same short day label as the page title ("Mon, Dec 8"), so the string is "Log 3 items to Mon, Dec 8".
- **Saved meals:** the per-row "Log" button, "Cancel" toggle and "Log to:" prompt already follow the pattern. No change.
- The Add food sheet submit "Log food" is the same label as the pinned page button that opens it. That is fine: one verb, one act, and the sheet title already says what you are in.
- Sheet titles are not touched here.

| Key (engineer: add if absent) | Where | Current string | New string |
|---|---|---|---|
| `addFood.submit` | Add food, new (`Log.jsx:2529`) | Add entry | Log food |
| `addFood.update` | Add food, editing (`Log.jsx:2529`) | Update entry | Update food |
| `workout.submit` | Workout, new (`:2963`) | Log session | Log workout |
| `workout.update` | Workout, editing (`:2963`) | Update session | Update workout |
| `steps.submit` | Steps, new (`:2983`) | Log steps | Log steps (no change) |
| `steps.update` | Steps, editing (`:2983`) | Update | Update steps |
| `weight.submit` | Weight, new (`:3004`) | Log weight | Log weight (no change) |
| `weight.update` | Weight, editing (`:3004`) | Update | Update weight |
| `measurements.submit` | Measurements, new (`:3025`) | Log measurements | Log measurements (no change) |
| `measurements.update` | Measurements, editing (`:3025`) | Update | Update measurements |
| `copyDay.submit.today` | Copy from another day, target is today (`:2927`) | Add 3 items to today / Add 1 item to today | Log 3 items / Log 1 item |
| `copyDay.submit.past` | Copy, target is a past day (`:2927`) | Add 3 items to 2026-12-08 | Log 3 items to Mon, Dec 8 (1 item: "Log 1 item to Mon, Dec 8") |
| `savedMeals.row.log` | Saved meals, row button | Log | Log (no change) |
| `savedMeals.row.cancel` | Saved meals, row button open | Cancel | Cancel (no change) |
| `savedMeals.pick.prompt` | Saved meals meal picker | Log to: | Log to: (no change) |

Singular and plural: "1 item", "n items", as the shipped ternary does. The "Mon, Dec 8" label is the page's own `dayTitle` format (`weekday short, month short, day numeric`), so build it from that, not from the ISO string.

Widths: longest is "Log 3 items to Mon, Dec 8" (25 chars) in a full-width `md` button, fine at 320. "Update measurements" (19) in the pinned footer beside a ghost Cancel at 320: about 150 px of button, holds at `--text-sm` medium; if it wraps, the engineer should tell me and I will cut to "Update" only for that one sheet.

### Item 18: empty day

| Key | Where | Current string | New string |
|---|---|---|---|
| `today.empty.title` | Empty diary, today (`Log.jsx:2275`) | Nothing logged yet today | Nothing logged yet today (no change) |
| `today.empty.title.past` | Empty diary, any other day | Nothing logged yet today | Nothing logged on {dayTitle}, e.g. "Nothing logged on Mon, Dec 8" |

- `{dayTitle}` is the same day label the page title already shows on a past day.
- "Nothing logged on Mon, Dec 8" states a fact. It does not say "missed" or "empty".
- On the redesigned Today body the title is "No meals yet" (`today.meals.empty.title`), which names no day, so it is correct on any day as is. The two lines above apply only where the old diary empty card still renders. If the old card is gone in the build, item 18 closes with no string change.
- Not a copy call, but visible next to this line: the primary button on the empty card says "Log your first meal" (`firstMeal.button`) and shows on a past day too. For a past day it reads oddly if the client has logged before. Engineer: show it only when `isToday`; on a past day show no button, just the "Search a food or scan a barcode." line. Designer to confirm.

### kcal, not cal

Confirmed by grep: every other kcal string in the sheets is "kcal". Two "cal" remain, both in Saved meals meta, matching design-verdict item 5.

| Key | Where | Current string | New string |
|---|---|---|---|
| `savedMeals.meta.suggestion` | Saved meals, suggested group (`Log.jsx:2784`) | `Lunch · 3 items · 443 cal · 33g P · 44g C · 15g F` | `Lunch · 3 items · 443 kcal · 33g P · 44g C · 15g F` |
| `savedMeals.meta.own` | Saved meals, own group (`Log.jsx:2838`) | `3 items · 443 cal · 33g P · 44g C · 15g F` | `3 items · 443 kcal · 33g P · 44g C · 15g F` |

Related, from item 6 (not a verb, same file): Copy macro line `P: 33g · C: 44g · F: 15g` becomes `33g P · 44g C · 15g F` (`Log.jsx:2920`). Add `Calories` field labels stay "Calories" with the "kcal" unit inside the box; that is already correct.

No em dash, no price, no grading word in any string above.
