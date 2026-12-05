# Data-flow: sign-off, round 2 (PM)

2026-12-05. Branch `feat/data-flow` at 6b9729a. Round 2 re-checks only what changed: 07583e8 (`src/pages/landing.css`, +13/-8) and 6b9729a (build-notes). Skills: `gardnr-design` rules via `docs/design-system.md`.

**Verdict: APPROVED for the founder's review.** Both design-review blockers are fixed. 29 of 29 criteria still pass. Nothing goes back. Go-live is the founder's call.

## Design-review items

| Item | Result | Evidence |
|---|---|---|
| 1. Rest state: no empty slots | PASS | `landing.css:940-945`: `.is-mail` and `.is-roster` rest at opacity 0.35. The mail icon and text, and Maya's `.lp-dest-rrow`, start at opacity 0 and come in at the result beat (`landing.css:952`). `screenshots/spot-1512-start.png` shows an empty email shell between label and cue. `switch-1512-start.png` and `switch-390-start.png` show an empty Clients shell with no dimmed Maya row, so nothing claims she joined early. |
| 2. Step list at 1024-1199 | PASS | `landing.css:781`: `grid-template-columns: minmax(240px, 320px) 300px`. `spot-1199-final.png` prints "Hugo Bennett, 6 days no log, is on top." and "Grey days are where he stopped." in full. `switch-1024-final.png` has no ellipsis. |
| 3. Targets notch (optional) | Not taken | Allowed: design-review marked it non-blocking. |

## Re-checked criteria

| AC | Result | Evidence |
|---|---|---|
| 11, 12 (source untouched) | PASS | The round 2 diff only touches `.lp-flow` columns below 1200 and `.lp-dest*` rest rules. I re-diffed `approved/{before,after}/phone-*`: anti-aliasing only, at most 31/255. The 93/255 peak from round 1 is gone. |
| 14 (approved pages) | PASS | Re-diffed with PIL: the four feature pages at 375 and 1512 are 0 px. `#f-history` 1512 is 0 px. `#f-history` 375 is 1,061 px at max 1/255, the same as round 1. The new `.is-at-result` selectors only exist inside the landing `FlowDemo` stage (`FlowDemo.jsx:98`). The feature pages never set that class, so their `MailBanner` is unaffected. |
| 16 (motion guard) | PASS | The new rules change only opacity and transform. `flowGuards.js` is unchanged. |
| 17 (timing) | PASS | Email shell 1000 ms and content 1250 ms. Clients shell 1400 ms and Maya's row 1650 ms. All of it fits inside the 4000 ms result hold. |
| 20 (no live claim) | PASS | The row still appears only at the result beat, under the cue "When Alex opens Clients". |
| 28 (size) | PASS (waived again) | Entry CSS is +681 B gzip vs main (+37 B over round 1), so about 80 B over the 0.6 KB budget. Entry JS is -93 B, so the entry total is about +0.59 KB, under the combined 1.1 KB. FeaturePage chunk is 12.37 kB, unchanged. The same reasoning as W2 holds: these 37 B fix a visible defect. |
| 29 (tests, build) | PASS | My rerun: `npx vitest run src/components/landing src/pages/landingFeatures.test.jsx src/pages/FeaturePage.test.jsx` gives 8 files and 165 tests, all passing. Engineer: full suite 72 files and 1028 tests, build passes. Port 5313 is free. |

All other criteria are unchanged from round 1 (below).

## Founder
Please look at both flows on a local preview at 390 and 1512, including the first few seconds, when the destination cards are still empty shells. Merge and deploy happen only when you say go.

---

# Data-flow: sign-off, round 1 (PM)

2026-12-05. Branch `feat/data-flow` at 7ae8028 (from main 79eaef7), reviewed against spec.md AC 1-29. Evidence: `git diff main...HEAD`, the tests, the engineer's screenshots, and my own checks: pixel diffs recomputed with PIL; `npx vitest run src/components/landing src/pages/landingFeatures.test.jsx src/pages/FeaturePage.test.jsx` (8 files, 165 tests pass); greps; srSummary lengths; port 5313 free. Skills: `grilling` (on the deviations), `gardnr-design` rules via `docs/design-system.md`.

Screenshots are under `docs/features/data-flow/screenshots/` (spec.md said `shots/`; same thing).

**Verdict: APPROVED for the founder's review.** 29 of 29 pass. Four of them pass only after a ruling in this document (W1-W4 below), and each ruling says why. Nothing goes back to the engineer. Go-live is the founder's call.

## Rulings on the engineer's deviations

| # | Deviation | Ruling |
|---|---|---|
| W1 | AC 3 string counts: Flow A 11 (spec 10), Flow B 20 (spec 14) | **My spec error. Amended to A <= 11, B <= 20.** The design I accepted (four macro cells × three strings, plus two labels and two cues) already makes 16 before the roster row, so 14 could not be met. The row's 4 strings (MO, Maya Ortiz, Joined today, History: none) are the real row. Main's peer phone had about 30-35 strings, so the founder's "too heavy" is still answered. Pinned in `FlowDemo.test.jsx` so it cannot grow. |
| W2 | Landing CSS +644 B gzip vs the 0.6 KB budget | **Waived.** It is 44 B over, entry JS shrank 93 B, and the entry total grew about 0.55 KB, under the combined 1.1 KB budget. A rework round to save 44 B is not worth it. |
| W3 | Switch result hold 4000, not 4200 (AC 17) | **Accepted, AC 17 amended to 4000.** 4200 makes a 13.15 s loop and breaks the unchanged 10-13 s guard. The last beat ends at 1950 ms, so the final state still holds about 2 s. |
| W4 | "Pixel-identical" (AC 12, 14) | **Accepted as identical.** I re-ran the diffs and got the same numbers, with one correction (next line). The approved pages are 0 px, except `#f-history` at 375, where at most 1/255 per channel differs. Coach's phone: anti-aliasing only. Correction to build-notes: `phone-switch-step2-1280` peaks at **93/255** (not "<= 30"). That is 66 px of glyph anti-aliasing in the sheet title "Check the list" (crop 64-100 × 80-91). Side-by-side crops show no visible change. |
| - | Flow A line starts at y 413 (Nudge centre), not ux.md's 361 | Accepted. AC 15 names the Nudge button, and 361 was Hugo's name line. |
| - | Maya's row shows "History: none" | Accepted. The real row prints it in a client's first 14 days (`CoachDashboard.jsx:807`); true-to-UI wins. |
| - | Targets card 96 px, bars 4 px, mail card in mockKit's banner colours, 250 ms everywhere, curly apostrophes, hidden result row | Accepted. All are within the designer's latitude. Designer can contest in design-review.md. |

## Criteria

### Destination: lighter, no second phone
| AC | Result | Evidence |
|---|---|---|
| 1 | PASS | `grep -rn "lp-flow-peer\|lp-flow-link\|SpotHugo\|SwitchResult" src` gives no non-test hits. `FlowDemo.jsx` renders one `IPhone` and `<FlowDest>` (diff, FlowDemo.jsx:95-113). `screenshots/{spot,switch}-{375,1280}-final.png`: no status bar, island, header, tab bar or scrim around the cards. |
| 2 | PASS | `flowDest.jsx` `SpotCards` (bell, mail) and `SwitchCards` (targets, roster), each in a `Group` with label above and cue below. Tests "draws two bare card excerpts…" and "draws the Today macro card at 0…". |
| 3 | PASS (amended, W1) | A 11, B 20, DOM about 31 and 38 (<= 40). Both pinned in `FlowDemo.test.jsx`. |
| 4 | PASS | `flowDest.jsx` imports no Logo and has no `<img>`. The mail icon is mockKit's envelope glyph (`spot-1512-final.png`). |

### Fidelity
| AC | Result | Evidence |
|---|---|---|
| 5 | PASS | "Notifications"/"Done"/"You're all caught up."/"Alex sent a reminder"/"Log your meals today" match `NotificationCenter.jsx:210,323,345,355`. Amber sub at weight 600 (`landing.css:901`, `--k-amber`), on the new tint. `compare/landing-spot-bell.png`. |
| 6 | PASS | "Gardnr" / "Time to log your day" (`landingContent.js` mock.spot.hugo; `nudgeEmail.ts:57`). Time stamp hidden (`landing.css:910`), preview line removed. `compare/landing-spot-mail.png`. |
| 7 | PASS | CALORIES/PROTEIN/CARBS/FAT uppercase muted; 0/0g/0g/0g in text colour; of 2,000/150g/200g/60g; empty tracks with the 80% notch (`landing.css:919-923`). `compare/landing-switch-targets.png`. |
| 8 | PASS | MO / Maya Ortiz / `<Status tone="setup">Joined today` grey / History: none. No Nudge, pill, dot or "graded" (`flowDest.jsx` SwitchCards; `switch-1512-final.png`). "Joined today" is tone setup (`rosterStatus.test.js:117`). |
| 9 | PASS | `caughtUp`, `targets`, `joined` carry `// source:`. Labels and cues carry `// fact:` (landingContent.js diff). |
| 10 | PASS | Smallest set size is 11 px (`.lp-dest-mcap`, `.lp-dest-mof`, avatar 11px). Engineer's computed check: 11px min. |

### Untouched source and other pages
| AC | Result | Evidence |
|---|---|---|
| 11 | PASS | No hunk touches `flows.*.steps`. Result row is `hidden` with tabIndex -1 (FlowDemo.jsx). Test "renders an ordered list of 3 steps (the result row hidden)…". |
| 12 | PASS (W4) | `approved/{before,after}/phone-{spot,switch}-step{1,2,3}-{1280,375}.png`. Same box (x 480, 300 × 629.36), anti-aliasing diffs only. Holds frame 3: `hold = atResult && i === n - 1` (FlowDemo.jsx). |
| 13 | PASS | `git diff --stat main...HEAD` over mockKit.jsx, mockKit.css, featureFrames.jsx, DuoFlow.jsx, useFlowPlayer.js, flowGuards.js and featurePagesContent.js is empty. |
| 14 | PASS (W4) | Recomputed: the four feature pages at 375 and 1512 are 0 px; `#f-history` 1512 is 0 px; `#f-history` 375 is 1,061 px, max 1/255. |

### Connectors and motion
| AC | Result | Evidence |
|---|---|---|
| 15 | PASS | `flowDestGeometry.js` FLOW_DEST (spot from 413 = Nudge, switch from 570 = Done). `flowDestGeometry.test.js` (4 tests). `spot-1512-final.png`, `switch-1512-final.png`. Below 1200: `.is-s1` phone to card 1, `.is-s2` card 1 to card 2 (`spot-390-final.png`). |
| 16 | PASS | Lit strokes and segments are opacity only (`landing.css:870,874,947-953`). No `stroke-dashoffset` anywhere in src. `flowGuards.js` unchanged and its tests pass. |
| 17 | PASS (amended, W3) | Delays: line 1 at 0, card 1 at 250, row or subs 450+, line 2 at 1000/1400 (spot 0.5, `landing.css:953`), card 2 at 1250/1650. Holds `[...,4000]` both (flowEngine.js). Test "waits until in view, then steps through… and loops". |

### Claims
| AC | Result | Evidence |
|---|---|---|
| 18 | PASS | Grep over the added lines: no live, instant, real time, automatic, push, em dash, price, trial, competitor, Suggested meals or "graded" in UI strings (the only hits are comments). Also tested in `landingFeatures.test.jsx`. |
| 19 | PASS | Mail cue "If Hugo gets nudge emails" (`nudge-client/index.ts:97` wantsEmail). Bell cue "Until Hugo logs, up to 48 hours" names both ends (R6). |
| 20 | PASS | "When Alex opens Clients". `CoachDashboard.jsx` has no `.channel(`. Nothing says Alex is notified. |
| 21 | PASS | srSummary 215 and 209 chars, both end "Sample data.", Flow B has no "on her phone", and both describe what is drawn. |

### Accessibility and controls
| AC | Result | Evidence |
|---|---|---|
| 22 | PASS | `.lp-dest` and the wires SVG are `aria-hidden`, and the SVG is `focusable="false"`. Tests "has no visible Pause/Play button; the phone is a focusable control…", "clicking the phone pauses and plays…", "Enter and Space on the phone toggle it…". |
| 23 | PASS | `useFlowPlayer.js` unchanged. Tests "waits until in view…" and "pauses off screen and resumes at the same step". |
| 24 | PASS | `.is-static` kills transitions (`landing.css:241`). The engine sets step = result. Test "reduced motion: final state…". `screenshots/{spot,switch}-{1512,390}-reduced.png`. |
| 25 | PASS | Engineer's measurements (build-notes Sizes): muted 5.20:1 and 4.81:1, amber 9.19:1, cue 5.10:1, label 17.56:1. All >= 4.5:1. |

### Layout and performance
| AC | Result | Evidence |
|---|---|---|
| 26 | PASS | `spot-390-final.png`, `switch-390-final.png`: phone, segment, card 1, segment, card 2, then steps. Engineer: `scrollWidth == clientWidth` at 375, 390 and 1512. |
| 27 | PASS | `--dest-h` is fixed per flow from constants. The engineer measured CLS 0 over one loop at 390 and 1512. |
| 28 | PASS (waived, W2) | JS -93 B. CSS +644 B (44 B over). FeaturePage JS +1 B (12.37 KB per Vite), FeaturePage CSS same hash. |
| 29 | PASS | Engineer: full suite 72 files and 1028 tests pass, build passes, lint 0 errors. My rerun of the landing and feature-page subset also passes. Port 5313 free. |

## For the designer (not blocking, design-review.md)
- During steps 1-3 of Flow A, "Hugo's email" and its cue frame an empty 60 px slot (`spot-1512-start.png`), because the mail card is opacity 0 at rest. Flow B's roster group does the same. R9 asks for the roster cue from the first frame, so this is allowed. Still, decide whether a faint rest outline (as the bell and targets cards have at 0.35) would read better than a gap.
- The targets notch is a hard-coded `#1c1c1c` (`landing.css:923`). Check it matches the panel token.

## Founder
Please look at both flows on a local preview at 390 and 1512. The success measure is your yes without asking for a heavier destination. Merge and deploy happen only when you say go.
