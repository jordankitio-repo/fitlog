# Coach tab templates: shared contract (every design agent reads this first)

## What we are making
Design templates for the CLIENT's **Coach** tab (`/coach`, `src/pages/Coach.jsx`) in the Gardnr app,
and for every page/sheet its buttons open. Every screen is drawn twice: **dark** and **light**.
Figma is unavailable (plan limit), so the templates are static HTML fragments that a build script
turns into a Claude Design canvas (`.dc.html` artboards). The founder reviews the canvas, then the team.

Code lives in the worktree `/private/tmp/claude-501/s/866547348080/scratchpad/coach-template`
(branch `feat/coach-template`). READ code there, never in `/Users/jordankitio/fitlog`. Do not commit, push, or
touch any other folder except the canvas folder below and `docs/features/coach-template/` in the worktree.

## Scope rules (founder's standing rules: breaking one fails the frame)
1. **Look only.** Every feature, control, conditional row and string the shipped page renders stays; nothing new
   is added, nothing removed or reshaped. Copy is the SHIPPED copy, word for word (see `inventory.md`).
   Feature ideas go in a "backlog ideas" list in your hand-back, never into a frame.
2. **The bottom island is drawn exactly as shipped** (iOS-26-style capsule tab bar, green tinted glass lens on the
   active tab, 42px lens, radius 21; see `docs/features/island-glass/design-spec.md`, `src/components/NavBar.jsx`,
   `.gnav-bottom` CSS). Client tabs: Progress, Today, Coach (Coach active here, may carry an unread count).
   Never restyle it.
   **[Superseded 2026-12-14: the island has FOUR tabs as shipped: Progress, Today, Coach, Profile. The Coach
   badge = unread messages + unread reports; opening the thread clears messages only, so on this tab it equals
   the unread report cards drawn.]**
3. **No slim phone top bar.** The bell (and the user's own round avatar) sit in the page's title row, like the
   shipped Today and Progress pages (Progress: big title + date top-left, bell + big round avatar right).
   **[Superseded 2026-12-14 (rounds 3-5): the user's own avatar is NOT in the phone title row (Profile is in the
   island). The phone header = coach avatar + name + status, the bell (36 in a 44 hit area) and "All reports" on
   its own line; it floats over the thread with a soft scroll edge (README round 5).]**
4. **House look = the shipped Today/Progress glass**: ambient blurred backdrop, frosted glass cards,
   tinted see-through glass (founder prefers tinted glass you can see through over opaque tints), glass pills
   without strong selected borders, sentence-case labels. Use the real tokens from `src/index.css` and
   `src/styles/glass.css`, `src/pages/today.css`, `src/pages/progress.css`. Load the `gardnr-design` and
   `liquid-glass` skills first. `docs/design-system.md` is the system.
5. Status is plain coloured text, NEVER a pill with a dot. No auto-written interpretive sentences.
6. Brand: only the real logo (`public/logo-icon.svg`) if the brand appears at all; never a leaf/sprout stand-in.
7. **No device chrome**: no status bar, no Dynamic Island, no fake "9:41", no home indicator. The frame is just the
   screen (402×874, iPhone 18 Pro points, rounded corners 55px). Leave the top 54px as safe-area space.
8. Text contrast ≥ 4.5:1 in both modes (≥ 3:1 only for 24px+ text). Touch targets ≥ 44px.
9. Text-to-edge: in every box, the gap from text to each edge ≥ the box padding with the LONGEST real copy.

## Files (canvas folder: `/private/tmp/claude-501/s/866547348080/scratchpad/coach-canvas/`)
- **PHASE 2 RULE: never edit `kit/kit.css`, `build.mjs`, or another section's files.** Your section's CSS goes in
  `kit/section-<X>.css` (the build merges it into `kit/bundle.css`). If the kit itself needs a change, say so in
  your hand-back instead. Kit classes and helpers: `kit/snippets.html`, `tools/gen-a.mjs` (importable helpers:
  titleRow, island, pushHead, sheet, chip, …). Look at `preview/_sheet-A-dark.png` / `-light.png` for the look.
- `kit/kit.css`: the ONE shared stylesheet. Theme via a class on the screen root: `.t-dark` / `.t-light`
  define the CSS custom properties; everything else uses `var(--…)`. Only the kit owner (phase-1 designer) edits
  structural parts of it; phase-2 agents ADD rules only in a clearly marked block at the end named
  `/* === section <X> === */` with class names prefixed by their section letter (e.g. `.c-reader-…`).
- `kit/snippets.html`: copy-paste markup for the shared parts (screen shell + backdrop, title row with bell and
  avatar, island with Coach active, glass card, message bubbles, buttons, inline SVG icons). Copy these; do not
  redraw them differently.
- `screens/<SECTION>/<ID>.html`: ONE screen's inner markup (no html/head/body). Root element:
  `<div class="screen">…</div>`. The build adds the theme class and wraps it.
- `screens/<SECTION>/manifest.json`: `[{"id":"A4-thread","title":"Thread – typical","file":"A4-thread.html","w":402,"h":874,"note":"one line, optional"}]` in display order.
- `build.mjs`: builds `out/project/*.dc.html` (two per screen: `<ID>-dark.dc.html`, `<ID>-light.dc.html`),
  `out/project/canvas.json`, and `preview/<ID>-<mode>.html` + `preview/<ID>-<mode>.png` (Playwright, 2x).
  Run: `node build.mjs` (all) or `node build.mjs C` (one section's previews only).
- Section titles: A "Coach page – states", B "Photo request card – states", C "Reports list and report reader",
  D "Bell sheet and wider screens".

## Markup rules (the canvas format rejects anything else, silently)
- Valid XHTML-style markup: close every non-void element, quote every attribute, self-close nothing but void
  elements (`<img … />`, `<br />`, `<input … />` are fine).
- No `<script>`, no `{{` or `}}` anywhere, no `<iframe>`, no emoji, no external URLs, no `data:` URIs.
- Real elements: `<button type="button">`, `<a href="#">`, `<textarea>`/`<input>` with a `<label>` or `aria-label`.
- Icons: inline stroke SVG copied from the app's icon set (`src/components/ui` Icon / `public/icons.svg`), with
  `aria-hidden="true"`. Hyphenated SVG attributes as written (`stroke-width`).
- Images (coach photo, progress photos): no real pictures. Avatars = initials circles (the app's Avatar fallback).
  A progress/before-after photo = `<div data-picture-slot="" class="…">Before / after image</div>` with a size.
- Static: no state, no hover-only content. Draw the state you are showing.
- Classes from `kit.css` + your section's prefixed classes. Inline `style` is fine for one-off layout.

## Demo content (use the same people everywhere)
Client: Ava Lindqvist (initials AL). Coach: Jordan Reyes (initials JR, first name "Jordan").
Long-name stress case: "Maximilian Featherstonehaugh-Okonkwo". Dates around Mon Dec 14 2026.

## Hand-back (keep it short)
Which screens you drew (ids), anything in the shipped page you could not place, backlog ideas (if any), and the
path of one preview PNG per screen. Look at your own PNGs before handing back and fix clipping/overlap.
