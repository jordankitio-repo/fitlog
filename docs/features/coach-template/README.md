# Coach tab: design templates

Canvas (private): https://claude.ai/artifact/Urq1ypr4DCTn5G7DPSxonc
Drawn 2026-12-14 as a Claude Design canvas because Figma's Starter-plan MCP limit blocks writes.
30 screens × dark and light = 60 frames. Look-only redesign: every shipped control and string kept.

- `inventory.md`: everything the shipped page and its sheets render.
- `templates/`: the sources. `CONTRACT.md` = the rules; `kit/` = shared styles; `screens/<A-D>/` = one
  fragment per screen; `node templates/build.mjs` rebuilds previews (`preview/`) and the canvas files (`out/project/`).
  Publish: upload `kit/bundle.css` as an asset, then `KIT_URL=/_blob/<id> node build.mjs Z` and publish `out/project`.

Sections: A page states (A1–A9) · B photo request card (B1–B6) · C reports list + report reader (C1–C8) ·
D bell sheet + tablet/desktop (D1–D6).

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

## Decisions to flag in review
- The bell moves into the Coach title row (the client's avatar was removed in round 3) (the phone top bar is gone on Today/Progress);
  the coach's avatar + name stay as the heading; "All reports N ›" sits beside "Your coach", or on its own line
  under a longer status (paused / coach away).
- Coach bubbles and report/photo cards = frosted glass; the client's bubbles = the same glass with a green tint.
- Composer pinned as glass above the island; empty Send = muted glass (not the shipped 60% fade).
- Composer field radius 22px: a radius the design system does not have (keeps the field a capsule).
- Labels shipped in uppercase/faint (month names, "Needs attention", report headings, Previous/Next) drawn in
  sentence case, muted/text-dim for contrast on glass.
- Report reader sits on a near-opaque "paper" card for long-form reading.
- Bell sheet rows 20px side padding (shipped 16); Clear all / Done 15px in 44px targets (shipped 13px).
- Island drawn as shipped with four tabs (Progress, Today, Coach, Profile).

## Backlog ideas (not in the redesign)
- Report section headings as h2/h3 instead of h5/h6 (screen-reader heading order).
