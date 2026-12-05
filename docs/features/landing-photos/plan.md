# Landing photos: plan, round 2 (designer, 2026-12-05)

Round 1 (steaming pots behind "What changes", a misty forest walk behind "More in
Gardnr") was **rejected** by the founder on 2026-12-05:

- **Theme:** "that's not really a theme with what Gardnr is. I'm looking more for
  healthy person, something along the lines of growth in the gym."
- **Span:** "the pictures are just spanning horizontally and not really vertically,
  so there's a lot of empty black space. I like the span of the very first picture
  [the hero runner] … how long it is vertically, how much space it covers."
- **Bleed:** "these pictures should also bleed naturally in the page. They shouldn't
  have a hard stop. It should fade and bleed very nice."

Both round-1 photos go: `bg-cook.webp`, `bg-walk.webp`, their credits in
`landing.css`, and the `.lp-photo-cook` / `.lp-photo-walk` rules.

Skills used: `gardnr-design` (docs/design-system.md: the landing is always dark and
outside tokenization; no stand-in logo), `image` (stock sourcing, crop and webp
budget), `frontend-design` (marketing-surface photo treatment only).

## 1. The reference: what the hero photo covers (measured)

Measured on `npm run build` + `vite preview :5318` (stopped afterwards), Chromium.

| Width | Viewport h | Hero photo box | Share of viewport |
|---|---|---|---|
| 1512 | 982 | **1,260 px** (60 → 1320) | 1.28 screens |
| 1280 | 982 | 1,259 px | 1.28 |
| 768 | 844 | 1,132 px | 1.34 |
| 390 | 844 | **1,262 px** (116 → 1378) | 1.50 |
| 375 | 844 | 1,239 px | 1.47 |

So the target is roughly **1,100-1,300 px**, more than a full screen, at every width.
Round 1's two boxes were 408 and 643 px at 1512 (a third and a half of the hero).

## 2. Placements (2): each one spans a whole tall stretch

Page order today: **hero P** · pain band · #how (flow A) · #features (intro, three
feature rows, More in Gardnr) · #switch (flow B) · **founding P** · faq · **final P**.

The pain band touches the hero and #switch touches founding, so neither can carry a
photo. #how and #features touch each other, so "whole #how + whole #features" would
be one 3,600 px photo block. The split that keeps a plain stretch between every pair
of photos:

| # | Name | Spans | 1512 | 390 | vs hero (1512 / 390) |
|---|---|---|---|---|---|
| A | `coach` | top of #how → end of the #features intro ("What changes" h2) | **1,329 px** | **1,651 px** | 105% / 131% |
| B | `press` | 60 px above feature 03 → top of #switch (feature 03 + More in Gardnr) | **1,165 px** | **1,343 px** | 92% / 106% |

Other widths: A is 1,327 (1280), 1,552 (768), 1,651 (375); B is 1,165 (1280),
1,482 (768), 1,332 (375).

Rhythm at 1512, with no two photos touching:
**hero P 1,260** · plain 560 (pain band) · **A 1,329** · plain 1,100 (features 01-02)
· **B 1,165** · plain 1,179 (#switch) · **founding P** · faq · **final P**.
At 390 the plain gaps are 951, 1,290 and 1,608 px.

The product surfaces stay on their own solid dark cards on top of the photo, as the
hero's product image does over the runner. The #how phone, the destination cards
and feature 03's grid all sit in `.lp-frame` / `.lp-dev` surfaces with opaque
backgrounds. Features 01 and 02 and both #switch phones have no photo behind them.

Rejected placements: the pain band (touches the hero photo); #switch (touches the
founding photo); all of #features in one photo (1,900-2,700 px, and it would touch
A); a third middle photo (it would land next to one of these).

## 3. Photos (chosen + alternates; originals and toned files in `candidates/r2/`)

All are on Unsplash under the free **Unsplash License** (commercial use, no
attribution required). I opened each photo page on 2026-12-05: every one says "Free
to use under the Unsplash License"; none is Unsplash+.

| Slot | Photo | Photographer | URL | Verdict |
|---|---|---|---|---|
| A | Trainer watching a woman lift, big gym windows behind | Vitaly Gariev | https://unsplash.com/photos/rD0poLlu57M | **Chosen** |
| A | Woman coach spotting a man's push-ups | Vitaly Gariev | https://unsplash.com/photos/chXrzX3WjEw | Alternate |
| A | Man and woman, kettlebell swings side by side | Vitaly Gariev | https://unsplash.com/photos/nLNOM0asvfI | Rejected: bright window wall under the step text |
| B | Woman pressing a barbell overhead, close, gym blurred behind | Rodrigo Rodrigues, WOLF ART | https://unsplash.com/photos/4E26mni4-iA | **Chosen** |
| B | Woman walking toward camera with two dumbbells | Anastase Maragos | https://unsplash.com/photos/xrvM5LBIUdY | Alternate |
| B | Woman on the leg press, dark gym | Scott Webb | https://unsplash.com/photos/xwMlVSqP20U | Rejected: plate numbers ("45", "20.4") stay legible |

Seen and dropped without downloading: the man swinging a kettlebell in a boxing gym
(a "RIVAL" logo on the bag), the woman doing pull-ups (a "ROGUE" rig logo), the man
on the rower (a "HYROX" banner), the man on the cable machine (three-stripe kit),
and a woman's barbell deadlift (too close to the final CTA's deadlift).

**Why the trainer for A.** A covers "A morning in Gardnr: from the client list to a
sent nudge", which is the coach's job. The photo is a coach watching a client lift:
the trainer is a dark silhouette against the windows to the right of the phone, and
the client works under the phone. It reads as "someone is watching your progress",
which is what the flow shows. It is a full gym scene, not a close grip on a bar, so
it doesn't repeat the final CTA's deadlift. The alternate (a woman coach spotting
push-ups) is the most on-the-nose, but the subjects sit low and small, and the flat
window band covers the top of the section (`mocks/r2/alt-pushup-1512.png`).

**Why the overhead press for B.** B covers "Spot the Fridays that go quiet" and the
"More in Gardnr" list (check-ins, progress and trends, call prep): progress. A woman
pressing a loaded bar overhead is strength and progress, without a body-shaming
before-and-after. It is **mirrored**, so she stands right of the text column with
her face and arms beside the More rows, and the left text column sits on the
blurred gym. It is the strongest single image of the six on the page
(`mocks/r2/press-1512.png`). The alternate (dumbbell walk) is calmer, but she is
centred and small, and mostly sits behind feature 03's grid.

With the runner, the ropes and the deadlift, the page now shows five different people
and movements. Three of the five are women, and one photo is about a coach.

## 4. Treatment

### 4a. Tone (reproducible: `tone.py`, extended, round-1 defaults unchanged)
`tone.py SRC OUT y0 x0 flip target WxH HI`. Two new optional args: output size
(`WxH`, default 1600x900) and the white cap `HI` (default 200).

| File | Source | Crop (y0, x0, flip) | Target L | Size | HI | Mean RGB | Bytes |
|---|---|---|---|---|---|---|---|
| `bg-coach.webp` | rD0poLlu57M | 0.5, 0.5, no | 64 | 1600x1200 | 150 | 61/66/63 | 21.7 KB |
| `bg-coach-tall.webp` | rD0poLlu57M | 0.5, 0.72, no | 72 | 800x1400 | 165 | 68/73/70 | 11.2 KB |
| `bg-press.webp` | 4E26mni4-iA | 0.25, 0.3, **yes** | 64 | 1600x1200 | 150 | 57/62/59 | 24.8 KB |
| `bg-press-tall.webp` | 4E26mni4-iA | 0.2, 0.35, **yes** | 64 | 800x1400 | 150 | 57/62/59 | 19.1 KB |

The steps are the same as round 1: saturation ×0.12, autocontrast, gamma to the
target, levels into 14-HI, green cast (R ×0.935, B ×0.96), webp q62 method 6. The
only change is a lower white cap (150 instead of 200). These two photos sit behind
running text, and the cap is what keeps every word at ≥ 4.5:1 (§5).

**Two crops per photo.** Section A is 1512×1329 at desktop but 390×1651 on a phone. A
single 16:9 file shows only a narrow middle strip on a phone. So the 4:3 file
serves above 768 px and the tall 4:7 file serves at 768 px and below. Each device
downloads only the one its media query picks (they are CSS backgrounds). The phone
coach file is 11 KB, under the usual 20 KB floor, because it is mostly dark. That
is acceptable, and raising the quality wouldn't make it look any different.

### 4b. The bleed: a new shared mask for all five photos (`.lp-photo::before`)
Round 1's mask was a seven-stop linear fade. It has two problems. It has visible
"shoulders" where the slope changes. And it only fades top and bottom, so at 1920
the photo meets the viewport edges at full strength. The new mask is an eased
vertical fade intersected with a soft side falloff:

```css
--lp-photo-mask-y: linear-gradient(to bottom,
  transparent 0%, rgba(0,0,0,.04) 5%, rgba(0,0,0,.14) 10%, rgba(0,0,0,.3) 15%,
  rgba(0,0,0,.5) 20%, rgba(0,0,0,.7) 25%, rgba(0,0,0,.86) 30%, rgba(0,0,0,.96) 35%,
  #000 40%, #000 60%, rgba(0,0,0,.96) 65%, rgba(0,0,0,.86) 70%, rgba(0,0,0,.7) 75%,
  rgba(0,0,0,.5) 80%, rgba(0,0,0,.3) 85%, rgba(0,0,0,.14) 90%, rgba(0,0,0,.04) 95%,
  transparent 100%);
--lp-photo-mask-x: linear-gradient(to right,
  rgba(0,0,0,.25) 0%, rgba(0,0,0,.75) 9%, #000 20%, #000 80%,
  rgba(0,0,0,.75) 91%, rgba(0,0,0,.25) 100%);
-webkit-mask-image: var(--lp-photo-mask-y), var(--lp-photo-mask-x);
-webkit-mask-composite: source-in;
        mask-image: var(--lp-photo-mask-y), var(--lp-photo-mask-x);
        mask-composite: intersect;
```

The vertical fade is a smoothstep over 40% at each end, so a 1,300 px photo takes
about 520 px to dissolve in and 520 px to dissolve out, with no corner in the slope.
The sides keep 25% at the very edge, so the photo never meets the screen at full
strength. It still reaches the edges, so it never reads as a boxed rectangle. The
hero, ropes and deadlift photos take the same mask, which makes the hero a little
softer than it is today.

**Measured on full-page screenshots** (mean luminance of the empty side margin, row
to row, excluding the nav and the footer's hairline):

| Width | Largest jump between adjacent rows (of 255) | Largest jump over 16 rows |
|---|---|---|
| 1920 | 2.3 | 3.4 |
| 1512 | 3.5 | 4.9 |
| 1280 | under 4 in photo areas (9.6 only at the footer hairline) | under 4 |
| 768, 390 | only the nav's own border | only the nav's own border |

Today's page at 1512 has an 8.2 jump over 16 rows at the founding photo's fade.
The new mask brings that to 4.9. Columns across the photo boxes at 1920 move by ≤ 0.9
per pixel, so the photos have no vertical edge. By eye on the full-height shots, no
line, band or seam shows at 375, 390, 768, 1280, 1512 or 1920 (`mocks/r2/full-*.png`).

### 4c. Opacity
`--lp-photo-opacity` stays at 0.24 for all five. These are the same family, not a
fainter tier.

## 5. Text contrast (measured, worst case)

Method: I collected the boxes of every visible text node outside a product surface
(`.lp-frame`, `.lp-dev`, the nav, buttons). I hid all text, took a full-page shot,
and took the **brightest** background pixel inside each box. Then I computed the
WCAG ratio of the text colour against that pixel. Screen-reader-only text is
excluded.

The weak point is `--lp-muted` (#7f8481), used by the flow step details, the flow
captions and the More rows' "Spot / See why / Act" labels. It is 5.25:1 on the plain
page, so any photo pixel above about 75/255 pulls it under 4.5. With the white cap
alone (HI 150), A bottomed out at **3.77** and B at **4.42** at 1512. **The hero
already fails today:** its trust line ("Free while we're in early access", "No
client caps") measures **3.40** at 1512 and **3.47** at 390 over the runner.

Fix: inside every photo section, muted text steps up one notch:

```css
.lp-photo { --lp-muted: #959a97; }   /* 5.25 → 7.0:1 on the plain page */
```

It is still clearly dimmer than body (#a7aca9) and much dimmer than headings
(#f2f4f3), so the hierarchy holds. It is scoped to `.lp-photo`, so nothing else on
the page changes. Result, worst text in each photo:

| Width | A (coach) | B (press) | Hero (existing runner, new mask) |
|---|---|---|---|
| 1512 | **5.02** (flow step details) | **5.88** ("See why") | **4.53** (trust line), was 3.40 |
| 768 | **5.75** ("Until Hugo logs…") | **6.43** ("See why") | **4.75** (no baseline taken at 768) |
| 390 | **6.68** ("If Hugo gets nudge emails") | **5.89** ("Spot") | **4.62**, was 3.47 |
| 375 | **6.67** | **5.88** | **4.62** |

I didn't measure 1280 on its own, because it uses the 1512 layout (above the 1040
breakpoint). The review re-measures it. Everything measured is ≥ 4.5:1. The founding
and final photos get the same scoped token. The design review must re-measure them,
but they can only improve, because the token only gets lighter and the new side mask
only dims the photo.

## 6. Build notes (engineer: landing files only)

1. **Remove** `public/landing/bg-cook.webp` and `bg-walk.webp`, the
   `.lp-photo-cook` / `.lp-photo-walk` rules (including their 1040 and 768 overrides),
   and their two credit lines. The two wrapper divs in `Landing.jsx` go back to plain
   markup (intro: eyebrow + h2; More: h3 + rows).
2. **Add** `public/landing/bg-coach.webp`, `bg-coach-tall.webp`, `bg-press.webp`,
   `bg-press-tall.webp` ← `candidates/r2/toned-a-coach-lift.webp`,
   `toned-a-coach-lift-tall.webp`, `toned-b-overhead.webp`, `toned-b-overhead-tall.webp`.
3. **Shared rule** (`.lp-photo::before`): swap in the §4b mask, and add
   `.lp-photo { --lp-muted: #959a97; }`.
4. **A (`lp-photo-coach`).** The photo must run from the top of `#how` to the bottom
   of the features intro, across a section boundary. Proposal: wrap `<section id="how">`
   and a new `<section id="features" className="lp-section lp-features-intro">`
   (eyebrow + h2 only, `padding-bottom: 0`) in `<div className="lp-photo
   lp-photo-coach">`. The feature rows and More go in the next `<section
   className="lp-section">` (`padding-top: 0`). `#features` stays the nav anchor and
   still lands on "What changes". The architect may prefer another structure. The
   constraint is the photo box: top = #how top, bottom = top of feature 01's row,
   measured as 1,329 at 1512 and 1,651 at 390.
5. **B (`lp-photo-press`).** Render features 01-02 in `.lp-features`, then
   `<div className="lp-photo lp-photo-press">` holding a `.lp-features` with feature
   03 plus the More block. `::before { top: -60px }` starts the fade inside the gap
   above feature 03. The wrapper takes `margin-bottom: -<section padding>` and the
   same `padding-bottom` (80 / 72 / 60), so the photo runs to the top of #switch, the
   way round 1's walk did.
6. Crops: `.lp-photo-coach { --lp-photo: url('/landing/bg-coach.webp'); }`,
   `.lp-photo-press { --lp-photo: url('/landing/bg-press.webp'); }`, and at
   `max-width: 768px` swap to the `-tall` files. `background-position`: `center` for
   both at every width (as mocked).
7. Credits in the `landing.css` sources comment:
   - `bg-coach  Vitaly Gariev, Unsplash  https://unsplash.com/photos/rD0poLlu57M`
   - `bg-press  Rodrigo Rodrigues (WOLF ART), Unsplash  https://unsplash.com/photos/4E26mni4-iA`
   Update the "Photos now alternate…" sentence to: hero, #how + What changes, feature
   03 + More in Gardnr, founding, final CTA.
8. Don't commit `candidates/` or `mocks/`; they are working files.

## 7. Mock evidence (DOM-injected on the built preview; not a build)
- `mocks/r2/full-{375,390,768,1280,1512,1920}.png`: whole page, chosen pair, new mask
  on all five photos, scoped muted token. Use these to judge the fade at full height.
- `mocks/r2/coach-1512.png`, `coach-390.png`, `press-1512.png`, `press-390.png`:
  section crops.
- `mocks/r2/alt-pushup-1512.png`, `alt-carry-1512.png`: alternates.
- `candidates/r2/contact-sheet-r2.png`: all six toned, desktop and tall crops.

**Honest limit, phones:** at 390 the #how phone mock fills most of A's width, so the
coach photo reads as texture around the heading and the destination cards rather than
as a figure. At 390, A has contrast headroom (6.68 worst). If the founder wants it to
read more on phones, the next step is `--lp-photo-opacity: 0.3` on `.lp-photo-coach`
at ≤ 768 only, re-measured in the review. B reads clearly on phones.

## 8. Design review checklist (after the build)
Matrix: 375 / 768 / 1280 / 1512 / 1920, dark only (the landing is always dark),
reduced motion on and off. Check that:
- every photo box sits within ±15% of the numbers in §2;
- no seam shows on a full-height screenshot, with numbers in the §4b ranges;
- every text node in all five photo sections is ≥ 4.5:1 by the §5 method;
- features 01-02 and both #switch phones have no photo behind them;
- only one of each `-tall` / desktop pair downloads per device;
- no `bg-cook` / `bg-walk` file or credit is left.

## Open questions
- **Architect (structure for A):** the §6.4 proposal splits #features into an intro
  section and a body section so one wrapper can hold #how plus the intro. A
  different structure is fine if the photo box matches §2.
- **Founding / final contrast:** the scoped muted token should lift these. The
  design review re-measures them; no action is needed beforehand.
- No copy changes, so nothing for marketing.
