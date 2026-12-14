# Coach tab templates: coaching-practice review

Reviewer: wellness and nutrition coach lead, 2026-12-14. Read: review brief, README, inventory, contact sheets A/B/C
(light + dark), B4, D1 and D4 directly, kit CSS, shipped `PhotoShareCard.jsx`, `SharedPhotos.jsx`, `ReportProse.jsx`,
`NotificationCenter.jsx`. Lens: does this page work for a client on an ordinary day.

## 1. Verdict
APPROVE WITH CHANGES. The page reads like a normal chat with a coach, which is what clients expect. One layout bug
puts dates in the wrong place and has to be fixed before build.

## 2. Findings

**F1. MUST. Day labels stick to the message above them (A4, A6, A7, B1-B6, D4; clearest in B4).**
What: `.screen p { margin: 0 }` (kit.css 160) outranks `.day { margin: 16px 0 8px }` (kit.css 330), so each day label
gets only the 4px flex gap. It sits ~4px under the item above and ~12px over the item it introduces. Shipped
`.coach-day` has 16 above, 8 below. In B4, "Nov 17" hangs right under "Happy for you to use that one!" and reads as
that message's timestamp, but that message was sent Nov 3. "Today" in A4 and D4 likewise hugs the report card.
Why: clients scroll back to check when they said something to their coach ("did I tell her about the trip before
or after?"). A label that looks like a timestamp on the wrong message gives a wrong date. It also breaks the
read-receipt pattern, which uses the same small text right under a bubble.
Fix: raise the selector (e.g. `.screen .day`) so the shipped 16/8 margins apply; re-shoot A4, A6, A7, B4, D4.

**F2. SHOULD. Report section headings got quieter than shipped (C4, C5, C6, D5).**
What: shipped h5 is xs, uppercase, tracked: a clear eyebrow. The template keeps xs and drops uppercase and tracking
("What went well", "For next week"), so the headings now look like captions.
Why: a client opens a report mostly to find what to do next week. Practitioner consensus (my own clients, and how
coach templates on Trainerize/Everfit structure check-in replies): the action list is the part they reread
mid-week. If the headings don't stand out, they skim the whole thing again or skip it.
Fix, look only: sentence case kept, but text-sm, semibold, `--color-text` for h5. Same strings and order.

**F3. SHOULD. Allow / Don't allow are 30px tall (B1-B3, B5, B6).**
What: `Button size="sm"` is 30px high. The brief's rule is 44px targets.
Why: this is a consent tap, done one-handed, often from the notification. A mis-tap on Allow is the worst error
on the page. Fix: 44px hit area (padding or `::after` overlay) with the same look, or the default button size.

**F4. NIT. Sample reports differ between phone and desktop.**
Phone "Week 5: protein is landing" (C1) vs desktop "Week 5: weekends are the lever" (D4), and similar for Week 4.
The founder compares frames side by side. Use one sample set.

What works, so nobody "fixes" it: paused and coach-away status sits right under the coach's name (A6, A7), so a
client knows at once why replies are slow, and the composer stays open. "Unread" as plain green text on the report
card and list row. The receipt only under the last read message, no "Delivered". Weight is never coloured on this page.

## 3. Questions for the founder
1. **Should Allow and Don't allow look equally strong (B1)?** Today Allow is solid green and Don't allow is a muted
   outline. Clients already feel pressure to please their coach. Regulators treat lopsided consent buttons as a
   nudge: FTC staff report *Bringing Dark Patterns to Light* (Sept 2022), and WA MHMDA says consent obtained
   through "deceptive designs" doesn't count (RCW 19.373.010). Evidence-based on the rule; whether green-vs-muted
   crosses that line is my judgment. Recommendation: same weight for both (two outline buttons, or two
   neutral fills). It is a look change, so it fits this redesign if you agree.
2. **Red and amber nudges in the bell (D1).** "No nutrition logged for 3 days" is red; "Log your meals today" and
   "Tell your coach how it went" are amber. Shipped, so not a required change. As a coach: a client who stopped
   logging is usually overwhelmed, and a red line on their own phone pushes them to avoid the app more.
   Recommendation: plain text colour on client-side reminders; keep red for the coach's view. Your call whether
   that belongs in this redesign or later.

## 4. Backlog ideas (not for a look-only redesign)
- **Tell the client how to undo a photo share (B4).** "You allowed this on Nov 3." gives no hint that Stop sharing
  lives in Profile › Data › Shared photos. Add "Change this in Profile" under the allowed line.
- **Say before the choice that a posted copy can't be pulled back (B1).** The client only learns this in the
  Stop sharing dialog, after the fact. One line under the consent note, e.g. "If you stop sharing later, a copy
  already posted stays up until Jordan removes it." Real consent should come before the tap.
- **Reply from the report (C4-C6).** Reports end with "Message me if anything gets in the way", but the reader has no
  composer. A "Reply" that opens the Coach composer with the report quoted would turn reports into check-in
  conversations. Hand to PM to size.
- **Removed-photos card (B5)** still says "can save this image" with Allow disabled. Hide the consent note when
  the image is missing.
- Report headings as h2/h3 for screen readers (already listed in README).
