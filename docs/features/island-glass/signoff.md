# Island glass + C9 tinted lens: PM sign-off

PM, 2026-12-13. Branch `feat/today-glass-upgrade` (local only), HEAD `77adba1`. Island code `679ebf7..2ae91d2` on base `3e8f0d3`. Checked against `spec.md` AC 1-18 and `design-spec.md` §9 (C9), as amended by the founder's final decisions: option B, glide stretch yes (peak 18%, settle 60%), green tinted glass lens, look and motion only.

## Verdict: APPROVE WITH NOTES

- Every acceptance criterion passes in GPU Chromium and in the iOS simulator. No criterion fails.
- Fix round 1 closed all 20 accepted findings from the four C9 reviews (A visual, B craft, C code, D simulator). The non-author re-check (`R1`) passed each one. The three skips (A-1, B-8, C-9) are justified, and I accept them.
- What remains is the founder's single real-iPhone pass (list below), two founder questions and a few doc and housekeeping items. None of them blocks showing the branch to the founder.

**Product note.** This is polish on the one surface every client sees on every screen. It does not move compliance or activation. It earns its place only because it is now done and small. Nothing more goes into the island before distribution work.

## How I checked (PM, this pass)

- I read all four QA reports, the fix-round build notes and the R1 re-check, and spot-checked the cited code: tokens (`index.css:54-62, 317-326, 362-372`), the shape-only keyframes (`:2102`), the `@supports` lift (`:2067-2071`), the tab padding (`:1992`), touch-callout (`:1958`), the `.is-live` fade (`:1970`) and `NavBar.jsx` (the mobile branch only; the desktop branch is untouched).
- I ran `npx vitest run --exclude '.claude/**'` on `glassSheetsCss.test.js`, `islandSelector.test.js` and `material.test.js`: 3 files, 62 passed. `src/` is clean against HEAD.
- I checked `dist/assets/index-HwHPrGtx.css` (built at the HEAD commit time). The base `.gnav-bottom` writes `-webkit-backdrop-filter` before `backdrop-filter`, and `@keyframes gnav-lens-stretch` is transform-only.
- I added one check that no reviewer had run. The A-3 fix moved the bar's material fade behind `.is-live`, so the **first** glide after a cold load could have snapped. I sampled the bar fill every frame after a cold load, Progress→Today and Today→Progress, in both themes at 375. `is-live` and the `data-material` flip land on the same frame (81-197ms), and the fill tweens through 20-25 distinct values with no snap. AC 5 holds. Evidence: `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/PM/firstglide.json` (script `firstglide.mjs` in the same folder; my dev server on 5261 is stopped; no rows added).

Evidence keys: **A** `c9-qa-visual.md` (`scratchpad/c9-qa/A/`), **B** `c9-qa-craft.md` (`c9-qa/B/`), **C** `c9-qa-code.md` (`c9-qa/C/`), **D** `c9-qa-sim.md` (`c9-qa/D/`), **F1** = fix round 1 in `build-notes.md` (`c9-qa/F1/`), **R1** = the non-author re-check of fix round 1 (`c9-qa/R1/`), **DR** = `design-review.md` (`scratchpad/island-qa/`).

## Acceptance criteria (`spec.md`)

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Opaque under reduced transparency and `contrast: more`, every tab, both themes | **PASS** | A `s2.json` (320/375/430, label 7.50 light / 7.14 dark); DR `s-rt-*`, `s-cm-*`; C `cascade.json` (12 cells opaque, peak frame included) |
| 2 | iOS sim: Reduce Transparency toggled live, on Progress and Today, no reload | **PASS (sim)**, real iPhone pending | D step 5 (`rt-cmp.png`, `rt-off-cmp.png`, `ic2-cmp.png`) |
| 3 | `data-transparency` signal: on with any of the four signals, never set by missing blur; pure function unit-tested | **PASS** | `material.test.js` (run by PM); `main.jsx:44` before `createRoot` at `:46`; C `order.json`; test added in `2ae91d2` |
| 4 | Forced colours: Canvas, CanvasText, Highlight, no blur or shadow | **PASS** | A `forced-*`; mid-glide fixed by C-1 → R1 `fc-*.png` (lens Canvas at 68ms in all four OS/app pairs); C-6 selector pair at `index.css:2125-2126` |
| 5 | Glide frames: no single-frame fill or border swap, blur constant | **PASS** | DR glide frames; D sim (`t2p-sheet.png`, continuous crossfade); PM `firstglide.json` (first glide after a cold load tweens) |
| 6 | Lens centre within ±0.5px at 320/375/430, 4/3/2 tabs | **PASS** | DR `rest.json`, `states.json` (dx = dy = 0); A geometry on 24 rows |
| 7 | 50px tall; main padding, chat FAB and toast offsets unchanged | **PASS** | A, B `geom.json` (bar 50, tab 48 after B-2); C scope check; the offset rules are absent from the diff (PM grep) |
| 8 | Label ≥2px below the selector (option A) | **N/A** | Founder chose option B: the label is inside the lens. The B analogue (descender clearance from the lens rim) passes after B-2: B `geom.json`, R1 B-2 |
| 9 | New active label reaches full colour no earlier than 250ms | **PASS** | 300ms `--ease-glide` arriving transition, unchanged. B: dark is exact at 280ms. Light is exact at 230ms, 20ms ahead of the literal 250, because the eased tail of the 300ms curve has already reached the final 8-bit value. The AC's intent, "colour arrives with the lens", holds (B, D step 3). Wording fix in open item 4 |
| 10 | Pill .94 when pressed, label and lens still; report if `:active` does not fire in WKWebView | **PASS (sim)**, real iPhone pending | D step 4b (`hi2.mp4`, glyph 53→50-51px); B `press-*.json` (.94 at 90ms, lens unmoved); no JS press state |
| 11 | Top edge brighter than the sides in glass only | **PASS** | DR (`index.css` glass top edge); B family audit |
| 12 | `--shadow-island` both themes, visible on dark solid | **PASS** | DR `r-375-dark-progress-top-island.png`. (This is the island's shadow. The lens's own dark shadow is invisible by physics; B-4 is now documented.) |
| 13 | Reduced motion: one-frame change, no press scale | **PASS** | A; B; D step 6 (zero intermediate frames); press under OS Reduce Motion is not captured in the sim, so it goes in the real-iPhone pass |
| 14 | Labels ≥4.5:1, icons ≥3:1, every width × theme × material, top and max scroll, populated day; active label on the lens | **PASS** | F1 two-render minimums: glass rest dark 5.11 / light 5.91; held dark 4.58 (icon 4.40); solid ≥7.34. R1 re-measure: dark held 4.94, rest 5.52. Glide p10 ≥4.53 in every frame (Q7, below) |
| 15 | C8 result recorded | **PASS** | DR: dark .30 stands on contrast (4.15 → 4.69); light raised to .34 (Q5) |
| 16 | `vite build`: base `.gnav-bottom` keeps a working blur | **PASS** | F1 build; PM read of `dist/assets/index-HwHPrGtx.css` (prefixed first, both lines) |
| 17 | Diff leaves links, routes, labels, icons, `CountBadge`, ARIA, the desktop branch and sheet/pin rules alone | **PASS** | PM read of `git diff 3e8f0d3..HEAD -- src`. NavBar changes are the mobile selector, the `.is-live` class and D-2's `textDecoration: none` on the **mobile** header avatar (outside the island, one style key, accepted). In `index.css` the only changes outside the island are the two `:where(:not(.gnav-tab))` hover selectors (DR deviation 6, kept) |
| 18 | design-system records `--shadow-island`, `--glass-island-border-top`, `data-transparency`; D and radius edits under B | **PASS** | `docs/design-system.md` lens table `:1049-1062`, D note `:837-847`, Shadows `:1197`; DR row 18 |

## C9 additions (`design-spec.md` §9)

| # | Check (§) | Result | Evidence |
|---|---|---|---|
| C9-1 | Eight `--island-lens-*` tokens in both themes, not under `data-material`; opaque overrides after the theme blocks (§9.2) | **PASS** | `index.css:54-62, 317-326, 362-372`; C (24 custom properties resolve); `glassSheetsCss.test.js` |
| C9-2 | No `backdrop-filter`, SVG refraction or gradient on the lens; no blur-on-blur (§9.1) | **PASS** | B `blurcheck.json` (lens `backdrop-filter: none` in every row and frame); tests. A-1's lens-filter fix was correctly rejected on this rule |
| C9-3 | Colour only on the selection; one ink for both materials; `--glass-island-active` retired (§9.1, §9.2) | **PASS** | `index.css:2027` (a single ink rule); B ("bar and inactive tabs are neutral") |
| C9-4 | Rest: top rim brighter than the sides; inner highlight in light; dark side and bottom rim ≥1.6:1 vs the body (§9.6, amended by B-4) | **PASS** | B `rest.json` (sides 1.65-1.96, top 2.20-2.65); light rim now white .60 (B-1 → R1 `sheet.png`, no shoulder seam) |
| C9-5 | Held active tab: grows and brightens, glyph steady, ≥1px top and bottom, end tabs unclipped (§9.6) | **PASS** | B `press-*.json` (1.05 × 1.07 over 120ms; 2.53px vertical; end tabs 1.63-2.31); C-3 hold during the stretch composes, no snap (R1) |
| C9-6 | Held inactive tab: pill .94, lens does not lift (§9.6, §9.7) | **PASS** | B press; D step 4b |
| C9-7 | Glide: stretch peaks near 70ms, settles by about 230ms, lens colour constant, lens and ink identical across materials (§9.6) | **PASS** | B frame-stepped (1.10 at about 70ms, 1 at 228ms); R1 frozen at 40/70/110/200ms (constant tint); transform-only keyframes at `index.css:2102`, compositing (C-4, F1 trace `compositeFailed 0`) |
| C9-8 | `data-transparency="reduced"`: flat green, strong rim, no highlight or shadow, every tab, live toggle (§9.6) | **PASS** | A `s2.json`; B; D step 5 (sim, live) |
| C9-9 | Forced colours: 2px Highlight ring on Canvas, Highlight ink, no lift colour (§9.6) | **PASS** | A forced rows; after C-1 also mid-glide (R1 `fc-*.png`); B-2 keeps the ring 99-100% intact (B `fcring.json`, R1) |
| C9-10 | Reduced motion: no scale, stretch or glide; instant colour lift (§9.6) | **PASS** | A; B; D step 6 |
| C9-11 | iOS sim: `:active` fires in WKWebView, the lift shows (§9.6) | **PASS (sim)**, real iPhone pending | D steps 4a/4b; R1 sim hold (lift, no preview, no selection) |
| C9-12 | Contrast floors at rest, held and the stretch peak; opaque in both themes (§9.5) | **PASS** | See AC 14. Peak frame: dark p10 ≥4.53 arriving and ≥4.81 leaving (F1), 5.16 / 4.87 at 70ms (R1). Opaque 7.50 / 7.14 (A) |
| C9-13 | Tests updated (§9.6) | **PASS** | 62/62 in the three island files (PM run); full repo suite 1282 passed, 2 skipped (F1, R1) |
| C9-14 | Design-system edits (§9.8) | **PASS** | `design-system.md:837-847, 1049-1066, 1197`; B4 layer 3 line on no blur for a control in a glass bar. One drift remains in design-spec §9.2 (open item 3) |
| C9-15 | Designer defaults: only the active tab lifts; same lens on the glass and solid bars; no drag (§9.7) | **PASS** | B decisions (kept on craft grounds, with measurements) |

## PM calls made in this sign-off

- **Q7: closed.** The stretch is shape-only, as B-3 proposed. The founder's stretch (1.10, 18% peak, 60% settle, 380ms) and C4's colour timing are unchanged. Only the tint and rim lift in travel went, and nobody could see them at speed. Every glide frame now holds p10 ≥4.5 at 320/375/430, both directions. Single glyph pixels dip to 2.5-4.2 for 50-110ms where the moving rim crosses a glyph (R1-1). That is a moving edge, not a background, and I accept it. The founder can watch for shimmer in the device pass.
- **D-1 / C-5: in scope, accepted.** No touch-callout, selection or drag on the bar. It removes a system menu and adds nothing. Without it, a half-second hold, the state C9 was designed for, paints a link preview or persistent selection handles over the island. This is a bug fix, not a feature.
- **A-1 skip: accepted.** It was not reproducible with the two-render method (the minimums are glyph pixels). The proposed fix breaks C9's no-blur-on-the-lens rule.
- **A-2:** resolved by B-2 (the badge now sits 1px above the lens top and crosses the rim cleanly; R1 `badge-sheet.png`). A-2's own nudge was rightly not applied.
- **D-2 (mobile header avatar underline):** accepted inside this branch. It is one style key, outside the island, and fixes a visible defect.

## Founder questions

1. **B-9 · Log food pin shape (pre-existing, not the island).** The pinned Log food and Saved meals buttons render with 8px corners: `Button`'s inline `--radius` beats `today.css:552`'s `999px`. Their glass edge is the family's only one that is not top-lit, and the 8px pin now sits right above the capsule island. Option 1: make them capsules with a top-lit edge. Option 2: keep 8px and delete the dead `999px` line. **Recommended: option 2 for this go-live.** It keeps the 8px look you approved in the shipped Today template, and it keeps this sign-off look-only. If you want the iOS 26 capsule, do it as its own small change with a designer review.
2. **Q4 · Go-live sequencing.** The island commits sit on `feat/today-glass-upgrade`, so they cannot go live without the Today glass upgrade under them. **Recommended: one go-live decision covering both, made after your real-iPhone pass below.** Nothing here needs a migration or a function deploy.

## Real-iPhone checks (founder, one pass at the end)

1. Settings → Accessibility → Reduce Transparency, then Increase Contrast, each toggled with the app open on Progress and on Today. The island and lens go opaque (flat green lens) without a reload, and come back when you turn the setting off (AC 2).
2. Press and hold an **inactive** tab: its icon dips to .94 and the green lens stays put. Release, and the lens glides to it (AC 10).
3. Press and hold the **active** tab for about 1-2 seconds: the lens swells and brightens, the icon and label stay still, and **no link preview, callout or blue selection handles** appear. A normal tap still switches tabs (C9 held state, D-1/C-5).
4. Tap quickly between all four tabs in light and dark: the lens glides with a slight stretch mid-travel and settles before it lands. It should read as liquid, not as a wobble. Look for any shimmer on the label as the lens edge crosses it. Check on a ProMotion (120Hz) phone if you have one (C-4, R1-1).
5. Today in dark mode, on a day with food logged: the active label on the green lens reads clearly at rest, while held and mid-glide (real WebKit blur; no automated tool can measure this).
6. Light mode, both Today and Progress: the lens edge looks like a lit white glass edge, not a dark green outline (B-1).
7. Cold-start the app as a client: the lens is already on its tab, with no glide, no stretch and no bar fade after the splash (A-3).
8. On Today, rotate to landscape and back: the lens does not stretch again (C-2).
9. With an unread coach message (ideally 10 or more, so "9+"), on Coach active and inactive, on Today and Progress: the badge is not clipped and sits cleanly over the lens top (A-2 / B-2).
10. Settings → Accessibility → Motion → Reduce Motion **through the toggle** (the sim was set by command): the lens jumps with no glide or stretch, and a held tab does not scale (AC 13).
11. Largest system text size (Settings → Display → Text Size) with the app's own text size not on Default: the island height, labels and lens are unchanged.

## Open items (not blocking)

1. **B-8 (designer):** `design-system.md:279` B4 says sheets stay solid, but they are glass. This predates C9 and is already pending in `today-glass-upgrade/build-notes.md:109`. Fix it before today-glass-upgrade goes live.
2. **C-9 (architect, PM sets order):** `vite.config.js` has no `cssTarget`, so the CSS build targets iOS 16.4 while Xcode deploys to 15.0. This build happens to keep the iOS 15 fallbacks. Order: before the first App Store submission build, as its own small change.
3. **Doc drift (designer):** the `design-spec.md` §9.2 table still shows dark `--island-lens-bg` .22 / lift .30. The build ships the §9.5 floor, .16 / .22, which `design-system.md:1049-1050` records correctly. §9.4 says "Green 22% glass" and "tint +8 points" for dark, where the build has 16% and +6.
4. **`spec.md` wording (PM):** the scope lines "option A" and "Q2 out" are superseded by the founder's option B and stretch decisions. AC 8 is N/A under B. AC 9 should read "the arriving colour transition runs at least 250ms". I've added a dated note at the top of `spec.md`.
5. **Not measured anywhere:** glass contrast in real WebKit (Playwright WebKit draws no blur), Firefox forced colours, and iOS 15.0-15.3 behaviour (C-7). The first is covered by real-iPhone check 5. The other two are low priority on a phone-only bar.
6. **Test runner housekeeping:** a plain `npm test` also collects the untracked `.claude/worktrees/` copy, where 2 files fail on repo-relative paths. This is unrelated to the feature. Excluding `.claude/**` in the vitest config is a one-line chore for the engineer.
7. **Uncommitted:** the four `c9-qa-*.md` reports and this sign-off are untracked. `BACKLOG.md` status (to "awaiting go-live") is left to its current editor, as briefed.

Skills used: none loaded. This is a sign-off against existing criteria, and `gardnr-design` / liquid-glass were already applied by the reviewers whose evidence I checked.
