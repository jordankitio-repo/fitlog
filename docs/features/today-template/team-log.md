# Today tab template: team log

## 2026-12-10 · Architect

- Wrote `architecture-review.md` (feasibility, before any build). The template as the verdict amends it needs no migration and no function deploy. Two parts are bigger than they look: the meal summary row, whose diary actions have no home yet, and offline/load-error, which doesn't exist today because a failed read renders as an empty day.
- Skills used: none loaded. This was a code-reading review. I applied `change-impact` by hand to `todayCells` (only Log.jsx calls it; the landing mocks copy its strings) and `security-review` by hand to the `nutrition-coach` / `ai_cache` path.

## Designer, 2026-12-11: card border on glass (design-verdict.md, "Card border")

- Compared A (current), B (gradient stroke), C (no stroke), D (faint hairline + bright top), E (D + shadow / ink hairline) in Figma, 78:2 to 78:2863. FULL frames untouched.
- Recommendation, both themes: D. Sides white 6% / 50%, top white 15% / 95%, 1px, per-side CSS border colour. Dark cannot go strokeless (fill vs backdrop 1.03–1.11:1). B's gradient loses the bottom edge and is a banned gradient border. design-system.md B4 + glass tokens updated (`--glass-card-border` lowered, `--glass-card-border-top` added). Waiting on the founder before it goes on the FULL frames.

## Open questions

- **Designer (ux.md), 2026-12-10 · where do the diary actions go?** The meal summary row replaces inline per-food edit/delete, drag between meals, multi-select (save as meal, group, move, delete), logged-meal containers (repeat, save, move), coach suggestion slots in empty meals, Quick add, Copy from day and Scan barcode. Proposal: a `MealSheet` (tap a meal row) for per-food and per-meal actions, and a `Log food` sheet that holds today's form (search, scan, Quick add, Copy day). Draw both before slice 6. Reason: without them the build silently drops shipped features.
- **Designer, 2026-12-10 · empty meal slots vs coach suggestions.** Today an empty slot shows the coach's suggested meals (`inlineForSlots`), but the template shows "Not logged yet + Add". Proposal: keep the suggestion in the empty slot's "+ Add" sheet, next to "Same as yesterday". Reason: suggested meals is a shipped coach feature.
- **Designer, 2026-12-10 · week strip has no calendar jump.** `DayStepper`'s date picker goes away, so reaching 3 months back takes about 13 swipes. Proposal: keep a calendar IconButton at the strip's end. Also, the "before signup" lower bound must be `min(profile.created_at, earliest history_imports.date_from)`, or a migrated client loses sight of their imported days.
- **Designer, 2026-12-10 · pinned bar breakpoint.** The verdict says phone widths only, but its matrix says "768: pinned bar still OK". Pick one rule. My proposal: pinned below 1280, in the header at 1280 and up, matching the drawn web frame.
- **Designer, 2026-12-10 · iOS setup-guide row** (`Log.jsx:2097-2120`) isn't in the template. It shares the check-in pointer's slot. Place both.
- **PM, 2026-12-10 · day note to coach (coach change E) needs a migration.** It needs a new `day_notes` table, RLS, `delete-account` and a ClientView read: size M, 1 migration and 1 function deploy. Proposal: its own slice after #12, not inside it. Reason: it breaks #12's "no migration, no deploy" envelope, and it needs coach-side UI before it has any value.
- **PM, 2026-12-10 · AI feedback retirement and `ai_cache`.** I agree with Q3's sequencing. But `ai_cache` (Haiku replies derived from food logs) is neither in `delete-account` nor FK-cascaded, and it is never purged. Proposal: fix it with #12's go-live, by dropping the table once the function is deleted, or by adding it to `delete-account` if the function stays. Don't leave it for a later cleanup. Reason: an erasure gap in consumer health data under WA MHMDA.

- **Founder + marketing (words), 2026-12-10 · merged Activity button label.** Founder asked for "Add activity"; coach (already) and designer recommend keeping the shipped "Log workout" (`today.workouts.add`). Reason: the section also holds Steps and Weight, which this button cannot add, and every create verb on Today is "Log". Founder decides; marketing owns the key. See design-verdict.md "Founder ask: merge Activity and Workouts".
- **PM, 2026-12-10 · `hideCalories` and burned kcal.** Shipped workout rows and form show calories burned even when the coach hides calories (Log.jsx:2131, ~2163). The redesign keeps this (scope rule). Designer withdraws the workout half of round-2 blocker 1. Question for after the redesign: should a coach's hide-calories setting also hide burned kcal? It is a behaviour change, so it needs your scope call.

## Founder decisions, 2026-12-10

**Scope rule (overrides any review that proposes new behaviour):** the Today redesign changes the *look*, not the features. Every feature the shipped Today page has stays, including:
- the per-food edit, delete and move actions
- multi-select
- logged-meal containers
- coach suggestion slots
- Quick add, Copy day and Scan barcode
- Repeat meal and Save as meal
- Workouts, Measurements and Progress photos
- the check-in pointer and the setup-guide row
- Mark day complete

The redesign is only about how these come together on the page. No new features ride along in it.

Coach review asks, all declined:
- **Mark-day-complete hint rewording:** no. The shipped copy stays.
- **Hide workout kcal from clients:** no.
- **Coach switch to hide "kg to goal":** no.
- **"Same as yesterday" per meal:** no. The existing Repeat meal button already covers it, and the redesign must keep it reachable.
- **Day note to coach:** no.

**Consequence for design:** the open item from the architecture review becomes a hard requirement for the next design pass. Where the diary actions go (the meal-row tap sheet and the Log food sheet) has to be drawn, with every shipped action placed.

## Founder decisions, 2026-12-10 (later)

- Activity and Workouts are one section. It mirrors Nutrition: the tiles act as the chart, and each workout session is listed straight under them. There is no "Workouts" heading. The header button sits beside "Activity" and is the same muted component as Measurements' "Log", now with a plus icon on both. Label: "Log workout" (coach and designer recommendation; founder suggested "Add activity", so the founder may still overrule). It opens the existing New workout form.
- The bottom island (the shipped floating tab bar, `.gnav-bottom` in src/index.css) is NOT part of the redesign. Templates draw it exactly as it ships. The redesign covers the page content only.

## Founder decisions, 2026-12-10 (round 3)

- Scan barcode lives only inside Add food. The page-level button is gone; Copy day stays in the diary.
- Phone top bar removed on every page. The bell and the profile avatar move into each page's title row (Profile shows the bell only). The desktop bar (768 and up) is unchanged.
- The Activity and Measurements header buttons both read "+ Log" (screen-reader labels "Log a workout" / "Log measurements").
- Add food gets a "Saved meals (n)" button beside Scan barcode. It opens the same Saved meals sheet with the hint "Adding to {Meal}", and Log goes straight into that meal, after which both sheets close. From the page's Saved meals button, Log keeps the shipped "Log to:" meal picker.

## Founder decision, 2026-12-10 (round 4, a preference for this page, not a rule)

- The diary footer sits on one line. Coached: Copy day, then Mark day complete. Solo: AI (icon), then Copy day (icon), then Mark day complete. On phones the AI and Copy buttons are icon-only so the row fits at 320. The done label becomes "Day complete" (marketing to confirm). The hint stays under the row.

## Polish pass, 2026-12-10 (Impeccable polish + UI UX Pro Max checklist, checked against docs/design-system.md)

- Spacing: 12px inside a group, 28px above each section heading (it was a flat 14px everywhere).
- Contrast: "+ Add food to this meal" and "2 more" moved from faint (~2.4:1) to muted (~5:1).
- Type: every 12px text moved to the ramp (13px); row meta lines use Regular weight, not Medium.
- Activity tiles have equal heights.
- The coach's suggested meal is a row inside the meals panel, not a box nested in it (A1).
- Missing states added: the measured-today 2×3 grid with the "…" menu (Solo AI frame) and the 28-day re-measure reminder (Calories hidden frame).
- Calories hidden: workout rows keep their kcal, as shipped.
- For the build: "…" and the other small controls need 44px hit areas; the 320px footer row hides the check glyph.

## Spacing pass, 2026-12-10 (founder-shared reel: "your gaps are random")

Five rules from the reel: one scale, group close, three spacing sizes per screen, pad big text, snap to 8. Rules 1, 2 and 4 were already covered by docs/design-system.md (numeric scale, A3) and the polish pass. Rules 3 and 5 were not: the page used 5, 11, 14, 18, 20 and 28 px between blocks.

Applied to every Today frame:
- Page layout uses three sizes only: 8 (inside a group: heading to its card, card to card, row padding), 16 (screen gutter and card padding, tiles included), 32 (between sections).
- 2/4/6 stay inside controls and chips (design-system.md "sub-8px steps"); button interiors keep 10/12.
- Screen gutter moved from 20 to 16, which also gives the one-line diary footer 8 px more room.

Open: whether "three layout sizes per screen, on the 8 grid" becomes a rule in docs/design-system.md. That is the designer's call.

## 2026-12-10 · PM (apple-design skill review, see pm-review.md)

- **Designer, 2026-12-10 · (d) translucent pinned Log food bar.** PM proposes keeping it solid. Reason: it would stack directly above the frosted island, and `index.css:1666` already records why frosting was removed from the top nav. Your call.
- **Designer, 2026-12-10 · 28px tracking.** Is it a Today-only value or a type-ramp change in `docs/design-system.md`? A ramp change restyles every page.
- **Architect, 2026-12-10 · Reduce Transparency in WKWebView.** Before ticket (b) is built: does iOS WebKit expose `prefers-reduced-transparency`? If not, a Capacitor `UIAccessibility.isReduceTransparencyEnabled` bridge does the same job.
- **Founder · swipe-down to dismiss.** PM recommends Out (park it with a trigger).

## Founder decisions, 2026-12-10 (apple-design review)

- Swipe-down to dismiss sheets: BACKLOG. It is not part of the Today redesign. The designer's spring values are recorded in design-verdict.md for when it comes back.
- Fix now, on their own branch: (1) the food-row DragOverlay drop animation ignores reduced motion; (2) the sheet body has no overscroll-behavior: contain, so an over-scroll at the top chains to the page.

- 2026-12-11: founder removed the date line under "Today" (the week strip already shows the selected day). On a past day the title itself becomes the date, as shipped ("Wed, Dec 9"), so nothing is lost.

## Founder decision, 2026-12-11: Liquid Glass direction

- Chosen: "ambient + frosted cards" (Figma 63:2 light, 63:308 dark). A blurred colour wash in the macro colours behind the page, frosted translucent cards, and glass on the island and the pinned buttons.
- Saved meals and Log food stay mostly opaque (88–94%) so they stay legible over content.
- Founder accepted: the island change is fine (it was already translucent); iPhone gets blur + highlight but no lens refraction; blur cost on older phones gets handled at build (frost only on-screen cards or a lighter blur); contrast checks are needed (grey text on frosted panels, protein red over the pink wash).
- This overrides two design-system rules for this direction: "no decorative glass" and "gradients only on milestones". docs/design-system.md needs updating.

## Designer, 2026-12-11: Liquid Glass contrast pass and rollout (design-verdict.md, "Liquid Glass direction")

- **Done:** contrast pass, rollout spec, and design-system.md B4 + glass tokens. Pinned buttons measured at the founder's 72% / 80%.
- **Founder, for information:**
  - Log food's fill changes, keeping the 80% opacity and the white label: #14532d (light) / #166534 (dark).
  - The frame's #176633 / #21c45e fail (4.47 / 2.04–3.19).
  - Saved meals at 72% passes (dark worst 6.67). The ghost of the row behind it goes away with the required 20px backdrop blur.

- **2026-12-11 · Founder: card border D approved, applied to all six FULL frames.** Every glass card and glass chip now has a fainter edge on the sides and bottom, plus a brighter top edge (side stroke white .06 dark / .50 light, inside; inner shadow y1, white .10 / .90). The selected day keeps its green stroke and gains the top edge. The Select-mode bar was still solid and is now a frosted card too.

- **2026-12-11 · Founder: Add food sheet redesign approved, build it.** Fix the Quick add bug: tiles log into the sheet's selected Meal, not the meal for the current hour (Log.jsx:723). Moving "Enter barcode #" onto the Food label line is approved.

## Open questions

- **PM, 2026-12-11 · Reduce Transparency in the Safari PWA.** iOS Safari exposes no signal, so a PWA user with Reduce Transparency on still gets glass. Increase Contrast does work through `prefers-contrast: more`. Proposal: accept that for launch, because the native app gets the Capacitor bridge. An Appearance "Solid" option would be a new feature, so it is your scope call.
- **Architect, 2026-12-11 · ambient layer build.**
  - Proposal: stacked `radial-gradient`s on one fixed layer (stops in design-system.md glass tokens), and no `backdrop-filter` on cards. Blur goes only on the island, the pinned buttons and a sticky select bar.
  - Please confirm two things:
    - a `position: fixed` layer behind a scrolling WKWebView body does not repaint on scroll;
    - `prefers-contrast: more` reaches the WKWebView.
- **Designer's own 2026-12-10 verdict (d), "translucent pinned strip: DISCARD"** is superseded by the founder's decision. Closed.
- **Engineer, 2026-12-11 · top bar on other pages.** Today drops the phone top bar (bell and avatar in the title row). The build does that on /log only; Progress, Coach and Profile keep it until their own redesigns. PM: confirm, or say if the founder meant every page.
- **Engineer, 2026-12-11 · Capacitor reduce-transparency bridge.** architecture-review.md does not cover it, so it was not built. Today, glass falls back to solid only on `prefers-reduced-transparency` and `prefers-contrast: more`. Architect: spec it if the native app should honour iOS Reduce Transparency.

## Build notes, 2026-12-11 · Engineer (feat/today-redesign)

**Built (six frames 32:51, 32:346, 32:539, 32:692, 32:964, 32:1246)**
- Header: "Today" (or the day's date on a past day), no date line; bell and avatar in the title row on a phone (NavBar hides the top bar on /log, body class `no-top-bar`). Week strip (Mon start, swipe, arrow keys, calendar picker; arrows from 768). Check-in due and setup rows kept.
- Nutrition: one card with the calorie ring (notch at 80%, past-target arc) and three macro rows; ringless when the coach hides calories. Select / Cancel on the heading. Select mode adds a select-bar card between Nutrition and the diary (sticky, blurred under glass) with the shipped bulk actions.
- Diary: groups with hairlines, no row dividers; "n items" under a logged meal plus a chevron; protein instead of kcal for group totals when calories are hidden; "+ Add food to this meal" under each slot; coach suggestions inline as shipped. Footer on one line: (solo) AI, Copy day, Mark day complete; AI and Copy go icon-only below 768 for solo; check glyph hidden at 359 and below. Day-complete hint and AI result kept.
- Activity: tiles (steps, cardio, weight) then the sessions card, "+ Log" opens the workout sheet; link row drops "Log a workout" when the section shows; coached with nothing on and nothing logged gets the link row alone. 320: tiles go 2 + 1.
- Measurements: "+ Log" or the 2x3 grid in a card (with "..." / pencil + trash), re-measure reminder, Progress photos row.
- Sheets (solid): Add food (meal, search, Scan barcode, Saved meals, barcode entry, macros, Quick add), Saved meals, Copy from another day, Workout, Steps, Weight, Measurements, Progress photos. The scanner is portalled above the sheets.
- Saved meals from inside Add food logs straight into that sheet's meal ("Adding to {Meal}" hint), closes both sheets, focuses the new meal and announces it. From the pinned button it keeps the "Log to:" picker.
- Pinned Saved meals + Log food: above the island at 600 and below, bottom-centred 601 to 1279, in the Nutrition header from 1280; hidden in select mode and while the keyboard is up. From 1280 the page is two columns (diary left, a 360px column right).
- Liquid Glass per B4, Today only, while the tab is on screen: `data-material="glass"` on html, fixed ambient layer (radial gradients, no blur, no animation), frosted cards with card border D and no backdrop-filter, blur only on the island, the pinned pair and the select bar; the four retuned text tokens; Log food at #14532d / #166534 80%.

**Deviations**
- Measurements grid sits in a glass card (the solo frame shows it on the backdrop; B4 forbids muted text on the backdrop).
- Figma's "Edit shows when one item is selected" note is read as already true (shipped) rather than a new control.
- The empty-day text stays the shipped "Nothing logged yet today".
- Capacitor reduce-transparency bridge not built (see Open questions).
- AI feedback stays for solo users: the founder's footer order includes it, which overrides the PM's recommendation to drop it.

**Files:** src/pages/Log.jsx, src/pages/today.css (new), src/components/TodayPanel.jsx, src/components/today/{WeekStrip,AmbientLayer}.jsx (new), src/components/NavBar.jsx, src/components/TargetBar.jsx, src/components/ui/Icon.jsx, src/hooks/{useGlassMaterial,useKeyboardOpen}.js (new), src/utils/{material,targetScale,weekStrip,savedMealsTarget}.js (new), src/utils/todayCells.js, src/index.css, plus tests.

**Checks:** `npx vitest run` 84 files, 1134 passed, 9 skipped. `npm run build` passes. `npx eslint src` 0 errors, 9 warnings (all already there). Screenshots: skipped, because the local stack at 192.168.1.71:54321 was not reachable and no dev server was running.

**Skills used:** gardnr-design (docs/design-system.md), Figma MCP screenshots of the six frames and the sheets.

## Designer, 2026-12-11: Add food sheet redesign (design-verdict.md, "Add food sheet redesign (2026-12-11)")

- Look-only redesign of the Add food sheet in Figma, row "ADD FOOD · redesign (2026-12-11)": 10 states in dark (86:427 … 86:1506) and light (87:4 … 87:1083), plus 320 checks (86:1590, 87:1167). The existing frames are untouched.
- What changed:
  - Search is full width under a Meal line.
  - Scan barcode and Saved meals (n) share one row.
  - "Enter barcode #" moves onto the Food label line.
  - Serving and the 4 macros are compact, with units inside the boxes.
  - Quick add is on the first screen.
  - Cancel and Add entry are pinned in the shipped Modal footer.
  - Lookup is muted.
  - All 25 shipped features are inventoried and placed.
- Open questions:
  - **Founder/PM:** Quick add logs to the hour's meal, not the sheet's Meal (`Log.jsx:723`), so it is probably a bug. Changing it is your scope call.
  - **Founder:** please OK the move of "Enter barcode #".
  - **Architect:** the sheet must follow `visualViewport` so the footer rides on the keyboard.
  - **Marketing:** "cal" → "kcal" on result rows and tiles, plus the copy keys and limits in the verdict section.

## Open questions (day-change motion build, 2026-12-11)

- **Engineer → Designer, 2026-12-11 · calendar glyph keyboard focus fails the spec's own ≥3:1.** Built exactly as §5 (green stroke + 36x36 well at 8% `--color-text`). Measured on the page base: the well against rest is 1.17:1 (dark and light), and the green stroke against the rest stroke is 1.46:1 (dark) / 1.49:1 (light). The green on the well is 7.3:1 / 5.4:1, so the glyph is readable, but the state *change* is under 3:1. Proposal: a stronger well (about 30% of `--color-text` gets the well near 3:1 in dark) or accept 2.4.7 (visible) over 2.4.13 for this one control. No ring, per the founder. Your call; I have not changed the spec values.

## 2026-12-12 Designer QA: day-change motion (faedfda..b449982)
Verdict: CHANGES (one must-fix, one should-fix). Shots: scratchpad qa/ (375/402/768/1280/1512, dark+light). WebKit, 1512 dark frame sampling.
- Motion PASS: 1-day tap, PageUp, calendar jump and drag release all smooth: track eases monotonic, no overshoot, no blank edge (>=11 cells in view every frame, up to 45 drawn), content out to 0 / +24px, in from -24px, settled by ~400ms. Calendar jump is the no-roll fade path (track jumps while faded).
- Layout PASS: today centred (rail centre = selected cell centre at every width), glyph at rail end (row 576px >=768), weekday green, number text colour, no h-scroll.
- Glyph: no outline/border/shadow in rest, hover, mousedown, after click or kbd focus (computed). Kbd cue fails 3:1 (well 1.17:1). Fix: solid green well + on-primary glyph (`.week-strip-cal.is-kbd::before` background `var(--color-primary-fill)`, glyph `var(--color-on-primary-fill)`): dark 4.0:1 well vs bg, 5.0:1 glyph; light 7:1 / 7.1:1.
- Faded labels at 0.6 floor: dark dim 5.0:1 ok; light dim 3.27:1 (glass 3.22) fails 4.5 for 11px. Raise floor to 0.75 (~5.0:1 light).
