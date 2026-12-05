# True to UI: design review

## Round 2

Reviewer: product designer, 2026-12-04. Branch `fix/true-to-ui` at 636c75e.

Method: I opened the 14 retaken compare images (and `report-desk-3b-sent.png`) and judged each mock against its real screen side by side. Where the compare image showed a different region, I used the full captures in `reference/`. I checked contested labels against the source. The bar: a coach who uses the app recognises it as the same screen (controls, labels, order, icons, brand), the device chrome is complete or absent, and the only brand mark is the real Logo.

### Checks across every retaken frame

| Check | Result | Evidence |
|---|---|---|
| Brand | PASS | Every app bar shows the real Logo tile and "Gardnr". The Join page mark matches the real page. There are no leaves or invented marks. The leaf and tree on the check-in stat strip are the app's own streak icons (see `reference/features-checkins-phone-streak.png`). |
| iPhone chrome | PASS | All 8 phone frames are complete: time, signal, Wi-Fi and battery, the Dynamic Island and the home indicator. switch-phone-2 adds a full Safari bottom bar (AA, address, reload, five toolbar icons). |
| Browser window | PASS | All 7 desk frames show traffic lights, a centred `gardnr.fit` field, then the app's own top bar. |
| Desktop dialog backdrop | PASS (was FAIL) | checkins-desk-2, checkins-desk-3 and switch-desk-1 now dim and blur the whole window under the browser bar, top bar included. The bell badge is only a blurred shape. Each dialog's bottom edge is inside the window. |
| Status text and weight arrows | PASS | Status is plain coloured text throughout. The weight deltas in the review and compare dialogs ("↓ 0.6", "↓ 0.4") are grey. |

### Per frame (retaken frames only)

| Frame | Verdict | Evidence and what still differs |
|---|---|---|
| landing-spot-1-roster | PASS | The Attention / Compliance / Last logged / Check-in chips and the Search clients + WORST FIRST row now sit between "3 check-ins to review" and the list, at the real sizes (`reference/landing-spot-1-roster-phone-lens.png`). Minor: the Nudge buttons line up with the name, while the real ones are centred on the row. A coach would not notice. |
| landing-spot-2-record | PASS | The tiles use the phone labels and order (Streak, 7 days, 30 days, Weekdays logged, Weekends logged, Best week), checked against `reference/landing-spot-2-client-record-phone-full.png`. Daily/Weekly sits on its own line under the title. The grid fades to six grey days, and the tiles are counted from it (`featureMocks.test.js`). Minor: the mock tiles have a 1px border where the real tiles are borderless fills, and "· LAST 3 MONTHS" is not in the lighter grey. |
| landing-spot-3-nudge-toast | PASS | The page under the toast now has the chips and search row. The toast and Hugo's sent Nudge state are unchanged from round 1 and match. |
| landing-switch-4-maya-today | PASS | The totals equal the one meal listed (540 cal, 38g P, 82g C, 9g F). The card ends as the real one does (`reference/features-today-logged-tail.png`): Quick add, + Add food / Scan barcode / Copy day, then Mark day complete. Quick add with one item is correct after a single log: `Log.jsx:603-629` builds it from any of the client's own rows. |
| checkins-phone-1-form | PASS | The stat strip matches the real one: leaf and tree marks, figure and "days" on one baseline, and "You're on a roll" under Current streak. The labels "Adherence: how well did you follow the plan?" and "Energy levels this week" are what the real form renders (`Dashboard.jsx:1448, 1452`, `reference/features-checkins-phone-form.png`). Range sliders, the two text areas and Submit check-in are all correct. |
| checkins-desk-2-review | PASS | The dialog follows the real layout: All check-ins, Open record, Week of Nov 29, four cells, the Adherence and Energy tiles, the text field, the comment box and Mark reviewed. The full-window scrim is fixed. The mock shows OBSTACLES where Dan's capture shows NOTES FOR COACH; both are real rows that appear when filled in. Note: a 640 dialog in a 720 window covers almost the whole page, so little of the queue shows behind it. That follows from the window size, not a fidelity fault. |
| checkins-desk-3-compare | PASS | Rows match `CheckinCompare.jsx:28-29` and the real dialog: ratings in semibold, "141.8 lb ↓ 0.4", "4/7 days", "81% of target", "6.1k a day", then OBSTACLES and NOTES FOR COACH. The empty After note shows the dash. Nov 22 / Nov 29 agrees with "Week of Nov 29", and After (141.2 lb ↓ 0.6, 6/7, 96%, 9.4k) equals the review frame. |
| report-desk-1-record | PASS | Weekly report is no longer clipped. The rail has the real icons in the real order and adds Daily targets below. Two departures I accept: (a) the Check-in card is missing from the side panel (round 1 deviation, 720 width); (b) Suggested meals is missing from the rail. Feature-pages AC 12 bans that name before the meal-plans launch; PM to rule (team-log). |
| report-desk-2-draft-preview | PASS | Groundwork, Subject, "As Tom will see it", the three section labels, then Send to client / Edit / Discard, in the real order. The neutral bars in place of draft prose are the earlier founder rule. |
| report-desk-3-draft-edit | PASS | The edit state is the real one: Subject, then a single text area, then Send to client / Preview / Discard. Edit and Preview no longer overlap. |
| report-desk-3b-sent | PASS | After Send, the draft card is closed and the record shows under "Report sent to client." (`ClientView.jsx:1810`). This was the round 1 fault on desk-3. |
| switch-phone-2-join-safari | PASS | The consent line is under Accept invite, with Terms of Service and Privacy Policy underlined in green, as in `Join.jsx:350-355`. Safari shows the small/large "AA". Minor: the real page's WHAT HAPPENS NEXT list would start in the gap above the Safari bar. The mock leaves that space empty. It does not stop the page being recognised, but a later pass could show the heading and step 2. |
| switch-phone-3-today | PASS | This is the real first-meal state (`Log.jsx:2320-2325`, `firstRun.js:39-40`): the ring mark, "Nothing logged yet today", Log your first meal, "Alex sees what you log." There is no Quick add. + Add food is muted (`Log.jsx:2695`), then Scan barcode and Copy day. |
| switch-desk-1-check-list | PASS | The real 560 dialog: Check the list, N ready, rows with name, email, targets and "Ready", then Send N invites and Back. The scrim covers the whole window. |
| switch-desk-4-joined | PASS | Sam's grey "Joined today" row is on screen, above Tom (amber), where the app's sort puts it. "Joined today" is the app's own grace copy (`attentionLevel.test.js:252`). The NOT JOINED YET count falls to 1 and only Priya is left. |

### Rulings on open questions addressed to the designer

- **Sam's first screen after Accept invite (deviation 11): keep the cut.** The step is about the targets arriving, and the Today screen we draw is the real first-meal state. Adding the setup welcome would make the flow longer without showing anything new. Logged in `team-log.md`. The PM can still overrule on scope.

### Not re-checked this round

- The 12 frames that passed in round 1 were not retaken. Their images (23:18) are older than the round 2 changes to the shared `mockKit.jsx` and `mockKit.css`. I confirmed in code that the shared pieces those frames use keep their old defaults (for example, `NutritionEmpty` without `first` at `featureFrames.jsx:90` and `flowFrames.jsx:168`). Before go-live, retake those 12 images on the next preview run and confirm they have not regressed.
- I did not start an app or preview. The judgements above come from the engineer's compare images and from source.

### Tally

14 of 14 retaken frames PASS, plus 3b. The round 1 fix list is closed. Left for others: PM rules on Suggested meals in the rail (deviation 10) and the FeaturePage bundle at 12.37 KB against its 12 KB budget (deviation 1). Optional polish: the Join page gap and the borders on the record tiles.

---

## Round 1

Reviewer: product designer, 2026-12-04. Branch `fix/true-to-ui` at b58a868.

Method: I opened all 26 images in `compare/` (real app on the left, mock on the right) and judged each mock frame against its real screen. Where a compare image had no reference for the region the mock shows, I used the full-page capture in `reference/`. The bar the founder set: a coach who uses the app recognises it as the same screen (controls, labels, order, icons, brand). Device chrome must be a whole iPhone or a believable browser window, and the brand is the real Logo only.

## Checks across every frame

| Check | Result | Evidence |
|---|---|---|
| Leaf or stand-in brand mark | PASS | Every app header in every frame shows the real Logo tile and "Gardnr". The Join page shows the same mark as the real page. No leaf anywhere, and the stepper's last dot is a check. |
| iPhone chrome | PASS | All 14 phone frames are whole iPhones: time on the left, then signal, Wi-Fi and battery, the Dynamic Island, safe-area spacing and the home indicator. The lock screen has its torch and camera buttons. No lone "9:41" is left. |
| Browser window | PASS | Traffic lights, a centred `gardnr.fit` address field, then the app's own top bar (Logo, "Gardnr", bell with badge, Feedback, avatar). It reads as a compact Safari window. |
| Email banners (fault 2) | PASS | landing-spot-4 and switch-phone-1 use an iOS Mail-style tile, sender "Gardnr", the subject and a two-line preview. No invented brand. |
| Status as plain coloured text, weight arrows grey | PASS | Every frame. The arrow on checkins-desk-2 ("↓ 0.6") is grey. |
| Desktop dialog backdrop | **FAIL** | See checkins-desk-2, checkins-desk-3 and switch-desk-1. The scrim does not cover the app's top bar, even though the comment at `featureFrames.jsx:10` and `featurePage.css:246` says it does. |

## Per frame

### Landing, Flow A: client list to sent nudge

| Frame | Verdict | What differs |
|---|---|---|
| landing-spot-1-roster | **FAIL** | The list starts right under "3 check-ins to review". The real Clients tab always has the view chips (Attention, Compliance, Last logged, Check-in) and the search row with WORST FIRST between the button and the list (`reference/landing-spot-1-roster-phone-list.png`). The Get set up card can stay out, since an established coach has hidden it, but the chips and search are permanent controls. `flowFrames.jsx:24-40` (RosterPage) has no chip or search row. Rows, tiles, header and tab bar match. |
| landing-spot-2-record | **FAIL** | The scrolled view of the compliance grid is recognisable, but it mixes in desktop labels: the phone record's tiles read "Streak / 7 days / 30 days / Weekdays logged / Weekends logged / Best week" (`reference/landing-spot-2-client-record-phone-full.png`). The mock uses "Last 30 days" and "Best week (last 90 days)" (`landingContent.js:646-647`). On the phone, Daily/Weekly sits on its own line under the CALORIE COMPLIANCE title, not beside it. The tiles also contradict the story: "24/30 last 30 days" and "60/64 weekdays" are shown for a client who is "6 days no log" with a grid that is mostly green. Use phone labels, put the toggle under the title, and use figures that agree with the six grey days. |
| landing-spot-3-nudge-toast | **FAIL** | The toast matches the app's (dark green fill, green border, no icon), and so does Hugo's sent Nudge state. The page under it has the same missing chips and search row as spot-1. |
| landing-spot-4-hugo-phone | PASS | Hugo's Today is blurred under the Notifications sheet, with "Done", the avatar row and the amber "Log your meals today" line. The Mail banner is correct. |

### Landing, Flow B: switch in 3 steps

| Frame | Verdict | What differs |
|---|---|---|
| landing-switch-1-paste | PASS | Same sheet: title, X, instruction paragraph, paste box, Choose a CSV file, Download a template, Check list. |
| landing-switch-2-check | PASS | Same rows and buttons. The "3 ready · 1 won't be sent" and "Won't be sent: already invited" state is drawn from code. It is acceptable sample data. |
| landing-switch-3-sent | PASS | The Invites sent sheet is drawn from code (no capture, which is right, since capturing would send email). Its structure matches the sheet family. |
| landing-switch-4-maya-today | **FAIL** | The figures contradict themselves: the totals read 1,840 cal / 142g P / 188g C / 57g F (`landingContent.js:732`), but the only meals listed are breakfast 540 + lunch 691 = 1,231 cal / 90g P. Either list the meals that add up, or set the totals to the two meals. The real Nutrition card also ends with the Add food / Scan barcode / Copy day row (`reference/features-attention-phone-today-logged.png` region), and the mock closes the card after lunch without it. |

### /features: Who needs you today

| Frame | Verdict | What differs |
|---|---|---|
| attention-phone-1-today-logged | PASS | Same Today: macro strip with per-metric bars, Cardio/Steps/Weight tiles, Nutrition with Select, meal group and "+". The totals agree with the one meal. |
| attention-phone-2-today-empty | PASS | The empty Nutrition state, its icon, its copy and Quick add match. Gia has a history, so Quick add is correct here. |
| attention-desk-roster | PASS | View chips, search, the CLIENT / STATUS / CHECK-IN table, ADHERENCE and ENERGY cells, then Nudge, message, more and a chevron, in the real order. Scrolled past the title and tiles, which is a valid scroll position. |

### /features: Check-ins

| Frame | Verdict | What differs |
|---|---|---|
| checkins-phone-1-form | **FAIL** | The form is right: range sliders as in `Dashboard.jsx:1448-1453`, all four fields, Submit check-in. The stat strip above it is not. The real strip has the streak icons beside Current and Longest streak and the "You're on a roll" line, and it keeps the number and "days" on one baseline. The mock drops both icons and the line, and wraps "days" under the number and "LONGEST STREAK" onto two lines (`featureFrames.jsx:151-152`). The streak leaf is the one place the leaf is allowed, as growth decoration; it is the real icon from the app, not a brand mark. |
| checkins-desk-1-queue | PASS | Back to Clients, "Check-ins to review", "N waiting · oldest first", avatar rows with name, relative time, preview and chevron. |
| checkins-desk-2-review | **FAIL** | The dialog's content matches (All check-ins, Open record, Week of, four cells with a grey arrow, Adherence and Energy tiles, comment box, Mark reviewed). Two faults: (1) the app's top bar stays fully bright while the page below is dimmed, and the dialog's top edge cuts across the bell, so the "9+" badge pokes out beside the dialog. The real Modal dims everything. (2) The dialog runs off the bottom of the window: its bottom edge and padding are cut away under Mark reviewed. `featurePage.css:247-251, 320`. |
| checkins-desk-3-compare | **FAIL** | (1) The same bright top bar over a dimmed page. (2) The rows are less complete than the real dialog. The real dialog shows "83.5 kg ↑ 0.1", "6/7 days", "104% of target" and "11.0k a day", then a NOTES FOR COACH row. The mock shows bare "141.8 lb", "4/7", "81%" and "6.1k", and has no notes row. `featurePagesContent.js:316-325` even says "No arrow", which is the opposite of the real screen. (3) The dates "Nov 21 / Nov 28" disagree with "Week of Nov 29" in the review frame just before it. |

### /features: Weekly report

| Frame | Verdict | What differs |
|---|---|---|
| report-phone-1-today | PASS | Tom's Today, with logged meals. It matches the real layout. |
| report-phone-4-reports-list | PASS | Back to Coach, Reports, month headers, then subject · relative time · Unread first and date-only rows after, as in `Reports.jsx:49-53`. The bodies are neutral bars per the earlier founder rule. |
| report-desk-1-record | **FAIL** | (1) The side panel is clipped at the window's right edge: the "Weekly report" button's right border and padding are cut off. (2) The section rail is missing "Suggested meals" between Targets and Notes, and the Daily targets block and the Coaching link that the real rail carries (`featurePagesContent.js:346`). (3) The side panel drops the Check-in card. This is the documented 720-width deviation, and I accept it only if the rest of the panel fits. |
| report-desk-2-draft-preview | **FAIL** | The same right-edge clipping and short rail as desk-1. The Groundwork, Subject, "As Tom will see it", section labels and Send to client / Edit / Discard all match. |
| report-desk-3-draft-edit | **FAIL** | The same clipping and rail as desk-1. Also, the "Report sent to client." toast shows while the draft is still open in the edit state, with Send / Preview / Discard visible. In the app, a sent draft leaves the editor. Show the toast over the post-send state. |

### /features: Invite your clients (switch)

| Frame | Verdict | What differs |
|---|---|---|
| switch-phone-1-lock-screen | PASS | No reference exists, which is correct. It is a believable iOS lock screen: date, large time, a Mail notification with the real invite subject, torch, camera and home indicator. |
| switch-phone-2-join-safari | **FAIL** | The iOS Safari line is correct (`setupGuideCopy.js` `joinIOS`). But the real Join page has the consent line under Accept invite: "By accepting, you confirm you're 18+ and agree to our Terms of Service and Privacy Policy". The mock leaves a blank gap there. Because this is a legal line on the screen where the client accepts, it must be shown. The "What happens next" list can fall below the fold. Safari's left control should be the small/large "AA" glyph, not plain "AA" (minor). |
| switch-phone-3-today | **FAIL** | Sam joined a minute ago and has logged nothing, but the mock shows Quick add with four foods. In the real app, Quick add renders only when `frequentFoods.length > 0`, which comes from the client's own log history (`Log.jsx:600-606, 2532`). A new client sees the empty state and then the Add food / Scan barcode / Copy day row. `featureFrames.jsx:401` reuses the NutritionEmpty that has Quick add. |
| switch-desk-1-check-list | **FAIL** | The dialog content matches. The backdrop does not: the app's top bar stays bright and the "9+" badge shows beside the dialog. This is the same fault as checkins-desk-2. |
| switch-desk-2-not-joined | PASS | The last roster rows, then Invite a client (Client email, Send invite, "Invite a list, or with targets"), NOT JOINED YET · 2, and rows with Copy link / Resend / Delete. At 720 the check-in cells are hidden, as documented. |
| switch-desk-4-joined | **FAIL** | The payoff is not on screen. The frame should show Sam's new grey "Joined today" row. The count drops to "NOT JOINED YET · 1", but the visible roster rows are Tom and Ava. The Sam row (`featureFrames.jsx:417`) is added at the top of a bottom-anchored list (`.lp-x-page.is-bottom`, `featurePage.css:213`), so it is pushed up out of view under the top bar. Put Sam's row next to the Invite card (the bottom of the list), or scroll it into view. |

## Tally

12 PASS, 14 FAIL. Brand, device chrome and the four known faults are fixed across all frames. The failures are about fidelity inside the screens: missing permanent controls, a dialog backdrop that skips the top bar, clipping at the 720 window's right and bottom edges, figures that contradict each other, a missing legal line, and two states the real app would not show.

## Fix list for the engineer (round 2)

1. Clients tab, phone (spot-1, spot-3): add the view chips and the search / WORST FIRST row between "3 check-ins to review" and the list.
2. Hugo's record, phone (spot-2): use the phone tile labels (Streak, 7 days, 30 days, Best week), put Daily/Weekly under the title, and use tile figures that agree with six days of no log.
3. Maya's Today (switch-4): make the totals equal the listed meals, and end the Nutrition card with the Add food / Scan barcode / Copy day row.
4. Check-in form (checkins-phone-1): restore the streak icons and "You're on a roll", and keep "N days" on one line as in the app.
5. Desktop dialogs (checkins-desk-2, checkins-desk-3, switch-desk-1): the scrim dims the app's top bar as well, and the dialog sits fully inside the window with its bottom edge visible.
6. Compare dialog: grey ↑/↓ weight deltas, the "days", "of target" and "a day" units, the NOTES FOR COACH row, and dates that agree with "Week of Nov 29".
7. Client record desk frames (report-desk-1/2/3): nothing clipped at the right edge, add "Suggested meals" to the rail, and show the post-send state under the toast.
8. Join page (switch-phone-2): add the 18+ / Terms / Privacy consent line under Accept invite.
9. Sam's Today (switch-phone-3): the empty state with no Quick add, then the Add food row.
10. Joined frame (switch-desk-4): Sam's "Joined today" row visible on screen.

After the fixes, regenerate the compare images for the 14 failed frames. I re-review only those, plus a spot check of the passed frames for regressions.
