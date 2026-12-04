# Referral tracking: UX

Owner: product designer. Written 2026-12-03 against spec rev 2.1 (`spec.md`). Words are marketing's (`copy.md`): this file fixes where each string sits and how long it may be, by key. The data model, the URL shape and the capture mechanism are the architect's (`design.md`); this file only states what the screens need from them.

Read on `feat/referral-tracking` at `88dfaf9`: `src/pages/Profile.jsx`, `src/components/NavBar.jsx`, `src/utils/sectionIcons.jsx`, `src/components/ui/SettingRow.jsx`, `src/components/TwoFactorSettings.jsx`, `src/pages/Privacy.jsx`, `docs/design-system.md`.

## The design in one paragraph

The referral link is one new Profile section, **Refer a coach** (key `referral`, label from `copy.md`), coach-only, at the end of the rail's Coaching group. It holds one row: a one-line explanation, the link in a read-only field, and a Copy button beside it. A coach reaches it in two clicks from the client list through a new item in the desktop account menu, or two taps on a phone through the Profile tab's list. Nothing is added to the client list, its empty state, or the first-run setup card. The section looks the same whether nobody, one coach or ten coaches have used the link, because it shows nothing about them (AC 16). The referred coach sees no new UI at all: the landing page and the signup form are unchanged (AC 3).

## Founder rules this design follows

- Status is plain coloured text, never a pill with a dot. This feature has no status. The "Copied" confirmation is the button's own label, not a badge.
- No interpretive sentences on coach data cards. There is no data card: no count, no list, no chart (spec 7, founder Q2).
- Side panels are fixed-size only. There is no side panel. The section is an ordinary Profile section.
- No reward, price, trial, credit or "coming soon" in any string or glyph (AC 5). That rules out a gift, star or badge glyph as well as the words.
- Design-system rules used: A1 (one Panel, depth 1), A2 (comfortable density, because it is a settings page), A5 type roles, D1 to D3 (`Button` `muted`, size `sm`, no hand-rolled control), D5 (no native `title` tooltip), F1 (rebuilt at phone width, not reflowed), F7 (a phone-only control renders only where it works). The client-invite link block in `CoachDashboard.jsx:1096-1120` hand-rolls its Copy button and is **not** the precedent. The precedent is `TwoFactorSettings.jsx:207-212` (text plus `<Button variant="muted" size="sm">` labelled Copy, then Copied).

## Flows

### F1. Referring coach, desktop web (601px and wider)

1. **Entry:** any coach page (normally the client list, `/`). The account menu is the avatar at the far right of the top bar (`NavBar.jsx:215-256`).
2. Click 1: the avatar opens the account menu.
3. Click 2: **Refer a coach** (new `gnav-menu-item`, between Profile and the separator, coach-only) goes to `/profile/referral`.
4. The Refer a coach section is on screen with the link already in the field. At 1024px and wider the rail shows the section as active, under Coaching.
5. Click 3 (the "one action" of AC 4): **Copy**. The link is on the clipboard and the button reads Copied with a check for 2 seconds.
6. **Done moment:** the button reads Copied. The coach pastes the link into their own DM, outside Gardnr.

A coach who is already on Profile can also use the rail item (1024px and wider) and does not need the menu.

### F2. Referring coach, phone web (600px and narrower)

1. **Entry:** the client list. The bottom tab bar has Clients and Profile (`NavBar.jsx:67-68`).
2. Tap 1: the **Profile** tab shows the phone's section list (`Profile.jsx:1492-1520`).
3. Tap 2: the **Refer a coach** row, last in the Coaching group, pushes the section in (`PushPanel`, back label "Profile").
4. Tap 3: **Copy**, the same as F1 step 5. Where the browser supports `navigator.share`, a **Share** button sits beside Copy and opens the system share sheet with the link only (see S2).
5. **Done moment:** Copied, or the share sheet closes after the coach picks an app.

### F3. Referring coach, iOS app

Unchanged. A coach in the native app sees `CoachOnWeb` (spec 8). The menu item and the section render only on web, because neither the account menu nor coach Profile is reachable in the app.

### F4. Referred coach (anyone who opens the link)

1. **Entry:** the link, opened from a DM in any browser.
2. The public landing page renders exactly as it does without a code (AC 3). There is no banner, no "Sam invited you", nothing (spec, out of scope).
3. They follow any landing CTA to `/login?mode=signup&role=coach`, or arrive there in any other way within 30 days. The signup form is unchanged: no new field, no notice, no error.
4. **Done moment:** the ordinary signup confirmation. The attribution is invisible to them. An invalid, unknown or deleted-coach code is equally invisible (AC 10).

### F5. Founder

There is no UI. The founder reads `referrals.sql` (AC 18).

### Who never sees anything

Solo users and clients get no menu item, no rail item, no list row and no section. A hand-typed `/profile/referral` for those roles is an unknown section, so it falls back the way every unknown key already does (`Profile.jsx:668-673`: the first destination on desktop, the section list on a phone).

## Screens and components

### S1. Profile section "Refer a coach"

Lives in `sectionsJsx` in `Profile.jsx`, after Charts and before Billing in source order. It uses `<SectionPanel hideTitle={isMobile} active={isVisible('referral')} id="section-referral" title={copy referral.nav_label}>`, the same wrapper every coach section uses, and is rendered only when `profile?.role === 'coach'`.

**Destinations** (`Profile.jsx:642-648`, Coaching group): append `{ key: 'referral', label: <referral.nav_label>, show: profile?.role === 'coach' }` after `charts`. That one entry feeds the rail, the route validator and the phone list, which is the point of that array.

**Glyph** (`src/utils/sectionIcons.jsx`): add `referral` as the Feather "user-plus" shape (one figure plus a `+`: `<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" />`). It is distinct from `account` (one figure) and `coaching` (two figures), and it is not used anywhere else (D4). Do not use `link` or `mail`: the client-invite action sheet already spends both (`CoachDashboard.jsx:1130-1131`), and the spec forbids sharing a mark or word with client invites. Do not use a gift or star, which hint at a reward (AC 5).

**Wireframe, 1280 (rail visible, content column capped at 960):**

```
┌ Refer a coach ─────────────────────────────────────────────────────────┐  Panel header, --text-body / --weight-medium
│                                                                         │
│  Your referral link                                                     │  SettingRow label: --text-base / --weight-medium / --color-text
│  <referral.description, one sentence>                                   │  --text-sm / --color-muted / lh 1.5
│                                                                         │  12px (--space-12)
│  ┌──────────────────────────────────────────┐ ┌────────┐                │
│  │ https://www.gardnr.fit/?ref=k7m2q9xd3p   │ │  Copy  │                │  Field readOnly (controlStyle) + Button muted
│  └──────────────────────────────────────────┘ └────────┘                │  field max-width 480px; button takes the field's height
│  <status line: <p role="status">, empty at rest>                        │  --text-sm, see states
│  [Try again]  (Unavailable only, sibling after the <p>)                 │  Button muted sm
└─────────────────────────────────────────────────────────────────────────┘
```

**Wireframe, 375 (pushed page, the panel title is hidden because the PushPanel header already says "Refer a coach"):**

```
‹ Profile          Refer a coach
┌───────────────────────────────────┐
│ Your referral link                │
│ <referral.description, wraps to   │
│  at most 3 lines>                 │
│                                   │
│ ┌──────────────────┐┌────┐┌─────┐ │  field 1fr, Copy and Share fixed width
│ │ https://www.gard…││Copy││Share│ │  (Share only where navigator.share exists)
│ └──────────────────┘└────┘└─────┘ │
│ <status line>                     │
└───────────────────────────────────┘
```

**Structure and tokens:**

- One `Panel` (via `SectionPanel`), density `comfortable` (the default; a settings page, A2). Nesting depth 1. There is no inner card, no tinted box and no border apart from the field's own, which is a control (A1).
- The label and description use `SettingRow` with `stacked` (always stacked: the control is too wide to sit at the right of the label, which is SettingRow's own rule for wide controls). Do not hand-style the label (SettingRow exists so these cannot drift).
- Control row: `display: grid; grid-template-columns: minmax(0, 480px) auto auto; gap: var(--space-8); align-items: stretch`. At 600px and narrower it becomes `minmax(0, 1fr) auto auto`. F10: `min-width: 0` on the field.
- Field: `<Field readOnly value={url} aria-label={referral.field_label} />` with `controlStyle`, `--text-base`, `--color-text`. Focusing or clicking it selects the whole value (`e.target.select()`), so manual copy works when the clipboard is blocked. No monospace, no `.tnum` (it is a URL, not a figure). It shows the **full URL as copied** (with `https://`), so what the coach sees is exactly what they paste.
- Copy: `<Button variant="muted" size="sm">`, height overridden to match the field (D2: "a button beside a text field takes the field's height"). It is not `primary`: copying reaches nobody (D3 reserves green fill for the commit that does), and the precedent is TwoFactor's Copy. It is not `action`: it does not repeat down a list, and nothing is sent.
- Share (phone only): the same Button spec as Copy. Rendered only when `isMobile && typeof navigator.share === 'function'` (F7). `navigator.share({ url })` with **no text and no title**, so the share sheet carries no words that copy.md has not approved, and AC 5 cannot be broken through it. `AbortError` (the user closed the sheet) is silent. The PM may cut Share without affecting any AC (logged in `team-log.md`).
- Status line: exactly one `<p role="status" aria-live="polite">`, `--text-sm`, `--color-text-dim`, `margin: 0`. It is the section's only live region and the same element is both the visible line and what screen readers announce. It is **always mounted** in every state, Loading and Unavailable included (so the first change is announced), and empty at rest. When it is empty it takes no height (`min-height: 0`), so the panel does not jump between states except by the one line. What goes in it per state:
  - Ready / Loading / Shared: empty.
  - Copied: only `<span className="sr-only">{referral.copied_sr}</span>` (existing class, `src/index.css:3292`). Visually empty, takes no height, announced once.
  - Copy failed: `referral.copy_failed` as visible text.
  - Unavailable: `referral.unavailable` as visible text.
  - Never put a button, link or any other focusable element inside the `<p>`.
- Try again (Unavailable only): `<Button variant="muted" size="sm">` labelled `referral.retry`, rendered as the **next sibling after the `<p>`**, never inside it. It is not rendered in any other state.
- Spacing: description to control row `--space-12`. Control row to status line `--space-8`. Status line to Try again `--space-8` (Unavailable only). Nothing else.

**Size budget:**

| | 375 | 768 | 1280 / 1512 |
|---|---|---|---|
| Panel body height at rest | ≤ 190px (description ≤ 3 lines) | ≤ 150px | ≤ 150px (description 1 line) |
| Panel body height with a visible status line | + 8px gap + 19.5px per line, text ≤ 2 lines: **≤ 238px** | + 8px gap + 1 line: **≤ 178px** | + 8px gap + 1 line: **≤ 178px** |
| Field width | 1fr, **≥ 120px with Share** (about 128px measured), about 198px without | 480px | 480px |
| Phone list growth | + 1 row in Coaching (one `.cv-dest-row`) | n/a | n/a |
| Rail growth (1024 and wider) | n/a | n/a | + 1 item in Coaching |

Architect ask (logged): keep the full URL at **40 characters or fewer** (for example `https://gardnr.fit/?ref=` plus an 8 to 12 character code). At 1280 the whole URL is visible in the field. At 375 the field scrolls horizontally inside itself, which is acceptable only because Copy never depends on seeing it.

Budget amended 2026-12-03 (design review round 2, R2-2 and R2-3). Both misses were arithmetic errors in this table, not layout problems, so the layout stays as built:

- **Field at 375 (R2-2).** The first estimate forgot that Copy reserves the width of "✓ Copied" (87.4px), which is this file's own width-stability rule. At 375 the row is 293px: field 128 + 8 + Copy 87.4 + 8 + Share 62. The field shows the start of the link (`https://www.gar…` on prod), enough to see that a link is there, and the coach never needs to read it: Copy and Share carry the whole URL. Moving Share under the row was considered and rejected: it adds about 47px of height and a second row to a one-action section to buy roughly 70px of field width the coach does not need. The floor is 120px: if a later change (a longer Copied label, a third button) pushes the field under 120px at 375, Share moves under the row instead. Without Share (no `navigator.share`), the field is about 198px.
- **Status line (R2-3).** The old "+ 20px" left out the `--space-8` row-to-status gap set in S1 above, and the second line that an 80-character status string needs at 375. Status strings may take 2 lines at 375 and must take 1 line at 768 and wider (`referral.copy_failed`, 65 characters, measured 1 line at 768+ and 2 at 375). Measured: Copy failed 215px at 375 and 173px at 768+, Unavailable 183.5 / 164, all within the amended budget.

**States:**

| State | What renders | Copy / Share |
|---|---|---|
| Loading (the code is being read) | Label and description render immediately. The field is replaced by a `Skeleton` of the field's exact height and width, so nothing shifts on load. | Disabled |
| Ready | Field shows the URL. Status line empty. | Enabled, label `referral.copy` |
| Copied | Copy's label becomes `referral.copied` with `<Icon name="check" />` before it (the same pattern as Profile's Saved, `Profile.jsx:1143`). The status line holds only an `.sr-only` span with `referral.copied_sr`: visually empty, announced once. It reverts after 2000ms (the Profile Saved timing). A second click within 2s restarts the timer. The button's width does not change between the two labels: set `min-width` to the wider of the two. | Enabled |
| Copy failed (clipboard API missing or denied) | The field's text is selected programmatically. The status line shows `referral.copy_failed` as visible text in `--color-text-dim` (not red: nothing is wrong with the coach's account and they fix it in one keystroke, B1 and B3). It clears on the next successful copy or when the section is left. | Enabled |
| Shared (phone) | Nothing changes. The system sheet is the feedback. | Enabled |
| Unavailable (the read failed, or the coach has no code, which AC 1 says must not happen) | Field and buttons are not rendered. The status line (the same always-mounted `<p role="status">`) shows `referral.unavailable` as visible text in `--color-text-dim`. Below it, as a sibling after the `<p>` and not inside it, a `muted sm` **Try again** button (`referral.retry`) re-reads. While the re-read runs the section shows Loading; the status line is emptied. | Not rendered |
| Returning user | Identical to Ready. The code is stable (spec 3); there is nothing that changes over time. | |
| Referred 0 / 1 / many | **Pixel-identical to each other.** Nothing in the section, the rail, the list, the menu, the client list, notifications or email changes when someone uses the link (AC 16, spec 7). The reviewer checks this by reading the component: it must take no input apart from the coach's own code. | |
| Dismissed | Not applicable. The section is a destination, not a prompt; there is nothing to dismiss. | |
| Empty roster or first-run | Unchanged by this feature. No referral entry appears inside, above or beside the first-run setup card or the empty roster (AC 4, spec 5). The only entry points are the account menu (top bar chrome) and Profile. | |
| Lapsed coach (unpaid, e1dc546) | Whatever access to Profile a lapsed coach has today, unchanged. Billing is off, so this cannot occur yet. No special case. | |

### S2. Account menu item (desktop and tablet web, 601px and wider)

`NavBar.jsx`, inside the account menu, directly after the Profile link and before the separator: `<Link to="/profile/referral" className="gnav-menu-item">{referral.nav_label}</Link>`. It is rendered only for `profile?.role === 'coach'`.

- Same class, no icon: the menu's existing items have none, so one icon would break the column.
- Active state: this item takes `.active` when `location.pathname === '/profile/referral'`. On that route Profile is **not** active, because two highlighted items in a three-item menu say nothing. Profile keeps `startsWith('/profile')` for every other section.
- The menu grows by one 36px item and stays 220px wide. The label must fit in 220 − 12 (menu padding) − 20 (item padding) = 188px at `--text-sm` (about 26 characters; the copy budget is 20).
- Why the menu and not the rail alone: the desktop route to Profile is avatar, then Profile, which lands on Account. The rail would make referral three clicks, and from 601px to 1023px there is no rail at all (`.cv-rail { display: none }` below 1024, `index.css:2158`) and no phone list (`isMobile` is 600px and narrower), so a section other than Account is reachable there only by URL. That is an existing gap (logged for the PM). For this feature the menu item makes the section two clicks at every width from 601px up.

### S3. Phone section list row

There is no new component. The `destinations` entry from S1 adds a `.cv-dest-row` to the Coaching group, with the S1 glyph and the right chevron, after Charts. On the phone this is the only entry point. The top-bar avatar on the phone links straight to `/profile` and has no menu, which is unchanged.

### S4. Privacy Policy line (placement only)

`src/pages/Privacy.jsx` section 1 ("What Information Do We Collect?", line 37) is a `<ul style={ul}>`. Add **one `<li>`** at the end of that list, styled like its siblings, with the words from `copy.md` key `privacy.referral`: a code kept in the browser until signup (up to 30 days), and Gardnr recording which coach referred a new coach. Budget: at most 2 sentences and 320 characters. No new heading, no new section and no link out. Marketing decides whether section 4 (Cookies and Local Storage, line 103) also needs a clause for consistency (logged). AC 15 names only section 1.

### S5. Data export

There is no UI change. The Data section's row and its description "Get a copy of everything in your account." (`Profile.jsx:1368-1376`) stay as they are. The new referral data goes into the JSON (AC 14; the architect and engineer own the shape). Design ask: the export key is named in plain words a coach would recognise, `referral`, holding the coach's own link or code and, if they were referred, `referred_at`. Never the referrer's id, name or code (spec 18).

## The matrix

The axes are states × widths (375, 768, 1280, 1512) × theme (light, dark) × data. The data axis for this feature is the number of coaches referred (0, 1, many). Per AC 16 it must not change the render, so it is checked as "identical" rather than drawn three times. Loading, Ready, Copied, Copy failed and Unavailable are each checked at every width and in both themes: 5 × 4 × 2 = 40 cells, plus the 0, 1 and many identity check at 1280 dark and 375 light, plus the menu item at 768, 1280 and 1512 in both themes.

| State | 375 | 768 | 1280 | 1512 | Notes |
|---|---|---|---|---|---|
| Entry point | Profile tab, list row | Account menu item | Account menu item and rail | Account menu item and rail | 768 has no rail (existing) |
| Panel title | hidden (PushPanel names it) | shown | shown | shown | `hideTitle={isMobile}` |
| Control row | field 1fr + Copy (+ Share) | field 480 + Copy | field 480 + Copy | field 480 + Copy | Share is phone only |
| Description | ≤ 3 lines | ≤ 2 lines | 1 line | 1 line | budget 110 characters |
| Loading | skeleton the field's size | same | same | same | no layout shift |
| Ready | URL scrolls in field | full URL visible | full URL visible | full URL visible | URL ≤ 40 characters |
| Copied | label swap + check, live announce | same | same | same | button width stable |
| Copy failed | text selected + dim line | same | same | same | not red |
| Unavailable | dim line + Try again | same | same | same | no field |
| Referred 0 / 1 / many | identical | identical | identical | identical | AC 16 |
| Solo or client | no row, no section | no menu item | no menu item or rail | same | route falls back |

Theme: every colour above is a token (`--color-text`, `--color-text-dim`, `--color-muted`, `--color-border`, `controlStyle`, `--control-*` through `Button`). There is no literal, so both themes come from `index.css`. Specific checks: the read-only field must not look disabled in light (it keeps `--color-text`, not `--color-muted`, because a disabled-looking field reads as "not ready"). The check glyph in Copied inherits the button label colour (`currentColor`), not `--color-primary`.

Verification note: the founder-approved local run on 2026-12-03 closed every screenshot cell above. Screenshots are in `screenshots/`, and results and measurements are in `design-review.md` § Round 2. All cells PASS except: Loading shifts by 4px when the link arrives (R2-1, code), the field at 375 is narrower than this file's budget (R2-2, budget), and Copy failed goes over the body-height budget (R2-3, budget). R2-2 and R2-3 were settled the same day by correcting the size budget (see the note under the budget table); the built layout meets the amended budget and needs no code change. R2-1 was fixed in `244d248` (the skeleton is sized by a hidden copy of the field) and re-measured in design review round 3: no shift at any of the 8 width × theme cells, and the field (127.6px at 375) and Copy failed body (215 / 173) are within the amended budget. The iOS Safari select-on-fail check and the real share sheet are left for the real-phone end pass.

## Accessibility

- **Focus order (section):** panel heading (not focusable, but it is the `h2` landmark text) → field → Copy → Share (phone, where present) → Try again (Unavailable only). There are no tab stops after these inside the section.
- **Focus order (menu):** Profile → Refer a coach → Sign out. It follows the existing menu's arrow-free, Tab-based order.
- **Keyboard:** Copy and Share are `Button`s (Enter and Space). The field is read-only but focusable: Tab into it selects the value, and Cmd/Ctrl+C works. Esc in the menu behaves as it does today.
- **Screen reader:**
  - Field: `aria-label` = `referral.field_label` (for example "Your referral link"). It is read-only, so it is announced as read-only.
  - There is one live region: the status line `<p role="status">`. It is visible, not hidden.
  - Copy: the visible label is its name. When it swaps to Copied, the status line announces `referral.copied_sr` once through its `.sr-only` span. Do not also put `aria-live` on the button.
  - Copy failed and Unavailable: their text is visible in the same status line, so it is both shown and announced.
  - Try again: a normal Button after the status line, named by its visible label `referral.retry`. It is not inside the live region, so its label is not re-announced.
  - Glyphs: `aria-hidden="true"` (the rail and list already do this).
  - Nothing is announced about referred coaches, because nothing exists to announce (AC 16).
- **Contrast:** field text `--color-text` on the control surface, and status text `--color-text-dim` on the panel. Both are on the existing ramp and clear 4.5:1 in both themes. There is no metric token used as text (design-system colour rule).
- **Motion:** the label swap is instant. There is no animation of its own. PushPanel's slide is existing behaviour.
- **Touch:** Copy and Share are at least 39px high at 375 (they take the field's height), which is above the 24px minimum and close to 44px.
- **No `title` tooltips** (D5). The field's full value is reachable by focus and scrolling.

## Copy keys (marketing fills these in `copy.md`)

No string may mention or hint at a reward, price, free month, trial, credit, discount or "rewards coming" (AC 5). It may not reuse the client-invite words "invite" or "join" (spec: the two flows must not share a word on screen). Em dashes are banned in UI copy (rule 0).

| Key | Where | Limit | Notes |
|---|---|---|---|
| `referral.nav_label` | rail item, phone list row, section title, PushPanel title, account menu item | 20 characters | Title case like its siblings ("Check-in questions", "Nudges"). Working label "Refer a coach". |
| `referral.row_label` | SettingRow label above the field | 28 characters | Working label "Your referral link". |
| `referral.description` | SettingRow description | 110 characters, one sentence | It says what the link does today: it tells Gardnr you sent them. It promises nothing else. |
| `referral.field_label` | field `aria-label` | 40 characters | Not visible. |
| `referral.copy` | Copy button | 8 characters | Probably "Copy". |
| `referral.copied` | Copy button after a copy | 8 characters | Probably "Copied". |
| `referral.copied_sr` | status line, `.sr-only` span (not visible) | 40 characters | For example "Link copied". |
| `referral.copy_failed` | status line | 80 characters | It tells the coach the link is selected and how to copy it by hand. No error tone. |
| `referral.share` | Share button (phone only) | 8 characters | Only if the PM keeps Share. |
| `referral.unavailable` | status line | 80 characters | The link could not load. |
| `referral.retry` | Try again button, after the status line | 12 characters | Probably "Try again". |
| `privacy.referral` | Privacy section 1, one `<li>` | 320 characters, 2 sentences | Legal-adjacent. The founder approves it before go-live. |

## What this design deliberately does not add

- Nothing on the client list, its banner, its empty state or the first-run card (AC 4).
- No count, list, "joined" state, date, notification or email to the referrer (AC 16).
- No QR code, no prefilled DM text and no share text (each would be a second set of words to police for AC 5, for a step the coach already does in their own DMs).
- No change to the landing page or the signup form (AC 3, F4).
- No new primitive. The work uses `Panel`, `SettingRow`, `Field`, `Button`, `Skeleton`, `Icon` and the existing menu and list classes.
