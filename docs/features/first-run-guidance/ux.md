# First-run guidance: UX

Owner: designer. Status: ready to build (rev 3, 2026-12-04: way back from Hide, spec D15 / AC 19 to 22). Branch: `feat/first-run-guidance`. Inputs: [spec.md](spec.md) rev 3, [design.md](design.md), [copy.md](copy.md), `docs/design-system.md`.

This doc owns flow, placement, layout, tokens, size budgets, states and the review matrix. Words are marketing's (`copy.md` keys are named here, never the strings). Data and feasibility are the architect's (`design.md`). Where this doc changes an assumption in either, the change is logged in `team-log.md` for that owner, dated 2026-12-03.

## Decisions on the open questions

1. **Keep the three-row checklist card.** Three milestones that complete in any order are a short list of records, which is exactly what `Panel` + `Row` exist for. A Row puts status at one fixed x-position (B2), so "Done" scans down a column. Rejected: a horizontal stepper (implies an order the spec says is not required, and needs a fourth width layout on phone); a tour or coach marks (cut in the spec, and they point at things instead of doing them); a progress bar (C4: a shape with no axis says less than "1 of 3 done").
2. **Open rows show no status word.** The open row's action ("Add photo", "Invite") or its wait text already says "not done". "Done" in success colour is the only visible status. This is the PM's lean and `design.md`'s. `status.todo` and `status.waiting` are not placed. A screen-reader-only "not done" is still needed (see Accessibility), so marketing is asked for one key, `status.open.sr`.
3. **One primary on the client's first empty Today.** While the first-meal button shows, the toolbar's "+ Add food" steps down from `primary` to `muted`. Rank 1 is max one per panel (D3), and both buttons open the same form, so two green fills would be two controls for one job at equal weight. The toolbar goes back to `primary` the moment the first-meal state ends. This overrides the trade-off accepted in `design.md` (logged).
4. **The way back is a rank-3 `ghost` button, not a bare text link** (2026-12-04, D15). It reads as quiet as a link: flat fill, soft border, no shadow, no green. The design system rules out a chrome-less control (D3: "Rank 3 is not chrome-less... deleting the boundary turns a button into a link and the affordance vanishes until hover"), and the control acts in place rather than navigating, so it is a `<button>` semantically too. It is the exact inverse of the card's Hide (`ghost sm`), so the pair matches. The EmptyState still has no primary and no rank-2 control, so the invite form below stays the screen's only commit. Marketing's word "link" in `copy.md` stays as the plain-language name; only the variant is set here (logged for PM and marketing).

## 1. Flows

### 1a. Self-serve coach (web)

Entry: signup with `role=coach` → `/` (Clients, `CoachDashboard`). Done moment: the setup card disappears because all three milestones are done, which is the same moment the first graded day shows on the roster.

| # | Coach sees | Coach does | System |
|---|---|---|---|
| 1 | Clients h1, setup card ("0 of 3 done"), invite card below it. No roster. | Reads three rows. The only green button is **Invite** on row 2. | Card renders only after clients, stats, pending invites and the invite count are all loaded (no flash). |
| 2 | | Presses **Invite**. | `focusInvite()`: scrolls the email field to centre (respects reduced motion), focuses it after 350 ms. No second form. |
| 3 | Invite card: success line, then the next-step line (`invite.next`), then the link and Copy. | Types email, **Send invite**. | Row 2 flips to Done. Row 3 body becomes `step3.body.invited` naming the invitee. Progress reads "1 of 3 done". |
| 4 (any time) | Row 1 "Add photo" (muted). | Presses it. | Navigates to `/profile/account` (Profile → Account, avatar control). On return via the nav's "Clients", row 1 is Done (fresh `profile.avatar_url`). |
| 5 | Row 3 body: `step3.body.joined` ("{clientFirst} joined…"). Card now sits above the roster with 1 client. | Waits. Nothing to press. | |
| 6 | Client's first own log arrives (next load / tab return). | | Row 3 Done. If row 1 is also done, the card is gone for good: nothing stored. If the photo is still missing, row 3 shows `step3.body.done` and the card stays with one open row (muted "Add photo" only). |
| H | | Presses **Hide** at any point. | Card unmounts, key written to `localStorage`. Zero clients → existing `EmptyState` renders in its place, now carrying **Show setup steps** (§2b). Focus moves to the list column (see Accessibility); the next Tab reaches Show setup steps, so a keyboard user's undo is one key away. With clients → roster only, no way back in v1 (spec D15). |
| U | EmptyState with **Show setup steps** under its body line (0 clients only). | Presses it. | Hide flag removed (`unhideSetup`), React `hidden` set false, the card renders in the EmptyState's place in its true current state (C1 to C5, C13, C14), no reload. Focus moves to `#setup-title`. |

Returning coach: same derivation on every visit; the card reflects real state, never remembered ticks.

### 1b. Invited client (phone first)

Entry: invite link → signup → `Onboarding` (unchanged) → Today (`Log.jsx`). Done moment: first own `nutrition_log` row saved; the diary shows the entry and the first-meal block is gone for good.

| # | Client sees | Client does | System |
|---|---|---|---|
| 1 | Empty diary block: icon, "Nothing logged yet today", **Log your first meal** (green), coach line "{coachFirst} sees what you log." Toolbar below: "+ Add food" (muted), "Scan barcode", "Copy day". | Taps **Log your first meal**. | `openAddFood()`, the same function the toolbar uses. Block hides (existing rule: `!nutritionExpanded`). |
| 2 | Add-food form, exactly as today. | Searches, adds. | Entry saved; `everLogged` becomes true on the next read. |
| 3 | Diary with one entry. Toolbar "+ Add food" back to primary. | | Any later empty day shows today's block, unchanged. |

Solo user: same, minus the coach line. Client with only imported history: same as a never-logged client.

## 2. Coach: setup card (`SetupCard.jsx`)

### Placement

- **Zero clients:** the card replaces the `EmptyState` in the client-list column (`CoachDashboard.jsx` ~line 657), where the roster will later appear. Hidden → the existing `EmptyState` (icon, title, body unchanged) plus the **Show setup steps** control in its `action` slot (§2b).
- **One or more clients:** first child of the client-list column, above `.rost-lensbar`. Below `RosterBanner` and the phone `ReviewButton`: on a working roster the triage line stays the first thing read. Add `marginBottom: var(--space-12)` to the card so, with the column's 12px gap, card-to-lensbar is 24px (A3: between groups ≥24).
- **Known, accepted (O1, 2026-12-03 design review):** with exactly one client the lens bar renders empty (0px tall) but keeps its own 12px bottom margin (`CoachDashboard.jsx:679`). The visible gap from the card to the roster is therefore 48px, against 24px above the card. The 24px card-to-lensbar rule is still met. The extra 24px belongs to the lens bar, not the card, so it is not fixed in this feature. It goes on the CoachDashboard layout backlog: an empty lens bar should drop its margin.
- Never inside the invite card, never as a modal, never sticky. `TwoStepNudge` (day 7+) keeps its place above; they rarely coincide and are different jobs.

### Wireframe, desktop (≥ 901px, list column full width)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Get set up   0 of 3 done                                         [ Hide ] │  header: Panel compact
├──────────────────────────────────────────────────────────────────────────┤
│ Add your photo                                               [Add photo] │  Row
│ Clients see your name and photo when they join.                          │
├──────────────────────────────────────────────────────────────────────────┤
│ Invite your first client                                        [Invite] │  Row (primary)
│ Enter their email. They get a link to join.                              │
├──────────────────────────────────────────────────────────────────────────┤
│ See their first log                                                      │  Row, no action
│ When a client logs, their day shows here, graded against their targets.  │
└──────────────────────────────────────────────────────────────────────────┘
```

Done row (same grid, right cell is text, title dims):

```
│ Invite your first client                                           Done │
│ Invite sent.                                                             │
```

### Wireframe, phone (375)

Same structure. The right cell stays on the right at every width: the buttons are short and keeping status in one column is the point of B2. Body text wraps to two lines at most; the title never wraps at 375 (longest title, "Invite your first client", is ~160px at 14px). Text column at 375, measured: 202px beside "Add photo", 233px beside "Invite", 261px beside "Done", 293px with an empty right cell. 768 renders the desktop layout (O3, see §6), so it follows the desktop wireframe.

```
┌───────────────────────────────────┐
│ Get set up  0 of 3 done   [ Hide ] │
├───────────────────────────────────┤
│ Add your photo         [Add photo] │
│ Clients see your name              │
│ and photo when they join.          │
├───────────────────────────────────┤
│ Invite your first client  [Invite] │
│ Enter their email. They            │
│ get a link to join.                │
├───────────────────────────────────┤
│ See their first log                │
│ When a client logs, their day      │
│ shows here, graded against…        │  (wraps, never truncates)
└───────────────────────────────────┘
```

### Build spec (primitives and tokens only)

| Part | Spec |
|---|---|
| Surface | `<Panel density="compact" flush title={…} action={…} aria-labelledby>` (header `--space-10 --space-16`). Neutral: `--color-surface`, `--color-border`, `--shadow-card`. No tint, no edge bar, no green border, no icon. The client-list column is not a Panel, so depth stays 1. |
| Header title | `setup.title` as the Panel `h2` (`--text-body`, `--weight-medium`), followed by a `<span>` `setup.progress`: `--text-sm`, `--color-muted`, `--weight-normal`, `.tnum`, `margin-left: var(--space-8)`, `aria-live="polite"`. |
| Header action | `<Button variant="ghost" size="sm">` `setup.hide`, `aria-label` `setup.hide.aria`. |
| List | Wrapper `role="list"`, `aria-label` `setup.list.aria`. Each step is `<Row role="listitem" density="compact" cols="minmax(0, 1fr) auto">`. The right column sizes to its content, and the right cell is `justify-self: end`, so every button and "Done" ends on the same right edge (A4/B2: measured identical at 375, 768, 1280 and 1512). Changed 2026-12-03 (F2): a fixed 112px column left a 181px text column at 375 and pushed the card to 356.5px. The text column takes the space the control does not use. Order fixed: photo, invite, log. |
| Left cell | Title: `--text-base`, `--weight-medium`, `--color-text` (open) / `--color-text-dim` (done). Body: `--text-sm`, `--weight-normal`, `--color-muted`, `line-height: 1.5`, `margin-top: var(--space-2)`. Both `min-width: 0`; body wraps, never ellipsis (the invitee's name or email must read whole; long emails use `overflow-wrap: anywhere`). |
| Right cell | `justify-self: end`, `width: fit-content`. One of: a button, the "Done" text, or nothing. |
| Row 1 action | `<Button variant="muted" size="sm">` `step1.action` → `navigate('/profile/account')`. |
| Row 2 action | `<Button variant="primary" size="sm">` `step2.action` → `focusInvite`. The card's only rank-1 control; not rendered once done. |
| Row 3 | No action ever. Body is the wait text (`step3.body.noInvite` / `.invited` / `.invitedMany` / `.joined` / `.done`). |
| Done | `status.done` as plain text: `--text-sm`, `--color-success`, `--weight-normal` (C1: green status is normal weight, not semibold). No pill, dot, Badge, check icon or check-circle. |
| Open, screen reader | `<span className="sr-only">` `status.open.sr` in the right cell, after the button if any. |
| New CSS | None expected. If any is needed, a single `.setup-*` rule next to the `rost-*` rules, tokens only. No `title=` tooltips (D5). |

### Size budget (hard limits, measured by screenshot)

| Width | Card height (0 of 3, worst case) | Derivation |
|---|---|---|
| 1280, 1512 | **≤ 280px** | header ~50 (30px Hide + 2×10) + 3 rows × ~74 (16 + 20 title + 2 + 20 body + 16) |
| 768 | **≤ 300px** | body lines at 768 mostly fit on one line; row 3 may wrap |
| 375 | **≤ 344px** | header ~50 + 3 rows × ~94 (body on 2 lines) |

Fold rule (spec A8): at **1512×982**, zero clients, card visible, the bottom edge of the "Client email" field is **≤ 700px** from the viewport top (leaves room for `TwoStepNudge` on a returning coach). At **1280×800** the field must also be fully above the fold. If a budget fails: drop to one body line per row on desktop (copy limits below make this possible), never shrink the type ramp, never override Row padding.

### States

| ID | State | Card | Right cells (1 / 2 / 3) | Row 3 body | Progress | Primary |
|---|---|---|---|---|---|---|
| C0 | Loading (clients/stats/invites/count not all known) | not rendered; today's skeleton | | | | |
| C1 | Nothing done, no invites, 0 clients | shown, replaces EmptyState | Add photo / **Invite** / none | `noInvite` | 0 of 3 | Invite |
| C2 | Photo only | shown | Done / **Invite** / none | `noInvite` | 1 of 3 | Invite |
| C3 | One pending invite, 0 clients | shown | Add photo / Done / none | `invited` (name, else email) | 1 of 3 | none |
| C4 | Many pending invites (incl. a list import), 0 clients | shown | Add photo / Done / none | `invitedMany` (newest by `created_at`) | 1 of 3 | none |
| C5 | Photo + invite, 0 clients | shown | Done / Done / none | `invited` | 2 of 3 | none |
| C6 | One client joined, none logged | shown above roster | Add photo or Done / Done / none | `joined` (newest client) | 1–2 of 3 | none |
| C7 | Many clients, one logged, photo missing | shown above roster | Add photo / Done / Done | `done` | 2 of 3 | none |
| C8 | All three done | **not rendered**, ever again, nothing stored | | | | |
| C9 | Hidden, 0 clients, no invites | EmptyState "Add your first client" (unchanged) | | | | |
| C10 | Hidden, 0 clients, pending invites | EmptyState "Waiting for your clients to join" (unchanged) | | | | |
| C11 | Hidden, clients exist | roster only | | | | |
| C12 | Storage throws (private mode) | shown; Hide hides for this visit only; no error | | | | |
| C13 | Invited before, accepted client since removed, nothing pending | shown | … / Done / none | `noInvite` | | none |
| C14 | Invite or client fetch errored | shown from what loaded; worst case a step reads open; no error UI added | | | | |

Error: the card adds no error state of its own. Existing toasts cover fetch failures.

### Copy placement and length limits (marketing fills, designer sets the box)

| Key | Where | Limit |
|---|---|---|
| `setup.title` | Panel h2 | ≤ 16 chars |
| `setup.progress` | after title | ≤ 14 chars |
| `setup.hide`, `step1.action`, `step2.action` | `sm` buttons, auto-width right column | ≤ 10 chars |
| `step*.title` | row title, one line at 375 | ≤ 26 chars |
| `step1.body`, `step2.body.*` | row body | ≤ 60 chars (one line at 1280) |
| `step3.body.*` | row body | ≤ 80 chars after substitution of a 20-char name; email substitution may wrap |
| `status.done` | right cell | ≤ 8 chars |
| `status.open.sr` (new, requested) | sr-only | ≤ 12 chars |

`status.todo` and `status.waiting` are not placed (decision 2).

## 2b. Coach: way back from Hide (`setup.show`, spec D15)

### Placement

Inside the existing `EmptyState` on Clients, in its `action` slot, directly under the body line (EmptyState's own `marginTop: 10px` above it; that literal is existing EmptyState chrome, not changed here). Centred, like the rest of the block. Shown in both EmptyState variants: "Add your first client" (C9) and "Waiting for your clients to join" (C10). Nowhere else: not in the page header, not near the invite card, not in Settings (cut, spec).

### Wireframe, desktop (1280 / 1512; 768 same)

```
┌ client-list column ──────────────────────────────────────────────┐
│                              (icon)                                │  existing, --color-primary
│                       Add your first client                        │  existing title
│            Invite by email below. Their logging appears            │  existing body, max 260px
│                       here once they join.                         │
│                        [ Show setup steps ]                        │  NEW: Button ghost sm
└────────────────────────────────────────────────────────────────────┘
  Invite card (unchanged, the only primary on the page)
```

### Wireframe, phone (375)

```
┌───────────────────────────────────┐
│               (icon)              │
│       Add your first client       │
│   Invite by email below. Their    │
│   logging appears here once they  │
│             join.                 │
│        [ Show setup steps ]       │  ghost sm, fit-content, never full width
└───────────────────────────────────┘
```

### Build spec

| Part | Spec |
|---|---|
| Control | `<Button variant="ghost" size="sm" onClick={onShowSetup}>` `setup.show`. Rank 3. Never `primary`, never `muted`, never a bare `<a>` or chrome-less text. No icon, no chevron (it does not navigate, D4). No `aria-label` (visible words are the name). |
| Slot | `EmptyState`'s existing `action` prop. No change to `EmptyState.jsx`. |
| Render gate | `!loading && clients.length === 0 && hidden && <card's own render gate>` (`invitesLoaded && invitedCount !== null`). The link must never show at a moment when pressing it would render nothing. While the gate is closed, the EmptyState renders without the control (no placeholder, no reserved space; the control appearing later is a one-line reflow under a second, the same accepted trade-off as L0). |
| Action | `unhideSetup(uid)` (removes the key, swallows errors), then `setHidden(false)`, then after paint focus `#setup-title`. React state is the source of truth for the visit, so it works when storage throws (AC 22). |
| Card after un-hide | Exactly what it would show had it never been hidden: same derivation, same states. No entrance animation, no "welcome back" line, no toast. |
| New CSS | None. |

### Size budget

EmptyState with the control: **≤ 240px** tall at every width (measured: 32 pad + 34 icon + 8 + 20 title + 8 + 40 body (2 lines) + 10 + 30 control + 32 pad ≈ 214; 375 may wrap the body to 3 lines, ≈ 234). It must stay shorter than the card it stands in for, so the spec A8 fold rule (invite field bottom ≤ 700px at 1512×982, fully visible at 1280×800) holds in the hidden state too.

### States

| ID | State | List column | Control |
|---|---|---|---|
| C9 | Hidden, 0 clients, no invites | EmptyState "Add your first client" | **shown** |
| C10 | Hidden, 0 clients, pending invites (one or many) | EmptyState "Waiting for your clients to join" | **shown** |
| C9L | Hidden, 0 clients, data still loading (`loading` or invites/count not known) | skeleton, then EmptyState | not shown until the gate opens |
| C11 | Hidden, 1+ clients | roster only | **not shown** (no way back in v1, spec D15) |
| C15 | Control pressed | card in place of EmptyState, true current state | gone (the card is showing) |
| C15R | After C15, reload | card still showing (flag cleared) | gone |
| C15H | After C15, Hide again | back to C9/C10, flag written again | shown |
| C16 | Storage throws (private mode): Hide, then Show | card back for this visit, no console error | as C9/C10 while hidden |
| C17 | Error on the invite/count read | gate stays closed → EmptyState without control (never a dead control) | not shown |

### Copy

| Key | Where | Limit |
|---|---|---|
| `setup.show` | `ghost sm` label, one line at 375 | ≤ 20 chars (marketing: "Show setup steps", 16) |

## 3. Coach: invite confirmation

Placement: inside the existing `{inviteLink && …}` block of the invite card. No new surface.

```
✓ Invite emailed to ava@example.com              (existing, success, medium)
They’ll get an email with a link. When they join, (NEW: invite.next)
they appear in your client list.
Or share this link directly:                      (existing)
https://gardnr.fit/join/…              [Copy]     (existing)
```

Email failed (existing error toast fires):

```
Send ava@example.com the link below. When they    (NEW: invite.next.emailFailed)
join, they appear in your client list.
Share this invite link:                           (existing)
https://gardnr.fit/join/…              [Copy]
```

- Wireframe words updated 2026-12-03 to match `copy.md` rev 2 (PM ruling); `copy.md` wins on every word.
- Line: `<p>` `--text-sm`, `--color-muted`, `--weight-normal`, `margin: 0`, `overflow-wrap: anywhere`. Inherits the block's `--space-6` gap.
- Shows after every single invite sent from the field. Not shown for "Invite a list" (that sheet has its own confirmation) or for Resend.
- The email-failed variant is shown, not suppressed: AC 10 wants the line "correct for both", and the failed case is the one where the coach most needs to know the next step. This changes `design.md` (logged).
- Clears with the link when the coach types a new email (existing `setInviteLink('')`).
- Length: ≤ 110 chars after substituting a 30-char email.

States: I1 email sent · I2 email failed · I3 a second invite in the same session (line repeats with the new email) · I4 solo-account confirm step (unchanged; line appears only after "Send invite anyway" succeeds).

## 4. Client: first-meal action (`Log.jsx`, empty diary)

### Wireframe (375; same block centred at wider widths)

```
┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐   existing dashed block, unchanged chrome
            ◎                          existing icon, --color-faint
    Nothing logged yet today           existing title
     [ Log your first meal ]           NEW: Button primary md
      Maya sees what you log.          NEW: coach line (coached only)
└ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
 [+ Add food] [Scan barcode] [Copy day]   toolbar: + Add food is MUTED in this state
```

- In the first-meal state the existing sub line ("Search a food or scan a barcode.") is **not** shown: the button is the instruction, and Scan barcode sits directly below. One message, one action. This differs from `copy.md` (logged for marketing).
- Button: `<Button variant="primary" size="md">` `firstMeal.button` → `openAddFood()`. `md` (39px) because it is the screen's one commit and the 30px `sm` is under the 44px touch guideline on the device this is for. Not full width. `margin-top: var(--space-4)` on top of the block's gap.
- Coach line: `<p>` `--text-sm`, `--color-muted`, `--weight-normal`, `margin: 0`. Fallback key text when no first name. Solo: not rendered.
- Toolbar "+ Add food": `variant={firstMeal ? 'muted' : 'primary'}`. Nothing else in the toolbar changes.
- Existing literal paddings in the block stay (out of scope; Log is queued for the layout migration). New elements use tokens only.
- Length: `firstMeal.button` ≤ 22 chars; `firstMeal.coachLine` ≤ 40 chars after a 20-char name.

### States

| ID | State | Block | Toolbar "+ Add food" |
|---|---|---|---|
| L0 | `everLogged` unknown (loading) | today's block, unchanged | primary |
| L1 | Never logged, coached, coach name known | title + button + coach line | muted |
| L2 | Never logged, coached, name missing | title + button + fallback line | muted |
| L3 | Never logged, solo | title + button | muted |
| L4 | Only imported rows | as L1/L2 | muted |
| L5 | Has logged before, empty day | today's block, unchanged | primary |
| L6 | `everLogged` read errored | today's block, unchanged | primary |
| L7 | Button tapped | block hidden, add-food form open (as "+ Add food") | toolbar hidden (existing) |
| L8 | Form cancelled without saving | back to L1–L4 | muted |
| L9 | First entry saved | diary with entry, no block | primary |

Known, accepted: L0 → L1 swaps the sub line for the button once the read lands (one reflow, under a second, never a wrong state). The opposite order (button first) is what the spec forbids.

## 5. Accessibility

- **Focus order, card:** h2 (not focusable) → Hide → Add photo (if open) → Invite (if open). Done rows have no tab stop.
- **Invite:** moves focus into the "Client email" field, which announces its label. Scroll uses `scrollBehavior()` (instant under reduced motion).
- **Hide:** after the card unmounts, focus goes to the client-list column container (`tabIndex={-1}`, ring only via `:focus-visible`) so it is not lost to `<body>`. With zero clients, the first tab stop after it is **Show setup steps** (§2b). With clients there is no way back in v1 (spec D15).
- **Show setup steps (AC 21):** native `<button>` via `Button`, Enter/Space, in DOM order after the EmptyState body and before the invite card. After it is pressed, it unmounts with the EmptyState; focus moves (after render, `requestAnimationFrame`) to the element with `id="setup-title"`, made focusable with `tabIndex={-1}`, so focus is never dropped to `<body>`. A screen reader announces "Get set up"; the next Tab reaches Hide, then the first open action.
- **Focus ring on the heading: none, in any modality.** `#setup-title` gets `outline: none`. It is a programmatic focus target, not a control: a ring on a heading reads as "this is clickable" and it is not. This follows the list-column precedent (`CoachDashboard.jsx:641`, `tabIndex={-1}`, `outline: none`). Sighted keyboard users are not lost: the card appears exactly where the control was, and the next Tab lands on Hide, which draws the standard `:focus-visible` ring. `Show setup steps` itself keeps `Button`'s standard `:focus-visible` ring (keyboard only, none on mouse click).
- **Status for screen readers:** each row reads as "title, body, Done" or "title, body, Not done" (via `status.open.sr`). Meaning never rests on colour: "Done" is a word.
- **Progress:** `aria-live="polite"` on the progress span, so "1 of 3 done" is announced when an invite completes row 2 without a reload.
- **Landmark:** the Panel `<section>` is labelled by its h2.
- **Client button:** native `<button>`, 39px tall. Coach line is plain text after it in DOM order.
- **Contrast:** titles `--color-text`, bodies `--color-muted` pass AA in both themes (existing pairs). `--color-success` passes in dark (#34d399 on #141414). **In light, `--color-success` #16a34a on the #fbfcfb panel is about 3.2:1, under 4.5:1 for 13px text.** This is a system-wide token gap, already shipped in "Invite emailed to…" and the ClientView rail. "Done" carries its meaning in the word, so this feature does not block on it; logged for the PM as a separate one-token fix. `design-review.md` records it as a known system exception, not a feature FAIL.
- **Motion:** nothing animates in, including when the card comes back from Show setup steps. No entrance transition on the card, no celebration on completion (the card simply stops rendering). Button hover/press come from `Button`.
- **Keyboard:** all controls are `Button`; Enter/Space work; no custom key handling.

## 6. Review matrix (what `design-review.md` must PASS)

Every state is reviewed in **light and dark**. Widths: **375, 768, 1280, 1512**. Corrected 2026-12-03 (O3): at 768 the coach page renders the desktop top nav and the desktop card (every body on one line, 278.5px), not the phone layout. 375 is the only phone-layout width here; 768 is still reviewed against its own ≤ 300px budget. Data levels: **none** (0 invites, 0 clients), **one** (1 invite or 1 client), **many** (5+ invites from a list, or 3+ clients).

| State | Data | 375 | 768 | 1280 | 1512 | Must show |
|---|---|---|---|---|---|---|
| C0 loading | none | R | R | R | R | no card, no wrong step |
| C1 | none | **S** | R | R | **S** | one primary; field above fold at 1512×982 and 1280×800; budget |
| C2 | none | R | R | R | R | |
| C3 | one | **S** | R | R | **S** | invitee named |
| C4 | many | R | R | R | **S** | newest named, "and N more" |
| C5 | one | R | R | R | R | |
| C6 | one | **S** | R | R | **S** | card above lensbar, 24px to it |
| C7 | many | R | R | R | **S** | card above a full roster, no primary |
| C8 | many | R | R | R | **S** | no card |
| C9 | none | **S** | R | R | **S** | EmptyState words unchanged; Show setup steps under the body, `ghost sm`, centred; no primary inside the EmptyState; ≤ 240px |
| C10 | one | **S** | R | R | **S** | as C9 with the "Waiting" words |
| C10 | many | R | R | R | R | control shown; same as one |
| C9L | none | R | | | R | no control while loading |
| C11 | one/many | R | R | R | R | roster, no control anywhere |
| C15 | none/one | **S** | R | R | **S** | card back in place, true state, focus on `#setup-title` with no ring, no reload, no animation |
| C15R, C15H | none | R | | | R | survives reload; Hide again restores C9 |
| C16 | none | R | | | R | storage throwing: back for the visit, no console error |
| C17 | none | R | | | R | no dead control |
| C12 | none | R | | | R | no error |
| C13, C14 | one | R | | | R | |
| I1 | one | **S** | R | R | **S** | line under success |
| I2 | one | **S** | R | R | **S** | failed variant, no "emailed" claim |
| I3, I4 | one/many | R | | | R | |
| L1 | none | **S** | R | R | **S** | one primary on the panel |
| L2, L4 | none | R | | | R | |
| L3 | none | **S** | | | R | no coach line |
| L5, L6 | one | **S** | | | R | unchanged block, toolbar primary |
| L7, L8, L9 | one | R | | | R | |

**S** = screenshot required in both themes (paths go in `signoff.md`). **R** = reviewed from code with file:line evidence, screenshot if a running app already exists. Blank = not applicable or covered by the same code path as the neighbouring width.

Every cell also checks the system rules: tokens only, no hex or raw font size, status as plain coloured text (no pill, dot, Badge, check icon), no edge accent bar, no em dash in any string, depth 1, one rank-1 control per panel, no horizontal scroll at 375.
