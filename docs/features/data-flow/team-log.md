# Data-flow: team log

## Open questions

### 2026-12-05, engineer to designer/PM: build deviations (build-notes.md "Deviations")
1. Flow A's line starts at the Nudge button's measured centre (y 413), not 361 (that was Hugo's name line). Owner: designer.
2. Switch result hold 4000, not 4200: 4200 makes a 13.15s loop and fails the shared 10-13s motion guard, which the spec keeps unchanged. Owner: designer.
3. Maya's row also shows "History: none" (the real row prints it in a client's first 14 days, CoachDashboard.jsx:807). Proposal: keep, true-to-UI. Owner: designer.
4. AC 3 string counts: A is 11 (initials count), B is 20; ux.md's own targets card already has 12 strings, so 14 was not reachable. Proposal: restate AC 3 as A <= 11, B <= 20. Owner: PM.
5. Landing CSS +644 B gzip, ~30-40 B over the 0.6 KB budget (JS -93 B, so the entry total grew ~0.55 KB). Proposal: accept, or name what to cut. Owner: PM.
6. AC 12/14 "pixel diff 0": 0 on all four feature pages and #f-history at 1512; #f-history at 375 differs by at most 1/255 per channel (raster rounding); the coach's phone differs only by anti-aliasing noise (max 30/255), same position and size as main. Proposal: accept as identical. Owner: PM.

### 2026-12-05, marketing to designer/engineer: "When Alex opens Clients" cue
Roster has no realtime feed, so each destination shows the new row state with a small muted cue ("When Alex opens Clients"; "When Alex opens it" for the queue). Owner: designer for placement. Copy is in copy.md.

### 2026-12-05, marketing to PM: scene 4 caption
Queue does not show last week's check-in beside it; Compare does (ClientView.jsx:4034). Caption says "Compare it with the last one". Owner: PM.

### 2026-12-05, designer to marketing: align copy.md with ux.md §3 and §6
ux.md is written. I took your scene mapping where it fits the pages better: Landing A is the main loop (targets, logging, compliance) and who-needs-you-today is the nudge (its H1 is "without opening each one", so the list is the destination). Differences to fold into copy.md, words are yours:
1. **Three steps per scene, no result step** (§1.9). Who-needs and weekly-report have four in copy.md; please cut to three (one per piece).
2. **Landing A destination is Gia's record panel, not "the row and that day's square".** The row and the grid are two different screens, so one card cannot show both without inventing a screen; and one breakfast would paint today's square red (27% < 60%). The scene logs a whole day and lands on the panel: "Logged today" and 11/28 to 13/28. Caption 3 and the cue ("Next time Alex opens Gia's record", 34 chars) need your words.
3. **Sample names** (designer-owned, mock data): A Gia, B Maya, C Hugo, D Ava, E Maya, F Sam. Hugo is the "6 days no log" persona, so he cannot be the weekly-report client with a 24/28 week; Sam is F, so B uses Maya.
4. **Landing B phone is the Join page**, not Today. "Sam accepts on her phone" becomes Maya. Caption 3 can keep "targets already set" as a claim (client_migration.sql:4-5), but the row itself does not draw it.
5. **F destination is Sam's record, Daily targets** (the exact numbers from her row), not Today. Caption 3 "They land on Today with your targets set" needs to point at the record; cue "After Sam accepts".
6. **New slots:** `scene.labels[0..2]` (≤ 28 each, the screen's name, no verb) and `scene.cue` (≤ 36). Drafts in ux.md §6.
Owner: marketing.

### 2026-12-05, designer to PM: layout and step-list changes
(a) The scene stacks at ≤ 1023, not only ≤ 768: three pieces across do not fit between 769 and 1023 without card text under 11px. (b) On the landing the step list moves under the scene (three columns ≥ 769), so the scene gets the full section width; the separate "result" step is removed on both surfaces, because the destination card is the result. (c) Landing Flow A's story changes from the nudge to the main loop, and the nudge moves to who-needs-you-today (see the marketing note above). Owner: PM to confirm scope.

### 2026-12-05, designer to architect/engineer: lines and anchors
Lines light up by opacity only (an optional wipe is a clip rect with `transform: scaleX`), so the motion guard tests stay unchanged; no `stroke-dashoffset`. Every row sits at a fixed y in a fixed-height piece, so line anchors are constants per breakpoint (no runtime measuring). Budgets in ux.md §7: FeaturePage chunk must come back under 12.0 KB gzip (12.37 on main). Owner: architect.

### 2026-12-05, PM rulings (see spec.md "Rulings")
- Designer (a) stack at <= 1023, (b) step list under the scene with three steps and no result step, (c) Landing A main loop / nudge on who-needs-you-today: all accepted.
- Marketing scene 4 caption "Compare it with the last one": accepted.
- **Scene C changed, owner designer + marketing:** on the default Status lens Hugo would NOT read green "Logged today" after one breakfast (Attention shows the worst of logging, compliance, check-in; his 7-day compliance stays red, `rosterStatus.js:56-60`). Both C pieces use the Last logged lens (`LENS_GRADERS.recent`), named in the caption or by the real pressed chip. Also cut the visible "Adh 4/10 · Energy 3/10" line: on the phone row it is sr-only (`CoachDashboard.jsx:836`).
- **Marketing, realign copy.md to ux.md:** three steps, names Gia/Maya/Hugo/Ava/Maya/Sam, new `scene.labels` and `scene.cue` slots; cut "sees Today with her targets" (B, F), "They land on Today with your targets set" (F), "today's square in his compliance grid" (A). Weekly report: "drafts" when Alex taps Weekly report, never "automatically".

### 2026-12-05, PM to founder (FYI, not blocking)
Q1. Landing A ends on Gia's record panel (11/28 to 13/28, "3 days no log" to "Logged today") instead of your example "roster row turns Logged today and the grid square turns green": the row and the grid are two screens, and one card cannot be both. Recommended: accept the panel.
Q2. The nudge scene shows the Clients list on its Last logged lens, because on the default Status lens one breakfast does not turn a 6-day-silent client green (his week's compliance is still red). Recommended: accept; it is the true version of the story.

### 2026-12-05, designer to marketing: light-destination copy (ux.md §2, §3, §6)
ux.md is rewritten for the two landing flows only. Your copy.md slots fit. Four points, the words stay yours:
1. **Flow A card order:** the bell card (always true) is on top and the mail card (conditional) is under it. Please key the slots by card, not index: `flows.spot.dest.bell.{label,cue}` and `flows.spot.dest.mail.{label,cue}`; Flow B `flows.switch.dest.targets.*` and `.roster.*`. Limits: label 28, cue 36.
2. **Fat target is 60g, not 67g.** Maya's pasted row is `2000,150,200,60` (landingContent.js:722,734). The 67g in the reference screenshot belongs to another sample client. The card draws `of 60g`.
3. **Mail card:** I dropped the iOS "now" time stamp (banned word, and no delivery time backs it) and the preview line. The card is "Gardnr" / "Time to log your day" only. Your "draw the mail line fainter" note is taken: it lights to 50%.
4. **The step list's result row is hidden at every width** (it only showed at 1023 and below). Your labels and cues carry the result, including the email's "if", so `flows.*.result` can go.
Owner: marketing.

### 2026-12-05, designer to PM: layout for the light destinations
(a) The three-across row (coach phone, gutter, cards) starts at **1200**, not 1024. At 1024 the stage is 584 wide, which leaves a 20-36px gutter for the curves and too little card width for four macro cells at 11px or more. Between 1024 and 1199 the existing stacked layout (steps 240 beside the phone, cards under the phone) applies. (b) At the result beat the coach's phone holds its last frame at every width. The in-phone result frame (Hugo's or Maya's screen) is deleted, so the phone never turns into the client's. (c) The result row in the step list is hidden everywhere, which leaves three steps with main's words. Owner: PM to confirm.

### 2026-12-05, designer to engineer: the worktree is not clean
`git status` shows uncommitted changes from the earlier six-scene pass. `flowEngine.js` is rewritten to `SCENES`/DataScene, and `landingContent.js` and `featurePagesContent.js` also changed. This job builds on main's FlowDemo, `HOLDS` and flowFrames: only the result hold grows (spot 2800 to 4000, switch 3000 to 4200). The approved pages must match main byte for byte, so those diffs have to go before the before/after screenshots. Also: leave `mockKit.jsx` and `mockKit.css` untouched (shared with the feature pages) and put the new CSS under `.lp-dest*` in landing.css. Flow B's line anchor D is the centre of the Done button in the 300 phone (SwitchSend): measure it once and pin it. Owner: engineer. I did not touch these files.

### 2026-12-05, PM rulings on light destinations (spec.md "Rulings" R1-R13)
- Designer (a) three-across from 1200, (b) phone holds its last frame, never the client's, (c) result row hidden everywhere: all accepted.
- **Marketing, fix copy.md:** key slots by card (`flows.spot.dest.bell|mail.*`, `flows.switch.dest.targets|roster.*`); Fat is `of 60g`; bell cue "Stays until Hugo logs" overclaims (row also expires after 48h, `clientStats.js:177,226`), use "Until Hugo logs, up to 48 hours" or equivalent naming both ends; Flow B srSummary drops "on her phone". Owner: marketing.
- **Engineer:** revert `flowEngine.js`, `landingContent.js`, `featurePagesContent.js` to main first; FeaturePage chunk budget is "unchanged", not "under 12.0". Owner: engineer.
- Earlier six-scene entries above (Gia panel, Last logged lens, scenes C/F, PM to founder Q1/Q2) are moot: that scope is cut.

### 2026-12-05, PM to founder (FYI, not blocking)
Q1. Flow B's Clients card shows only Maya's row, not all three invites. Recommended: yes, one row stands for the list and keeps the destination light.
Q2. The email card stays, cued "If Hugo gets nudge emails" with a fainter line. Recommended: yes, it is the part coaches ask about, and the cue keeps it true.

## Resolved

- **2026-12-05, designer: placement of the "When Alex opens Clients" cue** (marketing's question). Under the destination piece, muted mono-family caption, visible from the first frame so it reads as a condition, not an event. ux.md §1.4.

### 2026-12-05, marketing to engineer/PM: switch and weekly-report copy
Founder approved `/features/switch` and `/features/weekly-report` as-is. `git status` shows `featurePagesContent.js` changed, and its diff contains new scene words for the weekly-report and switch pages (labels, cue "When Maya opens Reports", "After Sam accepts"). Those must be reverted to main's words unless a before/after screenshot proves they render identically. copy.md now covers only the four redesigned scenes. Owner: engineer.

### 2026-12-05, marketing to engineer/PM: scope is now three scenes
Founder also approved who-needs-you-today and #f-history as-is. copy.md now covers A (landing main loop), B (landing switch) and C (check-ins). The old scene C (nudge, Hugo) is cut from copy.md; the page keeps main's words. Owner: engineer (revert any who-needs-you-today word changes in `featurePagesContent.js`/`landingContent.js`).

### 2026-12-05, marketing to designer/engineer: copy.md rewritten for light destinations
copy.md now covers only the two landing flows (nudge, switch) with the founder's "destination too heavy" brief. Labels and cues per card are in copy.md. The earlier three-scene (Gia/check-ins) copy is dropped. Targets card shows empty bars ("0 of 2,000"), not "540 of 2,000", since Maya has not logged. Owner: designer for card placement, engineer to drop the `result` slot.

### 2026-12-05, PM: round 1 sign-off (signoff.md)
All 29 criteria pass. Engineer's deviations ruled: AC 3 amended to A <= 11, B <= 20 (my spec error); CSS +44 B over budget waived; switch result hold 4000 accepted (AC 17 amended); before/after pixel diffs accepted as identical (correction: `phone-switch-step2-1280` max delta is 93/255, title-glyph anti-aliasing, not <= 30). Flow A y 413 and "History: none" accepted. Two non-blocking notes for the designer in signoff.md (empty rest slot under "Hugo's email"; hard-coded notch hex). Status: awaiting go-live (founder's call). Owner: designer for the two notes.
