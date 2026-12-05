# Client setup guide: UX

Owner: designer · 2026-12-04 · rev 1 · branch `feat/client-setup-guide` · backlog #7
Reads: `spec.md` rev 1 (PM), `team-log.md`, `docs/strategy/kahunas-review.md` (Final list 1, Rulings, Founder answers), `docs/client-migration-design.md`, `docs/design-system.md`.
Skill loaded: `gardnr-design` (and through it `docs/design-system.md`, read in full). `onboarding` lens applied by hand (first run, time to value); `hallmark`/`frontend-design` not used: this is in-app and email, not landing.

Code references are on this branch (base f2951ea).

## 0. Decisions this doc makes (designer calls)

| # | Decision | Why |
|---|---|---|
| U1 | The steps are **shown as 1-4** to people. "0-3" stays the internal id (`step0`...`step3`) in code, spec and copy keys. | A list that starts at 0 reads as a typo to a client. The order and content are the spec's, unchanged. |
| U2 | One platform rule everywhere in the app: **native** → steps 1-3 (Safari, link, Home Screen) never render; **iOS web** → iOS wording only; **any other browser** (Android, desktop) → iOS and Android wording both. Email has no detection, so it always carries both. | Spec has `isIOSWeb()` only. Guessing Android adds a second detector for one line. A desktop client is setting up a phone they are not holding, so they need both. |
| U3 | On Profile, step 4's title is **not** "Bring your history". It is the "how to get the file" step, and HistoryImport's own row ("Bring your history" + Choose files) sits directly under it as that step's action. | HistoryImport already says "Bring your history" and the data it takes. Two identical headings 1 line apart read as a bug. |
| U4 | Per-source steps (MyFitnessPal / Cronometer / Spreadsheet) switch with three `Pill` chips. The swap is instant: **no `Reveal`**, no slide. | Rulings: no animation in the app. `Reveal` slides (260ms). Chips are the app's control for "pick one of a few" (`HistoryImport.jsx:142`, `ds-chipstrip`). |
| U5 | "Done" on the Profile guide appears only for facts the page **knows live**: step 2 (they are signed in, so the link worked) always; steps 1 and 3 only while `display-mode: standalone`. Nothing is stored. | Spec: no install state. A live check shown only to the client on that device is not install state. Precedent: `SetupCard.jsx:62`, "Done" in `--color-success`, no pill, no dot, no check icon. |
| U6 | The Today row's chevron sits **right after the text at every width** (not pushed to the right edge as `today-due` does on a phone), because the dismiss ✕ owns the right edge. | Two marks side by side at the edge (› ×) read as one control or as two ways to do the same thing (D4). |
| U7 | Join, used or invalid link: the way forward reads **"Sign in"** with no session, and **"Open Gardnr"** when this browser already has a session (both are the same route: `/login` redirects a session to `/`, `App.jsx:278`). | A client who accepted in Safari and taps the email again lands here signed in. "Sign in" would be wrong for them. Logged for the PM in `team-log.md` (refines AC 7's wording, not its intent). |
| U8 | The coach History line sits in ClientView's **header**, under the facts line, at every width. It never enters the ≥1440 side panel. | The panel is fixed-size (founder rule); the header already carries "who this is" facts (`ClientView.jsx:2954-2959`). The line is a fact about the client's past, not triage. |
| U9 | The roster line is `--text-xs` muted, under the name, **only in the client's first 14 days** (answers Q2: yes). | It is the lowest-priority fact on the row; the status column stays the only thing scanned. |
| U10 | The Today row shows for any client role on iOS web, coached or not (answers Q4: yes), and **only when `selectedDate` is today**. | Today = today. On a past day the row is noise. |
| U11 | Step 3's iOS line carries an inline **`share` glyph** (feather `share`, 14px, `stroke="currentColor"`, `aria-hidden`) beside the word "Share". The word is always there. Added to `ui/Icon.jsx`; one new glyph, no second meaning (D4). Email gets the word only. | Clients look for the box-with-arrow, not the word. Email clients strip inline SVG. |

## 1. Flows

### 1a. Client, iPhone, invite opened in Gmail or Instagram (primary)

1. **Entry:** invite email. Client reads the 4 steps under the button (§2), taps **Accept invite**.
2. Link opens in Gmail's in-app browser. Join page (§3): the Safari line sits above the form. Two paths:
   - **a. Follows step 1:** taps the in-app browser's "Open in Safari" (or copies the link from the email into Safari). Join page again, in Safari. Enters name, **Accept invite**. Lands on onboarding then Today.
   - **b. Accepts in Gmail anyway**, then opens the link in Safari: lands on the used-link state (§3c), taps **Sign in**, gets a code, lands on Today. No dead end.
3. In Safari, Today shows the setup row (§4): "Add Gardnr to your Home Screen ›". Tap → Profile › Data guide (§5), scrolled to it.
4. Follows step 3: Share › Add to Home Screen › Add. Opens the Home Screen icon. It opens to sign in (separate storage, `App.jsx:238`). The guide told them: taps **"Email me a sign-in code instead"** (`Login.jsx:432`), enters the code, lands on Today. No setup row there (standalone).
5. **Done moment (install):** first Today in the home-screen app with no setup row. Nothing tells the coach.
6. Optional step 4: in Profile › Data (either app), picks their old app's chip, follows the steps, exports, **Choose files** → HistoryImport preview → **Import**. **Done moment (history):** HistoryImport's own green "Imported N days of food and M weigh-ins." line (`HistoryImport.jsx:162`). Unchanged.

### 1b. Client, Android

Same as 1a with Chrome. Join and Profile show iOS + Android wording (U2). No Today row (iOS only, spec). Android Chrome often offers its own install banner; we neither trigger nor hide it.

### 1c. Client, iPhone, already in the native app

Never sees steps 1-3. Profile › Data shows only step 4's how-to above HistoryImport, unnumbered (a list of one is not a list). No Today row.

### 1d. Client who dismissed the row, returning

Row stays hidden on that device (browser flag). The guide is still at Profile › Data. On a different device or after clearing site data, the row shows again; that is acceptable (we don't store install state).

### 1e. Coach, a new client's first two weeks

1. **Entry:** roster. A client joined 3 days ago: under their name, `History: 84 days · 31 weigh-ins` or `History: none` (§6b).
2. Opens the record. Header: `History: 84 days · 31 weigh-ins imported` (§6a). The empty charts now make sense, or the coach knows to ask in their own DM (the "Ask for history" button is cut).
3. **Done moment:** none needed; it is a read. After day 14 the roster line goes; the record keeps it.

### 1f. Founder running setup by hand

Opens their own test client's Profile › Data or the invite email and copies the steps into a DM. No coach-side guide (spec Out of scope).

## 2. Invite email (`supabase/functions/notify-invite/index.ts:118-131`)

### Layout (480px max, mail client width)

```
┌──────────────────────────────────────────────┐
│ You're invited to Gardnr 🌱      (existing)   │
│ Hi Maya,                         (existing)   │
│ Sam Ortiz has invited you ...    (existing)   │
│ Tap below to create ...          (existing)   │
│ [ Accept invite ]                (existing)   │
│ Or paste this link ... {joinUrl} (existing)   │
│                                               │  24px
│ Getting set up                   h3 16px 600  │
│ 1  Open in Safari                             │
│    iPhone: Gmail and Instagram can't add      │
│    Gardnr to your Home Screen. Android: Chrome│
│ 2  Accept your invite                         │
│    The button above.                          │
│ 3  Add to Home Screen                         │
│    iPhone: Share › Add to Home Screen › Add.  │
│    Android: menu › Add to Home screen.        │
│    You'll sign in once more there, with a     │
│    code we email you.                         │
│ 4  Bring your history (optional)              │
│    Daily food totals and weigh-ins only. Add  │
│    them any time in Profile › Data.           │
│                                               │  24px
│ Gardnr. Nutrition coaching ...   (existing)   │
└──────────────────────────────────────────────┘
```
(Wording above is placeholder; marketing owns it, §8.)

- Inserted after the "Or paste this link" paragraph, before the footer. Subject, button, `joinUrl` and both existing body variants (`existing` account or not) unchanged (AC 4).
- Markup: one `<h3>` and one `<ol>` with `padding-left: 20px; margin: 8px 0 0`. Each `<li>`: title in `<strong>`, detail on the next line in a `<span>` with `display:block`. Real `<ol>` numbering (1-4), so plain-text renderers and screen readers keep the order.
- Inline styles only (email). Literal hex is correct here (Deno, outside `src/` and ESLint):
  - heading `color:#111827; font-size:16px; font-weight:600; margin:24px 0 0`
  - titles `color:#111827; font-size:14px`
  - details `color:#4b5563; font-size:14px; line-height:1.5` (7.6:1 on white)
  - `<li>` spacing `margin-top:8px`
- **No background colour, border or image on the block.** Gmail and Apple Mail dark mode invert text on a plain block cleanly; a tinted box inverts into a muddy one.
- All interpolated values (`coachName`, `firstName`) keep `escapeHtml`. The guide block has no interpolation.
- Not in the email: no detection, no install state, no links other than `joinUrl` (no deep link to `/profile/data`: the client has no session yet, it would bounce to login).

**Noted, not in scope (to engineer, optional):** the two existing `color:#888` lines are 3.5:1 on white (below AA 4.5:1). Swapping them to `#6b7280` (4.8:1) costs nothing while the template is open. The existing em dashes and the 🌱 are marketing's call (rule 0 governs UI copy).

### Size budget

| Item | Budget |
|---|---|
| Added words | ≤ 120 rendered words, both platforms included |
| Added height | ≤ 1 phone screen (≤ 560px at 375 in Apple Mail) |
| New links | 0 |

### States

| State | Renders |
|---|---|
| New account (`existing` false) | guide block as above |
| Existing account (`existing` true) | same block; step 2 detail still points at the button |
| No first name | unchanged greeting rule; block unaffected |
| Mail client blocks styles (plain text view) | `<ol>` order and numbers survive |
| Dark mode mail client | inverted text, no box; checked in Gmail iOS + Apple Mail dark [S] |
| Deploy not run | old email; nothing else depends on it (Q6) |

## 3. Join page (`src/pages/Join.jsx`)

### 3a. Layout, accept mode (the common case)

```
375                                     ≥768 (column stays 400px, centred)
┌───────────────────────────────┐
│ [logo 40]                     │
│ Sam Ortiz invited you to      │  h1 (existing)
│ Gardnr                        │
│ Log your meals ... (existing) │
│ Your email: maya@… (existing) │
│                               │  16px
│ On iPhone, open this page in  │  ← step 1 line (Safari)
│ Safari. On Android, Chrome.   │     --text-sm muted, ≤2 lines at 375
│ ┌ Your full name ───────────┐ │  (existing)
│ [        Accept invite       ]│  (existing, primary)
│ By accepting, ... (existing)  │
│                               │  24px
│ WHAT HAPPENS NEXT             │  eyebrow
│ 2  Accept your invite         │  ← "you're here"
│    This page.                 │
│ 3  Add to Home Screen         │
│    Share › Add to Home Screen │
│    › Add. You'll sign in once │
│    more with a code we email. │
│ 4  Bring your history         │
│    Optional. Daily totals and │
│    weigh-ins, in Profile ›    │
│    Data.                      │
└───────────────────────────────┘
```

- **Step 1 line (Safari):** after "Your email", before the name field. One `<p>`, `--text-sm`, `--weight-normal`, `--color-muted`, `line-height: 1.5`. No icon (the `share` glyph belongs to step 3). Not a Notice, not a card: it is one sentence on the page ground (A1). Shown on every browser, no in-app detection (Q3 yes). Hidden in the native app (U2).
- **Steps 2-4 block:** after the terms line (accept mode) or after the last button (code and connect modes). `margin-top: var(--space-24)` from what precedes it (A3: a new group).
  - Eyebrow: `--text-xs`, uppercase, `letter-spacing: 0.08em`, `--weight-medium`, `--color-muted` (A5 eyebrow role).
  - `<ol role="list">`, `list-style: none`, `margin: var(--space-8) 0 0`, `padding: 0`, `display: flex; flex-direction: column; gap: var(--space-12)`.
  - Each item: grid `20px minmax(0, 1fr)`, `column-gap: var(--space-8)`. Number: `--text-sm`, `--color-muted`, `.tnum`, `aria-hidden` (the `<ol>` gives the order). Title: `--text-base`, `--weight-medium`, `--color-text`. Detail: `--text-sm`, `--color-muted`, `line-height: 1.5`, `margin-top: var(--space-2)`.
  - Step 2 ("Accept your invite") carries "This page." as its detail. It is not marked done (it isn't yet).
  - Step 3 on iOS web: the iOS wording with the inline `share` glyph (U11: 14px, `vertical-align: -2px`, `margin: 0 var(--space-2)`). Elsewhere: iOS line then Android line, each its own sentence.
  - No numbers 1 on this block: step 1 is the Safari line above, which is deliberately not in the list. **Numbers in the list start at 2**, so the Safari line reads as step 1 by position. (Copy may prefix the Safari line with "1." if marketing wants it explicit; limit allows it.)
- Code mode and connect mode: Safari line in the same place (after "Your email"), steps block after the buttons. Connect mode (already signed in) still shows it: being signed in on this browser doesn't mean it is on the Home Screen.
- Native app: Safari line and steps 2-3 hidden; step 4 still shown as a one-item paragraph (no list).

### 3b. Size budget (Join)

| Item | Budget |
|---|---|
| Safari line | ≤ 2 lines at 375 (≤ 90 chars, §8) |
| Steps block | ≤ 220px at 375, ≤ 160px at ≥768 |
| Accept button | bottom edge ≤ 600px from the top at 375×667 with a 2-line coach name, so it shows above Safari's and Gmail's bottom bars without scrolling. Measured layout: 24 main pad + 80 margin + 40 logo + 68 h1 + 3×16 gaps + ~70 intro + 20 email + 40 Safari line + 44 field + 44 button + 3×16 = **~530px**. If a real screenshot overruns, cut the top margin to `var(--space-32)` at ≤600px; do not cut copy. |
| New surfaces | 0 (no card, no border) |

### 3c. Used or invalid link (`Join.jsx:243-247`)

```
┌───────────────────────────────┐
│ [logo 40]                     │  added, matches the main state
│ This invite link is invalid   │  existing DEAD_INVITE, --color-error,
│ or has already been used.     │  --text-base (unchanged text)
│ If you already accepted it,   │  --text-sm muted, 1 line ≤ 70 chars
│ sign in with your email.      │
│ [          Sign in          ] │  Button muted, md (39px), fullWidth
└───────────────────────────────┘
```

- Applies to the load-time failure (`error && !invitation`): DEAD_INVITE and the missing-token line. Expired at load also surfaces as DEAD_INVITE today (the RPC filters it), so it gets the same help, which is right: the client may have accepted before it expired.
- Errors raised after the invite loaded (expired at accept, email mismatch, coach account, already coached) keep their current text and placement, no Sign in (AC 8).
- Button: `variant="muted"` (D3: navigation is muted; there is nothing to commit), `size` default md, `fullWidth`, `onClick={() => navigate('/login')}`. Label "Sign in" with no session, "Open Gardnr" with one (U7). The helper line changes with it (two keys, §8).
- Column: same `maxWidth: 400px`, same margin as the main state; `gap: var(--space-16)`.

### 3d. States (Join)

| State | Renders |
|---|---|
| Loading | existing `LoadingScreen`; no guide |
| Accept (no session) | Safari line · name · Accept · terms · steps 2-4 |
| Code (account exists) | Safari line · code text · code field · Accept · steps 2-4 |
| Connect (session) | Safari line · logged-in text · Accept · Cancel · steps 2-4 |
| Error after load (expired, mismatch, coach, already coached, network) | existing red line in place; guide unchanged around it |
| Used / invalid / missing token, no session | logo · red line · helper · **Sign in** |
| Used / invalid, session in this browser | logo · red line · helper (session variant) · **Open Gardnr** |
| Native app | Safari line and steps 2-3 hidden, step 4 as one paragraph |
| Busy (accepting) | existing button loading; guide static |

## 4. Today row (`src/pages/Log.jsx`)

### Placement

Inside the page column (`gap: 16px`, `Log.jsx:1942`), after the check-in due row (`:1981-1986`) and before Workouts. When both show, check-in first: it is owed today; this is not.

Renders only when **all** are true: `profile.role === 'client'` · `isIOSWeb()` · not `(display-mode: standalone)` and not `navigator.standalone` · not `isNativeApp()` · not dismissed on this device · `selectedDate` is today · `pageLoading` false.

### Layout

```
375 (≤600)                                   ≥601 (iPad and up)
┌──────────────────────────────────┐         ┌────────────────────────────────────────────┐
│ ┌ TodayPanel ──────────────────┐ │         │ ┌ TodayPanel ────────────────────────────┐ │
│ └──────────────────────────────┘ │         │ └────────────────────────────────────────┘ │
│ Weekly check-in due Sun        › │ (#6)    │ Weekly check-in due Sun ›                  │
│ Add Gardnr to your Home Screen ›  [×] │    │ Add Gardnr to your Home Screen ›  [×]      │
│ Workouts …                       │         │ Workouts …                                 │
```

- Wrapper `div.today-setup`: `display: flex; align-items: center; gap: var(--space-8)`. No border, no background, no radius, no left icon (A1, rejected pattern 1).
- Link: `<Link to="/profile/data#setup-guide" className="today-due today-setup-link ds-control">`. Reuses `.today-due` exactly (`index.css:3823`): `--text-sm`, `--weight-normal`, `--color-muted` → `--color-text-dim` hover → `--color-text` held, 140ms colour only, focus ring `2px --color-primary`, offset 2px.
  - One override, `.today-setup-link svg { margin-left: 0 }` at ≤600 (U6), and `flex: 1 1 auto; min-width: 0` so the link takes the line and stays a 44px target.
  - Chevron `<Icon name="right" size={12} strokeWidth={2.5} aria-hidden />`.
- Dismiss: `ui/IconButton` with `<Icon name="x" size={14} />`, `aria-label` from §8. ≤600: `min-width: 44px; min-height: 44px` (touch); >600: 30×30 (Button `sm` parity). Rank 4 (no chrome until hover), muted, the existing `.ds-iconbtn` hover.
- On dismiss: write the flag (try/catch), hide the row in the same render (no fade, no collapse), move focus to the day title `<h1>` (give it `tabIndex={-1}`, no visible ring, the SetupCard title pattern), and announce §8 `today.dismissedSr` in a polite `sr-only` live region. If storage throws, the row hides for this session only (in-memory state), no error shown (AC 10).
- The flag is a browser key only (`gardnr-setup-row-dismissed`), never a Supabase write (AC 12).

### Size budget

| Item | Budget |
|---|---|
| Height added | 44px + 16px gap at ≤600; 30px + 16px above; 0 when hidden |
| Text | 1 line at 375 beside a 44px ✕: ≤ 34 rendered chars (§8) |
| New surfaces | 0 |
| New CSS | the wrapper + one override line; no new colour, no animation |

### States

| State | Renders |
|---|---|
| iOS Safari tab, client, today, not dismissed | the row |
| Home-screen app (standalone) | nothing |
| Native app | nothing |
| Android, desktop, any non-iOS | nothing |
| Coach / solo (non-client) | nothing |
| Dismissed on this device | nothing |
| Storage blocked (private mode) | row shows; dismiss hides for the session |
| Past day selected | nothing |
| Page loading | nothing (no skeleton for a one-line pointer) |
| Check-in also due | check-in row first, this row second |
| Returning user, installed earlier but opened Safari | row shows (we can't know); dismiss once |
| Error | none possible: no fetch |

## 5. Profile › Data guide (`src/pages/Profile.jsx:1390-1416`)

### Placement

Inside the Data `SectionPanel`, directly above `HistoryImport` (after `SharedPhotos`), for `profile.role === 'client'` only. Solo and coach see Data as today (AC 16). The guide adds no Panel (A1: a Panel never contains a Panel); it is rows in the existing panel, closed by the existing 1px divider pattern (`Profile.jsx:1404`). Anchor: `id="setup-guide"`, `scroll-margin-top: 72px` (56px nav + 16px), and its heading takes focus on arrival via `#setup-guide` (`tabIndex={-1}`, no ring).

### 5a. Web, not standalone (full guide)

```
375 (Profile phone screen, hideTitle)          ≥601 (section panel beside the rail)
┌──────────────────────────────────┐           ┌──────────────────────────────────────────────────┐
│ Download your data  [Download]   │           │ Download your data                    [Download] │
│ ──────────────────────────────── │           │ ──────────────────────────────────────────────── │
│ (SharedPhotos, if any)           │           │                                                  │
│ Set up on your phone             │ label     │ Set up on your phone                             │
│ Four steps. Step 4 is optional.  │ desc      │ Four steps. Step 4 is optional.                  │
│                                  │ 12px      │                                                  │
│ 1  Open in Safari                │           │ 1  Open in Safari                                │
│    Gmail and Instagram can't …   │           │    Gmail and Instagram can't add to …            │
│ 2  Open your invite link   Done  │           │ 2  Open your invite link                    Done │
│ 3  Add to Home Screen            │           │ 3  Add to Home Screen                            │
│    [share] Share › Add to Home   │           │    [share] Share › Add to Home Screen › Add.     │
│    Screen › Add. Sign in once    │           │    Sign in once more: tap "Email me a sign-in    │
│    more: tap "Email me a …"      │           │    code instead".                                │
│ 4  Get the file from your old app│           │ 4  Get the file from your old app                │
│    (MyFitnessPal)(Cronometer)(…) │ chips     │    (MyFitnessPal) (Cronometer) (Spreadsheet)     │
│    1. …  2. …  3. …              │           │    1. …  2. …  3. …                              │
│    MyFitnessPal may require …    │ hedge     │    MyFitnessPal may require Premium. Check …     │
│    No export? Start fresh: 2 …   │ fallback  │    No export? Start fresh: 2 weeks of …          │
│ Bring your history [Choose files]│ ← existing HistoryImport row, unchanged
│ ──────────────────────────────── │           │ ──────────────────────────────────────────────── │
│ Delete account …                 │           │ Delete account …                                 │
```

- **Header:** SettingRow typography without a control: label `--text-base` / `--weight-medium` / `--color-text`; description `--text-sm` / `--color-muted` / `line-height 1.5`, `margin-top: 2px`. Use `<h3>` for the label (section `<h2>` is the panel title).
- **Steps:** `<ol role="list">` exactly as Join's list (§3a): grid `20px minmax(0,1fr) auto`, `column-gap: var(--space-8)`, `gap: var(--space-12)` between items, numbers muted `.tnum` `aria-hidden`. The third column holds "Done" or nothing.
- **"Done":** `--text-sm`, `--weight-normal`, `--color-success`, right-aligned, `justify-self: end; width: fit-content` (A4). Plain text: no pill, no dot, no check glyph (C1, SetupCard precedent). Step 2 is always Done here (signed in = link worked). A step that is not done carries no label at all (not "To do"): we don't know, and a grey "Not done" next to an action the client may have already taken would be false.
- **Step 3 detail:** platform wording per U2; on iOS the inline `share` glyph. The "sign in once more" sentence names the real link text on the sign-in screen (`Login.jsx:432`), interpolated from one constant so the two cannot drift (to architect).
- **Step 4:**
  - Chips: `ds-chipstrip`, `role="group"`, `aria-label` §8, three `Pill`s (`aria-pressed`), 30px (Button `sm`, D2: one chip size). Default selected: MyFitnessPal. Not remembered.
  - Under the chips, `margin-top: var(--space-8)`: the selected source's steps as a nested `<ol>` (`--text-sm`, `--color-text-dim`, `line-height 1.5`, `padding-left: 18px`, native decimal markers, `gap: var(--space-4)`). ≤ 4 steps per source. App paths in plain text with `›` between levels; no links out (export lives in their app or site; a URL that moves goes stale, and the engineer's dated check covers the path).
  - MyFitnessPal only: the hedge line after its steps, `--text-sm` muted.
  - Fallback line, all sources, after: `--text-sm`, `--color-muted`, `margin-top: var(--space-8)`.
  - Swap on chip press is instant (U4). The block's height changes with the source; that is expected and bounded (§5d).
- **HistoryImport:** immediately after step 4, `margin-top: var(--space-12)`, **unchanged** (its row label "Bring your history" is step 4's action, U3). The divider that follows it stays.
- Desktop client (non-iOS, non-Android): same guide, both platform lines in step 3. Step 1 reads as "on your phone"; copy handles it with the non-iOS variant key.

### 5b. Web, standalone (home-screen app)

```
│ Set up on your phone                           │
│ Home Screen app on this device         Done    │ ← steps 1-3 folded to one row
│ 4  Get the file from your old app              │
│    (chips) …                                   │
│ Bring your history              [Choose files] │
```
- Steps 1-3 fold into one row: title §8 `profile.standaloneRow`, "Done" right (U5). No number on it; step 4 keeps "4" so the client can match it to the email. Description dropped. Saves ~180px at 375.

### 5c. Native app

- No header, no steps 1-3. Step 4's chips, source steps, hedge and fallback render as one unnumbered block with its own label §8 `profile.nativeTitle` ("Get the file from your old app"), above HistoryImport, unchanged otherwise (AC 15).

### 5d. Size budget (Profile guide)

| Item | 375 | ≥601 |
|---|---|---|
| Full guide (5a), MyFitnessPal selected, iOS wording | ≤ 620px | ≤ 440px |
| Full guide, non-iOS (both platform lines) | ≤ 680px | ≤ 480px |
| Standalone (5b) | ≤ 400px | ≤ 300px |
| Native (5c) | ≤ 320px | ≤ 240px |
| Height change on chip swap | ≤ 80px | ≤ 60px |
| New surfaces | 0 | 0 |
| Horizontal scroll | none (chips fit at 375: 3 chips ≈ 300px; `ds-chipstrip` scrolls with a mask if a translation overflows, F8/F9) | none |

### 5e. States (Profile guide)

| State | Renders |
|---|---|
| Profile loading (role unknown) | nothing (no flash of the guide for a coach) |
| Client, iOS Safari tab | 5a, iOS wording, step 2 Done |
| Client, Android / desktop browser | 5a, both wordings, step 2 Done |
| Client, home-screen app | 5b |
| Client, native app | 5c |
| Coach, solo | nothing (Data as today) |
| Client with imports already | guide unchanged; HistoryImport lists imports below it (its own state) |
| HistoryImport draft open / error / done | HistoryImport's own states, unchanged, below step 4 |
| Arrived from Today row (`#setup-guide`) | scrolled so the heading sits 16px under the nav, heading focused |
| Arrived directly, no hash | normal Data section top |
| Error | none: the guide is static content |

## 6. Coach History line

### Data and rule (both surfaces)

- From `history_imports` rows for the client: `N = Σ food_days`, `M = Σ weigh_ins`.
- Text: both > 0 → `History: {N} days · {M} weigh-ins imported`; only N → `History: {N} days imported`; only M → `History: {M} weigh-ins imported`; no rows → `History: none`. Numbers `toLocaleString()`, `.tnum`. Singular forms per §8.
- Read failed → **no line** (never "none", AC 21). Still loading → **no line** (no flash of "none").
- Always `--color-muted`, `--weight-normal`. "none" is not amber or red (B1: grey = nothing to grade against). No pill, no dot, no glyph, no InfoTip, no sentence (founder rule).

### 6a. ClientView header (all widths)

```
<1024 (cv-head-m, 375 / 768)            ≥1024 (cv-titlerow, 1280 / 1512)
┌──────────────────────────────────┐    ┌────────────────────────────────────────────────┐
│ [av] Maya Chen               ⋯   │    │ [av] Maya Chen                             ⋯   │
│      Lose fat · Client since Dec │    │      maya@example.com                          │
│      History: 84 days · 31 weig… │ ←  │      Lose fat · Client since Dec 2026          │
│      Joined Tue                  │    │      History: 84 days · 31 weigh-ins imported  │ ←
│                                  │    │      Joined Tue   (<1440 only; panel ≥1440)    │
```

- Element: `<span className="cv-head-facts tnum cv-head-history">` (reuses `.cv-head-facts`: `--text-sm`, `--color-muted`, `index.css:3459`).
- Phone: inside `cv-head-m-name`, directly after `factsText` (`ClientView.jsx:3159`). Desktop: its own `<p style={{ marginTop: 'var(--space-2)' }}>` directly after the facts `<p>` (`:3178`).
- Not appended to the facts string: its own `·` would collide with the facts separator ("Lose fat · Client since Dec 2026 · History: 84 days · 31 …" reads as five facts).
- One line; at 375 it may wrap to two (`overflow-wrap: anywhere` not needed, words break normally). Never in the ≥1440 side panel (U8).
- Shown always (not only the first 14 days): the record is where the coach looks back.

### 6b. Roster (`CoachDashboard.jsx`)

Only for clients whose `coach_clients.created_at` is < 14 days ago. Data from the widened `fetchTargetLookups` select (no request per row, AC 22).

```
desktop >900 (Client column, 160-280px)       compact ≤900 (rost-m-body)
┌───────────────────────────────┐             ┌─────────────────────────────────────┐
│ [av] Maya Chen                │             │ [av] Maya Chen               ⋯      │
│      History: 84 days · 31 we…│ ← xs muted  │      Joined Tue                     │
└───────────────────────────────┘             │      No targets set                 │
                                              │      History: none        ← xs muted │
                                              └─────────────────────────────────────┘
```

- Desktop: second line under the name `<Link>` in the "who" cell (`CoachDashboard.jsx:905-913`), `<span>` `display:block`, `--text-xs`, `--color-muted`, `.tnum`, `margin-top: var(--space-2)`, single line with `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`. Not a link (the row is clickable already; the name is the keyboard target).
- Compact: last child of `rost-m-body` (after state, fix, locked), class `rost-m-history`: `--text-xs`, `--color-muted`, same ellipsis rule. Inside the row link, so it is read as part of the link's name (§7).
- Roster wording drops "imported" (column width): `History: 84 days · 31 weigh-ins`, `History: none` (§8 short keys).
- Grid: unchanged columns (A4). Rows with the line grow by the line height (~18px desktop: 20px name + 2 + 16 = 38px vs 30px avatar; ~18px compact). Vertical alignment of the other cells stays `center`, so the status column still scans at one x-position.

### 6c. Size budget (coach)

| Item | Budget |
|---|---|
| ClientView header | +1 line (≤ 22px), +2 lines max at 375 (≤ 42px) |
| ClientView side panel | +0px (fixed size) |
| Roster row (first 14 days only) | ≤ +18px per row; 0 after day 14 |
| Roster on a 30-client roster with 3 new clients | ≤ +54px total |
| New requests | 0 (ClientView: one select of the client's rows at load, architect decides whether it rides an existing load; roster: none) |

### 6d. States (coach)

| State | ClientView | Roster |
|---|---|---|
| Loading | no line | no line |
| Read failed | no line | no line |
| No imports | `History: none` | `History: none` (first 14 days) |
| Food only | `History: 84 days imported` | `History: 84 days` |
| Weigh-ins only | `History: 31 weigh-ins imported` | `History: 31 weigh-ins` |
| Both | `History: 84 days · 31 weigh-ins imported` | `History: 84 days · 31 weigh-ins` |
| Several imports | sums | sums |
| Import removed by client | recomputes on next load (sums of what's left, or none) | same |
| Client past day 14 | unchanged | no line |
| Paused / locked client | unchanged | line under name, status cell unaffected |
| Lenses (Attention, Check-in, Last logged, Compliance) | n/a | line is lens-independent |

## 7. Accessibility

### Focus order
- **Join (accept):** name field → Accept invite → Terms → Privacy. Steps list has no focus stops (static text).
- **Join (used link):** Sign in / Open Gardnr is the only stop.
- **Today:** TodayPanel controls → check-in row (if due) → setup row link → ✕ → Workouts.
- **Profile Data:** Download → (SharedPhotos) → MyFitnessPal / Cronometer / Spreadsheet chips → Choose files → import rows → Delete account. Steps text has no stops.
- **Roster:** unchanged; the line adds no stop. **ClientView:** unchanged.

### Keyboard
- Today link: Enter follows; on arrival focus lands on the guide heading (`tabIndex -1`). ✕: Enter/Space dismisses; focus to the day `<h1>`.
- Chips: native buttons, Enter/Space; `aria-pressed`. No arrow-key roving (matches the existing `ds-chipstrip` groups).
- Join Sign in: native button. No new key handlers, no traps.

### Screen-reader labels (keys §8)
- Steps lists: `<ol role="list" aria-label>` (Safari drops list semantics under `list-style: none` without the role). Visual numbers `aria-hidden`; the list supplies "1 of 3" etc. On Join the Safari line precedes the list and is plain text.
- "Done": plain text inside the step's item, read as "Open your invite link, Done".
- `share` glyph: `aria-hidden`; the word "Share" carries it.
- Today ✕: `aria-label` = `today.dismissAria`. Link name = its visible text (chevron `aria-hidden`).
- Dismiss announcement: polite `sr-only` live region, `today.dismissedSr`.
- Chips group: `aria-label` = `profile.sourcesAria`.
- Roster compact: the History span is inside the row link, so the link reads "Maya Chen, Joined Tue, History: none". Add a visually hidden comma before it if VoiceOver runs it together (check in review).
- ClientView: plain text; no `aria-label` needed.
- Colour never carries meaning alone: "Done" is a word; History is grey only.

### Contrast (WCAG 1.4.3)
| Pair | Dark | Light | Source |
|---|---|---|---|
| `--color-muted` on page | 5.58:1 | 5.47:1 | first-week-states ux §7 (measured) |
| `--color-muted` on panel | 5.20:1 | 5.81:1 | same |
| `--color-text-dim` on panel (source steps) | ≥ muted | ≥ muted | ramp order; reviewer measures |
| `--color-success` on panel ("Done") | measure [S] | measure [S] | SetupCard uses it on a panel today; reviewer records the number |
| Email `#4b5563` / `#111827` on `#fff` | n/a | 7.6:1 / 17.7:1 | computed |
| Today row rest (`--color-muted` on page) | 5.58:1 | 5.47:1 | as above |

### Motion
- **No animation** in any part (Rulings, AC 27). No `Reveal`, no fade on dismiss, no slide on chip swap, no looping device graphic.
- Only the existing 140ms colour transitions on `.today-due`, `Pill`, `IconButton`, which the global reduced-motion rule already zeroes.

## 8. Copy placement and limits (marketing fills `copy.md`)

Keys for one shared module (architect: `src/utils/setupGuideCopy.js` + the Deno copy for the email, kept in step by a test). Limits are rendered characters including variables. Plain words, no em dash (rule 0), no "offline", "notifications"/"push", "no app store", price, trial or card (AC 25-26), no competitor coaching app named (say "your old app"). MyFitnessPal and Cronometer may be named as import sources only.

| Key | Where | Limit | Notes |
|---|---|---|---|
| `guide.step0.title` | email, Profile | 22 | "Open in Safari" |
| `guide.step0.detail` | email | 110 | why + Android (Chrome); both platforms |
| `guide.step0.joinIOS` | Join line, iOS web | 90 | one sentence, ≤ 2 lines at 375 |
| `guide.step0.joinOther` | Join line, other browsers | 90 | names Safari (iPhone) and Chrome (Android) |
| `guide.step0.profileIOS` / `.profileOther` | Profile step 1 detail | 110 | |
| `guide.step1.title` | email, Join list, Profile | 26 | "Accept your invite" / "Open your invite link"; one key, all three |
| `guide.step1.detailEmail` | email | 40 | points at the button above |
| `guide.step1.detailJoin` | Join | 20 | "This page." |
| `guide.step2.title` | all | 24 | "Add to Home Screen" (Apple's capitalisation) |
| `guide.step2.ios` | email, Join, Profile | 70 | `Share › Add to Home Screen › Add`; the in-app copy is preceded by the `share` glyph |
| `guide.step2.android` | email, Join, Profile (non-iOS) | 80 | Chrome menu › Add to Home screen (or Install app); engineer dates it |
| `guide.step2.signInAgain` | email, Join, Profile | 110 | must say: sign in once more on the Home Screen app, with a code we email. Profile/Join variant interpolates `{codeLink}` = the exact `Login.jsx:432` label |
| `guide.step3.title` | email, Join | 30 | "Bring your history (optional)"; "optional" must appear |
| `guide.step3.detail` | email, Join | 100 | daily food totals and weigh-ins only; where: Profile › Data |
| `guide.email.heading` | email | 24 | |
| `guide.join.eyebrow` | Join steps block | 20 | uppercase by CSS |
| `guide.join.listAria` | Join `<ol>` | 40 | |
| `join.dead.helpSignedOut` | used-link helper | 70 | "may already have been accepted" sense; no blame |
| `join.dead.helpSignedIn` | used-link helper, session | 70 | |
| `join.dead.signIn` / `join.dead.open` | button | 14 | "Sign in" / "Open Gardnr" |
| `profile.title` | Profile guide label | 32 | |
| `profile.desc` | Profile guide description | 60 | |
| `profile.step3Title` | Profile step 4 title | 34 | must differ from "Bring your history" (U3) |
| `profile.nativeTitle` | native block label | 34 | may equal `profile.step3Title` |
| `profile.standaloneRow` | standalone folded row | 36 | names the Home Screen app on this device; no claim it is "installed" anywhere else |
| `profile.done` | "Done" | 8 | |
| `profile.listAria` | Profile `<ol>` | 40 | |
| `profile.sourcesAria` | chip group | 30 | |
| `profile.source.mfp`, `.cronometer`, `.sheet` | chip labels | 14 each | |
| `profile.steps.mfp[]`, `.cronometer[]`, `.sheet[]` | source steps | ≤ 4 items × 70 | engineer adds `checked {date}` beside each source in the module (AC 18) |
| `profile.mfpHedge` | after MFP steps | 80 | must contain "may require Premium" and "check in their app" sense |
| `profile.fallback` | after every source | 70 | "No export? Start fresh: 2 weeks of weigh-ins is enough." |
| `today.row` | Today link | 34 | ≤ 1 line at 375 beside the ✕ |
| `today.dismissAria` | ✕ `aria-label` | 40 | |
| `today.dismissedSr` | live region | 70 | may say where the guide lives |
| `coach.history.full` | ClientView | 48 | `History: {N} days · {M} weigh-ins imported` |
| `coach.history.days` / `.weighIns` | ClientView | 34 | one part |
| `coach.history.short`, `.shortDays`, `.shortWeighIns` | roster | 32 | no "imported" |
| `coach.history.none` | both | 16 | `History: none` |
| plurals | all coach keys | | `1 day`, `1 weigh-in` written per key |

## 9. The matrix

Every cell is checked **light and dark**. Data: **none** = nothing to show (no imports; brand-new client; coach with 0 clients); **one** = one import / one new client; **many** = several imports summed / roster mixing new and older clients. **[S]** cells are screenshot or device checks: reviewers mark them PENDING until shots exist. 1280 and 1512 for the Today row mean an iPad-class iOS browser at that width; on a non-iOS desktop the row never renders.

### 9a. Email (mail client)

| State | 375 (iPhone Mail / Gmail) | 768 | 1280 | 1512 |
|---|---|---|---|---|
| new account, light | block under the link, 4 numbered items [S] | same, 480px column [S] | same [S] | same [S] |
| new account, dark | inverted text, no box [S] | same [S] | same [S] | same [S] |
| existing account | same block [S] | same | same | same |

### 9b. Join

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| accept, iOS web | Safari line ≤2 lines, Accept ≤600px from top, steps 2-4 with glyph [S] | 400px column centred [S] | same [S] | same [S] |
| accept, non-iOS | both platform lines in step 3 [S] | same | same | same |
| code mode | Safari line, code field, steps after button [S] | same | same | same |
| connect mode | same order [S] | same | same | same |
| used link, no session | logo, red line, helper, Sign in [S] | same | same | same |
| used link, session | Open Gardnr [S] | same | same | same |
| error after load | existing red line, guide intact [S] | same | same | same |
| native | steps 1-3 hidden, step 4 paragraph [S] | n/a | n/a | n/a |
| data none/one/many | n/a (no data on this page) | | | |

### 9c. Today row

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| iOS Safari, client, none logged | row under TodayPanel, 44px, ✕ 44px [S] | inline 30px row (iPad) [S] | same (iPad Pro) [S] | n/a |
| iOS Safari, one/many logged | same, position unchanged [S] | same | same | n/a |
| with check-in due | check-in row then setup row [S] | same | same | n/a |
| dismissed | gone after reload [S] | same | same | n/a |
| standalone / native / non-iOS / coach | no row [S] | same | same | no row |
| past day selected | no row | same | same | n/a |

### 9d. Profile › Data guide

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| client, iOS web, no imports (none) | 5a, ≤620px, no h-scroll, chips fit [S] | 5a beside rail [S] | 5a [S] | 5a [S] |
| client, non-iOS, one import | 5a both wordings, HistoryImport lists 1 [S] | same | same | same |
| client, many imports | guide unchanged, list grows below [S] | same | same | same |
| chip swap MFP → Cronometer → Sheet | instant, height Δ ≤80px [S] | same | same | same |
| standalone | 5b folded row + Done [S] | n/a (iPad PWA: same) | n/a | n/a |
| native | 5c [S] | n/a | n/a | n/a |
| coach / solo | no guide | same | same | same |
| arrived via `#setup-guide` | heading 16px under nav, focused [S] | same | same | same |

### 9e. ClientView History line

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| none | `History: none` under facts, grey [S] | same (cv-head-m) [S] | own line under facts [S] | same; panel height unchanged [S] |
| one import | figures, may wrap to 2 lines [S] | 1 line | 1 line | 1 line |
| many imports | sums [S] | same | same | same |
| read failed / loading | no line | same | same | same |

### 9f. Roster History line

| State | 375 | 768 | 1280 | 1512 |
|---|---|---|---|---|
| none (0 clients) | no new UI | same | same | same |
| one new client, no imports | `History: none` last line of rost-m-body [S] | same (compact ≤900) | under name, xs, ellipsis [S] | same [S] |
| one new client, imports | short figures [S] | same | same, columns aligned (A4) [S] | same |
| many: new + past-14-day clients | line only on new rows; status column x unchanged [S] | same | same [S] | same [S] |
| read failed | no line on any row | same | same | same |

## 10. What this adds and does not add

- **Adds:** 1 glyph (`share`), 1 wrapper class + 1 override (`today-setup`), 1 class each for the History lines, 1 copy module. 0 new surfaces, 0 new colours, 0 animations, 0 Supabase writes.
- **Does not add:** install state anywhere, an in-app-browser sniffer, a coach-side guide or "Ask for history" button, any device graphic (that is #8 on the landing branch), offline or push claims.
