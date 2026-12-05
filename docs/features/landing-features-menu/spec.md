# Landing: Features menu + flow graphics (spec)

Rev 1 · 2026-12-04 · PM. Job #8, branch `feat/landing-features-menu`. Status: in build (rework, see §6).

Read before writing: `docs/strategy/kahunas-review.md` "## Founder answers", `ux.md` rev 1, `copy.md`, `team-log.md`, the uncommitted build in this worktree and its 26 screenshots, and the code behind each claim (cited inline). Skills used: `grilling` (on this draft), `anti-ai-writing` and `dumbify` (on the copy rulings). `competitor-profiling` not needed: nothing here is a comparison and no competitor is named.

## 1. Problem

Coaches judge a tool partly by how complete it looks. The landing shows three instruments, so Gardnr reads thinner than what is live. A coach comparing apps on desktop has no quick map of what Gardnr covers, and a coach on a phone (most of our traffic, from Instagram) has to read paragraphs to see what the product does.

## 2. Who it is for

A nutrition coach evaluating Gardnr from the landing, before signing up. Product lens: this is a "find and start with Gardnr" job (distribution), not a compliance feature. It earns its place only if it is small, true and fast.

## 3. Smallest version that solves it

1. **Features menu** in the top bar: one button, one panel, 9 live items in 4 groups (Spot, See why, Act, Switch). Each item jumps to one existing or new anchor on this page. No new routes.
2. **Flow A, "Spot, see why, act"** (`#how`, after the Problem band): roster, then Hugo's record, then a nudge, then the result.
3. **Flow B, "Switch in 3 steps"** (`#switch`, before `#founding`): paste a list, check it, send, then the client's Today against the pasted targets.
4. **Three short text rows** ("More in Gardnr", inside `#features` after the instruments) for live features with no instrument or flow: Check-ins, Progress and trends, Call prep. Plus one text row, **Bring their history**, under Flow B.

Design is `ux.md` rev 1. Words are `copy.md` (marketing), corrected by the rulings in §5. Where the uncommitted build differs from `ux.md`, `ux.md` wins (§6).

### Menu targets (fixed)

| Group | Item | Jumps to |
|---|---|---|
| Spot | Who needs you today | `#f-attention` (instrument 01) |
| Spot | Check-ins | `#f-checkins` (More row) |
| See why | Daily grading | `#f-grading` (instrument 03) |
| See why | Weekly report | `#f-report` (instrument 02) |
| See why | Progress and trends | `#f-trends` (More row) |
| Act | Nudges | `#how` (Flow A) |
| Act | Call prep | `#f-prep` (More row) |
| Switch | Invite your whole list | `#switch` (Flow B) |
| Switch | Bring their history | `#f-history` (row under Flow B) |

## 4. Out of scope (cut, and why)

- **Suggested meals in the menu or anywhere on the landing.** Its own launch gate (`docs/features/meal-plans/launch.md` §0, spec AC 29) needs prod-live AND lawyer review; legal review is not done (compliance Phase 4 pending). Kept in `landingContent.js` as `gated: true`, not rendered. Flipping the flag is a separate founder decision.
- **A block for every menu item** (the build's `#loop` section with 10 `#f-*` blocks). It repeats the three instruments and the roster a fourth time and adds ~1,500px. Items that already have an instrument or flow point at it.
- **Mini mocks in the More rows** (`ux.md` §3). Text rows only. The page already gains two animated flows; static thumbnails add height on phone and build time for little proof. Revisit if the design review shows the rows reading as thin.
- **Per-feature pages, scrollspy, a light landing theme, animating history import / check-ins / call prep.** Later, if ever.
- Any in-app screen, `BACKLOG.md`, the hero, pricing, FAQ, footer (footer "Features" stays a link to `#features`).
- Pre-existing hero trust line ("No client caps", etc.) is not reviewed here.

## 5. Rulings on open questions (also recorded in `team-log.md`)

1. **Light and dark.** The landing is always-dark by design. "Light" = OS prefers light; the check is that nothing changes and no app token leaks in. Designer's proposal accepted.
2. **Suggested meals gate.** Hidden (see §4). Menu ships with 9 items.
3. **Roster shown four times.** Flow A keeps its roster frame (the founder named "roster row, client record, nudge"). The duplicate `#loop` blocks go. Flow A shows the list already ranked; it does not replay the quiet-client re-rank.
4. **Nudge channel.** A nudge always sets the client's in-app notice; the email goes only if the client has not turned nudge emails off (`supabase/functions/nudge-client/index.ts` `wantsEmail`, lines ~93-140). No copy may say or imply the email always arrives, and nothing may say "push". Result card A shows the in-app notice and the email subject "Time to log your day" (`_shared/nudgeEmail.ts:57`), with wording that makes the email conditional.
5. **History import.** The client imports it, from their own account; imported days show in trends and are not graded (`HistoryImport.jsx:9-14`). Copy "Clients import past food and weigh-ins" stands.
6. **Flow B result.** Plan-on-invite is confirmed: `accept_invitation` writes `invitations.plan` as the client's targets (`supabase/migrations/20261107000000_client_migration.sql:4-5`; sheet string "The targets you gave are set the moment each client accepts.", `InviteListSheet.jsx:237`). But new clients get a 48h first-week grace, so "first day is graded" overclaims for a loop shown on day one. Result line becomes: their Today shows the targets you set (marketing words it, 28 chars). Mock shows Today bars against those targets, no grade colour.
7. **Progress and trends copy.** The average-and-direction rows are on the client's Progress tab, not the coach record. Coach-facing copy claims only what the coach sees: weight, calories, steps and cardio charts and tape measurements on each client's record (`ClientView.jsx:186,264`). Cut the "average now and which way it's moving" sentence.
8. **Nudge button label.** The mock uses the label of the screen it draws: roster row = "Nudge" (`CoachDashboard.jsx:867`); client record = "Nudge to log" (`ClientView.jsx:2898`). `ux.md` A3 draws the roster, so "Nudge".
9. **Build vs ux.md divergence.** `ux.md` wins: phone mock at native size, result card + connector on >= 1024, Pause/Play control (the phone itself since 2026-12-04, AC 15), muted icons (no green tiles), fixed-size panel (960x300 / 560x520 / full-width phone list), not a full-width bar.

## 6. Acceptance criteria

Each is yes/no. Evidence = file:line, test name or screenshot path under `docs/features/landing-features-menu/screenshots/` named `<part>-<state>-<width>-<theme>.png`.

### Menu
1. The top bar's "Features" is a `<button type="button">` with `aria-expanded` (false closed, true open) and `aria-controls` pointing at the panel id.
2. The panel opens on click, Enter, Space and ArrowDown, and never on hover (hovering the button with the panel closed leaves it closed).
3. Escape closes the panel and returns focus to the button. Outside click (or scrim tap on phone) closes it. Tab past the last item closes it and focus moves to the next nav link.
4. Opening by keyboard moves focus to the first item; ArrowUp/ArrowDown move between items.
5. Exactly 9 items render, in 4 groups (Spot 2, See why 3, Act 2, Switch 2), with the names and targets in §3's table. Suggested meals is not in the DOM.
6. Each item has a 20px line icon (`aria-hidden`, muted colour, no filled tile), a name, and on widths > 768 a one-line description of at most 46 characters.
7. Choosing an item closes the panel, scrolls to its target with the target's heading fully below the sticky nav (1512 and 390), updates the URL hash, and moves focus to the target heading.
8. Every `href` in the menu resolves to an element id that exists on the page (test asserts it).
9. Panel size is fixed: 960x300 at >= 1100px, 560x520 at 769-1099px, full width with 48px rows at <= 768px. Its box does not change between the 9-item and 10-item content.
10. On phone (390) the panel is a single-column list of icon + name, page scroll is locked while open, and there is no horizontal scroll.

### Flows
11. Two flow sections exist: `#how` (Flow A) and `#switch` (Flow B), each with a numbered step list of 3 steps plus a result.
12. While a flow plays, the active step is highlighted (tint, no edge bar, no pill), finished steps show a check, and the device shows the matching frame.
13. On >= 1024px, a connector line draws to a result card when the result frame starts. Below 1024 the result is the device's 4th frame and the step list shows a 4th row.
14. Each flow loops (Flow A ~11.4s, Flow B ~11.6s, within 1s).
15. Each flow pauses and plays by tapping or clicking the phone mock itself; there is no visible Pause/Play button (founder decision 2026-12-04, replacing the button). The mock is keyboard-focusable and operable (`role="button"`, Enter/Space toggle), has a visible focus ring and no visible label, and its accessible name is "Pause animation"/"Play animation" and updates with the state. A visitor's pause holds when the flow scrolls out and back in. Clicking a step shows that frame and stops autoplay for the page view.
16. The contents of the device mocks are `aria-hidden` (the mock itself is the AC 15 control); each flow has one visually hidden summary (<= 300 chars) and the step list is an `<ol>` with `aria-current="step"` on the active step.
17. Every string drawn inside a mock is either copied from app source (with a `// source: file:line` comment in the `mock` object of `landingContent.js`) or is sample data (names, numbers). The mocks show a "Sample data" tag.
18. Mock data cards contain figures and visuals only, no interpretive sentence. Status is plain coloured text (never a pill or dot). Weight change is a grey arrow plus amount.
19. Flow A frames: roster ranked with Hugo Bennett "6 days no log" on top; Hugo's record with stats and a 14-day grid; roster "Nudge" pressed and toast "Nudge sent to Hugo Bennett."; result card per ruling 4.
20. Flow B frames: "Invite a list" with pasted lines; "Check the list" with "N ready · M won't be sent" and a blocked row using an app `BLOCKED` reason; "Sending x of y…" then "Invites sent"; result per ruling 6.

### Claims and copy
21. Every new claim has an entry in the verified-claims comments in `landingContent.js` citing file:line.
22. No landing copy mentions a price, trial, card, paid tier, "no app store", offline, push notifications, Suggested meals, meal plans, or any competitor by name (grep check on the diff).
23. No em dashes in any new UI string (grep for U+2014 in new copy keys).
24. Nudge copy never states the email always arrives (ruling 4). History copy says the client imports it (ruling 5). Flow B result does not say "graded" (ruling 6). Trends copy claims only coach-record charts and measurements (ruling 7).
25. Copy fits the `ux.md` §7 character limits (test or script asserts lengths).

### Reduced motion
26. Under `prefers-reduced-motion: reduce`: nothing animates or autoplays, all steps show as done, the device shows the final frame, the connector is drawn and the result card visible, and the phone mock is not a control (no role, not focusable). Clicking a step still swaps the frame instantly. Screenshots at 1512 and 390.

### Performance
27. Flows do not start before the section is >= 35% in view, pause when off screen or when the tab is hidden, and resume from the current step.
28. Only `opacity` and `transform` animate; one `setTimeout` at a time, cleared on unmount; no `setInterval`, no rAF loop, no new dependency, image, video, GIF or font.
29. Lighthouse (mobile, `vite preview`) on the landing: Performance no more than 2 points below `main` on the same machine; CLS 0.00 attributable to the new parts. Both scores recorded in `build-notes.md`.
30. Added JS <= 11.5 KB gzip and added CSS <= 6 KB gzip vs `main` (`npm run build` output recorded in `build-notes.md`).

### Phone width and themes
31. At 375 and 390: 16px side gutters, `scrollWidth == clientWidth` with menu closed, menu open, and each flow on screen; every control >= 44px tall.
32. With OS light and OS dark, the landing (menu and both flows) renders identically dark; no `var(--color-*)` appears in any landing file (grep).
33. Required screenshots exist: menu open at 1512 and 390 in light and dark; each flow mid-animation (one per frame) at 1512 and 390; each flow reduced-motion at 1512 and 390; an after-jump shot at 1512 and 390.

### Housekeeping
34. Only these paths change: `src/pages/Landing.jsx`, `src/pages/landingContent.js`, `src/pages/landing.css`, `src/components/landing/**`, `public/landing/**`, their tests, and this feature folder. `npm run build` and the landing tests pass.
35. The build's `#loop` section and its per-item blocks are removed (ruling 3).

## 7. Rework list for the engineer (from the current uncommitted build)

- Remove the Suggested meals item from render (gated) and the `#loop` section; point items at the targets in §3.
- Menu: fixed-size panel per AC 9, muted line icons, no green tiles.
- Flows: phone device mock at native size, result card + drawn connector (>= 1024), tap-the-phone Pause/Play (AC 15), roster "Nudge" label, Flow B result per ruling 6, nudge result per ruling 4.
- Add the three More rows (text only) and the history row.
- Run Lighthouse and record bundle deltas in `build-notes.md`.
