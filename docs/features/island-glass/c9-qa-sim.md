# Island glass C9: iOS simulator QA (key D)

Designer, 2026-12-13. Build under test: code 0b93cb0 (HEAD b775750, `src/` identical), WKWebView in the iPhone 18 Pro simulator (iOS 27), local stack. No app code edited, no rows added. Evidence: `/private/tmp/claude-501/s/080491667922/scratchpad/c9-qa/D/`.

Method: `simctl io recordVideo` + ffmpeg frame extraction (the recorder writes a frame per screen change, so a glide shows as a run of frames); `simctl io screenshot` for held states. Taps go through `axe touch --down --up --delay 0.08` (plain `axe tap` does not register inside the WebView).

## Verdict: PASS WITH FIXES. No blocker. 1 major, 1 nit.

| Step | Result |
|---|---|
| 1 C9 lens present | PASS. Green tinted lens, light top rim, around icon + label (`now2.png`, `rm10c.png`). |
| 2 Cold start | PASS. Island fades in with the page and the lens is already on the restored tab in every frame; no glide, no stretch (`cold2-sheet-b.png`, `cold2-sheet.png`, `cold-full.png`). |
| 3 Tab changes | PASS. Today>Progress, Progress>Today, Profile>Today recorded: lens glides, is visibly stretched mid-travel (about 2.5x rest width), settles before landing; label colour arrives with it; no fill/border/shadow flicker; glass<>solid material crossfade is continuous (`t2p-sheet.png`, `p2f-sheet.png`, `f2t-sheet.png`, `nm-p2t-sheet.png`). |
| 4a Hold ACTIVE tab | PASS for the lens: it lifts (wider, brighter tint and rim), light (`hold-active-sheet.png`) and dark (`dk-hcmp.png`). But see D-1. |
| 4b Hold INACTIVE tab | PASS for `:active`: icon glyph shrinks 53px to 50-51px (x0.94-0.96) within 6 frames (`hi2.mp4`, measured). No passive touchstart listener needed. But see D-1. |
| 5 Reduce Transparency / Increase Contrast | PASS, live without reload. Island and lens go opaque (flat green lens, no blur) on Today and Progress; glass returns when off (`rt-cmp.png`, `rt-off-cmp.png`, `ic2-cmp.png`). |
| 6 Reduce Motion | PASS with a caveat on method. Lens jumps Today>Progress with zero intermediate frames, no stretch; with it off the glide returns (`rm-t2p-sheet.png` vs `nm-p2t-sheet.png`). Set with `defaults write com.apple.Accessibility ReduceMotionEnabled`, because the Settings toggle ignored my touches. Press-scale under Reduce Motion not captured. |
| 7 Dark | PASS. Lens at rest and held on Today (glass) and Progress (solid) reads clearly, label green on dark green (`dk-cmp.png`, `dk-hcmp.png`). |
| 8 Largest text | PASS. Simulator `accessibility-extra-extra-extra-large` does not scale the page (app text size is Default); the app's own Text size = Largest grows the page but the island height, labels and lens are pixel-identical (`ts-cmp.png`, `ts-largest-today-c.png`). |

Restored: appearance light, in-app theme System, text size Default, Motion System, Increase Contrast off, content size large, Reduce Motion 0. App on Today, signed in as ava. Reduce Transparency was left off by the earlier run (glass visible, `final.png`).

## Findings

### D-1 major: holding a tab selects its label and can open the iOS link preview (confirms and raises C-5)
- Evidence: hold on an inactive tab, light, Today: a link-preview callout covers the tab (`hold-today-cmp.png`, `hi2-cmp.png`). Hold on inactive tab and on the active tab in dark: the label gets a text selection with two blue drag handles that stay after release until the user taps elsewhere (`dk-hcmp.png`, `ic2-cmp.png`, `hi2-sheet.png`). `.gnav-tab` has no callout or user-select rule (`src/index.css:1964-1980`); only `.long-pressable` has (`index.css:3252-3257`).
- Why major: C9 makes the held state a designed state, and a half-second hold is a normal tab-bar touch. The callout/selection paints over the island and the selection persists, so the lift is never seen as designed.
- Fix: add to `.gnav-tab` (and `.gnav-bottom`), inside `@media (pointer: coarse)`: `-webkit-touch-callout: none; -webkit-user-select: none; user-select: none; -webkit-user-drag: none;`. Re-check on device that a normal tap still navigates.

### D-2 nit (not island): header "AL" avatar shows an underlined purple link style on Profile screens
- Evidence: `pf1.png`, `ap1.png`; not present on Today. Out of scope for the island; origin not investigated.
- Fix: for the owner of the header; probably `text-decoration: none` on the avatar link.

## Not checked (founder's real-iPhone pass)
- The Q7 contrast dip (4.36-4.49:1 for ~70 ms at the stretch peak): the recorder does not give frame-accurate timing.
- Reduce Motion via the Settings toggle itself, and the press scale under Reduce Motion.
- Real Liquid Glass compositing, haptics, and a real long-press timing for the link preview.
- Landscape / rotation (C-2), Dynamic Type through the system slider with a non-Default in-app size.
