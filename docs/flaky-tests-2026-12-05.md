# Flaky unit tests, 2026-12-05

Symptom: the first `npm test -- --run` after a big merge sometimes reported 1-6
failed tests while the machine was busy (right after `npm run build`, with vite
servers and Docker up). Every rerun passed. Nobody had captured which tests.

Branch `fix/flaky-tests`, from main `cbd7ffb`. Test-only changes; no product
code changed and no product bug was found.

## How it was hunted

All harness scripts lived in the session scratchpad. None are committed.

- **Load.** 12 to 24 `yes > /dev/null` burners on a 10-core machine, plus
  `vite build` in a loop. vitest ran either normally, with `--maxWorkers=16`,
  or at `nice 10` so it got only the leftover CPU. Every run's verbose output
  was saved and its failures grepped.
- **Hammer.** The real-timer and animation files (`Reveal.test.jsx` and
  `src/components/landing/*`) ran 25 times under 16 burners with 12 workers.
- **Time zones and dates.** A setup file shifted the wall clock to a chosen
  instant and let it keep ticking. The full suite ran with that clock in
  Pacific/Kiritimati (UTC+14), Pacific/Pago_Pago (UTC-11), Asia/Kolkata,
  America/Los_Angeles, America/New_York, Europe/London and Australia/Lord_Howe.
  The chosen instants were 10 seconds before local midnight and just after it,
  New Year, 1 March, and both DST changes.
- **Accelerated clock.** A setup file ran the clock at one simulated day per
  1 ms, per 10 ms or per 1 s of real time. Any test that reads "today" twice
  then sees midnight fall between the two reads. Run over `src/utils`,
  `src/hooks` and `src/lib`, then over the components and pages.

## What was found

| # | File > test | How it failed | Cause | Fix | Commit |
|---|---|---|---|---|---|
| 1 | `src/components/Reveal.test.jsx` > opens after mounting closed and sitting idle past the unmount timer (and its 7 siblings, same pattern) | Under load (1 in 25 hammer runs): `expected '0fr' to be '1fr'` | Real timers on purpose: the file's header explains that fake timers hid a real bug. Opening waits for two jsdom animation frames (jsdom runs them off a 16 ms `setInterval`), then a render that React schedules with `setImmediate`. The test checked after a fixed `wait(100)`. A stall of about 70 ms let that 100 ms timer fire first. | Real timers kept. Fixed sleeps now only set up a scenario: sitting idle past 260 ms, or looking mid-slide. Every end state is awaited with `vi.waitFor` (3 s upper bound, 10 ms poll; it returns as soon as the state holds). The mid-slide checks stay exact, because the 260 ms unmount timer is created after the 20/50 ms wait timer and so always fires after it. A mutation check (Reveal never sets `shown`) still fails all 8 tests. | `5199414` |
| 2 | `src/pages/FeaturePage.test.jsx` > /features/who-needs-you-today > the first test of the file (whichever runs first) | Did not fail here. Worst run took 2.9 s against `open()`'s 3 s `vi.waitFor` bound, so a busier machine would cross it. | `FeatureRoute` lazy-loads `FeaturePage`, so the first `open()` paid for transforming and importing the whole page tree inside the poll: about 1.3 s of a 1.8 s test, against 0.4 s for the same test on the next slug. | One-off setup work moved to `beforeAll` (`await import('./FeaturePage')`). The hook timeout is 10 s, and `React.lazy` then resolves from the module cache. The poll's 3 s bound is unchanged. | `09debdb` |
| 3 | `src/utils/attentionLevel.test.js` > first week: grace > grades a grace client grey "Joined …" on logging (AC 1); grace with targets: lead "Joined today", no fix; first week: fixes stay visible > grace + no targets: lead "Joined …", fix targets (AC 11) | Accelerated clock | `const joinedAt = new Date().toISOString()` is set at describe level, at collection time. The code under test reads the clock again later. If midnight falls between those two reads, the "Joined today" checks see "Joined yesterday". | Date pinned (see below) | `e368fe1` |
| 4 | `src/utils/rosterStatus.test.js` > rosterStatus: first week > Attention: grace + no targets leads "Joined today" with a fix line to targets; Attention: grace with targets is one grey line; Last logged lens shows "Joined …" grey | Accelerated clock | Same describe-level `joinedAt` | Date pinned | `e368fe1` |
| 5 | `src/utils/complianceBreakdown.test.js` > complianceBreakdown against a target history > grades each day against its own plan, and names today's plan; avgCal is unchanged for a constant target | Accelerated clock | The fixtures (`ago(n)`, the logsByDate builders, the weekday filter) and the code under test each read "today" separately | Date pinned | `e368fe1` |
| 6 | `src/utils/complianceSummary.test.js` > summarizeCompliance against a target history > grades each day against the plan in force that day | Accelerated clock | Same as row 5 | Date pinned | `e368fe1` |
| 7 | `src/utils/lockState.test.js` > coach-unlocked - within 48hr grace window > suppresses lock when coach cleared after last log; the lapse counts from the later of the last own log and the join > reads a full join timestamp as a local calendar date | Accelerated clock | `daysAgo()` and "cleared just now" read the clock separately from `resolveLockState` | Date pinned | `e368fe1` |
| 8 | `src/utils/measurementCadence.test.js` > measurementStatus > is fresh inside the cadence | Every run east of UTC+12 (`TZ=Pacific/Kiritimati`): `expected 10 to be 9` | `daysAgo()` formatted local noon with `toISOString()`, which gives the UTC date. That is the previous day east of UTC+12. | Formats with `toLocalDateString` instead, the same way the app stores dates. | `358fed9` |
| 9 | `src/utils/reportFeed.test.js` > byMonth > carries the year only for other years | Every run west of UTC-10 (`TZ=Pacific/Pago_Pago`): `expected 'November 2025' to be 'December 2025'` | `byMonth` correctly groups by the viewer's local month. The fixture `2025-12-01T10:00:00Z` falls on 30 November in UTC-11. | The fixtures are local times now. | `5808307` |

"Date pinned" means these five files fake `Date` only, at module scope:

```js
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 6, 15, 12) })
afterAll(() => { vi.useRealTimers() })
```

Module scope matters because the describe-level reads happen during
collection, before any `beforeEach` runs. Timers stay real. The five files
also pass when pinned to a Sunday, 00:00:01 on 1 January, a DST-change morning,
23:59 on 1 March and 01:30 on the November DST day. They pass in all 5 time
zones tried.

Rows 3-7 are real midnight hazards, but rare: the gap between two clock reads
is milliseconds to seconds. They pass with a clock running one day per second.
They fail at one day per 10 ms, the describe-level `joinedAt` ones and the
plan-history one. At one day per 1 ms all 11 fail. Rows 8-9 fail on every run
in those time zones. They cannot explain the 2026-12-04/05 failures on a
US-time machine, but would bite a contributor or CI runner elsewhere.

### Checked and cleared

- **Landing animation tests** (`FlowDemo`, `DuoFlow`, `InstallFlow`,
  `FeaturesMenu`, `flowEngine`, `flowGuards`). These are fully synchronous:
  `act` plus `vi.useFakeTimers`, a deterministic `FakeIO` IntersectionObserver
  and a stubbed `matchMedia`, with no `await` and no `Date.now` or
  `performance.now`. They never failed in any run. They are the slowest tests:
  about 0.5 s idle and at most 2.0 s under the heaviest load, against the 5 s
  default. The time goes to React rendering whole flows step by step. That is
  CPU, not waiting, so their timeout was left alone.
- **SuggestedMealModal** awaits one real animation frame inside `act`, which
  is fine. **ReferralSettings** switches between fake and real timers
  correctly. **FeaturePage**'s second `vi.waitFor` (1 s default) runs after a
  navigation that `act` has already flushed, so it is fine.
- No component or page test depends on the clock, even at one day per 1 ms.

## Proof

Same load for both trees: 24 `yes` burners and a `vite build` loop, with vitest
at `nice 10`, 20 consecutive full `vitest run`s each. The "before" tree was a
`git archive` of `cbd7ffb` in the scratchpad, sharing node_modules and the env
files.

| Run set | Before (`cbd7ffb`) | After (`09debdb`) |
|---|---|---|
| 20 consecutive full suites: 24 burners, `vite build` loop, vitest at `nice 10` | 0 / 20 failing runs | **0 / 20 failing runs** |
| 30 hammer runs (Reveal + landing + FeaturePage, 12 workers, 16 burners) | 0 / 30 | 0 / 30 |
| Reveal with an injected stall (120 ms CPU block 20 ms after each click), 3 runs | **6 of 8 tests fail, every run** | 8 / 8 pass, every run |
| `TZ=Pacific/Kiritimati` full suite | 1 failed (measurementCadence) | 0 |
| `TZ=Pacific/Pago_Pago` full suite | 1 failed (reportFeed) | 0 |
| Clock at 1 day per 1 ms (`src/utils`, `src/hooks`, `src/lib`), 3 runs | 11 failed | 0 / 775 failing, all 3 runs |

The natural race is rare on this machine. It reproduced once, in 1 of 25
hammer runs, when the hammer ran alongside a separate full-suite stress loop. It
did not reproduce in the 20 + 30 dedicated before runs above. The injected
stall makes the same race deterministic. On the old tests it gives 6 failures
per run, in the range of the reported "1-6 failed tests", and the new tests are
immune to it. This makes the Reveal timing tests the most likely source of the
2026-12-04/05 failures. The machine was busiest then, after `npm run build`
with vite servers and Docker up. The stall probe ran from scratch copies of
the test in the scratchpad tree, not from the repo.

Other runs during the hunt:

- `cbd7ffb` + the measurementCadence fix, 12 burners and a build loop:
  0 failing runs out of 15.
- Hammer, `Reveal.test.jsx` + `src/components/landing` at 12 workers under
  16 burners, before the Reveal fix: 1 failing run out of 25 (Reveal, row 1).
- After the Reveal fix, 24 burners, a build loop and `--maxWorkers=16`:
  0 failing runs out of 15.
- Date/TZ matrix after all fixes: see the tables above.

Final check, unloaded, on the branch: `npm run build` passes, eslint on the
changed test files is clean, and `npm test -- --run` gives 74 files, 1062
passed and 2 skipped. With `dist/` present, the 7 build-output checks run
instead of skipping. All load generators (`yes`, the `vite build` loop) were
killed afterwards.
