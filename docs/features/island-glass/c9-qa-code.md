# Island glass C9: code review (key C)

Architect (key C), 2026-12-13. Read-only review of `git diff 3e8f0d3..0b93cb0 -- src/`: `index.css`, `components/NavBar.jsx`, `utils/material.js`, `utils/islandSelector.js`, `main.jsx` and the three test files. `src/` at HEAD (b775750) is identical to 0b93cb0. I edited no app code, added no rows and pushed nothing.

**Method**
- I read the code first, then checked behaviour on my own dev server: vite on port 5293 against the local Supabase, signed in as the seeded client, and stopped by its PID when done.
- Colour and glass checks ran on GPU Chromium (`--use-angle=metal --enable-gpu --ignore-gpu-blocklist`). Behaviour-only checks ran on default Chromium.
- Animation frames used one of two methods, named in each check:
  - **Freeze:** CDP playback rate 0.05, then `document.getAnimations()` paused with `currentTime` set. 68.4ms is the 18% peak.
  - **Loop:** a `requestAnimationFrame` capture loop in the page, sampling every frame.
- Build: `npx vite build --outDir /private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/C/dist`. The island rules are extracted to `island-built.css`.
- Evidence lives in `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/C/`: the scripts (`*.mjs`), their results (`*.json`) and the frames (`*.png`). The file names in the tables below are in that folder.
- Skills used: liquid-glass (SKILL.md, references/web.md, references/design-rules.md) and gardnr-design (`docs/design-system.md`).

## Verdict

**PASS WITH FIXES.** No blocker: 1 major, 4 minor and 4 nits.

- **The reduced-transparency cascade holds in every state I tested.** I tried both themes, glass and solid, and rest, held and the stretch peak, keyframe colours included. `data-transparency="reduced"` beats every theme, material and state selector for both the island and the lens.
- **The one real defect is the same class of bug as the light-theme one, in forced colours (C-1).** The lens opts out of forced colours, so the stretch keyframes paint it opaque green on every tab change.
- **The rest:**
  - three small motion defects (C-2, C-3, C-4, where C-4 is a compositor regression that C9 introduced);
  - one iOS long-press risk (C-5);
  - four nits, one of them pre-existing.
- **One CSS change fixes C-1, C-3 and C-4 together.** I checked it by injecting it into a running page.
- Nothing here needs a migration, a function deploy or the founder. All of it is front-end.

## Findings

| ID | Severity | Finding | Where |
|---|---|---|---|
| C-1 | major | Under forced colours the stretch paints the lens `#173b24` / `#d0f1dc`, not Canvas, on every tab change. The active icon falls to 1.13:1 when the app theme differs from the OS contrast theme. | `index.css:2068-2077` vs `2134-2139` |
| C-2 | minor | The stretch replays with no tab change when the bar remounts after the viewport crosses 600px, for example when a phone is rotated to landscape and back. | `NavBar.jsx:101, 151, 180-183` |
| C-3 | minor | If you hold the active tab during its own stretch, the lift is missing for up to 380ms, then snaps in. | `index.css:2044-2050` vs `2073-2077` |
| C-4 | minor | C9's colour keyframes moved the stretch off the compositor. It now runs on the main thread, during the route change. | `index.css:2073-2077` |
| C-5 | minor | On iOS a long hold on a tab can open the link preview, which ends the held state. C9 makes holding a designed state. | `index.css:1964-1980`, `capacitor.config.json` |
| C-6 | nit | The forced-colours island colours lose on specificity to the opaque rule. Only the browser's own forcing hides this. | `index.css:2112-2118` vs `2125-2131` |
| C-7 | nit | On iOS 15.0 to 15.3 (no `:has()`), pressing the active tab gives no feedback at all. | `index.css:2044-2053` |
| C-8 | nit | Tests: one tautology, a parser that drops `@media` context, and no coverage for C-1, C-2 or the `main.jsx` order. | `islandSelector.test.js:24`, `glassSheetsCss.test.js:13-19`, `material.test.js:196` |
| C-9 | nit (pre-existing) | The CSS build targets iOS 16.4, but the app ships to iOS 15.0. The island's iOS 15 fallbacks survive this build, but nothing pins them. | Vite default (`node_modules/vite/dist/node/chunks/logger.js:175-181`), `ios/App/App.xcodeproj/project.pbxproj:243` |

---

## Answers to the ten questions

### 1. Cascade

**Answer:** yes for `data-transparency`, in every theme, material and state. The exception is forced colours, where the stretch keyframes win (C-1). There is also a specificity loss that the browser masks (C-6).

| Rule | Specificity | Line |
|---|---|---|
| `.gnav-bottom` (base) | (0,1,0) | 1921 |
| `:root[data-theme="light"] .gnav-bottom` | (0,3,0) | 2090 |
| `:root[data-material="glass"] .gnav-bottom` | (0,3,0) | 2097 |
| `:root[data-transparency="reduced"] .gnav-bottom` | (0,3,0), last in source, so it wins | 2112 |
| `@media (forced-colors)` `.gnav-bottom` | (0,1,0), loses to the three above (C-6) | 2125 |
| Lens tokens, opaque: `:root[data-transparency="reduced"]` | (0,2,0), after the light block's (0,2,0) at 244, so it wins on order | 357 |
| Lens tokens, opaque light: `…[data-theme="light"]` | (0,3,0) | 366 |
| Lift `.gnav-bottom:has(.gnav-tab.active:active) .gnav-selector-fill` | (0,5,0) | 2044 |
| Reduced-motion lift overrides (`:root:not([data-motion="full"])` / `:root[data-motion="reduced"]`) | (0,7,0) | 2084, 2089 |
| Reduced-motion press overrides | (0,5,0), against the press at (0,3,0) | 2083, 2087 |
| Reduced-motion stretch `animation: none` | (0,4,0), against (0,2,0) | 2082, 2086 |

- No `--island-lens-*` token is declared under `data-material`. The keyframes read the same tokens, so the opaque overrides carry into every stretch frame.
- **Runtime check (`cascade.json`, freeze at 68.4ms):** reduced transparency through CDP, light and dark, Progress (solid) and Today, at rest, held and at the peak. All 12 cells are opaque:
  - bar `#fbfcfb` / `#141414`, `#d2d5d2` / `#2a2a2a` on all four sides, `backdrop-filter: none`;
  - lens `#d0f1dc` / `#173b24` with a `--color-border-strong` rim and no shadow, **including the peak frame**.
- **Motion (`cascade.json`):**
  - OS reduced motion: no lift scale, `animation-name: none`, no pill press.
  - `data-motion="full"` over OS reduced motion: lift `matrix(1.05,0,0,1.07)`, stretch 0.38s, inactive pill .94.
  - `data-motion="reduced"`: none of them.
  - The colour lift stays (instant, .22), as §9.3 specifies.
- **Forced colours (`fc.json`, `sheet-fc.png`):** at rest the lens is Canvas. At the peak it is `rgb(23,59,36)` or `rgb(208,241,220)`. This is C-1.
  - The bar is Canvas with a CanvasText edge, no shadow and no blur. That result comes from the browser's forcing, not from our forced-colours block (C-6).

### 2. Press lift

- **Mapping:** pure CSS, `.gnav-bottom:has(.gnav-tab.active:active) .gnav-selector-fill` (`index.css:2044`). There is no JS.
- **No `:has()` (iOS 15.0 to 15.3):** the lift rule is dropped and nothing else goes with it.
  - In `dist/` every `:has()` rule is its own rule. Lightning CSS did not merge one into a selector list with other rules (`island-built.css`).
  - One side effect: C-7.
- **touchstart:** there are two listeners on the island's ancestors (`listeners.json`, Chromium with an iPhone user agent):
  - React DOM 19.2.6 adds a passive `touchstart` in both capture and bubble on the root container `#root` (`node_modules/react-dom/cjs/react-dom-client.production.js:12390-12405`). The nav is inside `#root`.
  - On iOS user agents, `utils/iosInputZoom.js:76` adds a passive capture `touchstart` on `document`. It is installed by `main.jsx:40` and gated by `isIOS()` at `:36`.
- So the "no listener, no `:active`" failure does not apply. AC 10 is still owed on the device, because iOS WebKit's `:active` logic cannot be run outside iOS.
- C-5 covers what happens on a long hold.

### 3. Transforms

- There are three transforms on two elements:
  - `.gnav-selector` carries the inline `translate` (`NavBar.jsx:172`). No CSS rule sets `transform` on it, so the translate is never overwritten.
  - `.gnav-selector-fill` carries the lift (`index.css:2045`) and the stretch keyframes (`2074-2076`).
- The lift and the stretch both write `transform`, `background-color` and `border-top-color` on the fill. A running animation outranks the lift rule.
- **Loop capture (`lift.json`):** I tapped Today and held it at once.
  - While held, the fill went `scaleX 1 → 1.1 → 1` with tint .16 → .22 → .16, and no lift.
  - When the keyframes ended, the fill jumped to `matrix(1.05,0,0,1.07)` and tint .22 in one frame, with no transition.
  - This is C-3.
- The pill press and the "glyph holds still" rule act on `.gnav-tab-pill`, a third element. On the active tab, (0,4,0) beats (0,3,0) as intended.

### 4. Stretch replay (keyed remount)

| Case | Result | Evidence (`replay.json`) |
|---|---|---|
| First paint | No stretch; the fill has no `is-stretching` | `afterLoad`: 0 `animationstart` |
| Under the launch splash (cold reload, Progress to Today redirect) | No stretch | `coldLaunch`: 0 |
| Resize inside phone widths (375 → 430 → 375) | No replay | `afterPhoneResize`: still 1 |
| Hidden → shown (a route no tab owns) | No stretch | `islandSelector.test.js:58-64`; no CSS rule hides the island (grep) |
| Viewport crosses 600px and comes back | **Replays** | `backToPortrait`: 1 → 2 on `/log` with no tab change (C-2) |

- **Focus:** after pressing Enter on the Today tab, focus stays on the Today link through the remount (`perf.json`, `focus`).
- **Accessibility tree:** the fill is ignored (`ariaHiddenSubtree`), because its parent is `aria-hidden` (`NavBar.jsx:168`). There is no churn.
- **Layout:**
  - one `getBoundingClientRect` pair per tab change, in a layout effect (`NavBar.jsx:111`);
  - the ResizeObserver watches the bar only (`116-117`);
  - nothing measures the fill.
  - There is no thrash. The real cost is C-4.

### 5. data-transparency

- **Before the first render:** `main.jsx:44` runs before `createRoot().render` at `:46`. At runtime under `contrast: more`, the attribute lands at 122.1ms and the island is inserted at 146.3ms (`order.json`).
- **Live:** turning reduced transparency on (CDP) makes the bar opaque and the lens flat. Turning it off brings glass back on Today with no reload (`order.json`, `liveOn` / `liveOff`).
- **Async native bridge:**
  - `native` starts false and is updated by the callback (`material.js:110, 117`). So iOS Reduce Transparency still arrives after first paint (build-notes deviation 8).
  - A later option: the native shell could inject the attribute at document start through a WKUserScript in `SceneDelegate.swift`. It is not needed now.
- **Cleanup:** the watcher returns an unsubscribe that removes all three media-query listeners and the native handle (`material.js:118-121`), and this is tested. `main.jsx` drops it on purpose, because it lives for the whole app.
- **Second subscriber:** safe.
  - Each call registers its own listener and removes only its own handle (`utils/nativeTransparency.js:20-23`).
  - The plugin notifies every listener (`ios/App/App/SceneDelegate.swift:113-115`), and nothing calls `removeAllListeners`.
  - Today's hook (`hooks/useGlassMaterial.js:26`) is unaffected.
- **Missing `backdrop-filter` support:** never sets the attribute. `shouldReduceTransparency` destructures four named signals and ignores `noBackdrop` (`material.js:88-90`). This is unit-tested.
- **No window:**
  - `readMaterialPrefs(undefined)` returns all false.
  - `applyTransparency` with no root returns null.
  - The media-query list is empty (`material.js:113-115`).
  - So it is safe.
- **Theoretical, pre-existing, no action:** if the setting changes during start-up, the first `reduceTransparency()` answer could resolve after the change event and overwrite it (`nativeTransparency.js:17-21`).

### 6. Hover

- `a:where(:not(.gnav-tab)):hover` (1668) is (0,1,1), the same as the old `a:hover`.
- `nav a:where(:not(.gnav-tab)):hover` (1822) is (0,1,2), the same as the old `nav a:hover`.
- Both match the same elements as before, minus the tabs.
- **Runtime (`geo.json`):**
  - hovering an island tab leaves its colour and opacity unchanged;
  - the desktop `.gnav-link` hover still goes to `--color-text`, because its own `.gnav-link:hover` (0,2,0) at 1861 has always won;
  - a plain link still fades to .75.

### 7. Tokens

- All eight `--island-lens-*` tokens are in `:root` (54-62) and in the light block (317-324).
- There are seven opaque overrides (357-364), plus the light `bg` / `bg-lift` (366-369). `--island-lens-ink` has no opaque override and needs none: 7.14 / 7.50 in the build notes.
- `--shadow-island` is at 49 and 316. The `--glass-island-*` tokens are in both glass blocks (395-397, 450-452). `--ease-glide` is at 166 and is theme-free.
- All 24 custom properties the island uses resolve. I checked this with a script over the island block and the token blocks.
- `--glass-island-active` appears only in the test that asserts it is gone (`glassSheetsCss.test.js:181-182`).

### 8. Prefixed-first and the build

- **Source:** the prefixed line comes first at 1940/1941, 2104/2105, 2113/2114 (`none`) and 2126/2127 (`none`).
- **Built `index-A4zWvUXn.css` (`island-built.css`):**
  - the same order in all four rules, `none` included;
  - the base rule keeps both `background-color` lines (`#141414d1`, then `color-mix`);
  - the lens rules have no `backdrop-filter`;
  - the opaque token overrides come after the light block.
- The minifier writes `blur(20px)saturate(180%)` with no space. Chromium and WebKit both parse it as `blur(20px) saturate(1.8)` (`listeners.json`).
- The build passes.

### 9. Tests

- **Run:** `npx vitest run --exclude '.claude/**' src/glassSheetsCss.test.js src/utils/islandSelector.test.js src/utils/material.test.js` gives 3 files and **54 passed**. Without the exclude, a worktree copy runs too, which makes 4 files.
- **Meaningful:**
  - the `measureLens` centre test, with the border taken off;
  - the `nextSelector` cases;
  - the `initTransparencyWatcher` tests on a fake window (live change, native push, unsubscribe);
  - the prefixed-first test;
  - the source-order test for the opaque rule.
- **Weak:**
  - `islandSelector.test.js:24` is a tautology. On a 48px tab, `25 - 1 - i === (48 - 2i) / 2` for **any** inset `i`.
  - The CSS tests are text regexes. They prove a rule is present and in order, not the cascade outcome.
  - The parser flattens `@media` and `@supports` (`glassSheetsCss.test.js:13-19`), so a rule moved into the wrong at-rule still passes.
  - The test name "before any render" (`material.test.js:196`) claims more than the test checks.
- **Gaps:**
  - C-1 (forced-colours keyframes) and C-2 (the class that persists);
  - the `main.jsx` call order;
  - two native subscribers.
- See C-8.

### 10. Scope and offsets

- **The diff touches only** the tokens, the two hover selectors and the island block (the `@@` hunks end at old line 1963).
- **Untouched:**
  - sheets and scrims (`index.css:3600-3710`);
  - source zoom (`index.css:4022`, `hooks/useSourceZoom`);
  - the desktop bar (`.gnav`, `.gnav-link`);
  - the desktop branch of `NavBar.jsx`.
- **Geometry (`geo.json`):**
  - the bar is 50px tall at 320, 375 and 430;
  - its top sits 58px above the viewport bottom;
  - the toast and the chat button sit at 76px, 18px clear of it;
  - `main` padding is 69px.
  - The offsets block (2170-2193) is unchanged.

---

## Findings in detail

### C-1 (major): forced colours, the stretch keyframes paint the lens green

**Evidence.**
- The lens opts out of forced colours: `.gnav-selector-fill { forced-color-adjust: none; background: Canvas; … }` (`index.css:2134-2139`).
- `.gnav-selector-fill.is-stretching` still runs `gnav-lens-stretch` (`2068-2077`).
- Its keyframes set `background-color` from `--island-lens-bg` / `--island-lens-bg-lift` at 0%, 18%, 60% and 100%. Forced colours also sets `data-transparency="reduced"`, so those tokens are `#173b24` (dark) or `#d0f1dc` (light).
- Because of the opt-out, nothing corrects the colour, so the fill is green for the whole 380ms of every tab change.
- Freeze at 68.4ms, GPU Chromium, `forcedColors: 'active'` (`fc.json`, `sheet-fc.png`):

| OS contrast theme / app theme | Lens at rest | Lens at the peak | Active ink | Ink on lens at the peak |
|---|---|---|---|---|
| dark / dark | Canvas `rgb(0,0,0)` | `rgb(23,59,36)` | `rgb(255,255,0)` | 11.59 |
| light / light | Canvas `rgb(255,255,255)` | `rgb(208,241,220)` | `rgb(0,0,159)` | 11.53 |
| dark / light | Canvas | `rgb(208,241,220)` | `rgb(255,255,0)` | **1.13** |
| light / dark | Canvas | `rgb(23,59,36)` | `rgb(0,0,159)` | **1.12** |

- The label text keeps Chromium's forced-colours backplate, so it stays readable. The icon is drawn straight onto the green fill, so in the mixed-theme rows it falls to about 1.1:1 for 380ms.
- It fails design-spec §9.6's forced-colours row ("2px Highlight ring on Canvas … no lift colour") on every glide.
- It is not a blocker. It happens in motion only, never at rest or held, and AC 4 covers the bar, which passes.

**Fix (recommended; it also fixes C-3 and C-4).** Split the stretch into a shape animation and a tint animation, drop the tint under forced colours, and move the lift to the individual `scale` property.

```css
/* index.css:2036-2038 (.gnav-selector-fill) */
  transition: scale 260ms var(--ease-glide),
              background-color 260ms var(--ease-glide),
              border-top-color 260ms var(--ease-glide);

/* index.css:2044-2050 (the lift) */
.gnav-bottom:has(.gnav-tab.active:active) .gnav-selector-fill {
  scale: 1.05 1.07;   /* its own property: composes with the stretch's transform (C-3) */
  background-color: var(--island-lens-bg-lift);
  border-top-color: var(--island-lens-rim-top-lift);
  transition-duration: 120ms;
  transition-timing-function: ease-out;
}

/* index.css:2068-2077 (the stretch) */
.gnav-selector-fill.is-stretching {
  /* Shape and tint are two animations: the shape is transform-only, so it
     runs on the compositor (C-4); forced colours drops the tint (C-1). */
  animation: gnav-lens-stretch 380ms ease-in-out, gnav-lens-tint 380ms ease-in-out;
}
@keyframes gnav-lens-stretch {
  0%   { transform: scaleX(1); }
  18%  { transform: scaleX(1.10); }
  60%, 100% { transform: scaleX(1); }
}
/* 0% and 100% are left implicit (the lens's own value). At rest that is
   --island-lens-bg, exactly as before; while the active tab is held it is
   the lift, so a held lens hands over without a snap (C-3). */
@keyframes gnav-lens-tint {
  18% { background-color: var(--island-lens-bg-lift); border-top-color: var(--island-lens-rim-top-lift); }
  60% { background-color: var(--island-lens-bg);      border-top-color: var(--island-lens-rim-top); }
}

/* index.css:2084 and 2089: the two reduced-motion lift overrides */
… .gnav-bottom:has(.gnav-tab.active:active) .gnav-selector-fill { scale: none; }

/* index.css:2140, inside @media (forced-colors: active) */
  .gnav-selector-fill.is-stretching { animation-name: gnav-lens-stretch, none; }
  .gnav-bottom:has(.gnav-tab.active:active) .gnav-selector-fill { background: Canvas; scale: none; }
```

**Verified by injecting this CSS into a running page** (`verifyfix.json`, `verifyfix2.json`, `fix-fc-peak.png`):
- Forced colours, dark OS contrast theme with the light app (the worst row): the peak lens is `rgb(0,0,0)`, the stretch still runs and the icon is 19.56:1.
- The rest path is identical to what ships: .16 / scaleX 1 at 0, .22 / 1.1 at 68.4ms, .16 / 1 at 228ms and 379ms.
- In the Chromium trace, the shape animation has `compositeFailed: 0`.
- Held during the stretch: `scale: 1.05 1.07` holds throughout, and the tint returns from .16 to .22 over the last 40% with no snap.
- The reduced-motion `animation: none` rules (0,4,0) still beat the forced-colours `animation-name` rule (0,2,0).

**Tests to update** in `glassSheetsCss.test.js`:
- 191: `/scale: 1\.05 1\.07/`
- 194-195: `{ scale: none; }`
- 198-201: assert both keyframes. `gnav-lens-stretch` is transform-only with 18% / 60%. `gnav-lens-tint` has an 18% lift and a 60% rest, with no 0% and no 100%.
- Add this test:

```js
it('forced colours keeps the lens Canvas through the stretch (it opts out of forced colours)', () => {
  const fc = index.match(/@media \(forced-colors: active\) \{([\s\S]*?)\n\}/)[1]
  expect(fc).toMatch(/\.gnav-selector-fill\.is-stretching \{ animation-name: gnav-lens-stretch, none; \}/)
  const shape = index.match(/@keyframes gnav-lens-stretch \{([\s\S]*?)\n\}/)[1]
  expect(shape).not.toMatch(/color/)
})
```

(`index.css` has one forced-colours block, at 2124.)

**Smaller alternative, C-1 only.** Inside the forced-colours block, add `.gnav-selector-fill.is-stretching { animation-name: gnav-lens-stretch-shape; }`, plus a top-level `@keyframes gnav-lens-stretch-shape { 0%, 60%, 100% { transform: scaleX(1); } 18% { transform: scaleX(1.10); } }`.

### C-2 (minor): the stretch replays when the bar remounts

**Evidence.**
- `NavBar.jsx:182` keeps `is-stretching` on the fill for as long as `selector.stretch > 0`. That is forever after the first tab change.
- At 600px and wider, NavBar renders its desktop branch (`:151`), which unmounts the bottom nav. The `selector` state survives (`:101`).
- Back under 600px, the nav mounts a fresh fill that already has `is-stretching`, so the keyframe plays.
- Measured (`replay.json`): 375 → 812 × 375 → 375 on `/log` with no tab change. The bar is gone in landscape, and the `animationstart` count goes 1 → 2, with `gnav-lens-stretch:running` at 80ms (`replay-portrait-80ms.png`).
- Every iPhone is wider than 600pt in landscape, and the app allows landscape (`ios/App/App/Info.plist:101-106`).
- This contradicts the build notes' "no stretch … on a resize".
- The same root cause replays it if Reduce Motion is switched off while the app is open, because `animation-name` goes from `none` back to the keyframe.

**Fix.** Keep the decision pure and tested, as `islandSelector.js` is meant to be:

```js
// utils/islandSelector.js: nextSelector keeps `played`
  return { ...lens, index, hidden: false, glide, stretch, played: prev?.played ?? 0 }
}
// The stretch has played once its keyframe ended. The fill then carries no
// .is-stretching, so a remount of the same fill (the bar coming back after
// the viewport crossed 600px, e.g. a phone rotated back to portrait) does
// not replay it.
export const stretchPlayed = (s, n) => (s ? { ...s, played: Math.max(s.played ?? 0, n) } : s)
export const isStretching = (s) => Boolean(s) && s.stretch > (s.played ?? 0)
```

```jsx
// components/NavBar.jsx:180-183
<span
  key={selector.stretch}
  className={`gnav-selector-fill${isStretching(selector) ? ' is-stretching' : ''}`}
  onAnimationEnd={(e) => { if (e.animationName === 'gnav-lens-stretch') setSelector(s => stretchPlayed(s, selector.stretch)) }}
/>
```

Test, in `islandSelector.test.js`:

```js
it('stops stretching once the keyframe has played, so a remount does not replay it', () => {
  let s = nextSelector(null, { lens, index: 0 })
  s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1 })
  expect(isStretching(s)).toBe(true)
  s = stretchPlayed(s, s.stretch)
  expect(isStretching(s)).toBe(false)
  s = nextSelector(s, { lens: { ...lens, x: 90 }, index: 1 })   // re-measure after the bar remounts
  expect(isStretching(s)).toBe(false)
  s = nextSelector(s, { lens: { ...lens, x: 180 }, index: 2 })  // the next real tab change
  expect(isStretching(s)).toBe(true)
})
```

What is left:
- Under reduced motion no `animationend` fires, so the class stays on, but `animation: none` means nothing plays.
- Only switching Reduce Motion off while the app is open, after a tab change, could play it once. That is acceptable.

### C-3 (minor): the lift is lost during the stretch, then snaps in

**Evidence.**
- Both rules write `transform` (and the tint) on `.gnav-selector-fill` (`index.css:2045` and `2074-2076`).
- A running animation outranks the lift rule. When the animation ends, the value changes with no transition.
- Loop capture (`lift.json`): from 101ms to 407ms with Today held, the fill showed `scaleX` 1 → 1.1 → 1 and no lift. Then it was `matrix(1.05,0,0,1.07)` and .22 in one step.
- It only happens when the active tab is pressed within 380ms of switching to it, for example a double tap held on the second tap.

**Fix.** It is part of C-1's change: `scale` for the lift, and implicit 0% / 100% in the tint keyframes. Verified in `verifyfix2.json`.

### C-4 (minor): C9 moved the stretch off the compositor

**Evidence.**
- Chromium trace of a Progress → Today tap (`perf.json`):
  - As built, the fill's animation has `compositeFailed: 8192` (unsupported property) with `unsupportedProperties: ["border-top-color"]`.
  - The same keyframes made transform-only (the pre-C9 shape, injected) have `compositeFailed: 0`.
  - The glide on `.gnav-selector` composites in both cases.
- So since C9 the stretch runs on the main thread. That is exactly while React mounts the destination page, which is heaviest for Today.
- WebKit also accelerates transform and not colour. The effect on device frame rate is not measured. The go-live checklist already lists "the feel of the stretch at 60/120Hz".

**Fix.** It is part of C-1's change. The shape animation is transform-only and composites (`verifyfix.json`, `F1_trace`). Only the small tint animation stays on the main thread.

### C-5 (minor): a long hold on a tab can open iOS's link preview

**Evidence (inferred from config, not run on a device).**
- The tabs are `<a href>` (React Router `Link`, `NavBar.jsx:189-203`).
- Capacitor sets `allowLinkPreviews = YES` by default (`node_modules/@capacitor/ios/Capacitor/Capacitor/CAPInstanceDescriptor.m:41`), and `capacitor.config.json` does not override it.
- `.gnav-tab` has no `-webkit-touch-callout: none`. Only `.long-pressable` does (`index.css:3252-3257`).
- So holding a tab for about half a second raises the WKWebView link preview, or the callout in Safari or the PWA. That cancels `:active`, which ends the lift.
- This behaviour is older than the series, but C9 makes holding the active tab a designed state, so people will now try it.
- iOS's own tab bar has no link preview.

**Fix,** in the `.gnav-tab` rule (`index.css:1964-1980`):

```css
  /* A hold on a tab shows the lens lift, not a link preview: the WKWebView
     (Capacitor leaves allowsLinkPreview on) and Safari would open the link's
     preview or callout after ~0.5s and cancel :active. Same as .long-pressable. */
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
```

Scope is the PM's call. The fix removes a system menu and adds nothing. Confirm it in the device pass, next to AC 10.

### C-6 (nit): forced-colours island colours lose on specificity

**Evidence.**
- Forced colours always sets `data-transparency="reduced"` (`material.js:88-90`).
- So `:root[data-transparency="reduced"] .gnav-bottom` at (0,3,0) beats the forced block's `.gnav-bottom` at (0,1,0) for `background-color` and `border-color`. The light-theme and glass rules at (0,3,0) would win too.
- The bar still comes out Canvas and CanvasText (`fc.json`), but only because the browser forces those properties on an element with `forced-color-adjust: auto`.
- It is the same class of bug as the earlier light-theme one. It would surface the day the island opts out of forced colours.

**Fix,** at `index.css:2125`:

```css
  .gnav-bottom,
  :root[data-transparency="reduced"] .gnav-bottom {
```

The second selector is (0,3,0) and later in source, so it wins. The first keeps the no-JS case.

### C-7 (nit): iOS 15.0 to 15.3, the active tab gets no press feedback

**Evidence.**
- Without `:has()`, the lift rule (`2044`) is dropped.
- But `.gnav-tab.active:active .gnav-tab-pill { transform: none; }` (`2053`) still applies, so the active tab neither lifts nor presses.
- Before the series it pressed to .90.

**Fix:** wrap both rules.

```css
@supports selector(:has(*)) {
  .gnav-bottom:has(.gnav-tab.active:active) .gnav-selector-fill { … as now … }
  .gnav-tab.active:active .gnav-tab-pill { transform: none; }
}
```

`@supports selector()` works from iOS 14.1. Check that `dist/` keeps the `@supports` (see C-9).

### C-8 (nit): tests

1. **`islandSelector.test.js:24`:** replace the tautology with the real invariant. The bar has no padding, and both the bar and the fill are `999px` capsules. Add it to `glassSheetsCss.test.js`:

   ```js
   it('the lens is concentric with the bar: capsules, and no bar padding to break the inset', () => {
     const bar = bodiesFor(s => s === '.gnav-bottom').map(b => b.body).join('\n')
     expect(bar).toMatch(/border-radius:\s*999px/)
     expect(bar).not.toMatch(/(^|[\s;])padding:/)
     expect(bodiesFor(s => s === '.gnav-selector-fill')[0].body).toMatch(/border-radius:\s*999px/)
   })
   ```

2. **`material.test.js`:** add a test that checks the call order in `main.jsx`. It needs `import { readFileSync } from 'node:fs'`.

   ```js
   it('main.jsx writes the signal before the first render', () => {
     const main = readFileSync('src/main.jsx', 'utf8')
     expect(main.indexOf('initTransparencyWatcher(')).toBeGreaterThan(-1)
     expect(main.indexOf('initTransparencyWatcher(')).toBeLessThan(main.indexOf('createRoot('))
   })
   ```

3. **C-1 and C-2 tests:** as given above.
4. **Optional, `glassSheetsCss.test.js:13-19`:** make `rules()` record the enclosing at-rule (`{ sel, body, at }`), so a test can assert that the opaque rule is top-level and the forced-colours rules sit in their block. Run the whole suite after the change: a test that then fails was matching comment text.

### C-9 (nit, pre-existing): the build target does not cover the iOS deployment target

**Evidence.**
- `vite.config.js` sets no `build.target` or `cssTarget`. So Vite 8 uses `baseline-widely-available`, which is chrome111, edge111, firefox114, safari16.4 and ios16.4 (`node_modules/vite/dist/node/chunks/logger.js:175-181`).
- The Xcode deployment target is 15.0 (`ios/App/App.xcodeproj/project.pbxproj:243`).
- This build happens to keep the island's iOS 15 fallbacks: `rgba` before `color-mix`, the `-webkit-` blur, and `:has()` rules that are not merged. Nothing pins that.
- I found no syntax newer than iOS 15 in the JS chunks: no lookbehind and no static blocks.

**Fix,** a separate small change, not this feature (owner: architect, with the PM on order):

```js
// vite.config.js
build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari15', 'ios15'], /* … */ }
```

Consider `build.target` as well, then compare the `dist/` sizes.

---

## Q7 note, for the designer (open question, not a finding)

- The stretch peak (68ms) is where two things push contrast down at once:
  - C4's arriving ink is about two thirds of the way through its fade;
  - the lens tint is at its lift.
- The build notes say "the tint fallback is exhausted". That is about the rest and lift values.
- The code offers one more lever. The 18% keyframe could keep the rest tint in dark and lift only the rim. With C-1's split, that is a single value in `gnav-lens-tint`.
- Estimate only, not measured: the rest-to-held ratio in dark glass is 5.41 / 4.84 = 1.12. Applied to the peak frame, that gives about 4.36 → 4.9.
- Whether a rim-only lift still reads as the droplet is the designer's call.

## Not checked

- **iOS sim and device:**
  - `:active` in WKWebView (AC 10);
  - `:has(:active)` updating on iOS 15.4 and later;
  - the link preview (C-5);
  - stretch frame rate (C-4);
  - the live Reduce Transparency toggle (AC 2).
- **Firefox forced colours.** I checked Chromium only.
- **Label contrast across the matrix.** Other keys own it. I measured contrast only for C-1.
- **The C-2 NavBar change.** It is reasoned and unit-testable, but I could not inject it at runtime without editing app code.
