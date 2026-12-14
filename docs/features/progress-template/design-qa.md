# Progress redesign: design QA

Designer QA, 2026-12-13. Branch feat/progress-redesign (worktree agent-a01f12370face4081). Reviewed the engineer's 11 screenshots against design.md (5, 6a, 7a-7g, E), team-log founder rounds, and the CSS at HEAD 2ba4302. No running app was started. Penpot exports not consulted; design.md used.

## Verdict: APPROVE WITH FIXES

The look is right: title block, green see-through streak card, frosted controls, grey weight mark, amber grading, solid fallback, two-column 1280, coach "/" untouched. Six fixes below, none structural. One caveat: all screenshots were taken at 10:59-11:01, before fix commit 639c8ef (11:01:30, "W/M/Y segments fill the track; streak labels fit at 390"). Two defects I saw (fix 1, fix 2) are probably already fixed in code, so they need a re-shoot, not a re-build.

## Numbered fixes

1. **Re-shoot light 390 (and dark) and confirm the W/M/Y fix.** client-390-light.png shows the selected "M" as a ~12px-wide white sliver inside a wider track, W/M/Y unevenly spaced. Dark 390 and light 1280 look right. 639c8ef (`progress.css:183-200`, 3 x 32px grid, 26px buttons) should cure it. Evidence needed: new light 390 shot, selected segment filling its 32x26 cell. Until seen: not passed.
2. **"Longest streak" wraps at 390 in light** (client-390-light.png; dark 390 holds one line, 320 wraps as intended). The numerals still share one baseline, but design 5.5 says one line at 390. 639c8ef tightened `.is-compact` cell padding; re-shoot light 390 to confirm. If it still wraps, nudge label to `white-space: nowrap` with the icon gap 4 -> 3, or drop label weight to 400 in light.
3. **Streak card horizontal padding is 12, not 16.** `progress.css:121` `padding: var(--space-16) var(--space-12)`. Measured from client-390-dark: card edge at 16.5 css px, label starts at ~29.5, so 13px text-to-edge, against the 16 rule (design 5.2, "text-to-edge at the longest copy"). The tight 12 is what makes 390 fit. Accept at 320 only, where space forces it; at 390 and up use 16 and shorten cell padding instead, or log it as a deliberate deviation for the PM. My recommendation: keep 12 below 360, 16 from 361 up, and verify "Longest streak" still fits (it needs ~104px of ~109 available, so it is tight; if it does not fit, accept 12 and note it).
4. **Solo 1280 consistency card: the summary box is stretched to the heatmap height** (solo-1280-light.png). The five-stat box has ~150px of empty space above its content and ~170px below; it reads as a broken panel. Align the box to its content height (`align-self: start`) or centre its content vertically. Selector: the `.cs-` / ComplianceSummary wrapper in the consistency card's two-column row (progress.css ~236 region or ComplianceSummary.jsx).
5. **Light heatmap and bar "60-89%" #eab308 is under 3:1 against the light card** (engineer flagged it; solo-1280-light heatmap cells are visible but pale against #f8f8f4). Cells carry no text, so it is a non-text 3:1 issue (WCAG 1.4.11). Accept for fills if each state is also separable by the legend and the position-in-week context, but add a 1px darker inset ring (`inset 0 0 0 1px rgb(0 0 0 / 0.12)`) on light so the cell edge passes 3:1. Low priority.
6. **Founder confirmation needed on deviation 1 before merge** (coach ClientView now shows the new compliance colours). Not a code fix; PM to put the question to the founder.

Not a fix, but worth a pixel check when re-shooting: the Trends "i" info glyph at 1280 reads as a tiny lowercase "i" with no circle (client-1280-dark, solo-1280-light). Confirm it is the shipped control and that its hit target is 44x44.

## Checks against the brief

| Item | Result | Evidence |
|---|---|---|
| Title "Progress" + date top-left, bell/avatar right | PASS | client-390-dark/light: 32/600 title, date below, 36 bell + 44 avatar right. Solo: avatar only (deviation 3, accept). Desktop: title + date top-left under the kept top bar. |
| Streak card green see-through, 3 equal columns, icons | PASS | Dark and light 390, 320, 1280: green tint over ambient, three columns with hairline dividers, leaf/tree/calendar icons. |
| Numeral + "days" on one baseline | PASS (measured) | client-390-dark: "0", "12", "50" and "days" bottoms all at y=318 (2x px) in each column; 1280: 355 for all. At 320 and light 390, where the label wraps, numerals stay on the same baseline across the three columns (y=339 / 325). |
| Tinted notice family | PENDING | Milestone, coach-ended, nudge, measurements, paused and first-run not reachable with the seed. Code: tint 14%/16% via `--notice-tint` (build notes 7). |
| Frosted pills, no strong border | PASS (dark 390, 1280 both themes) / FAIL-pending-reshoot (light 390) | See fixes 1. Pose pills and view switch not rendered. |
| "Save comparison" | PASS (code) | ProgressPhotos.jsx:535, :563. Not seen on screen (needs 2+ photo dates). |
| Grey weight mark | PASS | Weight disc and chevron grey on every shot; value text neutral; "-3.0 lb" muted. |
| "To do" muted before due | PASS | "Due Saturday" card: "To do" muted 400 weight, no pill, in dark and light. Red-on-due and amber "Requested" PENDING. |
| Amber under-60% | PASS | solo-390-dark legend "<60%" and "Under 20" in #a1855a, distinct from 60-89% yellow and >110% orange; solo-1280-light #a16207. Weekdays "11/20" uses yellow, consistent. |
| 1280 two-column | PASS | Check-in full width, then Trends / Progress photos in 1fr 1fr, tops aligned (client-1280-dark, solo-1280-light). Photos card is short beside a tall expanded Trends card, which leaves a dark void on the right in client-1280-dark; acceptable (aligned to top as specified). |
| Spacing rhythm | PASS | Measured at 390 (2x px): title to streak 12, streak to check-in ~24 (lead cluster ends), check-in to Trends 24, Trends to photos 24 (client-390-dark: gaps 50, 50, 50 at 2x = 25 +/- 1). Card padding 16 on phone, 20 from 601 (progress.css:71-75). Streak card exception: fix 3. |
| Text-to-edge at longest copy | PASS except streak | Check-in body "Due Saturday. Let your coach know how your" wraps inside a 16 inset at 390 and 320. Streak: 13. |
| Contrast on glass (estimates) | PASS with note | Text-dim (#acacac-class) on the green-tinted card over the green ambient ~6:1; check-in body text-dim over the red-brown ambient ~7:1; "To do" muted on glass dark ~5:1; light date line #50555a-class on pale green ~7:1. Lowest risk: dark "days" unit and `.streak-sub` use `--color-muted` (progress.css:140-141) with the text-dim override only for label and sub (142-143); the unit does not get the override, so on glass it is plain muted over the green tint, ~4.3-4.6:1 by eye at the brightest part of the ambient. Add `.streak-unit` to the glass override (it is 13px, so 4.5 applies). Medium priority, fix 7 below. |
| Overlaps/clipping | PASS | None found. Island overlapping content in the full-page shots is a capture artifact (fixed island on a full-page screenshot); ambient layer stopping mid-image is the same artifact. |
| Island unchanged | PASS | Same glass island as Today; Solo has 3 tabs, client 4. |
| Today unchanged | PENDING-partial | today-top.png is a 780x400 crop; island and Log food button look as shipped, but the title block was not captured. Re-shoot Today top at 390 dark to close. |
| Coach "/" unchanged | PASS | coach-390-dark.png: solid, top bar with logo, bell and avatar kept, no glass. |
| Solid fallback (contrast: more) | PASS | client-390-contrast.png: no glass, solid cards, shipped green pill controls, plain "To do". Note this shot predates the control rebuild but the fallback path is correct by design. |

7. **Add `.streak-unit` to the glass text-dim override** (progress.css:142). Same rule as the label; the unit is 13px muted text on the lightest part of the ambient.

## The engineer's 9 deviations

1. Compliance tokens app-wide (coach views too): **ACCEPT, with founder confirmation** (fix 6). One scale for coach and client is the right call. The bar-colour change in light is visible; flag it in the founder show.
2. "Save comparison" in coach share mode: **ACCEPT**. One component, same copy.
3. Solo has no bell: **ACCEPT**. NotificationCenter renders nothing for solo; an empty slot would be worse.
4. Shared Avatar monogram fill: **ACCEPT**. Matches Today and the nav; the drawn variant would make Progress the odd page.
5. Date line text-dim on glass: **ACCEPT**. B4 compliant. (Same logic should apply to `.streak-unit`: fix 7.)
6. Consistency summary keeps its shipped 2-over-3 wrap: **ACCEPT**. The grouping is meaningful (tally and average above, the three counts that sum to the tally below); observed in solo-390-dark with numerals on one baseline per row.
7. Dense-grid pairing at 1024+: **ACCEPT, still open for the founder**; the solo drag lift in two columns is unverified, so list it as PENDING.
8. Streak icons always shown: **ACCEPT**. Founder spec, and a missing icon at 0 looks like a bug.
9. Notice body line-height 1.6: **ACCEPT**. Shared with solid pages; 1.5 vs 1.6 is under one pixel per line.

## Not in the engineer's list, noticed by QA

- Streak card side padding 12 (fix 3).
- The coach-top.png shot shows the Get set up checklist, not the roster top; coach-390-dark.png is the usable evidence.

## PENDING (could not see)

- Re-shot light 390 after 639c8ef (fixes 1, 2).
- Tinted family: milestone, coach-ended, nudge, measurements, paused (paused above the streak card), first-run; "Requested" amber and red "To do" on or after the due day.
- Photo compare with 2+ dates: pose pills, view switch frosted, "Save comparison" on screen.
- Solo drag lift at 1024+.
- 768 width (the 2-up grid starts at 1024, so 768 should be the phone layout at 20 padding; unseen).
- Light 320, light 1280 client, dark 1280 with Weight open, and Calories with an under-60% bar.
- Loading skeleton, empty/no-data client, locked state.
- Today title block at 390.
- Real iPhone: island blur over charts and photos, safe area, scroll performance (on the founder's end-of-project list).
- Focus order and keyboard on the new title block, W/M/Y (radio-like segments: arrow keys?), and screen-reader labels for the bell/avatar; not exercised in any screenshot.
