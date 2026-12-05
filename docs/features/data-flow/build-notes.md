# Data-flow: build notes (engineer)

2026-12-05. Branch `feat/data-flow` (worktree `/Users/jordankitio/fitlog-data-flow`, from main 79eaef7). Built from spec.md (R1-R13, AC 1-29), ux.md and copy.md as amended by the PM's rulings. Skills used: `gardnr-design` (read `docs/design-system.md`), `webapp-testing` patterns (Playwright against the built preview on 5313, then stopped), `react-testing` style for the Vitest updates. Not used: `security-review` (no auth, RLS, grants, functions or data paths touched).

## What was built

The second full phone at the end of both landing flows is gone. In the result beat the coach's phone holds its last frame (at every width; it never becomes the client's), and thin lines light by opacity from the specific source on that phone to two small bare cards, each a faithful excerpt of one real screen, with a label above and a muted cue under.

| Flow | Source (unchanged) | Card 1 | Card 2 |
|---|---|---|---|
| A, "From the client list to a sent nudge" | Hugo's Nudge button (pressed, toast showing) | **Hugo's notices**: phone Notifications sheet, "Notifications · Done", rest body "You're all caught up." becomes the row AR / "Alex sent a reminder" / "Log your meals today" (amber, semibold) on the primary-dim "new" tint. Cue: "Until Hugo logs, up to 48 hours" | **Hugo's email**: mockKit's Mail banner, "Gardnr / Time to log your day", no time stamp, no preview. Line lights to 50%. Cue: "If Hugo gets nudge emails" |
| B, "Switch in three steps" | The Done button of "Invites sent" | **Maya's targets**: Today macro card, CALORIES / PROTEIN / CARBS / FAT, values 0 / 0g / 0g / 0g in text colour, subs of 2,000 / of 150g / of 200g / of 60g landing left to right, empty bars with the TargetBar notch at 80%. Cue: "Set when Maya accepts" | **Alex's Clients**: Maya's compact row, MO / Maya Ortiz / "Joined today" in grey (setup tone) / "History: none", the more menu, no Nudge. Cue: "When Alex opens Clients" (visible from the first frame; this line lights last) |

- Layout: three across at >= 1200 (phone 300, 80px gutter holding the wires SVG, cards 300; stage 632). Below 1200 the cards stack under the phone with straight segments on the centre line (40px, 32px at <= 768; 24px between cards). 769-1199: steps 240 beside the 300 column, the list offset 198px so it stays centred on the phone. <= 768: stage first (phone 272), steps under it.
- Beats (`.is-at-result`, CSS `transition-delay` only, one engine timer as before): line 1 at 0, card 1 to full at 250, its change at 300-700 (A) or the four subs at 450 + i x 100 (B), line 2 at 1000 (A, to 0.5) or 1400 (B), card 2 at 1250 (A) or 1650 (B). Opacity and transform only. The loop fades and resets to rest.
- Holds: spot 2600, 3400, 2600, **4000**; switch 3000, 3000, 2600, **4000** (both loops 12.95s).
- Reduced motion: step = result, phone on its last frame, both lines at final opacity, both cards final, no transitions, phone not a control (unchanged behaviour).
- Line ends are constants (`flowDestGeometry.js`), measured once from the 1280 render, and the CSS uses the same heights. Probe at 1280: Nudge centre 412.9, reminder row centre 413, banner centre 547; Done centre 570, macro strip centre 408, Maya's row centre 570.

## Files touched

- `src/components/landing/flowDest.jsx` (new): the cards, segments and wires.
- `src/components/landing/flowDestGeometry.js` (new): DEST / FLOW_DEST constants, `destGeometry`, `wirePath`.
- `src/components/landing/FlowDemo.jsx`: three frames per flow, no peer phone or `.lp-flow-link`; result row kept for the engine but `hidden`; stage carries `--dest-h`.
- `src/components/landing/flowFrames.jsx`: `SpotHugo`, `SwitchResult` and their imports removed.
- `src/components/landing/flowEngine.js`: only `HOLDS.spot[3]` and `HOLDS.switch[3]`.
- `src/pages/landingContent.js`: `flows.*.result` replaced by `flows.*.dest.{bell,mail}` / `{targets,roster}`; new srSummaries; `mock.spot.hugo` trimmed to the card strings (+ `caughtUp`); `mock.switch.maya` replaced by `targets` and `joined`; `todayStrings` and `macros()` removed (nothing used them). Every mock string has a `// source:`.
- `src/pages/landing.css`: `.lp-flow-link`, `.lp-flow-peer*`, `.lp-peer`, `.lp-m-hugo` rules removed; layout breakpoints moved to 1200; `.lp-dest*` added. Shared `.lp-flow-step*` rules left byte-for-byte (the feature pages use them).
- Tests: `FlowDemo.test.jsx`, `flowEngine.test.js`, `landingFeatures.test.jsx`, new `flowDestGeometry.test.js`.
- Not touched (`git diff main --stat`): `mockKit.jsx`, `mockKit.css`, `featureFrames.jsx`, `DuoFlow.jsx`, `useFlowPlayer.js`, `flowGuards.js`, `featurePagesContent.js`, `FeaturePage.jsx`, `featurePage.css`.

## Test and build output

- `npm test -- --run`: `Test Files 72 passed (72)`, `Tests 1028 passed (1028)`.
- Flaky under heavy machine load (load average ~8, one run took 15 min): `src/pages/FeaturePage.test.jsx > /features/switch > shows no "Sample data" label...` and `src/components/landing/DuoFlow.test.jsx > motion guards: switch > click, Enter and Space toggle...` timed out at 5000ms once; both pass on every other run, and neither file changed on this branch.
- `npm run build`: passes. `npx eslint src/components/landing src/pages`: 0 errors (9 pre-existing hook warnings in ClientView, CoachDashboard, Dashboard, Log).
- Motion guards: `flowGuards.js` unchanged and passing for both landing flows; the landing CSS motion test (opacity/transform only) covers the new `.lp-dest*` rules. No `stroke-dashoffset`.

## Sizes (gzip -9, vs main 79eaef7)

| Asset | main | branch | delta |
|---|---|---|---|
| Landing entry JS (`index-*.js`) | 120,664 B | 120,571 B | **-93 B** |
| Entry CSS (`index-*.css`, holds landing.css) | 26,613 B | 27,294 B | **+681 B** (budget 0.6 KB, over by ~70-80 B; round 2 added 37 B) |
| FeaturePage JS chunk | 12,271 B | 12,272 B | +1 B (Vite: 12.37 KB both; the byte is a renamed import hash) |
| FeaturePage CSS | 5,465 B | 5,465 B | 0 (same hash `CWvD7fs7`) |

Destination DOM: the column holds about 31 elements (Flow A) and 38 (Flow B), tested `<= 40` in `FlowDemo.test.jsx`; the wires SVG adds 7 (main's peer phone was ~120). CLS over one loop: 0 at 390 and 1512 for both flows. `scrollWidth == clientWidth` at 375, 390 and 1512. Smallest card text 11px (computed). Contrast: muted on card 5.20:1, muted on the macro panel 4.81:1, amber on the new tint 9.19:1, cue on the band 5.10:1, label 17.56:1, banner subject 10.05:1.

## Screenshots

`docs/features/data-flow/screenshots/` (2x, built preview, then stopped):
- `{spot,switch}-{1512,390}-{start,mid,final,reduced}.png` (start = step 1 playing, destination at rest; mid = lines lighting; final = held result; reduced = prefers-reduced-motion).
- `{spot,switch}-{1280,1199,1024,768,375}-{mid,final}.png` for the layout switch.
- `approved/before/` (main) and `approved/after/` (branch), 1x, reduced motion: the four feature pages at 375 and 1512 (full page), `#f-history` at 375 and 1512, and the coach's phone at each of steps 1-3 for both flows at 1280 and 375.

`docs/features/data-flow/compare/`: `landing-spot-bell.png`, `landing-spot-mail.png`, `landing-switch-targets.png`, `landing-switch-roster.png` (each card at its final state beside its reference), `landing-spot-phone.png`, `landing-switch-phone.png` (the unchanged coach's phone beside the real screen).

### Approved pages: pixel diff

| Shot | Diff |
|---|---|
| `/features/switch`, `/weekly-report`, `/who-needs-you-today`, `/check-ins` at 375 and 1512 | **0 px** each |
| `#f-history` at 1512 | **0 px** |
| `#f-history` at 375 | 1,061 px with a max channel delta of **1/255** (raster rounding: the row sits lower on the page because Flow B's stage is taller on phones). No visible change. |
| Coach's phone, steps 1-3, 1280 | 467-904 px, max delta 3-27/255, confined to anti-aliasing (home indicator, screen corners, the FAB's shadow). Same position and size as main (probed: x 480, y 2088.391, 300 x 629.359 both). |
| Coach's phone, steps 1-3, 375 | 130-3,063 px, max delta <= 30/255; two shots of the same branch build already differ by 179-607 px here, so this is compositor noise, not markup. |

So: zero on every approved page; the phone (which is the source, not an approved page) differs only by sub-visible raster noise. A main-versus-main reshoot is 0 everywhere, which is how the noise was told apart.

## Deviations (each also in team-log.md where it needs an owner)

1. **Flow A source y is 413, not ux.md's 361.** 361 is main's old connector height (Hugo's name line); the Nudge button's centre measures 412.9. The column's top is therefore 321, not 269.
2. **Switch result hold is 4000, not 4200.** 4200 makes the loop 13.15s and breaks the shared motion guard's 10-13s rule (`flowGuards.js`, which the spec says stays unchanged). The last beat ends at 1950, so the final state still holds 2s.
3. **Maya's row shows "History: none"** under "Joined today". The real phone row prints `historyLine` for clients in their first 14 days (`CoachDashboard.jsx:807`, `historySummary.js:32`), as the reference roster's new client (Iris) shows. True-to-UI wins over the lighter string count. Row card 76px, not 60.
4. **AC 3 string counts.** Flow A draws 11 visible strings at the final state (spec: 10), because the avatar's initials count; Flow B draws 20 (spec: 14). ux.md's own targets card already has 12 cell strings, so 14 was not reachable with the approved design. Pinned in `FlowDemo.test.jsx` so it cannot creep.
5. **Targets card is 96px, not 84** (label 14 + value 22 + sub 14 + bar at 11px and above inside 6px + 10px padding does not fit 84). Cell label tracking 0.04em, as ux.md says (the app uses 0.08em; 0.08 does not fit CALORIES in a 62px cell at 11px).
6. **Bar thickness 4px** (app 6px) inside the excerpt, so the card stays light; notch drawn as the app does it (a 2px gap in the panel colour at 80%).
7. **Mail card colours are mockKit's banner** (`rgba(52,52,56,0.9)`, blue Mail tile), not ux.md's `rgba(38,38,38,0.92)`: the brief said reuse the existing mock. No real Gardnr screen exists for it; its compare image pairs it with main's approved banner mock.
8. **All destination transitions are 250ms** (ux.md: 200 for the caught-up fade, 300 for the banner and row). One shared rule with a per-piece `--d` delay saved ~60 B of CSS.
9. **Result row**: kept in the DOM with `hidden` (and a landing-scoped `display: none`) because the engine and the shared guards address the result as step n; it is never visible or focusable.
10. **Landing CSS +681 B gzip** (+644 in round 1, +37 for the round 2 shells), over the 0.6 KB budget by ~70-80 B. The JS shrank 93 B, so the page's total entry weight grew ~0.59 KB.
11. **Apostrophes are typographic** (`Hugo’s notices`, `You’re all caught up.`) as everywhere else in `landingContent.js`; copy.md writes them straight.
12. The `feat` commit's tests are updated in the following `test` commit (the feat commit alone fails the old FlowDemo tests).

## Round 2 fixes (design review, 2026-12-05)

1. **Rest state shows both card shells.** Before the result beat the second card (Hugo's email, Alex's Clients) sat at opacity 0, so its label and cue floated round an empty gap with a grey line running into it. Now both cards rest at 0.35 like the first: the email card shows the empty banner shell (icon and text arrive at 1250ms), the Clients card shows an empty card (it brightens at 1400ms, Maya's row arrives at 1650ms). Maya's row stays out until its beat, since showing it earlier would claim she had already joined. Only opacity and transform change; the motion guard is untouched. Proof: `screenshots/spot-1512-start.png`, `switch-1512-start.png`, `*-390-start.png`.
2. **Step list keeps 320px at 1024-1199.** The max-width 1199 rule had set the list to 240px, so the approved step descriptions were clamped with an ellipsis ("Hugo Bennett, 6 days no…"). The track is now `minmax(240px, 320px)`, which fills to main's 320 wherever it fits. Proof: `screenshots/{spot,switch}-1199-{mid,final}.png` and the new `{spot,switch}-1024-{mid,final}.png`, every description in full.

Re-measured after round 2: entry CSS 27,294 B gzip (+37 B on round 1, +681 B on main); entry JS and the FeaturePage chunk unchanged (12.37 KB). Approved pages reshot (`approved/after/`): identical to round 1's shots (0 px on all ten), and against main the same as the table below.

## Round 3: right edge (2026-12-05)

Report: in `spot-1512-final.png` and `switch-1512-final.png` the cards ("Done", the Mail card, the Clients row's "...") seemed to run flush to the window edge and look clipped.

Measured first (Playwright on the built preview, `getBoundingClientRect` of every `.lp-dest-card` and its furthest-right descendant against the section's `.lp-section-inner` and the window, final state):

| Width | Card right edge | Content right edge | Card to content edge | Card to window | Other sections to window | scrollWidth = clientWidth |
|---|---|---|---|---|---|---|
| 1200 | 1120 | 1120 | 0 | 80 | 80 | yes |
| 1280 | 1160 | 1160 | 0 | 120 | 120 | yes |
| 1440 | 1240 | 1240 | 0 | 200 | 200 | yes |
| 1512 | 1276 | 1276 | 0 | 236 | 236 | yes |
| 1920 | 1480 | 1480 | 0 | 440 | 440 | yes |

All four cards in both flows give the same numbers, and no descendant extends past its card. The cards already end on the content edge, the same right edge as every other landing section (problem band, Features, Founding, FAQ), with at least the 48px section gutter beyond it. Nothing overflows.

Cause: the old shots were element screenshots clipped to the `.lp-flow` box (1040 wide), so the image ended exactly at the card's right border, and the cards looked cut off. That is not how the page renders.

Fix: no CSS or markup change. The layout matches ux.md section 1.1 (320 + 40 + 300 + 80 + 300 = 1040). Narrowing the cards or the connector to make room inside the content box would break the approved geometry (a card narrower than 300 cannot hold the four macro cells at 11px or more). Instead, `{spot,switch}-{1280,1512}-{mid,final}.png` are retaken at full window width (clip from x = 0 to the window's width, the flow plus 24px above and below, scrolled clear of the sticky nav), so the right margin is visible. The step list, the coach's phone, the motion and the approved pages are unchanged. The other widths. shots are not retaken. Screenshots are local only (`docs/features/*/screenshots/` is in `.git/info/exclude`), as in rounds 1 and 2.

Tests: `Test Files 72 passed (72)`, `Tests 1028 passed (1028)`. Build: `built in 412ms`. Preview on 5313 stopped.

## Round 4: imported-history line (founder decision, 2026-12-05)

The founder ruled that "History: none" reads like something is missing for a normally added client, and "History: N · M imported" is over-detailed. An empty field drops its label and value together; detail belongs on the record. This supersedes deviation 3 above.

- **Roster** (`CoachDashboard.jsx:805-807`, first 14 days only, unchanged window): nothing when no history was imported or the read failed; one muted word "Imported" when something was.
- **Client record header** (`ClientView.jsx:2973-2976`): nothing when none; otherwise "84 days · 20 weigh-ins imported", "84 days imported" or "20 weigh-ins imported", singulars kept. No "History:" label.
- **Copy and logic**: `COACH_HISTORY` in `src/utils/setupGuideCopy.js` loses `none` and the label; `short` is now "Imported". `historyLine` (`src/utils/historySummary.js`) returns null for none. Tests in `historySummary.test.js` cover none rendering nothing on both surfaces, each variant, singulars and no "History" label.
- **Landing mocks**: "History: none" removed from Iris's row meta (both rosters), Hugo's record and Maya's "Joined today" row in the switch-flow destination (now MO / Maya Ortiz / Joined today). The unused `.lp-dest-rmeta` rule is gone. `FlowDemo.test.jsx` pins 19 destination strings (was 20) and asserts no History or Imported in Maya's row. No approved feature page rendered "History: none", so none changed (one source comment in `featurePagesContent.js` updated).
- **Join** (`Join.jsx:292`): "It's free for you. Your coach covers it." (em dash removed; no other copy had the string).

Not fixed, reported only: em dashes in rendered copy in `src/pages/ConsumerHealthData.jsx` (three legal list items) and the document title `'Gardnr — Client tracking for nutrition coaches'` (`landingContent.js:78`). No other "History:" UI string exists in `src`.

Screenshots (local only): `screenshots/switch-1512-final.png`, `screenshots/switch-390-final.png`, retaken against the rebuilt preview on 5313 (left running). No horizontal scroll at either width.

Tests: `Test Files 72 passed (72)`, `Tests 1029 passed (1029)`. Build: `built in 209ms`.

## Claims check

- No new string contains live, instant, real time, now, automatically or push (tested in `landingFeatures.test.jsx`); no em dash; no price, trial, card or competitor; no Suggested meals; no "graded" in Flow B.
- The email is drawn only with its condition; the bell cue names both ends (log or 48 hours). The roster cue says when Alex sees the row; nothing says he is told.
- Status is plain coloured text (grey `Joined today`, amber reminder sub); no pill, no dot; no Logo or stand-in in any card (tested: no `img` in the destination).

## Go-live checklist

There is no `design.md` for this feature (no architect pass), so there is no checklist to copy. This change is front-end only: no migration, no edge function, no env var, no data path.
1. Founder approves both flows on a local preview (`npm run build`, `npx vite preview --port 5313 --strictPort`, then stop it).
2. Designer review (ux.md §8) on the screenshots above; PM signoff.
3. Merge `feat/data-flow` to main when the founder says go; Vercel deploys on push (no manual `vercel deploy`).
4. After deploy: open gardnr.fit at 390 and 1512, check both flows loop, and that the four feature pages and Bring their history look as before.
