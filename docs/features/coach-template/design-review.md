# Coach tab templates: design review (non-author)

Reviewer: product designer, 2026-12-14. Looked at all 60 PNGs (the three contact sheets, then B4 and D1-D6 one by one),
the kit and section CSS, and the shipped CSS. I also ran a script over all 60 frames. It measured text contrast against
the real rendered backdrop, tap-area sizes and clipped text (`scratchpad/review-design/measure.mjs`, results in
`measure.json`). Contrast misses under a sheet's dimmed backdrop are left out: that content is inert.

**Verdict: APPROVE WITH CHANGES.** The look is right and it reads as the same app as Today and Progress. Four
small fixes block the build. Every shipped string is kept, there are no pills or dots, the island is untouched and
the logo is the real one.

## Findings

**MUST** (block the build; each one is cheap)
1. **Day labels hug the message above them.** Thread frames (A3-A9, B1-B6, D1-D6). Measured gaps: 4px above "Yesterday"/"Today"/"Nov 17", 12px below.
   "Today" under the report card (A4) reads as that card's timestamp. Cause: `.screen p {margin:0}`
   (kit.css:160) outranks `.day`'s 16/8 (kit.css:330). The day labels are `<p>`. Fix: 20 above, 8 below, and drop the next item's
   top margin (`.day + *`).
2. **The bell's tap area is 36x36** in every phone frame, because `.head-utils .bell {margin:0}` (kit.css:277) removes the 44 area.
   Progress keeps 44 with `::after {inset:-4px}` (progress.css:50-56). Copy that.
3. **The dark "‹ Coach" / "‹ Reports" back link is 4.41:1.** It is #22c55e on the top-left green disc (C1-C4, C6-C8). Fix: use
   `--island-lens-ink` #4ade80 in dark (about 5.6:1).
4. **The coach avatar's initials fail on the backdrop:** 3.64:1 dark, 4.11:1 light. That applies to every phone frame with a coach
   and to D3-D6, and 18px/500 is normal-size text. Fix: B4's own rule, a tint on top of the frost: primary-dim over
   `--glass-card-bg` (design-system.md:294).

**SHOULD**
5. **The glass audit isn't applied the same way on desktop.** D5's reader sits on `glass-card` (.45/.55; D5 html:33), not the .94 paper the
   audit names for "Reader paper (C, D)" (glass-audit.md:26). D5's "Back to conversation" is a glass capsule with text
   on content that scrolls, 32px tall (section-D.css:204). The audit's own row for the phone back (glass-audit.md:24) calls that an
   anti-pattern. Fix: the paper fill, and the phone's tinted text link at 44 tall.
6. **Bell and All reports chip.** They use the full floating recipe: .72 tint, blur and shadow. But nothing scrolls under the header,
   because the thread is its own box below it with a top mask. So the blur has nothing to blur ("ghost glass"). The bell also no
   longer matches Progress's bell, which is the card frost with no blur and no shadow (progress.css:58-61). The same control changes
   look between tabs. See question 2.
7. **The desktop rail fails contrast.** D4 and D5: muted date and lead text on the .45 rail over the green disc measure 4.33-4.43:1.
   Liquid Glass says large surfaces read more opaque. Fix: rail tint of .72 or more, or text-dim.
8. **Three greens mean "sent" or "commit".** Client bubble: #15803d/#166534 at 92%. Send: the Log food token #166534/#14532d at 80%.
   Allow: #15803d/#166534 solid. Send sits right under the green bubbles (A5, A9). Fix: give the bubble and Send one token.
9. **The composer is drawn at 14px,** but phones force 16px on inputs (index.css:1816-1823, the iOS zoom guard). The placeholder,
   the A5 draft wrap and the field height will all change when built. Draw it at 16px.
10. **The thread's top fade is always on** (kit.css:322). It dims the first item even when nothing is above it: B4's "Nov 3",
    and the top of A4's chip. Design system F8 says fade only while scrolled.
11. **There is no reduced-transparency or increased-contrast look** for the new glass: bell, chip, composer, Send, rail.
    Liquid Glass rule 13 and the B4 fallback require one. Add an A4 pair or a token table.
12. **The template hides the island under sheets with a template-only rule** (kit.css:607), and the composer still shows through the .90 sheet
    in D1 light. Either specify that the build hides the island and composer and makes them inert while a sheet is open, or draw
    what will actually ship.
13. **One component is drawn two ways.** Report row title: 14px on phone (section-C.css:43) but 13px in the rail and modal
    (section-D.css:145; shipped is 13). Month label: 500 text-dim (C:25) vs 600 muted (D:128). Pick one of each.
14. **Report section headings read as captions.** They are 11px sentence case in muted, under 16px prose (C4, C5). Without
    uppercase they no longer look like headings. Fix: 13/600 text-dim.
15. **The docs are stale.** README "Decisions to flag in review" (lines 32-40) still says the bubbles are glass with a green tint and the chip
    sits beside "Your coach". Inventory §8 still draws the client's own avatar. Design-system B4 still says sheets stay solid
    (design-system.md:279), but glass sheets have shipped. Bring all three in line with rounds 2-4.

**NIT**
- The demo data drifts between frames. "All reports 12" vs "20 of 34" (C1b). "Week 5" has one title on phone (C1, C4) and
  another on desktop (D4-D6). A4 has an unread report but no Coach badge on the island (NavBar.jsx:75; C1 shows it).
- "Show older messages" shrinks to 28px in A5 and A9 (flex shrink). Bubble padding 9/14 is off the spacing scale. "Unread" is 500 in the template;
  shipped is 400. The A2 empty card sits low on the screen, while C3 and C8 sit at the top. `.a-bubble-cut` is left over from the glass bubbles.
- Pre-existing, not from this redesign: the green sm button's white label measures 3.99-4.07:1 where the sheen is strongest (B1-B6).
  On desktop, the Coach badge overlaps its label.

## Questions for the founder
1. **Bubble corners 18/6 and composer 22** fall outside the three allowed radii. Recommend: approve them as Messages conventions and list
   them under the design system's "Deliberate literals". Drop the "concentric" argument: the bubbles don't sit inside the
   composer.
2. **One bell look on every tab?** Recommend: yes. Use the Progress bell (frost, top edge, no blur, no shadow) on every header,
   since nothing scrolls under them. Keep full glass for the composer, Send, island and sheets.

## Backlog ideas
- Report headings as h2/h3 (already listed). Hold an avatar-width column in bell rows so titles line up. Draw the
  longest photo-card error ("Some of these photos were removed…") as a text-fit check.
