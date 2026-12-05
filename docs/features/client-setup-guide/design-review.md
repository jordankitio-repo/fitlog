# Client setup guide: design review, round 2

Owner: designer · 2026-12-04 · round 2 · branch `feat/client-setup-guide` at bf4dc91 (round 1 was at 267d73d)
Reviewed against: `ux.md` rev 1 (every state table and the §9 matrix), `docs/design-system.md`, the founder rules, and spec ACs 1-28 where they touch look and flow.
Skill loaded: `gardnr-design` (read `docs/design-system.md`). `webapp-testing` not used: no app is running, and I started none.
Method: read from the code. I ran the feature's unit tests (`npx vitest run` on the 6 setup-guide test files: 142 passed). I measured contrast from the token values in `src/index.css`. Every **[S]** cell (screenshot or device) is **PENDING**, not FAIL.
Round 2 scope: only what changed since round 1. `git diff c651c6f bf4dc91` touches `src/index.css` (one token, +2 lines), `docs/design-system.md` and `build-notes.md`. No JS, JSX or edge-function file changed, so every round-1 PASS stands. I re-checked R1 and every use of the changed token, and moved the `index.css` line references after line 271 down by 2 to match the new file.

## Verdict

**Approved from code: 0 FAIL.** R1 is fixed. Light `--color-success` is now `#15803d` (`src/index.css:273`). I measured it again myself: 4.88:1 on the panel `#fbfcfb`, 4.59:1 on the page `#f4f5f4` and 5.02:1 on white, all above the 4.5:1 floor for 14px text. Dark `#34d399` is unchanged (9.58:1). Everything that can be checked from code passes. The screenshot and device cells are still PENDING until a running app or the founder's real-phone pass exists.

Round 1 verdict, kept for the record: 1 FAIL, light "Done" at 3.20:1 (R1).

## Round 2: R1 fix check (bf4dc91)

| Check | Result | Evidence |
|---|---|---|
| Light `--color-success` is `#15803d`; it is defined once in the light block | PASS | `src/index.css:273`. The only other definition is dark `:119` (`#34d399`, unchanged). |
| Contrast, measured again (WCAG relative luminance) | PASS | 4.88:1 panel `#fbfcfb`, 4.59:1 page `#f4f5f4`, 5.02:1 white |
| Same fix reaches SetupCard "Done" and the ClientView rail success meta | PASS | Both read the token: `SetupCard.jsx:63`, `index.css:2421` |
| Other uses of the token: no new failures | PASS | Every in-app use paints text (for example `CoachDashboard.jsx:1220` "copied"). None uses it as a fill under text or in `color-mix`, so a darker green can only raise contrast. Same hue family, so no status changes meaning. |
| `--compliance-good` left at `#16a34a` | PASS | `index.css:281`. It is a heat-map cell colour chosen for separation, not text. Correctly left out of scope. |
| Design-system doc records the rule | PASS | `docs/design-system.md` "Color tokens": dated note, card-not-white rule. The Enforcement note now quotes both values. |
| No lint-blocked raw hex added in JSX | PASS | The diff touches no JS or JSX. |
| Light "Done" seen rendered (guide, SetupCard, rail) | PENDING [S] | No app running; build-notes marks it PENDING too. |

Note N4 (not blocking, pre-existing, outside this feature's diff): the transactional emails still hard-code `#16a34a` (`supabase/functions/notify-invite/index.ts:126,132`, and the same pattern in `notify-report`, `milestone-reached`, `offboard-client`, `stripe-webhook`). The h2 is large text, so 3.30:1 on white clears its 3:1 floor. The button label is white bold at the default 16px, which is under the 18.66px bold "large" size, so its 3.30:1 misses 4.5:1. This feature did not add or change that button, and round 2 only re-checks what changed, so it is not a FAIL here. I logged it in `team-log.md` as a follow-up: change the email button and heading to `#15803d` (5.02:1) across all five functions in one small fix.

## Founder rules

| Rule | Result | Evidence |
|---|---|---|
| Status is plain coloured text, never a pill with a dot | PASS | "Done" is a bare `<span>`, `src/components/SetupGuide.jsx:40`, `src/index.css:3880-3883`. History is plain grey text, `src/pages/CoachDashboard.jsx:852,918`, `src/pages/ClientView.jsx:2976`. |
| Coach cards: figures only, no interpretive sentence | PASS | `src/utils/historySummary.js:24-33` returns only "History: …" figures or "History: none". No InfoTip, no sentence. |
| Weight change grey | n/a | No weight delta on this branch. |
| Side panels fixed-size | PASS | The History line renders in the header only (`ClientView.jsx:3178` phone, `:3200` desktop). It never enters the ≥1440 panel. |
| No animation in the app | PASS | No `@keyframes`, `animation:` or new `transition:` in the `src/` diff (grep). The chip swap is a plain state change (`SetupGuide.jsx:77-83`), with no `Reveal`. Dismissing the row unmounts it with no fade (`Log.jsx:1999-2019`). |
| Today = today vs goals | PASS | The row is a pointer only and shows only when the selected date is today (`Log.jsx:2001`). |

## 1. Invite email (ux §2)

| State | Result | Evidence |
|---|---|---|
| Placement: after the "Or paste" line, before the footer | PASS | `supabase/functions/notify-invite/index.ts:135-137` |
| Markup: `<h3>` + real `<ol>`, `<strong>` titles, block `<span>` details | PASS | `supabase/functions/_shared/setupGuideEmail.ts:40-58` |
| Styles: h3 16/600, margin 24; ol padding 20; li margin 8; `#111827` / `#4b5563` | PASS | `setupGuideEmail.ts:36-38,49-50`. `#4b5563` on white is 7.56:1. |
| No background, border, image or extra link | PASS | `setupGuideEmail.ts:36-58` |
| New and existing account get the same block | PASS | The block is one call with no interpolation (`index.ts:136`). |
| Plain-text view keeps the order | PASS | Real `<ol>` (`setupGuideEmail.ts:50`) |
| Size: ≤ 120 words | PASS | 89 rendered words (counted from the module). |
| Size: ≤ 560px at 375 in Apple Mail | PENDING [S] | |
| Dark mode (Gmail iOS, Apple Mail) | PENDING [S] | |
| D3: `#888` → `#6b7280` (4.83:1) | PASS | `index.ts:135,137` |

## 2. Join (ux §3)

| State | Result | Evidence |
|---|---|---|
| Loading: `LoadingScreen`, no guide | PASS | Unchanged early return before both guide pieces (`src/pages/Join.jsx:245`). |
| Accept: Safari line after "Your email", before the form | PASS | `Join.jsx:268-272,297` |
| Safari line tokens: `--text-sm`, muted, 1.5, no icon, no card | PASS | `Join.jsx:269-271` |
| Safari line ≤ 90 chars | PASS | iOS 86, other 63 |
| Steps block after the controls, 24px group break | PASS | `Join.jsx:359`. `.setup-join` margin 8 + the column's 16px gap = 24 (`index.css:3868`, `Join.jsx:279-285`). |
| Eyebrow: xs, medium, muted, uppercase, 0.08em | PASS | `index.css` `.setup-eyebrow` |
| List: `role="list"`, aria-label, 20px number column, gap 12, numbers muted `.tnum` `aria-hidden` | PASS | `SetupGuide.jsx:35,60`. `.setup-steps`/`.setup-step` in `index.css:3869-3878` |
| Numbers start at 2; step 2's detail is "This page.", not marked done | PASS | `SetupGuide.jsx:61-63` |
| Step 3, iOS: iOS line + share glyph; other: labelled iPhone + Android lines | PASS | `SetupGuide.jsx:16-29` (deviation 5: the glyph is also on the labelled iPhone line on non-iOS. Accepted: it is the same button.) |
| Code mode and connect mode: same order | PASS | `safariLine` sits before the mode switch (`Join.jsx:297-299`), and the steps come after it (`:359`). |
| Error after load: existing red line in place, guide intact | PASS | `errorLine` unchanged (`Join.jsx:274-276`). |
| Used/invalid/missing, no session: logo, red line, helper, **Sign in** (muted, md, full width) | PASS | `Join.jsx:250-263` |
| Used/invalid, session: helper variant + **Open Gardnr** | PASS | `Join.jsx:256,260`. The session is set before the lookup (`Join.jsx:73-74`), so the label is right on first paint. |
| Native: Safari line and steps 2-3 hidden, step 4 as one paragraph | PASS | `Join.jsx:268`, `SetupGuide.jsx:48-56`. Deviation 2 keeps the "What happens next" eyebrow above the single paragraph. Accepted: it gives the paragraph context and costs one line. |
| Busy: guide static | PASS | No guide state depends on `busy`. |
| Accept button ≤ 600px from the top at 375×667 | PENDING [S] | |
| Steps block ≤ 220px at 375, ≤ 160px at ≥768 | PENDING [S] | |

## 3. Today row (ux §4)

| State | Result | Evidence |
|---|---|---|
| Gate: client, iOS web, not standalone, not native, not dismissed, today, loaded | PASS | `Log.jsx:1999-2002` → `showSetupRow` (`src/utils/setupGuideCopy.js:138-140`). `setupPlatform` checks native first, then standalone (`setupGuideCopy.js:130-134`). There is a unit test for each condition failing on its own. |
| Placement: after the check-in row, before Workouts | PASS | `Log.jsx:1996-2021` |
| No border, background, radius or left icon | PASS | `index.css:3849` |
| Link reuses `.today-due` (muted → dim → text, 140ms colour, focus ring) | PASS | `Log.jsx:2004`, `index.css:3825-3839` |
| U6: chevron beside the text at every width | PASS | The override `index.css:3853` (0,2,1) beats `.today-due svg` (0,1,1). The 4px gap is from `.today-due`. |
| ✕: IconButton, 44×44 at ≤600, 30×30 above, `aria-label` | PASS | `Log.jsx:2008-2018`, `index.css:3851,3854` |
| Dismiss: flag in try/catch, hides in the same render, focus to the day `<h1>`, polite live region | PASS | `Log.jsx:2010-2015,1960,2021`, `setupGuideCopy.js:145-151` |
| Storage blocked: row shows; dismiss hides for the session | PASS | `readSetupRowDismissed` returns false on a throw. React state holds the dismissal. |
| Nothing written to Supabase | PASS | The flag is a `localStorage` key only. There is no `.insert/.update/.upsert` in the diff. |
| Text ≤ 34 chars | PASS | 30 |
| Live region adds no layout gap | PASS | `.sr-only` is `position: absolute` (`index.css:3312`), so it is outside the column's flex gap. |
| Rendered row, 375 / 768 / 1280, light and dark; dismissed after reload | PENDING [S] | |

## 4. Profile › Data guide (ux §5)

| State | Result | Evidence |
|---|---|---|
| Profile loading / coach / solo: no guide | PASS | `Profile.jsx:1417` (`role === 'client'` only), `:1426` (solo path unchanged) |
| Placement: directly above HistoryImport, no new Panel, existing divider | PASS | `Profile.jsx:1417-1424`. Gap 12 = ux's `margin-top: var(--space-12)`. |
| Header: `<h3>` base/medium/text, desc sm/muted/1.5, 2px | PASS | `SetupGuide.jsx:125-126`, `index.css` `.setup-guide-title` / `.setup-guide-desc` |
| 5a iOS tab: steps 1-4, iOS wording, step 2 Done | PASS | `SetupGuide.jsx:133-146` |
| 5a non-iOS: both labelled platform lines | PASS | `SetupGuide.jsx:16-29` |
| "Done": plain text, `--color-success`, normal weight, right-aligned, no pill, dot or check | PASS (R1 fixed in round 2) | `SetupGuide.jsx:40`, `index.css:3880-3883`. Dark: `#34d399` on `#141414` = 9.58:1. Light: `#15803d` on `#fbfcfb` = 4.88:1 (`index.css:273`). It was 3.20:1 in round 1. |
| A step not done carries no label | PASS | `SetupGuide.jsx:40` renders an empty span. |
| 5b standalone: steps 1-3 fold to one unnumbered row + Done, step 4 stays "4", no description | PASS | `SetupGuide.jsx:122-131,144` |
| 5c native: unnumbered "Get the file from your old app" block above HistoryImport | PASS | `SetupGuide.jsx:113-120` |
| Step 4 title differs from "Bring your history" (U3) | PASS | "Get the file from your old app" |
| Chips: `ds-chipstrip`, `role="group"`, aria-label, `Pill` + `aria-pressed`, MyFitnessPal default, not remembered | PASS | `SetupGuide.jsx:76-85` |
| Source steps: nested `<ol>`, sm, text-dim, 1.5, padding 18, gap 4, ≤ 4 × 70 | PASS | `SetupGuide.jsx:86-88`, `index.css` `.setup-source-steps`. No step is over 70 chars (checked). |
| MFP hedge only on MyFitnessPal; fallback on all, margin 8 | PASS | `SetupGuide.jsx:89-90` |
| Chip swap instant | PASS | Plain state change, no transition. |
| HistoryImport states (draft, error, done, list) unchanged below step 4 | PASS | Component unchanged; only its wrapper is new (`Profile.jsx:1421`). |
| Arrival via `#setup-guide`: scroll then focus the heading, no ring | PASS (code) | `SetupGuide.jsx:101-111`, `index.css:3857`, `.setup-guide-title:focus { outline: none }` |
| …lands 16px under the nav | PENDING [S] | See note N1. |
| Text-dim on panel (source steps) | PASS | Dark 11.82:1, light 10.30:1 |
| Size budgets (§5d), no horizontal scroll at 375 | PENDING [S] | |

## 5. Coach History line (ux §6)

| State | Result | Evidence |
|---|---|---|
| Wording: full, days only, weigh-ins only, none; singulars; roster drops "imported" | PASS | `historySummary.js:18-33`, `setupGuideCopy.js:117-125`. Unit tests cover each. |
| Loading: no line | PASS | `setImportSum(null)` at load start (`ClientView.jsx:1603`). The roster's `history` is undefined until stats land → `historyLine` returns null. |
| Read failed: no line, never "none" | PASS | `src/utils/targetHistory.js:144-150` leaves `imports` null. `ClientView.jsx:1637`, `src/utils/clientStats.js:166`. |
| Several imports: sums | PASS | `sumImports` (`historySummary.js:6-16`) |
| Grey only, `.tnum`, no glyph | PASS | `cv-head-facts tnum` (`ClientView.jsx:2976`), `.rost-history` (`index.css:3890-3895`) |
| ClientView <1024: under facts, own line | PASS | `.cv-head-m-name` is a flex column (`index.css:1353`). `ClientView.jsx:3178` |
| ClientView ≥1024: own `<p>`, `--space-2` | PASS | `ClientView.jsx:3200` |
| Not appended to the facts string | PASS | Separate element |
| ClientView: no new request | PASS | Uses the same `fetchTargetHistory` read that replaced `fetchTargetLookup`. The fallback on error stays `constantLookup(data)` (`ClientView.jsx:1634-1638`). |
| Roster: first 14 days only | PASS | `CoachDashboard.jsx:807`, `firstWeek.js` `inFirstDays` |
| Roster desktop: xs muted under the name, ellipsis, not a link | PASS | `CoachDashboard.jsx:918`, `index.css:3890-3894` |
| Roster compact: last line of `rost-m-body`, sr-only comma | PASS | `CoachDashboard.jsx:852`, `index.css:1180,3895` |
| Roster: no request per row | PASS | Rides `computeClientStats`' single `fetchTargetHistory` call (`clientStats.js:54`). |
| Paused, locked, lenses: line independent of status | PASS | `history` is computed apart from `rosterStatus` (`CoachDashboard.jsx:806-807`). |
| Row heights, status column x unchanged, panel height unchanged | PENDING [S] | |

## 6. Accessibility (ux §7)

| Item | Result | Evidence |
|---|---|---|
| Focus order: steps text has no stops; chips → Choose files; link → ✕ | PASS | Only `Pill`, `Link`, `IconButton` and `Button` are focusable (`SetupGuide.jsx`, `Log.jsx:2004-2018`). |
| No new key handlers, no traps | PASS | |
| Visual numbers `aria-hidden`; `<ol role="list">` | PASS | `SetupGuide.jsx:35,60,127` |
| Share glyph `aria-hidden` | PASS | `Icon` sets `aria-hidden="true"` by default (`src/components/ui/Icon.jsx`). |
| "Done" read in the item, as a word | PASS | |
| Colour never carries meaning alone | PASS | |
| Contrast: muted on page and panel | PASS | Dark 5.20:1 on panel; light 5.81:1 |
| Contrast: "Done" | PASS (round 2) | Light 4.88:1 panel, 4.59:1 page (`index.css:273`); dark 9.58:1. Round 1: 3.20:1. |
| Email body text | PASS | 7.56:1; the footer and link lines are 4.83:1. |
| Motion: none added | PASS | See the founder rules table. |
| VoiceOver reading of the compact roster row and of the dismiss announcement | PENDING [S] | |

## 7. §9 matrix summary

Each cell is checked light and dark. Every code-checkable rule in the cells below passes. Round 2 closes the light "Done" contrast (R1) in every 9d state that shows Done: iOS web, non-iOS and standalone.

| Matrix | Code | Screenshot / device |
|---|---|---|
| 9a Email | PASS | PENDING (all 12 cells) |
| 9b Join | PASS | PENDING (all [S] cells) |
| 9c Today row | PASS | PENDING |
| 9d Profile guide | PASS (R1 fixed) | PENDING |
| 9e ClientView History | PASS | PENDING |
| 9f Roster History | PASS | PENDING |

## Round 1 requirement, now closed

**R1 (engineer, FAIL in round 1, PASS in round 2): "Done" in light mode is 3.20:1.** Fix: change the light `--color-success` at `src/index.css:271` from `#16a34a` to `#15803d` (green-700). That gives 4.88:1 on the panel `#fbfcfb`, 4.59:1 on the page `#f4f5f4` and 5.02:1 on white. Dark stays `#34d399`. Then add a line to the colour notes in `docs/design-system.md`.
- **Why a token change, not a local override:** `SetupCard.jsx:63`'s "Done" and `.cv-rail-meta[data-tone="success"]` fail the same way today. A local class would need a raw hex, and lint blocks those for a reason. Every existing use of the token gets more readable, and no hue changes meaning.
- **Not changed:** `--compliance-good` is a separate token, chosen for cell separation, not for text.
- I am the design system's owner and this is a contrast bug fix. It touches other screens, so I logged it for the PM in `team-log.md`.

## Notes (not blocking)

- **N1:** `.setup-guide { scroll-margin-top: 72px }` (`index.css:3857`) assumes a 56px nav. The nav is `56px + env(safe-area-inset-top)` (`index.css:2876,2899`). The only way in is the Today row, which renders only in a Safari tab, where that inset is 0, so it lands right today. If the anchor is ever linked from the home-screen app, use `calc(56px + env(safe-area-inset-top, 0px) + var(--space-16))`.
- **N2:** On a phone, Profile hides the section `<h2>` (`hideTitle`), so the guide's `<h3>` has no `<h2>` above it. This is the same pattern as the other rows in that panel. Leave it.
- **N3:** Deviations 1-8 in `build-notes.md` are accepted as written. E1 (`GUIDE.label`) and E2 (MyFitnessPal Premium-only, iOS 26 Share behind •••) are marketing's to rule on, and the iOS 26 path stays on the founder's real-phone list.
