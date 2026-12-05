# Client setup guide: copy

Rev 1 · 2026-12-04 · Marketing. Keys and limits from `ux.md` §8. Limits count rendered characters with variables filled. No em dash, no price/trial/card, no offline/push/"no app store", no competitor coaching app named. MyFitnessPal and Cronometer appear only as import sources. Skills: `copywriting`, `onboarding` and `emails` (lenses), finished with `anti-ai-writing` and `dumbify`.

Suggested home: `src/utils/setupGuideCopy.js`, with the Deno copy for `notify-invite` kept in step by a test (architect's call). Steps are shown 1-4, ids stay `step0`-`step3`. `›` is a typed character in steps; the `share` glyph is code, not copy.

## Variables
- `{codeLink}` = the exact label at `Login.jsx:432`, today `Email me a sign-in code instead` (31 chars). One constant, imported by Login and this module.
- `{N}`, `{M}`: `toLocaleString()`. Plurals are written per key.

## Steps (shared)
| Key | String | Limit | Len |
|---|---|---|---|
| `guide.step0.title` | `Open in Safari` | 22 | 14 |
| `guide.step1.title` | `Accept your invite` | 26 | 18 |
| `guide.step1.titleProfile` | `Open your invite link` | 26 | 21 |
| `guide.step2.title` | `Add to Home Screen` | 24 | 18 |
| `guide.step2.ios` | `Share › Add to Home Screen › Add.` | 70 | 33 |
| `guide.step2.android` | `Chrome menu › Add to Home screen (or Install app).` | 80 | 50 |
| `guide.step2.signInAgain` | `You'll sign in once more there. We email you a code, so there's no password to remember.` | 110 | 87 |
| `guide.step2.signInAgainLink` | `You'll sign in once more there. Tap "{codeLink}" and we email you a code.` | 110 | 74 |
| `guide.step3.title` | `Bring your history (optional)` | 30 | 29 |
| `guide.step3.detail` | `Daily food totals and weigh-ins only. Add them any time in Profile › Data.` | 100 | 74 |

`signInAgain` is for the email (no link name there). `signInAgainLink` is for Join and Profile. Designer: `step1.titleProfile` is the Profile wording from ux §5a; I kept it separate from the email/Join title so the key stays honest.

## Invite email (order as rendered, after the "Or paste this link" paragraph)
| Key | String | Limit | Len |
|---|---|---|---|
| `guide.email.heading` | `Getting set up` | 24 | 14 |
| `guide.step0.detail` | `iPhone: Gmail and Instagram can't add Gardnr to your Home Screen, so open this in Safari. Android: use Chrome.` | 110 | 108 |
| `guide.step1.detailEmail` | `Tap the button above.` | 40 | 21 |

Rendered: heading; 1 `step0.title` + `step0.detail`; 2 `step1.title` + `step1.detailEmail`; 3 `step2.title` + `step2.ios` + `step2.android` + `step2.signInAgain`; 4 `step3.title` + `step3.detail`. Word count about 105, under the 120 cap.

## Join
| Key | String | Limit | Len |
|---|---|---|---|
| `guide.step0.joinIOS` | `1. Open this page in Safari. Gmail and Instagram can't add Gardnr to your Home Screen.` | 90 | 86 |
| `guide.step0.joinOther` | `1. On iPhone, open this page in Safari. On Android, use Chrome.` | 90 | 63 |
| `guide.step1.detailJoin` | `This page.` | 20 | 10 |
| `guide.join.eyebrow` | `What happens next` | 20 | 17 |
| `guide.join.listAria` | `Steps after you accept` | 40 | 22 |
| `join.dead.helpSignedOut` | `If you already accepted, sign in with your email.` | 70 | 50 |
| `join.dead.helpSignedIn` | `You already accepted. You're signed in on this browser.` | 70 | 55 |
| `join.dead.signIn` | `Sign in` | 14 | 7 |
| `join.dead.open` | `Open Gardnr` | 14 | 11 |

The "1. " prefix is in the string (ux §3a allows it); the list under it starts at 2. If the designer drops the prefix, delete the first three characters. Join step 3 detail = `step2.ios` (+ `step2.android` on non-iOS) + `step2.signInAgainLink`. Join step 4 detail = `step3.detail`. Native: step 4 paragraph only, same string.

## Profile › Data
| Key | String | Limit | Len |
|---|---|---|---|
| `profile.title` | `Set up on your phone` | 32 | 20 |
| `profile.desc` | `Four steps. Step 4 is optional.` | 60 | 31 |
| `guide.step0.profileIOS` | `Gmail and Instagram can't add Gardnr to your Home Screen. Open Gardnr in Safari instead.` | 110 | 88 |
| `guide.step0.profileOther` | `On iPhone, use Safari: Gmail and Instagram can't add Gardnr to your Home Screen. On Android, use Chrome.` | 110 | 104 |
| `profile.step3Title` | `Get the file from your old app` | 34 | 30 |
| `profile.nativeTitle` | `Get the file from your old app` | 34 | 30 |
| `profile.standaloneRow` | `Home Screen app on this device` | 36 | 30 |
| `profile.done` | `Done` | 8 | 4 |
| `profile.listAria` | `Setup steps` | 40 | 11 |
| `profile.sourcesAria` | `Pick your old app` | 30 | 17 |
| `profile.source.mfp` | `MyFitnessPal` | 14 | 12 |
| `profile.source.cronometer` | `Cronometer` | 14 | 10 |
| `profile.source.sheet` | `Spreadsheet` | 14 | 11 |
| `profile.mfpHedge` | `MyFitnessPal may require Premium for this. Check in their app.` | 80 | 62 |
| `profile.fallback` | `No export? Start fresh: 2 weeks of weigh-ins is enough.` | 70 | 55 |

Step 3 detail (Profile) = `step2.ios` (+ android on non-iOS) + `step2.signInAgainLink`. "Done" shows only where ux §5a allows.

### Source steps (each ≤ 4 items, ≤ 70 chars)
| Key | String | Len |
|---|---|---|
| `profile.steps.mfp[0]` | `On a computer, sign in to MyFitnessPal and open Settings.` | 57 |
| `profile.steps.mfp[1]` | `Look for Export Data or Download Your Data.` | 43 |
| `profile.steps.mfp[2]` | `Request it. They email you a zip file.` | 38 |
| `profile.steps.mfp[3]` | `Unzip it, then choose the CSV files below.` | 42 |
| `profile.steps.cronometer[0]` | `On a computer, sign in at cronometer.com.` | 41 |
| `profile.steps.cronometer[1]` | `Open Account and look for Export Data.` | 38 |
| `profile.steps.cronometer[2]` | `Export Daily Nutrition, plus Biometrics for weigh-ins, as CSV.` | 62 |
| `profile.steps.cronometer[3]` | `Choose those CSV files below.` | 29 |
| (Spreadsheet steps) | see next table | |

Spreadsheet steps (three items).
| Key | String | Len |
|---|---|---|
| `profile.steps.sheet[0]` | `One row per day. Columns: Date, Calories, Protein, Carbs, Fat.` | 62 |
| `profile.steps.sheet[1]` | `Weigh-ins: Date and Weight (lb). Put the unit in the header.` | 60 |
| `profile.steps.sheet[2]` | `Save as CSV, then choose the file below.` | 40 |

(The parser reads a unit from the header brackets, so `Weight (lb)` or `Weight (kg)` works.)

### Dated checks (AC 18)
Checked 2026-12-04 by marketing by search only. Official help pages did not load, so every line below rests on secondary sources that disagree on exact labels. **The engineer must re-check each on the live site or app and replace `checked` with the real date and path before merge.** The copy above is worded to survive a moved menu ("Look for", "may require").
| Source | What we say | Checked | Sources and status |
|---|---|---|---|
| MyFitnessPal | Web only. Settings, then an export or download-data option. Emailed zip of CSVs. Premium hedged. | 2026-12-04 (search) | https://nutrola.app/en/blog/how-to-export-data-from-myfitnesspal (label "has changed over time"; Premium not stated); https://takeoutday.org/guides/how-to-export-myfitnesspal-data; one result cites MyFitnessPal's own help as Premium only. Status: hedged, unverified in the app. |
| Cronometer | Web only. Account, then Export Data. Daily Nutrition and Biometrics as CSV. | 2026-12-04 (search) | https://forums.cronometer.com/discussion/460/exporting-data; https://nutrola.app/en/blog/how-to-export-data-from-cronometer (free and Gold; no file names). Status: unverified in the app. "Daily Nutrition" label comes from one guide only. |
| Android Chrome | Menu › Add to Home screen (or Install app) | 2026-12-04 (search) | https://developer.chrome.com/blog/how_chrome_helps_users_install_the_apps_they_value (More menu › Add to home screen › Install app). Status: matches; recheck label capitalisation on a device. |
| iPhone Safari | Share › Add to Home Screen › Add | not re-checked | Apple's own wording; engineer confirms on the simulator. |

## Today row
| Key | String | Limit | Len |
|---|---|---|---|
| `today.row` | `Add Gardnr to your Home Screen` | 34 | 30 |
| `today.dismissAria` | `Hide the Home Screen reminder` | 40 | 29 |
| `today.dismissedSr` | `Hidden. The steps stay in Profile › Data.` | 70 | 41 |

## Coach History line
| Key | String | Limit |
|---|---|---|
| `coach.history.full` | `History: {N} days · {M} weigh-ins imported` | 48 |
| `coach.history.days` | `History: {N} days imported` | 34 |
| `coach.history.weighIns` | `History: {M} weigh-ins imported` | 34 |
| `coach.history.short` | `History: {N} days · {M} weigh-ins` | 32 |
| `coach.history.shortDays` | `History: {N} days` | 32 |
| `coach.history.shortWeighIns` | `History: {M} weigh-ins` | 32 |
| `coach.history.none` | `History: none` | 16 |

Singular: `1 day`, `1 weigh-in` in every key (`History: 1 day · 1 weigh-in imported`). Longest realistic: `History: 1,240 days · 410 weigh-ins imported` = 44, fits. No sentence, no colour, no "only" or "just".

## Notes
- Nothing says the app works without signal, sends alerts, or is in an app store. The email says "Home Screen", which is what iOS calls it.
- Plain-text email: numbers and "iPhone:" / "Android:" labels carry the meaning without styling.
- Cut, per founder: "Ask for history" button copy. Not written.
