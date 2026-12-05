# Data-flow: design review

## Round 2 (2026-12-05, at 6b9729a)

Designer. Skills: `gardnr-design` (with `docs/design-system.md`). I re-checked only what changed in 07583e8 (`src/pages/landing.css`, 13 lines) from the engineer's screenshots. I did not start a preview.

**Verdict: approved.** Both round 1 blockers are fixed. Nothing else changed, and the approved pages are still pixel-identical.

| Item | Verdict | Evidence |
|---|---|---|
| Flow A rest, 1512 | **PASS** | `screenshots/spot-1512-start.png`. Hugo's email now rests as a dim, empty banner shell under its label, and the cue and grey rest line end on the card instead of in a gap. It reads as "waiting for data", the same as the bell card above it. `landing.css:942`, `:945` |
| Flow B rest, 1512 | **PASS** | `screenshots/switch-1512-start.png`. Alex's Clients is an empty shell at 0.35. Maya's row is absent until 1650ms, so nothing claims she joined early. `landing.css:943-944` |
| Rest, 390 (stacked) | **PASS** | `spot-390-start.png`, `switch-390-start.png`. Source, segment, dim card, segment, dim shell, then steps. No holes, and both pieces stay calm. |
| Result beat (content in) | **PASS** | `spot-1199-final.png`, `spot-1024-final.png`, `switch-1024-final.png`. The icon and text land in the shell, and Maya's row lands in the card. The order matches ux.md §2.3 and §3.3 (card at 1000/1400ms, content at 1250/1650ms). |
| Reduced motion | **PASS** | `spot-1512-reduced.png`. The final state is complete (shell at 1, icon and text in, both lines lit). The `.is-at-result` rule at `landing.css:952` now covers `.lp-ios-mailicon`, `.lp-ios-btext` and `.lp-dest-rrow`, and `:961-964` kills transitions. |
| Step list 1024-1199 | **PASS** | `spot-1199-final.png`, `spot-1024-final.png`, `switch-1024-final.png`. Every description shows in full ("Hugo Bennett, 6 days no log, is on top.", "Grey days are where he stopped."), with no ellipsis. `landing.css:781` `minmax(240px, 320px)`. |
| Scoping of the new selectors | **PASS** | `.lp-dest-card .lp-ios-mailicon` (`landing.css:945`) only reaches the destination card. The mockKit Mail banner on the approved pages is untouched (`mockKit.jsx:121`). |
| Approved pages | **PASS** | `screenshots/approved/after/`. All ten are 0 px against round 1. Against main, the only difference is the same sub-visible 1/255 rounding at `#f-history` 375 (build-notes, Round 2). |
| Motion guard | **PASS** | Only opacity and transform change, and `flowGuards.js` is unchanged. |
| Budget | **PASS, with a note** | Entry CSS is +681 B gzip on main, about 80 B over the 0.6 KB line. Entry JS is still −93 B, so the net is about +0.59 KB. I accept it, as in round 1 (build-notes deviation 10). FeaturePage is 12.37 KB, unchanged. |

Still open, not blocking: the optional targets-notch tweak from round 1 (item 3) wasn't taken. The bars read as segmented rather than notched (`switch-1024-final.png`). It's cheap to do later. It doesn't affect recognition.

Fidelity, lightness and the brand, device and claims rules are as in round 1 below. No string, card or line changed in this round.

---

## Round 1

Designer, 2026-12-05. Branch `feat/data-flow` at 7ae8028. Skills: `gardnr-design` (with `docs/design-system.md`). I reviewed from the engineer's screenshots and code. I did not start a preview.

Looked at:
- every image in `screenshots/`, `screenshots/approved/` and `compare/`
- the Kahunas references (`images/6.png`, `7.png`)
- `ux.md`, `build-notes.md`, `src/pages/landing.css`, `src/components/landing/flowDest.jsx` and `src/components/TargetBar.jsx`

**Verdict: changes requested.** Two items block, and both are small. Each card is a faithful excerpt, the destination is much lighter than the second phone, and the brand, device and claims rules all hold. What fails is the **rest state** (the 8.6 s of every loop before the result beat) and one **layout band (1024–1199)** that changes the approved step list.

---

## 1. Per scene

### Flow A, "From the client list to a sent nudge"

| State | Verdict | Evidence |
|---|---|---|
| Final, ≥ 1200 | **PASS** | `spot-1512-final.png`, `spot-1280-final.png`. One level green line runs from Hugo's Nudge to the reminder row, and one half-lit line bows down to the email. The data path reads at a glance. The bell card is two strings on a quiet card, with nothing busy. |
| Mid, ≥ 1200 | **PASS** | `spot-1512-mid.png`. Line 1 is lit and the reminder row has landed before the email. The order matches ux.md §2.3. |
| Rest (steps 1–3), all widths | **FAIL** | `spot-1512-start.png`. The label "Hugo’s email" and the cue "If Hugo gets nudge emails" float with a 60px hole between them, and the half-drawn grey line ends in that hole. The scene reads as broken for most of the loop. The cause is `landing.css:939`: `.lp-dest-card.is-mail { opacity: 0 }`. ux.md §2.1 specified this. That was my call and it was wrong. |
| Stacked 769–1199 | **FAIL (step list)** | `spot-1199-final.png`. The cards stack correctly under the phone, but the step details now clamp with an ellipsis: "Hugo Bennett, 6 days no…" and "Grey days are…". Main's 1024–1199 band used the 320px list, which didn't truncate (`git show main:src/pages/landing.css:715,777`). The new `@media (max-width: 1199px)` at `landing.css` (the `grid-template-columns: 240px 300px` rule) widens the 240px band, together with the 2-line clamp at `landing.css:747-750`. The founder said to keep the step list as it is. |
| ≤ 768 (375 / 390) | **PASS** | `spot-390-final.png`, `spot-375-final.png`. Phone, then segment, bell, segment, email, then steps. Nothing scrolls sideways (build-notes). The cards are 300 wide and centred. |
| Reduced motion | **PASS** | `spot-1512-reduced.png`, `spot-390-reduced.png`. Final state, with both segments at their final opacity. |

### Flow B, "Switch in three steps"

| State | Verdict | Evidence |
|---|---|---|
| Final, ≥ 1200 | **PASS** | `switch-1512-final.png`, `switch-1280-final.png`. Lines run from Done to the targets strip and to Maya's row. The targets card reads as Today's macro card and the row reads as the roster. The cue "When Alex opens Clients" sits 1–2px above the stage's bottom edge but isn't clipped. That's tight, but it's acceptable. |
| Mid, ≥ 1200 | **PASS** | `switch-1512-mid.png`. Targets land first, left to right. |
| Rest (steps 1–3), all widths | **FAIL** | `switch-1512-start.png`. Same fault as Flow A: "Alex’s Clients" and its cue sit around a 76px void (`landing.css:941`, `.is-roster { opacity: 0 }`). The targets card at 0.35 next to it shows the right rest pattern. |
| Stacked 769–1199 | **FAIL (step list)** | Same band, same rule as Flow A. The Flow B step text is short enough at 1199 that it may not clamp, but the band rule is shared, so fix both. |
| ≤ 768 | **PASS** | `switch-390-final.png`, `switch-768-final.png`. |
| Reduced motion | **PASS** | `switch-1512-reduced.png`, `switch-390-reduced.png`. |

### Approved pages (no change allowed)

| Page | Verdict | Evidence |
|---|---|---|
| `/features/switch`, `/weekly-report`, `/who-needs-you-today`, `/check-ins` at 375 and 1512 | **PASS** | `screenshots/approved/{before,after}/feature-*.png`: 0 px diff (build-notes, "Approved pages"). `mockKit.*`, `featureFrames.jsx`, `DuoFlow.jsx` and `useFlowPlayer.js` are untouched (`git diff main --stat`). |
| `#f-history` | **PASS** | 0 px at 1512. At 375, 1,061 px differ by at most 1/255, which is raster rounding from a lower page offset. |
| Coach's phone, steps 1–3 | **PASS** | `approved/*/phone-*`. Same box (x 480, y 2088.4, 300 × 629.4). Differences are anti-aliasing only, and a branch-vs-branch reshoot shows the same noise. |

---

## 2. Fidelity: would a coach recognise each card?

| Card | Verdict | Notes (from `compare/`) |
|---|---|---|
| Hugo's notices | **PASS** | `landing-spot-bell.png`. Same header ("Notifications" / "Done"), avatar, title weight and amber semibold sub as `NotificationCenter.jsx`. The "new" green-dim tint is real. Dropping the unrelated "Progress view reopened" row is the point of the excerpt. |
| Hugo's email | **PASS** | `landing-spot-mail.png`. This is the iOS Mail banner already approved on main, minus "now" (a banned word with no source) and the preview. The blue tile is iOS Mail's own icon, not Gardnr's colour and not a Logo stand-in. |
| Maya's targets | **PASS, with a note** | `landing-switch-targets.png`. Labels, number formats ("of 2,000", "0g") and the 60g Fat from the pasted row are right. Note: the app's empty track is almost invisible and its notch reads as a dark tick that rises above the track (`TargetBar.jsx:69-78`). On the landing card the track is visible (`--k-border` #242424) and the 2×6 gap sits inside it (`landing.css:922-923`), so the bars look segmented rather than notched. Take it if it's cheap (track to the panel colour plus about 8%, notch height 8, bottom −2). It doesn't block. |
| Alex's Clients | **PASS** | `landing-switch-roster.png`. Avatar, name, grey "Joined today" (setup tone, plain text, no pill or dot) and "History: none" match the real phone row (`CoachDashboard.jsx:807`). There's no Nudge during grace and no "graded". I accept deviation 3: true-to-UI beats string count. |
| Coach's phone (source) | **PASS** | It's main's phone. The header uses the real Logo artwork (`mockKit.jsx:22`, `/logo-icon.svg`, `rejected pattern 6`), with a full status bar, Dynamic Island and home indicator. |

## 3. Lightness and aesthetics (vs the reference pattern)

- **Lighter: PASS.** The second iPhone, with about 30–35 strings, a scrim and a tab bar, is replaced by two bare cards with 11 and 20 strings. Nothing on the right side has chrome. Reading left to right goes steps, source, line, the fact that arrived, and the eye lands on the change, not on a phone.
- **Data path obvious: PASS at the result beat.** The lines start at the exact control (Nudge, Done) and end at the exact row. One fixed layout, state changing inside it: this is the reference's idea in Gardnr's dark tokens, without its blue, white canvas or endpoint circles.
- **Calm at rest: FAIL.** See the rest rows above. The reference never shows an empty slot. Its destination sits in a quiet "not started" state until data arrives. Ours shows a label and a cue around nothing.
- **Note, not blocking:** at ≥ 1200 the destination column sits in the lower half of the stage (it follows the source y), which leaves the upper right empty. That's the honest consequence of anchoring to the real control. I'd keep it.
- **Note, not blocking:** in steps 1–2 the grey rest line meets the phone at y 570, beside "Check list", not Done. At 0.13 alpha it doesn't read as a claim, so leave it.

## 4. Rules

| Rule | Verdict | Evidence |
|---|---|---|
| Status is plain coloured text, never a pill with a dot | PASS | `.lp-m-status` text (`landing.css:929`), amber sub, grey "Joined today" |
| No interpretive sentences in data cards | PASS | The cards hold only app strings. Cues are marketing's placement copy, outside the cards. |
| Real Logo only, no stand-in | PASS | No `img` or glyph in the destination (tested, build-notes). The phone uses `/logo-icon.svg`. |
| Faithful iPhone or no chrome | PASS | Cards have no chrome, and the phone has the full iPhone chrome. |
| Claims (no live, instant or now; email conditional; no "graded" in grace) | PASS | build-notes "Claims check", `landingFeatures.test.jsx` |
| Motion: opacity and transform only, no `stroke-dashoffset` | PASS | `landing.css:870-874, 937-953`; `flowGuards.js` unchanged |
| No em dash in new UI copy | PASS | The only U+2014 in `landingContent.js` are pre-existing comments and the page title from main |
| Budgets | PASS, with a note | JS −93 B. CSS +644 B, about 40 B over 0.6 KB. I accept that: the JS shrank, so the net is +0.55 KB. FeaturePage +1 B. CLS 0. Text ≥ 11px. |

---

## 5. Required changes (round 2)

1. **Rest state: no empty slots** (`landing.css:939, 941`; I'm also amending ux.md §2.1 and §3.1 here).
   - Flow A: at rest, show the email card at `opacity: 0.35` with its icon and text hidden, as an empty banner shell. At the beat, the shell goes to 1 and the content fades in (opacity, translateY ≤ 8).
   - Flow B: at rest, show the roster card as an empty shell at 0.35 (border and surface only). Maya's row fades in at the beat. Drawing her row dimmed before she joins would claim something false, so the shell stays empty.
   - Both flows should look like the bell and targets cards do now: a quiet card waiting for data.
2. **1024–1199: keep main's step list.** Use the 320px list at 1024–1199 (320 + 32 + 300 = 652 fits the 944 inner) and keep 240px only at 769–1023 as on main. Or use `minmax(240px, 320px)`. Proof needed: `spot-1199-final.png` with no ellipsis, and a 1024 shot.
3. *(Optional, cheap)* Make the targets notch match `TargetBar.jsx`: a near-invisible track with a notch that rises above it.

Re-shoot the start, mid and final states at 1512 and 390, plus 1199 and 1024, and re-run the approved-page diff. Everything else stays as built.
