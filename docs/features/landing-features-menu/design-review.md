# Landing: Features menu + flow graphics (design review, round 1)

2026-12-04 · Designer. Reviewed against `ux.md` Rev 1, `docs/design-system.md`, the 30 screenshots in `screenshots/` and the code on `feat/landing-features-menu` (728c067). Skills: `gardnr-design`. Evidence for a PASS is a screenshot or file:line; I did not start the app.

**Verdict: changes requested.** 1 real FAIL (F1), 2 polish FAILs (F2, F3), 2 coverage gaps (G1, G2). Everything else passes.

## FAIL

| # | Where | Evidence | Fix |
|---|---|---|---|
| F1 | Sticky nav on phone is see-through | `flow-a-step3-390-dark.png`, `flow-b-result-390-dark.png`, `menu-after-jump-390-dark.png`: the section H2 ("From the client list to a sent nudge", "Switch in three steps", "More in Gardnr") shows crisp behind "Features / Founding coaches / FAQ", muddying the links. Cause: `landing.css:168` `rgba(7,9,8,0.88)`; the blur does not hide big headings. Nav only became sticky in this branch (7e040f0), so this is new. | Make the nav `--lp-bg` solid (or 0.97) at <= 768. Re-shoot the three. |
| F2 | Flow A result card is cramped | `flow-a-result-1512-dark.png`: label "EMAIL, IF HE GETS NUDGE EMAILS" wraps to two lines and "SAMPLE DATA" sits ~8px under the second block, touching the card edge. Card is fixed 260x300 (`landing.css:783`). | Shorten the label to one line (e.g. "Email, if he opts in" if true, else "Email"), or give the card its own 24px bottom padding for the tag. Marketing owns the words (copy slot limit 28). |
| F3 | Flow B result frame on phone is mostly empty | `flow-b-result-390-dark.png`, `flow-b-reduced-390-light.png`: bars end at ~46% of the 560px screen, the rest is black. Reads unfinished. | Pin the four bars block to the vertical middle of the screen, or add the "Today" header band and a "SAMPLE DATA" footer; no new content claims. |

## Coverage gaps (not defects)

- G1: ux.md section 8 asks for 375, 768 and 1280 as well. Only 1512 and 390 were shot, so 768 (560x520 panel, 4th-frame layout) and 1280 are checked by CSS only (`landing.css:669`, `:798-807`). Engineer reports 0 CLS and no horizontal scroll at 375/390/768/1280; accepted until a 768 shot exists.
- G2: no screenshot of the More rows or `#f-history` at 1512, no "paused after step click" shot. Phone More rows are covered (`menu-after-jump-390-dark.png`).
- Lighthouse (spec AC 29) is still open. Not a design item; do not close it from this review.

## PASS / FAIL by state

### Features menu

| State | Result | Evidence |
|---|---|---|
| Desktop panel, 9 items, 4 columns, group labels, icons, name + 2-line one-liner | PASS | `menu-open-1512-dark.png`; `landing.css:637` (960x300, fixed) |
| Mid-width 560x520, 2x2 | PASS (code only) | `landing.css:669`, see G1 |
| Phone list: full width, icon + name only, 48px rows, group hairlines, one-liners hidden | PASS | `menu-open-390-dark.png`; `landing.css:672-684` |
| Phone panel fixed height, scroll contained, scrim | PASS | `landing.css:675`, `:685` |
| Trigger: button, chevron flips, 44px on phone, no hover-open | PASS | `FeaturesMenu.jsx:145-146`, `landing.css:624-629`, `:672` |
| Panel not in a11y tree when closed | PASS | `landing.css:644` (`hidden`), `FeaturesMenu.jsx:158` |
| Escape closes, focus returns | PASS | `FeaturesMenu.jsx:85` |
| Region, group headings, `aria-describedby` one-liner, icons hidden | PASS | `FeaturesMenu.jsx:158-173` |
| Item chosen: lands below the nav at 1512 and 390 | PASS | `menu-after-jump-390-dark.png` heading clear of nav; `landing.css:95, :563, :696, :812`; but see F1 for the bleed |
| Gated item (Suggested meals) not rendered, no hole | PASS | Act column shows 2 items, `menu-open-1512-dark.png` |
| Light OS == dark OS | PASS | `menu-open-{1512,390}-light.png` match dark; no `var(--color-*)` in landing files (grep clean, `landing.css:28` is a comment) |
| Deviation: items 70px not 64, no panel footer | ACCEPT | Needed for two-line one-liners; footer line would be a price-adjacent claim anyway |

### Flow A, Spot / See why / Act (`#how`)

| State | Result | Evidence |
|---|---|---|
| Frame 1: ranked list, status plain coloured text, no pill or dot, monogram avatars | PASS | `flow-a-step3-390-dark.png` |
| Frame 2: figures + calorie strip, weight is grey arrow + 1.2, no sentence | PASS | `flow-a-step2-1512-dark.png` (labels are the app's: Last logged, Compliance, Weight) |
| Frame 3: Nudge + toast in the app's wording | PASS | `flow-a-step3-390-dark.png` |
| Result card: in-app notice + email subject | PASS with F2 | `flow-a-result-1512-dark.png` |
| Steps: active tint, no edge bar, done = check, pending muted, no row jump | PASS | `flow-a-step2-1512-dark.png` |
| Connector draws green only at result; card dim before | PASS | step2 (grey, card empty) vs result (green) |
| Pause: label, `aria-pressed`, WCAG 2.2.2 | PASS | `FlowDemo.jsx:127`; `flow-a-step2-1512-dark.png` |
| Lazy start, off-screen and hidden-tab pause | PASS | `FlowDemo.jsx:23-41`, `:78` (threshold 0.35) |
| Reduced motion: all ticks, final frame, connector on, no Pause | PASS | `flow-a-reduced-1512-{dark,light}.png`, `flow-a-reduced-390-dark.png`; `FlowDemo.jsx:72` |
| Phone: device first, steps below, 16px gutters, no h-scroll | PASS | `flow-a-step3-390-dark.png`; engineer's scroll check |
| Phone: 4th frame holds the result | NOT SEEN | `flow-a-result-390-dark.png` should be re-opened after F1 to confirm |
| Step list `aria-current`, `<ol aria-label>`, `lp-sr` summary, device hidden | PASS | `FlowDemo.jsx:97-122`, `:105` |

### Flow B, Switch in 3 steps (`#switch`)

| State | Result | Evidence |
|---|---|---|
| Paste: sheet, mono lines, Check list | PASS | `flow-b-step1-1512-dark.png` (header row kept so the parser reads targets; ACCEPT, build-notes 3) |
| Check: "3 ready · 1 won't be sent", per-row targets, blocked row grey text | PASS | `flow-b-step2-1512-dark.png` |
| Send: "Invites sent / 3 invites emailed." | PASS | `flow-b-result-1512-dark.png` |
| Result: Maya's targets, numbers neutral, hues as fills only, never says "graded" | PASS | `flow-b-result-1512-dark.png` |
| Result on phone | FAIL | F3 |
| Reduced motion | PASS | `flow-b-reduced-1512-{dark,light}.png`, `flow-b-reduced-390-{dark,light}.png` |

### Founder rules and system

| Rule | Result | Evidence |
|---|---|---|
| Status is plain coloured text | PASS | every roster frame |
| Coach data: figures and visuals, no interpretive sentence | PASS | Flow A frame 2 has none |
| Weight change grey arrow | PASS | `flow-a-step2-1512-dark.png` |
| Panels fixed size | PASS | `landing.css:637, :669, :722-724, :762, :783` |
| No em dashes in new UI copy | PASS | `git diff` of `landingContent.js`: 0 added lines contain one |
| No price, trial, card, offline, push, competitor | PASS in new blocks | menu and flows clean. The hero line "No card required" sits in the unchanged hero and is the PM's call, not this job's |
| Compositor-only motion | PASS | `landing.css:781`, `:628-629` |
| More rows: text only, mini mocks dropped | ACCEPT | ux.md section 3 specified 320x96 mini mocks; build-notes log the cut. It saves ~400px on phone, which ux.md section 4 named as the first cut. Update ux.md to match |

## Next
Engineer: F1, F2 (with marketing on the label), F3, then re-shoot `flow-a-step3-390`, `flow-b-result-390`, `menu-after-jump-390` and add 768 for menu-open and one flow. I re-review only those. Lighthouse stays with the engineer and PM.

---

# Round 2 (2026-12-04)

Reviewed against engineer commits a2bd519 and a47512f. I re-checked only what changed, plus the two new 768 shots. Skills: `gardnr-design`.

**Verdict: approved for design, with one polish item (F4) and one Lighthouse item that is not mine.** F1, F2, F3 PASS. G1 closed.

| # | Round 1 item | Result | Evidence |
|---|---|---|---|
| F1 | Nav see-through on phone | PASS | `landing.css:171` solid `var(--lp-bg)`; `nav-over-heading-390-dark.png` shows the heading text starting below the nav border, links clean; `flow-b-result-390-dark.png` same |
| F2 | Flow A result card cramped | PASS | `flow-a-result-1512-dark.png`: email label on one line, clear gap above SAMPLE DATA, card not touching the edge. Sentence-case labels are a style change only (build-notes 11), ACCEPT |
| F3 | Flow B phone result empty | PASS | `flow-b-result-390-dark.png`, `flow-b-reduced-390-light.png`: label, 1.5rem figure, 8px bar, fills about 85% of the screen; `landing.css:960-965`, `FlowDemo.jsx:61`. Figures and colours unchanged, nothing added. ACCEPT build-notes 12 |
| G1 | 768 not shot | PASS | `menu-open-768-dark.png`: single-column list under the nav, group labels, icons, no overflow. `flow-a-reduced-768-dark.png`: phone frame centred, steps below, all ticked, result row highlighted |
| AC 28 | Compositor-only motion | PASS (code) | tint on `::before` by opacity; colour transitions removed; guard tests in `landingFeatures.test.jsx` |

## New

| # | Where | Evidence | Fix | Blocking |
|---|---|---|---|---|
| F4 | Flow A result frame in the phone shell is top-anchored, so about 45% of the screen is empty on phone and 768 | `flow-a-result-390-dark.png`, `flow-a-reduced-768-dark.png` (cards end at ~y 430 of a 560 screen). Same class of problem as F3, which this round fixed for Flow B | Vertically centre the heading and two cards in the screen, or add the Flow A equivalent of the `is-fill` spacing. No new content | No, polish. Do it in the next touch of `landing.css` |

## Observation

`nav-over-heading-390-dark.png` shows the Flow B result with the old compact rows (label and figure on one line, bars low), while `flow-b-result-390-dark.png` and the reduced shots show the new stacked layout. The code at `landing.css:960` is correct, so this looks like a capture taken mid-transition. Engineer: retake that one shot with the flow held at its result so the evidence set is consistent.

## Not mine

Lighthouse (spec AC 29) is still not run. Do not close it from this review. CLS 0 from Playwright at 375, 390, 768 and 1280 is a stand-in only.
