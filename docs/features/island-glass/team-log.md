# Island glass: team log

## 2026-12-13 · PM

- Reviewed `design-spec.md` once and wrote `spec.md` (ACs and required changes). Verdict: approve with changes. Every change stays within look and motion.

## Open questions

**Q1 (PM → designer, founder decides) · Selector shape: A or B.** The designer recommends B. The PM leans A. B is the bigger visible change and the truer iOS 26 read. It also adds a likely new contrast failure (active label on a green lens in dark glass, so a probable new `--glass-island-active` token), extra QA rows and two design-system rule edits. None of that moves client compliance or coach activation. If the founder's ask means "make it look like iOS 26", B is the right call. If it means "fix and polish", A is.
Recommended: A. B is fine if the founder wants the iOS 26 look.

**Q2 (designer → founder) · Glide stretch.** Recommended: no. Agrees with the designer.

**Q3 (designer → founder) · Minimize-on-scroll stays out.** Recommended: yes, it stays out. It changes behaviour, and the founder's rule is look only. It goes to the backlog as a note.

**Q4 (PM → founder) · Sequencing.** Island-glass builds on `feat/today-glass-upgrade`, which has not gone live. Recommended: one go-live decision covers both, or today-glass-upgrade goes live first.

## 2026-12-13 · engineer

- Built option B + stretch per founder (Q1 B, Q2 yes, Q3 out) with the PM's required changes. C8 triggered and applied (dark .30). `--glass-island-active` added in both glass themes (measured 4.15 dark / 4.49 light before). Details and deviations: `build-notes.md`.

**Q5 (engineer → designer) · Light glass ghosting.** On a populated day the light island at `--glass-island-bg` .22 shows meal text through it ("Salmon, potatoes and gre…", "42g P · 55g C"; `island-build/sheet-states.png` row 1, `sheet-rest-375.png` row 2). Labels still measure ≥4.95, so no AC fails, and C8 scoped the change to dark, so I left light alone. Proposal: designer judges whether light needs the same treatment (e.g. .22 → .34, then re-measure per B4). Evidence, not a blocker.

## 2026-12-13 · designer (QA)

- Design review written (`design-review.md`): PASS WITH FIXES. Q5 resolved: light `--glass-island-bg` .22 → .34, applied (4.48 → 4.87 at 320, measured with real GPU blur). The ghosting in the build screenshots is a headless-Chromium artefact (no blur drawn); dark .30 and `--glass-island-active` still stand on contrast.

**Q6 (designer → founder, engineer applies) · Stretch timing.** At "peak at 40% of the glide" the lens has already travelled 92% under `--ease-glide`, so it swells after it lands (a wobble). Proposal: keyframes 0% 1 · 18% 1.10 · 60% 1 · 100% 1, so the stretch happens mid-travel and settles before landing (`island-qa/sh-stretch-sbs.png`). The amount (1.10) and duration (380ms) are unchanged.

## 2026-12-13 · engineer (C9)

- Built the tinted glass lens (§9). Dark lens tint dropped to the §9.5 floor (.16 / .22) after the held label measured 4.31:1. Every steady state now passes (worst 4.84 active held, dark glass, 320).

**Q7 (engineer → designer, PM) · Stretch-peak frame in dark.** At t ≈ 70ms the arriving label is mid cross-fade (C4), so it measures 4.36 to 4.49 against the lens at 320/375. The final ink on those same pixels is 4.95+. The tint fallback is exhausted. The remaining lever is C4: the arriving colour could land faster, e.g. 200ms instead of 300ms on `--ease-glide`. That would undo part of "colour arrives with the lens". Proposal: accept it as a transient frame (not a steady state), or the designer picks a C4 retime. I have not changed it.
  - *2026-12-13, engineer (fix round 1):* built the design-craft review's call (B-3): the stretch is shape only and the glass keeps its colour in travel; C4 timing unchanged. Worst label p10 over the glide in dark is now 4.53 / 4.86 / 4.90 arriving and 4.87 / 4.81 / 4.94 leaving at 320 / 375 / 430 (was 4.13 and 4.14). No frame is under 4.5. Designer/PM: close Q7 if you agree (build-notes, Fix round 1).
  - *2026-12-13, PM (sign-off):* **Q7 closed.** The shape-only stretch is accepted. The founder's 1.10 / 18% / 60% / 380ms stretch and C4 timing are unchanged. R1 re-measured p10 ≥4.5 in every frame. Single-pixel dips where the moving rim crosses a glyph are accepted as transit and go in the founder's device pass. Also decided: D-1/C-5 (no callout, selection or drag on the bar) is in scope as a bug fix; the A-1 skip is accepted. See `signoff.md`.

## 2026-12-13 · PM (sign-off)

- `signoff.md` written: APPROVE WITH NOTES. All 18 ACs and the C9 §9 checks pass (AC 8 N/A under B). Real-iPhone checks are listed for the founder's single pass. Founder questions: B-9 (pin shape, recommend keeping 8px for now) and Q4 (one go-live with today-glass-upgrade, recommended). Designer owes the §9.2/§9.4 dark-tint doc drift and B-8. Architect owes C-9 before the App Store build.
