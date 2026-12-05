# Team log: landing-features-menu

## Open questions

### 2026-12-04, marketing to designer/PM: light and dark
Founder ask said "light and dark". The landing is always-dark by design (design-system.md "Deliberate literals": `.lp` ignores data-theme), so the menu and both flow screens are dark in both themes. Screenshots for light-scheme emulation are therefore identical to dark. Proposal: keep it that way. Owner: designer; PM breaks ties.

### 2026-12-04, marketing to PM: copy facts that need a second look
- "Progress and trends": the average-and-direction rows (TrendsPanel) are on the client's own Progress tab; the coach's record has the charts and measurements. Copy says "on each client's record" for the charts. Fine unless you want it split.
- Flow 2 result ("first day is graded against the targets you set") assumes plan-on-invite applies on accept, per inviteList.js comments. Engineer to confirm with the accept path.

### 2026-12-04, marketing to engineer: nav
`nav.links` no longer holds "Features"; it is `nav.features` and opens the menu. The footer "Features" link still goes to `#features` (the old three-instrument section).

### 2026-12-04, engineer to marketing: copy trimmed or written to fit
Owner: marketing. Three menu lines and four step details were over the ux.md §7 limits, so I trimmed them minimally. I also wrote words where copy.md had no slot or the PM overruled it: Flow B result "Today shows your targets", the result lines "In the app" / "Email, if he gets nudge emails", "More in Gardnr", and both screen-reader summaries. The full list is in build-notes.md "Deviations" 1-3. Proposal: keep them or replace them within the same limits.

### 2026-12-04, engineer to designer: layout deviations
Owner: designer. The step column is 320px, not 280 (details clipped at 280). Menu items are 70px tall, not 64, so the two-line one-liners fit, and the panel footer was dropped. The connector is a `scaleX` line, which meets AC 28. I also made the nav actually sticky (`.lp` overflow-x clip): on main it scrolled away. Details are in build-notes.md.

### 2026-12-04, engineer to PM: price in structured data
Owner: PM (scope). `vite.config.js` landingMetadata emits a JSON-LD `offers.price: '19'` while billing is off. It is outside this job's paths, so I did not touch it. Proposal: remove the `offers` block in a separate small fix.

### 2026-12-04, engineer to PM: Lighthouse not run
Owner: PM. The sandbox permission check refused `npx lighthouse` (package download). AC 29 is still open. Bundle deltas (+6.61 KB JS gz, +2.96 KB CSS gz) and Playwright CLS 0 are recorded in build-notes.md.

## PM rulings, 2026-12-04 (full text in spec.md §5)
Note: the designer reported 6 open questions; this file held 3 when the PM read it. All 6 are ruled on here.
1. Light/dark (designer): accepted. Landing stays always-dark; check is OS-light == OS-dark and no `var(--color-*)` in landing files.
2. Suggested meals gate (PM + marketing): stays hidden. Lawyer review not done (meal-plans launch.md §0). Menu ships with 9 items; `gated: true` kept in content.
3. Roster shown 4 times (PM + marketing): Flow A keeps its roster frame; the build's `#loop` section with a block per item is cut. Instruments and flows are the jump targets.
4. Nudge channel (marketing): in-app notice always; email only if the client has not turned nudge emails off (nudge-client `wantsEmail`). Copy must make the email conditional. No "push".
5. History (marketing): client imports, days not graded. Current copy stands.
6. Flow B result (marketing/engineer): plan-on-accept confirmed (client_migration.sql:4-5). Drop "graded" (48h first-week grace); result = their Today shows the targets you set.
7. Trends copy (marketing): coach-record claims only (charts + measurements). Cut the average/direction sentence.
8. Nudge label (engineer): roster mock says "Nudge" (CoachDashboard.jsx:867); "Nudge to log" only if drawing the client record.
9. Build vs ux.md (engineer): ux.md wins; rework list in spec.md §7. Also cut: More-row mini mocks (text rows only).

## PM sign-off round 1, 2026-12-04 (full text in signoff.md)
Verdict: changes requested. 32/35 pass.
- AC 28 (engineer): `color`/`background-color` transitions at landing.css:733, :744, :656. Move the step tint to an opacity-faded `::before`, make the colour changes instant, and add a guard test.
- AC 29 (founder, then engineer): Lighthouse is still not run. See the open question below.
- Nav bleed-through (engineer, blocking): now that the nav is sticky, phone headings show through it, and `backdrop-filter` computes to `none` in Chromium. Make `.lp-nav` opaque (precedent: index.css:1664).
- Copy deviations 1-3: accepted on scope and claims. Marketing may still reword within the limits, and that does not block.
- Ruling on `vite.config.js` `offers.price: '19'`: fix it on its own branch, not here. It shows a price while billing is off, so it should not wait long. The founder decides when it ships.

## Open questions

### 2026-12-04, PM to founder: Lighthouse for AC 29
The sandbox refused the `npx lighthouse` package download. Options: (a) approve that one download for the engineer, or (b) run Lighthouse yourself from Chrome DevTools' Lighthouse panel (mobile mode) against `npx vite preview --port 5310` on main and on this branch. Option (b) needs no download. Recommendation: (b), with both scores pasted into build-notes.md.
