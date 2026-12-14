# Coach tab templates: PM review (scope and completeness)

2026-12-14. Checked the 30 screens (60 previews) against `Coach.jsx`, `Reports.jsx`, `PhotoShareCard.jsx`,
`NotificationCenter.jsx`, `coachThread.js`, `useCoachUnread.js` and `inventory.md`.

## 1. Verdict
**APPROVE WITH CHANGES.** Everything the shipped page does is in the set, and no feature was added. Fix the two
MUSTs below before this goes to an engineer.

## 2. Findings

**MUST 1. The docs contradict the founder's decisions (README, inventory §8, CONTRACT).**
README "Decisions to flag in review" still says bubbles and cards are frosted glass, the client bubble is green-tinted
glass, and the chip sits beside "Your coach". Inventory §8 still draws the client's own avatar `[AL 44]` in the
title row. CONTRACT rules 2 and 3 say three tabs and "bell and own avatar". An engineer who reads these builds
what rounds 2–4 removed. *Fix:* rewrite README "Decisions" and inventory §8 to match rounds 2–4. Mark the
superseded CONTRACT lines. One source of truth.

**MUST 2. The bell sheet (D1, D2) changes a shared component, and half of it is not drawn.**
`NotificationCenter` is the same bell on Today and Progress, and both are already shipped. Wider row padding (20,
shipped 16) and 15px "Clear all" / "Done" in 44px targets would change those pages too. The 360-wide dropdown
(601px and up) uses the same list and has no frame. *Fix:* the founder decides (question 1). If yes, add a dropdown
frame (tablet or desktop) and list Today and Progress in the build's QA.

**SHOULD 3. The Coach tab badge does not match the data (A4, B1–B6, C4–C8 vs C1, C1b).**
The badge counts unread messages plus unread reports. Opening the thread clears messages only. So A4, which shows an
"Unread" report card, needs a "1" on the Coach tab, as C1 has. *Fix:* draw the badge from the frame's data.

**SHOULD 4. States clients will hit are missing.** Add one frame each, or a written rule:
- **Very long report subject.** The shipped card title has no line limit. Show it on the thread card, the list
  row (subject + date + "Unread" on one line) and the reader title.
- **Several unread reports in a row.** A client back from a break gets up to 8 report cards in the thread, each
  "Unread", with a badge of 3 or more. This is the "slipping client comes back" moment our product is about.
- **Keyboard up (phone).** The composer is now pinned glass above the island. Draw or state where it sits while
  typing, and whether the island hides. Every message goes through this.
- **Composer at its 140px cap**, scrolling inside, and how much thread is left above it.

**SHOULD 5. Auto-hyphenation breaks a person's name (A8).** "Featherstonehaugh" is drawn as "Featherstone-
haugh-Okonkwo", so it reads as a three-part name. The shipped page does not use `hyphens: auto`. *Fix:* for names,
wrap with `overflow-wrap` only and never add a hyphen.

**NIT 6. Smaller states not drawn.** These reuse drawn parts, but put them in a states table for the engineer:
"Loading…" on "Show older messages" and "Show older reports"; "Don't allow" busy; the other three photo error lines
(longest: "Some of these photos were removed, so there is nothing to share."); an old report card in the thread
with no subject; a day separator with a year; reader loading and not-found inside the desktop pane; rail loading;
"9+" badge cap.

**Checked and fine.** No added strings, controls or routes: I searched the sources for delivered, failed, retry,
typing, reply, attach and similar words. The only reshapes are the founder-approved header changes. The A1
skeleton's second bar stands in for the status line, which is fine. Every inventory string, conditional row and
breakpoint surface has a frame.

## 3. Questions for the founder
1. **Should the bell sheet changes apply to every page, or stay as shipped?** *Recommend:* apply them everywhere,
   because 44px targets are a standing rule. QA Today and Progress in the same pass.
2. **A failed send is silent today, as shipped.** The code only logs the error. The draft stays and Send works
   again, but nothing tells the client. If the thread fails to load (for example offline), the page says "No
   messages yet. Say hello." A client can think they told their coach something when they didn't. A look-only
   redesign can't fix this. *Recommend:* a small follow-up fix after the redesign merges (lean process).

## 4. Backlog ideas (not in this redesign)
- Visible send failure: "Couldn't send. Try again." with the draft kept (needs copy).
- A load-error state for the thread instead of the empty-thread line.
- Report headings as h2/h3 (already listed in README).

## 5. Acceptance criteria for the build (yes/no)
1. Every string in inventory §2–§7 renders word for word. Existing tests pass.
2. No change to queries, `coachThread.js`, `reportFeed.js`, `photoShare.js`, `useCoachUnread.js` or routes.
   The diff is markup and styles only.
3. Phone header: coach avatar, then name, then the status line right under it. "All reports N ›" sits on its own
   line, right-aligned, only when there are reports, and is hidden when the rail shows. No client avatar in the
   phone title row. The desktop top bar is unchanged.
4. Bell in the phone title row: opens the sheet, aria "Notifications, N unread", red count with a "9+" cap.
5. Blur (backdrop-filter) only on the bell, chip, composer field, Send, island and sheets. Bubbles and cards have
   none. Coach bubble: translucent fill. Client bubble: solid green with white text. Corners 18/6.
6. Read receipt only under the last own message the coach has read.
7. Composer: grows from 44 to 140px. Send is disabled when empty and shows a spinner while sending. The draft
   survives a reload. Cmd/Ctrl+Enter sends. `?action=compose` reveals the field. With the keyboard up on the iOS
   simulator, the field stays visible.
8. Photo card: all states from B1–B6. "Allow" is disabled when the image is missing.
9. Reports: on phone, pushed pages with back labels "Coach" / "Reports". From 601–1023, modal sheets. At 1024 and
   up with 3+ reports, the rail and pane. Previous/Next work in each.
10. The Coach tab badge clears messages when the thread opens, and a report when it is opened (unchanged).
11. Reduce Transparency gives opaque surfaces (the shipped bridge).
12. Screenshots in dark and light at 375, 402, 768 and 1280, including the long-name, long-subject and
    3-unread-reports cases. No clipping. Text contrast ≥ 4.5:1. Targets ≥ 44px.
