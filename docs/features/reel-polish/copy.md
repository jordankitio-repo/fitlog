# Reel polish: copy

Owner: marketing. Written 2026-12-09. Skills: copywriting, onboarding, anti-ai-writing, dumbify.
`ux.md` does not exist yet (designer: null), so slot ids below are `RP-*` and the engineer pastes by id. When ux.md lands, the designer maps its slots to these ids; no wording changes needed unless a limit moves.

Rules held: no price, trial or card. No "premium" (say "simple"). No grading words on client screens (compliance, adherence, slipping). No emoji. No streak-loss or identity lines. Figures only on coach cards.

## 1. Milestone card (client Dashboard, `src/pages/Dashboard.jsx:1134-1166`)
Replaces "N-day streak!" and the five sub-lines. No emoji, no confetti. Dismiss button keeps `aria-label="Dismiss"`.

| Key | Text | Limit |
|---|---|---|
| RP-MS-TITLE | `{n} days logged` | 30 chars. The whole card: one line, no second line at any milestone. |

Deleted, must be gone from `src/` (AC 8): "This is who you are now", "You've changed your life", "Log today to keep it", "Seriously impressive", "Keep it going", "You're building a habit". Also gone: "in a row" on this card.

## 2. Streak strip sub-line (`Dashboard.jsx:235-236`)
| Key | Text | Note |
|---|---|---|
| RP-STREAK-SUB-MISSED | (empty string) | Replaces "Log today to keep it". Say nothing when today is not logged yet. |
| RP-STREAK-SUB-ROLL | You're on a roll | Keep as is for 7+ days and logged today. |

## 3. Client Today: tiles the coach has not turned on
Cardio, Steps and Weight tiles are hidden (Weight shows if the coach set a weight goal or the client weighed in within 14 days), so the "no target" sub-lines never render for them. The client can still log from Today.

| Key | Text | Limit |
|---|---|---|
| RP-TODAY-WORKOUT-LINK | Log a workout | 13 chars. Text link in the row under the tiles, shown only when the Cardio tile is hidden. Same words as the existing "+ Log workout" section. |
| RP-TODAY-STEPS-LINK | Log steps | 9 chars. Shown only when the Steps tile is hidden. Same string as `Log.jsx:2107`. |
| RP-TODAY-WEIGHT-LINK | Log weight | 10 chars. Shown only when the Weight tile is hidden. |
| RP-TODAY-WEIGHT-LAST | Last {date} | 16 chars. Weight tile sub on a coached client's day with no weigh-in, last weigh-in within 14 days. `{date}` is US order, e.g. `Last Dec 6` (`shortDate`, `src/utils/photoShare.js:94`). With no weigh-in in 14 days the sub is empty; never "Not logged" for a coached client. |
| RP-TODAY-TILE-SUB | (unchanged: "of 120 min · 28%" style) | Tile appears with its target; no new wording. |

No in-app "new feature" prompt for clients (spec: cut). No client email.

## 4. "Built from" line on AI drafts (coach side only; spec item 6, only if architect keeps it)
One line above the weekly-report draft and above the call-prep summary. Figures only.

| Key | Text | Limit |
|---|---|---|
| RP-BUILT-FROM | `Built from {f} of {d} days with food · {k} marked complete · check-in {date} · {n} weigh-ins` | 90 chars. If it wraps at 390 px the designer may drop `check-in {date}` first, never `marked complete`. |
| RP-BUILT-FROM-NOCHECKIN | `Built from {f} of {d} days with food · {k} marked complete · {n} weigh-ins` | 90 chars. No check-in yet. |
| RP-BUILT-FROM-ONE | `1 weigh-in` (n = 1) | n/a |
| RP-BUILT-FROM-NONE | `no weigh-ins` (n = 0) | n/a |
| RP-BUILT-FROM-DAY-ONE | `1 day with food` (f = 1) | n/a |
| RP-BUILT-FROM-NO-FOOD | `0 days with food` (f = 0) | n/a |
| RP-BUILT-FROM-COMPLETE-ZERO | `0 marked complete` (k = 0; plural "marked complete" has no singular form: `1 marked complete`) | n/a |

Example: `Built from 6 of 7 days with food · 4 marked complete · check-in Dec 8 · 2 weigh-ins`.

Date format: US order, `Dec 8`, from `shortDate`. Never shown on a client screen (AC 17). No "Thinking" or "Searching" steps and no delay (AC 16).

## 5. Saved meals sheet (phone, `Log.jsx:2602`)
No new strings. Title stays "Saved meals". Close button label stays "Close".

## 6. Feedback and errors
| Key | Text | Note |
|---|---|---|
| RP-HAPTIC-* | none | Haptics have no words. |
| RP-ROLL-* | none | Rolling totals have no words. |
| RP-ERR-SAVE | Could not save. Try again. | Only if no failed-save string already exists at the call site; otherwise keep the existing one. 28 chars. |
| RP-DAYCOMPLETE | (unchanged) "Day marked complete. Tap to undo" | `Log.jsx:2744`. |

## 7. Website mocks (desktop and phone)
No new landing strings. Mock of a client Today must show only tiles its sample coach set (`landingContent.js:649-650` show cardio and steps with targets, so they are valid as written). The streak strip mock (`featureFrames.jsx:162`) keeps its figures; its sub-line stays empty when "not logged yet".

## 8. Coach-side and website cleanup (reel 5)
No copy. If the designer removes a meaningless badge, no replacement text.

## Not written, on purpose
Pricing page, paywall, trial timeline, "Save 20%", "No card needed", coach email sequence (cut by PM; Q4), client prompt.
