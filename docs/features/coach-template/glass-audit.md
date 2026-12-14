# Coach templates: glass audit (round 2, updated round 5, 2026-12-14)

Sources: `liquid-glass` (SKILL rules 1-16, design-rules.md, web.md) and `apple-design` §12 (materials). The rule that decides everything below: **Liquid Glass is the control and navigation layer that floats above content. Content uses standard materials. On the web that means a translucent fill with no blur** (LG rule 2, design-rules "Two materials", web.md §1). House rules still apply: B4 (glass cards on the ambient page, desktop top bar solid, sheets at a .90/.94 floor) and the island unchanged.

**Glass, done properly (web.md §2)**: 20px blur + 180% saturation; a tint that sets the legibility floor; a 1px edge with a brighter top (the specular edge); a soft shadow on floating chrome only; capsule or concentric corners; no glass on glass.

**Standard material (content)**: translucent fill, no blur, no specular edge, no shadow.

| Surface (frames) | Verdict | Deciding rule | What "proper" needs | Before | After |
|---|---|---|---|---|---|
| Island (all phone) | Glass | LG 11, tab bar floats | blur, tint, top edge, shadow, 21-in-25 concentric lens | Met | Unchanged |
| Bell (A, B, C, D1-2) | Glass, regular | Controls float (LG 1-2) | blur, tint, top edge, small shadow, 44 hit area | Fill and edge only, no blur or shadow: read as content | Full recipe + floating shadow. Round 5: genuine, because the header now floats over the thread (content passes under). 36 drawn in a 44 hit area (`::after`, as Progress) |
| Own avatar (title row) | Removed (round 3) | Profile is in the island | n/a | In the header | Gone from the phone header; desktop top bar keeps it |
| All reports chip (A, B, D1-2, D6) | Glass, regular | Navigation control in the floating header | as bell | Same look as the content chips | Full recipe, on its own line 12px under the name block (round 4). Round 5: sits in the scroll edge's fade, so it blurs real content |
| Show older messages / Show older reports | Not glass | Scrolls with content (web.md §1: never on anything that scrolls) | standard chip fill | Met | Kept as a flat content chip, now visibly different from the glass chip |
| Header scroll edge (A, B, D1-2; round 5) | Not glass: the bar's edge effect | LG scroll edge effect instead of a solid bar | blur + fade only where content passes under; invisible at rest | Thread had its own always-on top mask (dimmed the first item) | The header's `::before` blurs 12px (no saturate), its `::after` repaints the ambient as the fade: 100% to the header top, 85% under the name, 0 at 8px below the header. Thread mask removed |
| Day labels, receipt, status line | Not glass | Text on content | text-dim, ≥4.5:1 on the backdrop | Met | Receipt gets 4px of air under the bubble |
| Coach bubble | Not glass: standard material | LG 2: no glass in the content layer | translucent neutral fill, no top edge | Glass-card fill **with** the specular top edge, same as a card or chip | Neutral fill (dark .72 / light .82), hairline only, shape below |
| Client bubble | Not glass: solid accent | apple-design §12: colour on a solid layer. Messages convention: sent = accent | white text ≥4.5:1 | 12% green tint over frost | Round 5: the ONE opaque "sent / commit" green (`--commit-fill`, shared with Send and the primary button): 5.0:1 dark, 7.1:1 light. A real 1px edge in its own colour for forced colours |
| Report card, photo request card (A, B, D) | Not glass: standard material | content | as coach bubble, same family | Specular edge like a glass control | Same fill and shape family as the coach bubble (radius 18) |
| Photo consent checkbox + Send answer (B) | Not glass | Controls inside content: no glass on content | a 44 checkbox row + muted Button md 44 | Allow / Don't allow, 30 tall | Round 5 (founder): one checkbox (unchecked by default) + one equal-weight "Send answer". Checked box = the commit green |
| Composer field (A, B) | Glass, regular | Input bar floats over the thread (Messages) | blur, .72 tint, top edge, floating shadow, capsule | No top edge, no shadow | Top edge + floating shadow. Round 5: text 16px (iOS zoom guard); grows 22 per line to the 140 cap (A13) |
| Send | Glass, prominent | LG 7: tint the one primary action | accent, white label, top edge | No top edge | Round 5: the commit green, opaque (nothing to blur through it). Disabled = an OPAQUE muted fill (arch F4: no ghosting). Sending = spinner + label, no 0.6 fade |
| Desktop composer (D4-D6) | Glass, regular | same component | as phone, sitting in the flow | Met | Gets the top edge, no floating shadow |
| Pushed-panel back + title (C) | Not glass | Scrolls with the page. A capsule Back with text is an LG anti-pattern | tinted text button, 44 high | Met | Unchanged, keeps the shipped "Coach" / "Reports" label |
| Reports list groups, empty cards (C) | Not glass: standard material | content | B4 card: fill + top-lit edge (house rule) | Met | Unchanged (B4 card edge is a founder decision) |
| Reader paper (C, D) | Not glass | Long-form content needs a flat, near-opaque ground | .94 fill, no blur | Met | Unchanged |
| Bell sheet (D1-2), modal sheets (D3, D6) | Glass, regular, near-opaque | Sheets: inset half sheet, more opaque when full | .90 / .94 fill, blur, top edge, shadow, 24 corners, dim scrim | Met | Unchanged. Rows inside stay flat (no glass on glass) |
| Desktop rail (D4-D5) | Glass | Sidebars float in the glass layer. Larger reads more opaque | blur, tint, edge | Met | Unchanged |
| Pane back (D5) | Not glass | Scrolls with content; a capsule Back with text is an LG anti-pattern | tinted text link, 44 high | Glass pill | Section D: plain text link (round 5); removed from the kit's glass list |
| Desktop top bar (D) | Not glass: solid | House rule B4 (desktop top bar stays solid) beats LG 12 | solid surface, hairline | Met | Unchanged, deliberately |

Open for the founder (needs your OK):

- Bubbles and thread cards use radius 18, with 6 on joined corners. That breaks the design system's three-radius rule (8 / 999 / 50%). It is the Messages shape, and 18 sits concentric with the 22 composer capsule.
- The 22 composer radius from round 1 is still in.

## Round 5 additions

- **Run corners from data, not selectors.** `bubble-join-prev` / `bubble-join-next` come from `threadRows`' joins (arch F5), so a "Read" line inside a run keeps the corners right and iOS 15.0 (no `:has()`) draws them. The old `:has()` rules and `.a-bubble-cut` (a leftover from glass bubbles) are gone.
- **Reduce Transparency / Increase Contrast (A14).** The app's switch drops the glass material: no ambient layer, solid page. Header edge = the solid page colour, no blur. Bell, chips, message box: `--color-surface` + strong border. Coach bubble and report card: `--color-surface-2` + strong border. Client bubble and Send: already opaque. Island: opaque surface, flat lens (#173b24 / #d0f1dc), as `index.css` ships for `data-transparency="reduced"`.
- **Coach avatar** in the header: initials on a green tint over the header tint (.72), 5.0:1 in both modes (was 3.64 / 4.11 on the backdrop).
- **Founder: glass on the Coach tab for clients only.** The coach's pages stay solid.
- Radii 18 / 6 / 22: still undecided (founder, round 5). Drawn as before.
