# First-run guidance: design review, round 6

Owner: designer. Date: 2026-12-03. Branch: `feat/first-run-guidance` at `43bd7c6` (D15 build in `78e3ca5`). Reviewed against [ux.md](ux.md) rev 3 (§2b, §5, §6) and `docs/design-system.md`.

## Round 6: D15, the way back from Hide (live pass)

Scope: spec D15 / AC 19 to 22. Hide stays per-browser (`localStorage`, no migration). The empty Clients page now carries **Show setup steps**, which brings the card back.

Method: vite was already running on `localhost:5199` against local Supabase. I started, stopped, reset and reseeded nothing. With the local service key I created two throwaway coaches, `frg-d15-none@example.com` (C9) and `frg-d15-inv@example.com` (C10, 2 pending invites), plus one `frg-d15-dbg@example.com` for a focus timing check. Each had an active test subscription row. Every run went through the real UI: sign in, press **Hide**, check the EmptyState and the control, press **Show setup steps** with the keyboard (Enter), check focus. At 1512 light the run also did C15R (reload), C15H (Hide again, reload, then a mouse click on Show). Playwright Chromium. 375x812 @2x with mobile emulation; 768x1024, 1280x800 and 1512x982 @1x. Light and dark come from the context's `colorScheme`. I deleted all three accounts with their invites and subscription rows afterwards: zero `frg-` users and zero `frg-` invites are left. `new.coach@`, `sam.coach@` and `new.client@example.com` were not touched, and all three are still present.

### Verdict: approved

Every D15 cell passes at all four widths in both themes. No new finding.

| Check (ux.md) | Limit | Measured (375 / 768 / 1280 / 1512, light and dark identical) | Result |
|---|---|---|---|
| C9: control shows after Hide, "Add your first client" words unchanged (§2b) | shown | shown at every width and theme | PASS |
| C10: control shows, "Waiting for your clients to join" words unchanged | shown | shown at every width and theme (2 invites) | PASS |
| EmptyState height with the control (§2b size budget) | ≤ 240 | **222** at every width (the 375 body stays on 2 lines) | PASS |
| Control: `ghost sm`, centred, fit-content, one line (§2b build spec) | rank 3, no shadow, no green | 136.5 x 30, `white-space: nowrap`, horizontal offset from the column centre 0. Light: fill `rgb(238,240,238)`, 1px border `rgb(228,230,228)`, text `rgb(95,100,105)`, no shadow. Dark: fill `rgb(26,26,26)`, border `rgb(36,36,36)`, text `rgb(136,136,136)`. Same chrome as the card's Hide | PASS |
| Label contrast (§5) | ≥ 4.5:1 | light 5.22:1, dark 4.91:1 | PASS |
| Fold rule while hidden ("Client email" bottom, spec A8) | ≤ 700 at 1512x982, visible at 1280x800 | 481.2 at 768, 1280 and 1512; 484.2 at 375 | PASS |
| No horizontal scroll | scrollWidth = viewport | 375 / 768 / 1280 / 1512 | PASS |
| After Hide, focus goes to the list column, next Tab reaches the control (§5) | not `<body>` | list column `DIV` (`tabIndex -1`) once the `requestAnimationFrame` runs; next Tab is "Show setup steps" at every width. Focus-event trace: `in:BUTTON Hide → out:BUTTON Hide → in:DIV`, the same for a mouse and a keyboard Hide | PASS |
| C15: card comes back in place, true current state, no reload, no animation | §2b | C9 coach: "0 of 3 done", 337 at 375, 278.5 elsewhere (the round 5 numbers). C10 coach: "1 of 3 done", row 2 "Done", row 3 "Waiting for Inv 1 and 1 more to join.", 298 at 375 | PASS |
| C15: focus on `#setup-title`, no ring (AC 21, §5) | activeElement = `setup-title`, outline none | `setup-title` after Enter at every width and theme, and after a mouse click (1512). Computed `outline-style: none`. No ring in any shot | PASS |
| C15: control is gone, flag cleared | 0 controls, 0 keys | 0 and 0 | PASS |
| Tab after C15 | Hide next | "Hide" | PASS |
| Control keyboard focus ring | Button's standard `:focus-visible` | `outline-style: solid` on keyboard focus | PASS |
| C15R: after Show, reload | card still showing | card shows, no control | PASS |
| C15H: Hide again | back to C9/C10, flag written | flag written (1 key), EmptyState with the control, and it survives a reload | PASS |
| C16: storage throws on the hide key (read, write, remove) | card back for the visit, no console error | card back, focus on `setup-title`, 0 console errors | PASS |
| Console errors during every run | none | none | PASS |
| C9L loading, C17 failed invite read, C11 1+ clients: control not shown | not shown | not reproduced live. Covered by the gate `canShowSetupAgain` (`src/utils/firstRun.js:120`), which needs `!loading`, `clientCount === 0`, `invitesLoaded` and `invitedCount != null`, and by one unit test per case in `src/utils/firstRun.test.js` | PASS (code + test) |
| Copy `setup.show` | ≤ 20 chars, word for word from copy.md | "Show setup steps", 16 (`src/utils/firstRun.js:16`) | PASS |

Code evidence: gate and handler `src/pages/CoachDashboard.jsx:399-405` (clear the key, `setSetupHidden(false)`, focus `#setup-title` in `requestAnimationFrame`). The control goes in EmptyState's existing `action` slot, `src/pages/CoachDashboard.jsx:682`, as `<Button variant="ghost" size="sm">`. `EmptyState.jsx` is unchanged and there is no new CSS. Focus target `src/components/SetupCard.jsx:31` (`tabIndex={-1}`, `outline: none`). Helper `unhideSetup` `src/utils/firstRun.js:113`.

Note on method: my first measurement read `document.activeElement` straight after Hide and got `<body>`. That was a race in my script, not the app: it read before the app's `requestAnimationFrame` ran. A 300ms re-check plus a focusin/focusout trace confirms the list column gets focus, as round 4 recorded.

Evidence (I looked at every one): `screenshots/c9-hidden-empty-state-{375,768,1280,1512}-{light,dark}.png` (the 375 pair replaces the round 4 shots, which predate the control), `screenshots/c10-hidden-waiting-{375,768,1280,1512}-{light,dark}.png`, `screenshots/c15-shown-again-c9-{375,768,1280,1512}-{light,dark}.png`, `screenshots/c15-shown-again-c10-{375,768,1280,1512}-{light,dark}.png`. Key frames: `c9-hidden-empty-state-375-light.png`, `c9-hidden-empty-state-1512-dark.png`, `c10-hidden-waiting-375-dark.png`, `c15-shown-again-c9-1512-light.png`, `c15-shown-again-c10-375-dark.png`.

Behaviour the founder should know about (by design, spec D15, not a FAIL): the way back exists only while the coach has zero clients. Once a client has joined, a hidden card stays hidden in that browser, and it was never in another browser. With clients the card's job is mostly done, and that matches the v1 decision.

The sections below are the round 5 and earlier record.

## Round 5: F2 re-check (same founder-approved run, stack untouched)

What changed: `165efd1` changes one line, `src/components/SetupCard.jsx:50`, from `cols="minmax(0, 1fr) 112px"` to `cols="minmax(0, 1fr) auto"` on all three rows. The right cell stays `justify-self: end`. `4ab2795` is build notes only. vite hot-reloaded the change. I started, stopped and reseeded nothing. I recreated my own 22 `frg-*@example.com` throwaways, re-shot every state that shows the card (C1, C3, C4, C6, C7, C9, I1, I2, both themes), and deleted all 22 afterwards. The founder's `new.coach@`, `sam.coach@` and `new.client@example.com` were not touched. All three are still present.

The engineer applied `auto` to every row, where I proposed it for row 3 only. I accept that. Rows 1 and 2 gain text width too (202px and 233px at 375, up from 181px), and the right-edge alignment holds, as measured below. `ux.md` §2 now specifies `auto` on every row.

### Verdict: approved

F2 is **FIXED**. Every check in rounds 4 and 5 is now PASS. The light-theme "Done" contrast stays the known system exception, and O1 is a recorded, accepted backlog item (see `ux.md` §2 Placement).

| Check | Limit | Round 4 | Round 5 | Result |
|---|---|---|---|---|
| C1 card height at 375, light / dark | ≤ 344 | 356.5 / 356.5 | **337 / 337** | PASS |
| C1 card height at 768, 1280, 1512 | ≤ 300 / 280 / 280 | 278.5 | 278.5 | PASS |
| Fold at 1512x982 / 1280x800 ("Client email" bottom) | ≤ 700 / ≤ 800 | 537.7 | 537.7 | PASS |
| Row 3 body lines at 375 (C1 `noInvite`, 72 chars) | ≤ 2 | 3 | 2 | PASS |
| Right edge of every visible right-cell control (buttons and "Done"), per width | identical across rows | n/a | 375: 342 · 768: 735 · 1280: 1197 · 1512: 1313, in every C1, C3, C4, C6, C7 shot, both themes | PASS |
| C7: two "Done" cells (rows 2 and 3) and "Add photo" | same right edge | n/a | 342 at 375, 1313 at 1512 | PASS |
| Long email in row 3 at 375 | wraps whole, no mid-word break, no scroll | broke "example.co / m" | C4: breaks only at the hyphen ("alexandra.montgomery- / whitfield@example.com and 5 more to join."), 2 lines. I1: "sam.rivera.6qb@example.com" on one line. I2: breaks at the hyphen. scrollWidth 375 everywhere | PASS |
| Other heights at 375 | | | C3 298, C4 317.5, C6 298, C7 317.5 | under 344 |

Evidence: the re-shot files under `screenshots/` (same names as round 4). Key frames: `c1-nothing-done-375-{light,dark}.png`, `c4-many-invites-375-{light,dark}.png`, `c7-many-clients-one-logged-{375,1512}-{light,dark}.png`, `i1-email-sent-375-light.png`, `i2-email-failed-long-email-375-light.png`. I looked at each one. Every row reads in one column, "Done" lines up under "Add photo" and "Invite", and nothing else in the card changed.

`ux.md` edits made this round, all dated 2026-12-03:
- §2 build spec: `cols="minmax(0, 1fr) auto"` with the reason.
- The phone wireframe note now gives the measured text columns at 375.
- The copy-limit row no longer refers to a 112px column.
- O1 (empty lens bar with one client) is recorded under Placement as known and accepted, with a backlog pointer.
- O3: §6 now says 768 renders the desktop layout.

The sections below are the round 4 record. Where round 5 supersedes it, the cell says so.

## Round 4: the visual pass (founder-approved local run)

The founder approved one local verification run (option (a) from round 3). The stack was already up: vite on `localhost:5199` against local Supabase. I started, stopped, reset and reseeded nothing. I created 22 throwaway `frg-*@example.com` accounts with service-role inserts, captured and measured every state with Playwright (Chromium, plus WebKit for the storage check), and deleted all of them afterwards. Zero `frg-` users, invites, avatar objects or history imports are left.

Method:
- Theme comes from the context's `colorScheme`, so the app's "auto" preference resolves to light or dark the same way a real OS setting does.
- Viewports: 375x812 at @2x with mobile emulation. 768x1024, 1280x800 and 1512x982 at @1x.
- Shots are viewport-only and taken at the top of the page, because the fold is part of what is being judged. On phone, every card fits inside the first screen, so no full-page shot was needed.
- I1 needs a successful email send, and local Supabase has no Resend key. That one call (`functions/v1/notify-invite`) is stubbed to `{ success: true }` in the I1 runs only. I2 is the real local failure path, with no stub.
- I looked at every screenshot myself. The verdicts below come from the images and the measurements together.

## Round 4 verdict: changes_requested (one FAIL, fixed in round 5)

- **F2 FAIL (medium): the 375 setup card is 356.5px. The budget is 344px.** Everything else passes: every **S** cell in both themes, the desktop and 768 budgets, the fold rule, the 375 no-scroll checks, and all `design.md` manual checks.
- F2 is a spec error in my own `ux.md`, not an engineering miss. The engineer built `SetupCard` exactly to `ux.md` §2. The fix is a one-line change, written up under F2 below, and design owns the call.

### F2 (medium). C1 card height at 375 is over budget: FIXED in round 5 (337px)

- Measured: card height **356.5px** (light and dark). Budget is ≤ 344px (`ux.md` §2 size budget). Header 51 + row 1 95 + row 2 95 + row 3 **113.5** + 2px border.
- Cause: every row uses `cols="minmax(0, 1fr) 112px"` (`src/components/SetupCard.jsx:50`, as `ux.md:104` specifies). At 375 that leaves a **181px** text column. `ux.md:77` assumed about 195px. `step3.body.noInvite` is 72 characters and wraps to **3 lines** at 181px ("When a client logs, their day / shows here, graded against / their targets."), while the budget assumed 2. Row 3 never shows a visible control: its right cell is empty, or "Done" in C7. So its 112px are reserved for nothing.
- Evidence: `screenshots/c1-nothing-done-375-light.png`, `screenshots/c1-nothing-done-375-dark.png`.
- The same squeeze breaks emails mid-word in row 3 at 375, for example "sam.rivera.2vj@example.co / m to join." in `screenshots/i1-email-sent-375-light.png`. That is legal under `overflow-wrap: anywhere` and causes no horizontal scroll, but it reads badly.
- Proposed fix (design-owned, needs a `ux.md` §2 edit plus one line of code, not done in this pass): give row 3 `cols="minmax(0, 1fr) auto"`. Its right cell is already `justify-self: end`, so "Done" in C7 still lands on the same right edge as rows 1 and 2, and the B2/A4 alignment holds. That gives row 3 about 300px of text at 375, the 72-character body fits on 2 lines, and the card comes to about 337px. The alternative, a ≤ 50-character `step3.body.noInvite`, is a marketing change, and I prefer not to spend copy on a layout problem.
- 768, 1280 and 1512 are unaffected: every body is one line there.

### Measurements

| Check | Limit | Measured | Result |
|---|---|---|---|
| C1 card height, 1512 (light / dark) | ≤ 280 | 278.5 / 278.5 | PASS |
| C1 card height, 1280 | ≤ 280 | 278.5 / 278.5 | PASS |
| C1 card height, 768 | ≤ 300 | 278.5 / 278.5 | PASS |
| C1 card height, 375 | ≤ 344 | **356.5 / 356.5** (round 5: 337 / 337) | FAIL in round 4, **PASS in round 5** |
| Fold: "Client email" bottom at 1512x982, card shown, 0 clients | ≤ 700 | 537.7 | PASS |
| Fold: same at 1280x800 | fully visible (≤ 800) | 537.7 | PASS |
| C4 at 375, 42-char newest email (`alexandra.montgomery-whitfield@example.com`), no horizontal scroll | scrollWidth = 375 | 375 (both themes) | PASS |
| I2 at 375, 46-char email, no horizontal scroll | scrollWidth = 375 | 375 (both themes) | PASS |
| C6 card to lensbar | 24 | 24 (375 and 1512) | PASS (see O1) |
| C7 card to lensbar | 24 | 24 (375 and 1512) | PASS |
| First-meal button height | 39 (`md`) | 39 | PASS |
| Horizontal scroll at 375, every state shot | none | none in any of the 24 phone shots | PASS |

### S cells (`ux.md` §6), light and dark

Paths are relative to `docs/features/first-run-guidance/`. Each cell has a `-light.png` and a `-dark.png`. Cells marked "(extra)" are R cells I shot anyway.

| State | Width | Result | Screenshot | What I checked in the image |
|---|---|---|---|---|
| C1 | 375 | PASS in round 5 (round 4: FAIL, F2 height only) | `screenshots/c1-nothing-done-375-{light,dark}.png` | Replaces EmptyState. One green control in the card (Invite). Add photo is muted, Hide is ghost. No status word on open rows. Layout and tokens are right. Round 4: only the height was over budget (356.5px). Round 5: 337px. |
| C1 | 1512 | PASS | `screenshots/c1-nothing-done-1512-{light,dark}.png` | Same as 375, every body on one line. Field fully above the fold. |
| C1 | 768, 1280 (extra) | PASS | `screenshots/c1-nothing-done-{768,1280}-{light,dark}.png` | Budget and fold. |
| C3 | 375, 1512 | PASS | `screenshots/c3-one-invite-{375,1512}-{light,dark}.png` | "1 of 3 done". Row 2 reads "Invite sent." + "Done" as plain success text, with no pill, dot or icon. Row 3 names Ava Thompson. No primary in the card. |
| C4 | 1512 (+375 extra) | PASS | `screenshots/c4-many-invites-{1512,375}-{light,dark}.png` | Names the newest invite by `created_at` (the unnamed 42-char email, not the first row "Ruby Chen"), "and 5 more". At 375 the email wraps inside the column with no horizontal scroll. |
| C6 | 375, 1512 | PASS | `screenshots/c6-one-client-joined-{375,1512}-{light,dark}.png` | Card sits under the stat tiles and above the roster. "Priya joined. Their first log will show here." No primary. |
| C7 | 1512 (+375 extra) | PASS | `screenshots/c7-many-clients-one-logged-{1512,375}-{light,dark}.png` | "2 of 3 done", rows 2 and 3 Done. Only Add photo is open, and it is muted. The card sits above a full roster with the lens bar 24px below it. "Marcus logged their first day." |
| C8 | 1512 | PASS | `screenshots/c8-all-done-no-card-1512-{light,dark}.png` | No card at all. Roster as normal. |
| C9 | 375 | PASS | `screenshots/c9-hidden-empty-state-375-{light,dark}.png` | After Hide: the existing "Add your first client" EmptyState, unchanged. After a reload the card stays gone. |
| I1 | 375, 1512 | PASS | `screenshots/i1-email-sent-{375,1512}-{light,dark}.png` | `invite.next` sits directly under "Invite emailed to…" and above "Or share this link directly". Muted, normal weight. |
| I2 | 375, 1512 | PASS | `screenshots/i2-email-failed-long-email-{375,1512}-{light,dark}.png` | Real failure path. `invite.next.emailFailed` names the address, and there is no "emailed" line anywhere in the block. The 46-char email wraps and the page has no horizontal scroll. |
| L1 | 375, 1512 | PASS | `screenshots/l1-first-meal-coached-{375,1512}-{light,dark}.png` | Title, then "Log your first meal" (primary, md), then "Maya sees what you log." The sub line is not shown. Toolbar "+ Add food" is muted, so the Nutrition panel has one green control. |
| L3 | 375 (+1512 extra) | PASS | `screenshots/l3-first-meal-solo-{375,1512}-{light,dark}.png` | Button and no coach line. No Coach tab in the nav, which confirms the account is solo. |
| L5 | 375 (+1512 extra) | PASS | `screenshots/l5-logged-before-empty-day-{375,1512}-{light,dark}.png` | The block is unchanged ("Search a food or scan a barcode."). No first-meal button. Toolbar "+ Add food" is back to primary. |

System rules across every shot: tokens only, status as plain coloured text (no pill, dot, Badge or check icon in the card), no edge bar, depth 1, one rank-1 control per panel, and no em dash in any new string. All PASS. The light-theme "Done" (#16a34a) visibly reads lighter than the body text. That is the known system exception (see Accessibility), not a feature FAIL.

### `design.md` manual checks

| Check | Result | Evidence |
|---|---|---|
| "Invite a list" completes step 2 | PASS | Two rows sent through the sheet. The card went from "0 of 3 done" with Invite to "1 of 3 done", "Invite sent. / Done", "Waiting for Lee Park and 1 more to join.", with no reload. |
| Cancelling the only invite reopens step 2 | PASS | Delete on the single pending invite turned "1 of 3 done" back into "0 of 3 done", and the Invite button returned. |
| Avatar upload marks step 1 on return, without a reload | PASS | At 375, Add photo lands on `/profile/account`. I uploaded an image and pressed the "Clients" tab. Row 1 read Done and the count was "1 of 3 done". No page reload happened: the navigation entry stayed the original `navigate`. |
| Hide survives a reload, and focus lands on the list column | PASS | After Hide, `document.activeElement` is the list column `DIV` (`tabIndex -1`), not `<body>`. After a reload the card stays hidden and the EmptyState shows. |
| Hide when storage throws (Safari private window, blocked site data) | PASS | WebKit, with a shim that makes `getItem` and `setItem` throw for the `gardnr:setup-hidden` key. The card renders, Hide hides it for the visit, it comes back after a reload, and there were 0 page errors. Current Safari private windows no longer throw on `localStorage`, so this is the C12 case that actually throws. |
| Email-failed path (no Resend key locally) shows `invite.next.emailFailed` | PASS | I2 above, run with no stub. |
| A client with only imported rows sees the button | PASS | Five imported rows, no own rows: "Log your first meal" shown (L4). |
| A client who logged, then imported 300+ days, does not | PASS | One own row from 400 days ago and 328 newer imported rows: no button. The own-rows-first ordering holds past the 300-row window. |
| The button and the toolbar open the same form | PASS | Both open the identical add-food form, with the same controls in the same order. The block hides while the form is open. Cancel returns to the first-meal state (L8). |

### Observations (not FAILs, no change asked of engineering in this round)

- **O1 (low), C6 with one client.** With a single client the lens bar renders empty (0px tall, no children) and still carries its 12px bottom margin (`CoachDashboard.jsx:679`). The visible gap from the card to the roster table is therefore 48px, against 24px above the card. `ux.md` asks for 24px to the lens bar, and that is met (measured 24). At 3+ clients (C7) the lens bar has content and the rhythm is right. I will fold this into the F2 `ux.md` edit as a placement note rather than raise it as a FAIL.
- **O2 (info).** At 375 the existing success and error toast covers the invite link row for its lifetime (`i1-email-sent-375-*`, `i2-email-failed-long-email-375-*`). The toast was there before this feature and is not part of it. The new line itself stays clear of it.
- **O3 (info).** At 768 the coach page renders the desktop top nav with one-line bodies, not the phone layout `ux.md` §6 assumes for ≤ 900px. The card passes the 768 budget (278.5 ≤ 300) either way. I will correct the note in `ux.md`.

## Round 1 finding

### F1 (low). Setup card bottom margin in the zero-client layout: FIXED

- Before: `SetupCard.jsx` set `marginBottom: var(--space-12)` on itself, so C1 had 12px of extra space and pushed the "Client email" field lower in the state the fold rule is measured on.
- Now: `SetupCard` takes a `style` prop and passes it to `Panel` (`src/components/SetupCard.jsx:19`, `:26`). `Panel` spreads `style` last into its own surface styles (`src/components/ui/Panel.jsx:33-40`), so the caller's margin applies and nothing else is overridden.
- Zero clients: `renderSetupCard()` with no style (`src/pages/CoachDashboard.jsx:657`). The C1 rhythm now matches the `EmptyState` it replaces.
- Roster: `renderSetupCard({ marginBottom: 'var(--space-12)' })` (`src/pages/CoachDashboard.jsx:678`). Inside the 12px-gap column (`:641`), card to lensbar is 24px, as `ux.md` §2 Placement asks (A3).
- Result: **PASS**.

## Coach: setup card (`ux.md` §2)

| ID | State | Result | Evidence |
|---|---|---|---|
| C0 | Loading: no card, no wrong step | PASS | Gate `!loading && (clients.length > 0 \|\| (invitesLoaded && invitedCount !== null))` at `CoachDashboard.jsx:390`. Skeleton branch renders first (`:642`). `invitesLoaded` is set in `finally` (`:270`), and `invitedCount` stays `null` until its own read lands (`:282`). |
| C1 | Nothing done, 0 clients: replaces EmptyState, one primary | PASS (code). Fold PASS (537.7px). Budget PASS at 768/1280/1512 (278.5px). At 375: 356.5px in round 4 (F2), **337px in round 5, PASS** | `CoachDashboard.jsx:657`, no margin after F1. The only `primary` is row 2 (`SetupCard.jsx:14`, `:48`). Header "+ Invite" only renders with clients (`CoachDashboard.jsx:608`). |
| C2 | Photo only | PASS | `photoDone = Boolean(avatarUrl)` (`firstRun.js:61`). Done cell reads "Done" (`SetupCard.jsx:61`). |
| C3 | One pending invite: invitee named | PASS | `firstRun.js:81-87`: name, else email. Body wraps with `overflowWrap: 'anywhere'`, no ellipsis (`SetupCard.jsx:55`). |
| C4 | Many invites: newest by `created_at`, "and N more" | PASS (code and visual). 375px no-scroll PASS (scrollWidth 375) | `firstRun.js:83` re-sorts by `created_at`; `n = length - 1`. |
| C5 | Photo + invite | PASS | Derived, `doneCount` 2 (`firstRun.js:97`). |
| C6 | One client, none logged: card above lensbar, 24px to it | PASS | `CoachDashboard.jsx:678`: card first in the fragment, 12 margin + 12 gap = 24. Body `joined` / `.fallback` (`firstRun.js:75-80`). |
| C7 | Many clients, one logged, photo missing: no primary | PASS | `primary: inviteDone ? null : 'invite'` (`firstRun.js:98`). With clients, invite is done by definition (`:64`). Body `done` names the earliest logger (`:69-74`). Header "+ Invite" stays `muted` (`CoachDashboard.jsx:613`). |
| C8 | All done: never rendered, nothing stored | PASS | `showSetup` requires `!setup.allDone` (`CoachDashboard.jsx:391`). No write on completion. |
| C9, C10 | Hidden, 0 clients: EmptyState unchanged | PASS | EmptyState JSX untouched, only wrapped (`CoachDashboard.jsx:657-675`). |
| C11 | Hidden, clients: roster only | PASS | `{showSetup && renderSetupCard(...)}` (`:678`). |
| C12 | Storage throws | PASS | `readSetupHidden` / `writeSetupHidden` wrap in try/catch (`firstRun.js:104-109`). The state flag still hides it for the visit (`CoachDashboard.jsx:393`). |
| C13 | Invited, client removed, nothing pending: invite Done | PASS | Head count over `pending` + `accepted` (`CoachDashboard.jsx:279-283`). Row 3 falls to `noInvite` (`firstRun.js:88-89`). |
| C14 | A fetch errored: render from what loaded, no error UI | PASS | Count error reads 0 (`CoachDashboard.jsx:282`). The pending-invites error path still sets loaded (`:270`). No new error surface. |

Build-spec checks (all PASS, unchanged from round 1 except line numbers):

- Surface `Panel density="compact" flush`, neutral, no tint/bar/icon, style from the caller only: `SetupCard.jsx:22-26`. Depth 1: the list column is a plain div (`CoachDashboard.jsx:641`).
- Header: title span + progress span `--text-sm`, `--color-muted`, `--weight-normal`, `.tnum`, `margin-left: var(--space-8)`, `aria-live="polite"`: `SetupCard.jsx:28-37`. `Panel`'s h2 supplies `--text-body` / `--weight-medium` (`ui/Panel.jsx:52`).
- Hide: `Button ghost sm` with `ariaLabel`: `SetupCard.jsx:40`.
- List: `role="list"` + `aria-label`, each `Row role="listitem" density="compact" cols="minmax(0, 1fr) 112px"`: `SetupCard.jsx:43`, `:50`. Dividers from `.ds-row`, last row borderless.
- Left cell: title `--text-base` / `--weight-medium` / text, or text-dim when done. Body `--text-sm` / muted / 1.5 / `--space-2`, wraps: `SetupCard.jsx:51-57`.
- Right cell `justify-self: end; width: fit-content`. "Done" is `--text-sm` / `--color-success` / `--weight-normal`, plain text: `SetupCard.jsx:59-61`. sr-only "Not done" on open rows, after the button: `:63-68`.
- Row 1 `muted` → `/profile/account` (`CoachDashboard.jsx:401`). Row 2 `primary` → `focusInvite` (`:402`, defined `:382`), gone once done (`SetupCard.jsx:48`). Row 3 never has an action.
- No new CSS, no `title=` tooltips, no hex in `SetupCard.jsx` or `firstRun.js`, no raw font sizes. The only literal px is the 112px column `ux.md` specifies.

## Coach: invite confirmation (`ux.md` §3)

| ID | State | Result | Evidence |
|---|---|---|---|
| I1 | Email sent: line under the success line | PASS (code and visual: `screenshots/i1-email-sent-*`) | `CoachDashboard.jsx:1161-1165`, after "Invite emailed to" (`:1158`), before "Or share this link directly". `invite.next` has no `{email}` (`copy.md` rev 2). |
| I2 | Email failed: failed variant, no "emailed" claim | PASS (code and visual: `screenshots/i2-email-failed-long-email-*`). 375px no-scroll PASS | Same node, `invite.next.emailFailed` with `{email}` when `inviteEmailedTo` is empty (`:1163`). The success line is absent (`:1156`). `overflowWrap: 'anywhere'` (`:1162`). |
| I3 | Second invite in the session | PASS | `checkAndInvite` clears the link (`:411`). `sendInvite` resets `inviteSentTo` (`:491`) and sets the new address on either outcome (`:506`, `:511`). |
| I4 | Solo-account confirm | PASS | "Send invite anyway" goes through the same `sendInvite` (`:474`). The line appears only after it succeeds. |
| | Not for "Invite a list" or Resend | PASS | `resendInvite` (`:285`) never sets `inviteLink` / `inviteSentTo`. |
| | Clears when the coach types a new email | PASS | Field `onChange` clears `inviteLink` (`:1048`), which unmounts the block. |
| | Styling | PASS | `--text-sm`, muted, normal, `margin: 0` (`:1162`). |

Engineer deviation 1 stays accepted: `inviteSentTo` is set once the `notify-invite` outcome is known, so the failed-variant line never flashes during the send.

## Client: first meal (`ux.md` §4)

`Log.jsx` is unchanged since round 1; line numbers hold.

| ID | State | Result | Evidence |
|---|---|---|---|
| L0 | `everLogged` unknown: block unchanged, toolbar primary | PASS | `isFirstMeal` true only for `false` (`firstRun.js:117-119`). Sub line branch at `Log.jsx:2115-2119`. Toolbar `Log.jsx:2442`. |
| L1 | Coached, name known: title, button, coach line; toolbar muted | PASS (code and visual: `screenshots/l1-first-meal-coached-*`) | `Log.jsx:2106-2114`. `Button primary md`, `marginTop: var(--space-4)` (`:2108`). The line waits for the name read to settle, so the fallback never flashes. Toolbar `variant={firstMeal ? 'muted' : 'primary'}` (`:2442`). |
| L2 | Name missing | PASS | `firstName('')` → `firstMeal.coachLine.fallback` (`Log.jsx:2111`). A profile read error also settles to `''` (`:481`). |
| L3 | Solo: no coach line | PASS | Effect returns without a coach (`Log.jsx:475`). The line is gated on `coachId`. |
| L4 | Only imported rows | PASS | `hasOwnLog` ignores rows with `import_id` (`firstRun.js:112-114`). Own rows are ordered first (`Log.jsx:529`). |
| L5 | Logged before, empty day | PASS | `everLogged` true → unchanged block, toolbar primary. |
| L6 | Read errored | PASS | Error returns before `setEverLogged` (`Log.jsx:532-533`), so it stays `null` = L0. |
| L7 | Button tapped: form opens, as "+ Add food" | PASS | Both call `openAddFood` (`Log.jsx:2108`, `:2441`). |
| L8 | Cancelled: back to L1 to L4 | PASS | Nothing saved, `everLogged` unchanged. |
| L9 | First entry saved: no block, toolbar primary | PASS | Every save path refetches frequent foods (`Log.jsx:565`, `:762`, `:778`, `:808`), so `everLogged` becomes true. |

## Accessibility (`ux.md` §5)

| Check | Result | Evidence |
|---|---|---|
| Focus order h2 → Hide → Add photo → Invite; Done rows not tab stops | PASS | DOM order in `SetupCard.jsx:40`, `:65`. "Done" is a span (`:61`). |
| Invite focuses "Client email", reduced-motion scroll | PASS | `focusInvite` (`CoachDashboard.jsx:382-385`). |
| Hide moves focus to the list column, never a tab stop | PASS, accepted deviation | `tabIndex={-1}` + `requestAnimationFrame(focus)` (`CoachDashboard.jsx:641`, `:396`). `outline: 'none'` on a non-interactive column (engineer deviation 2, accepted in round 1). |
| Screen-reader status: "Done" / "Not done" | PASS | `SetupCard.jsx:61`, `:67`. |
| Progress announced | PASS | `aria-live="polite"` (`SetupCard.jsx:31`). |
| Landmark labelled by its h2 | PASS | `aria-labelledby="setup-title"` (`SetupCard.jsx:25`), id on the title span (`:29`). |
| Client button native, 39px | PASS | `Button size="md"` (`Log.jsx:2108`). |
| Motion: nothing animates in | PASS | No transitions added. |
| Light-theme "Done" contrast | KNOWN SYSTEM EXCEPTION | `--color-success` #16a34a on the light panel is about 3.2:1. Per the PM ruling in `team-log.md` it is recorded here, not counted as a feature FAIL. The separate one-token fix (#15803d) waits for after ship. |

## Still open

Nothing for design. F2 is fixed and re-measured (round 5). The `ux.md` §2, O1 and O3 edits are made. O1 (an empty lens bar keeps its margin) is accepted and goes on the CoachDashboard layout backlog, outside this feature. AC 15 evidence is complete: the screenshots are under `screenshots/`, and every matrix cell is PASS.

Nothing for design from round 6 either: D15 (Show setup steps) passes every cell live, at all four widths, in both themes.

Round history: round 1 found F1, fixed in round 2. Rounds 2 and 3 were code-only passes. Round 4 was the visual pass and found F2. Round 5 verified the F2 fix. Round 6 verified D15 live.
