# Referral tracking: design review, round 1

Owner: product designer. Date 2026-12-03. Reviewed on `feat/referral-tracking` at `a57c887` against `ux.md`, `copy.md` and `docs/design-system.md`.

Method: code only. Per the spec's verification rules, nothing was started (no vite, Supabase, sandbox or seed). Every cell that only a screenshot can settle is **PENDING-visual**, not FAIL, and does not go back to the engineer. It is checked in the founder-approved local run.

**Verdict (round 3): approved, no FAIL.** R2-1 (code) is fixed in `244d248` and re-measured live: Loading and Ready are the same box at all 8 width × theme cells. R2-2 and R2-3 are closed by the amended size budget in `ux.md` and the build meets it, with no code change. Items 11 and 12 stay open for the real-phone end pass. See "Round 3" at the end; round 2's verdict (one code FAIL, two budget misses) is kept below for the record.

**Round 2 verdict (superseded by round 3): changes requested, one code FAIL.** Round 1's code review stands. The founder-approved local run closed all 10 PENDING-visual items that can be checked in a browser: 7 PASS and 3 FAIL. The code FAIL is a 4px layout shift from Loading to Ready, which goes to the engineer. The other two FAILs are size budgets in `ux.md` that the build misses. They are the designer's to settle (amend the budget or ask for a change) and do not go back to the engineer yet. Items 11 and 12 stay open for the real-phone end pass. See "Round 2" at the end.

## Founder rules

| Rule | Result | Evidence |
|---|---|---|
| Status is plain coloured text, never a pill with a dot | PASS | The only status is the `<p role="status">` in `--color-text-dim` (`ReferralSettings.jsx:31-37`, `:178-184`). Copied is the button's own label (`:46-54`). No Pill or Badge is imported. |
| No interpretive sentences, no count (founder Q2) | PASS | The component takes only `isMobile` and keeps only `data.code` from `my_referral()` (`ReferralSettings.jsx:69-77`). Nothing about referred coaches can reach the render. |
| Side panels fixed-size only | PASS | Not applicable. It is an ordinary `SectionPanel` (`Profile.jsx:1175-1179`). |
| No reward, price, trial or credit word or glyph (AC 5) | PASS | Strings `ReferralSettings.jsx:16-27`, both Privacy lines `Privacy.jsx:48`, `:110`. The glyph is user-plus (`sectionIcons.jsx:51`), not a gift or star. |
| No "invite" or "join", no em dash in referral strings | PASS | `ReferralSettings.jsx:16-27`, `NavBar.jsx:258`, `Profile.jsx:659`, `Privacy.jsx:48`, `:110`. |

## S1. Profile section "Refer a coach"

| Item | Result | Evidence |
|---|---|---|
| Destination entry, coach-only, last in Coaching after Charts | PASS | `Profile.jsx:659`. One entry feeds the rail, route validator and phone list (`Profile.jsx:678-685`, `:1534`). |
| Section in source order after Charts, before Billing, coach-only, `hideTitle={isMobile}` | PASS | `Profile.jsx:1175-1179`. |
| Glyph: Feather user-plus, distinct from `account` and `coaching`, not `link` or `mail` | PASS | `sectionIcons.jsx:51`. |
| One Panel, depth 1, no inner card or tint (A1) | PASS | `ReferralSettings.jsx:147-191`. The only border belongs to the field. |
| Label and description through `SettingRow stacked`, not hand-styled | PASS | `ReferralSettings.jsx:148`. |
| Control row grid: `minmax(0, 480px) auto` on desktop, `minmax(0, 1fr) auto [auto]` on phone, gap 8, stretch | PASS | `ReferralSettings.jsx:128-134`. Deviation 2 (two columns on desktop, where Share never renders) is accepted. It renders the same as an empty third `auto` column. |
| Field read-only, `aria-label`, full URL with origin, selects on focus and click, `min-width: 0`, `--color-text` | PASS | `ReferralSettings.jsx:158-166`. `Field` forwards the ref as a prop (React 19, `Field.jsx:7`, `:19-22`). `controlStyle` keeps `--color-text`, so the field does not look disabled. |
| URL 40 characters or fewer | PASS | `https://www.gardnr.fit/?ref=` plus 10 characters is 38 (`referral.js:17`, architect answer in `team-log.md`). |
| Copy: `Button` `muted` `sm`, takes the field's height (D2), not primary | PASS | `ReferralSettings.jsx:41`, `:168`. `height: auto` overrides sm's fixed 30px (`Button.jsx:61`) and the grid stretch gives it the field's height. |
| Share: phone only and only where `navigator.share` exists, URL only, AbortError silent | PASS | `ReferralSettings.jsx:115-126`, `:171-175`. |
| Status line: one always-mounted `<p role="status" aria-live="polite">`, `--text-sm`, `--color-text-dim`, margin 0, no focusable child | PASS | `ReferralSettings.jsx:31-37`, `:178-184`. It renders in every phase, including Loading and Unavailable. |
| Try again is a sibling after the `<p>`, Unavailable only | PASS | `ReferralSettings.jsx:185-189`. |
| Spacing: description to row 12, row to status 8, status to Try again 8, nothing else | PASS | 12 = SettingRow gap 8 (`SettingRow.jsx:74`) + wrapper 4 (`ReferralSettings.jsx:149`). Status margin 8 only when visible below the row (`:181`). Try again 8 (`:186`). Deviation 3 is accepted. |
| All colours are tokens, with no literal | PASS | `ReferralSettings.jsx:31-37`. `--space-4` and `--color-text-dim` exist in both themes (`index.css:38`, `:155`, `:248`). |
| No `title` tooltip (D5) | PASS | There is no `title` attribute in `ReferralSettings.jsx`. The `title` on `SectionPanel` is the Panel header prop. |
| Words verbatim from `copy.md` | PASS | `ReferralSettings.jsx:16-27` matches `copy.md:19-29`. The menu label matches (`NavBar.jsx:258`). |

### States

| State | Result | Evidence |
|---|---|---|
| Loading: Skeleton in the field's slot, Copy and Share disabled, status empty | PASS (code) / **FAIL-visual (shift)** | `ReferralSettings.jsx:153-156`, `:168`, `:172`. Round 2: the skeleton is 43px and the field 39px at 768 and wider (42px at 375), so the row shrinks when the link arrives. See R2-1. |
| Ready | PASS | `ReferralSettings.jsx:77`, `:157-166`. Test `ReferralSettings.test.jsx:35`. |
| Copied: label plus check, `.sr-only` announcement, 2000ms, a re-click restarts the timer, width stable | PASS | `ReferralSettings.jsx:29`, `:46-54`, `:98-105`, `:141`. The check uses `currentColor` (`Icon.jsx:118`). Deviation 1 (both labels stacked in one grid cell) meets "width does not change" more exactly than a pixel min-width. Test `:71`. |
| Copy failed: field selected, dim visible line, not red, cleared on next success or on leaving | PASS | `ReferralSettings.jsx:106-112`, `:140`, `:99`. Leaving unmounts the section (`SectionPanel`, `Profile.jsx:88`). Test `:84`. Note: focus moves to the field so that `select()` works. That is acceptable, because the line is announced through the live region and Tab returns to Copy. |
| Shared (phone): nothing changes | PASS | `ReferralSettings.jsx:115-122`. |
| Unavailable: no field or buttons, dim line, Try again after the `<p>`, retry shows Loading and empties the line | PASS | `ReferralSettings.jsx:88-92`, `:139`, `:150`, `:185-189`. Test `:55`. |
| Returning user is identical to Ready | PASS | The component holds no time-based state. |
| Referred 0 / 1 / many are identical (AC 16) | PASS | By construction, the only input is the code (`ReferralSettings.jsx:69-77`). Test `ReferralSettings.test.jsx:46`. |
| Dismissed | PASS (n/a) | Nothing to dismiss. |
| Empty roster or first-run is unchanged | PASS | The diff `8c6ac16..a57c887` touches no CoachDashboard or first-run file. |
| Solo or client: no row, no section, route falls back | PASS | `Profile.jsx:659`, `:1175`, `:684-685`. |

## S2. Account menu item

| Item | Result | Evidence |
|---|---|---|
| Coach-only `gnav-menu-item` after Profile and before the separator, no icon | PASS | `NavBar.jsx:250-260`. |
| Active state: Refer a coach active on its route, Profile not active there | PASS | `NavBar.jsx:246`, `:256`. |
| Desktop and tablet only (phone avatar still links straight to Profile) | PASS | The phone branch returns early at `NavBar.jsx:138`, so the menu is never built there. |
| Focus order Profile, Refer a coach, Sign out | PASS | DOM order `NavBar.jsx:243-265`. |
| Label fits 188px at `--text-sm` | PASS | 13 characters against a budget of about 26. Round 2: one line, no overflow (`scrollWidth` = `clientWidth`) at 768, 1280 and 1512 in both themes. Screenshots `menu-referral-*.png`. |

## S3. Phone list row

| Item | Result | Evidence |
|---|---|---|
| A `.cv-dest-row` with the glyph and chevron, last in Coaching, glyph `aria-hidden` | PASS | `Profile.jsx:1525-1538` iterating the destinations. |

## S4. Privacy lines

| Item | Result | Evidence |
|---|---|---|
| Section 1: one `<li>` at the end of the list, styled like its siblings, `privacy.referral` verbatim, within 2 sentences and 320 characters | PASS | `Privacy.jsx:48`. |
| Section 4: `privacy.referral_storage` as the last sentence of the paragraph (PM accepted, AC 15) | PASS | `Privacy.jsx:110`. |
| "Last updated" date is left for the founder at go-live | PASS | Unchanged, as ruled. Listed in `build-notes.md`. |

## S5. Data export

| Item | Result | Evidence |
|---|---|---|
| No UI change. The key is plain `referral` holding the own code, `referred` and `referred_at`, never the referrer | PASS | `Profile.jsx:401`, `:444-446`. The Data row is untouched. |

## F4. Referred coach sees nothing new

| Item | Result | Evidence |
|---|---|---|
| Landing and signup form unchanged. The code is stripped from the URL before render, and an invalid code is silent | PASS | `main.jsx:1-3`, `referralCapture.js`. `Login.jsx` changes only the signup metadata and the clear, with no new field or message. `Join.jsx` and `RolePicker.jsx` only clear the code. |

## Accessibility

| Item | Result | Evidence |
|---|---|---|
| Focus order: field, Copy, Share, Try again | PASS | DOM order `ReferralSettings.jsx:157-189`. |
| One live region, visible, with no `aria-live` on the button | PASS | `ReferralSettings.jsx:178-184`. |
| The hidden label in Copy is not read twice | PASS | `visibility: hidden` takes it out of the accessibility tree (`ReferralSettings.jsx:50-51`). |
| Glyphs `aria-hidden` | PASS | `Icon.jsx:122`, `Profile.jsx:1531`. |
| No animation of its own | PASS | The label swap is instant. |

## The matrix (round 1 list; results in Round 2 below)

These cells cannot be judged from code. They are not FAILs and do not go back to the engineer.

1. Loading, Ready, Copied, Copy failed and Unavailable at 375, 768, 1280 and 1512, in light and dark (40 cells).
2. The Loading skeleton matches the field's height exactly, with no shift when the link arrives (deviation 4).
3. Copy and Share match the field's height (around 41px) at every width, and the Copy/Copied width does not change.
4. Description line counts: at most 3 lines at 375, at most 2 at 768, 1 line at 1280 and 1512.
5. The full URL is visible in the field at 768, 1280 and 1512, and scrolls inside the field at 375.
6. Panel body height budget: 190px or less at 375, 150px or less at 768, 1280 and 1512, plus 20px with a visible status line.
7. The read-only field does not look disabled in light mode.
8. Account menu item at 768, 1280 and 1512 in both themes: fits on one line, and the active state appears only on the referral route.
9. Phone list row: the glyph renders cleanly at 17px beside its siblings.
10. AC 16 identity: the section is pixel-identical with 0, 1 and many referrals, at 1280 dark and 375 light.
11. Copy failed on iOS Safari: `select()` on a read-only input actually highlights the text (on real phones, deferred to the founder's single end pass).
12. Share sheet on a real phone carries the URL only (deferred to the founder's single end pass).

## Round 2: the local run (2026-12-03)

Run against the already-running referral app (`http://localhost:5200`, local Supabase, referral migration applied), on `feat/referral-tracking` at `702727f`. Nothing was started, stopped, reset or reseeded. Playwright Chromium, `deviceScaleFactor` 2. I signed in as a throwaway coach (`reftest-coach-a@example.com`, created through the admin API). For AC 16 I made six throwaway referred coaches and inserted their `referrals` rows with the service role. All seven accounts were deleted afterwards (each returned 200, and 0 `reftest-` profiles remain). The founder's four accounts were not touched.

How each failure state was forced:
- **Loading:** `page.route('**/rpc/my_referral*')` held the request until after the screenshot, then released it so the Ready box could be measured in the same page.
- **Unavailable:** the same route answered 500.
- **Copy failed:** `navigator.clipboard.writeText` was replaced by a stub that rejects with `NotAllowedError`, which is what a permission denial produces.
- **Copied:** the clipboard permission was granted, and the clipboard then held exactly the field's URL.
- **Share:** headless Chromium has no `navigator.share`, so it was stubbed at 375 to show the worst case (field + Copy + Share), which is what iOS Safari and Android Chrome render.

The app runs locally, so the URL is `http://localhost:5200/?ref=ypv9gaznx6` (37 characters). The production length was checked separately (row 5).

All screenshots are in `docs/features/referral-tracking/screenshots/`. I looked at every one.

### Results for round 1's matrix list

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | Loading, Ready, Copied, Copy failed and Unavailable at 375, 768, 1280 and 1512, light and dark (40 cells) | PASS except Loading (R2-1) | `{loading,ready,copied,copyfailed,unavailable}-{375,768,1280,1512}-{light,dark}.png`. Every cell renders the state `ux.md` describes. Copied shows the check plus "Copied", with an empty-looking status line (height 0, holding the sr-only "Link copied"), and reverts to "Copy" after 2s. Copy failed selects the whole value (`selectionStart` 0 to 37, field focused) and shows the line in `--color-text-dim` (rgb 59,63,69 light / 207,207,207 dark), not red. Unavailable has no field or Copy, shows the dim line, and Try again sits below it. Colours follow the theme in every cell. |
| 2 | Skeleton matches the field height, no shift when the link arrives | **FAIL** (R2-1) | Skeleton 43px against field 39px at 768, 1280 and 1512, so the panel body goes from 149.5 to 145.5. At 375 it is 43 against 42 (body 169 to 168). Widths match (480 / 127.6). |
| 3 | Copy and Share match the field height, Copy/Copied width stable | PASS | Buttons are 39px beside a 39px field at 768 and wider, and 42/42 at 375. Copy is 87.4px both before and after the swap, at every width and in both themes. |
| 4 | Description lines: at most 3 at 375, at most 2 at 768, 1 at 1280/1512 | PASS | 2 lines (39px) at 375. 1 line (19.5px) at 768, 1280 and 1512. |
| 5 | Full URL visible at 768+, scrolls inside the field at 375 | PASS | Local URL: `scrollWidth` 478 = `clientWidth` 478 at 768, 1280 and 1512. Production length, set into the same field: `https://www.gardnr.fit/?ref=ypv9gaznx6` (38 characters) also gives 478 = 478 at all three widths, both themes. At 375 the content is 320 wide in a 126px field, so it scrolls inside itself. |
| 6 | Panel body height: ≤190 at 375, ≤150 at 768+, plus 20 with a visible status line | PASS at rest / **FAIL** with a visible status line (R2-3) | Body at rest: 168 (375) and 145.5 (768, 1280, 1512). Loading 169 / 149.5. Unavailable 183.5 / 164 (within budget). Copy failed: 215 at 375 (budget 210) and 173 at 768+ (budget 170). |
| 7 | Read-only field does not look disabled in light | PASS | Text is rgb(22,24,28) = `--color-text` `#16181c`, not `--color-muted` `#5f6469`. Background is `--color-bg` rgb(244,245,244) with the normal border. On screen it reads as a filled field, the same as Client email on the client list (`ready-*-light.png`). |
| 8 | Account menu item at 768, 1280 and 1512, both themes: one line, active only on the referral route | PASS | `menu-referral-{768,1280,1512}-{light,dark}.png`: Refer a coach is active (green text) and Profile is not. `menu-clients-*.png`: neither is active. The menu stays 220px wide. Items are 37.5px high, the same as the existing Profile item (`ux.md` said 36, but the class is unchanged). Order is Profile, Refer a coach, separator, Sign out. |
| 9 | Phone list row: glyph renders cleanly at 17px beside its siblings | PASS | `phone-list-375-{light,dark}.png`. The user-plus glyph is 17×17 with `aria-hidden="true"`, and the row is 54px like its siblings. It is last in Coaching, after Charts, and tapping it opens `/profile/referral`. The rail (`rail-{1280,1512}-{light,dark}.png`) shows the same glyph, active under Coaching, with `aria-current="true"`. At 768 the rail item exists but is hidden (`.cv-rail` hidden below 1024, as designed). |
| 10 | AC 16: identical with 0, 1 and many referrals at 1280 dark and 375 light | PASS | `ac16-{0,1,many}-1280-dark.png` and `ac16-{0,1,many}-375-light.png` (element shots of `#section-referral`). "Many" is 6 `referrals` rows naming the coach (confirmed by a service-role select). The pixel diff of 0 against 1 and 0 against many found **0 differing pixels** in both the section shots and the full-page shots (2560×1800 and 750×2358), in both viewports. |
| 11 | Copy failed on iOS Safari: `select()` highlights the text | Real-phone end pass | Chromium highlights the selection (`copyfailed-*.png`). iOS is left for the founder's single real-phone pass. |
| 12 | Share sheet on a real phone carries the URL only | Real-phone end pass | Code: `ReferralSettings.jsx:119`. |

### FAILs

**R2-1 (code, engineer): the Loading skeleton is taller than the field, so the row shifts when the link arrives.** `ReferralSettings.jsx:156` sizes the skeleton as `calc(var(--text-base) * 1.5 + 22px)` (14 × 1.5 + 22 = 43px). The field (`controlStyle`, `src/components/ui/controlStyle.js:13-23`) sets no `line-height`, so the input uses `normal`: 17px plus 22 is 39px at 768 and wider, and 42px at 375 (the phone input font is larger). Result: a 4px jump at 768, 1280 and 1512, and 1px at 375. This breaks the `ux.md` S1 Loading rule ("a Skeleton of the field's exact height … so nothing shifts on load"). Any fix just has to make the skeleton's height equal the field's at both sizes. One way is to give the slot the field's rendered height, rather than computing it from a line-height the input does not use. Evidence: `loading-1280-light.png` against `ready-1280-light.png`, with box sizes measured in the page.

**R2-2 (budget, designer): at 375 the field is 127.6px, against `ux.md`'s "about 190px with Share".** The row is 293px: field 127.6, gap 8, Copy 87.4, gap 8, Share 62. Copy is 87.4px wide because its cell is sized for the hidden "✓ Copied" label (deviation 1, which keeps the width stable as `ux.md` asks). On screen the field shows only `http://localho…` (`ready-375-*.png`). Copy does not depend on seeing the URL, which `ux.md` already accepted for 375, and the Copy/Copied width stability that this costs is itself a `ux.md` rule. So this is a size-budget miss, not a broken state. It does not go back to the engineer until the designer decides between amending the budget and asking for a narrower Copied form at phone width.

**R2-3 (budget, designer): with Copy failed visible, the panel body is 3px over budget at 768 and wider and 5px over at 375.** The budget's "+20px" for a visible status line did not count the 8px row-to-status gap that `ux.md` S1 itself sets, nor the second line that the 66-character `referral.copy_failed` (within its 80-character limit) needs at 375. Actual growth is +27.5 at 768 and wider (8 + 19.5) and +47 at 375 (8 + 2 × 19.5). The code follows the spacing spec exactly, so this is an inconsistency inside `ux.md`, and it is the designer's to fix in the budget table.

### Measurements (CSS px)

| | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| Panel body, Ready | 168 | 145.5 | 145.5 | 145.5 |
| Panel body, Loading | 169 | 149.5 | 149.5 | 149.5 |
| Panel body, Copied | 168 | 145.5 | 145.5 | 145.5 |
| Panel body, Copy failed | 215 | 173 | 173 | 173 |
| Panel body, Unavailable | 183.5 | 164 | 164 | 164 |
| Panel header | hidden | 47.4 | 47.4 | 47.4 |
| Description lines | 2 | 1 | 1 | 1 |
| Field h × w | 42 × 127.6 | 39 × 480 | 39 × 480 | 39 × 480 |
| Skeleton h × w | 43 × 127.6 | 43 × 480 | 43 × 480 | 43 × 480 |
| Copy h × w (Copy / Copied) | 42 × 87.4 / 87.4 | 39 × 87.4 / 87.4 | same | same |
| Share h × w | 42 × 62 | n/a | n/a | n/a |
| Try again h | 30 | 30 | 30 | 30 |
| Status line h (Copied / Copy failed / Unavailable) | 0 / 39 / 19.5 | 0 / 19.5 / 19.5 | same | same |
| URL `scrollWidth` / `clientWidth` (local, 37 chars) | 320 / 126 | 478 / 478 | 478 / 478 | 478 / 478 |
| URL fit, production length (38 chars) | n/a | 478 / 478 | 478 / 478 | 478 / 478 |

Light and dark measured identically in every cell.

### Screenshot index

- State matrix (40): `{loading,ready,copied,copyfailed,unavailable}-{375,768,1280,1512}-{light,dark}.png`
- Account menu (12): `menu-referral-{768,1280,1512}-{light,dark}.png` (on the referral route) and `menu-clients-{768,1280,1512}-{light,dark}.png` (on the client list)
- Rail (4): `rail-{1280,1512}-{light,dark}.png`
- Phone Profile list row (2): `phone-list-375-{light,dark}.png`
- AC 16 (6): `ac16-{0,1,many}-1280-dark.png` and `ac16-{0,1,many}-375-light.png`

AC 11 (the security tests) is recorded by the PM, not here.

## Round 3: re-check of R2-1, R2-2 and R2-3 (2026-12-03)

Run against the already-running referral app (`http://localhost:5200`, local Supabase) on `feat/referral-tracking` at `244d248`. Nothing was started, stopped, reset or reseeded. Same method as round 2: Playwright Chromium, `deviceScaleFactor` 2, `navigator.share` stubbed at 375 for the worst-case row, `my_referral` held by `page.route` for Loading and then released to measure Ready in the same page, `clipboard.writeText` rejected with `NotAllowedError` for Copy failed. I signed in as a fresh throwaway coach (`reftest-coach-r3@example.com`, created through the admin API) and deleted it afterwards (200, 0 `reftest-` profiles remain). The founder's four accounts were not touched. The engineer's own live check (`build-notes.md`, round 3) agrees with every number below; this run was independent of it.

| # | Item | Result | Evidence |
|---|---|---|---|
| R2-1 | Loading skeleton is the field's exact size, nothing shifts when the link arrives (`ux.md` S1 Loading row, matrix row "no layout shift") | **PASS** | Code: `ReferralSettings.jsx:159-162`. The slot holds a hidden copy of the real field (same inline style as `:171` plus `visibility: hidden`) with the Skeleton at `inset: 0`, so the height comes from `controlStyle` and `index.css` and there is no number in the component. Live, all 8 cells: slot = skeleton = Ready field, 127.6 × 42 at 375 and 480 × 39 at 768, 1280 and 1512, light and dark. Panel body 168 → 168 at 375 and 145.5 → 145.5 at 768+. Copy (and Share at 375) keep the same y and height across the swap (258.6 at 375, 266.5 at 768+). |
| R2-1a | The hidden copy adds nothing for keyboard or screen-reader users | **PASS** | `ReferralSettings.jsx:159-160`: wrapper `aria-hidden="true"`, input `tabIndex={-1}`, no `aria-label`. Live: the only input in the section during Loading sits inside the `aria-hidden` wrapper; Copy and Share are `disabled` (`:174`, `:178`), as the `ux.md` Loading row asks. Test: `ReferralSettings.test.jsx` "Loading sizes the skeleton by a hidden copy of the field". |
| R2-1b | Skeleton still reads as a skeleton in both themes, tokens only | **PASS** | `loading-{375,768,1280,1512}-{light,dark}.png` (re-shot this round). Skeleton fill rgb(228,230,228) light and rgb(36,36,36) dark, from the `Skeleton` primitive; no literal added. |
| R2-2 | Field at 375 with Share ≥ 120px (amended `ux.md` budget table) | **PASS** | 127.6px in Ready, Loading and Copy failed, both themes. Row: field 127.6 + 8 + Copy 87.4 + 8 + Share 62. |
| R2-3 | Panel body with a visible status line ≤ 238 at 375, ≤ 178 at 768+ (amended budget) | **PASS** | Copy failed: 215 at 375 (status 39, 2 lines) and 173 at 768, 1280, 1512 (status 19.5, 1 line), both themes. Unavailable stays 183.5 / 164 (round 2). Correction to round 2's note: `referral.copy_failed` is 65 characters, not 66; `ux.md` already says 65. |
| — | Every other round 2 cell | PASS, unchanged | `244d248` touches only the Loading branch (`ReferralSettings.jsx:152-162`), so Ready, Copied, Copy failed, Unavailable, the menu, rail, phone row and AC 16 screenshots from round 2 still stand. Copy failed was re-measured above and matches round 2 exactly. |

### Measurements, round 3 (CSS px, light = dark in every cell)

| | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| Panel body, Loading / Ready | 168 / 168 | 145.5 / 145.5 | 145.5 / 145.5 | 145.5 / 145.5 |
| Skeleton h × w / Ready field h × w | 42 × 127.6 / 42 × 127.6 | 39 × 480 / 39 × 480 | same | same |
| Panel body, Copy failed (budget) | 215 (≤ 238) | 173 (≤ 178) | 173 (≤ 178) | 173 (≤ 178) |
| Field width (budget) | 127.6 (≥ 120) | 480 | 480 | 480 |

Screenshots replaced this round: `loading-{375,768,1280,1512}-{light,dark}.png` (8). Script: `referral-shots/r3.mjs` in the session scratchpad (not committed).

Still open, not FAIL: items 11 (iOS select-on-fail) and 12 (real share sheet) for the founder's single real-phone end pass.
