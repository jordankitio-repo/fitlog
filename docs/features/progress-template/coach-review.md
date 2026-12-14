# Progress template: coach practice check

Coach lead, 2026-12-12. Scope is look only (founder rule, 2026-12-10). No new features, metrics, copy or controls are proposed here; ideas go to the backlog list at the end.

Looked at: section screenshots A 105:6, B 106:2, C 110:138, D 109:2, plus frames 107:479 (max, dark), 110:369 (D3 calories graded, light), 106:217 (locked), 108:317 (Y range weight), 106:84 (first week). Read `inventory.md`, `design.md`, `team-log.md`, and the metric tokens in `src/index.css`.

## Verdict

**Approve with changes.** The order matches a real week: the check-in sits right under the streak strip, then Trends, then photos. A client on check-in day, or a coach on a video call, reads it top to bottom in the right order. The coach's note is visible without opening anything. Weight deltas in text and on photos are grey.

Four things need fixing before build, because a client would misread them: 1 to 4 below. 5 to 9 are polish.

## Layout-only changes

**Must fix (a client would misread these)**

1. **The weight direction mark is green, not grey.** Frames 105:7, 105:195, 107:479, 108:317 and every Trends card. The weight row's chevron and disc use `--color-weight` (#34d399 dark / #047857 light), which reads as "good". A client on a bulk sees a green down arrow and thinks losing is the goal. Founder rule: weight change is a grey arrow and an amount. Fix: draw the weight row's direction mark in `--color-muted`, with a neutral `--color-surface-2` disc, on every Trends frame. Keep the weight hue for the chart line only. Design decision 6 in `design.md` says "disc in the weight hue". That breaks the rule once the chevron is that hue too.

2. **In light theme, calorie and heatmap colours can't be told apart.** Frames 110:369, 105:770, 106:938 and the solo light frames in D. The amber (60-89%) and orange (>110%) bars are both brown, so under-eating and over-eating look the same. That is the one thing a coach needs a client to see at a glance. Fix: make the four graded hues clearly different in light theme. Pull the light-theme amber toward yellow, keep orange as orange, and test at bar width and at 4px heatmap cells. Same check for the heatmap legend.

3. **Paused (locked) client: "0 days" comes before the way back.** Frame 106:217 (and light 106:938). The first thing a locked client sees is a big **0** CURRENT STREAK, then the warning card. That stacks shame on a client who has already drifted. They are the client we most need to come back. Fix: move the "Progress view paused" card into the notice slot directly under the title row, above the strip, the same place the other notices go (design decision 2). No copy change.

4. **Under-target bars use alarm red.** Frames 110:250, 110:369, and the heatmap in 105:382 / 105:770. "<60%" is the same red as an error. For a client who is restricting, a red day for eating little is the wrong signal (ED-risk mechanic: "red for eating"). The grading rule is shipped, so this is a look call only: draw "<60%" as a deeper amber, or as a desaturated version of the under hue, not `--color-error` red. **Founder decision**, because it changes what a colour means. My recommendation is to make the change.

**Polish (readability and noise)**

5. **Desktop 1280: Trends rows stretch to 1180px.** Frames 109:378, 109:1332 (and light). The label sits about 1,000px from its value, so the eye loses the row. Photos are capped at 640, which leaves half the card empty. Desktop is where coaches screen-share during check-ins. Fix (preferred): at ≥1024, put Trends and Progress photos side by side, with the check-in full width above. That puts the weight trend next to the photos, which is how a coach reviews. Fallback: cap the Trends row content at 720.

6. **Consistency summary numbers don't line up.** Frames 105:382, 105:770, and 109:565 at 320, where "66/90" is clipped. "Days logged" and "Avg of target" wrap to two lines and push their numbers down. Fix: draw the five numbers on one shared baseline (labels top-aligned, numbers bottom-aligned), and at 320 let the strip wrap to 3 + 2.

7. **The All grid has no pose label on each row.** Frame 107:479 (photos, All). Before/After only head the columns. With a missing pose ("—"), a coach can't tell if a row is Side or Back. Fix: draw it the way shipped code renders it. If the code has a row label, show it. If it doesn't, leave it and see the backlog.

8. **The single-date photo is huge.** Frame 106:84. In the first week, one photo tile takes about 370px and pushes everything else off the first screen. Fix: draw it at the same tile size as one side of the side-by-side (about 157 x 209), left-aligned, with the "One date so far" line under it.

9. **Max state stacks four green blocks.** Frame 107:479. Milestone, nudge, measurements and the coach's note are all green-tinted, so none of them stands out. Fix: give the milestone card its own look (it already has the sanctioned gradient; drop the full green border so it isn't one more green outline). Keep the notices as one quiet style, with 8 between notices instead of 16, so they read as one group.

**Checked and fine:** check-in above Trends (right for check-in day); "To do" / "Requested" as plain coloured text; the coach's note shown while the card is open; weight deltas in grey text (row sub, photo summary, photo chips); the weight chart with the target line out of scope here; "Fill out" turning ghost when nothing is owed; the slider and side-by-side compare.

One open point for the founder (not a change): "To do" is red even when the check-in isn't late yet ("Due Fri"). Coaches don't treat a not-yet-due check-in as a problem. Red there reads as nagging. Colour only. Founder call.

## Backlog, not this template

- Trends value ("1,840") has no period cue, so a client may read it as today's number. Wording or label question for marketing.
- All grid pose row labels, if the shipped code lacks them (7).
- A separate "overdue" check-in status, as distinct from "due" (needs logic, not look).
- Review whether "<60% of target" should be graded at all for clients flagged as restricting (coach setting). Practice question, not a template one.
