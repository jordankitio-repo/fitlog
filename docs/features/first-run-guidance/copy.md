# First-run guidance: copy

Owner: marketing. Every in-app string for this feature, keyed. Paste as written. Rev 2 (2026-12-03): fitted to the slots and length limits in `ux.md` §2 to §4. Every string below is checked against its limit (see the last column). Rev 3 (2026-12-04): adds `setup.show` for spec D15.

Rules that apply to all of it:
- No em dashes in UI copy (design system, rejected pattern 0). Use a period or a comma.
- Curly apostrophes (’) as in the rest of the app. Plain `'` is fine inside code keys.
- Status is coloured text only. The `status.*` strings below are the whole status: no pill, no dot, no icon carrying the meaning.
- `{coachFirst}`, `{clientFirst}`, `{email}` are filled by the engineer. Fallbacks are listed where a value can be missing.
- Nothing here mentions price, trial or card. Billing is off.

## A. Coach setup card (`CoachDashboard.jsx`)

### Card

| Key | String | Notes | Limit |
|---|---|---|---|
| `setup.title` | Get set up | Card heading (h2). | 10 / 16 |
| `setup.progress` | {done} of 3 done | Muted, next to the title. `{done}` is 0, 1 or 2 (card is gone at 3). | 11 / 14 |
| `setup.hide` | Hide | Ghost button, top right. | 4 / 10 |
| `setup.hide.aria` | Hide setup steps | `aria-label` for the Hide button. | n/a |
| `setup.list.aria` | Setup steps | `aria-label` on the list element. | n/a |
| `setup.show` | Show setup steps | D15. Text link inside the existing empty state on Clients, under its body line. Only while the card is hidden and the coach has zero clients (AC 19). No `aria-label`: the visible words already say what it does, and it mirrors `setup.hide.aria`. | 16 / 20 |

### Status text (shared by all rows)

| Key | String | Notes | Limit |
|---|---|---|---|
| `status.done` | Done | Visible, plain text, success colour, normal weight. Only on done rows. | 4 / 8 |
| `status.open.sr` | Not done | Screen readers only (`sr-only` span in the right cell). Open rows show no visible status word. | 8 / 12 |

`status.todo` and `status.waiting` are dropped (`ux.md` decision 2). Do not render a visible word on open rows.

### Row 1: photo

| Key | String | Notes | Limit |
|---|---|---|---|
| `step1.title` | Add your photo | | 14 / 26 |
| `step1.body` | Clients see your name and photo when they join. | Same text whether done or not. | 47 / 60 |
| `step1.action` | Add photo | `muted` button. Goes to Profile → Account. Hidden once done. | 9 / 10 |

### Row 2: first invite

| Key | String | Notes | Limit |
|---|---|---|---|
| `step2.title` | Invite your first client | | 24 / 26 |
| `step2.body.open` | Enter their email. They get a link to join. | | 43 / 60 |
| `step2.body.done` | Invite sent. | Shown once any invitation or client exists. | 12 / 60 |
| `step2.action` | Invite | The card's only primary button. Focuses the existing invite field. Hidden once done. | 6 / 10 |

### Row 3: first log

| Key | String | Notes | Limit (20-char name) |
|---|---|---|---|
| `step3.title` | See their first log | | 19 / 26 |
| `step3.body.noInvite` | When a client logs, their day shows here, graded against their targets. | No invitation and no client yet (C1, C2, C13). | 71 / 80 |
| `step3.body.invited` | Waiting for {nameOrEmail} to join. | One pending invite, nobody joined (C3, C5). Invite's name if set, else the email. | 41 / 80 |
| `step3.body.invitedMany` | Waiting for {nameOrEmail} and {n} more to join. | 2+ pending invites (C4). `{nameOrEmail}` is the newest by `created_at`. `{n}` is the rest of the pending count. With a long email the line wraps (`overflow-wrap: anywhere`), it never truncates: a 40-char email plus "and 12 more" is 73. | 53 / 80 |
| `step3.body.joined` | {clientFirst} joined. Their first log will show here. | A client is linked, nobody has logged (C6). Fallback when no first name: `Your client joined. Their first log will show here.` (51) | 60 / 80 |
| `step3.body.done` | {clientFirst} logged their first day. It’s in your list below. | First client with a log (C7). Fallback: `Your first client logged. It’s in your list below.` (50) | 69 / 80 |

`step3.body.done` only shows while another step is still open, in practice a missing photo (C7). Read in that state: the row title dims, the right cell says "Done", the body says the log happened and where to look, and the only open row left is "Add photo". It reads right. The second sentence is there because in C7 the card sits above a roster, and the coach's next move is to open that client, not to stare at the card. "Below" holds at every width: the card is the first child of the list column, above the lensbar.

No action on row 3.

### Unchanged

The existing empty state's words stay as they are and it renders when the card is hidden and the roster is empty. The only addition is the `setup.show` link under the body line (D15):
- `Add your first client` / `Invite by email below. Their logging appears here once they join.`
- `Waiting for your clients to join` / `They appear here once they accept their invite.`

## B. Invite confirmation (`CoachDashboard.jsx`, under the invite field)

| Key | String | Notes | Limit (30-char email) |
|---|---|---|---|
| `invite.next` | They’ll get an email with a link. When they join, they appear in your client list. | I1, I3, I4. Sits right under the existing "Invite emailed to {email}" line, which already names the address, so this line does not repeat it (a 30-char email pushed it to 113, over the limit). | 82 / 110 |
| `invite.next.emailFailed` | Send {email} the link below. When they join, they appear in your client list. | I2. Shown, not hidden (`ux.md` §3). The success line is absent here, so the email is named. No "emailed" claim. The existing error toast stays. | 100 / 110 |

Shows after every single invite from the field. Not for "Invite a list" or Resend.

Existing toasts, unchanged:
- success: `Invite emailed to {email}`
- error: `Couldn't email the invite. Copy the link below to share it.` (straight apostrophe in source today; leave it, or switch to ’ in the same pass, engineer's call)

## C. Client first meal (`Log.jsx`, empty diary)

| Key | String | Notes | Limit |
|---|---|---|---|
| `firstMeal.button` | Log your first meal | Primary `md` button. Opens the same add-food form as "+ Add food". | 19 / 22 |
| `firstMeal.coachLine` | {coachFirst} sees what you log. | Coached clients only, under the button (L1, L4). Fallback when no coach first name: `Your coach sees what you log.` (L2). Solo: not rendered (L3). | 39 / 40 with a 20-char name |

In the first-meal state (L1 to L4) the block shows the existing heading `Nothing logged yet today`, then the button, then the coach line. The existing sub line `Search a food or scan a barcode.` is **not shown** in that state (`ux.md` §4): the button is the instruction, and Scan barcode sits right below in the toolbar. The sub line comes back unchanged for returning clients (L5) and while `everLogged` is loading or errored (L0, L6).

Returning clients (have logged before) on an empty day: unchanged block, no button, no coach line.

## Not in this feature

No emails, no push, no tooltips, no new error strings. If the engineer finds they need a string not listed here, ask marketing rather than writing one inline.
