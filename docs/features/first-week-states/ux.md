# First-week states: UX

Rev 1.1 · 2026-12-04 · Product designer (rev 1.1: targets-sentence wording aligned to PM ruling A2; `First check-in due` tomorrow rule accepted).

Rev 1 · 2026-12-04 · Product designer. Built from `spec.md` (30 AC), `team-log.md` (PM handoff + Q1-Q6), `research/verdict.md` and `research/designer.md`. Code references checked on `feat/first-week-states` (base c6e72f4). Governing system: `docs/design-system.md` (rule numbers below, e.g. B1, C1, D3, F7, refer to it). `design.md` and `copy.md` did not exist when this was written; where a rule is the architect's, this doc says what the screen needs and leaves the how to them.

Every user-facing string here is a placeholder in `code` with a copy key (§8). Marketing writes the words in `copy.md` inside the limits in §8. I own placement, tone, size and length.

This feature adds **no new surface, no new colour, no new control and no new component**. Every state below is an existing text slot showing a truer value, plus two muted lines on the client side.

---

## 0. Decisions this doc makes (designer calls)

| # | Decision | Why |
|---|---|---|
| U1 | **Grace reads in the existing grey `setup` tone**: `--color-muted`, `--weight-normal`, same size and slot as every other status (`STATUS_TONES.setup`, `CoachDashboard.jsx:56`). Not amber, not green, not a new "New" colour. | B1: grey is the absence of a grade. A client with no log yet has nothing to grade. Green would claim they are fine; amber would claim they are slipping. Q1 (grey, counted under Needs attention) is accepted. |
| U2 | **The surfaced fix sits on a second line of the Attention cell, under the lead grade.** Line 1 is the lead grade, unchanged in text and tone. Line 2 is the fix as the existing `ds-fixbtn` (desktop) or muted text inside the row link (phone). The fix never replaces the lead. | The lead says what is true; the fix says what to do. Putting them on one line with a middot truncates at the 160px column minimum (A4 fixed widths, `CoachDashboard.jsx:782`) and makes one row read as two facts of equal weight. A second line already has precedent in this exact cell (the desktop `Locked` line, `:937`). |
| U3 | **The fix line shows only on the Attention lens**, and only when the lead grade is not itself the fix (no "No targets set ›" twice). The other lenses report one dimension each and stay one line (C3). | A lens is one question. Compliance already shows "No targets set ›" as its own lead. |
| U4 | **ClientView header status takes its colour from `tone`, not `level`.** Today `level` folds `setup` into `yellow`, so "No targets set" alone reads amber in the header (`ClientView.jsx:2862`). With grace that would paint "Joined Tue" amber. Setup → `--color-muted`, `--weight-normal`. | B1 again, and the roster already colours by tone. One grey for one meaning across roster and record. |
| U5 | **Pre-first check-in is grey everywhere the coach sees check-in state**: roster Check-in lens, side panel card, rail meta, section badge, phone destination value and the section's empty line. Not only the panel (AC 18). | A grey panel beside an amber "Due" on the rail at 1280 is the same false alarm in a different place. One state, every slot that renders it. |
| U6 | **Client Today check-in row sits directly under the TodayPanel**, above Workouts, only while a check-in is due **and the day being viewed is today**. Plain text on the page ground with a chevron; no card, no tint, no icon. | Today is today vs goals; a check-in due today is today's one other obligation, so it goes next to the goals, above the fold at 375. A card or a Notice would add a surface for a one-line pointer (A1) and stack on the client's first screen (verdict "What to avoid"). Past days owe nothing. |
| U7 | **The Mark-day-complete hint is a caption under the button**, `--text-xs` muted, wired to the button with `aria-describedby`. No dismiss control: it goes away by being used. | A dismiss "x" is a second control for a one-line hint and a stored flag the spec forbids (AC 24). |
| U8 | **No transitions or entrance motion on any new state.** Text swaps in place. | These are state corrections, not events. Nothing here should draw the eye by moving. |
| U9 | **Fail toward today's behaviour, except on claims.** If the join timestamp or check-in schedule can't be read, the coach sees today's grades (no grace, no "First check-in due"). If targets or `day_complete` can't be read, the client sees the neutral targets line and no hint. | A missing grace costs one false grey-to-red; a false "your coach set your targets" is a lie to the client. Claims fail closed. |

---

## 1. Flows

### 1a. Coach: first client joins (desktop, primary)

| Step | Where | What the coach sees |
|---|---|---|
| Entry | Client accepts the invite. Coach opens or refreshes Clients (`/`). | Setup card (first-run guidance) says the client joined. Roster row: name, **grey `Joined today`**, second line **`No targets set ›`** (`ds-fixbtn`). No Nudge. Check-in column `—`. Tiles: At risk 0, Needs attention 1. |
| 2 | Clicks `No targets set ›`. | Opens `/client/:id?focus=targets` (existing destination). |
| 3 | Saves targets. Back to Clients. | Row reads grey `Joined today` on one line. No fix line, no Nudge. |
| Done | Client logs a first meal. | Row reads green `Logged today`. Grace is over by the first own log, not by the clock. |
| Returning, 48h, no log | Coach opens Clients on day 3. | Red `Never logged` (semibold), and if targets are still unset, `No targets set ›` on line 2. Nudge appears (log). At risk counts them. Today's behaviour, now with the fix visible. |
| Returning, first check-in passes | Day after the first due day, nothing submitted. | Check-in lens red `No check-in`; Attention may lead with it. Panel card amber "Due this period" text returns (today's behaviour). |

### 1b. Coach: reading the client record in week one (desktop 1512, panel present)

| Step | What the coach sees |
|---|---|
| Entry | Clicks the row or name. |
| Panel card 1 | Big figure `No targets set` muted + `Set targets ›` (existing, `ClientView.jsx:2991`). Logging line below it: grey `Joined Tue` (not red, not "Never logged"). No Nudge button. |
| Panel card 2 (Check-in) | Label `Check-in`, text grey `First check-in due Sun`. Action: `Request check-in` (existing muted button; requesting early is the coach's call). |
| Done | Coach has seen when the first check-in falls and set targets. No alarm anywhere on the page. |

At 1024-1439 (rail, no panel) the same facts sit in the header status (`Joined Tue · No targets set`, grey) and the Check-in section (no `Due` badge, body line `First check-in due Sun`). Below 1024 the phone destination list shows the check-in value `Due Sun`, grey.

### 1c. Coach: phone (375, compact roster ≤900px)

Entry and done moments as 1a. The row is one link: name, grey `Joined today`, second line muted `No targets set` (no chevron, the row is the target, F7). Tapping the row opens `/client/:id?focus=targets` (the existing `status.fix` URL, `CoachDashboard.jsx:811`).

### 1d. Client: week one (phone, primary)

| Step | Where | What the client sees |
|---|---|---|
| Entry | Finishes onboarding, lands on Today (`resolveClientLanding`). | Today as now. No check-in row (not in a due window yet, or joined inside one: Q3 moves their first to next period). |
| 2 | Opens Progress before logging. | Empty-account card. Its line says the coach set targets **only** if the targets were written by the coach (latest `target_versions.set_by` ≠ client, falling back to `targets.updated_by` when no version row exists; PM ruling A2). Otherwise the neutral variant for "no targets" or "your own starting targets" (Q2). |
| 3 | Logs a first meal on Today. | `Mark day complete` appears at the end of the meals card (existing). Under it, one muted caption: `{Coach} sees when you mark your day complete.` |
| 4 | Taps `Mark day complete`. | Button turns to the complete state (existing). The caption is gone, now and on every later day. |
| 5 | First due window opens (last 3 days of the first period). | Under the TodayPanel: muted row `Weekly check-in due Sun ›`. |
| Done | Taps the row → Progress, check-in section focused (`/?focus=checkin`, existing). Submits. | Back on Today, the row is gone until the next due window. |
| Returning | Undoes their only completed day (Q6). | Caption comes back. Accepted. |

---

## 2. Coach: roster row (CoachDashboard)

### Layout, desktop (>900px, Attention lens)

Grid unchanged: `minmax(160px, 280px) minmax(160px, 1fr) 176px 212px` (`CoachDashboard.jsx:782`, `:883`). Only the second cell changes.

```
 Client                  Status ▾                     Check-in           
 (A) Maya Ortiz          Joined today                 —                  [✉] [⋯] ›
                         No targets set ›
 (A) Leo Park            Never logged                 —        [Nudge]   [✉] [⋯] ›
                         No targets set ›
 (A) Ana Reyes           Joined Tue                   —                  [✉] [⋯] ›
 (A) Sam Hill            Logged today                 Adherence 8 Energy 7  [✉] [⋯] ›
```

Status cell, top to bottom (flex column, `gap: var(--space-2)`, `minWidth: 0`, existing):
1. **Lead grade.** Existing span: `--text-sm`; tone from `STATUS_TONES[tone]`; `--weight-semibold` for red/yellow, `--weight-normal` for green/setup/paused; one line, ellipsis. If the lead grade itself carries the fix, it renders as `ds-fixbtn` exactly as today and there is no line 2.
2. **Fix line** (new, only when `status.fix` exists and the lead is a different grade): the existing `ds-fixbtn` (`index.css:385`), text = the fix grade's own text (`No targets set`) + `<Icon name="right" size={12} strokeWidth={2.5} />`. Click → `/client/:id?focus={fix}`. `--text-sm`, weight 500 (class value), `--color-faint` → `--color-text-dim` hover → `--color-text` held. `justify-self: start; width: fit-content` (A4).
3. **Locked line** (existing, `:937`), only when the lead is not already `Locked`.

The native `title` on the cell (`:911`) stays as is for this feature (C11 is a follow-on; not making it worse).

### Layout, phone and tablet (≤900px, `rost-m`)

```
 (A)  Maya Ortiz                       ⋯
      Joined today
      No targets set
```
- Line 1 name (existing `rost-m-name`).
- Line 2 lead grade (existing `rost-m-state`, tone + weight as desktop).
- Line 3 **fix text** (new span `rost-m-fix`, inside the link): `--text-sm`, `--color-muted`, `--weight-normal`, one line, ellipsis. No chevron: the whole row is the link and already carries `?focus={fix}` (F7, `:811`).
- Nudge: absent in grace (no reason). Post-grace `Never logged` gets the Nudge as today, in `rost-m-tail`.

### Lenses

| Lens (header) | Grace client | Pre-first check-in client |
|---|---|---|
| Attention (`Status`) | Lead `Joined {day}` grey; fix line if targets missing | Check-in is not a reason; lead comes from logging/compliance |
| Last logged | `Joined {day}` grey, one line | (logging as usual) |
| Compliance | `No targets set ›` (existing) or `Nothing logged` grey (existing) | unchanged |
| Check-in | `First check-in due {day}` grey, one line | `First check-in due {day}` grey, one line |

Sort: grace and pre-first both use tone `setup` (rank 1, `TONE_RANK`), so they sort under reds and above yellows, as "No targets set" does today. Worst/best toggle unchanged.

### Tiles and counts (`RosterBanner`, `CoachDashboard.jsx:70`)

| Tile | Grace client |
|---|---|
| At risk | not counted |
| Needs attention | counted (grey `setup` folds into the yellow level, Q1) |
| On track | not counted |
| Checked in this week | counted in the denominator today; see team-log open question D1 |

No new tile, no new filter, no new colour. Tile tone does not change with what is inside it (B3).

### Size budget (roster)

| Item | Today | Budget |
|---|---|---|
| Desktop row height, one-line status | 62px (16px padding ×2 + 30px avatar) | unchanged |
| Desktop row height with fix line | n/a | ≤ 82px (+ 18px line + 2px gap). Rows with a Locked line already grow the same way. |
| Desktop row, fix line + Locked line | n/a | ≤ 98px. Rare (locked implies post-grace). |
| Status column width | `minmax(160px, 1fr)` | unchanged. No column may resize per row (A4). |
| Phone row height with fix line | ~66px | ≤ 86px |
| Phone row inner text width at 375 | 375 − 32 gutter − 34 avatar − 12 gap − tail | `Joined yesterday` and `No targets set` must fit one line each with the ⋯ alone in the tail; with Nudge (post-grace) they may ellipsize, never wrap |
| New bordered surfaces | — | 0 |

### States (roster)

| State | Desktop | Phone |
|---|---|---|
| Loading | Existing skeleton rows; nothing new | same |
| Empty roster (no clients) | Setup card (first-run guidance). Nothing in this doc renders. | same |
| Grace, no targets | `Joined {day}` grey + `No targets set ›` line 2. No Nudge. | `Joined {day}` + `No targets set` muted line 3, row link → targets |
| Grace, targets set | `Joined {day}` grey, one line. No Nudge. | same, one status line |
| Grace, paused | `Paused until {date}` (paused wins, existing). No fix line: paused clients are not graded. | same |
| Post-grace, never logged, no targets | `Never logged` red semibold + `No targets set ›` line 2 + Nudge | red line 2 + muted line 3 + Nudge in tail |
| Logged, no targets (any week) | Lead is whichever grade ranks worst; if the lead is not "No targets set", the fix line shows | same |
| Pre-first check-in, logging fine, targets set | `Logged today` green (check-in no longer drags them to red) | same |
| After first due day, nothing in | Check-in red `No check-in` as today; check-in Nudge as today | same |
| Grades unavailable (stats failed) | Existing `—` setup cell | same |
| Join timestamp missing | Today's grading (U9) | same |

---

## 3. Coach: client record (ClientView)

### Where each fact renders, by width

| Width | Status / logging | Check-in |
|---|---|---|
| ≥1440 (1512) | Side panel card 1 logging line (`:2996`); header drops status while the panel shows (existing) | Side panel card 2 (`:3033`); rail meta off (existing) |
| 1024-1439 (1280) | Header status (`cv-head-status`, `:2878`) | Rail meta + Check-in section header badge + section body |
| <1024 (768, 375) | Header status | Phone destination value (`:2334`) + section body |

### Side panel (≥1440, fixed size, 320px column, `index.css:2199`)

```
┌ cvp-card ─────────────────────┐
│ No targets set                │  cvp-big, muted, --text-lg (existing)
│ Set targets ›                 │  cvp-link (existing)
│ Joined Tue                    │  cvp-line, --color-muted, weight normal  ← new value
└───────────────────────────────┘
┌ cvp-card ─────────────────────┐
│ Check-in                      │  cvp-label (existing)
│ First check-in due Sun        │  cvp-text, --color-muted, weight normal  ← new value
│ [ Request check-in          ] │  existing muted Button, full width
└───────────────────────────────┘
```
- Logging line in grace: `--color-muted`, `--weight-normal` (today non-green lines get `--weight-medium`; setup must not). Today `TONE_COLOR` has no `setup` entry (`:2957`); the line must map `setup` → `--color-muted` explicitly, not inherit.
- No Nudge button in either card during grace or pre-first check-in.
- Panel stays **fixed size**: both values replace existing one-line text, so neither card gets taller. `First check-in due Dec 20` (worst case) ≈ 170px at `--text-sm` inside the 280px content width: one line.

### Header status (<1440)

- Text: `reasons.join(' · ')` (existing). Grace + no targets + pre-first: `Joined Tue · No targets set`. Grace + targets: `Joined Tue`.
- Colour by tone (U4): `setup` → `--color-muted`, `--weight-normal`; red/yellow/green as today.
- No `Nudge to log` button in the header during grace.

### Check-in section and rail (<1440)

- Rail meta for `checkIn` (`:2512`): **none** while pre-first (not the amber `Due`).
- Section header badge: none while pre-first.
- Section body (`CheckinReview` empty branch, `CheckinReview.jsx:51`): `First check-in due {day}` in place of "No check-in submitted yet.", same style (`--text-base`, muted). Needs a prop from ClientView; `CheckinReview` must not compute the rule itself.
- Phone destination value (`:2334`): `Due {day}` (short key) grey, in place of `None yet`.

### States (record)

| State | Panel (≥1440) | Header / sections (<1440) |
|---|---|---|
| Loading | Existing panel skeleton/blank; logging line and check-in text not rendered until stats resolve (no flash of "Never logged") | Header status hidden until stats resolve (existing `showStatus`) |
| Grace, no targets | as wireframe | `Joined Tue · No targets set` grey; rail `Set daily targets ›` (existing) |
| Grace, targets set | big figure: compliance `Nothing logged` or `x/y` as today; line `Joined Tue` grey | `Joined Tue` grey |
| Pre-first, check-in submitted early | Normal states (`Sent Tue, waiting for your review` green + Review button) | Normal (`New` meta) |
| Pre-first, coach requested a check-in | `You asked for one on {date}.` (existing request state wins) | existing |
| Paused | Existing paused states; pre-first text not shown | existing |
| After first due day, nothing in | Amber `Due this period, not in yet.` + Nudge/Request (today) | amber `Due` meta + badge (today) |
| Schedule unknown (no cadence/weekday) | Defaults as today (weekly, default weekday) | same |

---

## 4. Client: Today check-in row (Log.jsx)

### Placement

Inside the page's flex column (`Log.jsx:1887`, `gap: 16px`), immediately after `<TodayPanel … />` (`:1917`) and before Workouts. Rendered only when: role is client, an active coach exists, `checkInDue` (the shared rule the bell uses, `clientStats.js:189`, which the architect extends with the first-due day), not paused, and `selectedDate` is today.

### Layout

```
375                                               1280
┌──────────────────────────────┐                  ┌───────────────────────────────────────┐
│ Today              ‹ [cal] ›    │                  │ Today                       ‹ [cal] ›    │
│ ┌ TodayPanel ──────────────┐ │                  │ ┌ TodayPanel ─────────────────────────┐│
│ │ …                        │ │                  │ │ …                                   ││
│ └──────────────────────────┘ │                  │ └─────────────────────────────────────┘│
│ Weekly check-in due Sun    › │ 44px tap row     │ Weekly check-in due Sun ›   (fit-content)│
│ Workouts …                   │                  │ Workouts …                             │
```

- Element: one `<Link to="/?focus=checkin">`, class `today-due ds-control`. Page ground: no border, no background, no radius, no icon on the left (A1, U6).
- Type: `--text-sm`, `--weight-normal`. Colour: `--color-muted` at rest → `--color-text-dim` hover → `--color-text` held, `transition: color 140ms ease` (the type-only progression, D2; starts at muted, not faint, because this is text the client must read: 5.2:1 vs faint's 2.5:1).
- Chevron: `<Icon name="right" size={12} strokeWidth={2.5} />`, `aria-hidden`, `gap: var(--space-4)`, colour follows the text.
- Phone (≤600): `display: flex`, full width, `min-height: 44px`, text left, chevron pushed to the right edge (`margin-left: auto`), so the whole line is the target.
- Desktop (>600): `display: inline-flex`, `width: fit-content`, `min-height: 30px` (Button `sm` parity), chevron directly after the text.
- `:focus-visible`: `outline: 2px solid var(--color-primary); outline-offset: 2px; border-radius: 3px` (same as `.cvp-link`).

### Size budget

| Item | Budget |
|---|---|
| Height added to Today | 44px + 16px gap (phone), 30px + 16px (desktop), only while due (≤3 days per period) |
| Text | one line at 375; ≤ 36 rendered chars (§8) |
| New surfaces | 0 |

### States

| State | Renders |
|---|---|
| Not due (outside due window, or before the first due window) | nothing |
| Due | the row |
| Submitted this period | nothing |
| Coach request open, not in due window | nothing (Progress card and bell handle requests; spec Out of scope) |
| Paused | nothing |
| No coach / solo / coach | nothing |
| Viewing a past day | nothing |
| Loading (alerts not resolved) | nothing; row mounts once known (no skeleton for a one-line pointer) |
| Error reading the schedule | nothing |
| Returning user mid-week, check-in already in | nothing |

---

## 5. Client: Mark day complete hint (Log.jsx)

### Placement and layout

Directly under the `Mark day complete` button (`Log.jsx:2635`), inside the same `entries.length > 0` branch.

```
375                                        1280
[        Mark day complete        ]       [ Mark day complete ]
Dana sees when you mark your day         Dana sees when you mark your day complete.
complete.
```
- `<p id="day-complete-hint">`: `--text-xs`, `--color-muted`, `--weight-normal`, `line-height: 1.5`, `margin: var(--space-6) 0 0`, `max-width: 48ch`, left-aligned at every width.
- The button gets `aria-describedby="day-complete-hint"` while the hint renders.
- Rendered when: role client, active coach, no `day_complete` row for this user on any date (derived), and the button renders (entries on the viewed day). Not for coach, solo, or a client without a coach.

### Size budget

| Item | Budget |
|---|---|
| Height added | one line + 6px at ≥600; ≤ 2 lines + 6px at 375 |
| Text | ≤ 60 rendered chars with a 12-char coach first name (§8) |
| New surfaces / controls | 0 / 0 |

### States

| State | Renders |
|---|---|
| Empty day (no entries) | nothing (button hidden, existing) |
| First entry, never completed a day | button + hint |
| Tapped (row written) | button in complete state; hint gone |
| Undo of the only completed day | hint returns (Q6) |
| Has completed any earlier day | button only |
| Loading (`day_complete` history unknown) | button only; hint mounts when known |
| Error reading history | button only (U9) |
| Coach has no first name | no-name variant (§8) |
| Save error on tap | existing toast; hint stays (no row was written) |

---

## 6. Client: targets sentence (Progress empty-account card, Dashboard.jsx)

Same card, same slot: the `<p>` at `Dashboard.jsx:1288` (`--text-base`, muted, `lineHeight 1.6`, `maxWidth 54ch`, on `--color-primary-dim`). Heading and `Log your first meal` button unchanged.

| State | Paragraph |
|---|---|
| Coach-set targets (row exists, ≥1 target, latest `target_versions.set_by` ≠ client; fallback `targets.updated_by`) | `client.firstDay.coachSet` (today's sentence) |
| No targets row, or row with no targets | `client.firstDay.noTargets` (no claim the coach acted) |
| Client-written starting targets (that same writer = client) | `client.firstDay.ownTargets` |
| Targets not yet loaded | paragraph withheld; card keeps a one-line `min-height` so nothing jumps when it lands |
| Error reading targets | `client.firstDay.noTargets` (U9: claims fail closed) |
| Solo / coach role | existing non-client sentence, unchanged |

Budget: the paragraph stays ≤ 2 lines at 375 (≈ 90 characters), so the card does not grow.

---

## 7. Accessibility

### Focus order
- **Roster desktop row:** name link → fix button (line 2, when present) → Nudge (when present) → Message → More. The fix button sits in DOM order inside the status cell, so it falls between the name and the actions with no `tabindex` work.
- **Roster phone row:** one link (name, state, fix text all inside it) → More → Nudge. Unchanged order; the fix text adds no stop.
- **ClientView panel:** unchanged; the check-in card's only stop is `Request check-in`.
- **Today:** TodayPanel controls → check-in row (one stop) → Workouts.
- **Mark day complete:** unchanged; the hint is not focusable.

### Keyboard
- Fix button: Enter/Space opens the targets section (native `<button>`).
- Today row: Enter follows the link (native `<a>`). On arrival `?focus=checkin` scrolls to and focuses the check-in section (existing behaviour for the bell; the engineer confirms focus lands on its heading, not only scroll).
- No new key handlers, no traps.

### Screen-reader labels (keys in §8)
- **Fix button:** accessible name must contain its visible text (WCAG 2.5.3). `aria-label` = `coach.fix.targetsAria` e.g. `No targets set. Set targets for {name}`.
- **Phone row link:** its name is its content: `{name}, Joined today, No targets set`. No `aria-label` override (it would drop the state). The two lines are separate spans so screen readers pause between them; add a visually hidden comma only if the build reads them run-together (check with VoiceOver in review).
- **Status text:** plain text; colour is never the only carrier, the words carry the state (C1).
- **Today row:** visible text is the name; chevron `aria-hidden`.
- **Mark day hint:** read after the button label via `aria-describedby`.
- **No live regions** for any new state: none appears in response to an action except the hint disappearing, and the button's own label change already announces that.

### Contrast (measured, WCAG 1.4.3 text)
| Pair | Dark | Light |
|---|---|---|
| `--color-muted` on page (`--color-bg`) | 5.58:1 | 5.47:1 |
| `--color-muted` on panel (`--color-surface`) | 5.20:1 | 5.81:1 |
| `--color-error` on panel (red `Never logged`) | 6.66:1 | 6.29:1 |
| `--color-faint` on panel (`ds-fixbtn` at rest) | **2.47:1** | **3.13:1** |

All new text passes. The `ds-fixbtn` rest colour fails 4.5:1; it is the existing control (Compliance lens shows it today) and AC 12 asks for it unchanged. This feature makes it more visible, so it is logged as a follow-on (team-log D3), not patched per call site: `ds-fixbtn` and `ds-sortbtn` are byte-identical by rule (D2) and must move together.

### Motion
- No new animation (U8). The only transitions are the existing 140ms colour ones on hover/press, which the reduced-motion rule (`index.css:1973`) already covers.
- Text swapping from grey to red when grace ends happens on the next data load, never live in front of the coach.

---

## 8. Copy placement and limits (marketing fills `copy.md`)

Keys are suggestions for a `firstWeekCopy` module (same pattern as `src/utils/suggestedMealsCopy.js`). Limits are rendered characters including the filled variable. Plain words, no em dash (rule 0), no interpretation on coach surfaces (AC 26: states and dates only), no price/trial/card (AC 29).

**Day formats** (placement rule, marketing may rename the words): `{day}` in a join or due string = `today` / `yesterday` (join) or `tomorrow` (due) when adjacent, else the short weekday (`Tue`) when within 6 days, else month + day (`Dec 20`, the app's `shortDay`).

| Key | Where | Placeholder | Limit | Notes |
|---|---|---|---|---|
| `coach.status.joined` | Roster Attention + Last logged lenses, record header, panel logging line | `Joined {day}` | 18 | State only. Must start with a word that reads as a fact, not a judgement (AC 1 tests "starts with Joined"; if marketing changes the word, tell the engineer and PM). |
| `coach.checkin.firstDue` | Roster Check-in lens, panel check-in card, check-in section empty line | `First check-in due {day}` | 26 | Fits the 160px status column at `--text-sm` with `Dec 20`. `tomorrow` is rendered as the weekday for this key only (27 > 26; PM tie-break, accepted by the designer in design-review round 1). |
| `coach.checkin.firstDueShort` | Phone destination value (ClientView <1024) | `Due {day}` | 12 | Right-aligned value slot. |
| `coach.fix.targetsAria` | `aria-label` of the fix button | `No targets set. Set targets for {name}` | 80 | Must begin with the visible text. |
| `client.today.checkinDue` | Today row | `{Cadence} check-in due {day}` | 36 | `{Cadence}` = `cadenceLabel()` (`Weekly`, `Biweekly`, `Every 3 weeks`). Worst case `Every 4 weeks check-in due tomorrow` = 35. |
| `client.today.dayCompleteHint` | Under Mark day complete | `{coachFirst} sees when you mark your day complete.` | 60 | `{coachFirst}` ≤ 12 chars assumed; longer names wrap to a 2nd line at 375, never a 3rd. |
| `client.today.dayCompleteHintNoName` | same, coach has no name on file | `Your coach sees when you mark your day complete.` | 60 | |
| `client.firstDay.coachSet` | Progress empty card | existing: `Your coach has set your targets. Log a meal to start your streak.` | 90 | Keep or reword. |
| `client.firstDay.noTargets` | Progress empty card | `Log a meal to start your streak. Your targets show here once they're set.` | 90 | No claim the coach acted. |
| `client.firstDay.ownTargets` | Progress empty card | `You're starting with your own targets. Log a meal to start your streak.` | 90 | No claim the coach acted. |

Existing strings this feature reuses unchanged: `No targets set`, `Never logged`, `No check-in`, `Request check-in`, `Mark day complete`.

---

## 9. The matrix

Every cell is checked in **light and dark**. Data columns: **none** = coach with 0 clients / client with nothing logged; **one** = one grace client / first entry; **many** = mixed roster (grace no targets, grace with targets, post-grace never logged, logging green, paused, pre-first check-in, post-first-due missed) / client with history. Screenshot-only cells are reviewed as PENDING until shots exist.

### 9a. Roster (CoachDashboard)

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| none: setup card, no rows | no new UI | no new UI | no new UI | no new UI |
| one: grace, no targets | 3-line phone row, no Nudge | same (compact ≤900) | 2-line status, fix btn, no Nudge | same |
| one: grace, targets set | 2-line phone row | same | 1-line grey | same |
| many: mixed, Attention lens | grace rows grey, post-grace red + fix line + Nudge; columns aligned | same | column x-positions identical across 1/2/3-line rows (A4) | same |
| many: Check-in lens | `First check-in due {day}` grey on pre-first rows | same | same, ellipsis never needed at ≥1280 | same |
| many: Last logged lens | `Joined {day}` grey, no fix line | same | same | same |
| tiles | grace in Needs attention, At risk excludes | same | same | same |

### 9b. Client record (ClientView)

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| grace, no targets, pre-first | header grey `Joined Tue · No targets set`; destination `Due Sun` grey; no Nudge | same | header grey; rail no `Due`; section body `First check-in due Sun` | panel: `No targets set` + `Set targets ›`, `Joined Tue` grey, check-in card grey + Request; panel height unchanged |
| grace, targets set | header `Joined Tue` | same | same | panel figure as today, line grey |
| post-grace, never logged | today's red + Nudge | same | same | same |
| after first due, missed | amber `Due` (today) | same | same | amber card + Nudge/Request (today) |
| loading | no flash of red | same | same | same |

### 9c. Client Today (Log)

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| none: empty day | no row unless due; no hint (no button) | same | same | same |
| one: first entry, never completed | full-width button + hint ≤2 lines | button fit-content + 1-line hint | same | same |
| many: has completed days | button only | same | same | same |
| check-in due, today | 44px row under TodayPanel, chevron at right edge | inline row, chevron after text | same | same |
| check-in due, past day viewed | no row | same | same | same |
| submitted / paused | no row | same | same | same |

### 9d. Client Progress card (Dashboard)

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| coach-set targets | existing sentence, ≤2 lines | 1 line | 1 line | 1 line |
| no targets | neutral, ≤2 lines | same | same | same |
| own starting targets | neutral variant, ≤2 lines | same | same | same |
| loading | no sentence flash; card height stable | same | same | same |

---

## 10. What this design adds and does not add

Adds: one second line in one roster cell (desktop `ds-fixbtn`, phone muted text), one muted link row on Today, one caption under one button, truer values in nine existing text slots. Changes one colour mapping (record header by tone).

Does not add: a pill, dot, badge or container for any state (AC 25); a tile, filter or colour; a sentence interpreting a client (AC 26); anything on Progress beyond the corrected sentence (AC 27); a dismiss control or stored flag; motion; a tour.
