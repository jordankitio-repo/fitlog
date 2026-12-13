# Progress redesign: build notes

Engineer, 2026-12-13. Branch `feat/progress-redesign` (from `main` 9a4fa72). Committed locally only: not pushed, merged or deployed. The change is front end only, with no migration and no function change.

Sources: `design.md` §5, §6a and §7a–7g, section E (B/B/B); `team-log.md`, including founder round 2 and the title block; `architecture-review.md` items 1–15; `inventory.md`. Skills used: gardnr-design (`docs/design-system.md` A3, A5, B4, C1) and webapp-testing (Playwright against the local stack that was already running).

## What was built

1. **Shared glass CSS moved out of `today.css`** into `src/styles/glass.css`, which `main.jsx` imports. It holds the ambient layer, the no-top-bar padding and the head cluster, now renamed `.page-head-*`. Today looks the same.
2. **One glass owner.** `glassRoute({ path, role })` lives in `utils/material.js`. It returns true for `/` and `/log`, and only for client or solo. It returns false for a coach on `/` (the roster) and when there is no role. `AppRoutes` owns `useGlassMaterial` and the single `<AmbientLayer />`; both were removed from `Log.jsx`.
3. **Phone top bar hidden on `/` for client and solo** (`utils/pageChrome.hidesTopBar`, used by `NavBar`). The coach roster keeps its bar.
4. **Title block** (6a). The h1 "Progress" is 32/600 with -0.02em tracking. Under it is the date from `toLocaleDateString(undefined, {weekday:'long', month:'short', day:'numeric'})`. On a phone the block's right side mounts the bell and the avatar, only while the tab is on screen. For a **client**, that is a frosted 36 bell and a 44 avatar, 12 apart. A **solo** user gets the avatar only, because NotificationCenter renders nothing for solo (deviation 3). On desktop the title and date sit top-left and the top bar is unchanged.
5. **Lead cluster, 12 apart.** It holds the title block, then the notice group, then the streak card. The notice group (8 apart) holds the milestone, coach-ended, nudge, measurements and paused cards. The paused card sits above the streak card. Panels after the cluster are 24 apart.
6. **Streak card.** One green see-through card (`.progress-card.is-tint-primary.progress-streak`) with three equal columns. Each label has its icon in front, in sentence case: leaf "Current streak", tree "Longest streak", calendar "Days logged". Numeral and unit are one inline run on one baseline: 32 numerals, 13 muted unit. Current streak is 600 in text colour; the other two are 500 in text-dim. The scoped modifier `.ds-statstrip.is-wrap` lets labels wrap at 320. Verified: they hold one line at 390 and wrap to two at 320, with the numerals still on one line.
7. **Tinted family.** The milestone, notices, first-run and paused cards all take the glass base plus a flat 14% (dark) or 16% (light) tint in their own tone. The milestone lost its always-dark gradient and its `ALWAYS_DARK` literals. `ui/Notice` now paints its tint through `--notice-tint` and `data-tone`, and solid pages look the same.
8. **Cards.** `.progress-card` replaces the inline `cardStyle`. The solid values are cardStyle's (surface, border, radius, shadow). Padding is 16 on a phone and 20 from 601 (section 5.2). Glass cards use card border D with no backdrop-filter.
9. **Frosted segmented controls** (glass only). W/M/Y is one track with three equal 32px segments. The pose pills are content-width frosted pills. The view switch is a frosted track. None has a stroke; the selected one is brighter with semibold text colour.
10. **"Save comparison"** replaces "Save before/after".
11. **Weight trend mark is grey** (muted disc and chevron). The weight hue appears only on the chart line.
12. **Calorie grading tokens.** `--compliance-low` is #a1855a in dark and #a16207 in light. Light `--compliance-under` is #eab308; over stays #ea580c. `metricBarChart` restates the same values for the canvas, renaming the `red` step to `low`.
13. **Check-in status as plain text** (`SectionHeader badgeTone="text"`, `utils/checkinStatus`). "To do" is muted before the due day (`checkinSchedule().dueDate`) and error red on or after it. "Requested" is amber. Muted text is 400 weight and toned text is 600 (C1).
14. **Desktop from 1024.** The check-in card is full width. Below it, Trends and Progress photos sit in a `1fr 1fr` grid with gap 16, aligned to the top. The solo consistency card is full width. Inside its column the photo compare drops its 640 cap.
15. **Premium rhythm and type.** Card headings are 16/500 (SectionHeader, unchanged). Trend values are 16 semibold on a phone and 20 from 601. First-run and milestone headings are 18/600. Numerals use tabular figures.
16. **Loading skeleton reshaped** to the current page: the real title, a 69 streak block, a check-in card (client only), then Trends and photos (209 tiles), paired from 1024.
17. **Glass ink.** `useChartInk` feeds the resolved `--color-muted` into the chart ticks, legend and y titles, so glass gets #acacac or #50555a instead of #888. On glass, text-dim replaces faint/muted in these places: the consistency labels, ComplianceSummary labels, the missing-pose "—", streak labels and sub-line, the date line and the bodies of tinted cards. The grip is muted on glass. A dragged card has opacity 1, `--shadow-dropdown` and a 1.02 scale. Trend rows have no fill on glass, and hover shows surface-2 at 40%. The chart toggle row is now `space-between`.
18. **Reduced transparency and increased contrast** remove the attribute, so the page falls back to solid. Verified with Playwright `contrast: 'more'`: no glass attribute, solid cards, shipped pills.

## Files touched

New:
- `src/styles/glass.css`
- `src/pages/progress.css`
- `src/hooks/useChartInk.js` (+ test)
- `src/utils/pageChrome.js` (+ test)
- `src/utils/checkinStatus.js` (+ test)

Edited:
- `src/main.jsx`
- `src/App.jsx`
- `src/pages/Log.jsx`
- `src/pages/today.css`
- `src/pages/Dashboard.jsx`
- `src/components/NavBar.jsx`
- `src/components/SectionHeader.jsx`
- `src/components/SortableCard.jsx`
- `src/components/ui/Notice.jsx`
- `src/components/ComplianceSummary.jsx`
- `src/components/ProgressPhotos.jsx`
- `src/hooks/useGlassMaterial.js` (comment only)
- `src/utils/material.js` (+ test)
- `src/utils/metricBarChart.js` (+ test)
- `src/index.css`

## Test, lint and build output

- `npx vitest run`: **94 files, 1219 passed, 2 skipped**. The worktree has no `.env`, so I ran it with a dummy `VITE_SUPABASE_URL` and anon key. Without them, `useSessionPolicy.test.js` and `messageThread.test.js` fail on import with "supabaseUrl is required". That is environmental and unrelated to this change.
- `npx eslint src`: **0 errors**, 9 warnings. All 9 were already there before this branch (exhaustive-deps in ClientView, CoachDashboard, Dashboard:322 and Log).
- `npm run build`: passes.
- No existing test encoded the old look, so no test was rewritten. `reelPolishRules.test.js` still passes: the haptics stay in Dashboard and the check-in form was not moved.

## Screenshots (Playwright, local stack already running, seeded accounts, nothing seeded)

These were taken against the local Supabase that was already up (127.0.0.1:54321, tunnelled), using vite from this worktree. I started vite only for the shots and stopped it afterwards. Accounts used: maya@gardnr.demo (client), jamie@gardnr.demo (solo), alex@gardnr.demo (coach).

Checked:
- client at 390, dark and light
- client at 320, dark
- client at 1280, dark, with Calories open (graded bars, chart ink)
- solo at 390, dark (consistency card: deep-amber `<60%` legend and "Under" figure)
- solo at 1280, light (pair grid and full-width consistency)
- client at 390 with `contrast: more` (solid fallback)
- Today at 390, dark (regression: unchanged, glass still on)
- coach `/` at 390 (solid, top bar kept)

Files are in `/private/tmp/claude-501/s/790624420977/scratchpad/shots/` (not committed).

## Deviations and decisions to flag

1. **Compliance tokens are app-wide, coach views included** (`index.css` comment). ClientView's heatmap, summary and graded bars now show under-60% in deep amber and light 60–89% in #eab308. Reason: one scale, so a coach and their client never see the same day in two colours (`complianceScale.js` is "declared ONCE"). Bars took the token values too (design.md 7b), so the light bar steps changed as well: good #16a34a was #166534, under #eab308 was #b45309, over #ea580c was #c2410c. Light #eab308 bars and cells sit under 3:1 against a light card, as the old #f59e0b heatmap cells already did. **The founder should confirm the coach-side effect.**
2. **"Save comparison" in coach share mode too.** It is one button component, and both copies were renamed.
3. **Solo has no bell** on the phone title row. NotificationCenter renders nothing for solo, which is shipped behaviour. Solo sees the avatar only.
4. **Avatar monogram fill.** The shared `Avatar` keeps its primary-dim monogram instead of the drawn surface-2 fill with 15/600 initials, so it matches Today and the nav. The 44 size and the thin edge are as drawn.
5. **The date line is text-dim on glass**, not muted. B4 forbids muted text directly on the ambient layer, the same rule as design.md 7a. The solid page uses muted.
6. **Consistency summary wrap.** The shipped phone wrap (2 over 3, numbers on one baseline, `.cs-strip`) is kept as it was. Design.md says "3 + 2". The shipped grouping is deliberate: the tally and average sit above, the three counts that sum to the tally sit below.
7. **Solo reorder at 1024 and up.** A dense grid keeps Trends and photos paired in one row whatever order the user dragged them into. The consistency card takes a full row, above the pair only if the user dragged it first. This is still an open founder question; I implemented pairing as briefed. The drag strategy stays vertical, and I did not verify a mid-drag lift in the two-column grid.
8. **Streak icons always show.** Before, they showed only when the value was above 0, and Days logged had no glyph. The founder's spec puts an icon in front of every label.
9. **Notice body line height** stays at the shared Notice's 1.6, not 1.5, because the inline style is shared with solid pages.

## Design QA fixes (2026-12-13, design-qa.md: APPROVE WITH FIXES)

1. **W/M/Y.** Confirmed after 639c8ef. At 390 light and dark, each segment is 32x26 and the selected "M" fills its cell.
2. **"Longest streak" on one line at 390 in light and dark.** From 361px the streak labels are `nowrap` and the icon gap is 2 (was 4). They may wrap only below 361. Measured at 390 in both themes: all three labels are 14px tall (one line) with no overflow (scrollWidth equals the available 96px). At 320 they are 29px (two lines), as allowed.
3. **Streak card horizontal padding.** It is 16 from 361px and stays 12 below that. Measured text-to-card-edge is 17 at 390 (16 plus the 1px border) and 13 at 320.
4. **Solo consistency summary** now has `alignSelf: flex-start`, so the box hugs its content. At 1280 it is 86px tall beside the 243px heatmap.
5. **Light 60–89% (#eab308) edge.** On light only, a 1px inset edge of 25% black is added to the heatmap cells and the legend swatch (`index.css` `.heat-cell.is-under`), and as a 1px border on graded bars (`metricBarChart.js`, `edged`). The edge measures 3.15:1 against #f8f8f4; 12% black (QA's suggestion) gave only 2.33:1, so I used 25%. This is the one exception to the chart's "no stroke" rule, scoped to that colour on light. Covered by `metricBarChart.edge.test.js`.
7. **`.streak-unit` added to the glass text-dim override.**

QA note, no change: the small "i" next to "Trends" at 1280 is the shipped InfoTip mark, which SectionHeader shows on desktop (14px badge with a 9px glyph, a sanctioned literal in design-system.md). Its press area was not re-measured.

Fix 6 (founder confirmation of the app-wide compliance colours) is not a code change and stays open.

Re-shoot files are in `/private/tmp/claude-501/s/790624420977/scratchpad/shots-qa/`: `client-390-light.png`, `client-390-dark.png`, `solo-1280-light.png`, `client-320-light.png` and `today-390-dark-top.png` (the Today title block, unchanged). They were taken on the same local stack that was already running. I started vite only for the shots and stopped it afterwards.

## Not verified

- A real iPhone or the iOS sim: WKWebView, safe area, and island blur over charts and photos (architecture item 10, the scroll perf check). These go on the end-of-project real-phone list.
- States the seeded data does not reach: locked/paused, milestone, all notices stacked, first run, photo compare with 2 or more dates (the pose pills and view switch were not rendered with real photos), the solo drag lift, and the 768 width.
- Light and dark contrast measured with a tool on the green streak tint and the warning tint. I only checked by eye.

## Go-live checklist (from architecture-review.md)

1. The founder reviews the branch running locally (sim or LAN link), per the show-before-go-live rule.
2. Merge to `main`, and Vercel deploys. There is no migration, no `supabase functions deploy` and no prod probe.
3. Rebuild the iOS app at the next store build. Add the real-iPhone scroll check (Max everything with Weight open, oldest supported iPhone, watching the island) to the end-of-project list.
4. Rollback: revert the merge. To switch glass off for Progress alone, return `false` from `glassRoute` for `/`.

## Round 3: founder simulator review (2026-12-13)
- Weekly check-in: the status text ("To do" / "Requested") now sits at the right end of the header row, beside the chevron. This is an opt-in `badgeAlign="end"` on SectionHeader. The default stays `start`, so the other 16 SectionHeader usages don't move.
- Trends: W/M/Y is right-aligned in its header row (opt-in `actionAlign="end"`). On solo it clears the drag grip.
- Streak card now matches the Penpot builder `L.streak` (lib-core.js) value for value:
  - padding 16/12 at every width, column gap 8, no dividers
  - label row: 13 primary icon, then 11/500 text in text-dim (the label colour no longer depends on glass)
  - 6 from label to numeral
  - numeral 32 with -0.6px tracking: Current streak 600 in text, the other two 500 in text-dim
  - unit 13/400 in the numeral's colour, one space from it on the same baseline
  - caption 11/400 text-dim
- At 390 the card measures 358 x 93. The Penpot skeleton is 92.
- Deviation: the icon-to-label gap is 4, not Penpot's 5, because 5 isn't on the spacing ramp.
- Deviation: design-QA fix 3 had given the card 16 side padding from 361. It now follows Penpot's 12.
- The "You're on a roll" caption is kept because the shipped code has it: it shows when the streak is 7 or more and today is logged.

## Liquid Glass audit fixes (2026-12-13)

- **iOS Reduce Transparency bridge.** `AppearancePlugin` (SceneDelegate.swift) gained `getReduceTransparency` and a `reduceTransparencyChange` event (from `UIAccessibility.reduceTransparencyStatusDidChangeNotification`). `src/utils/nativeReduceTransparency.js` feeds it into `shouldUseGlass` through `useGlassMaterial`; no-op in browsers/PWA. Needs a native rebuild; an older app build without the method stays on glass.
- **Literal `-webkit-backdrop-filter`** on the island, select bar and pinned buttons (older iOS WebKit drops `var()` there).
- **`@supports not (backdrop-filter)`**: island and pinned fills go solid (glass.css).
- **`forced-colors: active`**: ambient layer hidden, blur off, `CanvasText` edge on floating surfaces (glass.css).
- **Contrast, measured** (WCAG, composited: ambient bg → blob at peak → card fill → tint):
  every text token used on Progress passes 4.5:1 in both themes (each ≥4.5 with one blob at peak; date line `--color-text-dim` on bare backdrop 6.33 dark / 6.68 light).
  Against pure black/white the 45%/55% cards fail by design; they never sit on either, since content cards have no backdrop-filter and only the fixed ambient layer is behind them. Two blob peaks never overlap (cores ~80px, centres ~340px apart at 390).
  Open: `--compliance-low` (heat-cell fill, founder's "deeper amber") is ~2.8:1 against a dark card; non-text 1.4.11 wants 3:1. Cells carry a tooltip and legend, so left as decided.
