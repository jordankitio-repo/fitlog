# Landing: Features menu + flow graphics (ux)

Rev 1 · 2026-12-04 · Designer. Job #8, branch `feat/landing-features-menu`.

Inputs read: `docs/strategy/kahunas-review.md` "## Founder answers", `docs/design-system.md` (full), `src/pages/Landing.jsx`, `src/pages/landingContent.js`, `src/pages/landing.css`, the four Kahunas reference frames, and the live code each new claim depends on (cited per item below). No spec.md, design.md or copy.md existed when this was written; where this doc decides something those docs own, it is logged in `team-log.md` under Open questions.

Skills used: `gardnr-design` (the design system, always wins), `frontend-design` (public landing only). `hallmark` was not applied: its own rule is "never on an existing design unless the user names Hallmark", and this job extends the existing landing system (`.lp`, DM Sans, mono labels, `--lp-*` tokens) rather than starting a new one.

Founder rules carried into every part of this doc:
- Status is plain coloured text. Never a pill, never a dot. This applies inside the mocks too.
- Coach data shown in the mocks is figures and visuals only. No auto-generated sentences in a mock data card.
- Weight change is a grey arrow plus the amount, never red or green.
- Panels are fixed size. The menu panel and the flow stage never resize with their content.
- No em dashes in UI copy. No price, trial, card, "no app store", offline or push claims. Never name a competitor.

---

## 0. What ships, in one table

| Part | Where | New files |
|---|---|---|
| Features menu (button + panel) | top bar, replaces the plain "Features" link | `src/components/landing/FeaturesMenu.jsx` |
| Flow A "Spot, see why, act" | new section `#how`, after the Problem band | `src/components/landing/FlowDemo.jsx` + `flowFrames.jsx` |
| Flow B "Switch in 3 steps" | new section `#switch`, after `#features` | same component, second frame set |
| "More in Gardnr" rows (3 or 4) | inside `#features`, after the three instruments | markup in `Landing.jsx`, copy in `landingContent.js` |
| "Bring your clients' history" block | inside `#switch`, under Flow B | markup in `Landing.jsx` |
| Anchors on the 3 existing instruments | `#f-attention`, `#f-report`, `#f-grading` | id only |

No new routes, no images, no video, no dependencies. All copy lives in `landingContent.js` (that file's contract), keyed as in section 7.

Page order after this job:

```
NAV (Features ▾ · Founding coaches · FAQ)
HERO
PROBLEM + quiet-client illustration            (unchanged)
#how      Flow A: Spot, see why, act           (NEW)
#features What changes: 3 instruments          (unchanged, + ids)
          More in Gardnr: 3-4 rows             (NEW)
#switch   Flow B: Switch in 3 steps            (NEW)
          + Bring your clients' history block  (NEW)
#founding
#faq
FINAL CTA, FOOTER
```

Why this order: Flow A is the whole product loop in 11 seconds, so it answers "what does it do" right after "what's the problem". The instruments then go deeper on three parts of that loop. Switch is the last objection before the founding offer ("I already have clients somewhere else"), so it sits right before it.

---

## 1. The Features menu

### 1.1 Items and jump targets

Four groups, in the order coaches work. Each item jumps to exactly one block on this page. Item names, one-liners and group names are marketing's (section 7); the structure and targets are fixed here.

| Group | Item (working name) | Jumps to | Live in code (evidence) |
|---|---|---|---|
| Spot | Who needs you today | `#f-attention` (instrument 01) | roster lenses, `src/utils/rosterStatus.js:48` |
| Spot | Check-ins | `#f-checkins` (More row) | `src/pages/CheckinQueue.jsx:19`, `src/components/CheckinBuilder.jsx` |
| See why | Daily grading vs targets | `#f-grading` (instrument 03) | `ComplianceHeatmap.jsx`, target_versions per-day grading |
| See why | Weekly report, drafted | `#f-report` (instrument 02) | `supabase/functions/weekly-report` |
| See why | Progress and trends | `#f-trends` (More row) | `TrendsPanel.jsx`, ClientView weight/measurements charts |
| Act | Nudges | `#how` (Flow A, its step 3 is the nudge) | `supabase/functions/nudge-client` (email + in-app notice, 48h cooldown) |
| Act | Call prep | `#f-callprep` (More row) | `supabase/functions/call-prep`, ClientView "Meeting prep" `:117` |
| Act | Suggested meals | `#f-meals` (More row) | **GATED**, see 1.6 |
| Switch | Invite your whole list | `#switch` (Flow B) | `src/components/InviteListSheet.jsx` (paste or CSV, up to 50, targets per row) |
| Switch | Bring your clients' history | `#f-history` (block under Flow B) | `src/components/HistoryImport.jsx` (MyFitnessPal, Cronometer, spreadsheet; the CLIENT imports, from Profile > Data) |

Claims caution for marketing: history import is done by the client from their own account, and imported days show in trends but are never graded (`HistoryImport.jsx:9-12`). The nudge sends an email and an in-app notice, not a push. Both are flagged in `team-log.md`.

10 items with Suggested meals, 9 without. The layout below holds either count without a hole or a resize.

### 1.2 Trigger

The current `<a href="#features">Features</a>` in `.lp-nav-links` becomes a `<button type="button">`:

- Label "Features" + a 12px feather chevron-down (`stroke="currentColor"`, 1.8 stroke). The chevron rotates 180deg when open (160ms, `--lp-ease`; none under reduced motion). The chevron is the one forward/disclosure mark (design-system rejected pattern 3).
- `aria-expanded`, `aria-controls="lp-features-menu"`, `aria-haspopup` NOT set (this is a disclosure of links, not an ARIA menu).
- Typography identical to `.lp-nav-link` (0.85rem, 500, `--lp-body`, hover `--lp-text`). Open state: `--lp-text`.
- Desktop hit area: 36px tall, 8px side padding, radius 8, open/hover background `rgba(232,245,236,0.06)` (same alpha family as `--lp-line`). Phone: 44px tall (existing touch rule at `landing.css:566`).
- Opens on click / Enter / Space. ArrowDown opens and focuses the first item. **No hover-to-open**: it has to work identically on touch, and a hover menu over a sticky bar opens by accident on every scroll-to-top.
- The footer "Features" link stays a plain link to `#features`.

### 1.3 Desktop panel (>= 1100px)

```
 nav ───────────────────────────────────────────────────────────────────────
  gardnr   [Features ˄]  Founding coaches  FAQ            Sign in  [Start free]
 ───────────────┬───────────────────────────────────────────────────────────
                │ SPOT            SEE WHY          ACT              SWITCH
                │ ⌘ Who needs     ⌘ Daily grading  ⌘ Nudges         ⌘ Invite your
                │   you today       vs targets       one line          whole list
                │   one line        one line                          one line
                │ ⌘ Check-ins     ⌘ Weekly report  ⌘ Call prep      ⌘ Bring your
                │   one line        one line         one line         clients' history
                │                 ⌘ Progress and   ⌘ Suggested            one line
                │                   trends           meals*
                └────────────────────────────────────────── 960 x 300 ──────
```

- Fixed size **960 x 300**. Position: `position: absolute`, top = nav bottom + 8px, left edge aligned to the trigger's left edge minus 12px, clamped so the right edge stays 48px inside the viewport.
- 4 columns, `grid-template-columns: repeat(4, 1fr)`, column gap 24, padding 24. Column = group label + up to 3 items stacked. Groups have different lengths (2/3/3/2); the empty space sits at the bottom of the short columns, which is a column of a list, not a hole in a grid (F2 is about cells in a grid of one kind).
- Group label: `--lp-mono`, 0.66rem, uppercase, 0.1em tracking, `--lp-muted`, margin-bottom 8. (Same as `.lp-mono-label`; it is the landing's established label, carried from the Instagram posts.)
- Item: a link, padding 10 12, radius 8, fixed height 64, grid `20px 1fr`, gap 12.
  - Icon: 20px feather line SVG, `stroke="currentColor"` 1.8, colour `--lp-muted`, hover/focus `--lp-accent`. One icon per item, chosen from the app's own set where one exists (section 6).
  - Name: 0.92rem, 500, `--lp-text`, one line, max 26 chars.
  - Line: 0.8rem, 400, `--lp-muted`, line-height 1.4, max 2 lines, max **46 chars** (clamped with `-webkit-line-clamp: 2`, never a gradient fade, C5).
  - Hover/focus: background `rgba(232,245,236,0.05)`. No border, no edge bar.
- Panel surface: `--lp-surface`, `1px solid var(--lp-line-strong)`, radius 12, shadow `0 18px 36px -10px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.35)` (the `.lp-frame` shadow minus its glow layers).
- One panel, nesting depth 1. Items carry no borders.

### 1.4 Mid width (769 to 1099px)

Same panel, **560 x 520**, 2 x 2 groups (Spot | See why on top, Act | Switch below), group gap 24 vertical. Left edge aligned to the trigger, clamped 24px inside the viewport.

### 1.5 Phone (<= 768px)

The links row already wraps under the brand row (`landing.css:528`). The Features button stays first in that row.

```
 ┌───────────────────────────── 375 ─┐
 │ gardnr              Sign in [Start]│
 │  Features ˄   Founding coaches  FAQ│
 ├────────────────────────────────────┤
 │ SPOT                               │  panel: full width, fixed
 │ ⌘  Who needs you today             │  top = nav bottom
 │ ⌘  Check-ins                       │  rows 48px, 16px gutters
 │ SEE WHY                            │
 │ ⌘  Daily grading vs targets        │
 │ ⌘  Weekly report, drafted          │
 │ ⌘  Progress and trends             │
 │ ACT                                │
 │ ⌘  Nudges                          │
 │ ⌘  Call prep                       │
 │ ⌘  Suggested meals*                │
 │ SWITCH                             │
 │ ⌘  Invite your whole list          │
 │ ⌘  Bring your clients' history     │
 ├────────────────────────────────────┤
 │ (scrim over the page, tap closes)  │
```

- A simple list: icon + name only. The one-liners are hidden at this width (`display: none`, still in the DOM is not needed; render them only at > 768 to keep the list short).
- `position: fixed`, left 0, right 0, top = measured nav height (the nav is 2 rows here, ~107px). Height fixed at `min(600px, calc(100dvh - navHeight))`; content is 4 group labels (28px each) + 10 rows (48px) + 16 padding = 608px; at 9 items 560px. Overflow-y auto inside, `overscroll-behavior: contain`. The panel never grows or shrinks with the item count; it is sized for 10.
- Rows: 48px tall (above the 44px touch floor), padding 0 16, icon 20px, name 0.95rem 500 `--lp-text`. Hairline `--lp-line` between groups only, not between rows.
- Scrim: `rgba(0,0,0,0.5)` from panel bottom to viewport bottom. Tap closes. Page scroll is locked while open (`overflow: hidden` on `.lp`'s scroll root) so the nav does not move under the panel.
- 16px side gutters, no horizontal scroll at 375 or 390.

### 1.6 Suggested meals is gated

`docs/features/meal-plans/launch.md` §0 and spec AC 29 say no landing mention until the feature is live in prod **and** a lawyer has reviewed the wording. The founder listed it in this menu. Until the PM confirms both gates (team-log, open question 2):

- The item and its More row are in `landingContent.js` with `gated: true` and are not rendered.
- Every layout above is sized for 10 items, so flipping the flag changes nothing but the item appearing. Desktop Act column then has 2 items; mid width the same; phone panel height stays fixed.
- When it ships, its words follow that launch.md's wording guardrails ("suggested meals", never "meal plan", "personalized" or "AI").

### 1.7 Behaviour and states

| State | What shows |
|---|---|
| Closed (default, every load) | Button, chevron down. Panel not in the accessibility tree (`hidden`). |
| Open by pointer | Panel fades in 160ms (opacity 0 to 1, translateY -4px to 0). Focus stays on the button. |
| Open by keyboard (Enter/Space/ArrowDown) | Same, and focus moves to the first item. |
| Item hover / focus | Tint background, icon turns `--lp-accent`, 2px focus ring `--lp-accent` offset 2 (`:focus-visible` only). |
| Item chosen | Panel closes, page scrolls to the target (smooth; instant under reduced motion), URL hash updates, focus moves to the target block's heading (`tabindex="-1"`, no visible ring on programmatic focus). `track('features_menu_item', { id })`. |
| Closed by Escape | Focus returns to the button. |
| Closed by outside click / scrim tap | Focus not moved (the pointer user chose where they are). |
| Closed by Tab past the last item | Panel closes, focus continues to "Founding coaches". Shift+Tab from the first item goes back to the button, panel stays open. |
| Resize across 768 or 1100 while open | Panel closes (avoids a desktop panel sitting under a phone nav). |
| Gated item | Not rendered. No placeholder. |
| Returning visitor | No memory. Always closed on load. Nothing stored. |

Targets need `scroll-margin-top`: 76px desktop (60 nav + 16), 123px phone (107 + 16). The existing `.lp-section[id] { scroll-margin-top: 118px }` at 768 covers sections; the new non-section anchors (`#f-*` on articles) get the same rule.

Analytics: `track('features_menu_open')` once per open. Both events go through the existing `beforeSendMarketingOnly` allowlist; nothing new to guard.

---

## 2. The flow graphics

### 2.1 The pattern, ours not theirs

Kahunas: a white page, numbered step cards on the left, a phone acting out the current step, a thin connector to a second phone showing the result.

Gardnr version keeps the mechanism and changes the look:
- On the landing's near-black, the device is the existing `.lp-frame` treatment (the same bezel as the hero shots), so the mocks read as the screenshots above them come to life.
- Steps are a numbered list (they ARE a sequence, so numbers earn their place) set in the landing's mono numerals, not floating white cards.
- The connector is a hairline that draws itself in `--lp-accent` only when the result arrives. That one green stroke is the moment of the flow.
- The mock UI is Gardnr's dark theme (the app's D0 ramp), with real strings from the code. Status is plain coloured text exactly as the roster renders it.

### 2.2 Shared stage layout

```
>= 1024px  (content width 1040)
┌────────────────────────────────────────────────────────────────────────────┐
│ EYEBROW                                                                    │
│ H2 (max 760px)                                                             │
│ lede (max 620px)                                                           │
│                                                                            │
│  ┌ steps 280 ─────┐   ┌ device 300x620 ┐                ┌ result 260 ───┐  │
│  │ 1  Step name   │   │                │                │               │  │
│  │    detail line │   │   mock frame   │────────────────│ result card   │  │
│  │ 2  Step name   │   │                │  connector     │               │  │
│  │    detail line │   │                │  (draws in)    └───────────────┘  │
│  │ 3  Step name   │   │                │                                   │
│  │    detail line │   └────────────────┘                                   │
│  │ [❚❚ Pause]     │                                                        │
│  └────────────────┘                                                        │
└────────────────────────────────────────────────────────────────────────────┘
grid: 280px 40px 300px minmax(48px,1fr) 260px; stage height fixed 620px.
```

```
769 to 1023px
  steps 240 | gap 32 | device 300x620. No separate result card and no connector:
  the result becomes the device's 4th frame, and the step list gets a 4th row
  (the result label, with a leaf glyph in place of a number).
```

```
<= 768px  (375 / 390)
┌──────────── 343 ───────────┐
│ EYEBROW / H2 / lede        │
│      ┌ device 272x560 ┐    │   centred
│      │   mock frame   │    │
│      └────────────────┘    │
│ 1  Step name          ✓    │   rows 48px, label only
│ 2  Step name               │   (detail lines hidden)
│ 3  Step name               │
│ 4  Result label            │
│ [❚❚ Pause]                 │
└────────────────────────────┘
```

Device: `.lp-frame` with radius 34 / inner 26 (the phone treatment already used at `landing.css:539`). Inner screen surface `--lp-app-page` (new token, see 2.6). The mock is laid out at its native size (no `transform: scale`, so text never drops below 11px). At 272 wide the mock reflows: same rows, names truncate with ellipsis, status stays whole.

Step list item (>= 769):
- Fixed height 76 (number row + 2-line detail), so the list never shifts when the active step changes.
- Number: 24px circle, `1px solid var(--lp-line-strong)`, mono 0.75rem `--lp-muted`. Active: border `--lp-accent`, numeral `--lp-text`. Done: the numeral is replaced by a 12px feather check in `--lp-accent`, border `--lp-line-strong`.
- Name: 1rem, 500, `--lp-text` when active or done, `--lp-muted` when pending. Max 24 chars.
- Detail: 0.86rem, `--lp-body` when active, `--lp-muted` otherwise. Max 72 chars, 2 lines.
- Active row background `rgba(34,197,94,0.06)` uniform tint, radius 10. No left edge bar (rejected pattern 1), no border.
- Each step is a `<button>`: clicking it jumps to that frame and pauses autoplay (the visitor took control). The pause button then reads Play.

Pause/Play button: required by WCAG 2.2.2 (auto-moving content longer than 5s). Under the step list, 36px tall (44 on phone), ghost style (`.lp-cta-ghost` at small size), feather pause/play glyph + label. Hidden under reduced motion (nothing moves).

Connector (>= 1024 only): inline SVG, 1 path from the device's right edge mid-height to the result card's left edge, 1.5px. Resting: `--lp-line-strong`. When the result frame starts: `stroke-dashoffset` animates the path to full `--lp-accent` over 600ms. On loop reset it fades back to resting.

Result card (>= 1024): fixed 260 x 300, `--lp-surface`, `1px solid var(--lp-line-strong)`, radius 14, padding 20. Before the result frame: opacity 0.35 and content hidden (`visibility: hidden` on the inner, so no layout change). On result: opacity 1, inner fades in 250ms.

### 2.3 Flow A: "Spot, see why, act"  (`#how`)

The coach's loop, on the coach's phone. One client, Hugo Bennett, the same name and status the hero screenshot shows, so the page tells one story.

| # | Step (working name) | Frame shows | Starts | Holds |
|---|---|---|---|---|
| 1 | Spot | Clients list, ranked | 0.0s | 2.6s |
| 2 | See why | Hugo's record | 2.6s | 3.4s |
| 3 | Act | Back on the list, Nudge pressed, toast | 6.0s | 2.6s |
| R | Result | Email to Hugo (result card) | 8.6s | 2.8s |
| loop | fade out 350ms, reset to step 1 | | 11.4s | |

Frame A1, Spot (272-300 wide):
```
┌──────────────────────────┐
│ Clients                  │  title --text-subhead-equivalent 18px, 600
│ 6 clients                │  13px muted
│──────────────────────────│
│ (HB) Hugo Bennett        │  name 14px 500
│      6 days no log       │  13px, red, 600
│ (IC) Iris Calder         │
│      Never logged        │  red, 600
│ (GF) Gia Ferrante        │
│      3 days no log       │  amber, 600
│ (TB) Tom Byrne           │
│      18 of 28 days on    │
│      target              │  amber, 600
│ (AL) Ava Lindqvist       │
│      Logged today        │  green, 400
└──────────────────────────┘
```
Rows are the phone roster rebuild (F1: avatar, name, status; no column headers). Avatars: 30px monogram circles, `--lp-app-control` fill, initials in `--lp-muted` (no photos). Rows appear already ranked (the quiet-client illustration above already shows the re-rank; this flow does not repeat it). At +1.6s the Hugo row takes a pressed state: background `rgba(232,245,236,0.06)` for 300ms. No cursor graphic (a fake cursor on a phone mock is wrong; a press state is how a phone shows a tap).

Frame A2, See why:
```
┌──────────────────────────┐
│ ‹ Clients                │  13px muted, the chevron (one forward/back mark)
│ Hugo Bennett             │  18px 600
│ 6 days no log            │  13px red 600
│──────────────────────────│
│ LAST LOG   ON TARGET     │  StatCell strip: mono 11px upper labels
│ Nov 28     9 of 28 days  │  tnum 16px 600 values
│ CHECK-IN   WEIGHT        │  2 x 2 (F2: four single readings)
│ Not in     182.4 lb ↓1.2 │  arrow + amount in --lp-muted, never red/green
│──────────────────────────│
│ Calories, last 14 days   │  13px muted
│ ▪▪▪▪▪▪▪▪ ▫▫▫▫▫▫          │  14 cells: 8 graded, 6 "no log" grey
│ Nov 21            Today  │  axis labels (C4)
└──────────────────────────┘
```
Figures and a visual only. No sentence like "Hugo has stopped logging" (founder rule). Cells fill left to right, 40ms apart, from 0.4s into the frame. Cell colours are the landing's existing compliance scale (`.lp-cf-cell.is-g/.is-a/.is-n`, `landing.css` ComplianceFill), so the strip grades like instrument 03. Engineer: match the labels to ClientView's real stat labels at build time; if one differs, the app's label wins and marketing updates the alt text.

Frame A3, Act:
```
┌──────────────────────────┐
│ Clients                  │
│ (HB) Hugo Bennett [Nudge]│  Nudge: the app's "action" button look
│      6 days no log       │
│ (IC) Iris Calder         │
│ ...                      │
│                          │
│ ┌──────────────────────┐ │  toast, bottom, always-dark surface
│ │ Nudge sent to Hugo   │ │  (Toast is always-dark in the app too)
│ │ Bennett.             │ │
│ └──────────────────────┘ │
└──────────────────────────┘
```
Nudge press at +0.8s (scale 0.97 for 120ms), toast slides up 8px and fades in at +1.1s. "Nudge sent to Hugo Bennett." is the app's own string (`CoachDashboard.jsx:376`).

Result card A:
```
┌ result 260x300 ─────────┐
│ ✉  Email                 │  feather mail glyph, mono label
│ To  Hugo Bennett         │
│ Time to log your day     │  the real subject (_shared/nudgeEmail.ts:57)
│ ─────────────            │
│ ◻  In the app            │
│ A notice from his coach  │  (marketing words; true per nudge-client:93-96)
└──────────────────────────┘
```
On phone and mid widths this card is frame 4 inside the device, laid out the same.

### 2.4 Flow B: "Switch in 3 steps"  (`#switch`)

The coach's phone sends invites; the result is the client's phone, so the two-device connector carries "you set it there, they see it here", like the hero.

| # | Step (working name) | Frame shows | Starts | Holds |
|---|---|---|---|---|
| 1 | Paste your list | "Invite a list" sheet, 3 lines arrive | 0.0s | 3.0s |
| 2 | Check the list | "Check the list", 3 ready, 1 won't be sent | 3.0s | 3.0s |
| 3 | Send | "Sending 1 of 3…" to "Invites sent" | 6.0s | 2.6s |
| R | Result | Maya's Today, against the targets you set | 8.6s | 3.0s |
| loop | fade 350ms, reset | | 11.6s | |

Frame B1, Paste your list: a bottom sheet titled "Invite a list" over a dimmed Clients list. A textarea; three lines arrive whole (not typed character by character, same choice as the report draft), 500ms apart:
```
Maya Ortiz, maya@example.com, 2000, 150, 200, 60
Leo Park, leo@example.com, 2400, 180, 260, 75
Sam Lee, sam@example.com, 2200, 160, 240, 70
Ben Ruiz, ben@example.com
```
(4th line arrives too; it is the one that won't be sent.) Then "Check list" (primary button) presses.

Frame B2, Check the list:
```
Check the list
3 ready · 1 won't be sent                     (app string, InviteListSheet.jsx:185)
Maya Ortiz  maya@example.com
  2,000 cal · 150 P · 200 C · 60 F            (planSummary format, tnum)
Leo Park    leo@example.com
  2,400 cal · 180 P · 260 C · 75 F
Sam Lee     sam@example.com
  2,200 cal · 160 P · 240 C · 70 F
Ben Ruiz    ben@example.com
  Won't be sent: already invited              (grey: nothing to grade, B1)
[Send 3 invites]
```
Rows appear 150ms apart. Button presses at +2.4s.

Frame B3, Send: "Sending 1 of 3…", "2 of 3…", "3 of 3…" at 500ms each (tnum, so nothing jitters), then title "Invites sent", "3 invites emailed." and the muted line "The targets you gave are set the moment each client accepts." (all app strings, `InviteListSheet.jsx:149-237`).

Result B, Maya's phone, Today:
```
┌ result 260x300 ─────────┐
│ Maya · Today             │
│ Calories   1,840 / 2,000 │  TargetBar: track, notch at the target,
│ ━━━━━━━━━━━━━━━━━|━━     │  fill in --color-calories hue (fill, not text)
│ Protein      142 / 150   │
│ ━━━━━━━━━━━━━━━━|━━━     │
│ Carbs        188 / 200   │
│ Fat           57 / 60    │
└──────────────────────────┘
```
Bars fill over 600ms, 80ms stagger. Numbers neutral `--lp-text` (metric hues are fills only). No grade colour on the bars (C6: over/under target means different things per metric). This shows the plan the coach pasted is the plan the client logs against; it does not claim more.

The 48-hour first-week grace and the "Not joined yet" list are real but not shown: the flow is the happy path in four frames, and the honest limits belong in the history block's and FAQ's words.

### 2.5 The "Bring your clients' history" block (`#f-history`, under Flow B)

Not a flow (the client does it in their own Profile, so animating it on the coach's phone would misstate who does it). One static row, same layout as the More rows (section 3), 32px below the Flow B stage.

### 2.6 New `--lp-*` tokens (on `.lp`, landing.css)

The mocks reproduce the app's dark theme, so they need its surface ramp. These are literals with a stated reason (the landing is excluded from tokenization; design-system "Deliberate literals"):

| Token | Value | Matches |
|---|---|---|
| `--lp-app-page` | `#0a0a0a` | app dark page (D0) |
| `--lp-app-panel` | `#141414` | app dark panel (D0) |
| `--lp-app-control` | `#161616` | app dark control (D0) |
| `--lp-cal` | `#22c55e` | `--color-calories` (index.css:107) |
| `--lp-protein` / `--lp-carbs` / `--lp-fat` | `#f87171` / `#e2d5b0` / `#fb923c` | index.css:108-110 |

Hard rule: **no `var(--color-*)` anywhere in landing files.** `index.html` sets `data-theme` from the OS before paint, and the app tokens flip under it. A mock reading `--color-surface` would turn white on a light-OS visitor's dark landing.

### 2.7 Timing engine (shared)

- One `setTimeout` at a time, cleared in effect cleanup (the `QuietClientRises` pattern, `Landing.jsx:142-158`). No `setInterval`, no rAF loop, no library.
- Lazy start: nothing runs until `useInView(0.35)` first reports true. Before that the stage shows frame 1, static, already laid out (no CLS: the stage has fixed dimensions from first paint).
- Pauses when off screen (`inView` false) and when `document.visibilityState === 'hidden'`. Resumes at the current step, not from the start.
- Step change: frames cross-fade 250ms (outgoing opacity to 0, incoming 0 to 1; both absolutely positioned in the fixed screen). Inner motions as listed per frame. All on `--lp-ease`. Only `opacity` and `transform` animate (compositor only).
- Loop: after the result hold, the whole stage fades to 0.35 for 350ms, ticks clear, step 1 returns.
- Visitor clicked a step or Pause: autoplay stops for good on this page view (no auto-resume after N seconds, it would fight the person).

### 2.8 Reduced motion (`prefers-reduced-motion: reduce`)

- No autoplay, no transitions, no connector draw. Read once at mount, like the existing illustrations.
- Static state: all three steps show as done (checks), the device shows the step 3 frame in its final state (toast shown / "Invites sent"), the connector is drawn in `--lp-accent`, the result card is fully visible. Below 1024 the device shows the result frame and the 4th row is current.
- Steps stay clickable: a click swaps the device to that frame instantly. This is user-triggered, so it is allowed.
- Pause button not rendered.

---

## 3. "More in Gardnr" rows (`#features`, after the instruments)

Short, plain blocks for the live features that have no instrument or flow. They are reference, not a pitch: one row each.

```
>= 769px, inside .lp-section-inner (1040)
SUB-HEADING (h3, marketing slot)                               32px above first row
┌────────────────────────────────────────────────────────────────────────────┐
│ ⌘  SPOT                                    ┌ mini mock 320 x 96 ─────────┐ │
│    Check-ins                               │ figures only, static        │ │  row 128 fixed
│    one or two lines, max 140 chars         └─────────────────────────────┘ │
├──────────────────────────────── hairline --lp-line ─────────────────────────┤
│ ⌘  SEE WHY   Progress and trends ...                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ ⌘  ACT       Call prep ...                                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ ⌘  ACT       Suggested meals ... (gated)                                   │
└────────────────────────────────────────────────────────────────────────────┘
grid per row: 28px | 1fr | 320px, declared once on the list (A4), gap 24.
```

- Not cards: rows with a hairline between, none after the last (A1 row rule). No panel border around the list.
- Group label: mono label, `--lp-muted`. Name: 1.15rem 600 `--lp-text`. Copy: 0.95rem `--lp-body`, max 140 chars, max-width 52ch.
- Mini mock: 320 x 96, `--lp-app-panel`, radius 10, `1px solid var(--lp-line)`, padding 12 16, `aria-hidden` (the copy carries the meaning). Static, no animation (the page already has five moving things; spend motion on the flows).

| Row | id | Mini mock content (figures only, real app strings) |
|---|---|---|
| Check-ins | `#f-checkins` | one queue row: "Maya Ortiz" + "Check-in · Sun" muted + "Review" small button |
| Progress and trends | `#f-trends` | "Weight" label, 182.4 lb, grey arrow ↓ 3.1 lb, a 30-point sparkline in `--lp-muted` with a dashed target line |
| Call prep | `#f-callprep` | "Meeting prep" title with the app's clipboard glyph in `--color-ai` violet (`#a78bfa`, the app's literal, `ClientView.jsx:107`), and 3 grey skeleton lines under 3 real section heads. Marketing confirms the heads against call-prep output. |
| Suggested meals (gated) | `#f-meals` | "Lunch" slot, one suggestion row "Chicken rice bowl · 620 cal" + "Log" button |

Phone (<= 768): row stacks: icon + label on one line, name, copy, mini mock full width (343 x 96). Row height auto but each part fixed; budget ~260px per row.

---

## 4. Size budgets

| Item | Desktop 1512 / 1280 | 768 | Phone 375/390 |
|---|---|---|---|
| Menu panel | 960 x 300 fixed | 560 x 520 fixed | full width x min(600, 100dvh - nav) fixed |
| Flow A section | <= 1000px tall (heading ~180, stage 620, padding 96+96) | <= 1000 | <= 1150 |
| Flow B section incl. history row | <= 1180 | <= 1180 | <= 1450 |
| More rows (3 / 4) | 3 x 128 + heading 80 = 464 / 592 | same | 3 x 260 + 80 = 860 / 1120 |
| Page growth total | ~2,800px | ~2,800px | ~3,700px |
| JS added (gzip) | FeaturesMenu <= 2.5 KB, FlowDemo + both frame sets <= 9 KB | | |
| CSS added (gzip) | <= 6 KB | | |
| Images / fonts / deps added | 0 | | |
| Lighthouse | Performance no drop > 2 points vs main; CLS stays 0.00 from these parts; no new long task > 50ms | | |

The menu and flows render in the main bundle (the landing is one chunk today). If FlowDemo pushes the landing chunk up more than 9 KB gz, the engineer lazy-imports it behind the first `IntersectionObserver` hit, with the stage's fixed box rendered as a placeholder.

Phone page growth is real (two ~1,200px flows). Accepted because the flows replace reading on phone, where most visitors arrive from Instagram. If screenshots show the page dragging, the first cut is the More rows' mini mocks on phone (saves ~400px), not a flow.

---

## 5. Accessibility

Focus order (top of page): brand, Features button, [panel items in group order when open], Founding coaches, FAQ, Sign in, Start free, hero CTAs, ... Flow A: H2 (programmatic only), step 1, step 2, step 3, Pause, then the next section. Result card and device contain nothing focusable.

Keyboard:
- Features button: Enter / Space toggle; ArrowDown opens + focuses first item; Escape closes + returns focus.
- Inside the panel: ArrowDown / ArrowUp move between items (wrapping), Home / End first / last, Tab / Shift+Tab as in 1.7. Links activate with Enter.
- Flow steps: Tab between steps, Enter / Space selects. Pause: Enter / Space.

Screen readers:
- Menu: `<button aria-expanded aria-controls>Features</button>`; panel `<div id role="region" aria-label="Features">` containing one `<h2 class="sr-only">`-free structure: each group is `<section aria-labelledby>` with its label as a heading (`<p>` visually, `role="heading" aria-level="3"`), items as `<ul><li><a>`. Each link's accessible name is the item name; the one-liner is its `aria-describedby`. Icons `aria-hidden`.
- Flow: `<section aria-labelledby={h2}>`. Step list `<ol aria-label="Steps">`, each `<button aria-current="step">` on the active one, name + detail as its text. Device `aria-hidden="true"` (it changes every 3s; a live region would chatter). One visually hidden paragraph after the list (`.sr-only` equivalent on `.lp`, since `.sr-only` lives in index.css; define `.lp-sr`) describes the whole flow once: marketing slot `flows.*.srSummary`, max 300 chars.
- Pause button `aria-pressed` false/true, label "Pause animation" / "Play animation".
- More rows: `<article id aria-labelledby>`; mini mock `aria-hidden`.

Contrast (on `--lp-surface` #0e110f / `--lp-bg` #070908):
- `--lp-text` #f2f4f3: 17.2:1. `--lp-body` #a7aca9: 8.2:1. `--lp-muted` #7f8481: 5.0:1 (passes AA for the 0.8rem one-liners). Computed against `--lp-surface`.
- Status in mocks: `--lp-red` #f87171 6.7:1, `--lp-amber` #fbbf24 11.0:1, `--lp-green` #34d399 9.6:1 on `--lp-app-panel` #141414; `--lp-muted` there is 4.8:1. Mock text below 13px is decorative (the mock is aria-hidden), but it still meets 4.5:1 so a sighted visitor can read it.
- Focus ring `--lp-accent` #22c55e on near-black: 8.3:1 (non-text 3:1 floor).
- Metric hues are fills only, never text (design-system metric rule).

Motion: see 2.8. Every motion under 600ms except the frame holds; nothing flashes; nothing parallax.

Touch: every control >= 44px on phone; menu rows 48px.

---

## 6. Icons (feather line, `stroke="currentColor"`, 1.8)

Reuse the app's glyph where one exists so the landing speaks the product's visual language: Who needs you today = users, Check-ins = clipboard-check, Daily grading = grid (calendar grid), Weekly report = the app's report glyph (`ClientView.jsx:121`), Progress and trends = trending-up line, Nudges = bell, Call prep = the app's clipboard glyph (`ClientView.jsx:118`), Suggested meals = utensils, Invite your whole list = user-plus, Bring your clients' history = upload. No emoji (rejected pattern 4). Engineer pulls paths from `src/utils/sectionIcons.jsx` when present there.

---

## 7. Copy slots (marketing fills in copy.md, the words land in `landingContent.js`)

I own placement and limits; marketing owns every word. Working names in this doc are placeholders.

| Key | Where | Limit |
|---|---|---|
| `featuresMenu.label` | nav button | 10 chars ("Features" today) |
| `featuresMenu.groups[i].label` | group headers ×4 | 10 chars, uppercase by CSS |
| `featuresMenu.items[i].name` | item name ×10 | 26 chars |
| `featuresMenu.items[i].line` | item one-liner (desktop only) | 46 chars, no full stop needed |
| `featuresMenu.items[i].href` | target | fixed by section 1.1, not marketing |
| `featuresMenu.items[i].gated` | Suggested meals only | PM decides |
| `flows.spotAct.eyebrow` / `.h2` / `.lede` | Flow A head | 24 / 60 / 160 chars |
| `flows.spotAct.steps[i].name` / `.detail` ×3 | step list | 24 / 72 chars |
| `flows.spotAct.result.label` | 4th row below 1024, result card title | 28 chars |
| `flows.spotAct.result.lines` | result card text (A: "In the app" line) | 2 × 40 chars |
| `flows.spotAct.srSummary` | screen-reader summary | 300 chars |
| `flows.switch.*` | same set for Flow B | same limits |
| `flows.pause` / `flows.play` | button | 14 chars each |
| `more.h3` | More rows sub-heading | 60 chars |
| `more.items[i].name` / `.copy` | rows ×4 | 28 / 140 chars |
| `history.name` / `.copy` | `#f-history` row | 28 / 160 chars |

Mock strings that are app strings (Hugo Bennett, "6 days no log", "Nudge sent to Hugo Bennett.", "Time to log your day", "Invite a list", "Check the list", "3 ready · 1 won't be sent", "Send 3 invites", "Invites sent", "3 invites emailed.") are copied from code, not written by marketing, and go in a `mock` object in `landingContent.js` with a comment naming the source line. If the app string changes, the mock changes with it.

Every new claim gets an entry in the verified-claims comment at the top of `landingContent.js` in the same PR (that file's rule).

---

## 8. Matrix

Widths: 375, 390 (founder's phone width), 768, 1280, 1512. Themes: OS light and OS dark. The landing is always dark by design (design-system "Deliberate literals"); "light" here means a visitor whose OS prefers light, and the check is that **nothing changes** (no flipped app token, no white mock). Data axis for a marketing page = item count: 9 items (meals gated) and 10 items (meals live).

State per cell: menu closed, menu open (pointer), menu open (keyboard focus on item 1), item chosen (landed on target, heading under the nav, not hidden by it), Flow A frames 1/2/3/result, Flow B frames 1/2/3/result, reduced-motion static, paused by visitor, More rows, history row.

| | 375 | 390 | 768 | 1280 | 1512 |
|---|---|---|---|---|---|
| Menu closed | L D | L D | L D | L D | L D |
| Menu open, 9 items | L D | L D | L D | L D | L D |
| Menu open, 10 items | D | D | D | D | D |
| Item chosen (landing on target) | D | D | D | D | D |
| Flow A, each of 4 frames | D | L D | D | D | L D |
| Flow B, each of 4 frames | D | L D | D | D | L D |
| Flows, reduced motion | D | L D | D | D | L D |
| Flows, paused after step click | D | D | D | D | D |
| More rows (3 and 4) + history row | D | L D | D | D | L D |
| No horizontal scroll (scrollWidth == clientWidth) | check | check | check | check | check |

L cells exist to prove L == D; one L shot per width is enough for the states that cannot differ.

Screenshots for the design review go in `docs/features/landing-features-menu/screenshots/` with names `<part>-<state>-<width>-<theme>.png`. Required minimum set from the brief: desktop 1512 and phone 390, light and dark, menu open, each flow mid-animation, each flow reduced-motion. Status: PENDING, nothing is built yet.

---

## 9. Out of scope

- New routes or per-feature pages (later, they would help search; not this job).
- A light landing theme (open question 1).
- Animating the history import, check-ins or call prep.
- Any in-app screen, `docs/features/BACKLOG.md`.
- Scrollspy / "current section" state in the menu.
