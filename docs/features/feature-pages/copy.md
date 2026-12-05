# Feature pages: copy

Owner: marketing. Job #9, 2026-12-04. Skills used: copywriting, seo-audit, programmatic-seo, anti-ai-writing, dumbify (product-marketing positioning kept as in landing-features-menu/copy.md). gardnr-design for tokens only (engineer/designer own the look).
Rules applied: no price, trial or card; no competitor named; no "live", "instant", "real time", "automatic", "push", "offline", "no app store"; no em dashes; the switch page never says "graded"; check-ins never says the queue shows last week's answers. All strings are plain, ~8th grade.
Shared: primary CTA "Start free" (`landingContent.js:345`, href `/login?mode=signup&role=coach`). Tag near the animation: "Sample data" (`flows.sample`). Site name suffix in titles: "Gardnr". Footer trust line stays the landing's ("Free while we're in early access", billing off).
Em dash check and title/description lengths were run with a script (see bottom).

## Shared page furniture
- Links section heading: "More ways Gardnr helps". Link labels: Who needs you today / Check-ins / Weekly report / Switch to Gardnr (three of four shown, never itself). Plus link "See everything" to `/#features`.
- Closing CTA heading (all pages): "Try it with your own clients." Button: "Start free". Under it: "Free while we're in early access." (billing off, `App.jsx` BILLING_ENABLED false; same fact as `landingContent.js` trust lines.)
- Animation pause/play names: `flows.pause`/`flows.play`. Hidden summary per page is below ("Alt").
- Connector: no text.

---

## 1. /features/who-needs-you-today

**H1:** Know which clients went quiet, without opening each one.
**Subhead:** Your client list opens sorted by who needs you first. A client with no log for 4 days turns red and moves up your list.
Fact: opens sorted by attention: `CoachDashboard.jsx:158` (`useState('attention')`), red-first: `attentionLevel.js:57` (`TONE_RANK` red 0) and sort at `CoachDashboard.jsx:547-551`. Red at 4 days: `attentionLevel.js:33` (`STALE_LOG_DAYS = 4`), `:67`.
**Title (<=60):** Client Compliance Tracking for Nutrition Coaches | Gardnr
**Meta description (<=155):** See which clients stopped logging. Gardnr sorts your client list by who needs you first, with days since their last log. Free in early access.
**Targets:** client compliance tracking for nutrition coaches; how to know which clients stopped logging; nutrition coach client tracking app; client accountability app for coaches; track client food logs as a coach.

### Animation (client phone, then coach desktop). Sample client: Gia Ferrante.
| Step | Label | Caption | Phone | Desktop | Fact |
|---|---|---|---|---|---|
| 1 | Gia logs | Gia logs her day. Her row says Logged today. | Today screen with a meal added | Gia's row, "Logged today", green | `attentionLevel.js:70` |
| 2 | Two days pass | Nothing new from Gia. Her row says 2 days no log, in yellow. | Today screen, empty, label "2 days later" | "2 days no log", yellow | `attentionLevel.js:68` (`d >= 2`) |
| 3 | Four days pass | Still nothing. Her row says 4 days no log, in red, and moves up. | Empty Today, "4 days later" | "4 days no log", red, row moves to the top | `attentionLevel.js:67`; sort `CoachDashboard.jsx:547-551` |
| Result | Gia is first on your list. | | | | same |
Day label text: "Day 1", "2 days later", "4 days later". Days pass; the animation never says live, instant or alerts.
**Alt (<=300):** A client's phone shows an empty Today screen. Two days later her row on the coach's list reads 2 days no log in yellow. At four days it reads 4 days no log in red and moves to the top of the list. Sample data.

### How it works (3 steps)
1. **Clients log on their phone.** Food, weight, steps and cardio go in from the client's Today screen. (`Dashboard.jsx`, client app; same facts as hero subhead.)
2. **Gardnr counts the days.** Each row shows how long since the last log. 2 to 3 days is yellow, 4 or more is red. (`attentionLevel.js:67-68`)
3. **Your list sorts for you.** Red rows sit at the top. You can also sort by compliance, last log or check-in. (`CoachDashboard.jsx:705-708`)
Note for engineer: a client's first 48 hours show a grey "Joined ..." status, not red (`attentionLevel.js:64`); nothing on this page needs to mention it.

---

## 2. /features/check-ins

**H1:** Read every check-in in one place, with the week's numbers beside it.
**Subhead:** Your clients send a check-in. It waits in one queue with that week's logged numbers next to their answers, and you can compare it with the last one.
Fact: queue `CheckinQueue.jsx:158` ("Check-ins to review"); numbers on the check-in `CheckinWeek.jsx:3-7`; compare `ClientView.jsx:4034` ("Compare" button), `CheckinCompare.jsx:11-14`. Not claimed: last week's answers in the queue (team-log Q1).
**Title (<=60):** Client Check-in App for Nutrition Coaches | Gardnr
**Meta description (<=155):** Clients fill in their check-in on their phone. You review it in one queue with that week's numbers, and compare it with the last one. Free in early access.
**Targets:** client check-in app for nutrition coaches; weekly check-in form for coaching clients; online coaching check-in software; review client check-ins in one place; compare client check-ins week over week.

### Animation. Sample client: Ava Lindqvist.
| Step | Label | Caption | Phone | Desktop | Fact |
|---|---|---|---|---|---|
| 1 | Client fills it in | Ava answers her check-in questions. | Check-in form, answers filled | (dimmed) | `Dashboard.jsx:1362` (check-in card), `:1478` |
| 2 | She submits | One tap on Submit check-in. | Button "Submit check-in" pressed | Check-in appears in "Check-ins to review" with that week's numbers | `Dashboard.jsx:1478`; `CheckinQueue.jsx:158`; `CheckinWeek.jsx:3-7` |
| 3 | Compare with the last one | Open Compare to see this check-in beside the previous one. | (done state) | Two columns, this check-in and the previous | `ClientView.jsx:4034`; `CheckinCompare.jsx:11-14` |
| Result | This week beside the last one. | | | | `CheckinQueue.jsx:132` (reviewed + note) |
**Alt (<=300):** A client fills in her check-in on her phone and taps Submit check-in. On the coach's screen it appears in Check-ins to review with that week's numbers beside her answers. Compare then shows it next to the previous check-in. Sample data.

### How it works
1. **Your client fills in the check-in.** On their phone, in the app. (`Dashboard.jsx:1358-1362,1478`)
2. **It lands in one queue.** Every check-in waiting for you is in Check-ins to review, with that week's logged numbers beside the answers. (`CheckinQueue.jsx:158`, `CheckinWeek.jsx:3-7`)
3. **Review, compare, move on.** Leave a note, mark it reviewed, or compare it with the last one from the client's record. (`CheckinQueue.jsx:132`, `ClientView.jsx:4034`)

---

## 3. /features/weekly-report

**H1:** Start every weekly report from a draft, not a blank page.
**Subhead:** Open Weekly report on a client and Gardnr drafts it from their week of logs. You edit it, then send it.
Fact: `ClientView.jsx:124` ("Draft to review, then send"; busy "Drafting report…"); draft from the week's meals, weight, cardio, steps, check-in `:1690-1730`; edit `:3276-3300`; "Send to client" `:3309`; toast "Report sent to client." `:1798`. Drafted when the coach opens it, not on its own. No email promise (`notify-report` is conditional). Spec cites `:1797` for the toast; actual line is 1798.
**Title (<=60):** Weekly Client Report for Nutrition Coaches | Gardnr
**Meta description (<=155):** Gardnr drafts a client's weekly report from what they logged. You edit it and send it. Built for nutrition coaches. Free in early access.
**Targets:** weekly client report template for nutrition coaches; nutrition coaching progress report; client progress report app; weekly check-in report for coaching clients; write client reports faster.

### Animation. Sample client: Tom Byrne.
| Step | Label | Caption | Phone | Desktop | Fact |
|---|---|---|---|---|---|
| 1 | A week of logs | Meals, a weigh-in, steps and a workout, logged through the week. | Today screen with the week's entries | (dimmed) | `ClientView.jsx:1690-1730` |
| 2 | Open Weekly report | You open it. The draft is written from that week. | (done) | "Weekly report", draft appears | `ClientView.jsx:124` |
| 3 | Edit and send | Change the subject or any line, then Send to client. | (done) | Subject and text edited, button "Send to client" | `ClientView.jsx:3276-3309` |
| Result | Report sent to client. | | | toast text | `ClientView.jsx:1798` |
**Alt (<=300):** A client's week of logs on her phone. On the coach's screen the Weekly report opens with a draft built from that week. The coach edits the text and taps Send to client. A message reads Report sent to client, and the report shows in the client's Reports as Unread. Sample data.

### How it works
1. **Your client logs through the week.** Meals, weight, steps and cardio, and the check-in if they send one. (`ClientView.jsx:1690-1730`)
2. **You open Weekly report.** Gardnr drafts it from what they logged. It stays a draft. (`ClientView.jsx:124`)
3. **You edit and send.** Change anything, then Send to client. Nothing goes out until you do. (`ClientView.jsx:3276-3309`; matches `landingContent.js` f-report)

---

## 4. /features/switch

**H1:** Move your whole client list over without typing each client in.
**Subhead:** Paste your clients, add starting targets if you have them, and send the invites. Each client accepts without a password and arrives with your targets set.
Fact: paste or CSV, up to 50 at a time `InviteListSheet.jsx:157-177`, `inviteList.js:11` (MAX_INVITES); starting targets `client_migration.sql:4-5` (`accept_invitation` writes the plan as the client's targets); accept without a password (new client types a name then taps Accept invite; existing account enters an emailed code) `Join.jsx:11-20`. Never says graded: first 48h are grace, grey, not graded (`attentionLevel.js:64`).
**Title (<=60):** Move Your Coaching Clients Over in One List | Gardnr
**Meta description (<=155):** Paste your client list, add starting targets, and send the invites. Clients accept without a password and arrive with your targets. Free in early access.
**Targets:** switch client tracking app for coaches; move coaching clients to a new app; import clients into coaching software; migrate nutrition coaching clients; invite multiple clients at once.

### Animation. Sample clients: Sam Ortiz and Priya Nair.
| Step | Label | Caption | Phone | Desktop | Fact |
|---|---|---|---|---|---|
| 1 | Paste and send | Paste names and emails. Add starting targets if you have them. Send the invites. | (empty) | "Invite a list", rows, button "Send 2 invites" | `InviteListSheet.jsx:149,211` |
| 2 | Client accepts | Sam opens the invite, adds her name and accepts. No password. | Join screen, name + one button | Sheet shows "Invites sent" | `Join.jsx:11-20`; `InviteListSheet.jsx:150` |
| 3 | Sam arrives set up | Her row is on your list with your targets already set. | Today with the targets | Row, grey "Joined today" | `client_migration.sql:4-5`; `attentionLevel.js:64` |
| Result | Sam is on your roster with your targets. | | | | same |
Grey status only. No grade colour, no "graded", no percent on target in the first 48 hours.
**Alt (<=300):** The coach pastes a client list and sends the invites. A client opens her invite, adds her name and accepts without a password. She then appears on the coach's list with the starting targets already set and a grey Joined today status. Sample data.

### How it works
1. **Paste your list.** Names and emails, or a CSV, up to 50 at a time. Add starting targets for any client. (`InviteListSheet.jsx:157-177`, `inviteList.js:11`)
2. **Check it, then send.** Anyone who can't be invited says why, and the rest go out. (`InviteListSheet.jsx:19-24,207`)
3. **Clients accept and start.** They accept without a password, and their Today screen has your targets. (`Join.jsx:11-20`, `client_migration.sql:4-5`)

---

## Verified-claims block for landingContent.js (paste as comment; engineer adds strings)
- "sorted by who needs you first" -> CoachDashboard.jsx:158,547-551; attentionLevel.js:57
- "red at 4 days no log, yellow at 2 to 3" -> attentionLevel.js:33,66-68
- "check-in waits in one queue with that week's numbers" -> CheckinQueue.jsx:158; CheckinWeek.jsx:3-7
- "compare it with the last one" -> ClientView.jsx:4034; CheckinCompare.jsx:11-14
- "drafted from the week's logs; you edit and send" -> ClientView.jsx:124,1690-1730,3276-3309
- "Report sent to client." -> ClientView.jsx:1798
- "paste, up to 50, starting targets" -> InviteListSheet.jsx:157-177; inviteList.js:11
- "accept without a password" (not "one tap": new client types a name; existing account enters an emailed code) -> Join.jsx:11-20
- "arrives with your targets set" -> client_migration.sql:4-5
- "turns red and moves up your list" (not "to the top": a longer-silent red stays above) -> attentionLevel.js:67; CoachDashboard.jsx:561-573
- "Obstacles" is a required check-in field (draw it, not notes, in the form mock) -> Dashboard.jsx:638-639,1456; label in review CheckinReview.jsx:19
- "report shows in the client's Reports as Unread" (no email claim) -> Reports.jsx:53; insert ClientView.jsx:1785-1792
- NOT claimed: "live", "instant", any email always arriving, "graded" on switch, last week's answers in the queue, AI by name, any time saving.
