# Coach tab templates: team review brief

The founder asked the team to review the client **Coach** tab design templates and give feedback.
This is a REVIEW: write your findings, change no template, CSS, or code.

## What you are reviewing
- 30 screens × dark + light = 60 frames. Canvas (founder's view): https://claude.ai/artifact/Urq1ypr4DCTn5G7DPSxonc
  You cannot open the canvas; review the identical previews instead.
- Previews (PNG, 2x): `/private/tmp/claude-501/s/866547348080/scratchpad/coach-canvas/preview/<ID>-dark.png` / `-light.png`.
  Contact sheets: `preview/_sheet-A-dark.png`, `_sheet-A-light.png`, same for B and C (they squash tall/wide
  frames: B4 and the D frames, look at those PNGs directly).
- Sources: `/private/tmp/claude-501/s/866547348080/scratchpad/coach-canvas/` (screens/<A-D>/*.html, kit/*.css).
- Docs (worktree, branch feat/coach-template, `docs/features/coach-template/`): `README.md` (rounds + decisions),
  `inventory.md` (everything the shipped page renders), `glass-audit.md` (which surfaces are glass and why).
- Shipped code to compare against: worktree `/private/tmp/claude-501/s/866547348080/scratchpad/coach-template`
  (`src/pages/Coach.jsx`, `src/pages/Reports.jsx`, `src/components/PhotoShareCard.jsx`, `NotificationCenter.jsx`).
  Read only there, never in /Users/jordankitio/fitlog.

Sections: A page states (A1–A9) · B photo request card (B1–B6) · C reports list + report reader (C1–C8) ·
D bell sheet (D1–D2) + tablet/desktop (D3–D6).

## Scope rules (founder's standing rules)
- **Look only.** A page redesign keeps every shipped feature, control and string and adds none. New feature ideas
  go in a "Backlog ideas" list, never as a required change.
- The bottom island (tab bar) is drawn as shipped and is out of scope.
- Status is plain coloured text, never a pill with a dot. No auto-written interpretive sentences.
- Sentence case. Contrast ≥ 4.5:1 for text. Touch targets ≥ 44px.

## Founder decisions already made (don't reopen; flag only a real problem they cause)
1. Glass only on controls that float over content (bell, All reports chip, composer + Send, island, sheets).
   Message bubbles and coach cards are content: coach bubble = plain translucent fill, client bubble = solid green
   with white text (like a sent iMessage). 18px bubble corners, 6px on the joined side.
2. The client's own avatar was removed from the phone title row (Profile is in the island). Bell stays.
3. Phone header: coach avatar + name, "Your coach" (or the paused / coach-away line) right under the name;
   "All reports N ›" on its own line under the header, right-aligned.

## Your output
Write `docs/features/coach-template/<your-role>-review.md` in the worktree (roles: design, pm, architecture,
coach). Keep it to about one page:
1. **Verdict:** APPROVE / APPROVE WITH CHANGES / REJECT, in one line.
2. **Findings**, most important first. Each: screen id(s), what is wrong, why it matters, the fix. Tag each
   MUST (blocks build) or SHOULD (polish) or NIT.
3. **Questions for the founder** (decisions only they can make), each with your recommendation.
4. **Backlog ideas** (out of scope for a look-only redesign), if any.
Then hand back the same content in plain words (short sentences, no jargon, no finding IDs without saying what
they are), under 250 words.
