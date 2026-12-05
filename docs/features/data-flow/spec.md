# Data-flow: light destinations for the two landing flows (spec)

PM, 2026-12-05. Branch `feat/data-flow` (worktree `/Users/jordankitio/fitlog-data-flow`, from main 79eaef7). This replaces the earlier six-scene spec; that scope is cut. Skills: `grilling` (self-run on this draft), design rules via `docs/design-system.md`.

Read with: ux.md (designer, placement and timing), copy.md (marketing, words), team-log.md.

## Problem

Founder, 2026-12-05, on the live landing: "these are the ones that need the work. The destination is too heavy."

Both landing flows end on a second full iPhone: Hugo's blurred Today under a Notifications sheet plus a Mail banner (Flow A), and Maya's whole Today with macros, tiles, Nutrition and tab bar (Flow B). About 30-35 strings and a second device. A visiting coach has to hunt for what changed. The point of each flow is the arrival: the nudge reaches Hugo; the targets reach Maya and she shows up on the list.

## Who it is for

A coach landing on gardnr.fit deciding whether to sign up. Flow A sells the compliance loop (spot a quiet client, act in one tap). Flow B sells switching (bring my clients and their targets). Both feed activation, which is the company's constraint.

## Smallest version that solves it

On the landing only, in Flow A "From the client list to a sent nudge" and Flow B "Switch in three steps":

1. The second phone is removed. In its place: two small bare cards, each a faithful excerpt of one real screen, with a label above and a muted cue under.
   - Flow A: **Hugo's notices** (bell sheet: "Notifications · Done", then "You're all caught up." becomes the row "Alex sent a reminder / Log your meals today"), then **Hugo's email** (Mail banner "Gardnr / Time to log your day"), cued as conditional.
   - Flow B: **Maya's targets** (Today macro card at 0: of 2,000 / of 150g / of 200g / of 60g), then **Alex's Clients** (Maya Ortiz, grey "Joined today").
2. Thin connector lines run from the coach's phone (Hugo's Nudge; the Invites sent Done) to the specific rows, lighting by opacity during the result beat, then loop.
3. The step list (three steps, main's words) and the coach's phone frames stay as on main. The coach's phone holds its last frame during the result beat at every width; it never becomes the client's phone.
4. Three across at >= 1200; stacked under the coach's phone below that (ux.md §1.1).

## Out of scope (cut, and why)

- Any change to `/features/switch`, `/features/weekly-report`, `/features/who-needs-you-today`, `/features/check-ins`, landing `#f-history`: founder approved them as-is.
- Any change to the step list words, the coach's phone frames, `mockKit.jsx`, `mockKit.css`, `featureFrames.jsx`, `DuoFlow.jsx`, `useFlowPlayer.js`: not the problem, and they are shared with approved pages.
- Counting numbers / filling bars in the destination: Maya has logged nothing, so her bars stay empty. Counting would invent a day.
- Drawing Leo and Sam (the other two invites) in Alex's Clients: one row stands for the list; more rows is the weight we are removing.
- The email preview line and the iOS "now" stamp: weight, and nothing backs a delivery time.
- Line drawing with `stroke-dashoffset`, travelling dots, arrowheads: opacity is enough and keeps the motion guard unchanged.
- Light theme: the landing is dark only.
- New analytics. Success is the founder's yes on the rendered flows; the landing has no per-section tracking and this does not justify adding it.

## Rulings on open questions (2026-12-05)

| # | Question (owner) | Ruling |
|---|---|---|
| R1 | Three-across from 1200, stacked 769-1199 (designer) | Accepted. 1024 leaves no room for a readable curve or 11px macro cells. |
| R2 | Coach phone holds its last frame at every width; in-phone result frames `SpotHugo` / `SwitchResult` and the peer phone are deleted (designer) | Accepted. |
| R3 | Step list result row hidden at all widths; `flows.*.result` dropped (designer, marketing) | Accepted. Three steps everywhere, main's words. The cards' labels and cues carry the result, including the email's "if". |
| R4 | Card order and slot keys (designer to marketing) | Bell card first (always true), mail card second (conditional). Slots keyed by card: `flows.spot.dest.bell.*`, `.mail.*`, `flows.switch.dest.targets.*`, `.roster.*`. copy.md's index keys are superseded. |
| R5 | Fat target (designer to marketing) | **60g.** Maya's pasted row is `2000,150,200,60` (main `landingContent.js:722,734`). copy.md's "of 67g" is wrong; main's `macros()` default 67g is not used for this card. |
| R6 | Bell cue "Stays until Hugo logs" (marketing) | **Cut, overclaims.** The row shows only while `nudged = nudgedRecently && !loggedToday` with a 48h window (`clientStats.js:177,226`): it also disappears after 48h without a log. Use **"Until Hugo logs, up to 48 hours"** (31 chars) or any marketing wording that names both ends. |
| R7 | Mail line lights to 50%, cue "If Hugo gets nudge emails" (marketing, designer) | Accepted. Email is sent only when `wantsEmail(..., 'nudge')` (`nudge-client/index.ts:97`). |
| R8 | Targets card shows 0, not "540 of 2,000" (marketing) | Accepted. |
| R9 | Roster cue "When Alex opens Clients" (marketing) | Accepted. `CoachDashboard.jsx` has no `.channel(`; the cue is visible from the first frame and the roster line lights last. |
| R10 | Flow B srSummary "Maya accepts on her phone" (PM) | Drop "on her phone": accepting works on any device and no phone is drawn. |
| R11 | Dirty worktree (designer to engineer) | Engineer reverts `flowEngine.js`, `landingContent.js`, `featurePagesContent.js` to main before building. Only `HOLDS` result values change in `flowEngine.js` (spot 2800 to 4000, switch 3000 to 4200). |
| R12 | FeaturePage chunk budget (earlier note said "under 12.0 KB") | Superseded: unchanged from main (12.37 KB gzip), ideally byte-identical, since the shared files are not touched. |
| R13 | Earlier six-scene open questions in team-log (Gia panel, Last logged lens, scenes C/F) | Moot: that scope is cut. |

## Acceptance criteria

Each is yes/no. Evidence: file:line, test name, or screenshot path under `docs/features/data-flow/shots/`.

### Destination: lighter, no second phone
1. In both flows, no second device is rendered at any width: no `.lp-flow-peer`, no `.lp-flow-link`, no `SpotHugo`, no `SwitchResult`, no status bar, Dynamic Island, home indicator, app header, tab bar or scrim around the destination (grep + screenshots at 375, 1280).
2. Flow A's destination is exactly two cards (Hugo's notices, Hugo's email); Flow B's is exactly two (Maya's targets, Alex's Clients), each with a label above and a cue under.
3. Visible strings in each destination at the final state: Flow A <= 10, Flow B <= 14 (labels, cues and card text counted). Destination DOM <= 40 elements per flow.
4. No Logo, leaf or brand stand-in is drawn in any card (rejected pattern 6). The mail icon is an envelope glyph, not the Logo.

### Fidelity of each card to its real screen
5. **Hugo's notices** mirrors the phone Notifications sheet (`NotificationCenter.jsx:319-388`, `ref/landing-spot-4-hugo-notifications-phone.png`): header "Notifications" + "Done"; rest body "You're all caught up." (`:355`); final row avatar with the coach's initials "AR", title "Alex sent a reminder" in medium text colour, sub "Log your meals today" semibold amber (yellow level, `:47,210`), on the primary-dim "new" tint. No "Progress view reopened" row.
6. **Hugo's email** reads "Gardnr" / "Time to log your day" (`nudge-client/index.ts:115`, `nudgeEmail.ts:57`), styled as the existing iOS banner mock (`.lp-ios-banner` colours). No time stamp, no preview line.
7. **Maya's targets** mirrors the Today macro card (`TodayPanel.jsx:22-61,115-118`, `ref/switch-phone-3-client-today-targets-nothing-logged.png`): four cells CALORIES / PROTEIN / CARBS / FAT uppercase muted; values `0`, `0g`, `0g`, `0g` in text colour (never metric colour); subs `of 2,000`, `of 150g`, `of 200g`, `of 60g` (`todayCells.js:7-9` format); empty TargetBar tracks with target notches.
8. **Alex's Clients** mirrors one compact roster row (`CoachDashboard.jsx:814-866`): avatar "MO", "Maya Ortiz", status "Joined today" as plain grey text (`attentionLevel.js:64`, test `rosterStatus.test.js` "grace with targets is one grey line"). No Nudge button, no "No targets set", no colour, no pill, no dot, never "graded".
9. Every new mock string in `landingContent.js` carries a `// source:` comment pointing at its app file:line.
10. All card text renders at >= 11px (computed style check at 375 and 1280).

### Untouched source and other pages
11. The step list renders three steps with main's exact names and details in both flows; no result row at any width (diff of `flows.*.steps` vs main is empty).
12. The coach's phone frames 1-3 of both flows are pixel-identical to main at 1280 and 375 (before/after screenshots per step); during the result beat it holds frame 3.
13. `git diff main --stat` shows no change to `mockKit.jsx`, `mockKit.css`, `featureFrames.jsx`, `DuoFlow.jsx`, `useFlowPlayer.js`, `featurePagesContent.js`.
14. `/features/switch`, `/features/weekly-report`, `/features/who-needs-you-today`, `/features/check-ins` and landing `#f-history` render identically to main at 375 and 1512 with reduced motion (pixel diff 0, screenshot pairs saved).

### Connectors and motion
15. At >= 1200, Flow A lines start at Hugo's Nudge row on the coach's phone and end at the reminder row and the mail banner; Flow B lines start at the Done button and end at the targets strip and Maya's row. Below 1200, a vertical segment runs phone to card 1, then card 1 to card 2.
16. Lines change by opacity only; no `stroke-dashoffset`; all animated properties are transform or opacity; the motion guard tests pass with `flowGuards.js` unchanged.
17. During the result beat, in order: line 1 lights, card 1 changes to its final state, line 2 lights (Flow A mail line to 0.5), card 2 appears; then the stage fades and loops to step 1 with the destination back at rest. Result holds: spot 4000 ms, switch 4200 ms.

### Claims
18. No new string contains live, instant, real time, realtime, now, automatically, push or pushed; no em dash (U+2014) in UI copy; no price, trial or card; no competitor name; no Suggested meals.
19. The email card's cue states the condition (e.g. "If Hugo gets nudge emails"); the bell cue does not imply the notice stays past 48 hours (R6).
20. The roster card's cue says the change shows when Alex opens Clients; nothing implies Alex is notified when Maya accepts.
21. srSummary for each flow is <= 300 characters, ends "Sample data.", matches what is drawn, and Flow B's drops "on her phone" (R10).

### Accessibility and controls
22. The coach's phone remains the only control: `role="button"`, tabbable, Enter/Space toggle pause, label switches Pause animation / Play animation. Destination column and wire SVG are `aria-hidden` and not focusable.
23. Autoplay starts only when the scene is >= 35% in view, stops off screen and on a hidden tab, and resumes at the same step.
24. With `prefers-reduced-motion: reduce`, each flow shows the final state: phone at its last frame, all lines at final opacity, both cards final, no transitions or autoplay.
25. Text contrast measured: muted card text, amber sub, cue and label each >= 4.5:1 on their backgrounds.

### Layout and performance
26. At 375 and 390: pieces stack source phone, connector, card 1, card 2, then the step list; `scrollWidth == clientWidth`.
27. Stage height is fixed per breakpoint (ux.md §7) and CLS over one full loop is 0 at 390 and 1512.
28. Landing entry JS gzip grows <= 0.5 KB and landing CSS gzip <= 0.6 KB vs main 79eaef7; FeaturePage chunk gzip is unchanged (<= 12.37 KB). Deltas reported in build-notes.md.
29. `npm test` and `npm run build` pass; the preview server on 5313 is stopped afterwards.

## Success measure

Founder approves both flows on the local preview without asking for a heavier destination. No new tracking.
