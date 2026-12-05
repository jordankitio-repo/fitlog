# Public feature pages (ux)

Rev 1 · 2026-12-04 · Designer. Job #9, branch `feat/feature-pages` (on unmerged `feat/landing-features-menu`, #8).

Inputs read: `spec.md` rev 1 (AC numbers below are the spec's), `design.md` rev 1, `copy.md`, `team-log.md`, `docs/strategy/kahunas-review.md` "Founder answers", #8's `spec/ux/copy/design-review/build-notes`, `docs/design-system.md` (in full), the reference frames (`sheet.jpg`: form on a phone, a thin line, a check-ins inbox on a desktop), and the code behind every mock string (cited inline as file:line).

Skills: `gardnr-design` (loaded; the design system wins inside every mock). `frontend-design` and `hallmark` were not applied, for #8's reason: these pages extend the existing landing system (`.lp`, DM Sans, `--lp-*` tokens, `.lp-frame`) and start nothing new.

Founder rules, in every frame below:
- Status is plain coloured text. Never a pill, never a dot.
- Coach data in the mocks is figures and visuals. No auto-generated interpretive sentence in a data card.
- Weight change is a grey arrow and an amount, never red or green.
- Fixed sizes: the stage, both devices, the connector and the stepper never resize with content or step.
- No em dash in UI copy. No price, trial, card, "no app store", offline, push, live/instant/real time. No competitor name.

Words are marketing's (`copy.md`). This doc owns placement, length limits and every frame. Where I disagree with a word or an AC, it is in `team-log.md` (dated 2026-12-04, designer), not silently changed here.

---

## 0. What ships

| Part | Where | Notes |
|---|---|---|
| Feature page template | `/features/<slug>` × 4, `FeaturePage.jsx` (design.md §1) | same `.lp` nav and footer as the landing (`LandingChrome.jsx`) |
| Two-sided animation ("duo flow") | `DuoFlow.jsx` + `featureFrames.jsx`, lazy chunk | engine, in-view start, tap-to-pause, reduced motion and guard tests reused from #8 via `useFlowPlayer` |
| Menu links | `featureMenu` items `attention`, `checkins`, `report`, `invite` → `/features/<slug>` | other five keep anchors; off the landing they become `/#<anchor>` |

No new image, font, video, dependency, colour token or in-app change.

---

## 1. Page template

### 1.1 Order and size budget

```
NAV (landing's, sticky, opaque)                            60 desktop / ~107 phone
HERO        eyebrow · H1 (outcome) · subhead · Start free  section 1
STAGE       day label · phone ── connector ── desktop      same section as the hero
STEPPER     3 steps + result, active caption
HOW IT WORKS  H2 + 3 numbered steps                        section 2
MORE        H2 + the other three pages + See everything    section 3 (band)
FINAL       H2 + Start free (+ note)                       section 4
FOOTER (landing's)
```

The hero and the stage share one `<section>`: the visitor should see the outcome sentence and the thing proving it in one view, as in the reference.

| Section | 1512 / 1280 | 1024 | 768 | 390 / 375 |
|---|---|---|---|---|
| Hero copy (eyebrow → CTA) | ≤ 380 | ≤ 400 | ≤ 420 | ≤ 470 |
| Stage (fixed) | 484 | 484 | 916 | 740 |
| Stepper + caption (fixed) | 96 | 96 | 96 | 140 |
| How it works | ≤ 300 | ≤ 300 | ≤ 420 | ≤ 520 |
| More | ≤ 300 | ≤ 300 | ≤ 380 | ≤ 420 |
| Final CTA | ≤ 320 | ≤ 320 | ≤ 320 | ≤ 340 |
| **Page total excl. nav/footer** | **≤ 2,100** | ≤ 2,150 | ≤ 2,700 | **≤ 2,900** |

Hard budgets:
- 1512 × 982: hero copy and the **whole stage** sit above the fold (60 + 48 + ~370 + 24 gap + 484 ≈ 986, so the H1 is two lines at most there; see §1.2 sizes).
- 390 × 844: H1, subhead and Start free inside the first screen; the full stage within 1.5 screens (AC 32). Once the stage top reaches the nav, phone and desktop fit one screen together (740 ≤ 844 − 107).
- Chunk budgets are design.md's (≤ 12 KB JS gz, ≤ 4 KB CSS gz). Nothing visual here needs more.

### 1.2 Hero

```
>= 769 (centred, max 880)                     <= 768 (left aligned, 16px gutters)
        SPOT · WHO NEEDS YOU TODAY            SPOT · WHO NEEDS YOU TODAY
  Know which clients went quiet,              Know which clients
   without opening each one.                  went quiet, without
  Your client list opens sorted by who        opening each one.
  needs you first. A client with no ...       Your client list opens ...
            [ Start free ]                    [ Start free           ]  full width
```

- Eyebrow: `.lp-mono-label`, the menu group + item name (`featureMenu` group label · item name, no new copy), so the feature's name is on the page while the H1 states the outcome. ≤ 36 chars.
- H1: `.lp-h1` weight and tracking, but its own size `clamp(2.1rem, 3.6vw, 3.25rem)` (`.lp-fp-h1`), line-height 1.06, `text-wrap: balance`, max-width 880. The landing's 4.2rem would put marketing's 56-68 char outcomes on 3 lines at 1512 and 5 at 390. At this size: 2 lines at 1512/1280, ≤ 4 lines at 390. **Limit 70 chars.** One `<h1>` per page, `tabindex="-1"` (route focus target, no visible ring on programmatic focus).
- No accent span. The landing's two-tone H1 needs a split marketing did not write; one colour, `--lp-text`.
- Subhead: `.lp-subhead`, max-width 620, centred ≥ 769. **Limit 160 chars** (3 lines at 1512, ≤ 5 at 390).
- CTA: one `.lp-cta` "Start free" → `/login?mode=signup&role=coach` (`landingContent.js:345`), `cta_click { location: 'feature-<slug>' }`. No ghost CTA (one path; the founding offer lives on the landing). 48px tall, full width ≤ 480 (existing rule `landing.css:597`).
- Spacing: section top padding 48 (≥ 769) / 32 (≤ 768); eyebrow→H1 12, H1→subhead 20, subhead→CTA 28, CTA→stage 48 / 32.
- The hero copy's `lpFadeUp` entrance is reused as is (`landing.css:68-73`), so the page enters like the landing. Off under reduced motion (existing rule).

### 1.3 How it works

`<section aria-labelledby>`, H2 "How it works" (`.lp-h2`, shared key). An `<ol>` of the three steps marketing wrote in copy.md "How it works" (general, not the sample story the stepper tells).

- ≥ 1024: 3 columns, gap 32. Each item: mono numeral `01` in `--lp-muted` (0.75rem), name 1.1rem 600 `--lp-text`, text 0.95rem/1.6 `--lp-body`. No card, no border; a 1px `--lp-line` top rule over each column (the landing's row rule turned 90°).
- < 1024: one column, rows with a hairline between (none after the last, A1).
- Limits: name ≤ 40 chars, text ≤ 140 chars.
- Static text. No icons (the numbers are the sequence).

### 1.4 More ways Gardnr helps

`<section class="lp-band">`, H2 from copy.md ("More ways Gardnr helps", ≤ 36 chars).

```
>= 1024                                            < 1024
┌ icon ─────────────────┬───────────────────┬────────────────────┐   ⌘  Check-ins              ›
│ ⌘ SPOT                │ ⌘ SEE WHY          │ ⌘ SWITCH            │      Every check-in waiting...
│ Check-ins          ›  │ Weekly report   ›  │ Switch to Gardnr ›  │   ─────────────────────────
│ Every check-in ...    │ Drafted from ...   │ Paste your ...      │   ⌘  Weekly report          ›
└───────────────────────┴───────────────────┴────────────────────┘   ...
See everything ›                                                     See everything ›
```

- The other three pages in `FEATURE_SLUGS` order, never the current one (AC 5). Each is one `<a>` (whole cell is the target): menu icon (20px, `--lp-muted`, `--lp-accent` on hover/focus), mono group label, name (copy.md label, ≤ 26 chars) 1.05rem 600, one line = that item's `featureMenu.line` (≤ 46 chars, reused, no new copy), and the chevron (the one forward mark, D3/rejected pattern 3).
- ≥ 1024: 3 equal columns, padding 20 0, `--lp-line` top rule; min-height 120. < 1024: rows, min-height 72, hairline between.
- Hover: icon to accent, name to `#fff`. No background box (a link row responds with its type, D2).
- "See everything" → `/#features`: text link 0.95rem 500 `--lp-text` + chevron, 44px tall, 24 below the list.

### 1.5 Final CTA

`.lp-final` without the photo class (no extra image download for a direct visitor). H2 ≤ 40 chars, "Start free" (`cta_click { location: 'feature-<slug>-end' }`), optional note ≤ 60 chars in `.lp-final-note`. See team-log: copy.md's note says "No card", which AC 12 forbids.

---

## 2. The stage (shared by all four pages)

### 2.1 Layout by width

All sizes fixed from first paint (CLS 0). Desktop mock is drawn at **720 × 440 design px** (28 window bar + 412 app area) and only ever scaled by a fixed step; the phone is real DOM at its own size.

```
>= 1280   content 1040, stage 1040 x 484
          DAY LABEL (20)
          ┌ phone 232x460 ┐  ── 56 ──  ┌ desktop 720x440, scale 1 ─────────────────┐
          │               │ connector  │ ▢ gardnr                      SAMPLE DATA │
          │               │ (mid y)    │                                           │
          └───────────────┘            └───────────────────────────────────────────┘

1024-1279 content 944: phone 232x460 · connector 40 · desktop scale 0.88 (634x387). Group centred.

769-1023  stacked, centred: day label · phone 232x460 · vertical connector 40 · desktop scale 0.9
          (648x396). Stage 916 tall.

<= 768    stacked: day label (20) · phone 232x416 (centred) · vertical connector 24 ·
          desktop crop box, full content width x 276 (scale 0.86).
┌──────────── 358 (390) / 343 (375) ────────────┐
│            2 DAYS LATER                        │
│           ┌ phone 232x416 ┐                    │
│           │               │                    │
│           └───────┬───────┘                    │
│                   │ 24                         │
│ ┌ desktop, scale 0.86, cropped ───────────────╮│  right edge: 24px mask fade
│ │ ▢ gardnr                          SAMPLE DA ││  bottom edge: 32px mask fade
│ │ Clients                                      ││  (mask-image, never a painted
│ │ CLIENT          STATUS ▾                     ││   gradient: F8)
│ │ (GF) Gia Ferrante  4 days no log             ││
│ └──────────────────────────────────────────────┘│
└────────────────────────────────────────────────┘
```

**How the desktop shrinks on a phone.** Two moves, both compositor-only:
1. **Scale 0.86.** The mock's smallest text is 12 design px, so nothing renders below 10.3px (AC 10). At 390 the box shows 416 × 321 design px of the 720 × 440 window; at 375, 399 × 321.
2. **Crop and pan.** The box is `overflow: hidden` with the scaled mock inside. Every desktop frame declares a **focus window** (`focusX`, the left edge of the 400 design-px strip that must be readable on a phone). On a step change the mock pans with `transform: translateX(-focusX × 0.86)` (400ms `--lp-ease`) so the part that just changed is in view: the roster's Client and Status columns, a modal's body, the report editor. Frames are laid out so every changing element sits inside its 400-px strip and the top 290 design px of the app area.

`scrollWidth == clientWidth` at 375/390 because the box is the content width and clips (AC 32). No horizontal scroll, no pinch target, no text under 10px.

### 2.2 Devices

**Phone.** `.lp-dev.lp-frame` (#8's bezel, radius 34/26). Screen `--lp-app-page`. Status bar 26px: `9:41` left, `SAMPLE DATA` right (`.lp-dev-tag`, mono 11px, the #8 placement). Frames are designed for the smallest screen (214 × 380 usable), so the 232 × 460 phone only gains air at the bottom. Type: title 16/600, rows 13/500, status 12 (600 red/amber, 400 green/grey), secondary 12 `--lp-app-dim`, data numerals 14/600 tnum. Minimum 11px (status bar only).

**Desktop.** `.lp-frame` radius 14, padding 6 (the hero's coach window). Window bar 28: leaf mark 14px + "gardnr" 12/600 `--lp-text`, right `SAMPLE DATA` mono 12 `--lp-muted`. Bottom hairline `--lp-app-line`. App area `--lp-app-page`, page padding 20 24. Surfaces from the app's D0 ramp via #8's tokens: panel `--lp-app-panel` + `1px var(--lp-app-line)`, control `--lp-app-control`. One panel deep (A1). Type in design px: page title 16/600, panel heading 13/500, column head 12/500 upper 0.06em `--lp-muted`, row name 13/500, status 12 (rules as phone), data 14/600 tnum. **12px floor.**

Shared mock pieces:
- Avatar: 24px (desktop) / 30px (phone) monogram, `--lp-app-control`, initials `--lp-muted` (#8's `.lp-m-av`).
- Primary button (Submit check-in, Send to client, Accept invite): `--lp-accent` fill, `--lp-on-accent` label, radius 8, 30px (desktop `sm`) / 36px (phone). Press = `scale(0.97)` 120ms, then back.
- Action button (Nudge): #8's `.lp-m-btn` (muted at rest).
- Modal (desktop): 440 wide at x 140, `--lp-app-panel`, radius 12, scrim `rgba(0,0,0,.5)` over the app area. Opens with opacity 0→1 + translateY 8→0, 250ms.
- Toast (desktop): bottom-left of the app area, x 24, `--lp-surface` + `1px var(--lp-line-strong)`, radius 10, check icon in `--lp-accent`, 13px text. In 250ms (opacity + translateY 8→0).
- "Acting" device: the device whose frame changes this step is at opacity 1; the other sits at 0.72 (opacity transition 250ms), so the eye goes to where something happens. Both 1 at the result and under reduced motion.

### 2.3 Connector

One line between the devices: horizontal at ≥ 1024 (at the stage's vertical middle), vertical below. 2px, resting `--lp-line-strong`.

- A **crossing** is a step where something the client did reaches the coach, or the reverse. On a crossing the accent fill (`--lp-accent`) draws `scaleX` (or `scaleY`) 0→1 over 500ms from the **source** side (`transform-origin` left/right, top/bottom), holds 900ms, then fades (opacity 300ms) and resets its scale while invisible. Transform and opacity only (AC 30; #8 build-notes deviation 9).
- At the **result** it draws and stays until the loop fade.
- No arrowheads, no travelling dots, no text (copy.md: "Connector: no text").
- Direction per crossing is in each storyboard below (`→` phone to desktop, `←` desktop to phone).

Deviation from AC 6's wording, logged for the PM: on who-needs-you-today the connector does **not** draw on "2 days later" and "4 days later". Nothing is sent in those steps; the list changes because time passed. A line drawing there would show the client sending something, which is the opposite of the story. It draws on step 1 (she logs) and at the result.

### 2.4 Stepper (the flow's `<ol>`)

Under the stage. This is AC 26's step list: `<ol aria-label="Steps">`, each item a `<button>` with `aria-current="step"` when active, clicking selects that frame and stops autoplay (#8 engine `select`).

```
>= 769 (1040 or content width, 4 equal columns, 48 tall)
( 1 ) Gia logs   ( 2 ) Two days pass   ( 3 ) Four days pass   ( ✿ ) Gia is first on your list.
Caption: Nothing new from Gia. Her row says 2 days no log, in yellow.        (1 line, 26 tall)

<= 768
  (1) ── (2) ── (3) ── (✿)          four 44px circles on a hairline, evenly spread
  Two days pass                      active label, 1rem 500
  Nothing new from Gia. Her row ...  caption, 0.9rem --lp-body, fixed 3 lines (66)
```

- Number circle: #8's `.lp-flow-num` (24px visual; the button is the 44px target on phones). Active: accent border, numeral `--lp-text`. Done: check in accent. Result: the leaf glyph (#8).
- Active tint: #8's `::before` opacity tint, no edge bar.
- Label ≤ 28 chars; caption ≤ 90 chars; result label ≤ 40 chars.
- The visible caption is one element showing the active step's caption, `aria-hidden`; each button carries its caption as a visually hidden span, so a screen reader gets label + caption per step without a live region.
- `.lp-sr` summary (copy.md "Alt", ≤ 300 chars) after the list, referenced by the list's `aria-describedby` (#8 pattern).

### 2.5 The control (answers architect Q-A2)

Confirmed: **one control for the whole stage.** The stage wrapper (both devices + connector, fixed box) takes `controlProps`: `role="button"`, `tabIndex=0`, name "Pause animation" / "Play animation" (`flows.pause`/`flows.play`), Enter on keydown, Space on keyup with its keydown prevented. Tapping either device or the line toggles. Focus ring: 2px `--lp-accent`, offset 6, radius 20, around the stage box (`:focus-visible` only). Pointer cursor under `(hover: hover)`. Press: the stage does `scale(0.995)` 120ms. Two buttons with one job would be D3's "two glyphs for one action" in control form.

Inside the control nothing is focusable and everything is `aria-hidden` (AC 26).

### 2.6 Timing (shared rules)

- #8 engine unchanged: one `setTimeout` at a time; starts at ≥ 35% in view; pauses off screen and on hidden tab; visitor pause or step click holds through scroll out and back; loop = holds + 350ms stage fade to 0.35, then step 1.
- Frame change: cross-fade 250ms per device (`.lp-fr` pattern). Inner beats below are offsets from the step start, done with CSS transitions/keyframes keyed on `is-live` (#8 pattern: no extra timers).
- Row moves on the roster: rows are absolutely placed at `translateY(slot × 44px)`; a move is a 450ms transform transition (FLIP without measuring, since rows are fixed height). Status text colour changes instantly (no colour transition: #8 round 2 rule), 150ms before the move starts.
- Typing: never per character. Words or whole lines appear with an opacity stagger (#8's choice).
- Holds (`flowEngine.js` `HOLDS`, names from design.md): `attention [2600, 2800, 3000, 3000]` = 11.4s, `checkins [3000, 2800, 2800, 3000]` = 11.6s, `report [3000, 3200, 2600, 3000]` = 11.8s, `invite [3000, 2800, 2800, 3000]` = 11.6s. Each + 350 fade, inside AC 6's 10-13s.

### 2.7 Reduced motion

`prefers-reduced-motion: reduce`, read once at mount (#8): no autoplay, no transitions, no pan animation (pan jumps), no connector draw. Static state:
- both devices show the **result** frame of their side, at opacity 1;
- the connector is drawn in `--lp-accent`;
- the stepper shows 1-3 done (checks) and the result item current;
- the day label shows the result's day;
- the stage is not a control (no role, not focusable, `aria-hidden`);
- stepper buttons still switch frames instantly on click (user-triggered).

---

## 3. Storyboards

Notation: `P` phone, `D` desktop, `C` connector. Times are offsets within the step. Every string is either sample data or the app's own, with its source; the engineer copies the source line into the mock data (`// source:`), and if the app string differs at build time, **the app wins**.

### 3.1 `/features/who-needs-you-today` (holds `attention`)

Sample: Gia Ferrante (copy.md). Roster of 5, chosen so only Gia changes as days pass (everyone else logs daily or is graded on something that does not move in four days; Hugo is the standing red), which keeps the animation true.

| Slot (Day 1) | Name | Status | Tone | Source of the words |
|---|---|---|---|---|
| 1 | Hugo Bennett | 9/28 days on target | red | `attentionLevel.js:90` (compliance red, 9/28 < 3/7; logs daily, check-in reviewed, no Nudge) |
| 2 | Tom Byrne | 18/28 days on target | amber | `attentionLevel.js:91` |
| 3 | Iris Calder | Awaiting your review | amber | `attentionLevel.js:106` |
| 4 | Ava Lindqvist | Logged today | green | `attentionLevel.js:70` |
| 5 | Gia Ferrante | Logged today | green | same (her check-in is reviewed, so it never shows) |

Order follows Attention sort: by tone, then within one tone the longest silence first (`CoachDashboard.jsx:561-573`). Gia's status text stays the logging grade because it is first in the stable tie (`attentionLevel.js:120-122`).

Desktop frame (one frame, states change in place):
```
▢ gardnr                                                     SAMPLE DATA
Clients                                                     (CoachDashboard.jsx:616)
CLIENT               STATUS ▾              CHECK-IN                       (:786-796; "Status" = rosterStatus.js:30)
(HB) Hugo Bennett    9/28 days on target   Adherence 6  Energy 7   (red)
(TB) Tom Byrne       18/28 days on target  Adherence 7  Energy 6
(IC) Iris Calder     Awaiting your review  Adherence 5  Energy 4
(AL) Ava Lindqvist   Logged today          Adherence 8  Energy 8
(GF) Gia Ferrante    Logged today          Adherence 8  Energy 7          [Nudge] appears at 2+ days (nudgeReason.js:13)
cols: 200 | 170 | 190 | 112 design px, declared once (A4). Rows 44. focusX 0 on every step.
```
Check-in column: `StatCell` "Adherence"/"Energy" (`CoachDashboard.jsx:969-970`), label mono 12 over value 14 tnum. No status text there (it is not a grade column).

| Step | Day label | Phone | Connector | Desktop |
|---|---|---|---|---|
| 1 Gia logs | `DAY 1` | Today (`Log.jsx:1522`). `Breakfast` (`meals.js:5`) group arrives at +0.4s with "Greek yogurt, berries · 320 cal" (sample) by opacity + translateY 6. | `→` draws at +1.0s | Gia's status already "Logged today"; at +1.2s her row gets the #8 press tint for 300ms (it is the row that just changed). |
| 2 Two days pass | `2 DAYS LATER` | Today, empty: target glyph, "Nothing logged yet today" (`Log.jsx:2284`), "Search a food or scan a barcode." (`:2296`). | rests (nothing sent) | +0.3s Gia's status becomes "2 days no log", amber 600 (`attentionLevel.js:68`); +0.45s row moves slot 5 → 2 (top of the ambers, longest silence first, `TONE_RANK` `attentionLevel.js:57`, `CoachDashboard.jsx:561-573`); Nudge fades in on her row. |
| 3 Four days pass | `4 DAYS LATER` | Same empty Today. | rests | +0.3s "4 days no log", red 600 (`:67`, `STALE_LOG_DAYS` `:33`); +0.45s row moves slot 2 → 1 (red sorts first, `compareByAttention` `:143-149`; the red tie with Hugo is broken by silence, 4 days beats 0). |
| Result | `4 DAYS LATER` | Same. | `→` draws and stays | Gia first in red above Hugo (also red), Nudge on her row (Hugo has none). Nothing else moves. Desktop is the acting device; phone at 0.72. |

Day label: mono 12 upper, `--lp-body`, above the phone, fixed 20px row. Words are copy.md's ("Day 1", "2 days later", "4 days later"), uppercased by CSS.

Not shown, deliberately: the nudge being sent (another flow on the landing), any "alert" or "notification" to the coach (the roster is read on load; spec §6.2).

### 3.2 `/features/check-ins` (holds `checkins`)

Sample: Ava Lindqvist. Check-in day Saturday (`DEFAULT_CHECKIN_WEEKDAY = 6`, `dateHelpers.js:31`): this week Nov 28, last week Nov 21.

Phone frames (default form, `Dashboard.jsx:1358-1481`):
```
Weekly check-in                       title: cadenceLabel(1) + " check-in" (cadence.js:12, Dashboard.jsx:1362)
Adherence: how well did you          (Dashboard.jsx:1448)
follow the plan?            8/10      value tnum
━━━━━━━━━━━━━━━━━━━━━●━━━━━           slider: track --lp-app-control, fill + knob --lp-accent
Energy levels this week     7/10      (:1452)
━━━━━━━━━━━━━━━━━●━━━━━━━━━
Any obstacles or challenges?          (:1456; required to submit, Dashboard.jsx:638-639)
┌───────────────────────────┐
│ Late dinners on work nights.│       sample (the client's own words, not a data card)
└───────────────────────────┘
[       Submit check-in       ]       (:1478)
```
Obstacles is drawn instead of the optional notes field, because the app refuses to submit without it (`Dashboard.jsx:638-639`). The blocks keep the app's order and labels; notes is left out for fit.

Desktop frames:
```
D1  Check-ins to review                 (CheckinQueue.jsx:158)
    2 waiting · oldest first             (:164)
    (TB) Tom Byrne      2 days ago    ›   preview line: his note (sample)   (:187-197)
    (HB) Hugo Bennett   1 day ago     ›
    focusX 0

D2  + (AL) Ava Lindqvist  just now  ›    (relativeTime.js:19) arrives LAST: the queue is oldest first
    header becomes "3 waiting · oldest first"
    then the review modal opens (x 140, 440 wide):
    Ava Lindqvist                                  (modal title = name, CheckinQueue.jsx:258)
    WEIGHT        LOGGED      CALORIES     STEPS    (useCheckinWeekCells.js:76,80,82,86)
    141.2 lb      6/7         96%          9.4k
    ↓ 0.6         days        of target    a day    grey arrow + amount, --lp-app-dim
    Adherence 8/10     Energy level 7/10            (CheckinReview.jsx:102,106)
    OBSTACLES                                       (CheckinReview.jsx:19)
    Late dinners on work nights.
    [Mark reviewed]                                 (:146)
    focusX 140

D3  Compare check-ins                               (CheckinCompare.jsx:84)
    Before  Nov 21 ▾      After  Nov 28 ▾          (:88-89)
                    NOV 21        NOV 28
    Adherence       6/10          8/10              ratings rows, strong (:54)
    Energy          5/10          7/10
    Weight          141.8 lb      141.2 lb          period cells (:57), no arrow, no colour
    Logged          4/7           6/7
    Calories        81%           96%
    Steps           6.1k          9.4k
    focusX 140. Label col 120, before 120, after 120 (A4).
```
Compare is reached from the client record (`ClientView.jsx:4034`), not from the queue; the mock goes straight to the Compare modal and the stepper caption says where it lives (copy.md step 3). No grade colours anywhere in D2/D3 (`CheckinWeek.jsx:9-12`: "Neutral throughout").

| Step | Phone | Connector | Desktop |
|---|---|---|---|
| 1 Client fills it in | Form; at +0.3s the adherence knob slides 5→8 (translateX, value text swaps at the end), +1.0s energy 4→7, +1.6s the obstacles line fades in. | rests | D1, at 0.72. |
| 2 She submits | +0.2s "Submit check-in" presses; +0.5s it is replaced by "✓ Check-in submitted successfully." (`Dashboard.jsx:1481`). | `→` at +0.6s | +1.0s Ava's row fades/slides in at the bottom, count becomes 3; +1.8s modal opens (D2). |
| 3 Compare with the last one | holds the success line, 0.72 | rests | D3: the modal content cross-fades to Compare; rows appear 80ms apart. |
| Result | holds | `→` draws and stays | D3 held. |

Result label (marketing's "Reviewed in one queue.") does not match a frame that shows Compare; logged to marketing.

### 3.3 `/features/weekly-report` (holds `report`)

Sample: Tom Byrne, coach Alex Rivera (#8's sample coach). Week Nov 23-29.

Phone, step 1 (a week of logs): Today (`Log.jsx:1522`); the day label ticks `MON` → `SUN` (7 ticks, 380ms each, from +0.2s). With each tick one entry appears (opacity + translateY 6), and older ones stay, so the screen fills:
```
Today
Breakfast   Oats, banana · 410 cal          (meals.js:5 + sample)
Lunch       Chicken rice bowl · 620 cal     (meals.js label + sample)
Dinner      Salmon, potatoes · 680 cal
Weight      182.4 lb  ↓ 0.8                 grey arrow + amount
Steps       8,214
Walking     30 min
```
Labels ("Breakfast", "Lunch", "Dinner", "Weight", "Steps") are app labels; engineer copies each from source (`meals.js`, Log/Today panel) with its line. "Walking 30 min" is sample (a cardio entry).

Desktop frames (Tom's record, `ClientView`):
```
D1  ‹ Clients
    Tom Byrne                         left col 440: record head
    18/28 days on target  (amber)     right col 236: the two tools, stacked
    LAST LOGGED  COMPLIANCE  WEIGHT   ┌ (report glyph, accent #34d399 per GW_TOOLS) ┐
    Today        18/28       182.4 lb │ Weekly report                               │ (ClientView.jsx:124)
                             ↓ 0.8    │ Draft to review, then send                  │ (:124)
                                      ├ (prep glyph, violet)                         ┤
                                      │ Meeting prep                                 │ (:118)
                                      │ Private brief before a call                  │ (:118)
                                      └──────────────────────────────────────────────┘
    focusX 0 (step 1); focusX 280 when the tile presses (step 2, +0.2s)

D2  Weekly report panel (left col 440, replaces the record head):
    "Drafting report…" (:124) with the tile's glyph, 0.9s; then:
    Subject [ Weekend held, steps up            ]   (label "Subject" :3279; value sample)
    As Tom will see it                               (:3298, "As {clientFirstName} will see it")
    Read-only view: neutral bars grouped under the section names
    (Overall Assessment, Nutrition Highlights, Weight Trend; weekly-report/index.ts:131).
    [Send to client] [Edit] [Discard]                (:3309-3311)
    focusX 0

D3  Edit pressed: the toggle label flips to "Preview" (:3310) and the draft becomes a
    bordered text box (Textarea, ClientView.jsx:3290-3296). Drawn as a box holding the
    neutral bars, with the coach's line replacing the first bar word by word (80ms apart):
    ┌────────────────────────────────────────────┐
    │ Proud of how you handled Saturday.         │  (sample; the coach's words)
    │ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬                    │
    │ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬                             │
    │ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬                         │
    └────────────────────────────────────────────┘
    [Send to client] [Preview] [Discard]             (Send is present in both modes, :3309)
    No "##" markdown shown anywhere.
    +2.0s "Send to client" presses; +2.2s toast "Report sent to client." (:1798)
```
The draft body is drawn as neutral lines (`--lp-app-line` bars, 8px tall, radius 4), never as model prose. Two reasons: no auto-written sentence appears in a coach mock (founder rule), and the page must not show text it would be claiming the model wrote. The section names are real (they are the prompt's), and the only sentence on screen is the coach's edit, which is the point of the page.

Phone, result: client's Reports (`Coach.jsx:532` title "Reports", back "‹ Coach"):
```
‹ Coach
Reports
Weekend held, steps up      just now      (Reports.jsx:49-50, relativeTime.js:19)
Unread                                    (:53) grey, plain text
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬                         lead line, neutral bar
```

| Step | Phone | Connector | Desktop |
|---|---|---|---|
| 1 A week of logs | the week fills (above) | rests | D1 at 0.72 |
| 2 Open Weekly report | holds Sunday, 0.72 | `→` at +0.3s (the week feeds the draft) | +0.2s tile presses, pan to it (phone width only), +0.4s "Drafting report…", +1.3s draft panel (D2) |
| 3 Edit and send | holds, 0.72 | rests | D3 edit, send, toast |
| Result | Reports row arrives (opacity + translateY 6) | `←` draws and stays | toast held |

The result's phone side is mine, not copy.md's (copy.md ends on the toast). It is true (a sent report is a row in the client's Reports, `ClientView.jsx:1790-1798` insert, `Reports.jsx:35-60`) and it is the two-sided payoff the founder asked for. It makes no email claim. Logged for marketing to add to the Alt text.

### 3.4 `/features/switch` (holds `invite`)

Sample: Sam Ortiz and Priya Nair (copy.md), coach Alex Rivera. Existing roster behind: Tom Byrne (amber, "18/28 days on target"), Ava Lindqvist and Hugo Bennett (green, "Logged today").

Desktop frames:
```
D1  Clients roster behind, dimmed by the modal scrim. Modal (x 140, 440):
    Invite a list                                    (InviteListSheet.jsx:149)
    ┌ textarea, mono 12 ───────────────────────┐
    │ name,email,calories,protein,carbs,fat    │     header row (#8 build-notes deviation 5)
    │ Sam Ortiz,sam@example.com,2000,150,200,60│
    │ Priya Nair,priya@example.com,1800,140,…  │     clipped, never wraps mid-number
    └──────────────────────────────────────────┘
    [Check list]                                     (:177)
    → swaps in place to:
    Check the list                                   (:149)
    2 ready                                          (:185)
    Sam Ortiz     2,000 cal · 150 P · 200 C · 60 F  (planSummary format, inviteList.js:103-114)
    Priya Nair    1,800 cal · 140 P · 180 C · 55 F
    [Send 2 invites]                                 (:211)
    focusX 140

D2  Invites sent                                     (:150)
    2 invites emailed.                               (:228)
    The targets you gave are set the moment each client accepts.   (:237)
    → +1.4s modal closes; roster shows:
    Clients
    (TB) Tom Byrne      18/28 days on target  (amber)
    (AL) Ava Lindqvist  Logged today
    (HB) Hugo Bennett   Logged today
    NOT JOINED YET · 2                               (CoachDashboard.jsx:1105-1106)
    Sam Ortiz     Invited Dec 4 · Targets set · sam@example.com     (:1112, :1131)
    Priya Nair    Invited Dec 4 · Targets set · priya@example.com
    focusX 0

D3  Sam leaves "Not joined yet" (opacity out, 250ms; header count → 1) and her row
    enters the roster at slot 1 (grey "setup" ranks above amber, attentionLevel.js:57):
    (SO) Sam Ortiz      Joined today       grey, weight 400 (firstWeekCopy.js:7 "Joined ${day}",
                                           formatJoinDay "today", firstWeek.js:85; attentionLevel.js:64)
    No Nudge on her row (in grace, nudgeReason.js:13). No compliance figure.
```

Phone frames:
```
P1  (step 1: an inbox-less wait) a dim lock-screen style frame: the phone's status bar
    and the Gardnr leaf mark centred at 0.4 opacity. No fake email client: we do not
    draw a mail app, and the invite email's subject is not shown.

P2  Join (Join.jsx:255-322):
    (leaf logo 40)
    Alex Rivera invited you to Gardnr               (:263)
    [ Sam Ortiz                       ]             field, placeholder "Your full name" (:311)
    [         Accept invite           ]             (:321)
    The line under the H1 (:266-267) is not drawn: it carries an em dash and a price-
    adjacent "free for you", both off limits on these pages.

P3  Today (Log.jsx:1522), targets set, nothing logged yet (grace):
    Today
    Calories       0 / 2,000                        TargetBar rows (#8 SwitchResult layout,
    Protein        0 / 150 g                         labels ClientView.jsx:3350-3353),
    Carbs          0 / 200 g                         empty fills, the target notch visible,
    Fat            0 / 60 g                          numbers neutral, no grade colour
    Nothing logged yet today                        (Log.jsx:2284)
```

| Step | Phone | Connector | Desktop |
|---|---|---|---|
| 1 Paste and send | P1 at 0.72 | `←` at +2.6s (after "Send 2 invites" presses at +2.4s) | D1: lines arrive 300ms apart from +0.2s; "Check list" presses +1.2s; review rows +1.4s (150ms apart); "Send 2 invites" presses +2.4s |
| 2 Client accepts | P2: name field fills (opacity) +0.4s, "Accept invite" presses +1.8s | rests | D2: "Invites sent" at 0; modal closes +1.4s; Not joined yet list |
| 3 Sam arrives set up | P3 cross-fades in at 0 | `→` at +0.2s | D3 at +0.5s |
| Result | P3 held | `→` draws and stays | D3 held |

Never on this page: "graded", a grade colour on Sam's row or bars, a compliance figure, a percent on target (spec §6.5, AC 14).

---

## 4. Menu linking

| Item | Href on the landing | Href on a feature page | Behaviour |
|---|---|---|---|
| Who needs you today | `/features/who-needs-you-today` | same | SPA navigate, scroll to top, focus the page H1 |
| Check-ins | `/features/check-ins` | same | same |
| Weekly report | `/features/weekly-report` | same | same |
| Invite your whole list | `/features/switch` | same | same |
| The other five | `#f-*` / `#how` (unchanged) | `/#f-*` / `/#how` | navigate to `/`, Landing scrolls to the anchor (instant under reduced motion) and focuses its heading (design.md §1) |
| Nav "Founding coaches", "FAQ"; footer "Features" | `#founding`, `#faq`, `#features` | `/#founding`, `/#faq`, `/#features` | same as above |

- **Current page:** on `/features/check-ins` the Check-ins item carries `aria-current="page"`; its icon is `--lp-accent` and its name `--lp-text` at rest (no tint box, no edge bar, no dot). Choosing it closes the menu and scrolls to the top.
- Choosing any page item closes the menu first (no panel left open over a new page), then navigates. Focus lands on the new H1 (`tabindex="-1"`), which is how a screen reader learns the page changed.
- Real `href`s everywhere, so middle-click, long-press and copy link work.
- Menu panel, sizes and keyboard model are #8's, unchanged.

---

## 5. States

| State | What shows |
|---|---|
| First paint, direct visit | Served HTML with the page's head (design.md §2); the lazy chunk is `modulepreload`ed, so nav, hero and the stage box render together. The stage is in its fixed box from the first frame (step 1, static). No skeleton, no spinner. |
| Chunk still loading (slow 3G, preload missed) | Suspense fallback = an empty `.lp` at `min-height: 100vh` on `--lp-bg`. No spinner and no partial layout, so nothing shifts when it lands. |
| Chunk failed (deploy skew) | The app's existing error handling; the page must not be a blank white screen. Engineer confirms which fallback renders and records it in build-notes. |
| Animation idle (below 35% in view) | Step 1 frames, static, stepper on 1. |
| Playing | §3 storyboards, looping. |
| Paused by the visitor (tap/Enter/Space) | Frozen on the current step; name flips to "Play animation". No visible label (founder, #8). Holds through scrolling away and back. |
| Step chosen in the stepper | That step's frames on both devices (pan included), autoplay stopped for this page view, the stage control offers Play. |
| Off screen / tab hidden | Timer cleared; resumes at the same step. |
| Loop reset | Stage fades to 0.35 (350ms), step 1. |
| Reduced motion | §2.7. |
| Signed-in coach opens a DM link | Same page, same nav, no app NavBar (design.md, `isFeaturePage`). "Sign in" leads into the app as usual. |
| Unknown slug `/features/x` | Redirect to `/` before any chunk loads (AC 2). No empty template. |
| Trailing slash `/features/x/` | Renders the page; head corrected client-side (architect Q-A3). Nothing visual differs. |
| Arriving from the menu (SPA) | Top of page, H1 focused, title updated (AC 20). |
| Back to the landing | Landing restores its head; scroll position is the browser's. |
| Returning visitor | Nothing remembered. Menu closed, animation from step 1. No storage. |
| Empty / none data | Not applicable: every mock is fixed sample data with a "Sample data" tag on each device. |

---

## 6. Accessibility

**Landmarks and headings.** `nav` (landing's), `main` wrapping hero through final, `footer`. Headings: one `h1` (hero), then `h2` How it works, `h2` More ways Gardnr helps, `h2` final. The stage has no heading of its own (it belongs to the hero section).

**Focus order.** Brand · Features button · (menu items when open) · Founding coaches · FAQ · Sign in · Start free (nav) · Start free (hero) · **stage control** · stepper 1 · 2 · 3 · result · the three page links · See everything · Start free (final) · footer links. Nothing inside the stage is focusable.

**Keyboard.** Stage: Enter / Space toggles (Space on keyup, no page scroll). Stepper: Tab between steps, Enter / Space selects. Menu: #8's model. Every focusable has a 2px `--lp-accent` `:focus-visible` ring.

**Screen readers.**
- Stage: `role="button"`, name "Pause animation" / "Play animation" (state is in the name, no `aria-pressed`, #8 deviation 13). Device screens, connector and day label `aria-hidden`.
- Stepper: `<ol aria-label="Steps" aria-describedby={summaryId}>`, buttons with label + visually hidden caption, `aria-current="step"`.
- Summary: `.lp-sr`, copy.md "Alt", ≤ 300 chars, ends "Sample data."
- More links: accessible name = the page name; the one-liner is in the link text after it; icons `aria-hidden`.
- Route change: focus to the `h1` (`tabindex="-1"`).

**Contrast** (on `--lp-bg` #070908 / `--lp-surface` #0e110f / mock `--lp-app-panel` #141414; #8's measured values): `--lp-text` 17.2:1, `--lp-body` 8.2:1, `--lp-muted` 5.0:1 (4.8:1 on #141414), `--lp-red` 6.7:1, `--lp-amber` 11.0:1, `--lp-green` 9.6:1, accent ring 8.3:1 (non-text 3:1 floor), `--lp-on-accent` on `--lp-accent` 7.9:1. The desktop mock at scale 0.86 keeps the same colours; its smallest text (12 design px → 10.3px) is decorative (`aria-hidden`) but still ≥ 4.5:1. The inactive device at 0.72 opacity: `--lp-body` text drops to ~5.6:1 and `--lp-muted` to ~3.4:1; acceptable only because the mock is `aria-hidden` and the same frame returns to full opacity; nothing a visitor needs is only on the dimmed device.

**Touch.** Every control ≥ 44px at 375/390: stage (the whole box), stepper circles 44, More links ≥ 72 tall, See everything 44, CTAs 48.

**Motion.** All motion ≤ 600ms except holds; nothing flashes; no parallax. WCAG 2.2.2 is met by the stage control and by the stepper. Reduced motion per §2.7.

---

## 7. Copy slots (marketing owns the words; limits are mine)

Keys in `featurePagesContent.js` (design.md §1), per slug unless marked shared:

| Key | Where | Limit | copy.md today |
|---|---|---|---|
| `meta.title` | `<title>`, og/twitter title | ≤ 60, ends "Gardnr" (architect) | ok; switch title format differs, see team-log |
| `meta.description` | meta, og/twitter | 70-160 | ok |
| `hero.h1` | H1 | ≤ 70 | 56-68, ok |
| `hero.subhead` | under H1 | ≤ 160 | ok |
| `flow.steps[i].name` | stepper label | ≤ 28 | ok |
| `flow.steps[i].caption` | stepper caption | ≤ 90 | ok |
| `flow.result.label` | stepper result item | ≤ 40 | check-ins needs a new one (team-log) |
| `flow.dayLabels[i]` | above the phone (who-needs, weekly-report) | ≤ 14 | ok; weekly-report uses weekday abbreviations (sample) |
| `flow.srSummary` | `.lp-sr` | ≤ 300 | ok; weekly-report should add the client side |
| `how[i].name` / `.text` | How it works | ≤ 40 / ≤ 140 | ok |
| shared `howH2` | | ≤ 24 | "How it works" |
| shared `moreH2` / `seeAll` | More | ≤ 36 / ≤ 24 | ok |
| `moreLabel` | the page's name in other pages' More | ≤ 26 | ok |
| shared `final.h2` / `final.cta` / `final.note` | Final | ≤ 40 / ≤ 20 / ≤ 60 | note conflicts with AC 12 |
| shared `pause` / `play` / `sample` | | reuse `flows.*` | ok |
| eyebrow | hero | from `featureMenu`, no new key | |
| `mock.*` | inside the devices | app strings verbatim with `// source:`; sample data free | §3 |

---

## 8. Matrix

Widths: **375, 390, 768, 1024, 1280, 1512.** Theme: the landing is always dark, so "L" is a visitor whose OS prefers light; the check is that nothing changes (no `var(--color-*)` in any new file; #8 grep test extended to `featurePage.css` and `featureFrames.jsx`). Data axis for a marketing page: the mocks are fixed sample data, so the axis that can break layout is **copy length**: "short" = shortest current strings, "limit" = every slot filled to its §7 limit (a test fixture). "One / many" maps to the More list (always 3) and the roster rows (fixed 5).

States per page (× 4 pages): S1 hero first screen, S2 stage step 1, S3 step 2 (`mid`), S4 step 3, S5 result, S6 reduced motion, S7 paused, S8 stage focused (keyboard), S9 menu open with current item, S10 More + final + footer, S11 copy at limit.

| State | 375 | 390 | 768 | 1024 | 1280 | 1512 |
|---|---|---|---|---|---|---|
| S1 hero first screen | D | L D | D | D | D | L D |
| S2-S5 each step | D | D | D | D | D | D |
| S6 reduced motion | D | L D | D | D | D | L D |
| S7 paused, S8 focus ring | | D | | | | D |
| S9 menu open, current item | D | D | D | | D | D |
| S10 lower page | D | D | D | D | D | D |
| S11 copy at limit (hero, stepper, More) | D | D | D | D | D | D |
| `scrollWidth == clientWidth` (menu open and closed, stage on screen) | check | check | check | check | check | check |
| Desktop mock text ≥ 10px rendered | check | check | check | check | | |
| CLS 0.00 over a full loop | check | check | | | | check |

**Required screenshots** (spec AC 33, into `screenshots/<slug>-<state>-<width>.png`): `mid`, `result`, `reduced` at 1512 and 390 for each page (24). I will additionally ask for, and review against: 768 `mid` for each page (stacked layout with the scale-0.9 desktop), 1024 `mid` for one page (the scale-0.88 side-by-side), 375 `mid` for who-needs-you-today (the narrowest crop), and 390 `menu-open` on one feature page (current item). The L cells need one shot per width (byte-identical to D, as #8 proved).

Design review (`design-review.md`) will be PASS/FAIL per row above with file:line or screenshot evidence once the build exists.

---

## 9. Out of scope

- A `/features` hub, pages for the other five items, per-page OG images, FAQ blocks (spec §5).
- Any in-app screen, `docs/features/BACKLOG.md`.
- Changing #8's landing flows (FlowDemo markup and class names stay byte-identical; design.md).
- A light theme.
