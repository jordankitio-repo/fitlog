# Referral tracking: copy

Owner: marketing architect. Written 2026-12-03 against spec rev 2.1 and `ux.md` (keys, slots and limits are the designer's; the words are mine). The engineer pastes these strings as written. AC 20: every user-facing string this feature adds must match this file.

## Rules every string here follows

- **No reward, in words or in hints** (AC 5, founder Q1 and Q3). No price, free month, trial, credit, discount, perk, thank-you gift, "rewards coming", "for now", "yet" or "early access bonus". The strings say what the link does today: it tells Gardnr which coach sent a new coach. Nothing more.
- **No count, no names, no "joined" state** (AC 16, founder Q2). No string reacts to whether anyone used the link.
- **No "invite" or "join"** in any referral string. Those words belong to client invites (`/join`), and the spec keeps the two flows apart on screen. The verb for the referred coach is "sign up".
- **No em dashes** in UI copy. Sentence case for buttons and lines; the nav label follows its siblings.
- **Billing is off.** Nothing here mentions money.

## In-app strings

Lengths are measured on the exact string, spaces included.

| Key | String | Length / limit | Notes |
|---|---|---|---|
| `referral.nav_label` | `Refer a coach` | 13 / 20 | Rail item, phone list row, section title, PushPanel title, account menu item. One label everywhere, so the coach recognises the place. |
| `referral.row_label` | `Your referral link` | 18 / 28 | SettingRow label above the field. |
| `referral.description` | `When a coach signs up from this link, Gardnr records that you sent them.` | 72 / 110 | One sentence. Fits one line at 1280 and 1512, two lines at 375. "Records" is the honest verb: nothing else happens. |
| `referral.field_label` | `Your referral link` | 18 / 40 | Field `aria-label`. Same as the row label on purpose: what the screen reader hears matches what sighted coaches read. |
| `referral.copy` | `Copy` | 4 / 8 | Same word as TwoFactorSettings (`TwoFactorSettings.jsx:212`). |
| `referral.copied` | `Copied` | 6 / 8 | Shown with the check glyph for 2 s. |
| `referral.copied_sr` | `Link copied` | 11 / 40 | Live region only, announced once. |
| `referral.copy_failed` | `Couldn't copy. The link is selected, so you can copy it yourself.` | 65 / 80 | Status line, `--color-text-dim`. Works on phone (long-press) and desktop (Cmd/Ctrl+C), so it names no key. No blame, no "error". Straight apostrophe is fine; use `’` only if the file already uses curly quotes. |
| `referral.share` | `Share` | 5 / 8 | Phone only, and only if the PM keeps Share. `navigator.share({ url })` carries no text or title, so there is no share-sheet string. |
| `referral.unavailable` | `Your link didn't load.` | 22 / 80 | Status line beside Try again. The button already says what to do, so the line stays short. |
| `referral.retry` | `Try again` | 9 / 12 | `muted sm` button. |

Nothing else is visible to anyone. The referred coach sees no new string (landing and signup are unchanged, AC 3). Solo users and clients see nothing.

### Strings considered and dropped

- Description `Send this link to coaches you know.` Dropped: it is an instruction, not what the link does. The spec asks the screen to say what the link does.
- Description `...so Gardnr can thank you.` Dropped: "thank" hints at a reward (AC 5).
- Nav label `Referrals`. Dropped: a plural noun reads like a list of people, and there is no list (AC 16).
- Nav label `Invite a coach`. Dropped: "invite" is the client-invite word.

## Privacy Policy line (AC 15)

`src/pages/Privacy.jsx`, section 1 ("What Information Do We Collect?"), one `<li style={li}>` appended at the end of the first `<ul>` (after the Payment information item), per `ux.md` S4.

| Key | String | Length / limit |
|---|---|---|
| `privacy.referral` | `Referral links: if you open a coach's referral link, we keep its code in your browser's local storage for up to 30 days. If you then sign up as a coach, we record which coach referred you and remove the code from your browser.` | 226 / 320, 2 sentences |

Why it says what it says:

- "local storage", not "cookie": the code sits in the browser the same way the theme setting does, and section 4 already says we use no tracking cookies.
- "up to 30 days" matches spec requirement 9. "remove the code from your browser" matches requirement 14 (after a signup the code is cleared).
- "as a coach" matches requirement 11: solo and client signups record nothing.
- It names no reward and no count. It does not say the referrer can see anything, because they can't.
- Legal-adjacent: **the founder approves the final wording before go-live** (PM note in `team-log.md`).

Engineer notes:

- The "Last updated" date at `Privacy.jsx:17` should move to the date this ships. That date is the founder's call at go-live, so leave it as is in the build and flag it in `build-notes.md`.
- Section 4 (`Privacy.jsx:103`, "Cookies and Local Storage") lists what local storage holds and calls it "necessary for the Services to function". The referral code is not strictly necessary. So one matching sentence goes there (below). The PM accepted it on 2026-12-03 (`team-log.md`), and AC 15 in spec rev 2.2 now covers it. It **is in the build**, appended as the last sentence of the section 4 paragraph. The founder approves both Privacy strings (this one and `privacy.referral`) before go-live.

| Key | String | Status |
|---|---|---|
| `privacy.referral_storage` | `If you open a coach's referral link, we also keep its code in local storage for up to 30 days, as described in Section 1.` | ACCEPTED (PM, 2026-12-03; AC 15, spec rev 2.2). Appended as the last sentence of the section 4 paragraph. Founder approves the wording before go-live. |

## Data export

No visible string changes. The Data row keeps "Get a copy of everything in your account." The JSON key names are the architect's (`design.md`); `ux.md` S5 asks for `referral` holding the coach's own code and `referred_at` if they were referred. Marketing has no change to ask for: those names are plain enough for a coach who opens the file.

## Emails and notifications

None. The feature sends no email and no notification to anyone (spec out of scope: no referrer notification).

## Audit (anti-ai-writing, dumbify)

- Description: one clause per idea, 14 words, about 6th-grade. No hype words, no reframes.
- Copy failed: two short sentences, no "unfortunately", no "error". Tells the coach the one thing they need (it is selected) and what to do.
- Privacy line: two sentences, 226 characters, plain verbs (keep, record, remove). About 8th-grade, which is plain for a legal page.
- Banned-word scan over every string in this file's tables: no "invite", "join", "reward", "free", "credit", "trial", "bonus", "thank", "earn", "unlock", "for now", "soon", em dash. Clean.
