# Island glass and motion: build notes

Engineer, 2026-12-13. Branch `feat/today-glass-upgrade` (island-glass builds on it, PM change 3). Built from `design-spec.md` C1 to C8 with the PM's required changes (`spec.md`) and the founder's final decisions: **Q1 = B** (capsule bar + concentric lens), **Q2 = yes** (glide stretch), **Q3 = minimize-on-scroll stays out**. Nothing was pushed or deployed. No migrations. The local dev server I started for QA has been stopped, and the temporary rows I added (5 food entries, 12 unread messages) have been deleted.

Skills used: gardnr-design (`docs/design-system.md`), liquid-glass (`references/web.md`), webapp-testing patterns (Playwright against a dev server I started and stopped).

## What was built

- **C1 · Opaque island under Reduce Transparency / Increase Contrast / forced colours.**
  - `utils/material.js` has a new pure function, `shouldReduceTransparency()`, over the four signals. Missing backdrop-filter support never sets it (unit-tested). `applyTransparency()` writes `<html data-transparency="reduced">`. `initTransparencyWatcher()` reuses `readMaterialPrefs()` and `watchNativeReduceTransparency()`, subscribes to the three media queries and the iOS bridge, and runs in `main.jsx` before the first render.
  - CSS: `:root[data-transparency="reduced"] .gnav-bottom` sets `none` blur (prefixed first), `--color-surface` and `--color-border-strong` on all four sides, and keeps the shadow. It comes after the light-theme and glass rules, because all three have equal (0,3,0) specificity. There is no media-query copy (PM change 1). The `forced-colors` block is kept.
- **C2 · The material fades with the glide.** Background, border and shadow transition over 380ms on `--ease-glide`. backdrop-filter is not in the list.
- **C3 · Lens on its tab.** `utils/islandSelector.js` (pure, unit-tested): `measureLens()` subtracts `bar.clientLeft`/`clientTop` and measures from the tab. `nextSelector()` owns the snap, glide and stretch rules. NavBar only measures and renders.
- **C4 · Colour timing.** Leaving: 160ms ease. Arriving: 300ms `--ease-glide`. The label has `transition: none` (its weight stays instant).
- **C5 · Edge and shadow.** `--glass-island-border-top` is applied in glass only. `--shadow-island` exists in both themes and replaces the literal.
- **C6 · Option B.** The bar is a 999px capsule. `.gnav-selector` is the tab inset 3px (42px tall). The tint sits on an inner `.gnav-selector-fill` (999px, so r 21, concentric: 25 − 1 − 3). `.gnav-tab-pill` stays transparent as the press and badge anchor.
- **C7 · Press.** Scale .94, 90ms ease-out in, 260ms `--ease-glide` out.
- **C8 · Triggered, applied.** Dark `--glass-island-bg` .18 → .30 (see QA).
- **Q2 · Stretch.** `@keyframes gnav-lens-stretch` scales the fill, not the selector or tabs: scaleX 1 → 1.10 at 18% → 1 by 60% over 380ms (QA Q6 moved the peak from 40%: it landed after the lens and read as a wobble). NavBar keys the fill on a stretch counter, so each tab change remounts it and replays the stretch. There is no stretch on first paint, under the launch splash, on a resize of the same tab, or when the lens reappears after a route no tab owns. Off under `prefers-reduced-motion` and `data-motion="reduced"`. `data-motion="full"` opts back in.
- **`--glass-island-active`** (founder Q1 condition). Measured, not assumed: the dark-glass active label on the lens was 4.15:1. It is `#4ade80` in dark glass and `#14532d` in light glass, applied as `:root[data-material="glass"] .gnav-tab.active`.
- **AC 16 · Build.** The base `.gnav-bottom` blur is now written prefixed-first. In `dist/` (checked after `npm run build`) the base, glass, opaque and forced-colours island rules all keep both `-webkit-backdrop-filter` and `backdrop-filter`. The base rule now ships `blur(20px) saturate(180%)` in both, so Chromium/Android finally get the solid island's blur (today-glass-upgrade open question 1, island half).
- **Docs.** `docs/design-system.md` §8 edits:
  - B4 records the `data-transparency` signal and the island rules.
  - The glass table gains `--glass-island-border-top` and `--glass-island-active`, and dark `--glass-island-bg` is updated to .30.
  - Shadows gain `--shadow-island`.
  - D's "still a capsule" note now describes the concentric lens.
  - The radius section records the island as a 999px capsule, so 22 is gone.

## Files touched

- `src/utils/material.js`, `src/utils/material.test.js`
- `src/main.jsx`
- `src/utils/islandSelector.js` (new), `src/utils/islandSelector.test.js` (new)
- `src/components/NavBar.jsx` (mobile selector only; the desktop branch, links, routes, labels, icons, CountBadge and ARIA are untouched)
- `src/index.css` (island block, tokens, two global hover selectors, see Deviations)
- `src/glassSheetsCss.test.js` (new `the island` suite)
- `docs/design-system.md`
- `docs/features/island-glass/build-notes.md`, plus an open question in `team-log.md`

## Commits

- `679ebf7` feat(island): app-wide data-transparency signal for opaque chrome
- `cae969b` feat(island): iOS 26 capsule and lens, glide stretch, material fade
- `6261acc` fix(island): legibility on a populated day, no press scale under reduced motion
- `e74a90b` docs(design-system): island capsule and lens, data-transparency, island tokens
- (this file) docs(island-glass): build notes

## Test and build output

- `npm test -- --run`: **191 files, 2492 passed, 4 skipped.** The count includes the `.claude/worktrees` copies. Repo only (`npx vitest run --exclude ".claude/**"`): 95 files, 1267 passed, 2 skipped, before the last CSS tests were added. `glassSheetsCss.test.js` is now 20/20.
- New tests:
  - `shouldReduceTransparency`: each signal, none, and noBackdrop never setting it.
  - `applyTransparency` and `initTransparencyWatcher`: written before render, live media change, native bridge, unsubscribe.
  - `measureLens`: centre on the tab, 42px lens, concentric radius.
  - `nextSelector`: snap, glide plus stretch per change, no stretch on resize, under the splash or after hidden.
  - CSS: every island backdrop-filter line (including `none`) prefixed first with the same literal; opaque rule order and no media-query copy; C2 transition list without filter; `--shadow-island` plus the top edge in glass only; stretch only on the fill and off under reduced motion; no press scale under reduced motion; the `--glass-island-active` token; hover exclusion.
- `npm run build`: passes. `dist/assets/index-*.css` keeps both blur lines on every island rule (AC 16).
- `eslint src`: 0 errors (9 pre-existing warnings in other files).

## QA (Chromium mobile emulation unless noted; populated day: 5 meals logged)

Screenshots and JSON are in `/private/tmp/claude-501/s/080491667922/scratchpad/island-build/`. The harness is `lib.mjs`, `rest.mjs`, `sweep.mjs`, `motion.mjs`, `states.mjs`, `press.mjs` and `badge.mjs`. The contact sheets are `sheet-rest-375.png`, `sheet-states.png` and `sheet-c8-dark.png`.

| AC | Result |
|---|---|
| 1 Opaque | Reduced transparency (CDP) and `contrast: more`, both themes, Today/Progress/Coach/Profile: `data-transparency="reduced"`, `backdrop-filter: none`, fill rgb(251,252,251) / rgb(20,20,20), border all sides rgb(210,213,210) / rgb(42,42,42), shadow kept. Turning reduced transparency off live restores blur with no reload. |
| 2 iOS sim | **Not run** (no sim run in this pass). The bridge path is unit-tested. Goes in the founder's device pass. |
| 3 Signal | Unit-tested (pure function plus watcher). |
| 4 Forced colours | Canvas fill, CanvasText border and labels, Highlight active label, Highlight ring on the lens, no blur, no shadow. |
| 5 Glide | Today↔Progress, Progress→Profile, both themes, 0/60/120/190/280/400ms: fill, border and top edge tween (no single-frame swap). Blur is `blur(20px) saturate(1.8)` in every frame. |
| 6 Centre | dx = dy = 0 at 320/375/430 for 4 tabs (client), 3 (solo) and 2 (coach). |
| 7 Height | 50px everywhere. The padding/FAB/toast offsets in `index.css` are unchanged in the diff. |
| 8 | Option A only. N/A under B (the label is inside the lens). |
| 9 Colour timing | The new label reaches exact primary at 280 to 400ms. It travels in step with the lens (both on `--ease-glide`). |
| 10 Press | Pill `matrix(0.94…)` while held; label and lens unmoved (mouse press). CDP touch emulation did not set `:active` in headless Chromium. The iOS WKWebView check is owed in the device pass. No JS press state was added. |
| 11 Edge | The top edge is rgba(255,255,255,.90) light / .22 dark in glass. In solid and opaque it equals the sides. |
| 12 Shadow | `--shadow-island` in both themes. Visible in the dark solid shots. |
| 13 Reduced motion | Selector, colours and fill change in one frame. No stretch, no press scale. |
| 14 Contrast | Worst measured, labels and icons, scroll-top to max scroll with a sweep every 120px. Light glass: inactive 4.95, active on lens 5.73. Dark glass: inactive 4.96, active on lens 5.92. Light solid: 5.35 / 5.94. Dark solid: 4.76 / 6.75. Opaque: 5.2+. WebKit 375: 4.54+. All ≥4.5. |
| 15 C8 | **Triggered.** Dark glass at 320/375/430 had "Apple and almonds", "210 kcal" and "Progress photos" legible through the bar (`sheet-c8-dark.png`). Dark fill .30 applied and every label re-measured (row above). Before the fix, the inactive Coach label was 4.44 at 320 dark max scroll. |
| 16 Build | Pass (see above). |
| 17 Scope | Links, routes, labels, icons, CountBadge, ARIA, the desktop branch and sheet/pin rules are untouched. The badge "9+" is unclipped and still reads "Coach, 12 unread". |
| 18 Docs | Done. |

## Deviations

1. **The label gap stays 1px (C3's 3px not applied).** The 3px was option A's fix for the label touching the capsule. Under B the label sits inside the lens, and 1px keeps icon and label centred in the 42px lens.
2. **Lens radius is `999px`, not a literal 21px.** On a 42px lens it computes to 21. It keeps the radius scale at three values.
3. **Forced colours: the lens is a 2px Highlight ring on Canvas, not Highlight at .25 opacity.** Under B the Highlight active label sits inside the lens, and a Highlight wash under it would cut its contrast. The inline `opacity` on the selector would also have overridden the stylesheet opacity.
4. **`--glass-island-active` has a light value as well (`#14532d`).** The light-glass active label on the lens measured 4.49:1 at 320, max scroll. The founder's condition named dark, but the same floor failed in light, so it was measured and fixed the same way (now 5.73).
5. **Press does not scale under reduced motion.** The global rule only zeroes durations, which left an instant .94 jump. AC 13 says no scale, so the reduced-motion blocks set `transform: none`.
6. **Global hover rules no longer apply to island tabs.** `a:hover { opacity: .75 }` and `nav a:hover { color: var(--color-primary) !important; transition: color .15s }` both matched `.gnav-tab`. iOS keeps `:hover` on the last tapped element, so the tapped tab would have taken 150ms colour timing (against C4) and plain `--color-primary` (against `--glass-island-active`, back to 4.15:1). They are now `a:where(:not(.gnav-tab)):hover` and `nav a:where(:not(.gnav-tab)):hover`. `:where()` keeps their old specificity. The desktop top-bar hover is checked and unchanged.
7. **The base `.gnav-bottom` blur order was flipped to prefixed-first.** Required by AC 16, and it changes the solid island in production for Chromium/Android: it now blurs, as the source always intended.
8. **iOS Reduce Transparency still arrives a tick after start-up.** The native bridge is async. The media-query signals are synchronous before render; the native one cannot be.

## Open items (not built, logged)

- **Light glass ghosting.** On a populated day, the light island at .22 shows meal text through it ("Salmon, potatoes and gre…", "42g P · 55g C"). Labels still pass (≥4.95). C8 scoped the fill change to dark, so light is unchanged. Logged in `team-log.md` for the designer.
- **Device checks owed** (founder's single real-device pass): AC 2 (Reduce Transparency toggled live in the sim), AC 10 (`:active` in WKWebView), the cold-start launch (no glide or stretch under the splash), and the feel of the stretch at 60/120Hz.

## Go-live checklist (from design-spec §6, plus what this build adds)

- [ ] Designer QA on the build (`design-review.md`) against the §6 matrix, option B rows included.
- [ ] iOS sim: Reduce Transparency, then Increase Contrast, toggled with the app open on Progress and Today. Opaque on every tab, fading (full motion) or cutting (reduced).
- [ ] iOS sim: press held on a tab shows .94 (`:active` fires in WKWebView), or this is reported.
- [ ] iOS sim: cold start on a client. No visible glide or stretch during the splash redirect.
- [ ] Glide frames on device: no fill snap, blur constant, lens stretch reads as liquid (not a wobble).
- [ ] Badge 3 and 12 on glass and solid, both themes: unclipped, "9+" fits.
- [ ] Roles 375 dark: solo (3 tabs) and coach (2 tabs) lens lands on the tab.
- [ ] `vite build`, inspect `dist/`: island rules keep both blur lines (done here, re-check on the merge build).
- [ ] Contrast floors re-measured if any island opacity changes (B4 rule).
- [ ] PM sign-off (`signoff.md`). One go-live decision covers both today-glass-upgrade and island-glass (team-log Q4). The founder says go.

---

## C9 · Tinted glass lens (engineer, 2026-12-13, on a709c8d)

Built from `design-spec.md` §9 as written. The only differences are the measured fallback (dark lens tint) and the note on the stretch-peak frame below.

### What was built
- **Eight `--island-lens-*` tokens** in `:root` (dark) and `:root[data-theme="light"]`. They are not under `data-material`, so glass and solid get the same lens.
- **Opaque overrides** on `:root[data-transparency="reduced"]` (`#173b24`) and `[data-theme="light"]` (`#d0f1dc`): `--color-border-strong` rims, highlight and shadow none, no colour lift. They sit after the theme blocks.
- **`.gnav-selector-fill`** has a flat tint, a 1px rim with a specular top, the inner highlight and the depth shadow, and a 260ms release on `--ease-glide`. It has no `backdrop-filter`, no SVG refraction and no gradient.
- **Lift** applies only while the active tab is held (`.gnav-bottom:has(.gnav-tab.active:active)`): scale 1.05 × 1.07, the lift tint and the lift rim, 120ms ease-out in. The active glyph holds still. An inactive tab keeps its .94 pill press, and the lens doesn't lift.
- **The stretch keyframes** keep the designer's 18% peak and 60% settle, and now also lift tint and rim at the peak. *(Superseded in fix round 1: shape only, the glass keeps its colour in travel.)*
- **Active ink** is one rule, `.gnav-tab.active { color: var(--island-lens-ink) }`. `--glass-island-active` is retired, and the old `--color-primary` rule and the glass-only ink rule are deleted.
- **Reduced motion:** no lift scale (both blocks), no stretch, no glide. The colour lift is instant.
- **Forced colours:** the 2px Highlight ring on Canvas (`border: 0`), no lift colour or scale, Highlight ink.
- **Tests** in `glassSheetsCss.test.js`, 24/24:
  - no `backdrop-filter`, `url(#…)` or gradient on any `.gnav-selector*` rule;
  - eight tokens per theme, none under `data-material`, and the opaque overrides in order;
  - `--glass-island-active` absent everywhere, and one ink rule;
  - lift only for the held active tab, and not under reduced motion;
  - keyframes at 18% and "60%, 100%".
- **`docs/design-system.md`:**
  - B4 layer 3 now says a control inside a glass bar never takes its own blur.
  - The D shape note describes the tinted glass lens.
  - A new lens token table lists both themes and the opaque values, and `--glass-island-active` is removed from the glass table.

### Contrast (GPU Chromium: `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`; populated day; background = lens pixels beside the glyph in the same rows)
Spec values first failed in dark glass while held: active label **4.31** (375, max scroll), 4.41 at scroll-top. Fallback §9.5, dark:
- step 1 (.18 / .26) gave 4.68 / 4.79;
- step 2, the floor (**.16 / .22**), was applied. Light needed no change.

Final, worst across 320/375/430 (label / icon; inactive = worst inactive label):

| State | Light | Dark |
|---|---|---|
| Glass, rest (top + max scroll) | 6.05 / 6.04, inactive 5.31 | 5.41 / 5.33, inactive 4.97 |
| Glass, held (lift) | 5.82 / 5.80 | 4.84 / 4.82 |
| Solid (Progress), rest | 7.44 / 7.45, inactive 5.61 | 8.06 / 8.06, inactive 5.01 |
| Solid, held | 6.96 / 7.00 | 7.14 / 7.14 |
| `data-transparency="reduced"`, rest and held | 7.50 / 7.50, inactive 5.81 | 7.14 / 7.14, inactive 5.20 |
| Stretch peak (t ≈ 70ms), measured | 5.47 / 5.46 | **4.36** / 4.35 (320 → Today), 4.43 (320 → Progress), 4.49 (375 → Today) |
| Stretch peak, final ink on the same lens pixels | 5.87+ | 4.95+ |

**About the peak frame** *(resolved in fix round 1 by the shape-only stretch: see below)*. At 70ms the ink is still mid cross-fade (C4: the arriving label is rgb(97,191,131) against a final #4ade80), and the outgoing label is mid-fade too (worst "inactive" at the peak is 4.35). The lens is also still in transit and only partly under the label (`island-c9/375-dark-peak-to-today.png`). The tint fallback is exhausted (.16 / .22 is the stated floor), and lowering it further would not touch the cause. The only remaining lever is C4's colour timing. This is a transient 70ms frame and not a steady state, so I did not change C4. Flagged for designer/PM in the team log.

### Behaviour checks (Chromium, 375 dark)
- Rest: transform none, tint .16.
- Active held: matrix(1.05, 0, 0, 1.07), tint .22. The lens grows to 85.3 × 44.9 inside the 48px tab, so nothing clips. Pills don't move.
- Inactive held: that pill goes to .94, and the lens doesn't move or brighten.
- Reduced motion, active held: transform none, tint lifts instantly. Inactive: no pill scale.
- Forced colours: Canvas fill, 0 border, a 2px Highlight inset ring, Highlight ink, no lift.
- The lens computed `backdrop-filter` is `none` in every state captured (66 rows).

### Results
- `npm test -- --run`: 191 files, 2499 passed, 4 skipped.
- `npm run build`: passes. In `dist/` the lens rule, the lift rule, both reduced-motion overrides, the keyframes with the lift colours and the opaque token overrides are all present. The island base blur keeps both lines, and `--glass-island-active` is absent.
- Captures and JSON: `/private/tmp/claude-501/s/080491667922/scratchpad/island-c9/` (`sheet-c9-375.png`, `c9.json`). The dev server is stopped and the 5 temporary food rows are deleted.
- Still owed in the iOS sim: whether `:active`, and so `:has(:active)`, fires in WKWebView, plus the live Reduce Transparency toggle.

---

## Fix round 1 (engineer, 2026-12-13, on b775750)

Items from the four C9 QA reports (keys A craft/contrast, B design craft, C code, D simulator). Each was re-checked before any change: code re-read, then GPU Chromium on my own dev server (port 5245, `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`). Where reviewers disagreed, B's design calls won (Q7, defaults), as briefed.

### What changed
| Item | Change |
|---|---|
| B-3, C-1, C-3, C-4, A-4 (Q7) | `gnav-lens-stretch` is **shape only** (`transform` 1 → 1.10 at 18% → 1 by 60%). The glass keeps its colour in travel. The held lift moved to the individual `scale` property (`scale: 1.05 1.07`, release `transition: scale 260ms`), and the reduced-motion and forced-colours overrides now set `scale: none`. As a result: forced colours keeps the lens Canvas mid-glide (C-1), a hold during the stretch composes instead of snapping (C-3), and the stretch runs on the compositor (C-4). C4's colour timing (300ms in, 160ms out) is unchanged. |
| B-1 | Light `--island-lens-rim` is `rgba(255,255,255,.60)`, a white lit edge (was a dark-green `rgba(22,101,52,.18)` outline). Dark unchanged. |
| B-2 (+ A-2) | `.gnav-tab` padding `3px 4px 5px` (content 1px high). Descenders clear the lens's bottom rim by 2.67px (was 1.67 by my threshold; B measured 0.67), and the label box ends 3px from the lens edge (was 2px, where the forced-colours ring starts). Bar 50px and tab 48px unchanged. The CountBadge rises 1px with the pill: its top goes from tangent to the lens top (A-2) to 1px above it, so its halo now crosses the rim cleanly; 2px clear of the bar's inner top. A-2's "nudge down 1px" was not applied after this, because it would put the badge back to tangent. |
| A-3 | The bar's material transition moved from `.gnav-bottom` to `.gnav-bottom.is-live`. NavBar adds `is-live` once the lens has glided (`selector.glide`). On a cold load of Today the bar fade ran past the end of the splash fade (splash at 0 by ~680ms, bar still fading until ~770ms). The fade on a tab change is unchanged. |
| C-2 | `nextSelector` carries a `played` count; `stretchPlayed` / `isStretching` in `utils/islandSelector.js`. NavBar marks the stretch played on `animationend`, so the fill drops `.is-stretching`. A remount of the bar (viewport back under 600px, e.g. landscape and back) no longer replays it. |
| D-1, C-5 | `.gnav-bottom` has `-webkit-touch-callout: none; -webkit-user-select: none; user-select: none`, and `.gnav-tab` has `-webkit-user-drag: none` (the same treatment as `.long-pressable`). A hold on a tab no longer opens the link preview or callout, or selects the label. **PM:** this removes a system menu and adds nothing. It is a bug fix (D's sim captures show selection handles that stay after release), but scope is yours to confirm. |
| C-6 | The forced-colours bar rule is `.gnav-bottom, :root[data-transparency="reduced"] .gnav-bottom`, so it beats the opaque rule on specificity instead of relying on UA forcing. |
| C-7 | The lift rule and `.gnav-tab.active:active .gnav-tab-pill { transform: none }` sit in `@supports selector(:has(*))`. On iOS 15.0–15.3 (no `:has()`) the active tab now keeps the plain .94 press instead of no feedback. |
| C-8 | The tautology in `islandSelector.test.js` is replaced by a CSS invariant test (capsule bar with no padding, capsule lens). New tests: main.jsx initialises the transparency watcher before `createRoot`, the C-1 forced-colours case, and the C-2 replay rule. The old "before any render" test name now says "synchronously on init". |
| B-4, B-5, B-6, B-7 | Docs only: dark depth shadow is invisible and the lit rim carries the edge (spec §9.4/§9.6 and the design-system lens notes); the green-ink light lens shadow is documented under Shadows; the opaque-lens comment now says dark is the lift tint flattened; the D note gets its own paragraph for the account-menu rule and says why the lens on solid pages is not "lone glass". |
| D-2 | The mobile header's avatar link gets `textDecoration: 'none'`. The initials monogram (no photo) showed the UA link underline in visited purple on Profile. Not the island, but a one-line fix in the same file. |

### Skipped
- **A-1** (worst backdrop pixel under 4.5 at rest): not reproduced. The two-render method (glyphs hidden, so the exact background under every glyph pixel is known) gives a rest **minimum** of 5.11 (320 dark glass, max scroll) and 5.91 (320 light), both before and after this round. A's 98th-percentile "background" pixels were the glyph's own anti-aliased edge (for example [119,193,137] against a median of [152,228,165] in light). The suggested fix (a `backdrop-filter` on the lens) would also break the C9 rule of no blur on the lens (it is a child of the island's backdrop root). Nothing changed.
- **B-8** (B4 says sheets stay solid; they are glass): pre-existing, not C9. It is owned by the designer and already listed as pending in `docs/features/today-glass-upgrade/build-notes.md`.
- **C-8 (4)**, an optional parser rewrite that records at-rules: skipped. The new tests assert the at-rule placement that matters directly (`@supports` and forced colours) on the source text.
- **C-9** (`cssTarget` for iOS 15): a separate change, owned by the architect, with the PM deciding the order. In this build `dist/` still keeps `@supports selector(:has(*))`, the rgba-before-color-mix fill and both blur lines.

### Measurements after the fix (GPU Chromium, populated day, two-render: label/icon min over glyph pixels)
Worst across 320/375/430, with glass at scroll-top and at max scroll:

| State | Light | Dark |
|---|---|---|
| Glass, rest | label 5.91, icon 5.89, inactive 5.30 | label 5.11, icon 4.75, inactive 4.95 |
| Glass, held | label 5.68, icon 5.66 | label **4.58**, icon 4.40 |
| Solid (Progress), rest | label 7.44, icon 7.42 | label 8.17, icon 7.51 |
| Solid, held | 6.96 / 6.96 | 7.34 / 6.82 |

- The dark solid rest label minimum at 320 went from 5.82 to 8.26: the pixels that touched the rim are gone (B-2).
- Glide frames (paused `getAnimations()` at T, CDP clock at 2%). The worst p10 over 0–280ms for the label, arriving and leaving, at 320/375/430 dark was 4.53/4.86/4.90 arriving and 4.87/4.81/4.94 leaving (as built: 4.13 and 4.14). No frame is under 4.5. Light 375 was 5.44 arriving and 5.71 leaving. Single-pixel minimums of 2.5–4.2 happen only while the moving lens rim crosses the glyph (50–110ms); that is a transit edge, not a resting background.
- Forced colours, all four OS/app theme pairs, at 0/68/120ms of a glide: the lens is Canvas (`rgb(0,0,0)` or `rgb(255,255,255)`) with the 2px Highlight ring, and the icon against the lens is 19.56 / 13.99. Before the fix it was opaque green, and 1.1:1 in the mixed rows.
- Trace of Progress → Today: `.gnav-selector-fill` animation `compositeFailed 0` (was 8192, `border-top-color`).
- Tap Today and hold at once: `scale: 1.05 1.07` and tint .22 from the first frame. The stretch transform runs on top (1.01 → 1.09 → 1.00), and there is no snap when it ends.
- Replay: one `animationstart` after a tab change, still one after 375 → 812×375 → 375, and two after the next tab change.
- Cold load of `/log`: the bar's background-color and border transitions are gone. Only the 160ms tab colour runs, under the splash.
- Captures and JSON: `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/F1/` (`check-pre.json`, `check-post.json`, `fixcheck.json`, `q7-*.log`, `vis-sheet.png`).

### Test and build
- `npx vitest --run --exclude '.claude/**'`: 95 files, 1282 passed, 2 skipped. A plain `npm test -- --run` also collects the untracked `.claude/worktrees/agent-…` copy of the repo. Its two files fail on repo-relative `readFileSync` paths, which is not this change; I left that worktree untouched.
- `npm run build`: passes. In `dist/` the following are all present: the shape-only keyframes, `scale:1.05 1.07` inside `@supports selector(:has(*))`, `.gnav-bottom.is-live{transition…}`, the touch-callout and user-select lines, `padding:3px 4px 5px`, the forced-colours selector pair and the light rim `#fff9`.

### Go-live checklist additions
- [ ] Device: holding a tab shows the lift and no link preview or selection; a normal tap still navigates (D-1, C-5, next to AC 10).
- [ ] Device: the stretch at 60/120Hz now that it composites.
- [ ] Device: turn to landscape and back on Today. No stretch replays.

