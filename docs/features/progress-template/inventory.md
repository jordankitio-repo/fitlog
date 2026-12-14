# Progress page template: inventory

PM, 2026-12-12. Taken from the code on `main` @ 9a4fa72, not from memory. This is the list of what the Figma template must draw. It is not a spec: nothing here adds, removes or reshapes a feature (founder rule, 2026-12-10). Any feature idea goes to `docs/features/BACKLOG.md`.

## 0. Where the page lives and who sees it

| Fact | Source |
|---|---|
| Route `/`, tab label "Progress" (first tab; "Today" is `/log`) | `NavBar.jsx:83`, `App.jsx:174-178` |
| Page component `pages/Dashboard.jsx` (`Dashboard`), wrapped by `HomeLanding` | `App.jsx:108-138` |
| Kept-alive tab: hidden rather than unmounted when you leave, so its scroll is restored. Coming back reloads it silently with no skeleton. | `App.jsx:60, 167-216`; `Dashboard.jsx:311-316` |
| **Client**: sees Progress | `NavBar.jsx:79-87` |
| **Solo** (no coach, or offboarded): sees Progress. It differs from client in 7 places (section 1, "Role" column). | `Dashboard.jsx` passim |
| **Coach**: has **no Progress tab**. `/` is CoachDashboard and the tabs are Clients and Profile. The coach reads a client's progress at `/client/:id/:section` (`ClientView.jsx`, with its own weight target line, measurements grid, `EnergyBalanceRead`, and PhotoCompare in `share` mode). That belongs to the Coach-side template, not this one. See open question Q1. | `NavBar.jsx:77-78`, `ClientView.jsx:342` |
| Launch: the first open in a session sends an unlocked client or a solo user to Today. A **locked** client lands on Progress, where the paused card lives. | `App.jsx:71-100, 122-131` |
| `hasSoloPremium` is always true (`SOLO_BILLING_ENABLED` is false). Every `SoloUpgrade` branch is dead, so **do not draw** the upgrade prompts. | `App.jsx:45-56, 537-541`; `Dashboard.jsx:1077, 1600` |

Page chrome:
- **Phone (≤600px)**: per the founder rule and the Today design verdict ("Every page? YES ... Each phone page puts the same cluster on its h1 row: Progress", `today-template/design-verdict.md:353`), draw the title row as `Progress  [bell] (avatar)`. **Shipped code still shows the slim top bar on Progress**: `noTopBar` is true only for `/log` (`NavBar.jsx:57`). The template is right and the code is behind. That is a one-line engineer follow-up, not a feature.
- **Bottom island**: never redesigned. Draw it as shipped: Progress / Today / Coach (client only) / Profile, Coach carries an unread count badge (`NavBar.jsx:173-193`).
- **Desktop (>600px)**: top bar with brand, pill links Progress · Today · Coach, bell, Feedback button and avatar menu (`NavBar.jsx:198-260`). Main column max 1180px, 24px/16px padding (`App.jsx:263-265`).
- **Pull to refresh**: in the native app only. It runs an Apple Health sync, then a silent reload (`Dashboard.jsx:320-325`, `PullToRefresh.jsx`).

---

## 1. Page sections, top to bottom

Shipped copy is quoted exactly. "C" means client, "S" means solo. Lines are in `src/pages/Dashboard.jsx` unless marked otherwise.

| # | Section | Shows when | Role | Shipped copy / content | Lines |
|---|---|---|---|---|---|
| 0 | **Loading skeleton** | First load only (`pageLoading`). Tab-return and pull-to-refresh reloads are silent. | C, S | A 100px block, a card of 6 tiles, a card of 4 bar rows, a card with a 180px chart. It is shaped like the old page, not the current one (see Q4). | 1103-1135 |
| 1 | **Milestone card** (always-dark, the page's one sanctioned gradient) | The streak equals exactly 7, 14, 30, 60 or 90 **and** the `milestone-reached` fn returns a milestone that has not been shown before | C, S | `"{n} days logged"` (one line, no emoji) + X | 1138-1160; `reelPolishCopy.js:16` |
| 2 | **Coach-ended notice** (Notice, warning tone) | Solo with `offboard_reason` set to `coach_offboarded` or `coach_deleted` | S | coach_deleted: "Your coach's account was closed. Your data is preserved. You're now on a solo plan and can keep tracking on your own." · else: "Your coach ended the coaching relationship. Your data is preserved. You're now on a solo plan and can keep tracking on your own." | 1162-1183 |
| 3 | **Coach nudge notice** (Notice, primary) | Client with `last_nudged_at` < 48h ago, not dismissed for that timestamp, **and** nothing logged today | C | "Your coach checked in on you. Log your nutrition today to keep your progress on track." | 1185-1195 |
| 4 | **Measurements due notice** (Notice + action) | A measurement exists, the last one is ≥28 days old, and it was not dismissed for that date. Never shown with zero measurements (`measurementCadence.js:21`). | C, S | "It's been {n} days since your last measurements. A good time for a fresh set." + button "Update" | 1197-1209 |
| 5 | **Title + identity strip** (3 stat cells, always all 3) | Always | C, S | `h1` "Progress" · "CURRENT STREAK" {n} day/days, leaf glyph if >0 · "LONGEST STREAK" {n} day/days, tree glyph if >0 · "DAYS LOGGED" {n} day/days, no glyph. Sub-line "You're on a roll" under Current only when streak ≥7 and logged today. When no cell has a sub-line, the sub-line row is dropped from all three. | 1211-1291 |
| 6 | **First-run card** (primary-dim) | `isEmptyAccount`: no nutrition, weight, cardio or steps rows in 730 days, and nothing today | C, S | Heading C: "Let's get your first day in" / S: "Welcome to Gardnr". Body C, one of three (blank until targets load): "Your coach has set your targets. Log a meal to start your streak." / "Log a meal to start your streak. Your targets show here once they're set." / "You're starting with your own targets. Log a meal to start your streak." · Body S: "Log a meal to start your streak, then set your daily targets." · Buttons "Log your first meal →" (primary), S only "Set your targets" (muted) | 1088-1098, 1293-1325; `firstWeekCopy.js:29-33` |
| 7 | **Progress view paused** (warning-dim card) | Client, and either locked or `reason === 'coach-unlocked'` | C | Heading "Progress view paused". Locked: "No nutrition logged for {n} day/days. Log today to bring your progress view back, or ask your coach to unlock it." Coach-unlocked: "Your coach unlocked your account. You have 48 hours to log your nutrition before it locks again." Footer: "Your logging form is still fully available. Keep adding entries any time." | 1327-1345 |
| 8 | **Check-in card** (collapsible) | Client only. **Shows while locked too.** | C | Title "{Weekly / Every 2 weeks / ...} check-in" (`cadenceLabel`). Badge "Requested" (amber) when the coach asked off-schedule, else "To do" (red) when not submitted and owed, else none. Status line, one of: "✓ Submitted this week" / "✓ Submitted this period" (interval >1) / "Your coach asked for a check-in now, outside your usual schedule." / "First check-in due {Mon, Dec 15}." / "Due {Weekday}. Let your coach know how your week went." Button "Fill out" (primary when owed; ghost when nothing is owed yet) or "Edit" (ghost). If the coach replied: eyebrow "COACH'S NOTE" + comment text. Inline form below (section 3, D4). After submit: "✓ Check-in submitted successfully." for 3s. | 1352-1478 |
| 9 | **Trends card** (does not collapse) | Hidden when the client is locked, and hidden when no metric has a chart or a value | C, S | Title "Trends" (its InfoTip: "Your last {7 days / 30 days / 12 months} against the {same} before. Averaged over the days you logged, not over the calendar, so a gap in logging does not read as a drop. A direction only shows when the move is bigger than your own day-to-day swing.") · W / M / Y chips (default **M**) · rows in this order: **Calories** (dropped when the coach set `hide_calories`), **Cardio**, **Steps**, **Weight**. A row is dropped when it has neither a chart nor a value. Row = direction mark (up/down/flat chevron in a circle of the metric's hue) · label · sub ("+120 cal" / "−1,358 steps" / "+0.6 kg", or "Steady", "Average", "No data") · value ("1,840" / "32 min" / "8,412" / "72.4 kg" or "—") · chevron (only if there is a chart) | 896-1086, 1489-1503; `TrendsPanel.jsx` |
| 10 | **Progress photos card** (does not collapse) | Always, **including while locked** | C, S | Title "Progress photos". Body is PhotoCompare, with every state listed in D10. Empty: "No photos yet" + button "Add photos". | 1505-1516; `ProgressPhotos.jsx:332-603` |
| 11 | **Logging consistency card** (collapsible, not animated) | Solo only | S | Title "Logging consistency" · subtitle "How steadily you've logged over the last 90 days." · strip "WEEKDAYS" {n}/{of} "{p}% of Mon–Fri" · "WEEKENDS" {n}/{of} "{p}% of Sat–Sun" · "BEST WEEK" {n}/7 "{Nov 2} – {Nov 8}" (only if count >0). Numerals graded green ≥80%, amber ≥50%, red below. · 13-week daily heatmap (month labels, S M T W T F S rows, legend "90-110%" ">110%" "60-89%" "<60%" "No log") · summary strip "Days logged" {n}/{elapsed}, then, only if targets exist, "Avg of target" {p}%, "On target", "Over", "Under" (strip hidden if 0 logged) · empty line "Log a few more days and your consistency trends will show up here." | 1518-1604; `ComplianceHeatmap.jsx`; `ComplianceSummary.jsx:38-72` |
| — | **Reorder** (Trends / Photos / Consistency) | Solo only, and only when ≥3 cards render (so not when Trends is hidden). Grip "Drag to reorder". The order is saved to `profiles.layout.dashboard`. | S | — | 1480; `Reorderable.jsx`; `SortableCard.jsx:26` |
| — | **Notice dialog** (single-button ConfirmDialog, "OK") | Any check-in validation or error, or any photo toast | C, S | Strings are in D12 | 1614-1619 |

Removed sections that must **not** come back: the standing streak card, Today-vs-target, the four standalone charts, coach reports (now on `/coach`), and "Leave coaching plan" (now in Profile > Account). No date control (that belongs to Today). `?focus=reports` is a dead key.

Conditions that change content but not structure:
- **Units**: the weight row, chart, photo captions and the before/after image use the **goal's unit** (`targets.weight_goal_unit`). With no goal they use the **last weigh-in's unit**, and every point is converted (`Dashboard.jsx:865-871`). Draw both kg and lbs.
- **hide_calories** (coach setting, client): the Calories row disappears. It has no effect anywhere else on this page, because the heatmap is solo-only.
- **No targets**: bars are drawn in the metric's plain colour with no Target line (`metricBarData.js:46-93`), and the consistency summary shows only "Days logged".
- **Activity visibility** (`activityVisibility`): **not used on Progress.** Cardio and Steps rows show whenever there is data.
- **Weight with exactly 1 weigh-in**: the row shows a value but is static, with no chevron and no chart (`TrendsPanel.jsx:41-55`).
- **Year range**: weight is plotted as monthly means and the "7-day avg" line is dropped (`Dashboard.jsx:1056-1072`).

---

## 2. Every interactive control

| # | Control | Where | Opens / does | Kind | file:line |
|---|---|---|---|---|---|
| 1 | Bell | Title row (phone, per rule) / top bar (desktop) | Notification panel | popover/sheet (global) | `NavBar.jsx:155, 223` |
| 2 | Avatar | Title row (phone) | `/profile` | route | `NavBar.jsx:156` |
| 3 | Avatar (desktop) | Top bar | Account menu: Profile, Sign out | dropdown | `NavBar.jsx:226-260` |
| 4 | Feedback (desktop) | Top bar | Feedback form | modal (global) | `NavBar.jsx:224` |
| 5 | Island tabs | Bottom | Routes (not redesigned) | route | `NavBar.jsx:173-193` |
| 6 | Pull to refresh | Page top, native app only | Apple Health sync + silent reload | gesture | `Dashboard.jsx:1101`, `PullToRefresh.jsx` |
| 7 | Milestone X | Milestone card | Dismiss | inline | `Dashboard.jsx:1156` |
| 8 | Coach-ended notice X | Notice | Dismiss (clears it in the DB) | inline | `Dashboard.jsx:1166` |
| 9 | Nudge notice X | Notice | Dismiss (localStorage) | inline | `Dashboard.jsx:1188` |
| 10 | "Update" | Measurements notice | `/log` | route | `Dashboard.jsx:1200` |
| 11 | Measurements notice X | Notice | Dismiss for that date | inline | `Dashboard.jsx:1201` |
| 12 | "Log your first meal →" | First-run card | `/log` | route | `Dashboard.jsx:1319` |
| 13 | "Set your targets" (S) | First-run card | `/profile?focus=targets` | route | `Dashboard.jsx:1321` |
| 14 | Check-in header | Check-in card | Collapse / expand | inline | `Dashboard.jsx:1357` |
| 15 | "Fill out" / "Edit" | Check-in card | Toggles the inline form | inline expand | `Dashboard.jsx:1374-1381` |
| 16 | Rating slider (custom 1..max, or legacy Adherence / Energy 1-10) | Check-in form | Value shown as "{v}/{max}" | input | `:1406, 1443, 1447` |
| 17 | Yes / No pills | Check-in form (boolean question) | Select | input | `:1416` |
| 18 | Number field + unit | Check-in form | — | input | `:1422` |
| 19 | Text areas (custom text; legacy "Any obstacles or challenges?", "Notes for your coach") | Check-in form | — | input | `:1427, 1451, 1455` |
| 20 | Option pills (select question) | Check-in form | Select | input | `:1432` |
| 21 | Empty photo slot (Front / Side / Back, with a faint ghost of the last photo) | Check-in form | System photo picker | native picker | `ProgressPhotos.jsx:145-150` |
| 22 | Filled photo slot | Check-in form | Photo action sheet (D5) | action sheet | `ProgressPhotos.jsx:150, 191` |
| 23 | "Add all three" / "Add the other {n}" | Check-in form | System multi-photo picker | native picker | `ProgressPhotos.jsx:173-177` |
| 24 | "Submit check-in" | Check-in form | Validation dialog, or save → success line + coach email; error → dialog | action / dialog | `Dashboard.jsx:1472, 633-707` |
| 25 | "Trends" title | Trends header | Method InfoTip bubble (on a phone the title is the trigger; on desktop an "i" mark is added) | tooltip | `Dashboard.jsx:1497`; `SectionHeader.jsx:34-40`; `InfoTip.jsx` |
| 26 | W / M / Y chips | Trends header | Re-reads every row and chart over 7d / 30d / 12mo | segmented, inline | `RangePicker.jsx:34-48` |
| 27 | Trend row (only when it has a chart) | Trends | Opens that row's chart in place. One row open at a time. | disclosure | `TrendsPanel.jsx:51-105, 130` |
| 28 | "By target" switch (Calories / Cardio / Steps charts) | Inside an open row | Graded colours + Target line ↔ plain metric colour | toggle | `Dashboard.jsx:913-921`; `ChartColorToggle.jsx` |
| 29 | Chart tap / hover | Inside an open row | chart.js tooltip: date title + "{Dataset}: {v}" (weight: "Weight: 72.4 kg" / "7-day avg: ...") | tooltip | `Dashboard.jsx:836-845, 878` |
| 30 | Chart legend items | Inside an open row | chart.js default: tapping a legend item **hides that dataset** (Target, 7-day avg). This is shipped behaviour that is probably not intended. See Q5. | toggle | `Dashboard.jsx:827-835` |
| 31 | "Add photos" | Photos, empty | `/log?action=photos`, which opens Today's photo sheet | route + sheet | `Dashboard.jsx:1513`; `Log.jsx:557-576` |
| 32 | "Try again" | Photos, load error | Retry | inline | `ProgressPhotos.jsx:373` |
| 33 | Pose pills "All" (only if ≥2 dates) / "Front" / "Side" / "Back" (only poses with photos) | Photos | Switches the compared pose, or the whole-set grid | segmented | `ProgressPhotos.jsx:456-459` |
| 34 | Photo tile | Photos (single date, side-by-side) | Full-screen viewer (D7) | full-screen modal | `ProgressPhotos.jsx:442-449` |
| 35 | "Before" / "After" date field | Photos | Photo-date calendar sheet (D9) | sheet (desktop: modal) | `PhotoDatePicker.jsx:38-44` |
| 36 | View switch: Side by side / Slider (hidden in All) | Photos summary row | Re-lays out the compare | segmented icon | `ProgressPhotos.jsx:515-522` |
| 37 | Slider handle (range input) | Photos, slider mode | Wipes before over after | input | `ProgressPhotos.jsx:497` |
| 38 | "Save before/after" | Photos, ≥2 dates | Builds a JPEG, then the iOS share sheet, or a browser download | share / download | `ProgressPhotos.jsx:530-536, 422-434`; `beforeAfterImage.js:64-76` |
| 39 | "Logging consistency" header (S) | Consistency | Collapse / expand | inline | `Dashboard.jsx:1528` |
| 40 | "WEEKDAYS" / "WEEKENDS" / "BEST WEEK" labels (S) | Consistency strip | InfoTip bubbles | tooltip | `Dashboard.jsx:135`; `consistencyTips.js:8-10` |
| 41 | Heatmap cell hover (S) | Consistency | Floating tooltip "{Mon, Dec 1} - 1,840 cal (96%)" / "- No log". **Mouse only, nothing on touch.** | tooltip | `ComplianceHeatmap.jsx:107-119, 199-218` |
| 42 | Drag grip (S, ≥3 cards) | Card corner | Drag to reorder. Short press on touch. | drag | `SortableCard.jsx:26`; `Reorderable.jsx` |
| 43 | "OK" | Notice dialog | Close | modal | `Dashboard.jsx:1614-1619` |

Non-visual entry points: `/?focus=checkin` (the bell's "{Coach} reviewed your check-in" and "{Weekly} check-in due" alerts, `NotificationCenter.jsx:196, 207`) expands and scrolls to the check-in card. `/?focus=consistency` does the same for the consistency card.

---

## 3. Behind the button: destination frames to draw

"Own" means the designer draws it in this template. "Reuse" means it is already in the Today template or is global chrome, so link to that frame rather than redraw it. "System" means an OS surface: annotate it, don't draw it.

| ID | Destination | From control # | Own / reuse | Contents and controls | States to draw |
|---|---|---|---|---|---|
| D1 | Notification panel | 1 | Reuse (global; confirm Today drew it) | Client items, e.g. "{Coach} reviewed your check-in", "{cadence} check-in due" / "Tell your coach how it went" | empty, with items, unread badge "9+" |
| D2 | InfoTip bubble | 25, 40 | Own (one component, 2 examples) | The Trends method text; the 3 consistency tips | above / below the anchor, at 320 (clamped to the edges) |
| D3 | **Trend row expanded** × 4 metrics | 27-30 | Own | Calories bar chart (graded: green / amber / red / orange over 110%, dashed Target line, "Color bars by target" + "By target" switch, y title "Calories (kcal)"); Cardio ("Cardio (min)"); Steps ("Steps"); Weight line (green fill, points, dashed "7-day avg" on W/M only, y title "Weight (kg / lbs)"). Legend on top. | W, M, Y each; graded vs plain; no targets (plain, no Target line); empty window "Nothing logged in the last 7 days." / "...last 30 days." / "...last 12 months."; tooltip shown; 1 weigh-in (static row) |
| D4 | **Check-in form, expanded** | 15-24 | Own | Legacy: "Adherence: how well did you follow the plan? {n}/10" slider · "Energy levels this week {n}/10" slider · "Any obstacles or challenges?" (placeholder "Stress, travel, injury, time constraints...") · "Notes for your coach" ("Anything else you want your coach to know...") · "Progress photos" + "Optional" · 3 photo slots · "Same spot, same light, first thing in the morning." (+ " Last time's photo is shown faintly as a guide." when a ghost exists) · lock glyph + "Only you and your coach can see these." · "Submit check-in". Custom: one block per question (rating / yes-no / number+unit / text "Your answer…" / select), red "*" on required. | blank (To do), requested, editing a submitted one, with coach's note, photo slots empty / ghosted / filled / uploading (skeleton) / load error "Couldn't load photos. Try again", success line, collapsed header with badge |
| D5 | Photo action sheet | 22 | Own (may reuse Today's photo sheet frames: PhotoSlots is the same component) | Title "{Front} photo" · "View" · "Replace" · "Delete" (destructive) | phone bottom sheet / desktop centred |
| D6 | Delete photo confirm | D5 Delete | Own or reuse | "Delete this photo?" / "Your coach won't see it either." / Cancel · Delete (danger) | — |
| D7 | **Photo viewer** (full screen, dark) | 34, D5 View | Own | Title (pose) + caption ("Dec 1, 2026 · 72.4 kg"), Close X, prev/next arrows (disabled at the ends), swipe, ← → keys, tap to zoom 2x at the tap point, tap again to fit | single photo (no arrows), several, zoomed, first / last |
| D8 | System photo picker | 21, 23, D5 Replace | System | — | annotate only |
| D9 | **Photo date calendar** | 35 | Own | Sheet titled "Before" / "After" · "‹ {December 2026} ›" (steps only between months that have photos; disabled at the ends) · S M T W T F S grid; only photo days are tappable, marked with a dot; chosen day and today are styled · "Days with photos are marked." | one month, several months, chosen, today, disabled arrows |
| D10 | **Photo compare states** (in-card) | 33-37 | Own | Pose pills; tiles with a weight chip top-right; summary "{+1.2 kg / −0.8 lbs / Same weight} · {n} days apart" (muted, never coloured) + view switch; Save button | loading (2 skeleton tiles); error "Couldn't load photos. Try again"; empty "No photos yet" + "Add photos"; one date "One date so far. A second set of photos makes a comparison."; side by side; slider (labels "Before · 72.4 kg" / "After · 71.2 kg"); All grid (Before / After header row "Before · Nov 1 · 72.4 kg", a row per pose, "—" for a missing pose); no weigh-in near a date (no weight chip, no delta); max 640px wide |
| D11 | **Before/after export** | 38 | Own (the output image) + System (the share sheet) | The JPEG: white, "Before" / "After" headings, "{date} · {weight}", one row per pose both dates have, "Gardnr" footer bottom-left. Then iOS share sheet or download. | button loading; errors in D12 |
| D12 | Notice dialog (single "OK") | 24, 38, 21-23 | Own (one frame + string list) | "Please answer all required questions before submitting." · "Please fill in the obstacles field before submitting." · "Please fill in the notes for your coach before submitting." · "Could not submit your check-in. Please try again." · "These two dates share no pose." · "Some of these photos were removed." · "Couldn't make the image. Try again." · "Couldn't save the photo. Try again." · "Couldn't save the {front} photo. Try again." · "Couldn't delete the photo. Try again." | — |
| D13 | Today photo sheet | 31 | Reuse (Today template) | — | — |
| D14 | Heatmap hover tooltip (S, desktop) | 41 | Own | "{Mon, Dec 1} - {1,840} cal ({96}%)" / "{…} - No log" | — |
| D15 | Reorder drag (S) | 42 | Own | The lifted card + grip | dragging, drop target |
| D16 | Pull-to-refresh indicator | 6 | Own (small) | Spinner in the gap the pull opens | pulling, refreshing |
| D17 | Desktop account menu | 3 | Reuse (global) | Name, email, Profile, Sign out | — |

That is **12 frames to draw new** (D2, D3, D4, D5, D6, D7, D9, D10, D11, D12, D14, D15, D16, with D5/D6 possibly reused from Today), **4 to reuse** (D1, D13, D17, plus D5/D6 if Today has them) and **1 system** (D8, plus the share sheet in D11).

---

## 4. State matrix

**Widths**: 320 / 390 / 768 / 1280. The phone layout (island + title-row bell) applies at ≤600, so **768 is already the desktop nav**. **Themes**: light and dark for every frame. The milestone card is always dark in both themes (`Dashboard.jsx:75-104`).

| Axis | Values to draw | Notes |
|---|---|---|
| Role | Client · Solo · Client with `hide_calories` · Client locked · Client coach-unlocked (48h) · Solo just offboarded | The coach has no Progress (Q1) |
| Data | Brand-new account (first-run card; strip 0/0/0, no glyphs; Trends hidden; photos empty) · First week (1 weigh-in: static weight row; a few days: "Average" / "No data" subs; first check-in "First check-in due …"; no Best week) · Typical (all 4 rows with directions, 2+ photo dates, "You're on a roll") · Maximum (730 days, 90-day streak + milestone, all 3 poses over many months, 6+ custom check-in questions, coach's note, all three notices stacked) | Notices can stack: milestone + offboard/nudge + measurements |
| Range | W / M / Y on Trends (default M), with one row open | Only one row open at a time |
| Units | kg / lbs; goal unit differs from the logged unit | — |
| Targets | Set / none / changed mid-range (bars graded per day's plan) | — |
| Check-in | Not yet owed · To do · Requested · Submitted · Submitted + coach note · Form open (legacy / custom) · Submitted success | Client only |
| Loading | First-load skeleton (section 1 #0) · photos skeleton · photo slot uploading · Save button spinner | Tab return is silent, so there is nothing to draw for it |
| Error | Photos "Couldn't load photos. Try again" · dialogs in D12 | **Page data fetch errors have no UI**: they log to the console and render as empty or zero (`Dashboard.jsx:411, 424, 448, 561`). See Q3. |
| Offline | **No offline state ships** (no `navigator.onLine` anywhere in `src/`). See Q3. | Same gap Today had (`today-template/architecture-review.md:14, 34`) |
| Interaction overlays | InfoTip open · chart tooltip · heatmap tooltip · action sheet · viewer · calendar · dialog · drag | — |

Minimum frame set: role (6) × key data states (4) is not all needed. The practical cut is: Client-typical, Client-first-run, Client-first-week, Client-locked, Client-hidden-calories, Solo-typical, Solo-first-run, Solo-offboarded, Max-everything. Draw each at 390 in light and dark, then Client-typical and Solo-typical at 320 / 768 / 1280. Then D-frames at 390, plus 1280 for D7, D9 and D11.

---

## 5. Open questions for the founder

Each has the PM's recommended answer.

- **Q1. Coach-side progress.** The coach has no Progress tab. Does the coach's view of a client's progress (`/client/:id`: weight target line, measurements, energy balance, photo share requests) belong to the "Coach" template, or is "Coach" the client's Coach tab (`/coach`)? *Recommend*: "Coach" = the client's `/coach` tab. Coach-role screens (Clients roster, client record) get their own templates after Profile. This template draws the client and solo Progress only.
- **Q2. Title-row chrome.** Draw bell + avatar in the Progress title row on phone, as the Today verdict decided for every page, even though shipped Progress still shows the top bar (`NavBar.jsx:57`)? *Recommend*: yes. The one-line NavBar change ships with the Progress build.
- **Q3. Error and offline.** No load-error or offline state ships on Progress (or Today). Drawing one is adding a feature. *Recommend*: don't draw them in the template. Log "load-error + offline notice for Progress and Today" in BACKLOG as one item.
- **Q4. Loading skeleton.** The shipped skeleton is shaped like the old page (6-tile grid, target bars). Redrawing it to match the current sections changes the look only. *Recommend*: yes, redraw it to the current section shapes.
- **Q5. Chart legend tap hides a dataset** (chart.js default; it can hide the Target line or the 7-day average). *Recommend*: draw the legend as static. Log it in BACKLOG as a bug to make the legend non-interactive.
- **Q6. Check-in card on Progress.** It is a today-ish action on the trends tab (log-scope rule). The scope rule says keep it, so the template keeps it in place. *Recommend*: keep it now. If you want it moved to `/coach` or Today, that's a BACKLOG item, not part of this redesign.
- **Q7. Heatmap tooltips are mouse-only** (solo on phone gets none). *Recommend*: draw the desktop hover only and log "touch equivalent" in BACKLOG.
