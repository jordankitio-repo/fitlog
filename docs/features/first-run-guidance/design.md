# First-run guidance: technical design

Status: ready to build. Owner: architect. Branch: `feat/first-run-guidance`.
Revision 2 (2026-12-03): aligned to [ux.md](ux.md) and [spec.md](spec.md) rev 2. Copy comes only from [copy.md](copy.md). Where this doc and `ux.md` differ on look, flow, tokens or states, `ux.md` wins; where they differ on data or feasibility, this doc wins and the difference is logged in [team-log.md](team-log.md).

## Verdict

Front-end only. **No migration, no RLS or grant change, no edge function, no new tracking.** Every fact the feature needs is already read by the page that shows it, plus one head-only count on `invitations` and one `profiles.full_name` read, both under policies the app already exercises. Nothing new is written to the database. Erasure is unaffected.

## What changes, file by file

| File | New / edited | What |
|---|---|---|
| `src/utils/firstRun.js` | new | Pure logic, no React, no Supabase: `COPY` (the `copy.md` strings, verbatim, keyed), `t(key, vars)`, `deriveSetupSteps`, `isFirstMeal`, `readSetupHidden` / `writeSetupHidden`. |
| `src/utils/firstRun.test.js` | new | Vitest for all of the above (AC 16). |
| `src/components/SetupCard.jsx` | new | The setup card. Presentational: takes the derived result and three callbacks. |
| `src/pages/CoachDashboard.jsx` | edited | Head count + `invitesLoaded`, render gate, `SetupCard` in place of / above the roster, list-column ref for focus after Hide, `inviteSentTo` state and the `invite.next*` line. |
| `src/pages/Log.jsx` | edited | `everLogged` from the existing `fetchFrequentFoods` read, coach first name, first-meal button + coach line in the empty diary, `openAddFood()` shared with the toolbar, toolbar "+ Add food" steps down to `muted` in the first-meal state. |
| `docs/features/first-run-guidance/activation.sql` | new | Read-only measurement queries (spec "Success"). |
| `docs/features/first-run-guidance/build-notes.md`, `signoff.md` | new (engineer, PM) | Build log, screenshot paths. |

Nothing else. `RolePicker`, `Onboarding`, `InviteListSheet`, `TwoStepNudge`, `EmptyState`, `Panel`, `Row`, `Button` are untouched. No new CSS file; `.sr-only` already exists (`src/index.css:3292`).

## Copy wiring (AC 18)

`firstRun.js` exports `COPY`, a flat object whose keys are exactly the `copy.md` keys and whose values are the strings pasted from it (curly apostrophes included), and `t(key, vars)` which fills `{name}` placeholders. Every new string in `SetupCard`, `CoachDashboard` and `Log.jsx` goes through `t(...)`. No new literal strings in JSX. Fallback strings (`step3.body.joined`, `step3.body.done`, `firstMeal.coachLine`) are separate keys with a `.fallback` suffix so they are testable. The derivation returns **keys and vars**, not text, so tests can assert both the chosen key and the rendered string.

Keys used: `setup.title`, `setup.progress`, `setup.hide`, `setup.hide.aria`, `setup.list.aria`, `status.done`, `status.open.sr` (requested from marketing, see team-log), `step1.*`, `step2.*`, `step3.body.{noInvite,invited,invitedMany,joined,done}` (+ fallbacks), `invite.next`, `invite.next.emailFailed`, `firstMeal.button`, `firstMeal.coachLine` (+ fallback). `status.todo` and `status.waiting` are not used (ux.md decision 2). Until marketing adds `status.open.sr`, the engineer uses a placeholder key and flags it in `build-notes.md`; sign-off waits on the real string.

## A. Coach setup card

### Inputs (what the dashboard already has)

| Fact | Source today | Notes |
|---|---|---|
| Photo set | `profile.avatar_url` (prop) | `AccountSettings` calls `onProfileUpdate()` after upload/remove, so the prop is fresh on return. It is a private-bucket path; only non-null matters. |
| Pending invites | `pendingInvites` from `fetchPendingInvites()` (`status = 'pending'`, includes expired) | Sorted expired-first, so "newest" is computed by `created_at`, never `[0]`. Refetched by `InviteListSheet` `onSent` and after every single send, so "Invite a list" counts (AC 4). |
| Clients | `clients` from `fetchClients()` (`coach_clients`, `status = 'active'`) | Has `created_at` and `client.full_name`. |
| Logged at all | `clientStats[id].daysSinceLog != null` | From RPC `client_last_log_dates`, which already excludes imported history (`import_id is null`, migration `20261107000000`). |

**One gap: accepted invitations.** An accepted invite whose client was later ended still makes step 2 done (AC 4, ux C13). One head-only count, on mount and in `useTabReturn`, alongside `fetchPendingInvites`:

```js
const { count, error } = await supabase.from('invitations')
  .select('id', { count: 'exact', head: true })
  .eq('coach_id', profile.id).in('status', ['pending', 'accepted'])
setInvitedCount(error ? 0 : (count ?? 0))
```

Same table, same own-row RLS as the existing `fetchPendingInvites` select; returns no rows. A cancelled invite is deleted, so cancelling the only one reopens step 2 (spec A2, correct).

**Loading flags.** `invitesLoaded` is set true in a `finally` of `fetchPendingInvites` (error or not; today it returns early on error, so wrap it). `invitedCount` starts `null` and is set to a number on success or error (error → 0, ux C14: worst case a step reads open, never a crash, no new error UI).

### Render gate (ux.md §2, designer's rule (f), accepted)

```js
const ready = !loading && (clients.length > 0 || (invitesLoaded && invitedCount !== null))
const showCard = ready && !hidden && !derived.allDone
```

With any client, step 2 is done by definition and `loading` already covers `clientStats` (`fetchClients` awaits `fetchAllClientStats` before `setLoading(false)`), so the card need not wait for invites there. With zero clients it waits for both invite reads, so step 2 never flashes "not done" (AC 4, spec A9, ux C0).

### `deriveSetupSteps` (pure)

```js
deriveSetupSteps({ avatarUrl, pendingInvites, invitedCount, clients, clientStats }) => ({
  steps: [
    { key: 'photo',  done, bodyKey: 'step1.body' },
    { key: 'invite', done, bodyKey: done ? 'step2.body.done' : 'step2.body.open' },
    { key: 'log',    done, bodyKey, vars },          // never an action
  ],
  doneCount,   // 0..3, feeds setup.progress
  primary,     // 'invite' | null  (exactly one rank-1 control or none, AC 6)
  allDone,     // true => the card never renders; nothing is stored (AC 7)
})
```

Rules:
- `photo.done = Boolean(avatarUrl)`.
- `invite.done = (invitedCount ?? 0) > 0 || pendingInvites.length > 0 || clients.length > 0`. The extra terms cover the moment right after a send, before the count refetches.
- `log.done = clients.some(c => clientStats[c.client_id]?.daysSinceLog != null)`. Missing stats entry = not logged.
- `primary = invite.done ? null : 'invite'`.
- Row 3 `bodyKey`, first match wins (ux states C1 to C7, C13):
  1. `log.done` → `step3.body.done`, `clientFirst` = first name of the earliest-joined client that has logged (fallback key if no name). Only visible while another step is open (C7).
  2. clients exist, none logged → `step3.body.joined`, `clientFirst` of the newest client by `created_at` (C6).
  3. no clients, 2+ pending → `step3.body.invitedMany`, `nameOrEmail` of the newest pending by `created_at`, `n = pending - 1` (C4).
  4. no clients, 1 pending → `step3.body.invited`, `client_name || client_email` (C3, C5).
  5. otherwise (incl. `invitedCount > 0` with nothing pending and no clients, C13) → `step3.body.noInvite`.
- First name is `full_name.trim().split(/\s+/)[0]`; empty → the fallback key.

### Hide (per browser, spec A6)

```js
const key = (uid) => `gardnr:setup-hidden:${uid}`
export function readSetupHidden(uid) { try { return localStorage.getItem(key(uid)) === '1' } catch { return false } }
export function writeSetupHidden(uid) { try { localStorage.setItem(key(uid), '1') } catch { /* hides for this visit only */ } }
```

`const [hidden, setHidden] = useState(() => readSetupHidden(profile.id))`. Hide sets state, writes, then moves focus (below). Storage throwing → card shows, Hide works for this mount, no error (AC 8, ux C12). Cross-device via `notification_dismissals` (existing table, own-row RLS, covered by erasure) is a ten-line swap with no schema work if the PM ever wants it; not taken, the spec chose per-browser.

### Placement (`CoachDashboard.jsx`, ux.md §2)

The client-list column is the `<div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>` after the phone `ReviewButton` (~line 587). Give it `ref={listColRef}` and `tabIndex={-1}` (ring only on `:focus-visible`, via the global focus style; add an `outline: none` for plain `:focus` if the global rule does not already scope to `:focus-visible`).

```
loading                    → existing skeleton (unchanged)
clients.length === 0       → showCard ? <SetupCard/> : <EmptyState …existing, untouched…/>   (AC 1, 9; C9, C10)
clients.length  >  0       → {showCard && <SetupCard/>} then the existing fragment (lensbar, roster)   (C6, C7)
```

The card's outer style carries `marginBottom: 'var(--space-12)'` so, with the column's 12px gap, card-to-lensbar is 24px. With zero clients the margin only adds to the gap before the invite card below; that is inside the 280px budget's fold check, so keep it unconditional for one code path. It sits below `TwoStepNudge`, `RosterBanner` and the phone `ReviewButton`. Never in the invite card, never a modal, never sticky.

Note: the page header's existing `muted sm` "+ Invite" (shown only when clients exist) also calls `focusInvite`. It is a shortcut to the one form, not a second form, and is muted, so AC 3 and AC 6 hold. Unchanged.

### `SetupCard.jsx`

Props: `{ derived, onAddPhoto, onInvite, onHide }`. Dashboard passes `onAddPhoto = () => navigate('/profile/account')`, `onInvite = focusInvite` (existing, uses `inviteInputRef` and `scrollBehavior()`), `onHide = () => { setHidden(true); writeSetupHidden(profile.id); requestAnimationFrame(() => listColRef.current?.focus()) }`.

Build exactly as ux.md §2 "Build spec". The parts that touch primitive APIs:

- `<Panel density="compact" flush aria-labelledby="setup-title" style={{ marginBottom: 'var(--space-12)' }} title={…} action={…}>`. `Panel` renders `title` inside its `h2` and forwards `...rest` to the `<section>`, but does not put an id on the `h2`. So the title node is `<><span id="setup-title">{t('setup.title')}</span><span aria-live="polite" className="tnum" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)', marginLeft: 'var(--space-8)' }}>{t('setup.progress', { done: doneCount })}</span></>`. No change to `Panel`.
- `action` = `<Button variant="ghost" size="sm" ariaLabel={t('setup.hide.aria')} onClick={onHide}>{t('setup.hide')}</Button>`.
- List: `<div role="list" aria-label={t('setup.list.aria')}>` containing three `<Row role="listitem" density="compact" cols="minmax(0, 1fr) 112px">` (`Row` forwards `role`). Fixed right column at every width; no wrap at ≤ 900px (ux decision (d), replaces rev 1's wrap rule).
- Left cell: title `--text-base`, `--weight-medium`, `--color-text` open / `--color-text-dim` done; body `--text-sm`, `--weight-normal`, `--color-muted`, `lineHeight: 1.5`, `marginTop: var(--space-2)`, `overflowWrap: 'anywhere'`, `minWidth: 0`. No ellipsis.
- Right cell (`justifySelf: 'end'`, `width: 'fit-content'`): row 1 open → `Button muted sm` `step1.action`; row 2 open → `Button primary sm` `step2.action` (only when `derived.primary === 'invite'`); row 3 → nothing. Done → `<span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-success)', fontWeight: 'var(--weight-normal)' }}>{t('status.done')}</span>`. Open → also `<span className="sr-only">{t('status.open.sr')}</span>` after any button. No pill, dot, `Badge`, check icon or `title=` tooltip.
- No entrance animation, no completion animation.

### Size budget (ux.md, hard limits, checked by screenshot)

Card height, 0 of 3 done: **≤ 280px** at 1280 and 1512, **≤ 300px** at 768, **≤ 344px** at 375. Fold rule: at 1512×982 with zero clients the bottom of the "Client email" field is **≤ 700px** from the top; at 1280×800 it is fully visible. Replaces rev 1's 240/320 figures. If it fails: one body line per row on desktop (copy limits allow it), never shrink the type ramp or override `Row` padding.

## B. Invite confirmation (`CoachDashboard.jsx`)

Rev 1 suppressed the line when the email failed. Changed per ux.md §3: both variants show.

- New state `inviteSentTo` (`''` initially). In `sendInvite`'s success branch, set `setInviteSentTo(email)` alongside `setInviteLink(...)`, before the `notify-invite` call. Needed because `inviteEmailedTo` is `''` on failure and `inviteEmail` is cleared.
- Inside the existing `{inviteLink && …}` block, after the "Invite emailed to" line (or first, when it is absent), before "Or share this link directly:" / "Share this invite link:":

```jsx
{inviteSentTo && (
  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)', margin: 0, overflowWrap: 'anywhere' }}>
    {t(inviteEmailedTo ? 'invite.next' : 'invite.next.emailFailed', { email: inviteSentTo })}
  </p>
)}
```

- Shows after every single send from the field (I1, I2, I3); I4 (solo-account confirm) goes through the same `sendInvite`, so it appears only after "Send invite anyway" succeeds. Not shown for "Invite a list" or Resend (neither touches `inviteLink`). It clears with the link because every `setInviteLink('')` path hides the block; no extra reset needed.
- Toasts, link and Copy unchanged (AC 10).

## C. Client first meal (`Log.jsx`)

### `everLogged`, from the read the page already makes

`fetchFrequentFoods` reads the newest 300 own `nutrition_log` rows. Using its ranked output fails twice: it drops blank-`food` rows, and it includes imported history (spec A12). And because `import_history` (migration `20261107000000`) is a client-run RPC that can insert one row per day for months **after** the client has started logging, a newest-300 window can be filled entirely by imports, hiding the client's own rows and wrongly showing "Log your first meal" to a client who has logged.

So change the same query (no new query, spec A12):

```js
const [everLogged, setEverLogged] = useState(null) // null = not known
const { data, error } = await supabase.from('nutrition_log')
  .select('food, calories, protein, carbs, fat, serving_size, serving_unit, import_id')
  .eq('user_id', session.user.id)
  .order('import_id', { ascending: true, nullsFirst: true })   // own rows first
  .order('created_at', { ascending: false })
  .limit(300)
if (error) { console.error(...); return }   // everLogged stays null → no button (AC 14, L6)
setEverLogged((data || []).some(r => r.import_id == null))
```

With own rows ordered first, the window contains an own row whenever one exists, so `everLogged` is exact. Effect on quick-add: for a user with no imports, identical. For a user with imports, the window now prefers their own foods over imported "Daily total · …" rows, which were never useful quick-adds. Logged for the PM as an FYI in team-log; it is not a behaviour any spec AC protects. On refresh after a save, the existing `fetchFrequentFoods()` calls flip `everLogged` to true (L9).

`isFirstMeal({ everLogged }) => everLogged === false` in `firstRun.js` (AC 14: null and true both give false).

### Coach first name

Widen `loadHideCalories`'s select to `'hide_calories, coach_id'` and keep `coachId` in state (`null` for solo or on error). Then an effect: only when `isFirstMeal(...) && coachId`, read `profiles.select('full_name').eq('id', coachId).maybeSingle()`, the same read `Onboarding.jsx:68` makes under existing RLS. Set `coachFirst` (first token of `full_name`, or `''`). Render rules: `coachId` null → no line (L3); `coachFirst` empty or the read failed → `firstMeal.coachLine.fallback` (L2); else `firstMeal.coachLine` (L1). The line waits for the name read to settle so it never swaps fallback → name; the button does not wait for it.

### Render

- `function openAddFood() { setNutritionExpanded(true); setShowCopyPanel(false) }`, used by the toolbar "+ Add food" (line ~2391) and the new button, so AC 11 holds by construction.
- `const firstMeal = isFirstMeal({ everLogged })`.
- Empty-diary block (`entries.length === 0 && !nutritionExpanded && !showCopyPanel`): when `firstMeal`, keep icon and "Nothing logged yet today", **drop** the "Search a food or scan a barcode." line (ux.md §4; marketing asked to update the copy note), then `<Button variant="primary" size="md" onClick={openAddFood} style={{ marginTop: 'var(--space-4)' }}>{t('firstMeal.button')}</Button>`, then the coach line `<p>` (`--text-sm`, `--color-muted`, `--weight-normal`, `margin: 0`). Not full width. Otherwise the block is byte-for-byte today's (L0, L5, L6).
- Toolbar: `variant={firstMeal ? 'muted' : 'primary'}` on "+ Add food" (ux decision 3, one rank-1 per panel). Rev 1's "two primaries" trade-off is withdrawn. Nothing else in the toolbar changes.
- Update the code comment above the block ("The action lives in the toolbar just below") to say the never-logged state carries its own button and the toolbar steps down.
- Existing literal paddings in the block stay (Log is queued for the layout migration). New elements use tokens only.

## Measurement: `activation.sql`

Read-only, run by the founder by hand in the SQL editor. Schema facts: invitations have `redeemed_at`, not `accepted_at`; joining is `coach_clients.created_at`; first meal excludes `import_id is not null`. The window is one constant at the top.

```sql
-- window: change here only
with params as (select interval '60 minutes' as win)
-- Coaches: signup -> first invite
select p.id, p.created_at as signed_up, min(i.created_at) as first_invite,
       min(i.created_at) - p.created_at as gap,
       min(i.created_at) <= p.created_at + (select win from params) as same_session
from profiles p left join invitations i on i.coach_id = p.id
where p.role = 'coach'
group by p.id, p.created_at order by p.created_at desc;

-- Clients: join -> first own food entry (repeat the params CTE)
select cc.client_id, cc.created_at as joined, min(n.created_at) as first_meal,
       min(n.created_at) <= cc.created_at + (select win from params) as same_session
from coach_clients cc
left join nutrition_log n on n.user_id = cc.client_id and n.import_id is null
group by cc.client_id, cc.created_at order by cc.created_at desc;
```

The file must note: cancelled invitations are deleted, so a coach who invited then cancelled reads as "no invite".

## Data, RLS, grants

- **Written:** nothing. **Read:** `invitations` (own, head count), `coach_clients` (own link, one extra column), `profiles` (coach's `full_name`, read already made in onboarding), `nutrition_log` (own, one extra column and a different order). All under policies exercised today.
- **Migration:** none. **Grants:** none changed; nothing to probe on prod.
- **Browser storage:** one key `gardnr:setup-hidden:<uid>` = `'1'`. No health data, no PII beyond the user's own id in their own browser.

## Privacy and compliance

No new collection, purpose, third party or analytics call. "{Coach} sees what you log" restates sharing onboarding and consent already disclose. `nutrition_log` is read for existence only. `delete-account` already clears `nutrition_log`, `invitations`, `coach_clients`, `profiles`; erasure coverage is unchanged. The `localStorage` flag is not health data. `activation.sql` reads health-adjacent timestamps: SQL editor only, do not export results.

## Risks and rollback

| Risk | Mitigation |
|---|---|
| Existing coaches with clients but no photo or no logs see the card above the roster. | Prod has no users. Spec chooses this (A5). Hide is one press. |
| Card pushes the invite field below the fold. | Budget + fold screenshots at 1512×982 and 1280×800. |
| Step 2 flashes "not done" during load. | Render gate waits for both invite reads when there are no clients. |
| Imports hide a client's own rows from the 300 window. | Own rows ordered first (above); unit test on the flag. |
| `TwoStepNudge` and card both visible. | Different panels; one rank-1 per panel holds. Unchanged. |
| `status.open.sr` not yet in `copy.md`. | Placeholder key, flagged in build-notes; sign-off waits on marketing. |

**Rollback:** revert the merge commit. No data, schema or function to undo. Stale `localStorage` keys are inert.

## Test plan

**Unit (`src/utils/firstRun.test.js`):**
- Nothing: no step done, `primary === 'invite'`, row 3 `noInvite`, `doneCount 0` (AC 1, 5, 6; C1).
- Avatar only: photo done only (AC 2; C2).
- One pending with name / without name: invite done, `primary null`, `invited` with name else email (C3).
- Many pending, expired one sorted first: `invitedMany`, newest by `created_at`, `n` correct (C4).
- `invitedCount > 0`, nothing pending, no clients: invite done, `noInvite` (AC 4; C13).
- `invitedCount null` / 0 but a pending invite: still done (post-send moment).
- Client joined, stats missing or `daysSinceLog null`: `joined`, newest client, fallback when no name (AC 5; C6).
- One logged, photo missing: log done, `done` key with that client's name, `allDone false` (C7).
- All three: `allDone true` (AC 7; C8).
- `readSetupHidden` / `writeSetupHidden` with `localStorage` throwing: false, no throw (AC 8; C12).
- `isFirstMeal`: null → false, false → true, true → false (AC 14).
- `everLogged` rule as a pure helper `hasOwnLog(rows)`: only imported → false (AC 12), any own → true, empty → false.
- `t()`: every `COPY` key renders with its vars; no `{…}` left unfilled.
- `npm test` green, `npm run build` succeeds (AC 16).

**Manual on local (then take it down):** "Invite a list" completes step 2; cancelling the only invite reopens it; avatar upload marks step 1 on return without reload; Hide survives reload and focus lands on the list column; Hide in a Safari private window does not error; email-failed path (no Resend key locally) shows `invite.next.emailFailed`; a client with only imported rows sees the button; a client who logged then imported 300+ days does not; button and toolbar open the same form.

**Screenshots:** the review matrix in `ux.md` §6 is the list (states × 375/768/1280/1512 × light/dark × none/one/many; **S** cells are mandatory, both themes). Capture with `scripts/shoot.mjs`; paths go in `signoff.md`. The designer records PASS/FAIL in `design-review.md` (AC 15). Light-theme `--color-success` contrast is a recorded system exception, not a feature FAIL (team-log, PM).

## Go-live (founder, in order; nothing here is executed by the team)

1. Review the branch diff: only `src/utils/firstRun*.js`, `src/components/SetupCard.jsx`, `src/pages/CoachDashboard.jsx`, `src/pages/Log.jsx`, and `docs/features/first-run-guidance/` (AC 17).
2. Merge `feat/first-run-guidance` into `main` and push. Vercel auto-deploys. Do **not** run `vercel deploy`.
3. No `supabase db push`, no `supabase functions deploy`: nothing to apply.
4. Optional, next store build: rebuild iOS (the client button ships in the web bundle Capacitor wraps; coaches on iOS see `CoachOnWeb`).
5. After the first real signups, run `activation.sql` in the Supabase SQL editor.
