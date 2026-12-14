# Progress page template: architecture review (buildability)

Architect, 2026-12-12. Scope: can every frame on Figma page "Progress – templates" (105:2) be built from the shipped Progress code, with no new data and no new features? What is drawn that the code can't produce, where are the perf and accessibility risks, and what would the build touch? The precedent is the shipped Today Liquid Glass build.

Read: `inventory.md`, `design.md`, `team-log.md`; `src/pages/Dashboard.jsx` (1,625 lines), `TrendsPanel.jsx`, `Reveal.jsx`, `ProgressPhotos.jsx`, `SectionHeader.jsx`, `ui/Notice.jsx`, `ui/Badge.jsx`, `ui/controlStyle.js`, `ComplianceSummary.jsx`, `ComplianceHeatmap.jsx`, `SortableCard.jsx`, `Reorderable.jsx`, `PullToRefresh.jsx`, `InfoTip.jsx`, `ChartColorToggle.jsx`, `NavBar.jsx`, `App.jsx` (lazy routes, KeptTabs), `utils/chartTheme.js`, `utils/styles.js`, `utils/material.js`, `hooks/useGlassMaterial.js`, `components/today/AmbientLayer.jsx`, `pages/today.css`, `index.css` (glass block, `.ds-statstrip`, `.trend-rowbtn`, `.ds-notice`), `docs/design-system.md` B4, `today-template/architecture-review.md` and the Today build notes, and `utils/reelPolishRules.test.js`.
Figma: screenshots of the 4 sections, plus 3 frames: 109:565 (Solo 320), 110:250 (D3 Calories graded + tooltip), 107:479 (Max everything). No edits.

## Verdict

**Buildable. Front-end only: no migration, no grant change, no edge function deploy, no new reads.** Every figure in every frame comes from data Dashboard already loads. Every control drawn is a shipped control. Overall size is **M**: one Dashboard pass, one new CSS file, small edits to 5 shared components, and moving about 50 lines of shared glass CSS out of `today.css`.

Three things are bigger than "one line" or "look only":

1. **The glass CSS can't reach Progress as the code stands.** Dashboard paints every card with an inline `cardStyle` and Notice paints its tint inline. The Today glass rules key on `.today-page .today-card`, and `today.css` only loads with the lazy Log chunk. See items 1 and 2.
2. **`noTopBar` for `/` is not one line.** `/` is also the coach's roster. See item 5 (Q1 answer).
3. **On glass, chart axis text fails contrast.** Chart.js draws ticks and legend in a canvas literal `#888` that can't follow the glass `--color-muted` retune. See item 8.

Nothing drawn needs new data. Two drawn details don't match code and need a small look change (items 11 and 12). One 320 bug is drawn as it ships but isn't flagged (item 7).

## Items

### Material (glass)

1. **Cards: change the inline style to a class.** All 6 Panels (first-run, paused, check-in, Trends, photos, consistency) and the 3 skeleton cards use `style={cardStyle}`, which sets `backgroundColor: var(--color-surface)` inline. An inline style beats any `:root[data-material="glass"]` rule unless that rule uses `!important`. Today only fell back on `!important` for `.log-photo-row`. Fix: wrap the page in `.progress-page` and give the cards a `.progress-card` class whose solid values equal `utils/styles.js` `cardStyle` exactly (surface, border, radius, `--space-md` padding, `--shadow-card`). Then add the glass rule next to Today's, in the same selector list: `--glass-card-bg`, `--glass-card-border`, `border-top-color: --glass-card-border-top`, no `backdrop-filter`. With the attribute off, the solid page is pixel-identical to today. The first-run and paused tints use B4's "tint over frost" form: `linear-gradient(var(--color-primary-dim), var(--color-primary-dim)), var(--glass-card-bg)`. **GREEN, S.**

2. **Move the shared glass CSS out of `today.css`.** `today.css` is imported by `Log.jsx`, and Log is `lazy()`. A cold start on `/` (a locked client always lands there; `App.jsx:122-131`) renders Progress before the Log chunk and its CSS arrive, which leaves an unstyled ambient layer and no title-row padding. The tab warm-up fetch races this; it doesn't fix it. Move these to `index.css` (or a new `src/styles/glass.css` imported from `main.jsx`), with no visual change to Today:
   - `.ambient-layer` and its stops (today.css:16-37)
   - `body.no-top-bar main` and its native variant (today.css:60-61)
   - the title-row cluster: `.today-head-utils`, `.today-head-avatar` and the bell override (today.css:65-81), renamed to a page-neutral `.page-head-*`

   Today's markup changes to the new class names in the same commit. **GREEN, S**, and it is the first commit of the build.

3. **One owner for the glass switch.** If Dashboard also calls `useGlassMaterial(tabActive)`, the handoff between the two kept tabs still works: React 19 runs all passive-effect cleanups (Today's `applyMaterial(false)`) before the mounts (Progress's `applyMaterial(true)`) in one commit. But that correctness is implicit and unguarded. Recommendation: lift the hook and the single `<AmbientLayer />` into the App shell, using a pure predicate `glassRoute({ path, role }) = role !== 'coach' && (path === '/log' || path === '/')`. Remove both from `Log.jsx`. **The role check is required**: `/` renders CoachDashboard for a coach, and B4 says coach pages are not glass. The predicate gets vitest cases (coach on `/` → false, client and solo on `/` and `/log` → true, `/profile` → false). If the engineer prefers the per-page hook, it must sit inside Dashboard (which never renders for a coach), not in HomeLanding. **GREEN, S.**

4. **Notices on glass.** `ui/Notice` sets `backgroundColor: tint` inline. Over the ambient layer, `--color-primary-dim` (12% alpha) with nothing under it is a near-transparent card, so text contrast is no longer guaranteed. Fix: Notice exposes `data-tone` and sets its tint as a CSS variable (`--notice-tint`), keeping the inline fallback. Then a `.progress-page` glass rule layers `linear-gradient(var(--notice-tint), var(--notice-tint)), var(--glass-card-bg)` plus the card edge. Change impact: Notice is also used by `SubscriptionManager`, `TwoStepNudge` and `TwoFactorSettings`. All are on solid pages, and the rule is scoped to `.progress-page`, so none of them changes. The milestone card is always dark and opaque, so it needs no glass treatment. **GREEN, S.**

### Chrome and layout

5. **Extend `noTopBar` to `/` (answer to the designer's Q1). Yes, with three conditions; it isn't one line.**
   - NavBar: `const noTopBar = isMobile && (location.pathname === '/log' || (location.pathname === '/' && profile?.role !== 'coach'))`. Without the role guard, a coach on a phone loses the bell and avatar on the roster, and nothing replaces them.
   - Dashboard renders the title row the way Log does (`Log.jsx:2441-2463`): `h1` plus `NotificationCenter` plus the avatar link, **only when `isMobile && tabActive`**. NotificationCenter fetches `notifications` and `notification_dismissals` on mount, so a second copy in the hidden kept tab would double the requests and could show stale badges. Today gates it the same way.
   - It needs item 2 (the padding and cluster CSS must load with Dashboard). The native shell rule `html.native-app body.has-bottom-nav.no-top-bar #root` is already in `index.css` and works unchanged.

   Size **S** (NavBar 1-2 lines, about 15 lines of JSX, plus item 2). Add a NavBar predicate test for coach on `/`.

6. **Wrap the strip labels at 320 (answer to the designer's Q2). Yes, scoped, never global.** The shipped clip comes from `.ds-statcell > :first-child { white-space: nowrap; }` (`index.css:530`). That rule is shared by `CheckinWeek`, `ComplianceSummary`, `CoachDashboard` and the consistency strip, and its comment records why it exists ("ON-TARGET" breaking at 320). Fix: add a modifier `.ds-statstrip.is-wrap .ds-statcell > :first-child { white-space: normal; overflow-wrap: normal; }` and put `is-wrap` on the identity strip only. The existing `.ds-statcell > :nth-child(2) { margin-top: auto; }` already pushes the numerals to the foot of the cell, so all three numerals keep one baseline whether a label takes 1 or 2 lines (the same mechanism `data-text-grown` uses). Labels wrap only when they don't fit: 390 stays on one line as drawn, 375 may wrap, 320 wraps. **GREEN, XS.** Doc fix for the designer: `design.md` §2 "Page budgets", row 320, still says "strip labels stay one line (`nowrap`)". That contradicts the team log and frame 109:3.

7. **Not flagged, but drawn: the consistency summary clips its numerals at 320.** In frame 109:565, the bottom strip shows "66/90" cut off ("36/96" is what's visible). Arithmetic from the code: the card's inner width is 256, minus the strip's 24 of padding, divided by 5 cells = about 46px each, minus the cell padding. That leaves about 34px for a `--text-lg` "66/90", which is about 48px. This is a shipped bug that the frame reproduces. Look-only fixes, designer's pick: `--text-md` numerals at ≤359px, or let the strip go 3 + 2 below 360. `ComplianceSummary` is also used by `ClientView`, so scope the fix to the solo strip with a class. **AMBER (needs a designer call), XS.**

### Charts

8. **On glass, chart ink fails contrast.** `utils/chartTheme.js` hard-codes `tick: '#888'` for axis ticks, legend and y titles (canvas can't read CSS variables). On a dark glass card, B4 measured #888 at 3.74:1 (the reason `--color-muted` is retuned to #acacac in glass). On light glass it is about 3.3:1. All of it is 11px text, under 4.5:1. The frames draw the axis text grey, so the build would ship a value the material can't support. Fix: a small `useChartInk()` hook (≤25 lines) that reads `--color-muted` from `getComputedStyle(document.documentElement)`, keyed on theme and material, passed into the Dashboard chart options as `ticks.color`, `legend.labels.color` and `title.color`. `CHART.tick` stays the fallback, and ClientView (solid, coach) is untouched. The dark tooltip, target line and gridlines are fine. **AMBER, S.** The pre-existing light-solid failure (#888 on #fbfcfb, about 3.5:1) is fixed by the same hook for free.

9. **Chart re-render cost: low, unchanged by the template.** Only the open row mounts a chart (`Reveal` unmounts on close), and `baseChartOptions` sets `animation: false`. Dashboard rebuilds `trendMetrics` and the options objects on every render, so react-chartjs-2 calls `chart.update()` on each re-render while a row is open (for example, every keystroke in the check-in form). That is pre-existing, cheap with animation off, and not a blocker. Memoising the options is optional cleanup. Don't move the check-in form out of Dashboard in this build: `reelPolishRules.test.js:57` asserts that exactly two haptic calls live in `pages/Dashboard.jsx`. Any extraction must retarget that test in the same commit.

### Performance (glass on a long scroll)

10. **Glass perf risk: low, same profile as Today, but the page is about 2x longer.** Budget 1,290 to 2,400px versus Today's first screen plus one.
    - The ambient layer is one fixed, unanimated element of static radial gradients. It paints once and never repaints on scroll (B4 layer 1).
    - Cards are a translucent fill with **no `backdrop-filter`**. Compositing about 6 to 10 translucent boxes over a fixed layer is GPU blending, not repaint.
    - The only per-frame filter is the island's `--glass-blur`, over a 366x56 area, the same as on Today. Content under it now includes chart canvases and photo tiles, which is still a small sample region.
    - No sticky or pinned blurred bar exists on Progress, so the `.page-fade-in` backdrop-root trap (today.css:40-44) doesn't bite. Copy the `animation-fill-mode: none` override anyway, in case a blurred child is added later.
    - Heatmap: 91 cells as plain divs, cheap. Photos: tiles already lazy-load signed URLs.
    - Reorder drag (`SortableCard`) uses a transform only.

    Put one check on the end-of-project real-iPhone list (founder rule): scroll Max-everything with Weight open on the oldest supported iPhone and watch for dropped frames at the island.

### Drawn vs code

11. **D15 reorder lift.** The frames draw the dragged card with `--shadow-dropdown` and a 2% scale. The code sets `opacity: 0.9` and nothing else (`SortableCard.jsx:13-19`). On glass, 0.9 × a 45% fill makes the dragged card see-through over the cards beneath it. Fix: an `is-dragging` class, opacity 1, shadow and scale in CSS. The grip rests at `--color-faint`, which B4 forbids as readable ink in glass. The design draws it muted: set muted under the glass scope. **GREEN, XS.**

12. **Small look deltas the engineer must make (no data):**
    - **Check-in status as plain text** (look decision 4). `SectionHeader` always renders a `Badge`. Add `badgeTone="text"`, which renders a plain `<span>` (`--text-sm`, semibold, `badgeColor`). ClientView keeps the default `solid`, so it is unchanged.
    - **D3 toggle row**: the frame puts "Color bars by target" left and the switch right. The code right-aligns both (`justifyContent: 'flex-end'`). Change it to `space-between`.
    - **Identity strip ink**: the labels are `--color-faint` and the units `--color-muted`, both inline in `IdentityStat`. Move them to classes so glass can set `--color-text-dim` (B4 rule 1-2). The same goes for `ConsistencyStat` and `ComplianceSummary` labels (`--color-faint`) inside the glass card, plus the photo grid's missing-pose "—" (`ProgressPhotos.jsx:303`). Designer to confirm whether the text-dim strip applies in solid too. Design.md frames it as a glass rule, so I would scope it to glass and leave solid as shipped.
    - **Trend rows**: there is no fill under glass (`.progress-page .trend-rowbtn { background: transparent }`). Hover is `--color-surface-2` at 40%. TrendsPanel itself doesn't change.
    - **Order**: the milestone and the notices move below the title row. This is a JSX reorder.
    - **Skeleton (Q4)**: reshape it to strip 69 + check-in 126 + Trends 300 + photos 449, still using `Skeleton`. The title is real.

    All are **GREEN, XS each**.

13. **Things in the frames that are already shipped behaviour (no work):** the "By target" switch even with no targets (it always renders); W/M/Y; one open row at a time; 1-weigh-in static row; Y weight monthly with no average; the photo compare states; the viewer; the calendar sheet (solid `Modal`); the notice dialog (solid `ConfirmDialog`); the export JPEG (`beforeAfterImage.js`, white, theme-independent); the InfoTip edge clamp (`InfoTip.jsx:37`, `M` from both edges, which matches D2 at 320); the inline check-in fields (solid `--color-bg` via `controlStyle`, so form contrast inside a glass card is unchanged); and desktop at 768/1280 (glass page, solid top bar, per B4). The legend, drawn static, still toggles datasets in code. That is Q5, backlog, out of scope.

### Accessibility fallbacks

14. **Reduced transparency and contrast: inherited, with one known gap.** If Progress uses the same switch (item 3), `prefers-contrast: more` (honoured by iOS Increase Contrast in WKWebView and Safari) and `prefers-reduced-transparency: reduce` (Chromium) remove the attribute live. The page then renders the solid design exactly as shipped, provided item 1 keeps the solid `.progress-card` values identical to `cardStyle`. **Same gap as Today:** iOS Reduce Transparency has no web signal, and the Capacitor bridge seam (`nativeReduceTransparency` in `utils/material.js`) is still unbuilt by earlier ruling. Progress adds no new exposure, because the glass text tokens are measured at the worst position. Test: emulate both media queries in Playwright and screenshot a solid Progress next to a `main` screenshot (they should match).

### Privacy and compliance

15. **No change to data handling.** The page reads the same consumer health data it reads today (nutrition, weight, cardio, steps, check-ins, progress photos via signed URLs). Nothing new is stored, sent or cached. `delete-account` coverage is unchanged. No security-review trigger (no RLS, grants, auth or edge-function change).

## What the build touches

| File | New / edit | What | Size |
|---|---|---|---|
| `src/styles/glass.css` (or `index.css`) | new / edit | Ambient layer, `no-top-bar` padding, page-head cluster moved from `today.css` (item 2) | ~50 lines moved |
| `src/pages/today.css`, `src/pages/Log.jsx` | edit | Drop the moved rules; rename head classes; remove the hook and AmbientLayer if lifted (item 3) | ~10 lines |
| `src/App.jsx` | edit | Glass owner plus AmbientLayer, `glassRoute` predicate (item 3) | ~12 lines |
| `src/utils/material.js` (+ test) | edit | `glassRoute({ path, role })` | ~8 lines + 5 cases |
| `src/components/NavBar.jsx` (+ test) | edit | `noTopBar` for `/`, non-coach (item 5) | 1-2 lines |
| `src/pages/Dashboard.jsx` | edit | `.progress-page` wrapper, `.progress-card` class at 9 sites, title row with bell and avatar, notice order, skeleton shapes, badge to text, identity and consistency classes, toggle row, `useChartInk` in options | ~+90 / −60 |
| `src/pages/progress.css` | new | Glass card, tints on frost, trend rows, strip wrap, grip, drag lift, 320 summary fix | ≤140 lines |
| `src/components/ui/Notice.jsx` | edit | `data-tone` + `--notice-tint` (item 4) | ~3 lines |
| `src/components/SectionHeader.jsx` | edit | `badgeTone="text"` branch | ~5 lines |
| `src/components/SortableCard.jsx` | edit | `is-dragging` class | ~3 lines |
| `src/components/ComplianceSummary.jsx` | edit | Label class instead of an inline faint colour | ~3 lines |
| `src/utils/chartTheme.js` / `src/hooks/useChartInk.js` (+ test) | new | Theme- and material-aware tick colour (item 8) | ≤25 lines |

**Overall: M.** No migration, no function deploy. Change impact: `Notice`, `SectionHeader`, `SortableCard` and `ComplianceSummary` are shared, but every change is additive or scoped to `.progress-page`, so ClientView, Billing and 2FA render unchanged. Prove it with before/after screenshots of ClientView and Profile security.

## Test plan (for the engineer)

- **Vitest:** `glassRoute` (coach `/` → false), the NavBar `noTopBar` predicate, `useChartInk` (reads the token, falls back to `CHART.tick`), and the existing `material.test.js`. `reelPolishRules.test.js` must stay green (haptics stay in Dashboard).
- **Screenshots** (`scripts/shoot.mjs`): Client typical, Solo typical, Max everything, Locked, First run and Loading at 320 / 390 / 768 / 1280 × dark / light × glass. The same 390 set with `prefers-contrast: more` (solid) next to `main`. Trends with each row open. Solo drag mid-lift. Check at 320: strip labels wrap with numerals on one baseline, and the summary has no clipped numerals.
- **Contrast spot-checks** at the worst scroll position: chart ticks, strip labels, notice text on frost, grip.

## Go-live (founder, nothing executed by me)

1. Review the branch running locally (sim / LAN link) per the show-before-go-live rule.
2. Merge to `main`. Vercel deploys. No migration, no `supabase functions deploy`, no prod probes needed.
3. Rebuild the iOS app at the next store build. Add the real-iPhone scroll check (item 10) to the end-of-project list.

## Rollback

Revert the merge. No data or schema changed. Glass alone can be switched off for Progress by returning `false` from `glassRoute` for `/`, which leaves the solid page as shipped.

Skills used: gardnr-design (`docs/design-system.md` B4, A5, C1), change-impact (shared components: Notice, SectionHeader, SortableCard, ComplianceSummary, `.ds-statcell`), web-perf reasoning (no new queries; compositing-only glass), Figma MCP (4 sections + 3 frames, read only).
