# Island · Liquid Glass and motion review: verdict and spec

Designer, 2026-12-13. Verdict before build, under the team-review-first rule. No app code is written here.

**Founder ask:** "review/update the liquid glass design and animation on the floating island menu".

**Scope.** This puts the island's **material and motion** in scope for the first time (the redesign-look-only rule and `today-glass-upgrade/design-spec.md` A4 had kept it out). It is still look-only:
- Same tabs and order, routes, labels, icons and roles: Progress, Today, Coach (clients only, with the unread `CountBadge`), Profile. Coach accounts keep Clients and Profile. Solo users keep Progress, Today and Profile.
- No new tab, no search tab, no minimize-on-scroll (see founder question Q3), no new behaviour.
- The desktop top bar is untouched.

**Read for this:** the liquid-glass `SKILL.md`, `references/web.md` and `references/design-rules.md`; `docs/design-system.md` (B4, glass token table, D shape rule, radius, shadows); `today-glass-upgrade/design-spec.md`; `src/components/NavBar.jsx:90-195`; `src/index.css:1850-1970` and the glass tokens at `:335-410`; `src/utils/material.js`; `src/hooks/useGlassMaterial.js`; `src/components/ui/CountBadge.jsx`.

**Evidence.** These are real screenshots from a local dev server (Chromium and WebKit, seeded client with a coach and 3 temporary unread messages, all removed afterwards). They are in `/private/tmp/claude-501/s/080491667922/scratchpad/island/`. The tables are in `measurements.md` there. The contact sheets to look at are `sheet-widths.png`, `sheet-glide-t2p-dark.png`, `sheet-press2.png`, `sheet-badge.png` and `sheet-contrastmore.png`. The numbers below come from those runs.

---

## 1. Verdict

**The island is sound.** It has the right material in the right place: one glass element, over content, no glass on glass, colour only on the selection, labels at 4.78:1 or better in every measured state. Its glide is the right idea on the right curve.

**It has four real defects and some polish owed:**
- On iOS with **Reduce Transparency** or **Increase Contrast** on, the island stays translucent and blurred on every tab.
- Its fill **snaps** between glass and solid mid-glide when you leave or enter Today.
- The selector sits **1px off** on both axes.
- The active label **turns green before the selector arrives**.

Everything else is polish: a top-lit edge to match the glass cards, a shadow that reads in dark, and a lighter press. The one look question worth the founder's time is the selector's shape (Q1).

## 2. Audit (current island against the liquid-glass rules)

| # | Area | Today (evidence) | Rule | Finding |
|---|---|---|---|---|
| F1 | Placement | One fixed bar, 12px from the sides and 8px above the home-indicator clearance; content scrolls under it (`index.css:1865`) | R2, R3, R9 | **Pass.** Navigation layer, used sparingly, content runs underneath. |
| F2 | Material, glass mode (Today) | `--glass-island-bg` .22 light / .18 dark, `blur(20px) saturate(180%)`, prefixed line first (`:1946`) | R6 regular, web §2 | **Pass.** Over the ambient layer it reads as glass, not ghost glass. Dark is very thin (see F12). |
| F3 | Material, solid mode (other tabs) | 82% `--color-surface` plus the same blur (`:1879-1884`). The blur is non-`none` in Chromium and WebKit dev (measured) | B4 | **Pass.** The suspected minifier order bug (unprefixed line first at `:1883`) did not reproduce in dev. A production build was **not** checked. **Engineer to confirm in `dist/`** that the base rule still blurs in Chromium (same issue as `glassSheetsCss.test.js`). |
| F4 | Glass to solid on route change | Fill and border swap in a single frame when `data-material` flips. The selector then glides for a further ~380ms. Visible in light, hard to see in dark (`glide-*` frames) | R15 "morphs belong to state changes" | **Fail (polish).** The material should change with the motion, not before it. → C2 |
| F5 | Reduce Transparency / Increase Contrast / forced colours | These remove the **page** glass (`material.js`), but the island's solid mode is still 82% translucent with a 20px blur on every tab. iOS Reduce Transparency is only known inside `useGlassMaterial` on Today, so other tabs never hear about it | R13, web §3 | **Fail (accessibility).** → C1 |
| F6 | Edge / specular | Uniform 1px border (light .50 white, dark .12 white). The glass cards use a **top-lit** edge (B4); the island does not | R9-ish, web §2.3, B4 card edge | **Polish.** The island is the only glass surface on the page without a top-lit edge, so it reads flatter than the cards under it. → C5 |
| F7 | Shadow | `0 6px 24px rgba(0,0,0,.16)` in both themes. Visible in light, invisible on dark | web §2.4, design-system "Shadows are tokenized" | **Fail (system).** A hardcoded shadow tuned for one ground, which is the exact case the shadow tokens exist for. → C5 |
| F8 | Concentricity | Bar radius 22, height 50. Selector 44×26 capsule (radius 13) at 7px from the top and 17px from the bottom. Not concentric with the bar | R10 | **Accepted today** by design-system D ("a mark behind an icon, not a surface"). It is the one Apple-fidelity gap a person would notice. → Q1 / C6 |
| F9 | Selector alignment | Selector centre is **+1.0px right and +1.0px down** of its tab on every tab at every width. Cause: `NavBar.jsx:105-110` measures from the bar's **border box** but `position: absolute` places from the **padding box**, so the 1px border is counted twice | craft | **Fail (defect).** → C3 |
| F10 | Label vs selector | The label starts at the selector's bottom edge with a 0px gap (`.gnav-tab gap: 1px`, label `line-height: 1`) | craft | **Fail (polish).** → C3 |
| F11 | Colour timing | `.gnav-tab` colour 180ms ease against a 380ms glide: the new label and icon go green while the selector is still on the old tab (`sheet-glide-t2p-dark.png`, frames 2-3) | R15 | **Fail (polish).** → C4 |
| F12 | Legibility | Inactive labels 4.78 to 6.48:1, active labels 5.09 to 8.22:1. The active icon is 4.24:1 at worst (dark glass, max scroll), which passes because a non-text graphic needs 3:1. **Caveat:** the seeded day was empty, so no saturated macro colour was behind the bar. One dark 430 capture at scroll-top showed card text ghosting through the bar ("Progress photos" under the Progress label); the scrolled capture did not. Not reproduced, so not called a defect | R14 | **Pass, re-measure owed** with a populated day. → C8 (conditional) |
| F13 | Press | Pill (icon plus badge) scales to .90 over 200ms; the label does not move; the selector does not react | HIG buttons "always a press state" | **Pass.** .90 is heavier than iOS's press and reads as a jump on a 22px glyph. → C7 |
| F14 | Glide | 380ms `cubic-bezier(.32,.72,0,1)` (the house `--ease-glide`, written as a literal). Snaps on first paint, does not glide under the launch splash | R15 | **Pass.** Keep the duration and curve. Use the token. |
| F15 | Reduced motion | The global rule (`index.css:2102`) zeroes every transition, so the selector jumps, colours swap and the press does not scale | R13, HIG "replace movement with fades" | **Pass.** An instant change is an allowed reduced-motion outcome. Nothing here moves into or out of blur. |
| F16 | Badge | 2px opaque `--color-surface` ring. On light glass it reads as a white halo over the pastel; on dark as a near-black ring | R7 | **Accepted.** The ring separates the badge from the glyph stroke it overlaps. Apple's badges have no ring, but they also do not sit on the glyph. Not changed. |
| F17 | Accessibility semantics | `nav aria-label="Primary"`, `aria-current="page"`, Coach gets "Coach, N unread", selector `aria-hidden` | a11y | **Pass.** Unchanged. |

## 3. Changes, ranked

Each change is independent and can be built and reverted alone. The engineer writes the CSS. The values below are the spec.

### C1 · The island goes opaque under Reduce Transparency, Increase Contrast and forced colours (accessibility, must)

**Why.** F5. Apple: these settings "modify or remove effects". Our page glass obeys them, but the island on Progress, Coach and Profile does not.

**Signal.** One app-wide attribute, written by `material.js` regardless of which page is on screen:
- `<html data-transparency="reduced">` when any of these is true:
  - `prefers-reduced-transparency: reduce`
  - `prefers-contrast: more`
  - `forced-colors: active`
  - iOS Reduce Transparency (`watchNativeReduceTransparency`)
- Removed when all are false.
- It is mounted once at app level (e.g. `App.jsx` or `main.jsx`), not by Today. `useGlassMaterial` keeps its current job. The page material still turns off through `shouldUseGlass`, as now.

**CSS** (the media queries also go straight into CSS, so the result does not wait for JS in browsers that expose them):

```css
:root[data-transparency="reduced"] .gnav-bottom {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  background-color: var(--color-surface);
  border-color: var(--color-border-strong);
  border-top-color: var(--color-border-strong);   /* cancels C5's highlight */
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .gnav-bottom { /* same four declarations */ }
}
@media (forced-colors: active) {
  .gnav-bottom { -webkit-backdrop-filter: none; backdrop-filter: none; background: Canvas; border: 1px solid CanvasText; box-shadow: none; }
  .gnav-tab { color: CanvasText; }
  .gnav-tab.active { color: Highlight; }
  .gnav-selector { background: Highlight; opacity: .25; }   /* keep it present, behind the glyph */
}
```

Increase Contrast keeps the shadow. Reduce Transparency keeps the shadow. Forced colours drops it.

**Floors.** Labels on the opaque fill are the shipped solid-theme ratios (5.24 or better measured on 82%, so higher on 100%). QA re-measures.

### C2 · The material changes with the glide, not before it (motion)

**Why.** F4.

```css
.gnav-bottom {
  transition: background-color 380ms var(--ease-glide),
              border-color 380ms var(--ease-glide),
              box-shadow 380ms var(--ease-glide);
}
```

- `backdrop-filter` is **not** in the list. It is identical in both modes, so nothing animates into or out of blur (R13, web §8).
- Reduced motion: the global rule zeroes it, so the change is instant. That is intended.
- The C1 opaque state uses the same transition, so turning Increase Contrast on while the app is open fades rather than cuts. Reduced motion makes it instant.
- The cost is a colour transition on one small fixed element, with no layout and no blur change.

### C3 · Selector lands exactly on its tab, and the label clears it (defect)

**Why.** F9, F10.

**`NavBar.jsx` `place()`.** Subtract the border:

```js
setSelector(s => ({
  x: r.left - b.left - bar.clientLeft,
  y: r.top  - b.top  - bar.clientTop,
  w: r.width, h: r.height, hidden: false, glide: Boolean(s) && !launching,
}))
```

**CSS.** `.gnav-tab { gap: 3px; }` (was 1px).
- The content is then 26 + 3 + 11 = 40, plus 8px of padding, so 48. That equals the tab's `min-height`, so the bar stays 50px tall and `body.has-bottom-nav main` padding needs no change.
- QA check: island height is still 50 at 320/375/430, with Dynamic Type at its largest (labels are held at `--text-xs`).

If Q1 picks option B, C6 replaces the measurement, but the `clientLeft`/`clientTop` correction is still required.

### C4 · The active colour arrives with the selector (motion)

**Why.** F11. CSS takes a transition from the state being **entered**, so the two directions can differ:

```css
.gnav-tab        { transition: color 160ms ease; }                     /* leaving: quick, out of the way */
.gnav-tab.active { transition: color 300ms var(--ease-glide); }        /* arriving: lands with the selector */
.gnav-tab-label  { transition: none; }  /* weight 500 → 650 stays instant; weight cannot tween without reflow */
```

The selector rule also switches to the token, with no value change: `transition: transform 380ms var(--ease-glide), width 380ms var(--ease-glide), opacity 180ms ease;`.

### C5 · Top-lit edge and a shadow tuned per theme (material polish)

**Why.** F6, F7. This brings the island into the same edge language as the glass cards (B4: "per-side colour, never a gradient border").

**New tokens:**

| Token | Light | Dark | Where |
|---|---|---|---|
| `--glass-island-border-top` | `rgba(255,255,255,.90)` | `rgba(255,255,255,.22)` | glass mode only |
| `--shadow-island` | `0 8px 24px -6px rgba(16,24,40,.20), 0 1px 3px rgba(16,24,40,.08)` | `0 8px 28px rgba(0,0,0,.45), 0 1px 2px rgba(0,0,0,.30)` | both modes |

```css
.gnav-bottom { box-shadow: var(--shadow-island); }
:root[data-material="glass"] .gnav-bottom { border-top-color: var(--glass-island-border-top); }
```

- The light shadow is the `--shadow-dropdown` light family (same ink, a softer spread), so it is not a new shadow voice.
- Dark needs a much higher alpha to read at all on a near-black ground. This is the same reasoning the shadow tokens section gives.
- The highlight does **not** go on solid mode: a white top line on an opaque bar reads as a bevel.
- Under Increase Contrast and Reduce Transparency, C1 overrides the top colour.
- No inset glow and no gradient. One brighter top edge only.

### C6 · Concentric shape (founder choice, Q1). Default if unanswered: option A

**Option A, keep (default).** Bar radius 22, the 44×26 capsule behind the icon, label below on the bar. With C3 this is correct and stays within design-system D's "mark behind an icon" rule. Nothing else changes.

**Option B, Apple's iOS 26 tab bar.** The bar becomes a capsule, and the selection becomes a lens around icon plus label, concentric with the bar:
- **Bar:** `border-radius: 999px` (height 50, so 25 effective).
- **Lens:** measured from the `.gnav-tab` rect, not `.gnav-tab-pill`, inset 3px on all sides: `x+3, y+3, w-6, h-6`, so 42px tall.
- **Lens radius:** `21px` = 25 outer − 1 border − 3 inset. Concentric at the bar's ends too, because the end tabs sit 1 + 3 = 4px from the bar on every side.
- **Lens widths:** 67.5 at 320 (tab 73.5), 81.25 at 375, 95 at 430. "Progress" at 11px/650 is about 46px, which fits.
- **Lens fill:** `--color-primary-dim`, as now. Colour stays on the selection only (R7).
- **`.gnav-tab-pill`** stays in the markup, transparent, as the press-scale and badge anchor.
- **Contrast floor (new):** the active **label** now sits on the green lens, so it must hold **4.5:1 on the lens at the worst scroll position** in all four modes.
  - The active icon on the current fill already measures as low as 4.24 in dark glass, so the label will likely fail there.
  - Fix if it does: in dark glass only, the active ink is `#4ade80` (green-400), added to the B4 glass table as `--glass-island-active`. QA measures before and after.
  - Light glass measured 4.69 for the icon on the fill. Re-measure the label.
- **Design-system edits on approval:** D's "Still a capsule, deliberately" note becomes "the tab bar's selection is a concentric lens around icon and label", and the radius section records the island as a 999px capsule (dropping the off-scale 22).

**Recommendation: B.** It is the one change that makes the island read as iOS 26 rather than "iOS-like". It removes an off-scale radius (22) instead of adding one. Its cost is one measurement change and one possible token. The founder decides because it is the most visible change in this spec.

### C7 · Lighter, quicker press (motion polish)

**Why.** F13.

```css
.gnav-tab-pill { transition: transform 260ms var(--ease-glide); }      /* release */
.gnav-tab:active .gnav-tab-pill { transform: scale(.94); transition-duration: 90ms; transition-timing-function: ease-out; }  /* press-in */
```

- The background-color transition on the pill is dropped: the pill is always transparent, so it animates nothing.
- Reduced motion: no scale change (global rule, so instant). That is acceptable, because the colour change on navigation is the feedback.
- QA confirms `:active` fires on touch inside the iOS WKWebView. React's root listener normally enables it. If it does not fire, report it; do not add a JS press state in this change.

### C8 · Dark glass fill, conditional (material)

**Why.** F12. Do nothing unless QA, **on a populated day** (macro rings and bars coloured, a meal list behind the bar), reproduces card text legible through the dark glass island at any width.
- **If reproduced:** `--glass-island-bg` dark `.18 → .30`. Re-measure every label per B4 ("change an opacity and you re-measure"), then update the B4 table.
- **Light stays at .22.**

### Optional, not recommended now: a "liquid" stretch during the glide (Q2)

- The lens stretches along its travel: an inner element animates `scaleX 1 → 1.10 → 1` across the same 380ms, peaking at 40%.
- This is the web stand-in for Apple's morph. It is not shipped by default:
  - it needs JS to retrigger the keyframe on each change;
  - it fights the founder's "restrained" ask;
  - Apple's own morph comes from system containers we cannot reproduce faithfully.
- Under reduced motion it is off.

## 4. Untouched (explicitly)

- Tabs, their order, routes, labels, icons, icon sizes (22), roles and `isActive()` ownership, including `/reports` lighting Coach.
- The bar's position, insets (12 sides, the bottom formula), height (50), `isolation`, `overflow: hidden`, and z-index 100.
- Glass and solid fills (.22 / .18 / 82%), unless C8 triggers. Blur values and the prefixed-first literal order.
- The 380ms duration and the `--ease-glide` curve. First-paint snap. No glide under the launch splash. Hidden selector on a route no tab owns (opacity 180ms).
- `CountBadge` (primitive, ring, colours, "9+" cap). Label size rule (`--text-xs` divided by both scales). Weights 500 / 650.
- ARIA: `nav aria-label="Primary"`, `aria-current`, "Coach, N unread".
- Glass stays on Today only. The island is solid on Progress, Coach and Profile, which have no ambient layer, so glass there would be ghost glass (R9). This is B4 scope and is not reopened.
- Desktop top bar, sheets, pins, ambient layer: none of it is touched by this spec.

## 5. Accessibility summary

| Setting | Island result |
|---|---|
| Reduce Motion (OS or `data-motion="reduced"`) | No glide, no press scale, no material fade. All changes instant. `data-motion="full"` opts back in (unchanged mechanism) |
| Reduce Transparency (iOS via bridge; Chromium media query) | Opaque `--color-surface`, `--color-border-strong`, no blur, shadow kept (C1) |
| Increase Contrast (`prefers-contrast: more`, which WKWebView honours) | Same as Reduce Transparency (C1) |
| Forced colours (Windows) | `Canvas` / `CanvasText` / `Highlight`, no blur, no shadow (C1) |
| Text size | Labels held at `--text-xs` (unchanged); bar height constant |
| Screen reader / keyboard | Unchanged: links in DOM order, `aria-current`, unread count in the Coach label; the selector is `aria-hidden` |
| Contrast floors | Labels ≥4.5:1 and icons ≥3:1, at scroll-top and max scroll, in every mode. Under option B, the active label is measured **on the lens** |

## 6. QA matrix (designer QA on the build, before the founder sees it)

Run on a local dev server with a **populated** seeded client (food logged so the macro rings and bars are coloured) and an unread coach message. Chromium mobile emulation for the full matrix. WebKit (Playwright) for the 375 rows. The iOS sim for the native-only rows.

**Axes:**
- Width: 320, 375, 430.
- Theme: light, dark.
- Material: glass (Today), solid (Progress, Coach, Profile).
- Motion: full, reduced.
- Active tab: each one in turn.
- Badge: 0, 3, 12 ("9+").
- Role: client (4 tabs), solo (3 tabs), coach (Clients, Profile: 2 tabs).

| Check | Where | Pass when |
|---|---|---|
| Rest shots | every width × theme × active tab, glass and solid, scroll-top and max scroll | Selector centre within ±0.5px of the tab centre on both axes (C3). Label ≥2px clear of the selector (A). Labels ≥4.5:1, icons ≥3:1 |
| Glide frames | 375, both themes, Today→Progress, Progress→Today, Progress→Profile; frames at 0/60/120/190/280/400ms | Fill/border/shadow tween over the glide with no single-frame swap (C2). The new label reaches full green no earlier than ~250ms (C4). No blur change in any frame |
| Reduced motion | 375 light + dark, same three transitions | Selector, colours and fill change in one frame. No scale on press |
| Press held | 375 both themes, active and inactive tab | Pill at .94. Label and selector unmoved |
| Edge and shadow | 375 glass light + dark, solid light + dark | Top edge brighter than the sides in glass only. Shadow visible on the dark ground (C5) |
| Opaque states | Chromium `reducedTransparency` + `contrast: more` emulation, 375 both themes, Today and Progress; iOS sim with Reduce Transparency, then Increase Contrast, toggled while the app is open | No blur, opaque fill, strong border, on **every** tab (C1). Toggling fades (full motion) or cuts (reduced) |
| Forced colours | Chromium `forcedColors: 'active'`, 375 | Canvas bar, CanvasText labels, Highlight on the active tab |
| Badge | 375 glass + solid, both themes, counts 3 and 12 | Badge unclipped by `overflow: hidden` at every width. "9+" fits. The unread label is read out |
| Roles | 375 dark, solo and coach accounts | Selector lands correctly with 3 and 2 tabs. No Coach tab for solo or coach |
| Launch | cold start in the iOS sim on a client | No visible glide during the splash redirect |
| Option B only | every rest shot | Lens is 42 tall, radius 21, with a 4px clearance from the bar at the end tabs. Active label ≥4.5:1 on the lens at max scroll in dark glass (else `--glass-island-active`) |
| Build | `vite build`, inspect `dist/` | Base `.gnav-bottom` keeps both blur lines in the order that survives Lightning CSS (F3) |
| C8 trigger | 320/375/430 dark glass, populated day | Record whether card text is legible through the bar. If yes, apply C8 and re-measure |

## 7. Founder questions

1. **Q1, selector shape.**
   - **A:** keep today's small capsule behind the icon (fixed and polished).
   - **B:** iOS 26's capsule bar with a lens around icon and label, concentric with the bar.
   - The designer recommends B. If unanswered, the build is A.
2. **Q2, liquid stretch.** Should the selection stretch slightly as it glides (Apple's morph, approximated)? The designer recommends no for now.
3. **Q3, minimize-on-scroll.** iOS 26 can shrink the tab bar while you scroll. It is not proposed here: it changes behaviour (what is tappable mid-scroll) rather than look, so it falls outside "look and motion only". Confirm it stays out.

## 8. Design-system edits on approval

- **B4 glass table:** add `--glass-island-border-top`, plus `--glass-island-active` if option B needs it. Update `--glass-island-bg` dark if C8 triggers.
- **Shadows:** add `--shadow-island` beside `--shadow-card` and `--shadow-dropdown`.
- **B4 fallback:** record `data-transparency="reduced"` as the app-wide signal that makes the island (and any future always-on chrome) opaque, separate from the per-page `data-material`.
- **D shape note and radius section:** only if option B is chosen (see C6).
