# Today template: PM review

PM, 2026-12-10. Reviewed: the four exports from Figma Ge7GpgAfxHFatUtykrkroN, "Today template · ring · state matrix" (logged dark 390, over-target light 390, 320, 1280 web). Read against `design-verdict.md` (round 1), `copy.md` (marketing), `docs/features/BACKLOG.md`, `docs/team/decisions.md` and `discoveries.md`, the log-scope rule, and the shipped code (`src/pages/Log.jsx`, `src/App.jsx`, `src/utils/chartRange.js`, `supabase/functions/nutrition-coach/index.ts`). `coach-review.md` and `architecture-review.md` were not in the folder when I finished; nothing below waits on them, but Q1 and Q4 name them.

## 1. Verdict: NOT YET

The direction is right, and round 1 landed. On the exports I checked off verdict changes 1-9, 11-15: no 7-day bars; no weight delta; cardio "of 40 min" daily; one ring; neutral labels; tiles fall to 2 + 1 at 320; Mark day complete is back with its hint; Saved meals is muted; per-meal Add is grey; the check-in pointer is back. Lens check: this screen exists so a client logs faster and more completely. That gives the coach more complete days and more `day_complete` signals to read. It passes.

It is not ready for the founder to sign off as a template, for five reasons:

1. **No empty state in what I was sent.** The founder asked for empty and logged. The four exports are all logged. The empty, first-ever-day frame is the one that matters most for activation: the client opens it minutes after the invite. I need it exported, in dark at 390, before sign-off.
2. **Shipped entry points disappear.** Today ships "+ Add food", "Scan barcode" and "Copy day" (`Log.jsx:2790-2817`). The template shows only Log food and Saved meals. If barcode and copy now live inside the Log food sheet, the template has to say so in one annotated frame. If they are gone, that is a regression in time-to-log, the one measure the coach lead told us to judge this screen by (`discoveries.md`, 2026-12-09). Either way, the founder should not approve a screen that hides how a client repeats yesterday.
3. **The client setup row is missing.** Feature #7 (live) puts a dismissible "Add to Home Screen" row on Today for iOS web clients who have not installed (`Log.jsx:2095-2110`). Every client is on the web app until the App Store ships, so it is the most common state in the first week. It needs a slot (under the check-in pointer, same `today-due` style) and a frame.
4. **The frames don't agree with each other.**
   - Measurements has a "Log" button in the dark frames and a "..." menu in the light one.
   - Workouts meta reads "Not cardio", which marketing has already flagged (`copy.md` #5).
   - The empty-meal string differs from the copy deck ("Not logged yet" against "Not logged").

   A template is a reference. If the reference disagrees with itself, the engineer will have to guess.
5. **1280 needs another pass.** The right column starts about 90px below the left. A wide empty block sits top right, beside the header actions. Saved meals and Log food float above the week strip, away from the meals they add to. The verdict asked for the pair to sit in the Nutrition header. Fixed-width right column, aligned to the top of the week strip.

None of these is a rethink. One more designer round (round 2 is reportedly in progress) plus the founder answering Section 3 gets this to READY.

## 2. Scope and sequencing

**What this is.** It is a redesign of a shipped page: `/log` (`Log.jsx` plus `TodayPanel`). It is not a new feature. The template is the design reference. Building it is a feature branch (`feat/today-redesign`) through the normal workflow: spec (mine), ux.md, design.md, copy (done), build, sign-off, then the founder's go-live. I would not call the template "done" until the build is signed off. Templates that sit unbuilt rot as the shipped page keeps changing.

**Size and risk (my estimate; the architect confirms).** No migration and no edge-function deploy, if AI feedback is only hidden (Q3) and copy-yesterday reuses `fetchCopyEntries` (Q4). It is front-end work on the busiest file in the app. Medium build, low data risk, high regression risk, so the acceptance criteria below lean on "nothing shipped is lost".

**Order.**
1. **#11 Reel polish finishes first and goes live.** It is in build on `feat/reel-polish` and changes the same Today tiles, totals and copy (`reelPolishRules.test.js`). Two branches rewriting `Log.jsx` at the same time means a guaranteed conflict and a re-review.
2. **#12 Today redesign: queue it next, once the template is signed off.** It helps every coached client log, and it is the client screen shown in every reel, landing flow and demo. For a coach deciding "will my clients actually use this", it is the product. It does not need to wait for the Progress, Coach and Profile templates, because the log-scope rule already fixes the boundary between Today and Progress.
3. **Layer 2 coach cockpit (check-in cadence, questionnaire builder, habits) after #12.** Each of those needs migrations and RLS. No coach has asked for them yet: `feedback.md` has no cockpit theme, and prod still has no accounts. The coach dashboard already does the spotting and triage. When #12 is live, the founder picks between Layer 2 cadence and #4 Help pages. The tiebreaker is what the outreach DMs say coaches miss.
4. **#4 Help pages and #5 Branded posts keep their places.** With no coaches, help pages save no support time yet.

I am not adding #12 to `BACKLOG.md` now. Only `feat/client-setup-guide` was meant to edit it while it was open, and the founder has not settled the order. It goes in when the founder agrees.

**Out of scope for #12 (cut, and why):**
- 7-day charts and weight delta (decided).
- A weekly cardio target (Q1).
- Any AI on Today (decided; see Q3).
- Redrawing Progress (its own template).
- Swipe between days (the week strip and its arrows cover it).
- Desktop beyond 1280/1512 (no web-only client exists yet).
- New haptics beyond what reel-polish ships.

## 3. Parked questions: decisions and recommendations

**Q1. Weekly cardio target ("of 120 this week"). Decision: no, not in this template or #12.**
- Today compares only with today's goals. A weekly running total is Progress territory.
- The data model holds a per-day target (`targets.cardio_minutes`, graded per day in `targetHistory.js`).
- A coach who prescribes "3 × 40 min" can already express it with per-weekday `day_plans`: 40 on Mon, Wed and Fri, and 0 on the other days.
- I am sending the idea to the coach lead for a practice check: do coaches prescribe cardio weekly in a way day_plans cannot express (for example "150 min, any days")?
- If yes, it comes back as its own backlog item, with a Progress-side display and an architect sizing. It does not go on Today.
- What would change my mind: two or more coaches in DMs asking for a flexible weekly cardio total.

**Q2. Progress defaulting to the W range. Recommendation: no change now; decide it in the Progress template.**
- It is a one-line change (`chartRange.js:45`, `DEFAULT_RANGE = 'M'`).
- The founder's liking of the 7-bar look is not evidence about what a client needs on Progress. M shows direction, and direction is that tab's job. W mostly repeats the week the client just lived through on Today.
- The weekly check-in already covers the "how was my week" moment.
- Settle it on the Progress drawing, where W and M can be compared side by side. Don't settle it here as a consolation for the bars we removed from Today.

**Q3. AI feedback. Correction first: it is not dead.**
- `SOLO_BILLING_ENABLED = false` (`App.jsx:57`) makes `hasSoloPremium` true for every non-client (`App.jsx:537-540`).
- So every solo user sees "Get AI feedback" on Today today (`Log.jsx:2856-2875`). It calls the deployed `nutrition-coach` function, capped at 30/hr with a 6-hour cache. Coached clients never see it.
- It is a live free solo feature that writes interpretive prose about a client's day, not a dead paywall.

Recommendation: **remove it from Today in #12 (front-end only). Leave the `nutrition-coach` function deployed and unused, and retire it later as a separate cleanup with the founder's go.**

Why remove it:
- It serves neither half of the lens. It does not help a coach spot or act on a client. A solo user's AI note also does not pull them toward a coach. If anything it stands in for one.
- It is the only purple "ai" button on a screen with one green.
- It is an Anthropic cost with no user behind it.

Risks to clear first:
- `Privacy.jsx` and `Profile.jsx` mention AI processing. Marketing and the privacy copy owner must update those in the same branch, so the policy never describes a feature we removed. (The reverse, a removed disclosure with the feature still live, would be worse.)
- Landing and feature pages must not claim it. Marketing to grep before build.
- Deleting the function and the `SoloUpgrade` plumbing touches prod. That is the founder's call, not part of #12.

**Q4. "Copy yesterday's meal". Recommendation: in scope, as the smallest version.**
- Copy-day already exists (`Log.jsx:2798-2817`: defaults to yesterday, pick entries, copy).
- The per-meal version is that same plumbing filtered by `meal`. It appears as one row, "Same as yesterday", inside the meal's "+ Add" sheet, and only when yesterday has entries in that meal.
- Tapping it copies those entries to today's slot, with a toast and Undo.
- The whole-day "Copy day" stays reachable inside the Log food sheet, so nothing shipped is lost.
- Why in: repeat eating is the most common logging pattern, and burden is the main reason logging drops off (`discoveries.md`, 2026-12-09). One tap per meal beats searching. That is a direct compliance lever.
- Condition: the architect confirms it needs no schema change and no new function. If it does, it drops to a follow-on and #12 ships with copy-day relocated only.

**Also settled (marketing asked, `copy.md` #4):**
- The weight sub becomes "{n} {unit} to goal" on either side of the goal. It is in scope.
- It changes `todayCells.js` and its test.

## 4. Acceptance criteria for the Today redesign (#12)

A reviewer checks each yes or no against code, tests and screenshots at 390 dark and light unless stated.

1. **Order, top to bottom:**
   - title and date
   - week strip
   - check-in-due row (only when owed) and setup-guide row (only when it applies)
   - Nutrition card
   - meals with Mark day complete
   - Activity
   - Workouts
   - Measurements
   - Progress photos
   - pinned Saved meals + Log food bar on phone widths

   Today shows no 7-day chart, no weight or measurement delta, no weekly total and no AI feedback button. A test asserts that none of them render.
2. **The Nutrition card is one calorie ring plus three macro TargetBars, each with a target notch.** Over target, fill runs past the notch in the same hue at reduced opacity and is capped at 125%. No red, no "over" word. The numeral stays `--color-text`. The ring has `role="img"` and an aria-label with eaten and target.
3. **Calories hidden: no ring**, and the card is the three macro rows. No targets set: the totals show with "No target" in grey, with no notch and no bar.
4. **Every meal slot is listed, logged or not.** Unlogged slots read "Not logged" with a grey type-only "Add" (44px hit area) that opens that meal's add sheet.
5. **Mark day complete is the meals footer.** Behaviour, `day_complete` writes and the first-week hint are unchanged from today. Existing day-complete tests pass unmodified.
6. **Activity tiles render only where `activityVisibility()` allows.**
   - n = 3 puts them in one row.
   - n = 2 gives two halves; n = 1 gives one full-width tile.
   - n = 0 shows no Activity heading, and the shipped link row stays under it.
   - At 320, three tiles become 2 + 1 with no clipped digits on "12,450" or "10,000".
   - Tiles never appear and then vanish while loading (`tilesSettled`).
7. **Each tile shows today against today's target only.**
   - Cardio reads "{n} min · of {daily target} min" from today's day plan.
   - Weight reads the reading plus "{n} {unit} to goal", "At goal", "Last {date}" or "Not logged", per `todayCells` and its updated test.
8. **No shipped way to log is lost.** Barcode scan, whole-day Copy day, Saved meals, frequent foods and custom food are each reachable from Today in at most two taps. Each one is named in the build notes with its new location.
9. **"Same as yesterday" appears in a meal's add sheet only when yesterday has entries in that meal.** It copies exactly those entries to today's slot and offers Undo. There is a test for the empty-yesterday case.
10. **The pinned bar is at most 64px:** Saved meals (`muted`) and Log food (`primary`, the only filled green on the page). It hides while the keyboard is open. Scroll content clears it plus the tab bar and safe area, so Mark day complete can always scroll fully into view. At 1280 and above the pair sits in the Nutrition header and is not pinned.
11. **Past day:** the title reads the day ("Mon, Dec 8"). Future days, and days before the account existed, are `aria-disabled` and not pressable. At 768 and above, prev/next week buttons appear.
12. **Load failure shows a Notice** ("Couldn't load today." with Try again), and the week strip and pinned bar stay usable. Offline shows "You're offline. Reconnect to log." and nothing claims a later save.
13. **Every colour, type size and radius is a design-system token.** The `gardnr-design` lint/grep finds no raw hex or px font sizes in the changed files. All interactive targets are at least 44px.
14. **Solo user:** all three tiles show, with no check-in row, no first-week hint and no AI feedback. The privacy and profile copy that referred to AI feedback is updated in the same branch.
15. **Screenshot matrix in `build-notes.md`:**
    - states: empty, partial, complete, over, past day, check-in owed, setup row, calories hidden, no targets, tiles at n = 0/1/2/3, solo, error, offline
    - widths: 320, 390, 768, 1280
    - themes: dark and light

    The designer's `design-review.md` passes on that matrix.

Success measure, from data we already have (no new tracking):
- Among active coached clients, the share of logged days that end with `day_complete`.
- Logged days per client per week, built from the `activation-7d.sql` pattern in `reel-polish/`.
- Read both at 14 and 28 days after go-live. There is no prod baseline yet (no users), so the first cohort is the baseline. We do not claim a lift.

## 5. Template process: what the founder decides next, and how to do the other pages more cheaply

**Founder decisions needed now:**
1. Approve the Today direction (B + 5) with the round-1 changes, pending the five fixes in Section 1.
2. Q1-Q4 as recommended above: no weekly cardio; W/M decided on Progress; hide AI feedback on Today, with the function retired later on your go; "Same as yesterday" in scope.
3. Order: #11 live, then #12 Today redesign, then a choice between Layer 2 cadence and Help pages, made on DM evidence.
4. Which template comes next. I recommend Progress: it shares the scope boundary with Today, and Q2 lives there. Then Coach, then Profile (Profile §10 was already reviewed page by page, so its template is mostly a restyle).

**A cheaper process for Progress, Coach and Profile:**
1. **Write a one-paragraph page contract before any drawing.**
   - What the page owns, and what it must never repeat from another tab.
   - Its one primary action.
   - The states it must cover, taken from the shipped code.

   Coach lead and architect review the contract as text, in parallel, the same day. This is where Today lost a round: the weekly cardio, the 7-day bars and the missing Mark day complete would all have been caught in text.
2. **Do a shipped-page audit from code, not Figma.** The designer lists every element, entry point and conditional row the page renders today. Anything the template drops must be marked "cut (why)" or "moved (where)". That is the check that would have caught Copy day, barcode and the setup row here.
3. **Draw four frames first, in this order:**
   - empty or first-ever, dark, 390: the activation moment
   - logged typical, dark, 390
   - worst data, light, 390 (over target, long names, 5-digit values, lb): this one catches contrast and overflow at once
   - 320, logged

   Do not draw 768, 1280 or the long tail of states until these four pass design and PM review.
4. **Figma budget.**
   - Batch all frames of a round into one section and export it in one call per round, the way this review was done.
   - Reviewers read the exported PNGs, never Figma.
   - Use at most two Figma rounds per page. After that, remaining state variants go straight into the build matrix (screenshots of the real build), not into Figma.
   - Annotate in the frame (a small "moved to Log food sheet" label) instead of drawing extra frames.
5. **Write the acceptance criteria while the template is reviewed.** Then the PM review and the spec are one document, and the build can start the day the founder signs off.

Skills used: none loaded. This was a review against code and existing team docs. Customer quotes come only from `discoveries.md`, where they are already sourced.

## apple-design skill review (2026-12-10)

PM, scope and sequencing only. Read: the skill (`~/.claude/skill-library/plugins/emil-skills/skills/apple-design/SKILL.md`), `team-log.md`, this file, and the code paths below. The look itself is the designer's call; feasibility is the architect's.

**Code facts this leans on:**
- Food rows already drag between meals (dnd-kit, `Log.jsx:5`, `DraggableItem` ~`:90`).
- `ActionSheet.jsx` has no swipe gesture today (only `onPointerDown` arming, `:62`).
- No spring or gesture library is installed.
- Blur lives on the island (`.gnav-bottom`, `src/index.css:1768`) and the sheet scrim (`.sheet-backdrop`, `:2961`).
- The top nav was made solid on purpose because frosting bled content and trapped the menu backdrop (`index.css:1666`).

### 1. Does each item fit the look-only rule?

| Item | Verdict | Why |
|---|---|---|
| (a) springs, interruptible sheet open/close, instant press feedback | **Fits** | It changes how existing things move. It adds no capability. |
| (a) 1:1 drag on food rows | **Fits, as a refinement only** | Drag-to-move is shipped. Tightening its tracking is feel. A new gesture on a row (swipe-to-delete, swipe-to-repeat) would not fit. |
| (b) Reduce Transparency / Increase Contrast | **Neither look nor feature: an accessibility fix** | The default look stays the same. It touches the island's CSS only under those OS settings, which doesn't break "the island is never redesigned". Founder, please confirm you read it that way. |
| (c) tighter tracking on 28px | **Fits** | Already in Figma. Designer: say whether it is a Today-only value or a ramp change in `docs/design-system.md`. A ramp change restyles every page. |
| (d) translucent pinned Log food bar + scroll-edge fade | **Allowed by the rule; PM recommends no** | The pinned bar is already in the template. Making it frosted changes only its look. But it would sit directly above the frosted island, and the skill itself says never to stack translucent surfaces. We also already undid frosting on the top nav (`index.css:1666`). Designer decides; my vote is solid. |
| (e) system font, generic principles | **Discard** | Agreed. Type is owned by `docs/design-system.md`. |
| (f) swipe-down to dismiss sheets | **New interaction: out** | Sheets have no dismiss gesture today. Adding one is a new way to act, and it is shared by every sheet, not only Today's. It also has to coexist with scrolling lists inside Add food and with `PullToRefresh`. |

**(f) recommendation, one word: Out.** Park it in BACKLOG "Parked" with the trigger "a client or coach says sheets are hard to close, or the iOS app review flags it". Then it becomes a small all-sheets ticket after #12 is live.

### 2. Where each item goes, and its priority

Nothing here moves the gate. The gate is about 10 weekly-active coaches, and it is moved by the coach list, DMs and activation. None of this item list gets founder time, and none of it displaces outreach support.

- **(a) and (c): inside #12 Today redesign, as the lowest-priority acceptance criteria.** If #12 slips, these are the first to be cut, ahead of anything in "nothing shipped is lost". Three conditions:
  - No new animation or gesture dependency unless the architect signs it off in `design.md`. CSS `linear()` spring easing plus the existing dnd-kit setup should be enough.
  - Every new motion has a `prefers-reduced-motion` cross-fade fallback.
  - The interruptible sheet work applies to the sheets #12 touches (MealSheet, Log food, Add food), not to every sheet in the app.
- **(b): a separate small ticket, queued after #12** and folded into the compliance program's Phase 4 (WCAG). It is CSS only, size S, with no migration or deploy. One rule applies now: any translucent surface #12 adds must already honour (b), so the ticket doesn't have to chase new surfaces later.
- **(d):** the designer decides inside #12. PM recommends solid, so it adds no work.
- **(e):** discarded.
- **(f):** parked, as above.

Order is unchanged: #11 reel-polish live → #12 Today redesign (with a, c) → Progress template → (b) with WCAG Phase 4 → the founder picks between Layer 2 cadence and Help pages, based on DM evidence.

### 3. Delay Progress template or reel-polish?

**No.**

### 4. Acceptance criteria for (b)

1. With `prefers-reduced-transparency: reduce`, every in-app `backdrop-filter` surface has `backdrop-filter: none` and an opaque background token. That covers `.gnav-bottom`, `.sheet-backdrop`, toasts, and any surface #12 adds. Check it with a Playwright emulation test plus 390 screenshots in dark and light.
2. With `prefers-contrast: more`, the same surfaces are opaque and carry a 1px border at 3:1 or better against the page (WCAG 1.4.11). Text on them is 4.5:1 or better.
3. With neither setting on, computed styles match `main` exactly, so the island and sheets look as shipped. Check it with a snapshot diff.
4. The signal works in the iOS app, not only in a browser. Before build, the architect confirms whether WKWebView exposes iOS Reduce Transparency to CSS. *(Unverified; my understanding is that WebKit may not support `prefers-reduced-transparency`.)* If it doesn't, a Capacitor read of `UIAccessibility.isReduceTransparencyEnabled` sets a root class with the same effect. Verify it on the iOS sim with each setting toggled; the real-phone check goes on the end-of-work list.

Skills used: none loaded. The apple-design skill was read as the subject of the review.
