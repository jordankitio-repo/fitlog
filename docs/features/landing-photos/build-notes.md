# Landing photos: build notes (engineer, 2026-12-05)

## Round 3 (design review F1 + F2)

Skills used: `gardnr-design` (design-system.md; landing is always dark, outside
tokenization), `image` (re-crop and web size). No layout or copy change.

### F1: press photo phone crop (fixed, commit 56ac37c)
- `public/landing/bg-press-tall.webp` re-cut (800x1400, 12.1 KB, was 19.1 KB). Same
  source (Rodrigo Rodrigues / WOLF ART, Unsplash 4E26mni4-iA), same recipe (mirrored,
  target 64, HI 150, mean RGB 58/62/60).
- The original is portrait with the bar at its very top, so no plain crop can put the
  lift in the lower half. `tone.py` got an optional 9th arg `PLACE=Y0:Y1:TOP`: take
  source rows Y0..Y1 (full width), scale to the output width, place TOP px down over a
  heavily blurred, dimmed (0.55) copy of the same band, feathered top and bottom
  (smoothstep over 22% of the band). Default behaviour unchanged.
  Command: `tone.py orig-b-overhead-4E26mni4-iA.jpg bg-press-tall.webp 0 0 1 64 800x1400 150 0:0.53:530`
  (copy at `candidates/r2/toned-b-overhead-tall-r3.webp`, untracked like the rest of candidates/).
- Result: plates and bar from ~0.40 of the file, hands ~0.55, face ~0.66, frame ends at
  the chest (~0.81); below and above is blurred gym. Inside the press box, feature 03's
  card ends at 0.57 (768) / 0.47 (390) / 0.46 (375) and More runs 0.51-0.95, so the
  bar, hands and face now sit behind "More in Gardnr" at 768 and below (`r3-press-768/390/375.png`).
  No waist, shorts or hips anywhere in the file.
- Under the 20 KB floor of plan §4a, like coach-tall (11 KB): the upper and lower thirds
  are blur, which compresses to almost nothing.
- Desktop `bg-press.webp` untouched.
- CSS credits comment notes the lower-half placement (`landing.css` sources block).

Press section, worst text contrast after the swap (plan §5 method: text hidden, brightest
background pixel per text box, mocks excluded):

| 375 | 390 | 768 | 1280 | 1512 | 1920 |
|---|---|---|---|---|---|
| 5.93 ("See why") | 6.01 ("See why") | 6.07 ("Spot") | 5.94 | 5.75 | 5.94 |

All >= 4.5:1. The desktop numbers match round 2 exactly (same file), which also checks
that this run's method matches the earlier one.

### F2: screenshot matrix (complete)
`screenshots/r3-*` (gitignored, local), `npm run build` + `vite preview --port 5318`
(stopped afterwards), Chromium 1x, dark:
- Full page, reduced motion on: `r3-full-{1920,1512,1280,768,390,375}.png`
- Hero, coach and press crops (each photo's ::before box, both fades included), reduced
  motion on: `r3-{hero,coach,press}-{1920,1512,1280,768,390,375}.png`
- Reduced motion **off** (page scrolled through so the animations run, then shot):
  `r3-full-{1512,390}-motion.png`, `r3-{hero,coach,press}-{1512,390}-motion.png`
- The r2-* shots stay for the record; `r2-press-768/390.png` and `r2-full-390.png` show
  the old crop.

Photo boxes re-measured in the same run: identical to the round-2 table (hero 1,260 /
coach 1,177 / press 1,200 at 1512; 1,262 / 1,533 / 1,283 at 390; 1,239 / 1,533 / 1,272
at 375; 1,132 / 1,434 / 1,422 at 768).

Bleed (mean luminance of the side margin, x 0-10 at phones, 0-14 at 768, 0-40 desktop,
nav and footer excluded, of 255): largest row-to-row step / largest 16-row step:
1920 0.82 / 2.9, 1512 0.70 / 4.78, 1512 motion 1.0 / 4.78, 1280 0.70 / 4.03,
768 1.79 / 9.0, 390 2.0 / 10.1, 390 motion 2.1 / 9.9, 375 2.4 / 7.9. No one-row jump
anywhere (the footer's own hairline is excluded). Looked at 2.2x-brightened full pages
at 375, 768 and 1280 and 2.5x-brightened hero/coach/press crops: no line, band or seam
at the start, end or sides of any photo.

### Tests and build (after the fix)
- `npm test -- --run`: `Test Files  74 passed (74)`, `Tests  1060 passed | 2 skipped (1062)`.
- `npm run build`: passes (`precache  83 entries (2475.01 KiB)`).

### Go-live checklist (from plan.md §8)
- [ ] Design review matrix 375 / 768 / 1280 / 1512 / 1920, dark only, reduced motion on and off (shots now all exist: `r3-*`).
- [ ] Every photo box within ±15% of plan.md §2 (engineer measured: yes, unchanged).
- [ ] No seam on a full-height screenshot, numbers in the §4b ranges (engineer: none seen, numbers above).
- [ ] Every text node in all five photo sections ≥ 4.5:1 (engineer measured: yes; press re-measured above).
- [ ] Features 01-02 and both #switch phones have no photo behind them.
- [ ] Only one of each `-tall` / desktop pair downloads per device (unchanged).
- [ ] No `bg-cook` / `bg-walk` file or credit left (unchanged: none).
- [ ] Founder says go live. Nothing pushed, merged or deployed.


## Round 2 (gym photos, tall span, soft bleed)

Skills used: `gardnr-design` (docs/design-system.md: the landing is always dark and
outside tokenization), `image` (via the designer's sourcing and `tone.py`; the toned
files are the designer's, copied as-is). `frontend-design` not loaded: no new visual
direction, only the plan's photo treatment.

### What was built
- **Removed** the rejected round-1 photos: `public/landing/bg-cook.webp`,
  `bg-walk.webp`, their two credit lines, the `.lp-photo-cook` / `.lp-photo-walk`
  rules and their 1040 / 768 overrides. No `bg-cook` / `bg-walk` reference is left
  in `src/` or `public/`.
- **Photo A `coach`** (Vitaly Gariev, Unsplash, https://unsplash.com/photos/rD0poLlu57M):
  a trainer watching a woman lift. One wrapper `.lp-photo.lp-photo-coach` holds
  `#how` and a new `<section id="features" class="lp-features-intro">` (eyebrow + h2),
  so the photo runs from the top of #how to the end of "What changes". The h2's gap
  moved into the intro's bottom padding so the box ends at feature 01's row.
- **Photo B `press`** (Rodrigo Rodrigues / WOLF ART, Unsplash,
  https://unsplash.com/photos/4E26mni4-iA): a woman pressing a barbell overhead,
  mirrored. `.lp-features-body` renders features 01-02, then `.lp-photo.lp-photo-press`
  holds feature 03 and More in Gardnr; `::before { top: -60px }` starts the fade in the
  gap above feature 03 and the wrapper takes the section's bottom padding so the photo
  runs to the top of #switch.
- **Phone crops:** at <= 768 px both swap to the 4:7 `-tall` files; each device
  requests only one file of each pair (checked from network requests at every width).
- **The bleed, all five photos:** the shared `.lp-photo::before` mask is now the plan's
  §4b smoothstep vertical fade (40% each end) intersected with a soft side falloff
  (25% at the viewport edge), so no photo has a visible top, bottom or side edge.
  The hero runner gets the same, softer mask.
- **Contrast:** `.lp-photo { --lp-muted: #959a97 }`, scoped to photo sections.
- Feature rows render through a small `FeatureRow` component (the same markup as
  before) so feature 03 can sit in the photo wrapper.

### Files touched
- `src/pages/Landing.jsx` (structure + `FeatureRow`)
- `src/pages/landing.css` (photo block, credits, `--lp-muted-base`, breakpoints)
- `public/landing/bg-coach.webp` 21.7 KB (1600x1200), `bg-coach-tall.webp` 11.2 KB
  (800x1400), `bg-press.webp` 24.8 KB (1600x1200), `bg-press-tall.webp` 19.1 KB (800x1400)
- removed `public/landing/bg-cook.webp`, `public/landing/bg-walk.webp`
- this file (screenshots in `screenshots/r2-*` are gitignored, local only)

### Measured (npm run build + vite preview :5318, Chromium, reduced motion; preview stopped)

Photo boxes (::before, px), against the hero's 1,260 at 1512 and 1,262 at 390:

| Width | Hero | A coach | B press | Plan A / B | Plain gaps hero-A / A-B / B-founding |
|---|---|---|---|---|---|
| 1920 | 1,260 | 1,177 | 1,200 | 1,329 / 1,165 | 560 / 1,100 / 1,178 |
| 1512 | 1,260 | 1,177 | 1,200 | 1,329 / 1,165 | 560 / 1,100 / 1,178 |
| 1280 | 1,259 | 1,175 | 1,200 | 1,327 / 1,165 | 560 / 1,100 / 1,178 |
| 768 | 1,132 | 1,434 | 1,421 | 1,552 / 1,482 | 837 / 1,287 / 1,557 |
| 390 | 1,262 | 1,533 | 1,283 | 1,651 / 1,343 | 951 / 1,290 / 1,608 |
| 375 | 1,239 | 1,532 | 1,272 | 1,651 / 1,332 | 951 / 1,328 / 1,608 |

Every box is within the review's ±15% of plan.md §2 (A is the furthest, -11% at 1512).
A at 1512 is 93% of the hero; B is 95%. No two photos touch.

Worst text contrast in each photo section (plan.md §5 method: text hidden, brightest
background pixel in each text box; product surfaces and screen-reader-only text excluded):

| Width | Hero | A coach | B press | Founding | Final |
|---|---|---|---|---|---|
| 1920 | 4.53 | 6.20 | 5.94 | 6.54 | 5.34 |
| 1512 | 4.53 | 6.67 | 5.75 | 6.54 | 5.43 |
| 1280 | 4.55 | 6.67 | 5.94 | 6.31 | 5.43 |
| 768 | 4.75 | 6.62 | 6.42 | 6.54 | 5.41 |
| 390 | 4.62 | 6.57 | 6.15 | 6.54 | 5.95 |
| 375 | 4.55 | 6.58 | 6.14 | 6.54 | 5.95 |

All ≥ 4.5:1. The hero trust line was 3.40 at 1512 before this change.

Bleed (mean luminance of the side margin on the full-page shot, nav and footer excluded,
of 255): largest row-to-row step 0.97 (1920), 0.78 (1512, 1280), 1.83 (768), 2.33 (390);
largest step over 16 rows 4.06 / 5.47 / 6.03 / 9.33 / 10.67. On desktop that is a
gradient, never a line. On phones the 16-row figure comes from detail inside the coach
photo (a dark object under the phone mock at y≈3,157 at 390), not a mask edge; the
only one-row step on phones is the footer's own existing 1 px hairline. By eye on the
full-height shots no line, band or seam shows at any width.

### Tests and build
- `npm test -- --run`: `Test Files  74 passed (74)`, `Tests  1060 passed | 2 skipped (1062)`.
  No test failed then passed on rerun (single run, all green).
- `npm run build`: passes (`precache  83 entries (2475.01 KiB)`).
- `npx eslint src/pages/Landing.jsx`: clean.

### Screenshots (`screenshots/`, 1x, reduced motion)
- Full page: `r2-full-1920.png`, `r2-full-1512.png`, `r2-full-390.png`
- Photo A with both fades: `r2-coach-{1920,1512,1280,768,390}.png`
- Photo B with both fades: `r2-press-{1920,1512,1280,768,390}.png`

### Deviations from plan.md
1. **Muted token reset on product surfaces.** The plan scopes `--lp-muted: #959a97` to
   `.lp-photo`, which would also lighten muted text inside the mocks on the photo
   (the #how phone, feature 03's grid). Those are drawn from the real app, so I reset
   it there: `.lp-photo :is(.lp-frame, .lp-dev) { --lp-muted: var(--lp-muted-base) }`,
   with `--lp-muted-base: #7f8481` added on `.lp`. Page text over the photo, including
   the destination cues under the #how cards, still gets the lighter value.
2. **A is shorter than mocked:** 1,177 vs 1,329 at 1512 (-11%), 1,533 vs 1,651 at 390
   (-7%), because the box now ends exactly at feature 01's row with the h2's 48 px gap
   as padding (32 px on phones). Within the review's ±15%; no visual gap shows.
3. The 1040 / 768 breakpoint `.lp-section` padding would have overridden the intro and
   body padding, so those two rules are `.lp-section.lp-features-intro` /
   `.lp-section.lp-features-body`.
4. Architect's open question (splitting #features): built as the plan's §6.4 proposal;
   `#features` stays the nav anchor and still lands on "What changes".

### Go-live checklist (from plan.md §8)
- [ ] Design review matrix 375 / 768 / 1280 / 1512 / 1920, dark only, reduced motion on and off.
- [ ] Every photo box within ±15% of plan.md §2 (engineer measured: yes, table above).
- [ ] No seam on a full-height screenshot, numbers in the §4b ranges.
- [ ] Every text node in all five photo sections ≥ 4.5:1 (engineer measured: yes).
- [ ] Features 01-02 and both #switch phones have no photo behind them.
- [ ] Only one of each `-tall` / desktop pair downloads per device (engineer measured: yes).
- [ ] No `bg-cook` / `bg-walk` file or credit left (engineer checked: none).
- [ ] Founder says go live. Nothing pushed, merged or deployed.

# Round 1 (superseded: stove and forest photos, rejected by the founder 2026-12-05)

Built from `plan.md` (designer). Skills: `gardnr-design` (docs/design-system.md:
the landing is always dark and outside tokenization), `frontend-design` and
`image` (the toning recipe was already applied by the designer; the shipped files
are the toned candidates byte for byte).

## What was built
- Photo A (meals, steaming pots) behind the #features intro: eyebrow "What
  changes" and the h2, wrapped in `div.lp-photo.lp-photo-cook`.
- Photo B (a walk, misty forest path) behind "More in Gardnr": h3 and the three
  rows, wrapped in `div.lp-photo.lp-photo-walk`.
- Both reuse the existing `.lp-photo::before` (full-bleed, 0.24 opacity, long
  mask). No new mechanism, no copy changes.
- Page order now: hero **P** · pain · #how · **A** · three shots · **B** · #switch ·
  founding **P** · faq · final **P**. No two photos touch.

## Files touched
- `public/landing/bg-cook.webp` (new, 22,446 B, 1600x900) from `candidates/toned-meal-steam.webp`
- `public/landing/bg-walk.webp` (new, 78,442 B, 1600x900) from `candidates/toned-walk-forest.webp`
- `src/pages/Landing.jsx`: two wrapper divs (+10/-5 lines)
- `src/pages/landing.css`: +22/-3 lines (two photo classes, two responsive
  overrides, sources comment and the alternation sentence)

## Measured (vite preview :5316, reduced motion, stopped afterwards)
| width | scrollWidth | A (cook) | .lp-features top | B (walk) | feature 03 bottom |
|---|---|---|---|---|---|
| 1512 | 1512 | 2801-3209 | 3209 | 4832-5474 | 4752 |
| 1280 | 1280 | 2799-3206 | 3206 | 4829-5471 | 4749 |
| 768 | 768 | 3361-3637 | 3637 | 5793-6405 | 5737 |
| 390 | 390 | 3638-3980 | 3980 | 5928-6613 | 5872 |
| 375 | 375 | 3615-3956 | 3956 | 5930-6616 | 5874 |

- A's bottom edge equals `.lp-features`' top at every width (mask is 0 there), so
  no photo pixel sits behind feature 01's shot. B starts 56-80 px below feature
  03's grid and ends at #switch's top edge, above its animation.
- No horizontal scroll at 375 or 390.
- Computed `::before` backgrounds in order: runner, cook, walk, ropes, deadlift.
- CSS backgrounds only: no layout shift, no preload, fetched when painted.

## Tests and build
- `npm test -- --run`: Test Files 74 passed (74); Tests 1060 passed | 2 skipped (1062). No flaky reruns.
- `npx eslint src/pages/Landing.jsx`: clean.
- `npm run build`: passed (PWA precache 83 entries, 2474.09 KiB).

## Screenshots (`screenshots/`)
Full matrix, dark only (the landing is always dark), reduced motion, from
`npm run build` + `vite preview --port 5316` (stopped afterwards):

| width | meals close-up | walk close-up | full page |
|---|---|---|---|
| 1512 | `cook-1512.png` | `walk-1512.png` | `full-1512.png` |
| 1280 | `cook-1280.png` | `walk-1280.png` | `full-1280.png` |
| 768 | `cook-768.png` | `walk-768.png` | `full-768.png` |
| 390 | `cook-390.png` | `walk-390.png` | `full-390.png` |
| 375 | `cook-375.png` | `walk-375.png` | `full-375.png` |

The 1280, 768 and 375 shots were added in round 2 (design review asked for
them). No code change was needed: the measurements above were re-taken in the
same run and match round 1 exactly, plus the new 1280 row. At 1280, A again ends
exactly at `.lp-features`' top, B starts 80 px below feature 03, and there is no
horizontal scroll. The folder is gitignored, so none of these are committed.

Round 2 re-run: `npm test -- --run`: Test Files 74 passed (74); Tests 1060 passed | 2 skipped (1062).
`npm run build`: passed (PWA precache 83 entries, 2474.09 KiB).

## Deviations from plan.md
1. **A: h2 bottom margin set to 0 inside the wrapper.** Otherwise the h2's 48 px
   (32 at phone) margin stacks on the 130 px padding and pushes feature 01 further
   down. The wrapper's padding alone sets the gap, and the bottom edge stays at
   `.lp-features`' top as the plan requires.
2. **A at ≤768: `margin-top: -60px`, not -72.** The section's top padding is 60 px
   at phone width (72 only at 769-1040, where -72 is used), and the plan's rule is
   "no more negative than the section's own top padding".
3. **B: negative bottom margin equal to the section's bottom padding** (-80 / -72 /
   -60), so the faded tail runs to the section's end instead of adding 80 px of
   empty space after its 150 px padding. The next thing below is #switch's
   heading text (its own 80 px top padding), not its animation, so the plan's
   clean-edge concern for A does not apply here; measured above.

## Go-live checklist (from plan.md)
- [ ] Design review matrix 375 / 768 / 1280 / 1512, dark only. (Screenshots now exist at every width; designer sign-off pending.)
- [ ] Feature 01 shot and the #how and #switch phones have no photo pixels behind them.
- [ ] h2 and row text stay readable over the photo (compare with the founding block).
- [ ] Same with `prefers-reduced-motion` on (photos are static; nothing should change).
- [ ] Founder says go live. Nothing pushed, merged or deployed.
