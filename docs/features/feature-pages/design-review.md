# Public feature pages: design review, round 2

2026-12-04 · Designer · re-check of F1-F4 and E1 against `ux.md`. Looked at the retaken and new shots in `screenshots/` (45 files; 30 opened, listed per row) and the changed code. Skills: gardnr-design, frontend-design-audit (checklist only). No app started. Round 1 is kept below, unchanged.

Verdict: **approved**. F1-F4 PASS, E1 PASS (S7 and S8 not shot, code-only, see the end). Four minor notes, none blocking. Budget: designer recommends the PM raise AC 29 to 4.5 KB (below).

## Round 1 fails, re-checked

| # | Result | Evidence |
|---|---|---|
| F1 check-in splits | PASS | `check-ins-mid-390.png`, `check-ins-result-390.png`: H1 reads "Read every / check-in in one / place, ..."; subhead and step caption ("One tap on Submit check-in.") unbroken. Code: `FeaturePage.jsx:74-75`, `DuoFlow.jsx:120`, `featurePage.css:19`. The glyph looks like a long hyphen in the display font; the source holds U+002D, not an em dash. |
| F2 report toast | PASS | `weekly-report-result-1512.png`: toast sits right of the button row, Send to client / Preview / Discard whole, no fragment, Preview centred in its button (`featurePage.css:242,329`). 390: toast on the editor bars, row visible (`weekly-report-result-390.png`, `:337`). |
| F3 phone bar and fragments | PASS | `check-ins-mid-390.png`, `check-ins-result-390.png`, `switch-mid-390.png`, `switch-result-390.png`: "gardnr" pinned at the left edge (`featurePage.css:147`), no clipped list text behind a modal. Switch step 1 checked: invite card centred, roster behind is the plain list. |
| F4 changes inside the crop | PASS | who-needs: Nudge inside the crop at 375 and 390 (`who-needs-you-today-mid-375.png`, `...result-390.png`). weekly-report: Send / Edit / Discard in the crop (`weekly-report-mid-390.png`, `...result-390.png`). check-ins: all five Compare rows readable (`check-ins-result-390.png`). |
| new: 768 empty strip | PASS | `check-ins-mid-768.png`, `weekly-report-mid-768.png`, `who-needs-you-today-mid-768.png`: no left strip, window starts at the box edge; clamp `featurePage.css:140-142`. |

## E1 evidence

| Shot | Result | Note |
|---|---|---|
| 768 mid x4 | PASS | No sideways scroll, stage fixed, pop-up fully in the window. See N2. |
| 1024 mid | PASS | `who-needs-you-today-mid-1024.png`: both devices whole, Nudge visible, stepper on one row. |
| 375 mid (who-needs) | PASS | See N1. |
| S9 menu, current item | PASS | `check-ins-menu-1512.png`, `check-ins-menu-375.png`: Check-ins has the accent icon; other eight items grey. Menu covers the hero CTA at 1512 as designed (floating panel). |
| S10 lower page | PASS | `check-ins-lower-1512.png`: How it works (3 cols), More ways (3 cells + See everything), closing Start free with the early-access note, footer. No price, trial or card. |
| S11 copy at limit | PASS | `check-ins-limit-{375..1512}.png`: filler text at every limit slot wraps, nothing overflows or collides, no sideways scroll at any width. The sticky nav showing mid-page is a full-page capture artefact. |
| S7 paused, S8 focus ring | not shot | Code only: ring `featurePage.css:47`. Carry to PM sign-off as UNVERIFIED visually, no design objection. |

## Minor notes (no fix required this round)

- N1. who-needs at 375/390: Nudge's right edge touches the "ADHERENCE" label (`who-needs-you-today-mid-375.png`, `...result-390.png`). The label is under the edge fade, so it reads as cropped, not as a collision. Optional: 4 px gap.
- N2. 768, check-ins and weekly-report: the window is left-aligned under a centred phone, leaving about 100 px free on its right. Looks intentional, not broken.
- N3. More ways cells: "Switch to Gardnr" title sits 3 px lower than the other two (`check-ins-lower-1512.png`, y 641 vs 638), because its icon row is taller. Optional.
- N4. switch roster order: Priya still above Sam (round 1 note); optional.

## CSS budget (AC 29)

FeaturePage CSS is 4524 B gzip (4.42 KB by 1024, 4.49 KB as vite reports it) against 4.4 KB. Designer position: **raise AC 29 to 4.5 KB**. The only beat that could be cut is the 1.3 s brand slide on phones during the weekly-report tile peek, which saves under 0.05 KB and is visible only for 1.3 s at <= 768. Not worth losing review-checked behaviour. The PM owns the number; entry JS and page JS are inside budget.

## Rules re-checked

- No em dash in the changed files (grep), no `var(--color-*)` in `featurePage.css` or `keepCompounds.jsx`.
- Only opacity and transform animate in the new rules (`featurePage.css:142,147,342`).
- Weight arrow stays grey (`check-ins-mid-768.png`, `weekly-report-mid-768.png`); status is coloured text, no pill, no dot; Sam stays grey "Joined today", no graded claim (`switch-result-390.png`).

---

# Public feature pages: design review, round 1

2026-12-04 · Designer · against `ux.md` rev 1. Reviewed all 24 screenshots in `screenshots/` (`<slug>-{mid,result,reduced}-{1512,390}.png`) and the code (`src/pages/FeaturePage.jsx`, `featurePage.css`, `featurePagesContent.js`, `src/components/landing/DuoFlow.jsx`, `featureFrames.jsx`). Skills: gardnr-design (rules), frontend-design-audit (checklist only). No app was started.

Verdict: **changes requested**. Four fixes (F1-F4) and missing evidence (E1). Everything else passes.

## Fails to fix

| # | Where | Problem | Evidence | Fix |
|---|---|---|---|---|
| F1 | check-ins H1, 390/375 | The headline wraps inside "check-in": line 1 ends "check-", line 2 starts "in in one place,". Reads as "check / in in". | `check-ins-mid-390.png`; text at `featurePagesContent.js:103` | Use a non-breaking hyphen (U+2011) or `white-space: nowrap` on "check-in" in H1 (and any other compound in the hero/stepper copy). |
| F2 | weekly-report, result, 1512 and reduced | The "Report sent to client." toast sits on top of the action row. Send to client and Edit are hidden and a stray "rd" of "Discard" pokes out to the right of the toast. | `weekly-report-result-1512.png`, `weekly-report-reduced-1512.png`; `featureFrames.jsx:251`, `featurePage.css:297` (bottom 20, width 260) | Move the toast clear of the buttons (above them, or right of the row), or fade the button row out when the toast shows. No fragment of any control may show. |
| F3 | check-ins, 390/375, steps 2-3 | The phone pan (ux 2.1) leaves the window bar empty (brand off screen) and, behind the scrim, clipped queue text at the left edge ("eview", "st", "ti"). Looks broken, not cropped. | `check-ins-mid-390.png`, `check-ins-result-390.png`; `featurePage.css:134` (`translateX(-fx)`) | On phones, hide the queue behind the modal (scrim to 100% opaque under the crop, or fade the queue rows when the modal is open) and keep the bar's brand pinned (position it outside the panned layer). Same check on switch step 1 (not screenshotted). |
| F4 | what changes sits outside the 400 px strip at 390 | who-needs result: **Nudge** is the second thing that changes on Gia's row and is not visible. weekly-report result: Send to client / Edit / Discard never visible, so step 3 "Edit and send" shows no send. check-ins compare: Steps row is cut below the crop. | `who-needs-you-today-result-390.png`; `weekly-report-result-390.png`; `check-ins-result-390.png`; ux 2.1 ("every changing element sits inside its 400 px strip and the top 290 design px") | Phones only: move Nudge under the status in the crop, put the action row inside the top 290 design px, drop one compare row (Steps) on phones or shorten row height. Desktop is untouched. |

## Missing evidence (E1)

ux 8 asked for 768 `mid` x4, 1024 `mid` x1, 375 `mid` (who-needs), 390 menu-open with current item, and the lower page (How it works, More, Final, footer). None were provided, and all 24 shots stop at the stepper. FAIL until supplied: S9, S10, S11, and the 768/1024/375 columns. The engineer's measured claims (CLS 0, no sideways scroll, 10.32 px floor) are accepted as stated, not seen.

## PASS / FAIL by state (1512 and 390 only, as shot)

| State | 1512 | 390 | Evidence / note |
|---|---|---|---|
| S1 hero first screen, all 4 pages | PASS | PASS (F1 on check-ins) | Eyebrow, 2-line H1 (3 on phone), subhead, Start free; CTA full width at 390. |
| Stage fixed size, hero + stage above fold (1512) | PASS | PASS | Stage ends y=930 of 982; same box in every shot. |
| who-needs: S3 mid (Gia amber, slot 2) | PASS | PASS | `who-needs-you-today-mid-*.png`; yellow text, no pill, Nudge appears (1512). |
| who-needs: S5 result (Gia red, first, Hugo red second) | PASS | FAIL (F4 Nudge) | `...result-1512.png`; connector drawn. |
| check-ins: S3 mid (submitted, modal) | PASS | FAIL (F3) | Weight arrow is grey `0.6`, no colour; no grade colours. |
| check-ins: S5 result (Compare) | PASS | FAIL (F3, F4) | Weight has no arrow in Compare, as specced. |
| weekly-report: S3 mid (draft, neutral bars) | PASS | PASS | No model prose shown (founder rule). |
| weekly-report: S5 result (toast, client Reports row) | FAIL (F2) | FAIL (F4) | Reports row truncates correctly, "Unread" grey. |
| switch: S3 mid (Not joined yet, accept) | PASS | PASS | Order is Priya then Sam; ux 3.4 lists Sam first. Minor, optional fix. |
| switch: S5 result (Sam first, grey "Joined today", empty targets) | PASS | PASS | No grade colour, no figure, no "graded" (AC 14). `switch-result-1512.png`. |
| S6 reduced motion = result frame, connector drawn, steps 1-3 ticked | PASS | PASS | `*-reduced-*.png` match `*-result-*.png`. Code: `DuoFlow.jsx:57` (`is-static`), `featurePage.css:182`. |
| S7 paused, S8 stage focus ring | not shot | not shot | Code only: `featurePage.css:47` ring 2px accent, offset 6. UNVERIFIED visually. |
| S9 menu open, current item | not shot | not shot | Code: `FeaturesMenu.jsx:189` `aria-current="page"`. UNVERIFIED visually (E1). |
| S10 lower page | not shot | not shot | E1. |
| S11 copy at limit | not shot | not shot | E1. |

## Rules checked in code (PASS)

- No em dash in page copy, mock or CSS: grep of `FeaturePage.jsx`, `featurePage.css`, `featurePagesContent.js`, `DuoFlow.jsx`, `featureFrames.jsx` found none.
- No `var(--color-*)` in any new file (landing stays always-dark).
- Motion: only opacity and transform transition (`featurePage.css:42,54,135,165,170,244,321`); colour changes are instant, as ux 2.6 requires. Reduced motion kills transitions (`:178-182`).
- Status is plain coloured text, no pill, no dot (all roster shots). No competitor, price, trial, card, push, offline or "graded" claim in the content file (the only hits are comments saying not to).
- Weight change grey arrow plus amount, never red/green (`check-ins-mid-1512.png`, `weekly-report-mid-1512.png`).
- Stage heights fixed; phone stage is 716 px at 390 (`featurePage.css:126`) against ux 740: inside budget, accepted.

## Decisions on the engineer's deviations

1. Switch step 1 held 3400 ms: accepted.
2. Curly apostrophes: accepted.
3. FeaturePage CSS 4.33 KB gzip vs 4 KB: **accepted** by design (0.33 KB, nothing visual to cut). PM to note.
4. `location: feature-<slug>-nav` analytics value: accepted.
5. who-needs hidden summary "moves to the top of the list": marketing to confirm against AC 14; no design objection.
6. Phone pan leaving the bar brand off screen and fragments: **rejected as built**, see F3.

## Next

Engineer fixes F1-F4 and adds the E1 shots (768 x4, 1024 x1, 375 who-needs, 390 menu open, lower page at 1512 and 390 for one page). Round 2 reviews only those.
