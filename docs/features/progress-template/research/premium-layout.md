# Premium layout for a trends/progress page (research brief)

Date: 2026-12-12. Evidence note: primary sources (Apple HIG) are strong on glass, charts, segmented controls and type. Public write-ups of Oura/Whoop/Bevel/MacroFactor/Gentler Streak describe structure but give almost no numerals, spacing or tracking values (Whoop page 403'd; Gentler Streak page returned no body). Anything marked **(inference)** is my synthesis, not a sourced claim.

## 1. Header with no page title
- Oura's 2025 app collapses five tabs to three (Today / Vitals / My Health) and puts the Sleep/Readiness/Activity scores at the top of Today, then one rotating daily insight, "designed like the Top Stories page of a news app". The lead is content, not a title. [Oura](https://ouraring.com/blog/new-oura-app-experience/)
- Whoop's redesigned Home opens with three dials (Sleep, Recovery, Strain) as the first thing on screen, each with its own deep-dive page. [Whoop](https://www.whoop.com/us/en/thelocker/the-all-new-whoop-home-screen/) (via search summary; page not fetchable) and [the5krunner](https://the5krunner.com/2025/10/15/whoop-homescreen-gets-a-revamp/).
- Apple's Large Title collapses into a compact title on scroll, so a title is a navigation aid, not decoration. [HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography.md)
- Neither Oura nor Whoop's public pages describe avatar/bell placement. **Rules (inference):**
  1. The first card is the title: lead with the streak strip as the hero, with a small date or "This week" caption above it, not a heading.
  2. Bell and avatar sit as a small glass/neutral cluster in the top-right of the safe area, aligned to the first card's top edge, so they float over content as a control layer (see section 6). Keep them out of the card flow.
  3. Do not pair a title with a hero card that repeats it.

## 2. Hero / stat strip
Sourced guidance is thin; one fintech reference suggests a primary metric about 3-4x the supporting metric, weight 700, with weight preferred over size for hierarchy in dense UIs. [skill-wiki fintech number display](https://skill-wiki.github.io/atom/frontend-design/pattern-fintech-number-display), [Art of Styleframe](https://artofstyleframe.com/blog/typography-in-dashboards-data-dense-ui/) (single-vendor sources; weak).
Rules **(inference)**:
- One dominant numeral (current streak) at the display step; longest streak and days logged are visibly secondary, at about 1/2 to 1/3 the size. Do not give three equal numerals.
- Unit/label is small and secondary (smaller, lower contrast), baseline-aligned with the numeral, not centred to it.
- Labels: short, sentence case or small caps, consistent across the strip. Pick one and never mix.
- One icon at most (a flame/check on the hero), none on the secondary figures. Icons repeated on every stat read as a template.
- Tint a card only to carry meaning (the one active/hero state); a tinted strip of identical tiles reads as a rainbow dashboard. Oura tints parts of the app by biometric state, so colour is data. [9to5Google](https://9to5google.com/2025/10/20/oura-app-redesign/)
- MacroFactor's identity is described as "a progress ring and a number, everything else secondary" (competitor blog, opinion). [gainframe](https://gainframe.app/blog/macrofactor-review/) It also avoids red numbers and streak-shaming. [amyfoodjournal](https://amyfoodjournal.com/blog/macrofactor-review) Implication for streak copy: show the longest streak as a record, and never turn a broken streak red.

## 3. Card hierarchy and rhythm
- Whoop's move to a denser scrollable page was liked for showing more data but criticised as daunting for newcomers. [the5krunner 2023](https://the5krunner.com/2023/03/28/new-whoop-home-screen-looks-pretty-but-is-it-as-intuitive/) Oura moved away from a separate box per metric toward flow between categories. [AOL/Mashable summary](https://www.aol.com/articles/oura-ring-app-getting-redesign-175941544.html)
- Dashboard guidance: about 5-9 visualisations per view, whitespace to group, top band answers "are we good?" [Domo](https://domo.com/learn/article/top-10-dashboard-design-mistakes-and-what-to-do-about-them), [DataCamp](https://www.datacamp.com/tutorial/dashboard-design-tutorial). Bevel users ask for denser graph-in-card trend views over a bare tile grid. [Bevel feedback](https://feedback.bevel.health/feature-requests/p/compact-view-of-health-monitor)
Rules **(inference)**:
- Two card weights only: a hero/feature card (streak strip, weekly check-in) and a standard card (Trends, Photos, Heatmap). A third weight is a smell.
- One spacing rhythm: a single inter-card gap, a single card padding, one radius. Tighter gap inside a group, larger gap between groups (e.g. streak + check-in as one group; Trends, Photos, Heatmap below).
- Skip section headers when the card has its own title row; use a header only to separate groups.
- Order by decision value: this week status, then trends, then photos, then heatmap (solo only).

## 4. Typography
- Apple: SF Pro, Dynamic Type via predefined styles, Large Title regular at 31pt (xSmall) per the size table. [HIG](https://developer.apple.com/design/human-interface-guidelines/typography.md) Apple's tracking values were not verified; check the HIG tracking table directly.
- Tabular numerals (`font-variant-numeric: tabular-nums`) for any figure that changes or sits in a column, so values do not jitter across ranges. [data.europa.eu](https://data.europa.eu/apps/data-visualisation-guide/fonts-for-numbers), [DEV](https://dev.to/alanwest/tabular-numbers-in-css-font-variant-numeric-vs-monospace-hacks-25cn)
- Letter-spacing on large numerals: no source found. **(inference)** Tighten slightly at display sizes (about -0.02em), none at body size; verify by eye.
- **(inference)** Use few steps: display numeral, card title, row value, label/caption. Get contrast from weight (semibold numeral vs regular unit) and colour tier (primary vs secondary label), not extra sizes.

## 5. Charts and pills
- Apple: segments equal width, text or icons but not both, short labels. [HIG segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls.md) Apple also suggests a list/table when you only need to present data, not analyse it. [HIG charting](https://developer.apple.com/design/human-interface-guidelines/charting-data.md)
- **(inference)** W/M/Y as a 3-segment equal-width control with the selected state clear, placed at the card's top-right or full width under the title. Chart: one series, no gridline clutter, 2-3 axis labels, one highlighted latest/selected value readout, no legends or decoration. Rows collapsed show value + small delta/sparkline; expanding reveals the chart. Weight deltas stay grey per house rule.

## 6. Glass, tastefully
- Apple: Liquid Glass is the controls/navigation layer floating above content. "Don't use Liquid Glass in the content layer"; use standard materials there. Use effects sparingly. Regular variant for text-heavy components; clear only over rich media, with a ~35% dark dim if content is bright. Use vibrant colours on materials; avoid quaternary labels on thin/ultraThin. [HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md)
- Rules: glass on the bell/avatar cluster, sticky range control, the tab bar. Cards stay solid or standard-material surfaces. Never glass behind chart axes or small numerals. Provide opaque fallbacks for Reduce Transparency/Increase Contrast.

## 7. Five things that look cheap/templated
1. Every card the same size, weight, padding and tint (no hero). Sources only imply this via hierarchy guidance above; **(inference)** for the "cheap" label.
2. Icon on every row/stat plus coloured tile backgrounds per metric.
3. Numeral and unit the same size, or centre-aligned instead of baseline-aligned; proportional digits that shift when ranges change.
4. Red/green praise-and-scold colouring and auto-prose takeaways (MacroFactor deliberately avoids red/shaming). [amyfoodjournal](https://amyfoodjournal.com/blog/macrofactor-review)
5. Glass or blur on content cards, gradients on charts, 3D or ornamental chart effects. [Fusioncharts](https://www.fusioncharts.com/blog/10-dashboard-design-mistakes/), HIG above.

## Summary (10 lines)
1. No title: the streak hero card leads; add a small date caption only.
2. Bell/avatar float top-right as a small glass cluster, outside the card flow.
3. One dominant numeral; the other two stats clearly secondary.
4. Units small, secondary, baseline-aligned; labels one consistent case.
5. Two card weights (hero, standard), one gap, one padding, one radius.
6. Group related cards; headers only between groups, not per card.
7. Tabular numerals everywhere; contrast via weight and colour tier, few size steps.
8. Equal-width W/M/Y segmented control; minimal single-series charts, 2-3 labels.
9. Glass only for floating controls; content cards solid; keep a Reduce Transparency fallback.
10. Colour carries meaning only; no icons on every stat, no red streak-break, no auto prose.
