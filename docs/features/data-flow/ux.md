# Data-flow: light destinations for the two landing flows (ux)

Designer, 2026-12-05. Branch `feat/data-flow` (from main 79eaef7). Skills: `gardnr-design` (read with `docs/design-system.md` in full). This replaces the file's earlier six-scene version, which is now out of scope.

Founder, 2026-12-05, on the live landing: "these are the ones that need the work. The destination is too heavy."

**Scope.** Landing Flow A "From the client list to a sent nudge" and Flow B "Switch in three steps". Only the DESTINATION changes: the second full phone (Hugo's blurred Today + Notifications sheet + Mail banner; Maya's whole Today) becomes one or two small cards with thin connectors from the coach's phone. The step list and the coach's phone (the source) stay exactly as on main. `/features/switch`, `/features/weekly-report`, `/features/who-needs-you-today`, `/features/check-ins` and the landing's `#f-history` are approved as-is and must render identically (before/after screenshots, §8).

`ref/` = `/Users/jordankitio/fitlog-true-to-ui/docs/features/true-to-ui/reference/`. App citations are `src/…:line` in this worktree. Words: copy.md (marketing). This file owns placement and length.

---

## 0. Why it is lighter (measured against main)

| | Main: second phone (≥ 1024) | New: destination cards |
|---|---|---|
| Pieces | 1 whole iPhone, 248 × ~537, plus caption | 2 bare cards, 300 wide: A 92 + 60 high, B 84 + 60 |
| Chrome | Status bar, Dynamic Island, app header with Logo, bell, avatar, tab bar, home indicator, scrim | None: no device, app bar, tab bar or scrim |
| Text items drawn | A ≈ 30 (Today, 4 macros, 3 tiles, Nutrition empty, 4 quick adds, buttons, sheet, banner with preview). B ≈ 35 | A 6 (+1 rest string). B 10 |
| Ink area | ~133k px² of dense screen | ~50k px² of two flat cards |
| What the eye reads | "a phone", then hunts for the change | only the change: the reminder row, the targets, the new row |
| Below 1024 | the one phone switches to Hugo's/Maya's screen (a 4th frame) | the phone stays the coach's; the cards sit under it |

Only the data that arrives is drawn. That is what the Kahunas reference (images 6 and 7, sheet.jpg) does well: one fixed scene, source to middle to destination, lines between the specific rows, state changing in place, then a loop. We take the idea only. It stays on Gardnr's dark landing with our tokens and component shapes: no blue, no white canvas, no endpoint circles.

---

## 1. Shared rules for both flows

### 1.1 Layout (fixed from first paint, CLS 0)

| Width | Layout |
|---|---|
| ≥ 1200 | One row: step list 320 · gap 40 · **stage** = coach phone 300 · connector gutter `minmax(64px, 120px)` · destination column 300. At 1280 and 1512 the section inner is 1040, so the stage is 680 and the gutter 80. Stage height stays 632. |
| 1024–1199 | **Stacked layout** (same as 769–1199 below). Three across would leave a 20–36px gutter at 1024 (inner 944 → stage 584 = 300 + 284), too short for a readable curve, and a 248 card cannot fit the four macro cells at ≥ 11px. |
| 769–1199 | Step list 240 beside a 300-wide stage column: coach phone 300 × 632, vertical connector 40, destination cards 300 wide stacked. Stage height = 632 + 40 + cards (A 316, B 300): A 988, B 972, fixed. The step list is `align-self: start` with `margin-top` = (632 − list height) / 2, so it stays centred on the phone and does not drift to the middle of the taller stage. |
| ≤ 768 | Main's order: stage first, step list under it. Stage column: coach phone 272 × 570 (unchanged), connector 32, cards `width: min(100%, 300px)` centred. Stage height A 570 + 32 + 316 = 918, B 902, fixed. No horizontal scroll at 375/390 (cards ≤ 300 inside 343/358). |

- At ≥ 1200 the **destination column** is `align-self: start`, with a per-flow `margin-top` that puts the first target row near the source anchor's y (so the lines stay gentle, §2.2, §3.2). It must fit inside the 632 stage (A: 269 + 316 = 585).
- Deleted: the in-phone result frame (`FRAMES.spot[3]` SpotHugo, `FRAMES.switch[3]` SwitchResult) and the second iPhone (`.lp-flow-peer`, `RESULTS`, `.lp-flow-link`). At the result beat the coach phone **holds its last frame at every width** (today only ≥ 1024 does, `.lp-fr.is-hold`). The phone never becomes the client's.
- The step list's 4th "result" row (`.lp-flow-step.is-result`, today shown only ≤ 1023) is hidden at all widths. The cards' labels and cues now carry it, including Flow A's email "if". That leaves three step rows everywhere, with main's words unchanged. (Team-log note to PM.)

### 1.2 Card anatomy (both flows)

Each destination has three stacked parts and no wrapper surface:

```
Hugo's notices                 ← label: 0.875rem/500, --lp-text, 1 line, ≤ 28 ch
┌───────────────────────────┐
│ (excerpt of a real screen)│  ← card: bg --k-surface #141414, 1px --k-border #242424, radius 14px, overflow hidden
└───────────────────────────┘
Stays until Hugo logs          ← cue: 0.8125rem/400, --lp-muted, 1 line, ≤ 36 ch, visible from the first frame
```

- Gaps: label to card 8, card to cue 6, between the two destinations 24 (A3: ≤ 12 within a group, ≥ 24 between).
- The card is a bare excerpt with no app header, tab bar, browser bar or status bar. No brand is drawn, because the app header (where the Logo lives) is not in the excerpt (rejected pattern 6 holds).
- Colours inside cards are the mock kit's mirrors of the app tokens (`src/pages/mockKit.css:12-16`: `--k-surface`, `--k-border`, `--k-s2`, `--k-faint`, `--k-text`, `--k-muted`, `--k-amber`, `--k-gdim`, `--k-green`). Status is plain coloured text. No pill, no dot, no left-edge bar.
- Text is drawn at real px (no scaled canvas), and every size is ≥ 11px.
- New CSS goes in `src/pages/landing.css` under a `.lp-dest*` prefix. **Do not edit `mockKit.css` or `mockKit.jsx`**: the feature pages share them, and those pages must render identically and keep their chunk size.

### 1.3 Connectors

- One `aria-hidden` inline SVG per layout, absolutely positioned in the stage, `pointer-events: none`, 1 unit = 1 CSS px. There are two, switched by CSS: `.lp-dest-wires.is-row` (≥ 1200) and `.is-col` (< 1200).
- Every line is two identical paths:
  - **Rest**: stroke `--lp-line-strong` (rgba 232,245,236,0.13), width 1.25, drawn from the first frame.
  - **Lit**: stroke `--lp-accent` #22c55e, width 1.5, `opacity` 0 → 1. Flow A's mail line lights only to 0.5, so it reads as conditional (marketing's note).
  - Round caps. No arrowheads, travelling dots or endpoint circles.
- Lines light up by **opacity only**, staggered with `transition-delay`. There is no `stroke-dashoffset`, so `flowGuards.js` stays unchanged.
- **Row layout (≥ 1200)**: each line is a cubic Bézier `M x0 y0 C x0+g/2 y0, x1−g/2 y1, x1 y1`. x0 is the phone's outer right edge (bezel included), x1 the card's left edge, g the gutter. Rows sit at fixed y in fixed-height pieces, so anchors are constants per flow and nothing is measured at runtime.
- **Column layout (< 1200)**: straight vertical segments on the stage's centre line. Segment 1 runs from the phone's bottom to the first card's label (40 tall; 32 at ≤ 768). Segment 2 runs from the first card's cue to the second card's label (24). Segment 2 lights after segment 1.
- The source element on the coach's phone keeps the highlight main already gives it in that frame: Flow A's Nudge in its pressed state (`.lp-k-nudge.is-press::after`), Flow B's "Invites sent" sheet. Nothing new is added inside the phone.

### 1.4 Timing

The engine is unchanged: one setTimeout per step. Micro-timing is CSS `transition-delay` keyed off `.is-at-result`. In `HOLDS` (`flowEngine.js` on main), only the result hold grows, to give the destination time to play.

| Flow | Main | New | Loop |
|---|---|---|---|
| spot | 2600, 3400, 2600, **2800** | 2600, 3400, 2600, **4000** | 12.6 s + 350 fade |
| switch | 3000, 3000, 2600, **3000** | 3000, 3000, 2600, **4200** | 12.8 s + 350 fade |

Transitions are 250ms `var(--lp-ease)` unless stated. On the fade (`.is-fading`) the whole stage dims to 0.35 as it does today, and everything goes back to rest for the next loop.

### 1.5 Control, autoplay, reduced motion (behaviour unchanged)

- The coach phone stays the one control (`useFlowPlayer` `controlProps`: `role="button"`, `tabIndex=0`, "Pause animation" / "Play animation", Enter/Space, focus ring). The destination column and the wires are `aria-hidden` and not focusable. Tapping them does nothing: only the phone is the control, as on main.
- Autoplay runs only when ≥ 35% in view. It pauses off screen and on a hidden tab, and resumes at the same step (unchanged).
- Choosing a step jumps to its end state. Choosing step 3 shows the phone's last frame with the destination still at rest. The destination plays only in the result beat, which autoplay or Play reaches.
- **Reduced motion** (`.is-static` / media query): step = n (result). The phone holds its last frame, every lit path sits at its final opacity, and the cards show their final state. No transitions, no autoplay, and the phone is not a control. Steps still switch phone frames on click; the destination stays final.

---

## 2. Flow A storyboard: From the client list to a sent nudge

Source: the coach's phone, unchanged (Clients → Hugo's record → Nudge pressed + toast "Nudge sent to Hugo Bennett.").

### 2.1 Destination cards (top to bottom)

**A1. Hugo's notices** (the in-app reminder, always true)

An excerpt of the client's Notifications sheet on a phone.

- Reference: `ref/landing-spot-4-hugo-notifications-phone.png`, bottom sheet only. It leaves out the blurred Today and the unrelated "Progress view reopened" row.
- App:
  - `src/components/NotificationCenter.jsx:319-345`: header "Notifications" + "Done" on a phone.
  - `:353-356`: empty state "You're all caught up."
  - `:363-388`: alert row. Avatar 30, title medium, sub semibold in level colour, `--color-primary-dim` background while new.
  - `:210`: `${coachFirst} sent a reminder` / `Log your meals today`, level yellow.
  - `:47`: yellow = `--color-warning`.

```
Hugo's notices                                   label
┌────────────────────────────────────────┐
│ Notifications                     Done │  36 high: padding 10/14, 14px/500 --k-text; Done 13px/500; border-bottom 1px --k-border
├────────────────────────────────────────┤
│ (AR) Alex sent a reminder              │  56 high, bg --k-gdim (new): avatar 26 (bg --k-gdim, initials --k-green 11px/500)
│      Log your meals today              │  title 13px/500 --k-text; sub 12px/600 --k-amber
└────────────────────────────────────────┘
Stays until Hugo logs                            cue
```
- Rest body, in the same 56 slot (crossfades out): "You're all caught up." 13px/400 `--k-muted`, centred.
- Card: 300 × 92.
- Strings: `mock.spot.hugo.panelTitle`, `panelDone`, `noticeTitle`, `noticeSub` (on main, `landingContent.js:686-689`), plus a new `mock.spot.hugo.caughtUp: "You're all caught up."` with `// source: NotificationCenter.jsx:355`.

**A2. Hugo's email** (conditional)

An excerpt of an iOS Mail banner carrying the real nudge email. No Gardnr screen shows this (it is the phone's own notification), so the card reuses the look of the existing banner mock (`mockKit.jsx:118-131`, `.lp-ios-banner` colours in `mockKit.css:51-65`), re-sized in landing.css.

- Sender: `nudge-client/index.ts:115` (`Gardnr <noreply@gardnr.fit>` → "Gardnr").
- Subject: `supabase/functions/_shared/nudgeEmail.ts:57` ("Time to log your day").
- Condition: `nudge-client/index.ts:97` (`wantsEmail(..., 'nudge')`).

```
Hugo's email                                     label
┌────────────────────────────────────────┐
│ [✉]  Gardnr                            │  60 high, radius 14, bg rgba(38,38,38,0.92), no border
│      Time to log your day              │  icon 30×30 radius 7 (envelope glyph, never the Logo); from 13px/600 #fff; subject 13px/400 rgba(255,255,255,0.85)
└────────────────────────────────────────┘
If Hugo gets nudge emails                        cue
```
- No timestamp. The banner's "now" is dropped: it is a banned word in new strings, and nothing backs a delivery time.
- No preview line. That keeps the card lighter, and the subject carries the fact.
- Card: 300 × 60.
- Rest: card at `opacity: 0` with its slot reserved; label and cue visible.

Order: the certain thing first, the conditional one second. copy.md lists the mail card as `labels[0]`; the team log asks marketing to key slots by card, not by index.

### 2.2 Connectors

| Line | From (coach phone) | To (card) | Lit opacity |
|---|---|---|---|
| A-1 | Hugo's row, Nudge button: phone right edge, y = 361 at the 300 phone (the y main's `.lp-flow-spot .lp-flow-link` already uses, `landing.css:834`) | A1 reminder row, vertical centre: card left edge, y = column top + 20 + 8 + 36 + 28 | 1 |
| A-2 | same point | A2 banner centre: y = A1 cue bottom + 24 + 28 + 30 | 0.5 |

At ≥ 1200 the column's `margin-top` is 269px. That puts the reminder row's centre at y = 361, so A-1 runs level and A-2 bows gently down about 120px.

Column layout: segment 1 (phone → A1) lights to 1, segment 2 (A1 → A2) to 0.5.

### 2.3 Beats (result step, t = 0 when `.is-at-result` lands; hold 4000)

| t (ms) | What changes | Property |
|---|---|---|
| before | Steps 1-3 run as on main. Destination at rest: A1 card at `opacity: 0.35`, body "You're all caught up."; A2 card hidden; labels, cues and rest lines visible | |
| 0-250 | A-1 lights | opacity 0 → 1 |
| 250-500 | A1 card comes to full | opacity 0.35 → 1 |
| 300-500 | "You're all caught up." fades out | opacity 1 → 0 |
| 450-700 | The reminder row comes in, with its green-dim "new" background | opacity 0 → 1, translateY(6px) → 0 |
| 1000-1250 | A-2 lights | opacity 0 → 0.5 |
| 1250-1550 | The A2 banner comes in | opacity 0 → 1, translateY(−8px) → 0 |
| 1550-4000 | Final state holds | |
| 4000-4350 | Stage fades and loops to step 1; all destination state goes back to rest | |

### 2.4 Final state

- Coach phone: Clients, with Hugo's Nudge pressed and the toast showing.
- Lines: A-1 lit green, A-2 lit half green.
- A1: "Notifications · Done", then the reminder row "Alex sent a reminder / Log your meals today" (amber, semibold) on the green-dim "new" tint.
- A2: "Gardnr / Time to log your day".
- Cues: "Stays until Hugo logs" and "If Hugo gets nudge emails".

### 2.5 Claims check

- The in-app notice is always written (`nudge-client/index.ts:93-96`) and shows for 48h or until he logs (`clientStats.js:177,222-226`). The cue says so.
- The email is only drawn with its condition.
- Nothing says "instant", "now" or "push", or how fast anything arrives. Hugo sees the row when he opens the bell, and the label ("Hugo's notices") does not contradict that.

---

## 3. Flow B storyboard: Switch in three steps

Source: the coach's phone, unchanged (Invite a list paste → Check the list → Sending 1-3 of 3 → "Invites sent", "3 invites emailed.", Done).

### 3.1 Destination cards (top to bottom)

**B1. Maya's targets** (lands when she accepts)

An excerpt of the client's Today macro card with nothing logged.

- Reference: `ref/switch-phone-3-client-today-targets-nothing-logged.png`, the CALORIES / PROTEIN / CARBS / FAT card only. No header, Today title, tiles, Nutrition or tab bar.
- App:
  - `src/components/TodayPanel.jsx:22-61`: Cell (label, value, sub, TargetBar).
  - `:115-118`: four cells in one card.
  - `src/utils/todayCells.js:7-16`: `of ${num}${unit}`, `toLocaleString`, "No target" when there is none.
  - `src/components/TargetBar.jsx`: the notch at the target.
- Numbers: Maya's pasted plan (`landingContent.js:722,734`): 2000, 150, 200, **60**.

```
Maya's targets                                   label
┌────────────────────────────────────────┐
│┌──────────────────────────────────────┐│  outer padding 8; inner bg #1c1c1c radius 6 (as .lp-k-macin), padding 12/10
││CALORIES  PROTEIN   CARBS     FAT     ││  11px/500 uppercase, ls 0.04em, --k-muted
││0         0g        0g        0g      ││  18px/600 tnum --k-text
││of 2,000  of 150g   of 200g   of 60g  ││  11px/400 --k-muted
││──────╷── ──────╷── ──────╷── ──────╷─││  track 3px --k-s2, notch 1×7 --k-faint at 80%
│└──────────────────────────────────────┘│
└────────────────────────────────────────┘
Set when Maya accepts                            cue
```
- Grid: `repeat(4, minmax(0,1fr))`, gap 6. Each cell is 62px at 300 wide, so "CALORIES" fits at 11px/0.04em.
- Card: 300 × 84.
- Values stay 0, because she has logged nothing. "540 of 2,000" would invent a day she has not had.
- Metric colours never go on the numbers. At 0 the bars are empty and only the notches show.
- Rest: card at `opacity: 0.35`, with the four sub lines and notches at `opacity: 0` (each cell reads label + 0 only).
- Strings: a new `mock.switch.targets: [['Calories','0','2,000'],['Protein','0g','150g'],['Carbs','0g','200g'],['Fat','0g','60g']]` with `// source: TodayPanel.jsx:22-61, todayCells.js:7-16`. Values come from the pasted row.

**B2. Alex's Clients** (Maya's row, next time Alex opens Clients)

An excerpt of one compact roster row on a phone.

- Reference: `ref/landing-spot-1-roster-phone-list.png`, one row only. No list card header, no lens bar.
- App:
  - `src/pages/CoachDashboard.jsx:814-830`: avatar 34, name, status text; normal weight and `--color-muted` for `setup` (`:55-59`).
  - `:851-866`: the more button; Nudge is absent during the grace period.
  - `src/utils/attentionLevel.js:64`: `inGrace` → "Joined …", tone `setup`.
  - `src/utils/firstWeekCopy.js:7`: `Joined ${day}`.
  - `src/utils/rosterStatus.test.js:117`: grace with targets gives "Joined today" and no fix line.

```
Alex's Clients                                   label
┌────────────────────────────────────────┐
│ (MO) Maya Ortiz                    ⋯   │  60 high, padding 12/14; avatar 30 (bg --k-gdim, initials --k-green 12px/500)
│      Joined today                      │  name 14px/500 --k-text; status 13px/400 --k-muted (grey: not graded); more 18px --k-muted
└────────────────────────────────────────┘
When Alex opens Clients                          cue
```
- Not drawn: Nudge, the "No targets set" line (her targets are set), "graded", any colour.
- Card: 300 × 60.
- Rest: card at `opacity: 0` with its slot reserved; label and cue visible.
- Strings: a new `mock.switch.joined: { name: 'Maya Ortiz', initials: 'MO', status: 'Joined today' }` with the sources above.

### 3.2 Connectors

| Line | From (coach phone) | To (card) | Lit opacity |
|---|---|---|---|
| B-1 | The "Invites sent" sheet's **Done** button: phone right edge, y = Done's centre in the 300 phone (the engineer measures it once from the 1280 render of SwitchSend and pins it as D) | B1 strip, vertical centre: card left edge, y = column top + 20 + 8 + 42 | 1 |
| B-2 | same point | B2 row centre: y = B1 cue bottom + 24 + 28 + 30 | 1 |

At ≥ 1200 the column's `margin-top` is D − 70, clamped to [24, 632 − 300].

Column layout: segment 1 runs phone → B1, segment 2 runs B1 → B2.

### 3.3 Beats (result step, hold 4200)

| t (ms) | What changes | Property |
|---|---|---|
| before | Steps 1-3 run as on main. B1 at 0.35 with subs and notches hidden; B2 hidden; labels, cues and rest lines visible | |
| 0-250 | B-1 lights | opacity 0 → 1 |
| 250-500 | B1 card comes to full | opacity 0.35 → 1 |
| 450-850 | "of 2,000", "of 150g", "of 200g", "of 60g" and their notches land, left to right | opacity 0 → 1, delay 450 + i × 100 |
| 1400-1650 | B-2 lights. Its cue has been on screen all along, so it reads as the next state, not a push | opacity 0 → 1 |
| 1650-1950 | Maya's row comes in | opacity 0 → 1, translateY(6px) → 0 |
| 1950-4200 | Final state holds | |
| 4200-4550 | Stage fades and loops | |

### 3.4 Final state

- Coach phone: "Invites sent / 3 invites emailed. / The targets you gave are set the moment each client accepts. / Done".
- Both lines lit.
- B1: 0 / 0g / 0g / 0g over of 2,000 / of 150g / of 200g / of 60g, with the notches showing.
- B2: Maya Ortiz, "Joined today" in grey.
- Cues: "Set when Maya accepts" and "When Alex opens Clients".

### 3.5 Claims check

- `accept_invitation` sets the targets from the plan (`supabase/migrations/20261107000000_client_migration.sql:4-5`). The cue says "Set when Maya accepts".
- The roster has no realtime feed (no `.channel(` in `CoachDashboard.jsx`). The cue says "When Alex opens Clients".
- "Joined today" is grey during the 48h grace, never graded.
- Nothing says Alex is told when she accepts.

---

## 4. State matrix

The landing is dark-only: `/` has no light theme (spec, "Out of scope"). So theme has one column and light is N/A by design. Review checks that `prefers-color-scheme: light` renders the same dark page.

States: **R** rest (steps 1-3 playing), **M** mid-result (t ≈ 600 for A, 700 for B), **F** final, **P** paused at F, **RM** reduced motion, **S3** step 3 chosen, **OFF** off screen then back.

Data: **none** = destination at rest (caught up / no targets / no row). **one** = the single reminder, or Maya's row. **many** = the source says "3 invites", and B2 deliberately shows only Maya: one row stands for the list, and the other two are neither drawn nor claimed.

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| R | phone 272, connector and cards at rest below, steps under; no h-scroll | steps 240 beside phone 300; cards at rest under the phone | three across, rest lines visible, cards at rest | as 1280, centred in the 1040 inner |
| M | segment 1 lit, card 1 changing | same | line 1 lit, card 1 changing | same |
| F | both segments lit, both cards final | same | both lines lit, both cards final | same |
| P | frozen where tapped; resumes there | same | same | same |
| RM | F, no motion, phone not a control | same | same | same |
| S3 | phone at step 3's end, destination at rest, autoplay off | same | same | same |
| OFF | timer stops; resumes at the same step on return | same | same | same |

Evidence per cell for design-review.md:
- a screenshot (and, for the layout switch, 1199 and 1200 as well as 1280/1512)
- `scrollWidth == clientWidth` at 375/390
- CLS 0 over one loop at 390 and 1512
- rendered card text ≥ 11px

Approved pages, where no change is allowed: `/features/switch`, `/features/weekly-report`, `/features/who-needs-you-today`, `/features/check-ins` and landing `#f-history`. Screenshot each at 375 and 1512 in the final state with reduced motion (so it is deterministic), on main 79eaef7 and on the branch. The pixel diff must be 0.

---

## 5. Accessibility

- **Focus order** is unchanged: the 3 step buttons, then the phone (the control). Nothing in the destination column or the wires is focusable (`aria-hidden="true"` on the column and the SVG).
- **Screen readers**: `flow.srSummary` describes the scene (marketing's new text, ≤ 300 characters, ending "Sample data."). The step list links to it through `aria-describedby`, as today. Card labels and cues sit inside the hidden column, so nothing is read twice.
- **Keyboard**: Enter/Space on the phone pauses or plays. Steps are buttons with `aria-current="step"` (unchanged).
- **Contrast** (estimates, to be measured in review):
  - `--k-muted` #888 on #141414 ≈ 5.2:1
  - `--k-amber` #fbbf24 on #141414 + 12% green ≈ 10:1
  - cue `--lp-muted` #7f8481 on the landing band ≈ 4.8:1
  - label `--lp-text` ≥ 15:1
  - The lines are decoration (the cards carry the facts), so the 3:1 non-text rule does not apply. Lit green on the band is ≈ 7:1 anyway.
- **Motion**: transform and opacity only, ≤ 8px of travel, nothing flashes (one change per card). Reduced motion shows the final state.
- **Colour independence**: the amber "Log your meals today" and the grey "Joined today" are words, so nothing relies on hue.

---

## 6. Copy slots (marketing fills copy.md; I set the limits)

| Key | Where | Limit | copy.md has |
|---|---|---|---|
| `flows.spot.dest.bell.label` | above A1 | 28 | "Hugo's notices" |
| `flows.spot.dest.bell.cue` | under A1 | 36 | "Stays until Hugo logs" |
| `flows.spot.dest.mail.label` | above A2 | 28 | "Hugo's email" |
| `flows.spot.dest.mail.cue` | under A2, must carry the condition | 36 | "If Hugo gets nudge emails" |
| `flows.switch.dest.targets.label` | above B1 | 28 | "Maya's targets" |
| `flows.switch.dest.targets.cue` | under B1 | 36 | "Set when Maya accepts" |
| `flows.switch.dest.roster.label` | above B2 | 28 | "Alex's Clients" |
| `flows.switch.dest.roster.cue` | under B2, must say when Alex sees it | 36 | "When Alex opens Clients" |
| `flows.spot.srSummary`, `flows.switch.srSummary` | sr-only | 300, ends "Sample data." | drafts present |
| `flows.*.result` | removed (step row hidden, peer caption gone) | | marketing agrees |

App strings inside the cards are not copy slots. They live in `mock` with `// source:` comments. Slots are keyed by card name, not index, because copy.md's `labels[0]` is the mail card and I put the bell card first. The team log also notes the Fat target fix (60g, not 67g).

---

## 7. Size budgets

| Item | Budget |
|---|---|
| Landing entry JS gzip | ≤ +0.5 KB vs main 79eaef7, target ≤ 0: SpotHugo, SwitchResult and the peer phone's JSX go; two small card components and one SVG come in. Report the delta. |
| Landing CSS gzip | ≤ +0.6 KB: the `.lp-flow-peer`, `.lp-m-hugo` and `.lp-flow-link` rules go; `.lp-dest*` comes in. Report the delta. |
| FeaturePage chunk | Unchanged. `mockKit.jsx`, `mockKit.css`, `featureFrames.jsx`, `DuoFlow.jsx` and `useFlowPlayer.js` are not touched. Must stay ≤ 12.37 KB gzip JS (main), ideally byte-identical. Report it. |
| DOM per destination | ≤ 40 elements per flow (main's peer phone is ~120). Report the count. |
| Stage height | A: 632 (≥ 1200), 988 (769–1199), 918 (≤ 768). B: 632 / 972 / 902. Fixed. |
| Card text | ≥ 11px everywhere. |
| Timers | one `setTimeout` per scene (engine unchanged), no rAF. |

---

## 8. Review plan (design-review.md, after the build)

1. Per flow: R, M and F at 375, 768, 1199, 1200, 1280 and 1512; RM at 375 and 1512; S3 at 1280. Use the built preview (`npm run build`, `npx vite preview --port 5313 --strictPort`) and stop it afterwards.
2. Approved pages: before (main) vs after (branch) at 375 and 1512 with reduced motion. The pixel diff must be 0.
3. Code checks, each with file:line:
   - no `stroke-dashoffset`
   - no pill or dot
   - none of "live|instant|real time|realtime|now|automatically|push" in new strings
   - no U+2014
   - every mock string carries `// source:`
   - Fat is 60g
   - no `.lp-flow-peer` left
   - `mockKit.*` untouched (`git diff --stat`)
4. Motion guard and FlowDemo tests pass; `scrollWidth == clientWidth` at 375/390.
