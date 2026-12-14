# Progress template · team log

## 2026-12-12 · Designer: Progress template drawn

Figma Ge7GpgAfxHFatUtykrkroN, page "Progress – templates" (105:2). Sections: A Page 105:6 (4 frames), B States 106:2 (26), C Behind the buttons 110:138 (43 frames + 7 reference cards), D Widths 109:2 (12). Node index: design.md section 4. Look only: nothing added or removed.

Look decisions (rationale in design.md section 1):
- Phone title row first (title + bell + avatar), with the notices moved under it. No slim top bar. Desktop bar unchanged.
- The check-in status Badge becomes plain coloured text (founder rule: no pill with a dot).
- The identity strip sits on the backdrop, so its text uses text-dim (glass text rule).
- Trend rows get no fill of their own on glass (no card in a card).
- At 320, the strip labels wrap to 2 lines. The shipped code clips them ("CURRENT STRE"), so this needs a code fix too.
- Photo date field redrawn to match the code (icon on the left, short date, chevron, 36 tall).

Not drawn: error/offline (Q3, backlog); coach-side record (Q1); D1 notifications and D17 account menu (global chrome, reference cards only); D8 picker and D11 share sheet (OS); heatmap touch tooltip (Q7, backlog).

## Open questions

- 2026-12-12 · Designer → Engineer: on phone, hide the slim top bar for "/" too (`noTopBar`, NavBar.jsx:57), so the title row carries the bell + avatar as drawn. One line.
- 2026-12-12 · Designer → Engineer: wrap the strip labels at 320 (they clip today).
- 2026-12-12 · Designer → PM: please confirm the Q1-Q7 defaults (design.md section 0) and whether C frames need full light coverage. Light versions were drawn for D2, D3 calories, D4 legacy, D9, D10 slider, D12 and D15. The rest are dark only.
- 2026-12-12 · Coach → Designer (cc PM, founder): practice check in `coach-review.md`. Approve with changes. Must fix: (1) weight trend chevron/disc to grey, not `--color-weight` green; (2) light-theme amber vs orange bars/heatmap can't be told apart; (3) locked: paused card above the strip, not under "0 days"; (4) "<60%" in alarm red is a founder call (ED-risk). Polish 5-9: desktop Trends/photos side by side at ≥1024, consistency summary baseline, All-grid pose rows, single-photo size, max-state green stacking.

## 2026-12-12 · PM: template review

APPROVE WITH CHANGES (pm-review.md). Q1-Q7 defaults confirmed. 11 changes: fix solo 320 summary clip (109:565/109:2273), draw 9+ bell + Coach badges in max (107:479/107:1463), fix first-week photo chip weight (106:84/106:806); annotate coach_deleted string, client first-run variants, "Submitted this period" + cadence titles, D7 last + D4 slot error; correct design.md notes for 105:7, 106:217 and the 320 strip row; add light for 112:255 and 110:959 only. Founder questions: recommend yes to notices under title, yes to plain status text, yes to 2-line labels at 320, no to full light coverage of row C.

## 2026-12-12 · Architect: buildability review

Verdict: buildable, front-end only (no migration, no function deploy, no new reads), size M. Full review: `architecture-review.md`. Answers to the designer: (Q1) `noTopBar` for `/` yes, but only for non-coach roles (`/` is the coach roster), with Dashboard's own bell + avatar mounted only while the tab is on screen, and the padding/cluster CSS moved out of the lazy `today.css`. (Q2) wrap the strip labels with a scoped `.ds-statstrip.is-wrap` modifier, never the global `.ds-statcell` nowrap. Blockers to plan for: inline `cardStyle`/Notice tints defeat the glass CSS (move to classes), and chart axis ink `#888` fails contrast on glass (`useChartInk`).

- 2026-12-12 · Architect → Designer: `design.md` §2 page budgets row 320 still says "strip labels stay one line (`nowrap`)"; contradicts frame 109:3 and this log. Also frame 109:565 draws the consistency summary numerals clipped at 320 ("66/90"); pick `--text-md` at ≤359 or a 3 + 2 wrap (review item 7). And confirm the text-dim strip labels are glass-only (my proposal) or both materials.

## 2026-12-12 · Designer: fix round after PM, coach and architect reviews

Figma page 105:2. Applied:
- Coach 1: the weight row direction mark is now a surface-2 disc with a muted chevron, in all 40 Trends rows. The weight hue stays on the chart line only. This replaces my look decision 6.
- Coach 2: light grading now uses the compliance tokens, not the status-text browns (435 rects across bars, heatmap cells and legends). Light `--compliance-under` moves to #eab308; over stays #ea580c. **Engineer:** this is a light-theme token change in index.css.
- Coach 3: the paused card sits above the strip (106:217, 106:938).
- Coach 6, PM 1, Arch 7: the consistency summary wraps 3 + 2 at 320 (109:565, 109:2273), and every summary strip has its numbers on one baseline.
- Coach 7: the shipped `PhotoSetGrid` has `ds-colhead` row labels, so they are now drawn (107:479, 107:1463).
- Coach 8: the single-date tile is 157 x 209 (106:84, 106:806, and D10 112:454).
- Coach 9: the milestone border is gone, and the milestone plus notices form one group with 8 between them.
- PM 2: bell and Coach badges read "9+" on the max frames.
- PM 3: the first-week chip reads 73.0 kg.
- PM 4–7: annotations added under 107:82, 107:988, 106:3, 112:385, 113:140 and 112:341.
- PM 8–10: design.md fixed.
- PM 11: light versions of the custom questions (119:3) and the heatmap tooltip (119:109).
- Arch 11: the lifted card is opacity 1 with a shadow and a 1.02 scale; all grips are muted.
- Arch 12: text-dim labels and the muted grip apply in glass only; solid stays as shipped (design.md 7a).
- Founder Q1–3 were accepted by the PM as drawn. Q4: no light coverage beyond PM 11.

New section "E · Founder picks" (119:244), each pick drawn side by side as A/B(/C):
- E1: the <60% calorie colour.
- E2: the "To do" colour before the check-in is due.
- E3: the desktop 1280 layout.

## Open questions

- 2026-12-12 · Designer → founder (via PM): pick E1, E2 and E3 (section 119:244).
- 2026-12-12 · Designer → Engineer: light `--compliance-under` #f59e0b → #eab308. The other light compliance tokens are unchanged.

## 2026-12-12 · Founder decisions (relayed by the coordinator), applied by the designer

All three section E picks are B. Section 119:244 is marked DECIDED, with each frame labelled "Chosen" or "Not chosen".
- **E1:** under-60% calorie days are deeper amber, not red. Applied to 36 bars and heatmap cells and to 10 summary "Under" numbers. Frames: 105:382, 105:770, 107:82, 107:1067, 109:565, 109:950, 109:1332, 109:2273, 109:2657, 109:3038, 110:250, 110:369, 110:959, 119:109.
- **E2:** the check-in "To do" is muted until the due day. Applied to 17 frames: 105:7, 105:195, 106:217, 106:938, 108:91, 108:541, 108:862, 108:1310, 109:3, 109:191, 109:378, 109:1714, 109:1901, 109:2087, 112:69, 112:149, 112:385.
- **E3:** at 1280, Trends and photos sit side by side with the check-in full width above. Applied to 109:378, 109:1332, 109:2087, 109:3038, and E3 B (119:1844) was refit to match.

### Engineer notes
- **Tokens:** `--compliance-low` becomes dark #a1855a and light #a16207. This is on top of the fix-round light `--compliance-under` #eab308. The chart and heatmap pick up the new values through `complianceScale.js`, so no component change is needed for colour.
- **To-do tone:** the check-in status "To do" renders `--color-muted` while today is before the due date. On or after the due date it renders `--color-error`. "Requested" stays `--color-warning`, and "✓ Submitted" stays success. This needs the due date already used for the "Due Fri" line; no new data.
- **≥1024 layout:** Dashboard puts the Trends and Progress photos cards in a two-column grid (`grid-template-columns: 1fr 1fr; gap: var(--space-16); align-items: start`) from 1024px. The check-in stays full width above, and the solo consistency card stays full width below. Reorder (solo) still works on the card order; the grid only places them. Below 1024 nothing changes. The photo side-by-side drops its 640 cap inside the column.

## Founder feedback, 2026-12-12 (round 2) — NOT YET DRAWN (Figma Starter MCP limit reached)

All four nodes sit in frame 107:479 (Max everything, dark) or 107:82 (Solo offboarded, dark); apply to their twins and every other frame that shows the same element.
1. **107:489: no.** Restyle it like **107:92** (the solo coach-ended notice), which the founder likes: "I can tell it's orange but I can kinda see through." Tinted translucent glass in the card's own tone, not an opaque fill.
2. **107:948: the button becomes "Save comparison"** (was "Save before/after"). Copy change approved by the founder; the code label in PhotoCompare changes with the build.
3. **107:902: no strong border on the selected filter pill.** Use the glass look: frosted fill, brighter when selected, no heavy stroke. Applies to **all filter pills** (photo pose pills All/Front/Side/Back, and the other segmented pills such as W/M/Y).
4. **Top of the page: template it from the founder's screenshot.** Large "Progress" title. The streak strip sits inside one green-tinted rounded card. Labels are sentence case with their icon in front (leaf "Current streak", tree "Longest streak", calendar "Days logged"). Big numerals, small muted "days" unit, three equal columns. Keep the phone rule: bell and avatar in the title row. Make the card glass-tinted (same family as item 1), not an opaque green.
Designer: apply across rows A–D (and section C where the pills appear). Flag any contrast problem with the see-through tints (muted text over a tinted glass card) instead of silently changing the look.

## 2026-12-12 · Designer: Penpot redraw (in progress)

- Wrote design.md section 5, the premium layout spec, from gardnr-design A2/A3/A5/B4, impeccable's Operate-mode floor and `research/premium-layout.md`. Founder decisions win over the brief.
- Round 2 applied in the builders:
  - Tinted see-through cards in one family; the milestone is no longer always-dark.
  - "Save comparison".
  - Frosted pills, and W/M/Y as an equal-width segmented track.
  - No "Progress" title: the chrome row (bell and avatar) then the streak card. The island label is unchanged.
  - Numeral and unit share one text run, so one baseline.
- Row A is done (4 frames) and exported. Row B is under way.
- **Blocker:** the browser suspended the Penpot tab ("no heartbeat"). The plugin only runs while that tab is focused or visible.

### Engineer notes from the Penpot pass
- **Numeral and unit:** one inline run, baseline-aligned, never `flex-end` (founder).
- **Streak card:** a hero tinted glass card; labels are `--text-xs` 11 medium `--color-text-dim` with a 13px primary icon in front. Current streak numeral is 600 `--color-text`; the other two are 500 `--color-text-dim`.
- **Panel gap:** 24 on Progress (A3).
- **Card headings:** `--text-body` 500.

## Open questions

- 2026-12-12 · Designer → founder (via coordinator): please keep the Penpot tab focused (or in its own window) while the redraw runs.
- 2026-12-12 · Designer → marketing: shipped copy "Log your first meal →" uses an arrow glyph. Design-system rule 3 allows one forward mark (the chevron). Copy is marketing's call, so it is drawn as shipped.

### 2026-12-13 · Designer · Penpot redraw, second suspension
- Builder library now saved to `penpot/lib-core.js`. After a reload, restoring it takes one call.
- Row B: 22 of 26 frames are confirmed complete. The 4 range Y and lbs frames were being built when the Penpot tab stopped sending heartbeats again, so they may be partial.
- Rows C, D and E, plus the QA pass, have not started. They are blocked until the Penpot tab is focused and stays focused.
- Founder: please keep the Penpot tab in the foreground, in its own window, while the redraw runs.

### 2026-12-13 · Designer · Title block back (founder change)
- Applied the founder's Fitness-style title block to the builder: "Progress" 32/600, a muted date line below it, and on phone a bell plus a large round avatar on the right. On desktop the title block sits top-left of the content. design.md 6a supersedes the no-title decision.
- Engineer note: the date uses the device locale's long weekday + short month + day.
- Row A rebuild started, then the Penpot tab suspended a third time (no heartbeat for 65 s), so row A may be empty or partial. Rows B (rebuild), C, D, E and QA are pending.
- 2026-12-13 (later): Penpot layer blur does not export, so the ambient discs showed hard edges. I replaced them with radial-gradient washes. Row A is re-rendered (title block plus wash), and the client dark and light frames are exported and look clean. Row B and after are next.
- 2026-12-13 (later): Row B was cleared and is being rebuilt with the title block and wash. First run and first week (dark and light) are done. The plugin connection then closed partway through the third call, so client locked may be partial. Stopped there.

## 2026-12-13 · Engineer: Progress redesign built (feat/progress-redesign, local commits only)
- Built design.md 5 + 6a + 7a–7g and the founder's B/B/B picks; architecture items 1–15 followed (glass CSS moved first, one glass owner via glassRoute, noTopBar on / for client and solo only, .progress-card, Notice --notice-tint, useChartInk, is-dragging, badgeTone="text"). Tests, lint and build pass. Screenshots taken on the local stack that was already running. Details: build-notes.md.
- Flags for the PM and founder: (1) the compliance tokens are app-wide, so the coach ClientView also shows <60% in deep amber and the new light bar steps; (2) "Save comparison" applies to the coach share copy too; (3) solo pairing at ≥1024 uses a dense grid (open founder question); (4) the date line is text-dim on glass because of B4. Designer QA is still owed before the founder sees it.

- 2026-12-13 · Designer QA: APPROVE WITH FIXES (design-qa.md). 7 fixes: re-shoot light 390 after 639c8ef (W/M/Y sliver, "Longest streak" wrap), streak card side padding 12 vs 16, solo 1280 summary box stretched, light heatmap edge contrast, founder confirm on app-wide compliance colours, `.streak-unit` text-dim on glass. All 9 engineer deviations accepted (1 needs founder confirmation, 7 still open). Pending: tinted family, photo compare, 768, drag, keyboard/SR.
- 2026-12-13 · Engineer: design QA fixes 1–5 and 7 applied in ff4061b; re-shot 390 light/dark, 320 light, 1280 solo light and Today; checks green. Fix 6 (founder confirmation of the coach-side colours) is still open with the PM. The 12% black edge QA suggested measured 2.33:1, so I used 25% (3.15:1).
