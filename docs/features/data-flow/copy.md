# Data-flow: light destinations (copy, marketing)

2026-12-05. Skills: copywriting, copy-editing, anti-ai-writing, dumbify. Scope: the two landing flows only. This replaces the earlier six-scene copy. Founder: "the destination is too heavy". Each flow ends on one or two small cards, not a second phone.

Unchanged, keep main's words exactly (79eaef7, `landingContent.js` `flows`): eyebrows, h2s, lede, all three step names and details in both flows. The step list and the coach's phone stay as they are. Words inside the cards are real app strings, copied verbatim, so they are not listed as new copy.

Rules held: no price, trial or card; no competitor; no em dashes; never "live", "instant", "real time", "now", "automatically", "pushed"; no "graded" for a new client (48h grace); no Suggested meals; status is plain coloured text.

Limits: labels <= 28 chars, cue <= 36, srSummary <= 300 ending "Sample data."

## Flow A: From the client list to a sent nudge

Source (unchanged): Hugo's row and Nudge button in Alex's Clients.

| Slot | Text | Chars |
|---|---|---|
| `labels[0]` (mail card) | Hugo's email | 12 |
| `labels[1]` (bell card) | Hugo's notices | 14 |
| `cue[0]` (under mail card) | If Hugo gets nudge emails | 25 |
| `cue[1]` (under bell card) | Stays until Hugo logs | 21 |

Card contents (real strings, verbatim):
- Mail card: `Gardnr` / `Time to log your day`.
- Bell row: `Alex sent a reminder` / `Log your meals today`.

Lines: Nudge button to the mail card, Nudge button to the bell row. Draw the mail line fainter than the bell line, so "if" reads as a condition.

srSummary (about 290): Alex sees Hugo has not logged in 6 days and taps Nudge. In Hugo's notices: Alex sent a reminder, Log your meals today. If Hugo gets nudge emails, a message from Gardnr arrives too: Time to log your day. Sample data.

Code facts (this worktree):
| Claim | Fact |
|---|---|
| Nudge button on a quiet client's row | `src/pages/CoachDashboard.jsx:867` (Button), `:356-381` (nudgeClient) |
| One nudge per client every 48 hours | `supabase/functions/nudge-client/index.ts:65` (`too_soon`), toast `CoachDashboard.jsx:374` |
| In-app notice "Alex sent a reminder" / "Log your meals today" | `src/components/NotificationCenter.jsx:210` |
| Notice shows for 48 hours, and goes once the client logs today | `src/utils/clientStats.js:177,222-226` (`nudged: nudgedRecently && !loggedToday`) |
| Notice is written even if the email is off | `nudge-client/index.ts:93-96` (`last_nudged_at` written either way) |
| Email only if the client has not turned nudge emails off | `nudge-client/index.ts:97` (`wantsEmail(... 'nudge')`) |
| Email from "Gardnr", subject "Time to log your day" | `nudge-client/index.ts:115` (`Gardnr <noreply@gardnr.fit>`), `supabase/functions/_shared/nudgeEmail.ts` default branch (`subject = 'Time to log your day'`) |

Not claimed: delivery time, that Hugo opens it, that he logs after.

## Flow B: Switch in three steps

Source (unchanged): Invite a list, Check the list, then Send in Alex's phone.

| Slot | Text | Chars |
|---|---|---|
| `labels[0]` (targets card) | Maya's targets | 14 |
| `labels[1]` (roster card) | Alex's Clients | 14 |
| `cue[0]` (under targets card) | Set when Maya accepts | 21 |
| `cue[1]` (under roster card) | When Alex opens Clients | 23 |

Card contents (real strings, verbatim):
- Targets card: Maya's Today macro strip with her pasted targets and empty bars: `Calories` `0` `of 2,000` | `Protein` `0g` `of 150g` | `Carbs` `0g` `of 200g` | `Fat` `0g` `of 67g`. Targets only. Do not draw logged food or "540 of 2,000": she has not logged yet, and that would imply a day she did not have.
- Roster card: Maya's row with `Joined today` in grey plain text (setup tone). No grade colour, no pill, no dot, never "graded".

Lines: Send/Done to Maya's targets card, and to Maya's row. Draw the roster line last, after the cue is already visible, so it reads as the next state, not a push.

srSummary (about 265): Alex pastes a list of clients with their starting targets and sends 3 invites. Maya accepts on her phone, and her targets are already set. When Alex opens Clients, Maya is on the list as Joined today, in grey. Sample data.

Code facts:
| Claim | Fact |
|---|---|
| Paste names and emails or a CSV, up to 50, with targets | `src/components/InviteListSheet.jsx:157-169`, `src/utils/inviteList.js:11,33` |
| Check the list, "Ready" rows | `InviteListSheet.jsx:149,185` (title, ready count), `:95` (status `Ready`) |
| Targets go with the invite and land when she accepts | `supabase/migrations/20261107000000_client_migration.sql:4-5` (accept_invitation writes the plan as targets, set by the coach) |
| Targets strip format "of 2,000", "of 150g" | `src/utils/todayCells.js:7-9` (`of ${num}${unit}`, toLocaleString) |
| New client shows grey "Joined today", not graded (48h grace) | `src/utils/attentionLevel.js:64` (`inGrace` returns tone `setup`), `src/utils/firstWeekCopy.js:7` (`Joined ${day}`), `src/utils/firstWeek.js:14-17` (`GRACE_MS` 48h) |
| Cue "When Alex opens Clients": the roster has no realtime feed | `src/pages/CoachDashboard.jsx` has no `.channel(` or `postgres_changes` (grep). Only ClientView's check-ins channel exists, `ClientView.jsx:785` |

Not claimed: that Alex is told when Maya accepts, how fast the row appears, that Maya is "on track".

## Phone widths (<= 768)

Pieces stack top to bottom. Same strings, no new ones, nothing shortened.

## Open points
- Cue "Set when Maya accepts" is a plain fact (migration lines above), not a roster claim, so it needs no "When Alex opens" wording. Owner: designer to place it under the card.
- Main's `result` slot for both flows (Flow A "On Hugo's phone" and its detail; Flow B "Today shows your targets") is replaced by the labels and cues above. Owner: engineer to drop it.
