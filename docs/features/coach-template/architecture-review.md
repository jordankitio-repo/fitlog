# Coach tab templates: architecture review (buildability)

Architect, 2026-12-14. Read: kit `kit.css` + `section-B/C/D.css`, `CONTRACT.md`, `README.md`, `inventory.md`, `glass-audit.md`; shipped `Coach.jsx`, `coachThread.js`, `PushPanel.jsx`, `Modal.jsx`, `NotificationCenter.jsx`, `NavBar.jsx`, `utils/material.js`, `utils/pageChrome.js`, `hooks/useKeyboardOpen.js` / `useKeyboardInset.js`, `index.css` (coach, push-panel, glass, native-app blocks), `styles/glass.css`, `today.css`, `progress.css`, `design-system.md` B4 + radius, `glassSheetsCss.test.js`, iOS target (15.0).

## 1. Verdict
**APPROVE WITH CHANGES.** Front-end only. No migration, no grants, no edge functions. No data is read or written that isn't already, so privacy and `delete-account` are untouched. Size **M**. Riskiest part: the composer pinned over the thread with the iOS keyboard up (F1).

## 2. Findings

**F1 MUST: composer over the thread, keyboard up (A3–A9, B1–B6).** Today the composer sits in the page flow, and the page is a fixed-height column (`index.css` 755–790). The template pins it over the thread, and the thread runs under it and under the island. That is a new layout, not a reskin. Build it like this:
- Fixed at the `.today-bar` line (same `bottom` formula), phone only. At 601px and up it stays in the flow.
- A ResizeObserver writes `--composer-h`. The thread pads its bottom by that plus the island clearance, so the newest message is never hidden as the field grows from 44 to 140.
- While the field has focus, use `useKeyboardInset`: composer `bottom: max(island line, kb-inset + 8)`. This is already proven on the Add food sheet. Call `toNewest()` on every visualViewport resize.
- Keep the page exactly one viewport tall, so iOS has nothing to scroll when it reveals the field. The 160px and native 56px height terms assume a top bar, so they must be rewritten (see F2).
- `field-sizing: content` doesn't grow the field on older iOS WebKit. Check on the sim. If it stays one line, A5 needs a ~15-line autosize hook.
- No `@capacitor/keyboard`: its resize mode is app-wide and would double-lift Add food.
- Test on the sim: keyboard up × 1 and 3 lines × a long thread × both themes. Add one line to the end-of-project real-iPhone list.

**F2 MUST: Coach is not glass today, and the B4 rule says so.** `material.js` `GLASS_PATHS` is `['/', '/log']`. `design-system.md` B4 says "Coach pages are not glass until the founder says so" (Q1). Needed changes:
- Add `/coach` and `/reports/:id` to `glassRoute`, client role only, with tests.
- Add the same paths to `pageChrome.hidesTopBar`, phone only, with tests.
- Render `NotificationCenter` in the title row only when `isMobile && tabActive`, as Progress does. Coach is a kept tab, so a second copy would double the fetches.
- `.push-panel` has `top: 56px` and a solid `--color-bg`. On glass with no top bar it needs `top: 0` plus the safe area, and an ambient-painted ground. Otherwise the page sliding underneath shows through. Pull the ambient gradient stack out of `glass.css` into one shared rule. Today and Progress must render pixel-identical (test it).
- Knock-on: the Reports sheet, report sheet and bell sheet on Coach become glass. They are already built for glass.

**F3 MUST: the blur would be blank.** `.coach-page` carries `.page-fade-in`. Its `forwards` fill makes it a backdrop root, so the composer and bell blur nothing. Add `.coach-page.page-fade-in { animation-fill-mode: none }`, as `today.css:23` and `progress.css:21` do. Keep the composer outside the masked thread scroller: a mask is also a backdrop root.

**F4 MUST: a faded Send shows the thread through it (A5, A9).** `Button` sets inline `opacity: .6` when disabled or loading. Over scrolling bubbles, message text ghosts through Send in both materials. Use the opaque muted fill for disabled (the kit's `.send[disabled]`) and the spinner alone for sending. The designer redraws A9. The opacity override needs `!important`, as `.today-pin` does, or a Button prop.

**F5 MUST: no `:has()` for bubble corners or the title row.** The iOS 15.0 target lacks `:has()` before 15.4. Adjacency also fails in real data: the receipt `<p>` can sit inside a run (a read message followed by an unread one the same day), which gives mismatched corners. Add `joinsNext` to `threadRows` (vitest) and set classes. The title row takes a class from state (paused or away) instead of `:has(.a-sub-stack)`. Don't port `.a-bubble-cut`: bubbles have no blur now.

**F6 SHOULD: blur only where content passes under (B4 rule 3).** The bell, the All reports chip, the desktop rail, the desktop composer and the pane back pill all sit over the static wash. Blur there changes almost nothing (≤1.4/255) and costs a GPU pass each. Keep fill + top edge + shadow, no `backdrop-filter`. The Coach bell then matches Progress's (`progress.css:58`, fill only). Perf on phone: 4 live blurs (island, field, Send, status-bar edge), the same budget as Today's shipped page. Bubbles have no filter, so a long thread (50 messages + 8 cards) is plain compositing. The new top mask on the scroller: check momentum scrolling on the sim, and drop the mask if it janks.

**F7 SHOULD: radii as named tokens, in `:root`.**
- `--radius-bubble: 18px`, `--radius-bubble-joined: 6px`, `--radius-field: 22px`.
- 22 is half the 44px control, the same shape as Today's 999px pins at one line.
- Write a "message shapes" exception next to the data-mark one in design-system "Spacing and radius". That "three values" sentence is already stale (`--radius-sheet: 24px`).
- Drop the "concentric with the composer" reasoning: bubbles aren't nested in the composer. The Messages convention is the real reason.

**F8 SHOULD: blast radius into Today and Progress.**
- Bell sheet rows at 20px and Clear all / Done at 15px change `NotificationCenter` everywhere, including the coach's top bar.
- Moving the bell look into a shared `glass.css` rule touches Progress.
- Re-shoot the Today and Progress bell and sheet in the same merge (one merge for all pages).

**F9 SHOULD: fallbacks (Reduce Transparency, Increase Contrast, forced colours, iOS bridge).**
- Layout and title row apply in both materials. Fills, blur and edges apply only under `:root[data-material="glass"]`. In solid, the pinned composer must be opaque.
- New tokens use `rgba()`, never `color-mix()` (iOS 15–16.1).
- Forced colours: give the client bubble a real 1px border (the kit has `transparent`) so both bubbles keep an edge. Add the composer to `glass.css`'s forced-colours list.

**F10 NIT:** `.a-head-long` needs the name measured in JS. Always top-aligning the avatar and bell with a fixed offset avoids that. Designer's call.

**Files:** edit `Coach.jsx`, `coachThread.js`, `Reports.jsx`, `PhotoShareCard.jsx`, `material.js`, `pageChrome.js`, `index.css`, `glass.css`, `NotificationCenter` CSS. Add `pages/coach.css`. `NavBar`, `Modal` and the island are unchanged.

## 3. Questions for the founder
1. Turn glass on for the client Coach tab and its report pages? This rewrites a B4 line. **Rec: yes, clients only.**
2. Accept the three message shapes (18 / 6 / 22) as named tokens? **Rec: yes.**
3. Bell: the frosted floating bell on Coach only, or the same fill-only bell as Progress? **Rec: same as Progress.**

## 4. Backlog ideas
- `@capacitor/keyboard`, only if the inset approach fails on the sim (app-wide side effects).
