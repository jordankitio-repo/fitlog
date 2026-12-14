# Coach tab (client) — inventory of the shipped page

Source of truth for the look-only templates. Every row here must appear in a frame; nothing else may.
Read from branch `feat/coach-template` (worktree), 2026-12-14. Strings are verbatim.

## 1. Breakpoints and surfaces

| Width | What renders | Code |
|---|---|---|
| ≤600 (phone) | Page; **All reports** → pushed **Reports** panel (back "Coach"); card/row → pushed **Report** page (back "Coach" or "Reports"); bell → notifications **sheet** (bottom); avatar → Profile tab | `Coach.jsx` 391-394, 554-565; `PushPanel.jsx` |
| 601–1023 | Same page; **All reports** → Modal sheet "Reports" (max 560); report → Modal sheet "Report" (max 560, tall); bell → dropdown 360 wide | `Coach.jsx` 396-398, 566-580; `NotificationCenter.jsx` 445 |
| ≥1024 and ≥3 reports | **Rail** (320, "Reports" + count) left + thread right; "All reports" link hidden; report opens **in the pane** (`/reports/:id`) with "Back to conversation" | `Coach.jsx` 235, 247-260; `index.css` 699-713 |
| ≥1024 and <3 reports | No rail; same as 601–1023 | `RAIL_MIN_REPORTS = 3` |

Island tabs (client, as shipped): **Progress, Today, Coach, Profile** (4, Coach may carry a red count badge; aria "Coach, N unread"). `NavBar.jsx` 86-91. Note: CONTRACT lists three; the code has four.

## 2. Page states (`Coach.jsx`)

| State | Trigger | Renders |
|---|---|---|
| Loading | `!threadLoaded` | Skeleton: 44 circle + 160×22 bar; four 56-tall bubbles at 70/55/80/45% alternating left/right; 44 full-width bar (composer) |
| No coach | no active `coach_clients` row | h1 **"Coach"**; EmptyState title **"No coach connected"**, description **"Messages and reports from your coach will appear here."** No composer |
| Empty thread | no messages, reports or photo requests | Head; **"No messages yet. Say hello."**; composer |
| Thread | items exist | Head; optional "Show older messages"; rows; composer |
| Paused | `paused_until >= today` | Status line **"Coaching paused until {Mon D}"** (en-US short, e.g. "Dec 21") |
| Coach away | rpc `my_coach_paused` true (wins over pause) | Status line **"Your coach's Gardnr account is paused. Messages will wait for them, and your logging carries on as normal."** |
| Default status | neither | **"Your coach"** |

## 3. Head (`.coach-head`)

| Element | Detail |
|---|---|
| Coach avatar | 44, photo or initials (primary-dim fill, primary ink) |
| h1 | coach `full_name`, fallback **"Your coach"** |
| Status line | 13px muted, one of the three strings above |
| All reports link | only if `reportCount > 0`: **"All reports"** + muted count (tnum) + right chevron 14; `ds-disclosure`. Hidden when the rail shows |
| Bell + own avatar | NOT on the shipped Coach page today (phone has the slim top bar: logo, bell, avatar 30). Today/Progress put them in the title row (see §8) |

## 4. Thread rows (`coachThread.js` + `Coach.jsx` 298-357)

| Row | Rule | Strings / look |
|---|---|---|
| Show older messages | `hasOlderMessages(total, loaded)` (window 50) | up chevron + **"Show older messages"**; while loading **"Loading…"** (disabled) |
| Day separator | first row of each calendar day | `dayStamp`: **"Today"**, **"Yesterday"**, weekday (**"Friday"**) within 7 days, else **"Dec 4"** (+ year if not this year) |
| Coach message | left, max 78% | pre-wrap text; continuation (same sender same day) drops the 8 top margin |
| Own message | right, primary-dim tint | same |
| Receipt | ONLY under the client's last own message that has `read_at` | **"Read {relativeTime}"**: "just now", "N minutes ago", "N hours ago", "yesterday", "N days ago", "Dec 4". Absent when unread (no "Delivered") |
| Report card | up to 8 latest reports in thread; full width; never a continuation | eyebrow **"Weekly report"** + **"Unread"** (primary, only if `!read_at`); subject (if any); lead = first paragraph, 2-line clamp; right chevron 16 |
| Photo request card | see §6 | |

Composer: Textarea 1 row, grows (field-sizing) 44→140, placeholder **"Message {coach first name}…"** (fallback "Message your coach…"), aria-label **"Message your coach"**; Enter+Cmd/Ctrl sends; draft kept in localStorage. **"Send"** primary button, min-height 44, disabled when empty, spinner while sending. `?action=compose` scrolls to and reveals the composer.

## 5. Reports surfaces (`Reports.jsx`)

| Surface | Contents |
|---|---|
| ReportArchive (list) | Loading: 4 skeletons 76 tall. Empty: **"No reports yet"** / **"When your coach sends a weekly report, it will appear here."** Month labels (`byMonth`: "December", "November 2025" if not this year). Rows (`ReportRow`): title = subject or relative time; when = relative time (only if subject); **"Unread"**; lead one line ellipsis (2-line clamp in the rail); right chevron 16; active row = primary-dim (rail). Paging 20: **"Show older reports"** + muted **"{n} of {total}"** with down chevron; **"Loading…"** |
| ReportReader | Back link **"All reports"** (page) or **"Back to conversation"** (pane), none in sheet/pushed. Loading: 48×240 + 320 skeletons. Missing: **"Report not found"** / **"It may have been removed."** Title h1 = subject, or **"Weekly report"** on the pushed page. Byline: avatar 40, coach name (fallback **"Your coach"**), relative time. Prose 16/1.75 (leading H1 dropped). Foot nav: **"Previous"** (left chevron, older report's relative time) and **"Next"** (right chevron, newer) |
| Pushed panel (phone) | Back button: left chevron 20 + label (**"Coach"** or **"Reports"**), primary colour, 44 tall; title h1 **"Reports"** for the list; label "Report" (aria) for the reader. Swipe from left edge goes back |
| Modal sheet (601+) | Header title **"Reports"** / **"Report"** + close ✕ (aria **"Close"**); backdrop closes |
| Rail (≥1024) | Eyebrow **"Reports"** + count; archive rows |

## 6. Photo request card (`PhotoShareCard.jsx`)

| State | Renders |
|---|---|
| All | eyebrow **"Photo request"**; **"{First} asked to share your progress photos from {date} and {date}."** |
| Image loading | 180×240 skeleton |
| Image missing | **"These photos were removed."** |
| Image | before/after image, alt "Before and after, {date} and {date}" |
| Pending | **"{First} can save this image and post it to show their clients' results."** + **"Allow"** (primary sm) + **"Don't allow"** (muted sm); spinner on the pressed one, both disabled while busy; Allow disabled if image missing |
| Error | red note: one of "Couldn't do that. Try again." / "This was already answered." / "This is no longer shared." / "Some of these photos were removed, so there is nothing to share." (others are coach-side) |
| Allowed | **"You allowed this on {Mon D}."** |
| Declined | **"You didn't allow this."** |
| Revoked | **"You stopped sharing this on {Mon D}."** |

## 7. Bell (`NotificationCenter.jsx`)

Button aria **"Notifications"** / **"Notifications, N unread"**, red CountBadge ("9+" cap). Phone: bottom sheet; header **"Notifications"** + **"Clear all"** (when >1 events) + **"Done"**. Empty: **"You're all caught up."** Groups (when both): **"Needs attention"**, **"Recent"**. Client rows seen from Coach: "{Coach first} updated your targets", "{Coach first} reviewed your check-in" (+ comment), "{Coach first} sent a reminder" / "Log your meals today", "Weekly check-in due" / "Tell your coach how it went", "Progress view paused" / "No nutrition logged for N days" (red), "Progress view reopened" / "Log within 48 hours to keep it open". Rows: avatar 30, title 14/500, sub 13, time 11; new alerts on primary-dim.

## 8. Title row decision (template)

Shipped Today/Progress: title left, bell + client avatar right, in the title row (no slim top bar). Shipped Coach head: coach avatar + name + status + "All reports N ›". Reconciled as one grid, nothing dropped:

```
[JR 44] Jordan Reyes (h1 28/600)            [bell 36][AL 44]
        Your coach (13, text-dim)      [All reports 12 ›]
```
- Row 1: coach avatar, coach name (h1), then the Progress cluster (frosted 36 bell, 44 own avatar, 12 apart).
- Row 2, under the name: status line, and the All reports chip right-aligned on the same line; the chip wraps to its own line when the status is long (paused, away).
- No coach: plain h1 "Coach" with the same bell + avatar cluster.
- Long names hyphenate (`hyphens: auto`, WebKit) and wrap under row 1.

## 9. Section map for the templates

| Section | Frames |
|---|---|
| A Coach page – states | A1 loading, A2 no coach, A3 empty, A4 thread, A5 draft, A6 paused, A7 coach away, A8 long |
| B Photo request card | pending, busy, error, missing image, allowed, declined, revoked |
| C Reports list and reader | pushed list (loading/empty/rows/paging), pushed reader (loading/missing/full/prev-next), from Reports vs from Coach back labels |
| D Bell sheet and wider screens | notifications sheet (empty/rows/groups), 601–1023 modal sheets, ≥1024 rail + pane |
