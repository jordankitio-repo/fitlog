# Progress template · PM review

PM, 2026-12-12. Reviewed against `inventory.md` (main @ 9a4fa72). Figma Ge7GpgAfxHFatUtykrkroN, page "Progress – templates" 105:2: section screenshots of A 105:6, B 106:2, C 110:138, D 109:2, frame shots of 106:3, 106:84, 106:217, 107:479 and 108:2, plus the page metadata (every text layer checked against shipped copy). Read only. Nothing in Figma was edited.

## Verdict: APPROVE WITH CHANGES

Coverage is close to complete. Every section in inventory §1, all 43 controls in §2, and D2 to D17 in §3 are either drawn or have a reference card. Scope stays look only: I found no added, removed or reshaped feature. The copy is the shipped copy. The changes below are three drawing defects, four missing annotations and four doc fixes. None of them needs a redesign, and the template can go to the founder once they are done.

## Numbered changes

**Drawing defects (fix in Figma)**

1. **Solo 320 consistency summary clips.** "66/90" renders as "36/9(" and runs into "94%". Frames **109:565** (dark) and **109:2273** (light). Make the Days logged cell fit at 320. Either let the five cells wrap to 3 + 2, or shrink the numeral one step at ≤360. Look only; no cell is removed.
2. **Max everything doesn't show its badges.** The index says "9+ badges", but the bell in **107:479** / **107:1463** has no badge and the Coach tab shows "2". Draw the bell CountBadge at "9+" and the Coach tab at "9+" (inventory D1, §4 Maximum).
3. **First-week sample data contradicts itself.** In **106:84** / **106:806** the only weigh-in is 73.0 kg (static weight row) while the single photo's chip reads 72.4 kg. Make the chip 73.0 kg. If the photo date is not near the weigh-in, drop the chip instead (inventory D10, "no weigh-in near a date").

**Missing annotations (inventory rows that are neither drawn nor referenced)**

4. **§1 #2 coach_deleted variant.** Add the second string to the note on **107:82** / **107:988**: "Your coach's account was closed. Your data is preserved. You're now on a solo plan and can keep tracking on your own."
5. **§1 #6 client first-run body variants.** Only "Your coach has set your targets…" is drawn. Annotate the other two on **106:3**: "Log a meal to start your streak. Your targets show here once they're set." / "You're starting with your own targets. Log a meal to start your streak." Also note that the body is blank until targets load.
6. **§1 #8 check-in variants.** Annotate on **112:370** or **112:385**: the "✓ Submitted this period" status (interval >1) and the cadence titles from `cadenceLabel` (for example "Every 2 weeks check-in"). The longest title must still fit beside "Requested" at 320.
7. **D7 last photo and D4 slot load error.** One line each. On **113:140**: "Last photo mirrors this: Next disabled at 35%." On the D4 group (**112:341**): "Slot load error = 'Couldn't load photos. Try again', same as D10 112:416."

**Doc fixes (design.md section 4, so the index matches the canvas)**

8. **105:7 note.** It says "strip, Trends, check-in, photos, consistency". The frame correctly draws check-in, then Trends, then photos, with no consistency card (consistency is solo only). Fix the note so nobody builds from the wrong order.
9. **106:217 note.** "Locked trend shown as shipped" reads as if Trends shows. The frame correctly hides Trends. Reword to "Trends hidden; check-in and photos stay."
10. **Section 2 "320" budget row** says "strip labels stay one line (`nowrap`)", while team-log and frames 109:3 / 109:565 wrap them to 2 lines. Make the doc say 2 lines (see founder question 3 below).
11. **Light coverage for row C.** Add light versions of **112:255** (D4 custom questions) and **110:959** (D14 heatmap tooltip). Every other C frame can stay dark only. The reasoning is under founder question 4.

## Scope check (look only)

Nothing was added. Every change from shipped is either a look decision the designer logged or one of my Q defaults:
- The notices and milestone move under the title row, and their order relative to each other is kept. This is founder question 1.
- The check-in badge becomes plain text. This is founder question 2 and an existing founder rule.
- The identity strip takes `--color-text-dim`, trend rows lose their fill, and the photo date field is redrawn to the code. All three are look changes.
- The skeleton is redrawn to the current sections (Q4).

I also confirmed that the "Color bars by target" switch shows in **107:748** (No targets). That is correct: `gradedChart` renders it whatever the targets are (`Dashboard.jsx:913-921`).

None of the removed sections (§1 list) came back. There is no date control, and the legend is drawn static (Q5).

## Copy

Every text layer matches the shipped strings in inventory §1 and D2 to D14, including all 10 D12 strings, the InfoTip text (`consistencyTips.js:8`), the measurements notice, the paused card and the first-run strings. The sample custom questions ("How was your week overall?", "Easier / About the same / Harder", "7.5 hours") are placeholder coach content, which is fine. Gaps are listed in changes 4 to 6, not as copy errors.

## Designer's PM question: Q1 to Q7 defaults

All seven defaults are **confirmed** as drawn:
- Q1: coach-side record out of scope.
- Q2: bell + avatar in the phone title row, with the `noTopBar` one-liner shipping with the build.
- Q3: no error or offline frames.
- Q4: skeleton redrawn.
- Q5: static legend.
- Q6: check-in stays on Progress.
- Q7: desktop-only heatmap hover.

The three BACKLOG items for Q3, Q5 and Q7 are already logged (`BACKLOG.md:95-98`).

## Recommendations on the designer's 4 founder questions

1. **Notices under the title row. Recommend YES.** On the phone the title row is now chrome (bell and avatar), and Today already set this precedent. The notices keep their order among themselves, so no feature moves. Trade-off: a stack of milestone plus two notices pushes the strip down about 300px in Max everything, but that stack is rare and each notice can be dismissed.
2. **Check-in status pill to plain coloured text. Recommend YES.** This already follows from the founder rule (status is plain coloured text, never a pill), so it is less a question than a confirmation. Keep the shipped tones: "To do" red, "Requested" amber.
3. **2-line strip labels at 320. Recommend YES (wrap).** The shipped code clips the labels ("CURRENT STRE"), which is a defect. The alternative, shorter labels, would be a copy change and is out of scope. The engineer follow-up is already in team-log.
4. **Light coverage for row C. Recommend NOT full coverage.** Light is drawn wherever a surface changes materially: D2, D3, D4 legacy, D9, D10, D12, D15. D7 is solid black in both themes, and D11 is a theme-independent white JPEG. Only two gaps carry real risk (change 11): the custom-question controls (yes/no, select and number pills, never seen in light) and the heatmap tooltip over the light heatmap palette, whose cell colours differ from dark.
