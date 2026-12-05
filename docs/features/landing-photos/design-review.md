# Landing photos: design review (designer, 2026-12-05)

# Photo redo: review round 2 (re-check of F1 and F2)

Reviewed: `56ac37c` (press phone re-crop, `tone.py` PLACE option) and `7a59086`
(round 3 build notes) on `feat/landing-photos`. Re-checked only what changed, per the
round 1 "To close" list. Evidence: all 32 `screenshots/r3-*` shots opened, the
shipped `public/landing/bg-press-tall.webp` opened at full size, brightened copies
(x3 to x3.5) of the press crops and of the full pages at 375, 768, 1280 and 1920 (cut
into segments), row-luminance profiles of the gutter and of the final-CTA-to-footer
stretch. No app started.

Skills: `gardnr-design` (loader, then `docs/design-system.md`; the landing is outside
app tokens, `.lp` in `landing.css`).

**Verdict: approved.** Both blocking findings are closed. Nothing else changed.

| # | Check | Result | Evidence |
|---|---|---|---|
| F1 | Press photo at 768 and below shows the lift, not the hips | PASS | `bg-press-tall.webp` (800x1400, 12.1 KB): blurred gym above, bar and plates from ~40%, hands, face and shoulder 55-80%, frame ends at the chest; no waist, shorts or hips anywhere in the file. Brightened `r3-press-375/390/768.png`: the heat-map card covers the blurred top; behind "More in Gardnr" sit the bar, raised arms and her face in profile. Reads as a woman pressing a barbell. Wired at `landing.css:601`; credit note `landing.css:149-150`. |
| F1b | More in Gardnr contrast after the swap | PASS | build-notes round 3: worst 5.93 (375), 6.01 (390), 6.07 (768); desktop 5.94/5.75/5.94 identical to round 2 (file unchanged there). Text in `r3-press-390.png` reads cleanly at normal brightness. |
| F1c | Blend of the re-crop (blurred fill to sharp band) | PASS | No visible seam between the blurred fill and the sharp band in the file or in brightened crops. Gutter max row step 0.6 (390), 0.7 (375), 1.0 (768) of 255. |
| F2 | Full page at 375, 768, 1280 | PASS | `r3-full-375/768/1280.png`: no line, band or seam where any of the five photos starts or ends, top, bottom or sides. The only one-row step is the footer's own `border-top` (`landing.css:530`), 8 to 24 to 8, with the deadlift photo already faded to the page colour (8.0) before it at 375 and 768. |
| F2 | Coach and press at 375 | PASS | `r3-coach-375.png`, `r3-press-375.png`: same as 390. |
| F2 | Hero at every width | PASS | `r3-hero-375/390/768/1280/1512/1920.png`: runner dissolves on all sides; at 1920 the side edges fade out with no vertical edge. |
| F2 | Reduced motion off, 1512 and 390 | PASS | `r3-*-1512-motion.png`, `r3-*-390-motion.png`: animated mocks stay on their own opaque surfaces over the photos; the #how notification and email cards mid-animation (empty, "You're all caught up") are animation states, still on solid cards. |
| - | Span, tone, alternation, licences, old photos gone | PASS (unchanged) | Photo heights equal round 2. `bg-cook`/`bg-walk` absent from `src/` and `public/landing/`. Credits `landing.css:142-146`. |

## Notes, no change required
- Brightened x3.5, the bottom of the press photo at phone widths shows a soft darker
  smudge (the blurred fill's lower edge), about 0.4/255 below the page colour. Invisible
  at normal brightness and has no edge; leave it.
- At 768 and 375 the final CTA's deadlift fades out over about 80-100 px before the
  footer line: shorter than the hero's fade because the section is short, but a soft
  vignette, not a stop (`final-768` crop of `r3-full-768.png`). If the founder calls it
  abrupt on his phone, lengthen the bottom fade on `.lp-photo-final` at <=768 or add
  bottom padding to `.lp-final` (`landing.css:520`).
- Coach photo at 390 still reads as texture behind the #how phone (round 1 note stands;
  `--lp-photo-opacity: 0.3` at <=768 is the pre-measured option).
- The old `r2-press-768/390` and `r2-full-390` shots show the superseded crop; read
  the `r3-*` set.
- Land by merge, not reset. Go-live is the founder's call.

---


# Photo redo (gym photos, tall span, soft bleed): review round 1

Reviewed: `db410c7`, `399d333`, `c34f873` on `feat/landing-photos`, against
`plan.md` (round 2 plan, §2-§8), the founder's 2026-12-05 feedback (gym theme,
hero-like span, "bleed naturally, no hard stop") and `docs/design-system.md` (the
landing is always dark and outside app tokens). Evidence: all 13 `screenshots/r2-*`
shots opened at full size, brightened copies of the phone shots (x3.5, to see what
the photo actually shows under the 0.24 opacity), the shipped webp files, and
`build-notes.md` measurements. No app started.

Skills: `gardnr-design` (loader, then `docs/design-system.md`).

**Verdict: changes requested.** The desktop result is what the founder asked for:
two gym photos, each about the hero's height, dissolving into the page with no
edge. Two things block it: the phone/tablet crop of the press photo, and missing
widths in the evidence.

## Blocking

### F1. Press photo, 768 and below: the visible part is her hips, not the lift (FAIL)
`bg-press-tall.webp` (`landing.css:600`, wrapper `Landing.jsx:487`) puts the bar,
arms and face in the top ~45% of the file. At 768 and 390 the feature 03 heat-map
card sits exactly over that top half, so what shows through is the waist, the
shorts and the hips, centred behind "More in Gardnr". The "Progress and trends"
row ("...with tape measurements") lands on the hips. Brightened `r2-press-768.png`
(y 860-1400) and `r2-press-390.png` (y 650-1250) show it plainly.
That breaks the brief two ways: the photo stops reading as a lift (the progress
story is hidden), and a hip close-up next to "tape measurements" reads as body
focus, which the founder ruled out. Desktop is fine (face and shoulder beside the
text, `r2-press-1280/1512/1920.png`).
**Fix (designer re-crops, engineer swaps the file):** re-cut the tall crop with
`tone.py` so the bar, hands and face fall in the **lower** half of the 800x1400
file (the part that sits under More at 390 and 768) and the frame ends at the
chest/crop-top line, e.g. start the crop above the plates and let the upper half be
the blurred gym. Re-measure More's text contrast at 375/390/768 after the swap.

### F2. Evidence matrix incomplete (FAIL)
The founder's bleed rule names 375, 768, 1280, 1512 and 1920 and says judge the fade
on full-page shots. Present: full page at 1920, 1512, 390 only; section crops at
1920/1512/1280/768/390. Missing: **full page at 375, 768 and 1280**, coach and press
crops at **375**, and a hero crop at every width (the hero mask changed too).
`plan.md` §8 also asks for reduced motion **on and off**; every shot is reduced motion
on. Re-shoot those after F1 (sonnet run is fine).

## Passed (re-check after F1 only where noted)

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Theme | PASS (press at <=768: see F1) | Coach: a trainer watching a woman lift in a windowed gym (`r2-coach-1920.png`, silhouette right of the phone). Press: a woman pressing a barbell, face and shoulder beside feature 03 at desktop. No food, landscapes, logos, legible plate text or before/after. With the runner, ropes and deadlift: five people, three women, one coaching scene. |
| 2 | Span (hero-like, not a band) | PASS | build-notes table: coach 1,175-1,533 px, press 1,200-1,421 px vs hero 1,132-1,262. In `r2-full-1512.png` / `r2-full-1920.png` each photo covers a full viewport or more. |
| 3 | Bleed, desktop | PASS | `landing.css:161-180`: smoothstep 40% top and bottom, intersected with a side falloff to 0.25. By eye on `r2-full-1920.png` and `r2-full-1512.png` no line, band or seam at the start or end of any of the five photos, and at 1920 the side edges dissolve. Engineer's margin profile: max row step 0.97/255 (1920), 0.78 (1512, 1280). |
| 4 | Bleed, phones | PASS at 390, unverified at 375 and 768 full page (F2) | `r2-full-390.png`: no seam; the only one-row step is the footer hairline (build-notes). |
| 5 | Hero at least as soft as before | PASS | Same shared mask (`Landing.jsx:391`); hero fade in `r2-full-1920.png` y 900-1350 has no visible shoulder, where the old 7-stop fade had one. |
| 6 | Tone match | PASS | Shipped files are byte-identical to `candidates/r2/toned-a-coach-lift{,-tall}.webp` and `toned-b-overhead{,-tall}.webp` (`cmp`); same recipe, near-mono with faint green, same 0.24 opacity. Sizes 11-25 KB (the 11 KB coach-tall is under the 20 KB floor because it is mostly dark; accepted in plan §4a). |
| 7 | Text contrast >= 4.5:1 | PASS (re-measure More after F1) | build-notes: hero 4.53-4.75 (was 3.40), coach 6.20-6.67, press 5.75-6.42, founding 6.31-6.54, final 5.34-5.95. Scoped `--lp-muted: #959a97` (`landing.css:154-160`). Hero at 4.53 has almost no headroom: any future change to the runner photo or its mask must re-measure. |
| 8 | Product mocks readable | PASS | Every mock over a photo is on its own opaque surface: #how phone and destination cards, heat-map card (`r2-coach-*`, `r2-press-*`). Features 01-02 and both #switch phones sit on clean dark (`r2-full-1512.png`). Mock muted text kept at the app value (`landing.css:160`), correct since mocks are drawn from the real app. |
| 9 | Alternation | PASS | hero P, pain, **coach** (#how + What changes), features 01-02, **press** (03 + More), #switch, founding P, FAQ, final P (`Landing.jsx:391,462,487,512,555`). Plain gaps at 1512: 560 / 1,100 / 1,178 px. |
| 10 | Licences, old photos removed | PASS | Credits `landing.css:142-146` (both Unsplash Licence, not Unsplash+, checked in plan §3). `bg-cook`/`bg-walk` files, rules and credits gone (`grep` over `src/` and `public/`: none). |
| 11 | Nav anchor | PASS | `#features` is now the intro section and still lands on "What changes" (build-notes deviation 4). |

## Notes, no change required
- **Coach on phones reads as texture.** At 390 the #how phone mock covers most of the
  photo; brightened, the coach's silhouette shows only around the heading and the
  cards. That matches the hero's own faintness at 390 and plan §7's honest limit. If
  the founder still sees "empty black" on his phone, the pre-measured option is
  `--lp-photo-opacity: 0.3` on `.lp-photo-coach` at <=768 (contrast headroom 6.57).
- At desktop the press photo's bar and arms sit behind the heat-map card, so the
  lift reads as "a woman training" more than "a press". Acceptable; the face and
  shoulder carry it.
- Land by merge, not reset (unchanged from earlier rounds).

## To close this review
1. F1: new `bg-press-tall.webp` (lift in the lower half), More contrast re-measured.
2. F2: full page at 375/768/1280, coach and press at 375, hero at all five widths,
   plus one reduced-motion-off pass at 1512 and 390.
3. Engineer re-runs tests and build; designer review round 2 on the new shots.

---

# Earlier rounds (stove and forest photos, rejected by the founder 2026-12-05)

## Round 2 (2026-12-05): approved

Reviewed: `2e50b3d` on `feat/landing-photos`. It changes only `build-notes.md`
(no code since `79f2dd6`), so this round re-checks only what round 1 failed: the
missing 375, 768 and 1280 screenshots. All nine new shots are open and judged
below, and the round-1 checks were re-checked against them.

**Verdict: approved.** The matrix is complete (375, 390, 768, 1280 and 1512,
dark only), and every width shows what the CSS and measurements predicted.

| Width | Meals (cook) | Walk | Full page | Evidence |
|---|---|---|---|---|
| 1280 | PASS | PASS | PASS | `cook-1280.png`: the #how phone and email card end about 100 px above the first photo pixel, and feature 01's roster card (y 607) sits on flat dark below the fade. `walk-1280.png`: the heat-map card ends at y 121 on flat dark, the walker sits right of the text column, and the fade is finished above "Moving over". build-notes: cook 2799-3206 ends at `.lp-features` 3206, walk starts 80 px under feature 03 (4749). |
| 768 | PASS | PASS | PASS | `cook-768.png`: the #how step list sits on flat dark, and feature 01's copy and stat card sit on dark under the fade. `walk-768.png`: the heat map sits on flat dark, and #switch's heading is on dark. |
| 375 | PASS | PASS | PASS | `cook-375.png`: the h2 wraps to 3 lines inside the photo, and feature 01 (y 548) is on dark. `walk-375.png`: the heat map and its legend are on flat dark, and #switch's heading is clear. |

The re-checked items, all PASS:
- **Tone and opacity:** at every new width the photos have the same near-mono,
  faint-green 0.24 look as the hero, ropes and deadlift photos in `full-*.png`.
  They use the same `.lp-photo::before` (`src/pages/landing.css:152-162`).
- **The middle no longer feels empty:** in `full-1280.png`, `full-768.png` and
  `full-375.png`, photos now appear at the features intro and at More in
  Gardnr. They break up the stretch that used to be black from #how to #founding.
- **Clean dark:** no product shot, phone, card, connector or step list sits on a
  photo at any width (table above).
- **Alternation:** hero P, pain, #how, **cook**, shots, **walk**, #switch,
  founding P, faq, final P. It is the same order at every width, and no two
  photos touch.
- **Text over the walk photo:** at 375 and 768 the walker's silhouette sits
  partly behind the Call prep body text. I sampled the More body text against
  that area. Text rgb 167/172/169 over a median background of 26/30/28 (375)
  gives 7.3:1, over 34/37/35 (768) gives 6.7:1, and over 20/23/21 (1280) gives
  7.8:1. All clear AA by a wide margin, and the figure doesn't hurt legibility in
  the shots.
- **Licences:** unchanged since round 1 (`landing.css:142-143`, `plan.md` §3).

Notes, no change required:
- At 768 and 375, the hero shows the roster card instead of the dashboard. That
  is the existing responsive hero, not part of this work.
- The round-1 notes on the remaining dark runs (pain band + #how and #switch,
  kept clean on purpose) and on the branch base still apply. Land the branch by
  merge, not reset, so `fix/web-app-one-phone` on `main` is kept.

---

# Round 1

Reviewed: `79f2dd6` (build) and `4b8b626` (docs) on `feat/landing-photos`, against
`plan.md`, the photo rules in `src/pages/landing.css:131-150` and
`docs/design-system.md` (the landing is always dark and outside app tokens).
Evidence: the six screenshots in `screenshots/` (1512 and 390 only), the
measurements table in `build-notes.md`, and pixel samples taken from those
screenshots. I did not start an app (none was running).

Skills: `gardnr-design` (loader, then `docs/design-system.md`), `image` (tone
comparison).

**Verdict: changes requested.** The photos themselves pass. The only failure is
evidence: the founder's matrix rule needs screenshots at 375, 768 and 1280 as
well, and those don't exist yet.

## Judgement per check

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Tone matches the existing three | PASS | Mean saturation: runner 18, ropes 20, deadlift 19, cook 20, walk 24. Luminance: cook 63 and walk 69, inside the existing 69-130 range (ropes 69). Contrast spread (sd 28-30) is a little softer than the others (37-49), which suits a background. Walk has the strongest green cast, but it is still faint: RGB means 65/71/68 vs ropes 66/71/68. Contact sheet: `candidates/contact-sheet.png`. |
| 2 | Opacity and mask match | PASS | Both use the shared `.lp-photo::before`, so the 0.24 opacity and the long mask are the same as the existing photos (`landing.css:152-162`). Only `background-position` changes (`:172`, `:177`). |
| 3 | The middle no longer feels empty | PASS, one note | `full-1512.png`: the old black stretch from the end of #how to #founding (about 3,000 px at 1512) now has two photo moments, at about 2,800 and 4,830 px. See the note below for the dark runs that remain. |
| 4 | Feature 01 shot on clean dark | PASS | The meals photo's bottom edge equals `.lp-features`' top at 1512, 768, 390 and 375 (build-notes table), and the mask reaches 0 there. In `cook-1512.png` and `cook-390.png`, feature 01's card sits on flat #070908. `landing.css:171,173,543,574`. |
| 5 | #how animation on clean dark | PASS | The meals wrapper's `margin-top` (-80/-72/-60) is no more negative than the section's top padding (`landing.css:92,542,573`), so the photo can't rise into #how. In `cook-1512.png`, the nudge phone and the email card end about 100 px above the first visible photo pixel. |
| 6 | Feature 03 heat-map on clean dark | PASS | The walk photo starts 56-80 px below feature 03's grid (build-notes: 4832 vs 4752 at 1512; 5928 vs 5872 at 390). `walk-1512.png` and `walk-390.png`: the grid sits on flat dark. |
| 7 | #switch animation on clean dark | PASS | The walk photo ends at #switch's top edge (`landing.css:176,544,575`). In `walk-1512.png` the fade is finished above the "Moving over" eyebrow, and the phone in `full-1512.png` sits on flat dark. |
| 8 | Alternation | PASS | Order: hero P · pain · #how · **cook** · three shots · **walk** · #switch · founding P · faq · final P (`Landing.jsx:364,444,474,496,539`). No two photos touch, and the gap between cook and walk (feature shots) is about 1,600 px at 1512. |
| 9 | Text readable over the photo | PASS | The More rows' body text (about rgb 167/172/169) over the walk photo's median background (29/32/30) is about 7:1, and about 5:1 over its brightest fog. The cook h2 is near-white over a median of 25/28/27. Both clear WCAG AA (4.5:1). The walker sits to the right of the text column at 1512 and behind the gap between rows at 390. |
| 10 | On theme, nothing distracting | PASS, one note | Steaming pots (cooking at home) and a person walking (daily steps) are what a nutrition client actually does, and they pair with the training photos at the top and bottom of the page. There are no faces, logos, text, bodies or before/after images. See the note below on the walk photo's mood. |
| 11 | Licences recorded | PASS | `landing.css:142-143` lists the photographer, Unsplash and the photo URL, in the same format as the existing three. `plan.md` §3 records the Unsplash Licence and confirms neither photo is Unsplash+ (checked 2026-12-05). |
| 12 | Weight and load | PASS | 22,446 B and 78,442 B at 1600x900, inside the 20-120 KB range of the existing photos. They are CSS backgrounds, so there is no layout shift and they don't load until painted. |
| 13 | Horizontal scroll | PASS | Page width equals the viewport at 1512, 768, 390 and 375 (build-notes). The `::before` is 100vw wide and inside the existing overflow guard. |
| 14 | Matrix: 375 / 768 / 1280 / 1512, dark only (no data axis on the landing) | **FAIL** (resolved in round 2) | Only 1512 and 390 have screenshots. 768 and 375 have numbers but no images. 1280 has neither. The CSS suggests 1280 behaves like 1512 (same rules above the 1040 breakpoint) and 768 like the measured numbers, but the founder's rule is screenshots, not inference. |

## Fix to approve
1. Take screenshots at 375, 768 and 1280: the cook close-up, the walk close-up
   and the full page, using the same method as the existing six (`vite preview`
   on :5316, stopped afterwards, on `model: 'sonnet'`). If they show what the CSS
   and measurements predict, the review flips to approved with no code change.

## Notes (no change required)
- **Dark runs that remain.** At 1512, the pain band plus #how is still about
  1,500 px of plain dark, and #switch plus "Bring their history" is about
  1,000 px. Both are deliberate: #how and #switch are animations, and the pain
  band holds the skeleton list card, which counts as a product-style mock. The
  rules keep all three on clean dark. If the founder still finds the page too
  black, the next option is a short photo band between the pain band and #how.
  That needs a plan of its own, because it would sit directly above an
  animation.
- **The walk photo's mood.** A lone figure in a misty forest reads moodier than
  the road alternate. I chose it in `plan.md` §3 because its walker sits clear
  of the text. At 0.24 opacity, in the rendered pages, it reads as a calm early
  walk rather than something eerie, so I'm keeping it. Swapping in the road
  photo is a one-file change if the founder disagrees.
- **Branch base.** `feat/landing-photos` branches from `eaf64e7`, and `main` has
  since taken `fix/web-app-one-phone`. A `git diff main` therefore shows that
  fix's InstallFlow files as reverted. They are not part of this work.
  `git merge-tree` merges cleanly with `main` (main touched no landing photo
  files), so landing this branch won't undo the fix. Whoever lands it should
  merge, not reset.
