# Landing: Features menu and flow demos, copy

Owner: marketing. Skills used: gardnr-design (tokens; the landing is always-dark), anti-ai-writing, dumbify. hallmark and frontend-design were not loaded; the landing's own look was extended, not redesigned.
Source of truth in code: `src/pages/landingContent.js` (`nav.features`, `featureGroups`, `flows`). Each line there has a `// fact:` comment; this table repeats them.
Not claimed: price, trial, card, offline, push, "no app store", data export, any outcome ("clients log more"), any competitor by name. Em dashes: none.

## Menu (top bar button "Features", `nav.features`)
Footer line in the panel: "Free while we're in early access" (landingContent `nav`/hero trust, BILLING_ENABLED false, App.jsx).

| Group | Item (icon) | One line | Block id | Code fact |
|---|---|---|---|---|
| Spot | Who needs you today (list) | Your client list, sorted by who needs you first. | f-attention | CoachDashboard.jsx:158,705-708 sort keys; attentionLevel.js:66-68 |
| Spot | Check-ins (inbox) | Every check-in waiting on you, in one queue. | f-checkins | CheckinQueue.jsx:19,158 "Check-ins to review" |
| See why | Daily grading (grid) | Every day graded against that client's target. | f-grading | attentionLevel.js:91; ComplianceHeatmap.jsx:21-38; targetHistory.js:1-7 |
| See why | Weekly report (doc) | Drafted from the week's logs. You edit and send. | f-report | ClientView.jsx:124, 3275-3295 |
| See why | Progress and trends (trend) | Weight, calories, steps and cardio over time. | f-trends | ClientView.jsx:186,264; TrendsPanel.jsx:9-16 |
| Act | Nudges (bell) | One tap to a client who went quiet. | f-nudges | nudgeReason.js:11-24; ClientView.jsx:1009-1032 |
| Act | Call prep (clip) | A private brief before you talk to a client. | f-prep | ClientView.jsx:117-119; supabase/functions/call-prep/index.ts:118,135-147 |
| Act | Suggested meals (plate) | Add a meal. It shows on the client's Today tab. | f-meals | suggestedMealsCopy.js:9,16 |
| Switch | Invite your whole list (users) | Paste your clients, up to 50 at a time. | f-invite | InviteListSheet.jsx:9-14,149; inviteList.js:12 (MAX_INVITES) |
| Switch | Bring their history (upload) | Clients import past food and weigh-ins. | f-history | HistoryImport.jsx:9-14 |

Switch group lede (page only): "Moving over from another app or a spreadsheet?"

## Section: "The whole loop" (`#loop`)
- Eyebrow: The whole loop
- H2: Spot who's slipping, see why, then do something about it.

### Feature blocks (heading, copy)
- f-attention. **Who needs you today.** Your client list sorts by attention. Clients who stopped logging sit at the top, with how many days it's been. You can also sort by compliance, last log or check-in.
- f-checkins. **Check-ins in one queue.** Every check-in your clients have sent waits in one list until you review it. Open one, read it, leave a note, move to the next. (CheckinQueue.jsx:132 reviewed + coach_comment)
- f-grading. **Every day graded against the target.** Each day is compared with that client's own target, so you see 18/28 days on target and not just whether they logged. Change a target later and the past days keep the target they had. (18/28 is an example in the app's own "x/y days on target" format.)
- f-report. **Weekly report, already drafted.** Gardnr drafts each week's report from what the client logged. You edit it and send it. It doesn't go to the client until you do.
- f-trends. **Progress and trends.** Weight, calories, steps and cardio over time sit on each client's record, with tape measurements. Each row shows the average now and which way it's moving. Open a row for the chart. (Average and direction are TrendsPanel.jsx:9-16, the client's own Progress tab; the coach record has the charts and measurements, ClientView.jsx:264.)
- f-nudges. **Nudges.** When a client has gone quiet or a check-in is due, a Nudge button shows on their record. One tap sends it. You can nudge the same client once every 48 hours. (No channel claimed.)
- f-prep. **Call prep.** Before a call, one tap drafts a private brief from the client's real numbers: what to bring up and questions to ask. Only you see it.
- f-meals. **Suggested meals.** Add a meal for a client and it shows on their Today tab, in the slot you pick. They log it in one tap, and you see how many of the last 14 days they did.
- f-invite. **Invite your whole list.** Paste names and emails or pick a CSV, up to 50 at a time. Add starting targets for each client and they're already set when the client joins.
- f-history. **Bring their history.** Clients can import past food totals and weigh-ins from another food-tracking app or a spreadsheet. Those days show up in their trends. They aren't graded. (Competitor apps are deliberately not named.)

## Flow 1: "A morning in Gardnr" (`#flow-spot`)
Eyebrow: A morning in Gardnr. Heading: From the client list to a sent nudge.
| Step | Label | Caption | Fact |
|---|---|---|---|
| 1 | See who needs you | The list ranks by attention. Hugo Bennett, 6 days no log, is at the top. | attentionLevel.js:66-68; CoachDashboard.jsx:561-570 |
| 2 | Open the record | His days are graded against his target. The empty days show where he stopped. | ComplianceHeatmap.jsx:21-38 |
| 3 | Send a nudge | One tap. You can nudge a client once every 48 hours. | ClientView.jsx:2898 "Nudge to log", :1026 |
| Result | Nudge sent to Hugo Bennett. | (app toast text) | ClientView.jsx:1032 |

Drawn screen text, all the app's own: rows "6 days no log", "Never logged", "3 days no log", "Logged today" (attentionLevel.js:66-70); button "Nudge to log"; caption "Calories vs target, last 14 days"; tag "Sample data". Client names are the hero's sample clients.
Alt text: see `flows.spot.alt`.

## Flow 2: "Moving over" (`#flow-switch`)
Heading: Switch in three steps.
| Step | Label | Caption | Fact |
|---|---|---|---|
| 1 | Paste your list | Names and emails, or a CSV. Up to 50 at a time, with starting targets if you have them. | InviteListSheet.jsx:161-169; inviteList.js:12,55-57 |
| 2 | Check the list | Each row is checked first. Anyone who can't be invited says why, and the rest are ready. | InviteListSheet.jsx:9-14,189-196 |
| 3 | Send the invites | One tap. Their starting targets go with the invite. | InviteListSheet.jsx:211; inviteList.js:4-7 |
| Result | Sam's first day is graded against the targets you set. | | invitations.plan applied on accept; attentionLevel.js:91 |

Drawn screen text: "Invite a list", "Check list", "Send 2 invites", "2 invites emailed." (InviteListSheet.jsx:149,210-230), "Won't be sent: already your client" (BLOCKED, :12), "Logged today", "2,100 cal · 160 P" (planSummary, inviteList.js:103-114).
Alt text: see `flows.switch.alt`.

## Notes for PM / designer
- Menu has 10 items (founder asked ~8-10). History import is a client action, so the copy says "Clients import".
- Flow 2's result is an illustration of a normal path, not a measured outcome; the "Sample data" tag is on the screen.
