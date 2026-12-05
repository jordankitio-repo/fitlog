# Enforced rules

Corrections the founder made more than once, and what now stops each one from coming back. The aim is for every rule to sit as high on this list as it can: a component that makes the mistake impossible, then a lint rule, then a test, and docs only when a machine can't judge it.

When a mistake is corrected again and its row says "docs only", move it up a level in the same change. Delete a row once the mistake can't happen any more.

Lint and unit tests run on every push (`.github/workflows/ci.yml`).

## Enforced by code

| Rule | Source | Enforced by | Proof it fails on the real mistake |
|---|---|---|---|
| No coloured side-edge accent bar (`borderLeft: '3px solid …'`) | design-system rejected pattern #1; removed again in dc800e6 | Lint, `REPEAT_MISTAKE_RULES` in `eslint.config.js` | Flags all 5 bars in `Log.jsx` as of `dc800e6^` |
| No pill with a dot; status is plain coloured text | design_system memory; eb3d6ce, 3f8bcfa | Architecture: `Badge` has no `dot` prop (eb3d6ce). Lint: any circle 10px or smaller | Flags the dot in `Badge.jsx` at `eb3d6ce^` and in `ClientView.jsx` at `3f8bcfa^` (line 2305) |
| No emoji as icons; use `<Icon>` | design-system rejected pattern #4; dc800e6 | Lint, `REPEAT_MISTAKE_RULES` | Flags all 6 emoji in `Log.jsx` at `dc800e6^` |
| No em dash joining two clauses in UI copy (legal pages and tests exempt; a lone "—" for no data is fine) | anti-AI-writing feedback; 47 strings swept in eb3d6ce | Lint, `UI_COPY_RULES` | Flags the dashes in `CoachPaywall.jsx`, `CoachDashboard.jsx`, `ClientView.jsx` at `eb3d6ce^` |
| No raw hex colours or raw font sizes | design system | Lint, `TOKEN_RULES` | Already in place before this table |
| Phone mocks are a whole iPhone (island, home bar, 3 status icons), never a lone "9:41"; the brand is the real logo file | brand_logo_only memory | Tests: `FlowDemo`, `DuoFlow`, `InstallFlow`, `landingFeatures`, `installFlowLayers` | Already in place, but only for the landing mocks those tests cover |

## Docs only (a machine can't judge these)

| Rule | Source | Where it's written |
|---|---|---|
| Weight change is a grey arrow and amount, never red or green | weight_change_grey memory | docs/design-system.md, memory |
| Never a leaf, sprout or other stand-in for the Gardnr logo | brand_logo_only memory | memory; the `leaf` icon is legitimate on streaks, so it can't be banned outright |
| No auto-written interpretation sentences on coach data cards | no_interpretive_sentences memory | memory |
| The Today tab compares only with today's goals; trends belong on Progress | log_scope memory | memory |
| Text boxes keep their padding to every edge with the longest real copy; prefer `min-height` | design_process memory | memory, review checklist |
