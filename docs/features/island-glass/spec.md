# Island glass and motion: spec

> **2026-12-13, PM (sign-off):** the founder later chose option B (capsule bar and lens), the glide stretch (peak 18%, settle 60%) and the C9 green tinted glass lens (`design-spec.md` §9). The "option A" and "Q2 out" lines below are superseded. AC 8 is N/A under B. Read AC 9 as "the arriving colour transition runs at least 250ms". Results are in `signoff.md`.

PM, 2026-12-13. Source: founder ask "review/update the liquid glass design and animation on the floating island menu". Design input: `design-spec.md` (designer, same day). This spec adds acceptance criteria and the required changes from PM review. It does not restate the design spec.

## Problem
The mobile tab bar (the island) is the one surface every client sees on every screen. Today it has four defects: it ignores Reduce Transparency and Increase Contrast off Today, its fill snaps mid-glide, its selector sits 1px off, and the active colour arrives before the selector. It also lacks the top-lit edge the glass cards have, and its shadow disappears in dark mode.

## Who it is for
Clients (4 tabs), solo users (3) and coaches (2) on phone widths of 600px or less. This is polish, not a compliance or activation lever, so it stays small and does not jump the queue ahead of distribution work.

## Smallest version
Design-spec C1 to C5 and C7 as written, with the required changes below. C6 is option A unless the founder picks B. C8 applies only if its QA trigger fires. Q2 (glide stretch) is out.

## Out of scope (founder rule: look and motion only)
- Tabs, order, routes, labels, icons, roles, `CountBadge`, ARIA, bar position, insets, height (50) and z-index.
- Minimize-on-scroll (Q3). It is a behaviour change. Logged as a backlog note, not built.
- Glide stretch (Q2).
- The desktop top bar, sheets, pins and the ambient layer.
- Glass on Progress, Coach or Profile (B4 scope, not reopened).

## Required changes to design-spec.md before build
1. **C1 specificity.** The `@media (prefers-reduced-transparency), (prefers-contrast: more)` copy uses `.gnav-bottom` (0,1,0). It loses to `:root[data-theme="light"] .gnav-bottom` (`index.css:1939`, 0,3,0) on background-color, so the light theme stays at 82%. Drop that media-query copy. Key the opaque state on `html[data-transparency="reduced"]` alone, and write the attribute in `main.jsx` before the first React render so there is no first-paint flash. Keep the `forced-colors` block: it needs system colours either way.
2. **C1 single source.** The writer reuses `readMaterialPrefs()` and `watchNativeReduceTransparency()`, with no new detection logic. The decision is a pure exported function in `material.js`, unit-tested. `noBackdrop` does **not** set the attribute.
3. **Branch base.** Build on `feat/today-glass-upgrade`, which is not merged and not live. Both features edit the glass block in `index.css` and `glassSheetsCss.test.js`. No sheet, scrim or source-zoom rule changes.
4. **Build order is a test.** Extend `glassSheetsCss.test.js`: every new island `backdrop-filter` line, including C1's `none`, is written prefixed first.

## Acceptance criteria (yes/no)
1. Under Chromium `reducedTransparency: reduce` emulation, and separately `contrast: more`, the island on Today, Progress, Coach and Profile has `backdrop-filter: none`, an opaque `--color-surface` fill and a `--color-border-strong` border. Checked in both themes, light included. Computed style is captured.
2. In the iOS sim, turning Reduce Transparency on while the app is open on Progress makes the island opaque without a reload. Turning it off restores it. The same holds on Today, where page glass also drops, as now.
3. `html[data-transparency]` is present when any of the four signals is on, absent when all are off, and never set by missing `backdrop-filter` support. A unit test covers the pure function.
4. Under Chromium `forcedColors: active`, the island has a Canvas fill, a CanvasText border and labels, Highlight on the active tab, and no blur or shadow.
5. Today to Progress and Progress to Today at 375, both themes, frames at 0/60/120/190/280/400ms: no single-frame fill or border swap, and blur is identical in every frame.
6. The selector's centre is within ±0.5px of its tab's on both axes at 320, 375 and 430, for 4-, 3- and 2-tab roles.
7. The island measures 50px tall at 320, 375 and 430, and the `body.has-bottom-nav main` padding, chat FAB and toast offsets (`index.css:1977-2000`) are unchanged in the diff.
8. The active label is 2px or more below the selector (option A).
9. The newly active label reaches full primary colour no earlier than 250ms after the tap, in the glide frames.
10. The pill scales to .94 while pressed and its label and selector do not move. If `:active` does not fire in the iOS WKWebView, that is reported in build-notes, and no JS press state is added.
11. In glass mode only, the top edge is brighter than the sides, in both themes. In solid and opaque modes the top edge matches the sides.
12. `--shadow-island` exists in both themes, replaces the hardcoded shadow, and the shadow is visible in a dark screenshot of the solid island.
13. Under reduced motion (OS setting, and `data-motion="reduced"`): the selector, colours and fill change in one frame, and the press does not scale.
14. Labels are 4.5:1 or better and icons 3:1 or better, at scroll-top and max scroll, in every width × theme × material state, on a populated day. Option B only: the active label is measured on the lens.
15. C8: the dark glass fill changes only if QA records card text legible through the bar on a populated day. The result is recorded in design-qa either way.
16. `vite build`: the base `.gnav-bottom` in `dist/` keeps a working blur in Chromium (F3).
17. Out-of-scope check: the diff does not touch link lists, routes, labels, icons, `CountBadge`, ARIA, the desktop bar branch of `NavBar.jsx`, or any sheet/pin rule.
18. `docs/design-system.md` records `--shadow-island`, `--glass-island-border-top` and the `data-transparency` signal. The D and radius edits are made only if option B is chosen.

## Success measure
None tracked. This is quality polish, and no existing table measures it. Done when the ACs pass and the founder accepts it on the sim.
