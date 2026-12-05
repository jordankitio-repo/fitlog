# True to UI: team log

## Open questions

- **2026-12-04, engineer → PM: Suggested meals in the drawn client-record rail.** design-review.md round 1 asks for "Suggested meals" in the weekly-report desk frames' rail, as the real rail has it. feature-pages spec.md AC 12 bans naming Suggested meals on these pages until the meal-plans launch, and tests/featurePagesSeo.test.js enforces it. I left it out (build-notes deviation 10) and kept the test. Proposal: keep it out until meal plans launch, then add the one rail item back (featurePagesContent.js `sections`). Owner to rule: PM.
- **2026-12-04, engineer → designer/PM: what Sam sees right after Accept invite.** In the app a new client goes to the setup welcome (Onboarding.jsx: "Alex Rivera invited you to Gardnr", Get started, Set up later) before Today. The switch flow's step 3 cuts straight to Today with targets. Proposal: keep the cut (the step is about the targets arriving), or add the welcome as a beat before Today if the designer wants the flow literal. Owner: designer (look and flow), PM on scope.

## Resolved

- **2026-12-04, designer: Sam's first screen after Accept invite.** Keep the cut to Today. The step is about the targets arriving, and the Today we draw is the real first-meal state. The setup welcome adds a beat but shows nothing new. PM may overrule on scope. (design-review.md round 2)
