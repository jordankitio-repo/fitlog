# Feature pages: team log

Job #9, branch `feat/feature-pages` (on top of unmerged `feat/landing-features-menu`). Docs: spec.md (PM), ux.md (designer), design.md (architect), copy.md + launch.md (marketing), build-notes.md (engineer), design-review.md (designer), signoff.md (PM).

## Open questions

### 2026-12-04, engineer to PM: AC 29 CSS budget after design review fixes
FeaturePage CSS is now 4.49 KB gzip against the rev-3 budget of 4.4 KB (+0.09). The overage is the design review's F2-F4 phone fixes plus a 768 pan clamp found while shooting E1; I already compacted (see build-notes deviation 8) and there are no dead rules. Proposal: raise AC 29 to <= 4.5 KB (the CSS loads only on the four feature pages, never on the landing). Alternative: the designer names a frame beat to cut (each is roughly 0.05-0.1 KB). Owner: PM.

### 2026-12-04, PM to founder: Q1 check-ins "next to last week's answers"
The ask says the check-in lands in the queue next to last week's answers. In code, the queue (`CheckinQueue.jsx:158`, `CheckinReview`) shows the check-in with that week's logged numbers (`CheckinWeek.jsx:3-7`), not the previous check-in. The side-by-side with the previous one is Compare on the client record (`ClientView.jsx:4034`, `CheckinCompare.jsx`). Recommendation: the desktop shows two beats, arrival in "Check-ins to review", then Compare; copy says "compare it with the last one". Alternative (out of this job's scope): add a previous-answers column to the queue as an in-app change.

### 2026-12-04, PM to founder: Q2 merge order
This branch is built on `feat/landing-features-menu` (#8), not merged. Recommendation: #8 goes live first (or together); #9 is not merged alone.

### 2026-12-04, PM to architect: served HTML on Vercel (AC 16-19, 23)
Owner: architect. `vercel.json` rewrites `/(.*)` to `/index.html`. Confirm in design.md that `/features/<slug>` serves `dist/features/<slug>/index.html` on Vercel (filesystem before rewrites, or explicit rewrites per slug ahead of the catch-all), and how the PWA `navigateFallback: '/index.html'` (`vite.config.js:104`) is handled (denylist `/features/` or accept shell + client-side title). Recommendation: explicit per-slug rewrites ahead of the catch-all, and denylist `^/features/` in the SW so crawlers and returning visitors get the same HTML.

### 2026-12-04, PM to architect/engineer: price in JSON-LD (AC 24-25)
Owner: architect. Ruling (PM, scope): remove `offers` from `vite.config.js:24` in this branch. Billing is off and the per-page HTML would copy the price four more times. Flagged in job #8's team log and still open there.

### 2026-12-04, PM to engineer: analytics allowlist (AC 22)
Owner: engineer. `MARKETING_PATHS` (`Landing.jsx:100`) only allows `/` and `/login`, and `<Analytics route="/" path="/">` (`:399`) would log feature pages as `/`. Add the four paths and pass each page's own path. Reuse `cta_click` with `location: "feature-<slug>"`; no new event names.

### 2026-12-04, PM to marketing/designer: rulings that bind the words and frames
Owner: marketing (words), designer (frames). See spec §6: status text turns red (not the row); days pass with a visible day label and no "live"/"instant"; weekly report is drafted when the coach asks (no "automatic", email conditional); switch never says "graded". Headlines are outcomes, not feature names.

### 2026-12-04, architect: answer to "served HTML on Vercel" (AC 16-19, 23)
Resolved in design.md §0-1. Build emits `dist/features/<slug>.html` (not `/index.html`: Vite 8 preview maps `/x` to `x.html` only, so preview matches prod). `vercel.json` gets four literal rewrites ahead of the catch-all; redirect/CSP/headers untouched. SW: `^/features/` added to `navigateFallbackDenylist`. The JSON-LD `offers` is removed in the same plugin.

### 2026-12-04, architect to PM: Q-A1 route tree
Feature pages live in `AppRoutes`, not the `PUBLIC_ROUTES` tree (that tree has no `/` route, so a Link home renders blank). Signed-in visitors see them without the app NavBar. A signed-in account mid-gate (MFA, role picker, onboarding) sees the gate first, as on every route. Recommendation: accept.

### 2026-12-04, architect to designer: Q-A2 the pause control on two devices
Proposal: both devices sit inside one control (one tap target, one name "Pause animation"/"Play animation"), not two buttons with the same job. Designer confirms in ux.md.

### 2026-12-04, architect to PM: Q-A3 trailing slash
`/features/x/` falls to the SPA, which renders the page and corrects the title after JS, but the served head is the landing's. Recommendation: accept (we never link or list the slash form). Alternative: four `redirects` entries `/features/x/` → `/features/x` (308), still routing-only in `vercel.json`.

### 2026-12-04, designer to architect: Q-A2 answered, and how the desktop shrinks
Confirmed in ux.md §2.5: one control wraps the whole stage, with both devices and the connector inside it. Desktop scaling (ux.md §2.1): use fixed scale steps instead of a fluid scale. The steps are 1 at 1280 and up, 0.88 from 1024 to 1279, 0.9 from 769 to 1023, and 0.86 at 768 and below. At 768 and below the box also crops, and each frame pans to its declared `focusX` with `transform: translateX`. The mock's text floor is 12 design px, so the smallest rendered text is 10.3px (AC 10). The right and bottom edge fades are `mask-image` (F8). This replaces design.md §1's "scaled inside a fixed-height box" with "scaled, cropped and panned". Still compositor-only.

### 2026-12-04, designer to PM: connector on who-needs-you-today (AC 6 wording)
On "2 days later" and "4 days later" the connector does not draw, because nothing is sent. The roster changes because time passed. A drawn line would show the client sending something, which is the opposite of what happened. The connector draws on step 1 (she logs) and at the result. Proposal: read AC 6 as "draws when something crosses from one device to the other". Every other page draws on each crossing, and the direction is in ux.md §3.

### 2026-12-04, designer to marketing: three word issues
1. The final note in copy.md, "Free while we're in early access. No card.", mentions a card, which spec AC 12 bans. Proposal: "Free while we're in early access." or no note.
2. The check-ins result label "Reviewed in one queue." does not match the result frame, which holds Compare (ux.md §3.2). Proposal: name what is on screen, for example "This week beside the last one." (40 chars max).
3. On weekly-report, the result now has a client side: the sent report shows up in the client's Reports as "Unread" (`Reports.jsx:35-60`, `Coach.jsx:532`). That makes it two-sided both ways, and it makes no email claim. Please add it to the Alt text (300 chars max). Also, the switch title "Switch Your Coaching Clients to Gardnr | Invite a List" does not follow design.md's "<outcome> | Gardnr" pattern. That one is for marketing and the architect to settle.

### 2026-12-04, designer to engineer: frames are specified, strings come from the app
ux.md §3 gives every frame with its source line. Where an app string differs from the doc at build time, use the app's string. Mock text never goes below 12 design px. Status is plain coloured text. The report body is drawn as neutral bars, not prose. The Join mock leaves out `Join.jsx:266-267`, because that line has an em dash and "free for you".

## PM rulings, 2026-12-04
1. Four pages only; no `/features` hub; no per-page FAQ/schema; no per-page OG image (spec §5).
2. "Turns red" = the roster status text turns red and the row moves up (`attentionLevel.js:59-69`, red at 4+ days).
3. Pages render signed in and signed out (spec AC 1).
4. JSON-LD price removed in this branch (above).

## PM rulings, round 2 (2026-12-04)

Read together: spec rev 1, ux.md rev 1, design.md rev 1, copy.md, this log. Every open question above is ruled here. Claims re-checked in code; file:line given for each change. spec.md is now rev 2.

**Q1 check-ins "next to last week's answers" (founder may overrule).** Ruling stands: queue + Compare, two beats. The queue shows the week's numbers beside the answers (`CheckinReview.jsx:72` renders `CheckinWeek`); the previous check-in side by side is Compare on the client record (`ClientView.jsx:4034`, `CheckinCompare.jsx:84`). Copy says "compare it with the last one". No in-app change in this job.

**Q2 merge order.** #8 merges first or together with #9; #9 never alone. Founder decides when.

**Served HTML (architect).** Accepted as written in design.md §0-1: `dist/features/<slug>.html`, four literal rewrites ahead of the catch-all, SW denylist `^/features/`. AC 16 is satisfied by the `.html` file name.

**JSON-LD price.** Removed in this branch (AC 24-25). Closed.

**Analytics allowlist.** design.md §1 `MarketingAnalytics` is the answer. Closed.

**Q-A1 route tree.** Accepted: `AppRoutes`, no app NavBar on `/features/*`, mid-gate accounts see the gate first.

**Q-A2 one control.** Closed by ux.md §2.5: one control wraps the whole stage.

**Q-A3 trailing slash.** Accepted without redirects. We never link or list the slash form; `vercel.json` stays at four rewrites.

**Desktop scaling (designer vs design.md §1).** Look-and-flow is the designer's: ux.md §2.1 (fixed scale steps, crop and pan by `focusX`, 12 design-px text floor, mask-image fades) wins. Architect: update design.md §1's DuoFlow bullet to "scaled, cropped and panned per ux.md §2.1" so the two docs agree.

**Connector on who-needs (AC 6).** Designer's reading accepted; spec AC 6 reworded to "draws on each crossing".

**Marketing word issues from the designer.** All three accepted:
1. Closing note: "Free while we're in early access." Cut "No card." (AC 12).
2. Check-ins result label: "This week beside the last one." (matches the Compare frame).
3. Weekly-report Alt: add the client side, for example "...taps Send to client, and the report shows in the client's Reports as Unread. Sample data." (<= 300 chars; `Reports.jsx:53`, insert `ClientView.jsx:1785-1792`). No email claim.
4. Switch title follows "<outcome> | Gardnr", <= 60, no em dash. Suggestion: "Move Your Coaching Clients Over in One List | Gardnr" (52). Marketing picks the words.

**New, from the PM's code check (owners must apply before build):**

A. *Designer, ux.md §3.1: the roster order is wrong for the code.* In Attention sort, within one tone the longest silence comes first (`CoachDashboard.jsx:561-573`), not reason count. With ux.md's roster (no reds), Gia at "2 days no log" sorts to slot 1, not 3, and at red she cannot move further. Ruling, sample roster for Day 1:
   1. Hugo Bennett, "9/28 days on target", red (compliance red, `attentionLevel.js:90`: 9/28 < 3/7; logs daily, check-in reviewed, no Nudge)
   2. Tom Byrne, "18/28 days on target", amber
   3. Iris Calder, "Awaiting your review", amber
   4. Ava Lindqvist, "Logged today", green
   5. Gia Ferrante, "Logged today", green (her check-in reviewed, so it never shows)
   Step 2: Gia "2 days no log" amber, moves 5 → 2 (top of the ambers, longest silence). Step 3: "4 days no log" red, moves 2 → 1 (red tie with Hugo broken by silence, 4 > 0). Her status text stays the logging grade because it is first in the stable tie (`attentionLevel.js:120-122`). Nudge on her row from step 2 (`nudgeReason.js:13`). Update the table and the step rows.

B. *Designer, ux.md §3.2: the check-in form leaves out a required field.* "Any obstacles or challenges?" is required to submit (`Dashboard.jsx:638-639`, label `:1456`); notes are optional. A mock that submits without it shows something the app refuses. Ruling: draw obstacles instead of notes (sample "Late dinners on work nights."), keep the sliders and "Submit check-in" (`:1478`). In D2's review modal the label is "Obstacles" (`CheckinReview.jsx:19`).

C. *Designer, ux.md §3.3 D3: edit mode is a text box.* With Edit pressed the draft is a `Textarea` and the toggle reads "Preview" (`ClientView.jsx:3290-3296,3310`); the formatted "As Tom will see it" view is the non-edit state. Draw D3 as a bordered text box holding the neutral bars and the coach's line (no "##" markdown on screen), toggle "Preview"; "Send to client" is present in both modes (`:3309`), so sending from edit mode is true.

D. *Marketing, copy.md who-needs subhead.* "turns red and moves to the top" is not general (a longer-silent red stays above). Change to "turns red and moves up your list."

E. *Marketing, copy.md switch.* "Each client accepts with one tap" and "One tap, no password" overclaim: a new client types a name then taps Accept invite; an existing account enters an emailed code (`Join.jsx:11-20`). All paths are passwordless. Use "Each client accepts without a password and arrives with your targets set." and How step 3 "They accept without a password, and their Today screen has your targets."

F. *Marketing, copy.md verified-claims block.* Add the lines for D, E, "Obstacles" and the client Reports "Unread" row; fix "accepts with one tap" there too.

No other open items. Once A-F land in ux.md/copy.md and design.md's scaling bullet points at ux.md §2.1, the engineer builds.

## PM rulings at sign-off, round 1 (2026-12-04)

Full detail in signoff.md. Spec is now rev 3.
1. AC 29: FeaturePage CSS budget raised to <= 4.4 KB gzip (built 4.33). It loads only on the four pages; the landing budget is unchanged and met (+1.22 KB entry).
2. AC 34: `index.html` (head placeholders only) added to the allowed paths; it was the accepted design.md §1 mechanism.
3. Engineer deviations 1, 2 and 4 are accepted (switch hold 3400ms, curly apostrophes, `feature-<slug>-nav` location).
4. Still open, non-blocking: designer settles deviation 7 (phone pan to the modal) and takes the ux.md §8 extra shots in design-review.md. Marketing may change the who-needs hidden summary to "moves to first on the list".

## PM rulings at sign-off, round 2 (2026-12-04)

Full detail in signoff.md (round 2). Spec is now rev 4.
1. Answer to the engineer's AC 29 question: budget raised to <= 4.5 KB gzip (built 4.49). Last raise; further growth cuts a beat.
2. Deviation 8 (bar slides 1.3 s in the weekly-report tile peek on phones): accepted.
3. Deviations 9-11: designer confirms in design review round 2; non-blocking for PM sign-off.
