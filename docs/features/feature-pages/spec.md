# Public feature pages (spec)

Rev 4 · 2026-12-04 · PM (rev 4 raises AC 29's CSS budget to 4.5 KB at round-2 sign-off; rev 2 folds in the rulings in team-log.md "PM rulings, round 2"; rev 3 amends AC 29 and AC 34 at sign-off, see signoff.md). Job #9, branch `feat/feature-pages` (built on `feat/landing-features-menu`, job #8, which is not merged yet). Status: in build.

Read before writing: `docs/strategy/kahunas-review.md` "## Founder answers"; `docs/features/landing-features-menu/{spec,ux,copy,design-review,build-notes}.md`; the reference frames (founder's capture of a competitor's check-ins feature page; never named on our pages); and the code behind each claim, cited inline. Skills used: `grilling` (run on this draft; what it could not settle from code is in `team-log.md` "Open questions" with a recommended answer). `competitor-profiling` not needed: nothing on these pages compares or names a competitor.

## 1. Problem

The founder sends coaches a link in an Instagram DM, and a coach who searches Google for "nutrition coach check-in app" or "client compliance tracking" has nothing of ours to land on. Today the only target is the landing page, which covers everything at once. A coach who cares about one job (catching quiet clients, reviewing check-ins, writing weekly reports, moving their roster) has to scroll past the rest to find it, and Google has one URL with one title to rank.

One page per job gives the DM a precise link ("this is the check-in part") and gives search four URLs with their own titles. Each page shows the job end to end in one animation: the client does something on their phone, and the coach's desktop shows what it turns into.

## 2. Who it is for

- **Coach from an IG DM.** On a phone, opened from Instagram's in-app browser, often mid-scroll. Needs the outcome in the headline, proof in the first screen, and Start free within one thumb-scroll. Most of our traffic.
- **Coach from Google.** On desktop or phone, searching for a job, not a brand. Needs a title and description that match the job and a page that answers "does it do this, and how" in under a minute.

Product lens: this is a "find and start with Gardnr" job (distribution, the company's only real constraint), and each page is about a compliance loop (spot, see why, act) or switching. It earns its place only if it is small, true and fast.

## 3. Success measure (no new tracking)

Uses what already exists: Vercel Analytics on marketing paths (`Landing.jsx:100-112`, `:399`), the existing `cta_click` event with its existing `location` property (`Landing.jsx:422`), `signup_started` (`Login.jsx:36-40`), and coach rows in `profiles`. No new vendor, no new event name, no new table.

- **Leading (4 weeks after go-live):** each page gets visits in Vercel Analytics, with Instagram and Google among its referrers; all four URLs are indexed (checked with a `site:gardnr.fit/features` search, or Search Console if the founder has it).
- **Primary:** `cta_click` with `location: "feature-<slug>"` is non-zero for at least two of the four pages, and weekly `signup_started` does not fall after go-live.
- **Kill signal:** after 6 weeks, a page with no visits beyond the founder's own sends is a candidate to fold back into the landing. Judged by the founder; nothing is removed automatically.

Attribution is weak (IG in-app browsers often drop referrers). That is acceptable for four static pages; we are not building attribution for this.

## 4. Smallest version that solves it

Four pages at `/features/<slug>`, all on the same template:

1. **Header**: the landing's nav, footer and always-dark theme, unchanged. The Features menu is the same component.
2. **Hero**: an outcome headline (not the feature's name), one line on how it works, the Start free CTA (`/login?mode=signup&role=coach`, same as the landing, `landingContent.js:345`), and a small "Sample data" tag near the animation.
3. **One two-sided animation**: the client's phone on the left does something, a connector line draws, the coach's desktop on the right shows the result. Three steps plus a result, looping, built on job #8's step engine (`flowEngine.js`), in-view autoplay, tap-the-device-to-pause control, reduced-motion final state and motion guard tests (`FlowDemo.jsx`, `FlowDemo.test.jsx`). Similar to the reference, not identical: our tokens, our mocks, our strings.
4. **How it works**: three short numbered steps (the same three the animation acts out), text only.
5. **More features**: links to the other three pages, plus "See everything" to `/#features`.
6. **Closing CTA**: Start free, once more.

### The four pages

| Slug | Phone (client) | Desktop (coach) result | Code it rests on |
|---|---|---|---|
| `who-needs-you-today` | Today: she logs on Day 1, then nothing as days pass (Day 1, 2 days later, 4 days later) | The client's roster status goes from green "Logged today" to yellow "2 days no log" to red "4 days no log"; her row moves 5 → 2 (top of the yellows) then 2 → 1 (above an existing red who logs daily) | `attentionLevel.js:66-70` (2-3 days yellow, 4+ red), `:57` (tone rank), `CoachDashboard.jsx:158` (Attention is the default sort), `:561-573` (within a tone, longest silence first) |
| `check-ins` | The weekly check-in form filled and "Submit check-in" | The check-in arrives in "Check-ins to review" with that week's numbers beside the answers; then Compare shows it next to the previous check-in | `Dashboard.jsx:684,1478` (client submit), `CheckinQueue.jsx:158` (queue), `CheckinWeek.jsx:3-7` (the week's numbers on the check-in), `ClientView.jsx:4034` + `CheckinCompare.jsx:11-14` (Compare, two check-ins side by side) |
| `weekly-report` | A week of logs: meals, weigh-in, steps, a workout | The coach opens Weekly report, a draft appears, the coach edits the subject and text, "Send to client", toast "Report sent to client." | `ClientView.jsx:117-125` ("Draft to review, then send"), `:1690-1730` (draft built from the week's meals, weight, cardio, steps, check-in), `:3276-3300` (subject + text editable), `:3309` ("Send to client"), `:1798` (toast) |
| `switch` | The client opens the invite and accepts (name + one button) | The coach's pasted list shows "Invites sent", then the client appears on the roster with the coach's targets set, status grey "Joined ..." (grace) | `InviteListSheet.jsx:149-237`, `client_migration.sql:4-5` (`accept_invitation` writes the plan as targets), `Join.jsx:11-20` (accept, no password), `firstWeek.js:13-25` + `attentionLevel.js:62` (48h grace, grey, not graded) |

### Features menu

The four matching items link to their pages: Who needs you today → `/features/who-needs-you-today`, Check-ins → `/features/check-ins`, Weekly report → `/features/weekly-report`, Invite your whole list → `/features/switch`. The other five keep their landing anchors; on a feature page those become `/#<anchor>` so they still land on the landing section.

## 5. Out of scope (cut, and why)

- **A `/features` hub page.** Four pages do not need an index; the menu, the cross links and the sitemap cover it. Revisit at 8+ pages.
- **Pages for the other five menu items** (Daily grading, Progress and trends, Nudges, Call prep, Bring their history) and Suggested meals (still gated by meal-plans launch.md §0). Start with four, watch §3.
- **Per-page FAQ, testimonials, logos, "trusted by" counts.** We have no coach count or quotes to show honestly yet.
- **New structured data types** (FAQPage, BreadcrumbList per page). Title, description, canonical and OG tags are the job. The site-wide `SoftwareApplication` JSON-LD stays, minus its price (AC 25).
- **Server-side rendering or prerendering the body.** Only the head is per-page in the served HTML; the body renders client-side like the rest of the SPA. Google renders JS; the meta is what previews and search snippets need.
- **Per-page OG images.** Reuse `og.png`.
- **Any in-app screen, `docs/features/BACKLOG.md`, Supabase, edge functions.** Untouched.
- **A light theme.** The landing is always-dark; these pages are too.

## 6. Rulings already made (from code; detail in team-log.md)

1. **"Turns red" means the status text.** Status is plain coloured text, never a filled row, pill or dot (design system). The row moves up; its status word turns red.
2. **Days pass; nothing is "live".** The roster is computed on load, with no realtime feed (`CoachDashboard.jsx` has no subscription). The animation compresses days with a visible day label. No copy says live, instant, real time or push.
3. **Check-ins: no "next to last week's answers" in the queue.** The queue shows the check-in with the week's numbers; the side-by-side with the previous check-in is Compare on the client record. The animation shows both beats; copy says "compare it with the last one". Founder may overrule (team-log Q1).
4. **Weekly report is drafted when the coach asks.** The coach opens Weekly report; the draft is written then (by AI, `weekly-report/index.ts` calls the model). Copy must not say it is written automatically or arrives on its own. Copy must not say "AI writes your reports"; the coach edits and sends. Any email to the client is conditional (notify-report uses `wantsEmail`), so no copy says the client always gets an email.
5. **Switch: no "graded".** The client arrives with the coach's targets set; the first 48h are grace (grey, not graded). Same as job #8 ruling 6.
6. **The connector draws on crossings only** (designer's reading of AC 6, accepted). On who-needs, the "days pass" steps do not draw it.
7. **The roster in the who-needs mock sorts exactly as the code would.** Within a tone the roster puts the longest silence first (`CoachDashboard.jsx:561-573`), so the sample roster needs one existing red client who logs daily for Gia to "move up" twice. Sample in team-log round 2.
8. **"Free in early access" stays** in meta descriptions and the closing note, matching the live landing (`landingContent.js:81,119`); "No card" is cut (AC 12). When billing turns on, these strings change with the landing's (go-live checklist).

## 7. Acceptance criteria

Each is yes/no. Evidence = file:line, test name, a command's output, or a screenshot under `docs/features/feature-pages/screenshots/` named `<slug>-<state>-<width>.png` (states: `mid`, `result`, `reduced`).

### Pages and routes
1. `/features/who-needs-you-today`, `/features/check-ins`, `/features/weekly-report` and `/features/switch` each render their page, signed out and signed in (routes exist in both route trees in `App.jsx`; a signed-in coach opening a DM link sees the page, not a redirect).
2. An unknown `/features/<anything>` falls through to the existing catch-all (redirect to `/`), and does not render a blank template.
3. Each page has, in order: the landing nav, a hero with one `<h1>` (an outcome, not the feature's name) and one line on how it works and a Start free link to `/login?mode=signup&role=coach`, the two-sided animation, a "How it works" section with three numbered steps, links to the other three pages, a closing Start free, and the landing footer.
4. The Features menu items Who needs you today, Check-ins, Weekly report and Invite your whole list link to their `/features/<slug>` page; the other five keep their anchors, which resolve to the landing section from any page (as `/#<anchor>` off the landing). A test asserts every menu href resolves.
5. Each page's "other pages" links name and link the other three pages (never itself), plus a link to `/#features`.

### Animation (two-sided)
6. Each page has one animation: a phone mock (client) and a desktop mock (coach) joined by a connector that draws on each crossing (something one side did reaching the other, per ux.md §3), and stays drawn at the result. Three steps plus a result, looping (10-13s per loop).
7. It reuses job #8's engine and behaviour: starts only when >= 35% in view, pauses off screen and when the tab is hidden, tap or click the device to pause and play (`role="button"`, accessible name "Pause animation"/"Play animation", Enter/Space), a visitor's pause holds across scrolling out and back. The existing `FlowDemo` motion guard tests run against all four flows and pass.
8. Frames match §4's table and §6's rulings: who-needs-you shows a day label and the status going green → yellow → red with the row moving 5 → 2 → 1, in the order `CoachDashboard.jsx:561-573` would sort that sample roster; check-ins shows a form whose required field ("Any obstacles or challenges?", `Dashboard.jsx:638,1456`) is filled before Submit, then the queue, then Compare; weekly-report shows draft → edit (a text box, as in edit mode) → "Send to client" → "Report sent to client." and the client's Reports row "Unread"; switch shows accept, then the roster row with targets and a grey "Joined" status, no grade colour.
9. Every string inside a mock is copied from app source (a `// source: file:line` comment in the page's mock data) or is sample data (names, numbers). The mocks carry a "Sample data" tag. Status is plain coloured text; weight change is a grey arrow and amount; no interpretive sentence in a data card.
10. At >= 1024px phone and desktop sit side by side with a horizontal connector. Below 1024px they stack (phone, then the desktop) with a vertical connector, and the desktop mock is scaled or cropped so its key text is readable (no text below 10px rendered) and nothing scrolls sideways.

### Claims and copy
11. Every claim on the four pages has a verified-claims entry (in the `landingContent.js` comment style: claim → file:line) for its page.
12. No copy on these pages mentions a price, trial, card, paid tier, "no app store", offline, push notifications, live/real-time/instant, Suggested meals or meal plans, or names any competitor (grep on the new copy and on each built HTML file).
13. No em dash (U+2014) in any new UI string or in the per-page title/description/OG strings.
14. The weekly-report page never says the report is written automatically or that the client always gets an email. The switch page never says "graded" or that a client accepts "with one tap". The who-needs page never says a client moves "to the top" as a general rule. The check-ins page never says the queue shows last week's answers side by side.
15. Headlines are outcomes, not feature names (marketing owns the words; PM checks each against this AC in sign-off).

### SEO in the served HTML
16. `npm run build` produces `dist/features/<slug>/index.html` (or an equivalent file the architect names) for all four slugs.
17. Each built file contains, in the raw HTML before any JS runs: a unique `<title>`; a unique `<meta name="description">` of 70-160 characters; `<link rel="canonical" href="https://www.gardnr.fit/features/<slug>">`; `og:title`, `og:description`, `og:url` (same URL as canonical), and the matching `twitter:` title/description. No `__LANDING_` placeholder survives. Verified by grepping the four files (output pasted in build-notes.md).
18. The built `dist/index.html` (landing) is unchanged apart from AC 25.
19. On Vercel, a request for `/features/<slug>` is served that page's HTML, not the landing's `index.html`: `vercel.json` routing makes it so, explained in design.md, and nothing in `vercel.json` changes the existing redirect, CSP or headers. (Final proof is a `curl` of the preview deploy at go-live; the founder runs it.)
20. Client-side navigation to a feature page (from the menu) updates `document.title` and the meta description to that page's values; navigating back to `/` restores the landing's.
21. `public/sitemap.xml` lists the four URLs; robots.txt still allows them.
22. Each page's analytics stays marketing-only: the four paths are added to the allowlist (`Landing.jsx:100`) and pageviews record the page's own path, not `/`. Start free clicks send the existing `cta_click` with `location: "feature-<slug>"`. No new event names, no new vendor.
23. The PWA service worker does not break a fresh visit: a first-time visitor (no SW) gets the per-page HTML. Returning visitors with the SW may get the shell; AC 20 keeps their title right. Architect states the chosen handling in design.md.

### Price in structured data
24. (Kept separate from 25 for clarity.) No built HTML file under `dist/` contains a price, `priceCurrency` or `Offer`.
25. The `offers` block is removed from the `SoftwareApplication` JSON-LD in `vite.config.js:24` (billing is off; this was flagged in job #8 and these pages would copy it four more times).

### Accessibility
26. One `<h1>` per page; headings in order; landmarks (`nav`, `main`, `footer`). The animation's mock contents are `aria-hidden`; each animation has one visually hidden summary (<= 300 chars) and its step list is an `<ol>` with `aria-current="step"` on the active step.
27. All links and controls are keyboard reachable with a visible focus ring; text contrast >= 4.5:1 (3:1 for large text) on the dark background; every control >= 44px tall at 390.

### Reduced motion
28. Under `prefers-reduced-motion: reduce`: nothing animates or autoplays, all steps show done, both devices show the result frame, the connector is drawn, and the device is not a control (no role, not focusable). Screenshots at 1512 and 390 for each page.

### Performance
29. Feature pages are a lazily loaded chunk: the landing's entry JS grows by <= 1.5 KB gzip vs `feat/landing-features-menu`; the feature pages' own chunk(s) total <= 12 KB gzip; added CSS <= 4.5 KB gzip (rev 4; was 4 KB, then 4.4 KB; loads on feature pages only). Recorded in build-notes.md against both `feat/landing-features-menu` and `main`.
30. Only `opacity` and `transform` animate; one `setTimeout` per flow at a time, cleared on unmount; no `setInterval`, no rAF loop; no new dependency, image, video, GIF or font.
31. CLS 0.00 on each page at 1512 and 390 (Playwright `layout-shift` entries over a full loop). Lighthouse mobile Performance on each page within 2 points of `main`'s landing on the same machine; if the sandbox refuses Lighthouse again, it is a founder-run item (job #8 ruling, option b) on the go-live checklist.

### Phone width
32. At 375 and 390: 16px side gutters; `scrollWidth == clientWidth` on each page, with the menu open and closed and with the animation on screen; the hero headline, how-it-works line and Start free are visible within the first 1.5 screens.

### Evidence and housekeeping
33. Screenshots exist for each of the four pages: `mid` and `result` at 1512 and 390, and `reduced` at 1512 and 390 (24 files minimum), taken on `npm run build` + `vite preview --port 5311`; the preview is stopped afterwards.
34. Changed paths are only: `src/pages/` (Landing, landingContent, landing.css, new feature page files), `src/components/landing/**`, `src/App.jsx` (routes only), `vite.config.js` (metadata/HTML generation and AC 25 only), `index.html` (head placeholders only, rev 3), `vercel.json` (routing only), `public/sitemap.xml`, their tests, and this feature folder. No in-app screen, no `BACKLOG.md`, no `supabase/`.
35. `npm run build` and `npm test -- --run` pass.
