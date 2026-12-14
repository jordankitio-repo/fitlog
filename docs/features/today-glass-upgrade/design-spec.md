# Today · Liquid Glass upgrade: design verdict and spec

Designer, 2026-12-13. Branch `feat/today-glass-upgrade`. Verdict before build, under the team-review-first rule. No app code is written here.

**Founder ask:** "fix/upgrade the Today page Liquid Glass implementation: fix where it is implemented and implement it where it should be, using the liquid-glass skill, along with the pages/sheets that open when a button is pressed on the page, along with the animation too."

**Read for this:**
- liquid-glass `SKILL.md`, `references/web.md`, `references/design-rules.md`
- `docs/design-system.md` in full (B4, glass token table, D0-D3, F8, radius, rejected patterns)
- `docs/features/today-template/design-verdict.md` ("Liquid Glass direction", "Add food sheet redesign", Build QA)
- The code cited below

Line numbers are from the working tree on 2026-12-13. Engineering is editing `today.css`, `index.css`, `material.js` and `useGlassMaterial.js` right now, so some of them will move by a few lines.

**Already being fixed by engineering, not re-specced here:**
- the native iOS Reduce Transparency bridge
- `.today-bar.is-hidden` fading the parent of the blurred pins
- the `@supports not` fallback
- forced-colors dropping to solid
- `-webkit-` literals

## Verdict in one paragraph

**Yes to glass on the sheets, but as Apple ships it, not as the island looks.**
- Apple's sheets are regular glass that is mostly opaque: inset when half height, more opaque at full height. Ours will be the same.
- A sheet panel can let through **10%** of a blurred, dimmed backdrop (**6%** at full height) and still keep every text colour in every sheet at 4.5:1 or better. That holds over pure black and pure white, with no credit taken for the blur.
- More see-through than that fails 4.5:1 on the red and muted text in both themes (numbers in §3.1).
- The glass character comes from five things together:
  - the floating inset shape;
  - the top-lit specular edge;
  - the colour the blur picks up from the ambient layer;
  - dropping the scrim's own blur, so the panel is the only glass;
  - motion that no longer collapses the blur mid-animation.

**One structural bug must be fixed first.** Every sheet's scrim is the panel's **parent**, and that parent has both `backdrop-filter` and an animated `opacity`. That makes it the panel's Backdrop Root. A panel blur added on top of today's structure would sample nothing behind it, and would go blank during every open and close. That is the same bug engineering is fixing on the pinned bar, in a different place.

---

## 1. Audit: every glass or material use on Today and its sheets

Checked against the liquid-glass skill rules (R1 to R16) and web.md §1 to §9.

| # | Where | What it is | Skill check | Call |
|---|---|---|---|---|
| A1 | `today.css:19-37`, `components/today/AmbientLayer.jsx` (portalled to body) | Fixed ambient layer: 5 radial gradients, no filter, no animation | R9 (content must sit on something with colour): yes. It is the content layer and never animates | **Keep** |
| A2 | `today.css:108-114` | Glass cards: translucent fill, top-lit edge, **no** `backdrop-filter` | R2: glass never goes in the content layer. These cards are not glass. They are web.md §1's stand-in for a standard material: a translucent fill over a static background with no blur | **Keep** |
| A3 | `today.css:180-185` (day-rail chip), `:54-58` (Select, "+ Log" chips) | Card fill on a chip, no blur | Same as A2 | **Keep** |
| A4 | `index.css:1824-1846` base `.gnav-bottom`, `:1897-1902` glass island | The island: blurred, `--glass-island-bg` .22 light / .18 dark | R3, R5 (sparing, no glass on glass): pass. Labels measured at 5.15 / 5.12 (B4) | **Keep.** `-webkit-` literal is engineering's. **Fix (material fallback, allowed):** the solid island fill at `:1833` is `color-mix(in srgb, var(--color-surface) 82%, transparent)`. WebKit before Safari 16.2 has no `color-mix()`, and the iOS deployment target is 15, so on iOS 15.0 to 16.1 that declaration is dropped and the solid-mode island is transparent. Add an `rgba()` line first: dark `rgba(20,20,20,.82)`, light `rgba(251,252,251,.82)`. Shape, size, tabs and selector are untouched |
| A5 | `today.css:513-550` | Pinned pair (Saved meals .72, Log food tinted green .80) | R7: one tinted prominent control per view, passes. Measured in B4 | **Keep**. The parent fade is engineering's |
| A6 | `today.css:321-326` | Sticky select bar: pinned glass with blur | web.md §1 explicitly allows a pinned selection bar. `.today-page` keeps no opacity once the fade ends (`today.css:44`) | **Keep** |
| A7 | `index.css:1732` | Desktop top bar, solid | B4 scope note | **Keep** (out of scope) |
| A8 | Phone Today, no top bar (`today.css:60`, `index.css:2961-2978`) | Content scrolls under the status bar with no treatment. The time and battery sit on top of card text | R4: use a **scroll edge effect**, not a solid band | **Add**, S15 below. Glass mode only |
| A9 | `index.css:3037-3042` `.sheet-backdrop`, `Modal.jsx:67-75`, `ConfirmDialog.jsx:21-28` | Scrim: `rgba(0,0,0,.55)` + `blur(3px)` (2px in ConfirmDialog) | Apple dims behind a sheet; it does not blur. A full-viewport backdrop blur costs a lot. As a parent it is the panel's Backdrop Root (web.md §4) | **Remove the blur in glass mode.** Scrim becomes `--glass-scrim`. The solid fallback keeps what ships |
| A10 | `index.css:3063-3064` + `Modal.jsx:48`, `ActionSheet.jsx:60-67`, `NotificationCenter.jsx:459` | The scrim is the panel's **parent** and animates `opacity` (`sheet-fade-in/out`) | web.md §4: fading a glass element's parent collapses its blur | **Fix (structural, blocks glass).** The scrim becomes a **sibling** of the panel inside one non-animating, unfiltered fixed wrapper. The scrim animates its own opacity; the panel animates its own transform and opacity |
| A11 | B4 rule 4, "sheets stay SOLID"; `Log.jsx:2635` comment | Every Today sheet is solid `--color-surface` | Founder overrides it. Apple: sheets are regular glass, more opaque at full height | **Change** to §3. Rewrite B4 rule 4 on approval |
| A12 | `index.css:3050`, `Modal.jsx:87`, `ConfirmDialog.jsx:36` | Hard-coded `0 16px 48px rgba(0,0,0,.5)` | The design-system shadow rule (a token per theme) | **Fix in glass mode**: `var(--shadow-dropdown)`. Solid unchanged |
| A13 | `index.css:3104` | ActionSheet icons in `--color-faint`: 1.77:1 dark, 2.38:1 light on a glass panel | Icon contrast (3:1) | **Fix in glass mode**: `--color-muted` (5.80 / 5.57) |
| A14 | `index.css:3099`, `:3245-3255`, notif rows | Press and hover fills in opaque `--color-surface-2` | An opaque block on a translucent panel | **Fix in glass mode**: `--glass-sheet-fill-2` (§3.2) |
| A15 | `index.css:2053-2070` | Reduced motion sets every animation to 0.01 ms, so sheets cut in and out | Apple: under Reduce Motion, swap movement for fades | **Fix for sheets and dialogs only**: 180 ms opacity fades (§3.6) |
| A16 | `ConfirmDialog.jsx` (whole) | No enter or exit animation: it appears and vanishes in one frame | The ActionSheet's own comment calls that "a glitch" | **Add** pop in/out (§3.6) |
| A17 | `index.css:3605-3606` `.pp-view-arrow` | "Dark glass" `rgba(30,30,30,.72)` with no blur, over a photo | R6 clear variant: only over rich media, with dimming. This is exactly that case, but it has no blur | **Fix in glass mode**: add the blur, keep the .72 fill as the dimming layer (white glyph worst 6.58) |
| A18 | `index.css:3760-3763` `.wheel-band` | `color-mix(text 7%)` band | Already translucent, works on glass | **Keep** |
| A19 | `today.css:130` `.cal-ring-notch` painted `--ambient-bg` | A solid 2×6 tick | B4 verdict accepted it | **Keep** |
| A20 | `today.css:32-36` ambient stops use `color-mix()` | On iOS 15.0 to 16.1 the gradient is dropped and the page shows plain `--ambient-bg` | Fails safe: flatter, and contrast only improves | **Keep, note** for QA on the oldest sim |
| A21 | `Log.jsx:1966` passes `note: 'Hold and drag a row…'` to `ActionSheet`, which never renders it (`ActionSheet.jsx:35`). It has never shipped (`git log -S`) | n/a | **Observation for the PM only.** Rendering it would add UI, and this is a look-only pass |

---

## 2. Inventory: everything Today opens

**Shared mechanics.** All of these portal to body. Modal and ActionSheet sheets share `.sheet-backdrop` / `.sheet-panel`. Phone means 600 px and below; tile means 601 px and up.

| # | Surface | Component | Opened by | Animation now | Material now |
|---|---|---|---|---|---|
| S1 | **Add food** | `Modal sheet` + `add-food-sheet`, `Log.jsx:2643` | Pinned Log food (`openAddFood`, `:740`); a slot's "Add food to this meal" (`openAddFoodFor`, `:1873`); Re-log and Edit (`:1345`, `:1361`); first-meal button; Quick Actions `add-food` / `scan` (`:572-573`); the Saved-meals "Log" path (`:1135`) | Phone: rises 320 ms glide, falls 200 ms. Tile: pop .96, 240 ms. Scrim fades 220 / 200 | Solid surface, scrim .55 + 3px blur |
| S2 | Barcode scanner | `BarcodeScanner`, `Log.jsx:2878` (z 5000) | Scan barcode inside S1 (`:2758`); Quick Action `scan` | None | Deliberate literal: 92% black over camera |
| S3 | **Saved meals** | `Modal sheet tall`, `Log.jsx:2887` | Pinned Saved meals (`:1850`); Saved meals (n) inside S1 (stacks on S1) | As S1 | Solid |
| S4 | **Copy from another day** | `Modal sheet`, `Log.jsx:2993` | Diary foot Copy day (`:1891`) | As S1 | Solid |
| S5 | **New workout** | `Modal sheet`, `Log.jsx:3071` | Activity "+ Log", Cardio tile, "Log a workout", a session's Edit (`:1579`, `:1746`) | As S1 | Solid |
| S6 | **Steps** / **Weight** | `Modal sheet`, `Log.jsx:3106` / `:3129` | Steps and Weight tiles (`openEditor`, `:1750`); Quick Action `log-weight` (`:574`) | As S1 | Solid |
| S7 | **Measurements** | `Modal sheet`, `Log.jsx:3160` | "Log measurements" (`:2570`), the pencil (`:2575`), the ActionSheet's Edit (`:1984`) | As S1 | Solid |
| S8 | **Progress photos** | `Modal sheet`, `Log.jsx:3194` | Photo row (`:2609`); Quick Action `photos` (`:576`) | As S1 | Solid |
| S8a | Photo slot menu | `ActionSheet` inside `PhotoSlots` (`ProgressPhotos.jsx:~190`) | A slot's menu (stacks on S8) | Phone rise / tile pop | Solid |
| S8b | Photo viewer | `PhotoViewer`, `ProgressPhotos.jsx:254` | View in S8a | 160 ms fade | Always dark, `#000` |
| S8c | Delete photo confirm | `ConfirmDialog`, `ProgressPhotos.jsx:207` | Delete in S8a (stacks on S8) | None | Solid card |
| S9 | **Row / meal / session / measurement menu** | `ActionSheet`, `Log.jsx:3216` | Long press or "…" on a food row (`:2002`, `:2038`), meal (`:2091`, `:2114`), session or metric row (`:1923-1936`), measurements (`:2572`, `:2591`) | Phone rise 320 / fall 200; tile pop | Solid |
| S10 | **Confirm / notice** | `ConfirmDialog`, `Log.jsx:3205` | Group-as-meal and save-meal notices and confirms (`:968`, `:975`, `:991`, `:1115`, `:1126`), deletes | None | Solid card, scrim .55 + 2px blur |
| S11 | **Wheel picker** | `WheelSelect` → `Modal sheet`, `WheelSelect.jsx:111` (phone only; native select on desktop) | Meal (S1), Unit (S1, S6 Weight, S7), Activity (S5). Always stacks on a form sheet | As S1 | Solid |
| S12 | **Notifications** | `NotificationCenter`, phone sheet `:458-472` | Bell in the Today head, phone only (`Log.jsx:2456-2458`) | Phone rise / fall | Solid |
| S13 | Native date picker | `<input type="date">` + `showPicker()`, `WeekStrip.jsx:318-330` | Calendar glyph on the day rail | OS | OS (stays) |
| S14 | Pages (navigation, not overlays) | `Link` | Check-in due row → `/?focus=checkin` (`:2402`); setup row → `/profile/data#setup-guide` (`:2412`); avatar → `/profile` (`:2459`) | Route change, `page-fade-in` on the destination | Destination pages are not glass (B4: Today only). Progress and Profile templates are separate work |

---

## 3. Spec per surface

### 3.0 Principle: one glass panel per overlay, one switch

1. **Everything here lives under `:root[data-material="glass"]`.**
   - Remove the attribute (Reduce Transparency, Increase Contrast, the native bridge, `@supports not`, forced colours) and every sheet renders exactly as it ships today: solid, scrim with blur, current shape.
   - That solid render is also the increased-contrast variant of every new token. The ≥3:1 border rule for that mode from the today-template verdict still applies.
2. **The panel is the only glass in an overlay.**
   - Header, body and footer are regions of the one panel. None gets its own fill or blur. Two-tone "glass header" bands were rejected (§4).
   - The scrim is dim only, with no blur.
3. **Stacking:**
   - A second overlay over a sheet (S3 over S1, S11 over S1/S5/S6/S7, S8a/S8c over S8) is allowed.
   - That is not glass on glass in the skill's sense, because a scrim always separates the two panels and the lower one is inert.
   - Two glass panels may **never** overlap without a scrim between them.
   - The most at once is two sheet panels plus the static island and pins under the scrims.
4. **Tokens scope, components don't fork.** Inside a glass panel, four existing tokens are re-pointed, so every field, divider and ghost button inside picks up the glass values with no per-component edits:
   - `--color-bg` (fields are wells)
   - `--color-border`
   - `--color-surface-2`
   - the shadow
5. **No `color-mix()` in anything legibility depends on.** New tokens are `rgba()` literals, because iOS 15.0 to 16.1 WebKit drops `color-mix()`. Every `-webkit-backdrop-filter` is written as a literal value.

### 3.1 Contrast: method and numbers

**Method:**
- Composite the panel fill (alpha a) over **pure black and pure white**, with no blur credit.
- Text sits on that composite. For a field, it sits on the well tint layered over that composite.
- Ratios are WCAG 2.x relative luminance. Script: `/private/tmp/claude-501/s/903702631404/scratchpad/glass/{c,d,e,f}.py` (scratch, re-runnable).
- I also report a **realistic** backdrop: the brightest and darkest page pixel under the glass scrim (dark: `#f0f0f0` text at 50% dim; light: white card and `#16181c` text at 32% dim), still unblurred.
- Targets: text 4.5:1, icons and field boundaries 3:1.

**Fill alpha vs the binding colour.** Each cell is the worst of black and white. **Bold** = fails.

| Panel alpha | Dark muted `#acacac` | Dark error `#f87171` | Light muted `#50555a` | Light error `#b91c1c` | Light primary `#166534` |
|---|---|---|---|---|---|
| .72 | **3.24** | **2.66** | **3.68** | **3.16** | **3.49** |
| .80 | **4.36** | **3.58** | 4.57 | **3.92** | **4.32** |
| .86 | 5.41 | **4.44** | 5.31 | 4.56 | 5.03 |
| .88 | 5.80 | 4.76 | 5.57 | 4.79 | 5.28 |
| **.90 (chosen, half sheets, dialogs)** | **6.19** | **5.08** | **5.84** | **5.02** | **5.53** |
| **.94 (chosen, full height)** | 7.00 | 5.74 | 6.41 | 5.51 | 6.07 |

**Final, every text colour used in the sheets.** Each cell is the worst of: on the panel and on a field well, over black and white.

| | text | text-dim | muted | error | primary | warning | success |
|---|---|---|---|---|---|---|---|
| Dark .90 | ≥11 | 9.03 | 6.19 | 5.08 | 6.17 | 8.42 | 7.31 |
| Dark .94 | ≥13 | 10.20 | 7.00 | 5.74 | 6.97 | 9.52 | 8.27 |
| Light .90 | ≥11 | 7.46 | 5.31 | **4.56** (on a well; 5.02 on the panel) | 5.02 | 4.99 | 5.02 |
| Light .94 | ≥13 | 8.17 | 5.81 | 4.99 | 5.50 | 5.47 | 5.50 |

- **Light error on a well is the thinnest margin (4.56).** Red text never sits inside a field in the Today sheets: errors render under the field, on the panel, at 5.02. It still passes.
- This is why **light .90 is a floor, like the card floors in B4.** Lower it and you re-measure.
- **Ghost of the page behind the sheet** (unblurred, between page text and page background through the panel): 1.11 dark / 1.15 light at .90. The 20px blur turns that into a tone. At .80 it would be 1.26 / 1.35, a visible ghost of the text behind.
- **Icons:** ActionSheet glyphs move from faint to muted in glass: 5.80 dark / 5.57 light, against 1.77 / 2.38 if they stay faint. The Modal close × is already muted.

**D0 ramp inside a glass sheet** (realistic, blurred backdrop: page average under the scrim):

| | panel | field well | control |
|---|---|---|---|
| Dark | ≈ #131313 | ≈ #0d0d0d (darker, as D0 requires) | `#161616` (lighter, +3, as solid's +2) |
| Light | ≈ #ecedec | ≈ #e2e3e2 (darker) | `#ffffff` (lighter) |

**Why the well is a tint and not `--color-bg`.** Without the scoped well tint, a light field (`#f4f5f4`) comes out **lighter** than a light glass panel (≈ #ecedec), which inverts D0. A tint over the panel keeps "type here" darker than its ground in both themes, by construction.

**What I will not sign: a sheet at .80 or below with shipped text colours.** It fails red and muted in both themes. The alternative is founder decision D3.

### 3.2 New tokens (glass only; add them to the design-system glass table on approval)

| Token | Dark | Light | Increased contrast / RT |
|---|---|---|---|
| `--glass-sheet-bg` (half sheets, tiles, dialogs, ActionSheet, notifications) | `rgba(20,20,20,.90)` | `rgba(251,252,251,.90)` | Attribute removed → `--color-surface` |
| `--glass-sheet-full-bg` (full-height sheets) | `rgba(20,20,20,.94)` | `rgba(251,252,251,.94)` | Same |
| `--glass-sheet-well` (scoped as `--color-bg` inside the panel) | `rgba(0,0,0,.32)` | `rgba(22,24,28,.05)` | Shipped `--color-bg` |
| `--glass-sheet-divider` (scoped as `--color-border`) | `rgba(255,255,255,.08)` | `rgba(22,24,28,.10)` | Shipped `--color-border` |
| `--glass-sheet-fill-2` (scoped as `--color-surface-2`: ghost buttons, press, hover) | `rgba(240,240,240,.07)` | `rgba(22,24,28,.07)` | Shipped `--color-surface-2` |
| `--glass-scrim` | `rgba(0,0,0,.50)` | `rgba(0,0,0,.32)` | Shipped `rgba(0,0,0,.55)` + 3px blur |
| `--radius-sheet` | `24px` | same | Shipped 16px (sheet) / 8px (dialog) |
| `--sheet-inset` | `var(--space-12)` | same | 0 (attached, as shipped) |
| `--sheet-offset` | `calc(max(0px, env(safe-area-inset-bottom, 0px) - 10px) + var(--space-8))`, the island's own bottom formula | same | n/a |

**Reused as they are:**
- `--glass-blur` (`blur(20px) saturate(180%)`). The `-webkit-` line is the literal `blur(20px) saturate(180%)`.
- `--glass-card-border` / `--glass-card-border-top`: the sheet's top-lit edge.
- `--shadow-dropdown`: floating chrome.

**Why these values:**
- **The scrim is lighter in light mode.** At .55, the pastel page under a light sheet goes muddy grey (page ≈ 104) and the sheet reads dirty (≈ #e9ebe9). At .32 the page sits at ≈ 157 and the sheet at ≈ #ecedec, still clearly separated (≈1.5:1 panel against page).
- **Dark .50** is within taste of the shipped .55.
- **24 px** = `--radius` 8 + the footer's 16 px inset. That makes the footer's `md` buttons (radius 8) concentric with the sheet corner by construction (skill R10, web.md §6).
  - Apple publishes no radius, and the web can't read the device corner, so I tie the radius to the content inside, not to a guessed screen radius.
  - It joins the documented off-scale radii (island 22, sheet 16 today) as "floating chrome". That needs a design-system radius entry on approval.

### 3.3 Shapes and placement

| Variant | Applies to | Phone (≤600) | Tile (≥601) |
|---|---|---|---|
| **Half sheet (floating)** | S4, S5, S6, S7, S8, S8a, S9, S11, S12 (sized to content) | Inset `--sheet-inset` left and right, bottom `--sheet-offset`, all four corners `--radius-sheet`, full four-side border (top-lit). Max height `calc(85dvh - var(--sheet-offset))`. Footer bottom padding drops to `--space-16` (the safe area is in the offset, not the padding). Fill `--glass-sheet-bg` | Centred, existing `maxWidth` per instance, radius 24, fill `--glass-sheet-bg` |
| **Full-height sheet (attached)** | S1 Add food, S3 Saved meals (`.is-tall` / `.add-food-sheet`) | Shipped geometry: flush to the sides and bottom, top corners 24, bottom 0, no bottom border, safe area in the footer padding (shipped). Fill `--glass-sheet-full-bg` (Apple: more opaque at full height) | Centred tile, radius 24, `--glass-sheet-full-bg` |
| **Alert** | S10, S8c ConfirmDialog | Centred at every width (an alert, not a sheet). Max 380, padding **16** (was 20) so the `sm` buttons are concentric with radius 24. Fill `--glass-sheet-bg` | Same |

**Common to all of them:**
- **Edge:** `border: 1px solid var(--glass-card-border); border-top-color: var(--glass-card-border-top)`. Per-side colour, not a gradient border (B4).
- **Shadow:** `var(--shadow-dropdown)`.
- **Panel blur:** `backdrop-filter: var(--glass-blur); -webkit-backdrop-filter: blur(20px) saturate(180%)`.
- **Scoped tokens inside the panel:** `--color-bg: var(--glass-sheet-well); --color-border: var(--glass-sheet-divider); --color-surface-2: var(--glass-sheet-fill-2)`.
- **Header and footer hairlines** use the scoped `--color-border`. The inline styles in `Modal.jsx:43` already read that variable.
- **Not changed:**
  - header and footer layout and heights (72 px footer, 44 px close);
  - `md` and `sm` buttons;
  - every form field (44 px, labels above);
  - placements, copy and features.
- **Keyboard (floating form sheets S5, S6, S7, S11):**
  - The sheet's bottom becomes `max(var(--sheet-offset), var(--kb-inset) + var(--space-8))`, the same signal `useKeyboardInset` already gives S1.
  - The footer rides on the keyboard.
  - **Architect to confirm** that the hook can be shared.
- **Opaque things inside a sheet stay opaque.** These are controls, not panels:
  - raised buttons and tiles (`--control-bg`);
  - the empty photo slot (`ProgressPhotos.jsx:53`);
  - the Quick add tiles.
- **A1 still holds:** nothing inside a sheet gets its own glass or frost.

### 3.4 Per surface

| # | Material | Notes beyond §3.3 |
|---|---|---|
| S1 Add food | Full, `--glass-sheet-full-bg` | Results list takes the scoped well and divider. The keyboard rule already exists (`today.css:497-508`). **Check:** Add food passes no `tall`, so `.is-tall` may not be on it and the keyboard rule's selector may never match. Engineer, verify |
| S2 Scanner | **Stays** | Camera chrome is a deliberate literal (design-system "Deliberate literals") and was ruled out of scope in the Add food verdict |
| S3 Saved meals | Full | When it stacks on S1, it has its own scrim over S1 |
| S4 Copy day | Half | `.copy-row` dividers use the scoped border. The footer appears with a selection (shipped) |
| S5 / S6 / S7 | Half | The `danger` Delete keeps its neutral rest and red press (D3). The ghost Cancel takes `--glass-sheet-fill-2` |
| S8 Photos | Half | Slot tiles stay opaque (controls) |
| S8a, S9 ActionSheet | Half | `.sheet-action:active` → `--glass-sheet-fill-2`. The Cancel row's hairline uses the scoped border. Icons go `--color-faint` → `--color-muted`. Title stays muted xs (6.19 / 5.84). Destructive stays `--color-error` (5.08 / 5.02). **Placement stays bottom-anchored on the phone** (D1) |
| S8b Photo viewer | **Stage stays solid black** (content). Arrows become **clear glass over media** | `.pp-view-arrow`: add `backdrop-filter: var(--glass-blur)` plus the literal `-webkit-` line. Keep `rgba(30,30,30,.72)` as the dimming layer (white glyph worst 6.58:1). Disabled stays `opacity .3` on the arrow itself. Close (`.pp-view-close`) sits on the black bar, where a blur would sample black: **no change** |
| S8c, S10 ConfirmDialog | Alert | `role="alertdialog"` unchanged. Message stays muted (6.19 / 5.84) |
| S11 WheelSelect | Half | The 7% band already works on glass. The Done button is primary (rank 1, one per panel) |
| S12 Notifications | Half | Row hover and press use `--glass-sheet-fill-2`. **The resting row background must be the same rgb at alpha 0, not `transparent`** (the D2 transparent-smear rule) |
| S13 Date picker | **Stays** | OS UI |
| S14 Pages | **Stay** | Not overlays. Glass is Today-only, and the attribute drops when Today unmounts (`useGlassMaterial`) |
| **S15 Status-bar scroll edge (new, A8)** | Phone with `env(safe-area-inset-top) > 0`, glass only | `position: fixed; top: 0; left: 0; right: 0; height: calc(env(safe-area-inset-top, 0px) + var(--space-16)); z-index: 95; pointer-events: none;` `backdrop-filter: blur(12px) saturate(180%)` (plus the literal `-webkit-` line), **no fill**, and `mask-image: linear-gradient(#000 calc(100% - var(--space-16)), transparent)` (`-webkit-mask-image` too). Over the still ambient layer, a blur changes nothing visible (1.4/255, B4), so **it is invisible at rest** and only smears content into a tone as it scrolls under the status glyphs. This is Apple's "soft" scroll edge. F8 holds: the fade is a mask, not a painted gradient. It is not a sixth gradient use. Portalled to body like the ambient layer, mounted with it |

### 3.5 What "originates from its source" means here

- **Bottom sheets (S1 to S8, S11, S12) rise from the bottom edge.** That is the iPhone convention for sheets, and the skill's "originate from source" rule is about popovers and action sheets.
- **S9 ActionSheet stays bottom-anchored in this pass** (D1):
  - thumb reach was a shipped decision (`ActionSheet.jsx` header comment);
  - a held row can be anywhere on screen;
  - moving where the actions appear changes muscle memory, which is past "look only".
- **Source morph from the pinned glass buttons (S1 from Log food, S3 from Saved meals) and the photo viewer zooming from its slot (S8b): founder decision D2.**

### 3.6 Animation

**The structural rule (fixes A10). The overlay DOM becomes:**

```
<div class="sheet-layer">                 fixed, inset 0, z 4000; no opacity, no filter, no transform: never a backdrop root
  <div class="sheet-scrim" />             fixed, inset 0; fill only; animates its OWN opacity
  <div class="sheet-panel" role="dialog">  glass; animates its OWN transform (+ opacity on tiles)
</div>
```

- The backdrop click moves to `.sheet-scrim`.
- The same skeleton serves Modal (sheet and centred), ActionSheet, ConfirmDialog and the NotificationCenter sheet.
- The solid fallback uses the same DOM. Only the material differs.
- **Never animate `opacity`, `filter`, `mask` or `clip-path` on any ancestor of a glass element. Never animate the blur radius.**

**Timings.** Shipped values are kept unless noted. Curves are tokens: `--ease-glide` = `cubic-bezier(0.32,0.72,0,1)`.

| Surface | In | Out | Reduced motion (`prefers-reduced-motion` or `data-motion="reduced"`) |
|---|---|---|---|
| Scrim | opacity 0→1, 220 ms ease-out (shipped) | 1→0, 200 ms ease-in (shipped) | opacity 180 ms in / 150 ms out |
| Phone half sheet (floating) | `translateY(calc(100% + var(--sheet-offset)))` → 0, 320 ms `--ease-glide`. **New:** the travel includes the offset, so it starts fully off-screen and lands on the inset | → that same off-screen transform, 200 ms `cubic-bezier(0.4,0,1,1)` (shipped curve) | **No translate.** Panel opacity 0→1 180 ms ease-out; out 150 ms ease-in. The blur stays static: nothing animates into or out of blur |
| Phone full-height sheet | `translateY(100%)` → 0, 320 ms glide (shipped) | 200 ms (shipped) | As above |
| Tile (≥601) | opacity 0→1 + `scale(.96)`→1, 240 ms glide (shipped `sheet-pop-in`) | opacity→0 + `scale(.97)`, 180 ms ease-in (shipped) | Opacity only, 180 / 150 |
| **ConfirmDialog (new)** | As the tile, at every width | As the tile | Opacity only |
| Photo viewer | 160 ms fade (shipped) | none today (unmounts) → **add** a 150 ms fade-out | Same fades (already opacity-only) |
| Status-bar edge | none (static) | none | none |

**Implementation notes:**
- **Exit timing:** `usePresence` / `EXIT_MS` stay at 200. ConfirmDialog gets `usePresence` like Modal.
- **The reduced-motion fades need a scoped exception to the global zeroing rule** (`index.css:2053-2070`). For example: `:root:not([data-motion="full"]) .sheet-panel { animation: sheet-fade-in 180ms ease-out both !important; }` inside the media query, plus the matching `[data-motion="reduced"]` copy.
  - At (0,3,0) it outranks the global (0,2,0).
  - `data-motion="full"` must still win.
- **Performance gate (web.md §8):** only the moving panel re-samples its backdrop during a rise. The island, the pins and the scroll edge are static under the scrim.
  - Profile S1 (the largest panel, 390×776) rising on the oldest supported iPhone simulator and on a mid-range Android.
  - **If the rise drops below ~50 fps,** full-height sheets keep `--glass-sheet-full-bg` and lose only their `backdrop-filter`. At 94% that is a 6% unblurred show-through: ghost ≤1.07:1, invisible.
  - Half sheets keep the blur either way.

---

## 4. What stays as is, and why

- **The island:** shape, size, tabs and selector (founder rule). Only its material fallback line changes (A4).
- **Glass cards with no `backdrop-filter`, and the ambient layer:** measured in B4; a blur would add cost for 1.4/255.
- **The pinned pair and the select bar:** correct uses; engineering owns their fixes.
- **The desktop top bar stays solid:** frosting it bled content and trapped the menu backdrop (`index.css:1732`).
- **The scanner and the photo viewer's black stage:** content and camera, not chrome.
- **The native date picker:** OS UI.
- **Every sheet's content, layout, fields, buttons, copy and behaviour:** look only. Nothing added, nothing removed.
- **ActionSheet placement on the phone:** D1.
- **Rejected while designing, with reasons:**
  - **A two-tone panel**: a more translucent "glass header" at .72 with a .90 body. The title would pass at .72 (6.46 / 8.69), but in light the header band composites about 17 levels greyer than the body, which reads as a tinted header bar. Apple's sheets are one material.
  - **A grabber:** it promises drag-to-dismiss, which these sheets don't have. Adding the gesture is a feature.
  - **Stacked sheets receding** (the lower sheet scaling to .96): it would move the form the reader is filling in every time a wheel picker opens.
  - **SVG `url()` refraction:** web.md §5. Chromium only, and it crashes the WebKit GPU process. Never shipped to iOS.

---

## 5. Decisions only the founder can make

| # | Decision | Options | My recommendation |
|---|---|---|---|
| D1 | **Where the long-press menu appears** (S9, S8a) | (a) Bottom-anchored glass sheet as now, newly glass, floating and inset. (b) iOS 26 style: a glass menu anchored to the held row or "…" button, growing from it | **(a)**. Thumb reach was a shipped decision, and a menu near the finger covers the row it acts on. (b) changes where actions are, which is beyond look-only. Revisit with the Progress or Coach templates if you want it app-wide |
| D2 | **Source morph animations**: Log food → Add food and Saved meals → Saved meals grow out of the pinned glass pill (iOS 26 zoom transition, about 380 ms glide, content fading in from 40%); photo viewer zooms from its slot | (a) Yes, gated on the §3.6 perf check. (b) No: everything rises or fades as specced | **(a) for the two pinned buttons and the photo viewer**, behind the perf gate. It is the signature Liquid Glass motion and the most visible way to deliver "the animation too". Everything else uses the plain rise. Under reduced motion it is a fade. If the perf gate fails, it falls back to the rise automatically |
| D3 | **How see-through the sheets are** | (a) 10% show-through half / 6% full, every shipped text colour kept (all ≥4.5:1). (b) 20% show-through, which needs sheet-only text retunes: dark muted `#bdbdbd`, error `#fca5a5`, primary `#4ade80`; light muted `#45494e`, error `#991b1b`, primary and success `#14532d`, warning `#78350f`. All of these then pass (5.0 to 5.7), but the brand green inside sheets stops matching the page and the page behind ghosts at 1.26 to 1.35:1 | **(a)**. It matches how Apple's own sheets look (mostly opaque, glassy at the edge and in the tint), and keeps one green. I will not sign 20% without (b)'s retunes |

Not founder decisions; I own these and they are recorded above:
- the scrim values;
- the 24 px radius;
- the status-bar scroll edge;
- ConfirmDialog getting motion;
- the reduced-motion fades.

---

## 6. Size budget and QA matrix

### 6.1 Size budget

| Surface | 320×568 | 390×844 | 768×1024 | 1280×800 |
|---|---|---|---|---|
| Floating half sheet | w 296, max h 483 − offset | w 366, max h 717 − offset | tile, instance `maxWidth` (420 to 520) | same |
| Full-height sheet | w 320, h 92dvh = 523 | w 390, h 776 | tile, 520, `max-height` 85dvh | same |
| ActionSheet (3 actions + title + Cancel) | w 296, ≈ 248 h | w 366, ≈ 248 h | tile 380 | tile 380 |
| ConfirmDialog | w 288 (16 margins), padding 16 | w 358 | 380 | 380 |
| Radius | 24 everywhere (full sheets: top corners only) | | | |
| Bottom offset (floating) | `--sheet-offset`: 8 px with no home indicator, 32 px on a 34 px safe area | | n/a | n/a |
| Status-bar edge | safe-top + 16 (0 + 16 → **not rendered** when safe-top is 0) | 47/59 + 16 on notched phones | not rendered | not rendered |
| Panel budget (blur layers alive at once) | Two sheet panels + island + pins + edge, never more | | | |

No sheet grows or shrinks against what ships, except:
- floating sheets lose 24 px of width and gain the bottom offset;
- ConfirmDialog padding goes 20 → 16.
- **Recheck at 320:** Copy day's footer label and Measurements' "Update" footer must still fit in 296 − 40 = 256 px of footer width. Measurements' "Cancel + Update" measured 182 px at full width, so it fits.

### 6.2 Matrix the QA pass must screenshot

**Axes:**

| Axis | Values |
|---|---|
| Width | 320×568, 390×844, 768×1024, 1280×800 |
| Theme | light, dark |
| Material | glass; solid fallback (emulate `prefers-contrast: more`) |
| Data | none, one, many (per surface below) |
| Page behind | scrolled to top (green peak behind the sheet) and mid-page (pink wash). Plus one "dense text" fixture: many logged foods, so text sits under the panel |
| Motion | full (rest + a mid-animation frame at ~50%) · reduced (mid-fade frame) |

**States per surface** (each at every width × theme, glass; solid at 390 and 1280 only):

| Surface | States |
|---|---|
| S1 Add food | empty · results (many) · barcode not found (error) · editing (one) · keyboard up (phone) · saving · stacked S3 on top · stacked S11 on top |
| S3 Saved meals | none (empty line) · one · many scrolled to the bottom · rename in place · "Log to" picker · coach suggestions group |
| S4 Copy day | no entries · many · some selected (footer shown) · copying |
| S5 Workout | new · edit · S11 stacked · keyboard up |
| S6 Steps / Weight | new · existing (Delete shown) · imported source line · keyboard up |
| S7 Measurements | empty · edit · unit switched |
| S8 Photos (+ S8a, S8b, S8c) | no photos · some · load error · menu open · viewer (bright photo, arrows over it) · delete confirm |
| S9 ActionSheet | food row · meal row (3 actions) · session · measurements · destructive pressed |
| S10 ConfirmDialog | notice (one button) · confirm · danger confirm |
| S11 Wheel | over S1, over S5, at first/last option |
| S12 Notifications | none · one · many scrolled |
| Status-bar edge | at rest (prove it is invisible) · text scrolled under the glyphs (native and standalone PWA only, safe-top > 0, so the iOS sim) |

**Each glass cell records:**
1. the screenshot;
2. the sampled panel composite;
3. the worst muted, error and primary text ratio found on that screen;
4. the field well against the panel (well must be darker);
5. for motion cells, whether the panel's blur is present mid-animation (the A10 regression check).

**Each fallback cell** must be pixel-identical in material to `main`, except for the DOM-only scrim split.

**Also check:**
- **Accessibility:**
  - focus order is unchanged: the focus trap, Esc closes the top overlay only, and focus returns to the opener;
  - VoiceOver reads the same dialog names;
  - forced colours (Windows Chromium) turns every panel into `Canvas` with a `CanvasText` border (engineering's rule must cover `.sheet-panel`, ConfirmDialog and `.pp-view-arrow`).
- **Performance:**
  - the S1 rise on the oldest iOS sim and on a mid Android (Chrome DevTools 4× CPU), with fps noted;
  - two stacked panels (S11 over S5) with no dropped frames on close.
- **iOS 15 sim (if one is available):** the island is still opaque (A4), sheets fall back cleanly, and the ambient layer shows flat (A20).

Screenshot runs go to a Sonnet IC against the running branch, the way `qa.mjs` did for the today-template. iPhone checks are added to the end-of-work real-phone list, not asked for mid-work.

---

## Doc changes on approval (designer-owned, not made yet)

- `docs/design-system.md`:
  - **B4 rule 4** is rewritten from "Sheets stay SOLID" to "Sheets are one glass panel at the §3.2 floors; dim-only scrim; the scrim is a sibling, never the panel's parent".
  - **"What IS wanted"**: "a frosted panel inside a sheet is still rejected" stays true; the sheet is the panel.
  - The **glass token table** gains §3.2's tokens.
  - The **radius section** gains `--radius-sheet` 24 (and records island 22) as floating chrome.
- `docs/features/today-template/design-verdict.md`: a pointer from "Sheets: stay solid" to this file.

Skills used: gardnr-design (`docs/design-system.md`) and liquid-glass (SKILL, web.md, design-rules.md). Contrast computed with my own script (WCAG relative luminance). No app was started.

---

## Founder decisions (2026-12-13)

- **D1 — long-press menu:** stays a bottom sheet (now glass, floating, inset). Not anchored to the row.
- **D2 — zoom transition:** YES for Add food (from Log food), Saved meals (from Saved meals) and the photo viewer (from its slot), gated on the frame-rate check; automatic fallback to the normal rise; fade under Reduce Motion.
- **D3 — sheet translucency:** 10% (6% full-height). Every shipped text token unchanged inside sheets.
