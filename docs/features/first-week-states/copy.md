# First-week states: copy

Rev 1 · 2026-12-04 · Marketing. Keys and limits from `ux.md` §8. Limits count rendered characters with the variable filled. No em dash, no price/trial/card, no interpretation on coach surfaces. Suggested home: `src/utils/firstWeekCopy.js` (same pattern as `suggestedMealsCopy.js`).

## Day format for `{day}`
- Join: `today`, `yesterday`, else short weekday (`Tue`) within 6 days, else `Dec 20`.
- Due: `today`, `tomorrow`, else `Tue`, else `Dec 20`.
- Capitalise only where the word starts a string. Strings below put `{day}` mid-sentence, so `today` stays lowercase.

## Coach surfaces
| Key | String | Limit | Fits |
|---|---|---|---|
| `coach.status.joined` | `Joined {day}` | 18 | `Joined yesterday` = 16 |
| `coach.checkin.firstDue` | `First check-in due {day}` | 26 | `First check-in due tomorrow` = 27, over. Use `First check-in due {day}` with `tomorrow` shown as `Tue`-style weekday only if over 26 (engineer: fall back to weekday when the string would exceed the limit). `Dec 20` = 25. |
| `coach.checkin.firstDueShort` | `Due {day}` | 12 | `Due tomorrow` = 12 |
| `coach.fix.targetsAria` | `No targets set. Set targets for {name}` | 80 | begins with visible text |

Visible fix text is unchanged: `No targets set ›`.

## Client Today
| Key | String | Limit |
|---|---|---|
| `client.today.checkinDue` | `{Cadence} check-in due {day} ›` | 36 |
| `client.today.dayCompleteHint` | `{coachFirst} sees when you mark your day complete.` | 60 |
| `client.today.dayCompleteHintNoName` | `Your coach sees when you mark your day complete.` | 60 |

Chevron is the icon, not a typed character. `Every 4 weeks check-in due tomorrow` = 35, fits.

## Client first day (Progress empty card)
| Key | When | String | Limit |
|---|---|---|---|
| `client.firstDay.coachSet` | targets exist, set by coach | `Your coach has set your targets. Log a meal to start your streak.` | 90 |
| `client.firstDay.noTargets` | no targets yet | `Log a meal to start your streak. Your targets show here once they're set.` | 90 |
| `client.firstDay.ownTargets` | client set their own | `You're starting with your own targets. Log a meal to start your streak.` | 90 |

## Reused unchanged
`No targets set`, `Never logged`, `No check-in`, `Request check-in`, `Mark day complete`.

## Notes for the engineer and designer
- `coach.checkin.firstDue` with `tomorrow` is 27 chars, one over the ux limit. Proposal: for this key only, render `tomorrow` as the weekday. Designer owns the call; logged in team-log.
- `Joined` is the word AC 1 tests for. Do not reword without telling the PM.
