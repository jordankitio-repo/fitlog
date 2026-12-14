# Coach tab: design templates

Canvas (private): https://claude.ai/artifact/Urq1ypr4DCTn5G7DPSxonc
Drawn 2026-12-14 as a Claude Design canvas because Figma's Starter-plan MCP limit blocks writes.
39 screens × dark and light = 78 frames (A 14, B 7, C 11, D 7; see each `screens/<X>/manifest.json`). Look-only redesign: every shipped control and string kept.

- `inventory.md`: everything the shipped page and its sheets render.
- `templates/`: the sources. `CONTRACT.md` = the rules; `kit/` = shared styles; `screens/<A-D>/` = one
  fragment per screen; `node templates/build.mjs` rebuilds previews (`preview/`) and the canvas files (`out/project/`).
  Publish: upload `kit/bundle.css` as an asset, then `KIT_URL=/_blob/<id> node build.mjs Z` and publish `out/project`.

Sections: A page states (A1–A14) · B photo request card (B1, B1b, B2–B6) · C reports list + report reader (C1–C9) ·
D bell sheet + tablet/desktop (D1–D7).

## Round 2 (2026-12-14, founder)
- More space between the bell/avatar and the "All reports" chip (12px, was 4px).
- Glass audit (`glass-audit.md`, liquid-glass + apple-design skills): glass only on controls that float over
  content (bell, All reports chip, composer field + Send, island, sheets). Message bubbles, report card and photo
  card are content: no blur. Coach bubble = plain translucent fill; client bubble = solid green, white text,
  like a sent iMessage. Bubbles 18px corners, 6px on the joined side inside a run, no tails.
- Bubble radii 18/6px and the field's 22px are outside the design system's three radii: founder to OK.

## Round 3 (2026-12-14, founder)
- The client's own avatar is removed from the phone title row: Profile is one tap away in the island, and it
  crowded the header. The bell stays. The desktop top bar keeps its avatar (desktop has no Profile tab).

## Round 4 (2026-12-14, founder: "Your coach" not well positioned)
- "Your coach" (or the paused / coach-away line) now sits 2px under the coach's name, left-aligned with it; the
  coach's avatar and the bell centre on that name block (top-aligned for long names/statuses). "All reports N ›"
  always takes its own line under the header, right-aligned, 12px down. Phone header only.

## Round 5 (2026-12-14, team reviews + founder answers)
Founder answers:
1. **Bell and All reports stay glass, for real.** The phone header now floats over the thread as the bar layer:
   the thread runs the full page height and scrolls up under it. Where the two meet there is a soft scroll edge
   (a 12px blur plus a fade into the background), only where content actually passes under the header. At rest
   (A4) nothing is under it, so nothing is dimmed. The bell keeps a 44px hit area (36 drawn). A8, A11 and A5
   show content under the edge.
2. **Corner sizes 18 / 6 (bubbles) and 22 (message box): not decided yet.** Drawn as before.
3. **The bell sheet's spacing applies on every page** (20px row sides; Clear all / Done at 15px in 44px
   targets), Today and Progress included. QA those two pages in the same build.
4. **Glass on the Coach tab: yes, for clients only.** The coach's pages stay solid.
5. **Photo request: one checkbox, one button.** The box is unchecked by default (44px row) and reads
   "Let Jordan save this image and post it to show their clients' results." It replaces the old note line.
   Under it, one "Send answer" button, the same muted look whatever the box says. Sent unchecked = declined
   (the safe default); checked = allowed. Outcome lines are unchanged. Frames: B1 (unchecked), B1b (checked),
   B2 (sending), B3 (error), B5 (photos removed: box disabled, Send answer still sends a decline).
   **The checkbox line and "Send answer" are NEW words: they need the founder's OK.**
6. **Red / amber in the bell:** kept as shipped.
7. **A failed send or a failed load says nothing today:** a separate fix after the redesign (backlog).

Review fixes in A, B and the shared kit:
- Day labels: 20px above, 8px below again (a base rule had been eating the spacing).
- Coach initials in the header avatar now pass contrast: 5.0:1 in both modes (a green tint on the header's
  frosted fill; was 3.6 / 4.1).
- Long names wrap at spaces or at the name's own hyphen; the page never adds a hyphen (A8).
- The island's Coach count matches each frame: unread messages + unread reports, and opening the thread clears
  messages only. So A4, A5, A9, A10, A13, A14 show 1, A11 shows 3, the rest none.
- One green for "sent": the client's bubble, Send and the primary button share one opaque token.
- The message box is drawn at 16px (phones force 16px on inputs). The A5 draft now wraps to three lines (88px).
- Send when empty is an opaque muted fill; while sending it shows a spinner and does not fade (A9), so no thread
  text shows through it.
- Bubble run corners come from explicit classes set from the data (`bubble-join-prev`, `bubble-join-next`), so a
  "Read" line inside a run cannot break them; the header's paused / away layout also uses a class
  (`a-head-stack`). No `:has()` (iOS 15.0).
- New frames: A10 very long report subject · A11 back from a break, three unread reports in a row (badge 3) ·
  A12 keyboard up (a plain 336pt region labelled "System keyboard"; the box sits on it, the island hides) ·
  A13 message box at its 140px cap · A14 Reduce Transparency / Increase Contrast (every glass surface opaque).

## Round 6 (2026-12-14, photo consent wording)
The founder rejected the "save this image and post it to show their clients' results" line (also the live
wording). After a look at real release forms and a marketing + PM verdict, the founder chose the line above.
The PM's legal point: the Washington health-data law wants the purpose, where it goes and how to stop on the card
itself, not only behind a link, so the purpose line stays. B1 is now a taller 402x1000 capture so the whole card
shows; on a phone its top scrolls under the header.

**Needed before go-live (build, not templates):**
- The "Gardnr sharing policy" link must land somewhere real: add a "Photo sharing" anchor to the photo-sharing
  paragraphs of src/pages/ConsumerHealthData.jsx (sections 4 and 5) and point the link there.
- On that page, change "share nothing unless you choose Allow" (about line 127) to describe ticking the box.
- Have a lawyer read the checkbox line, the purpose line and that policy section (with the pending legal drafts).

## Decisions to flag in review (current, after round 6)
- **Phone header:** coach avatar + name, "Your coach" (or the paused / away line) 2px under the name, the bell on
  the right (36 drawn, 44 hit area). "All reports N ›" always on its own line under it, right-aligned, 12px down.
  No client avatar (Profile is in the island). The header floats over the thread with a soft scroll edge.
- **Glass vs content** (`glass-audit.md`): glass only on controls that float over content: bell, All reports chip,
  message box, Send, island, sheets. Bubbles, report cards and photo cards are content: no blur. Coach bubble =
  plain see-through fill; client bubble = solid green with white text (the shared "sent" green).
- **Fallback:** Reduce Transparency / Increase Contrast swap every glass surface for its solid version (A14).
- Message box pinned above the island; empty Send = opaque muted (not the shipped 60% fade).
- Radii outside the design system's three (bubbles 18 / 6, message box 22): approved, now in docs/design-system.md.
- Labels shipped in uppercase/faint (month names, "Needs attention", report headings, Previous/Next) drawn in
  sentence case, muted/text-dim for contrast on glass.
- Report reader sits on a near-opaque "paper" card for long-form reading.
- Bell sheet rows 20px side padding (shipped 16); Clear all / Done 15px in 44px targets (shipped 13px), on every
  page (founder, round 5).
- Island drawn as shipped with four tabs (Progress, Today, Coach, Profile).
- Photo request (round 6, founder approved after marketing + PM review): photo, then a purpose line ("Jordan wants
  to post this before and after to show client results, for example on Instagram or their website. You can stop
  sharing any time in Profile › Data › Shared photos. Copies already posted stay up until Jordan removes them."),
  then an unticked checkbox "I hereby grant Jordan permission to use these images in accordance with the
  [Gardnr sharing policy].", then one muted button that reads "Don't allow" unticked and "Allow" ticked.

## Backlog ideas (not in the redesign)
- Report section headings as h2/h3 instead of h5/h6 (screen-reader heading order).
- **Tell the client when a message fails to send or the thread fails to load** (founder, round 5: a separate
  small fix after the redesign merges). Today a failed send is silent and a failed load reads "No messages yet.
  Say hello."
- Under "You allowed this on Nov 3.", a pointer to where sharing can be stopped (Profile › Data › Shared photos)
  (coach review, marketing round 6).
- Draw the longest photo-card error ("Some of these photos were removed, so there is nothing to share.") as a
  text-fit check.
