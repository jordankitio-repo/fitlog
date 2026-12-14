# Coach templates: glass audit (round 2, 2026-12-14)

Sources: `liquid-glass` (SKILL rules 1-16, design-rules.md, web.md) and `apple-design` §12 (materials). The rule that decides everything below: **Liquid Glass is the control and navigation layer that floats above content. Content uses standard materials. On the web that means a translucent fill with no blur** (LG rule 2, design-rules "Two materials", web.md §1). House rules still apply: B4 (glass cards on the ambient page, desktop top bar solid, sheets at a .90/.94 floor) and the island unchanged.

**Glass, done properly (web.md §2)**: 20px blur + 180% saturation; a tint that sets the legibility floor; a 1px edge with a brighter top (the specular edge); a soft shadow on floating chrome only; capsule or concentric corners; no glass on glass.

**Standard material (content)**: translucent fill, no blur, no specular edge, no shadow.

| Surface (frames) | Verdict | Deciding rule | What "proper" needs | Before | After |
|---|---|---|---|---|---|
| Island (all phone) | Glass | LG 11, tab bar floats | blur, tint, top edge, shadow, 21-in-25 concentric lens | Met | Unchanged |
| Bell (A, B, C, D1-2) | Glass, regular | Controls float (LG 1-2) | blur, tint, top edge, small shadow | Fill and edge only, no blur or shadow: read as content | Full recipe + floating shadow |
| Own avatar (title row) | Not glass | An image, not a bar control | Photo or initials with a thin ring | Met | Unchanged |
| All reports chip (A, B, D1-2, D6) | Glass, regular | Navigation control in a fixed header | as bell | Same look as the content chips | Full recipe. 12px of air under the bell and avatar (founder item 1) |
| Show older messages / Show older reports | Not glass | Scrolls with content (web.md §1: never on anything that scrolls) | standard chip fill | Met | Kept as a flat content chip, now visibly different from the glass chip |
| Day labels, receipt, status line | Not glass | Text on content | text-dim, ≥4.5:1 on the backdrop | Met | Receipt gets 4px of air under the bubble |
| Coach bubble | Not glass: standard material | LG 2: no glass in the content layer | translucent neutral fill, no top edge | Glass-card fill **with** the specular top edge, same as a card or chip | Neutral fill (dark .72 / light .82), hairline only, shape below |
| Client bubble | Not glass: solid accent | apple-design §12: colour on a solid layer, never on the translucent foreground. Messages convention: sent = accent | white text ≥4.5:1 | 12% green tint over frost, same weight as the coach's bubble | Primary fill at 92%, white text (5.0:1 dark, 6.2:1 light worst case) |
| Report card, photo request card (A, B, D) | Not glass: standard material | content | as coach bubble, same family | Specular edge like a glass control | Same fill and shape family as the coach bubble (radius 18) |
| Allow / Don't allow (B) | Not glass | Controls inside content: no glass on content | Button primary/muted, ≤2 prominent per view | Met | Unchanged |
| Composer field (A, B) | Glass, regular | Input bar floats over the thread (Messages) | blur, .72 tint, top edge, floating shadow, capsule | No top edge, no shadow | Top edge + floating shadow |
| Send | Glass, prominent | LG 7: tint the background of the one primary action | accent glass, white label, top edge | No top edge | Top edge. Disabled = regular glass with a muted label |
| Desktop composer (D4-D6) | Glass, regular | same component | as phone, sitting in the flow | Met | Gets the top edge, no floating shadow |
| Pushed-panel back + title (C) | Not glass | Scrolls with the page. A capsule Back with text is an LG anti-pattern | tinted text button, 44 high | Met | Unchanged, keeps the shipped "Coach" / "Reports" label |
| Reports list groups, empty cards (C) | Not glass: standard material | content | B4 card: fill + top-lit edge (house rule) | Met | Unchanged (B4 card edge is a founder decision) |
| Reader paper (C, D) | Not glass | Long-form content needs a flat, near-opaque ground | .94 fill, no blur | Met | Unchanged |
| Bell sheet (D1-2), modal sheets (D3, D6) | Glass, regular, near-opaque | Sheets: inset half sheet, more opaque when full | .90 / .94 fill, blur, top edge, shadow, 24 corners, dim scrim | Met | Unchanged. Rows inside stay flat (no glass on glass) |
| Desktop rail (D4-D5) | Glass | Sidebars float in the glass layer. Larger reads more opaque | blur, tint, edge | Met | Unchanged |
| Pane back pill (D5) | Glass, regular | Navigation control | as bell | Fill + edge only | Full recipe |
| Desktop top bar (D) | Not glass: solid | House rule B4 (desktop top bar stays solid) beats LG 12 | solid surface, hairline | Met | Unchanged, deliberately |

Open for the founder (needs your OK):

- Bubbles and thread cards use radius 18, with 6 on joined corners. That breaks the design system's three-radius rule (8 / 999 / 50%). It is the Messages shape, and 18 sits concentric with the 22 composer capsule.
- The 22 composer radius from round 1 is still in.
