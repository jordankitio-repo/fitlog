# Web app page (ux)

Rev 1 · 2026-12-05 · Designer. Job #10, branch `feat/web-app-page` (worktree `/Users/jordankitio/fitlog-web-app-page`, from `main` 79eaef7). Page `/features/web-app`.

Inputs read: `spec.md` rev 1 (AC numbers below are the spec's), `team-log.md`, `copy.md` rev 1, `docs/design-system.md` (in full, via `gardnr-design`), `docs/features/feature-pages/ux.md` (the template this page joins), the reference frames (step list "Your link · Share · Add to Home Screen · Add" beside a phone acting each step, a thin line to a second phone on its Home Screen), and the code behind every frame: `FeaturePage.jsx`, `DuoFlow.jsx`, `useFlowPlayer.js`, `flowEngine.js:17-41`, `mockKit.jsx` / `mockKit.css` (the iPhone, Safari bar, lock-screen wallpaper), `featureFrames.jsx:404-450` (the approved switch page's Safari frame), `Login.jsx:233-447`, `App.jsx:210-240`, `vite.config.js:111-123`, `setupGuideCopy.js`, `landingContent.js:374-452`, `icons.jsx`.

Skills: `gardnr-design` (loaded; wins inside every mock). `frontend-design` / `hallmark` not applied: this page extends the existing `.lp` landing system and starts nothing new. `frontend-a11y` checks are written into §7 and run again at design review.

Founder rules, in every frame and section:
- Status is plain coloured text, never a pill or a dot. (This page shows no status; none is added.)
- No interpretive sentence inside a data card. (No data cards here.)
- Weight change grey arrow + amount. (No weight shown.)
- Fixed sizes: stage, both iPhones, connector, step list and caption box never resize with content or step.
- The real logo only (`/logo-icon.svg` via mockKit `Logo`, `/apple-touch-icon.png` for the Home Screen icon). Never a leaf.
- A phone is a whole iPhone (mockKit `IPhone`: status bar with time, signal, Wi-Fi, battery; Dynamic Island; home indicator). Never a lone 9:41.
- No em dash, no offline / push / app store / price / trial / card / live / real time / instant, no competitor name.

Words are marketing's (`copy.md`). This doc owns placement, length limits and frames. Disagreements are dated in `team-log.md`.

---

## 0. What ships

| Part | Where | Notes |
|---|---|---|
| Page | `/features/web-app` on `FeaturePage.jsx` | same `.lp` nav and footer, always dark |
| Install demo ("install flow") | a side-list variant of `DuoFlow` (architect: prop or sibling component, design.md) | `useFlowPlayer` unchanged; two `IPhone`s; step list LEFT of the phones at >= 1024 |
| Install steps | new section `#install` | text, three blocks; iPhone/Android strings imported from `setupGuideCopy.js` |
| Four facts | new section | text + one line icon each |
| Menu item | `featureMenu` Switch group, last | icon `phone` (new glyph, §6) |
| Glyphs | `icons.jsx` + `phone`, `monitor`, `refresh`, `contrast` | Feather paths (about 0.3 KB gz together); `contrast` is ThemeToggle's System glyph (`ThemeToggle.jsx:14`) |

No new image (the Home Screen icon is `public/apple-touch-icon.png`, 180 px, already shipped), font, video, colour token, dependency or in-app change.

---

## 1. Flows, per reader

**Coach** (from an IG DM or search, desktop or phone). Entry: the page top. Reads the h1 ("your clients get Gardnr on their phone from one link"), watches the demo once (about 13 s), skims "One app for you and your clients", sees the Computer block. **Done moment:** taps Start free (hero, nav or end). Secondary done: copies the URL to send clients.

**Client** (sent `gardnr.fit/features/web-app` by their coach, on a phone). Entry: the page top on a 375-430 px screen. Sees the h1 is about a coach, then the text link right under Start free: "Sent here by your coach? See the steps." Taps it, lands on `#install` with focus on its h2. Reads the iPhone or Android block. **Done moment:** they have the steps and leave to Safari/Chrome. The client path never touches signup (AC 16).

**Returning visitor.** No state is stored; the page renders the same. The demo restarts from step 1 when it scrolls into view.

---

## 2. Page order and size budget

```
NAV (landing's, sticky)                                   60 desktop / ~107 phone
HERO   eyebrow · H1 · subhead · Start free · note · client link     section 1
STAGE  step list | Safari iPhone ── connector ── Home Screen iPhone  same section
INSTALL  H2 · intro · iPhone | Android | Computer          section 2, id="install"
FACTS    H2 · four facts, 2 x 2                           section 3
MORE     H2 · four pages · See everything                 section 4 (band)
FINAL    H2 · Start free · note                           section 5
FOOTER (landing's)
```

The demo stays in the hero section, as on the four approved pages: the outcome sentence and the thing proving it in one view. Marketing's demo h2 "Three taps put Gardnr on a Home Screen." becomes a **visually hidden** h2 labelling the stage (`.lp-sr`), not a visible heading; see team-log (designer to marketing), and the tap count is also queried there.

| Section | 1512 / 1280 | 1024 | 768 | 390 / 375 |
|---|---|---|---|---|
| Hero copy (eyebrow to client link) | <= 360 | <= 380 | <= 420 | <= 520 |
| Stage (fixed) | 488 | 488 | 488 | 488 |
| Stepper + caption under stage (fixed) | 0 (list is beside) | 0 | 148 | 148 |
| Install it on your device | <= 380 | <= 420 | <= 760 | <= 900 |
| One app (facts) | <= 300 | <= 320 | <= 420 | <= 640 |
| More | <= 300 | <= 300 | <= 420 | <= 480 |
| Final CTA | <= 320 | <= 320 | <= 320 | <= 340 |
| **Page total excl. nav/footer** | **<= 2,300** | <= 2,400 | <= 3,100 | **<= 3,700** |

Hard budgets:
- **1512 x 982:** hero copy and the whole stage above the fold: 60 nav + 40 hero top padding + 360 copy + 32 gap + 488 stage = 980. So: H1 two lines max at 1512/1280, subhead three lines max, the note and client link on one line each. Hero top padding on this page is 40 (template 48), CTA-to-stage gap 32 (template 48). These two numbers are the only template spacings this page changes, and only on this page (`.lp-fp-webapp` scope).
- **390 x 844:** H1, subhead and Start free in the first screen; the client link within the first screen at 390 if the H1 is <= 4 lines (it is: 53 chars); the whole phone within 1.5 screens (AC 26).
- Chunk and CSS budgets are the spec's (AC 24: <= 6 KB JS gz, <= 2.5 KB CSS gz). The visuals below reuse mockKit pieces so the new cost is the share sheet, the Add sheet, the Home Screen and the sign-in screen.

---

## 3. Hero

```
>= 769 (centred, max 880)                         <= 768 (left aligned, 16px gutters at <= 480)
          SWITCH · WEB APP                         SWITCH · WEB APP
   Your clients get Gardnr on their                Your clients get
      phone from one link.                         Gardnr on their phone
  They add it to their Home Screen. It opens       from one link.
  full screen with its own icon. You get ...       They add it to their ...
            [ Start free ]                         [ Start free           ]  full width
     Free while we're in early access.             Free while we're in early access.
   Sent here by your coach? See the steps  ›       Sent here by your coach? See the steps ›
```

- Eyebrow, H1, subhead, Start free: the template exactly (feature-pages ux.md §1.2): `.lp-mono-label` "Switch · Web app" (menu group + name, no new copy), `.lp-fp-h1` (**H1 <= 70 chars**; marketing's is 53), `.lp-subhead` (**<= 160 chars**; marketing's is 125). Start free → `/login?mode=signup&role=coach`, `cta_click { location: 'feature-web-app' }`.
- Note: `shared.final.note` reused ("Free while we're in early access."), `.lp-final-note` style, 0.85rem `--lp-muted`, 12 under the CTA. **<= 40 chars.**
- **Client link** (`hero.clientLink`, **<= 48 chars**): a text link, not a button. 0.95rem 500 `--lp-text`, then `LpIcon chevronRight` 16 (the one forward mark). Height 44 (padding 12 0), 8 under the note. `href="#install"`. On click: scroll to `#install` (smooth, `auto` under reduced motion) and focus its h2 (`tabIndex=-1`, no ring on programmatic focus). Underline on hover/focus only; 2px `--lp-accent` focus ring offset 4 on `:focus-visible`. Never `/login`, never tracked as a CTA.
- Entrance: the template's `lpFadeUp`, off under reduced motion.

---

## 4. The install demo

### 4.1 Layout by width

All sizes fixed from first paint (CLS 0). Each iPhone is mockKit's `IPhone` at the duo scale already approved on the four pages (`.lp-duo-phone`, `--ps 0.54962`, `--pb 8px`): **232 x 484**. Screens are drawn on the 393 x 852 canvas at the app's own sizes and scaled as a whole.

```
>= 1024    stage 864 wide, centred in the content box, 488 tall
┌ step list 280 ─────────┐ 48 ┌ iPhone A 232 ┐ ─── 72 ─── ┌ iPhone B 232 ┐
│ (1) Your link        ▮ │    │ Safari       │ connector   │ Home Screen  │
│ (2) Share              │    │              │ (mid y)     │              │
│ (3) Add to Home Screen │    │              │             │              │
│ (4) Add                │    │              │             │              │
│ (✓) Open it            │    │              │             │              │
│ caption, 3 lines       │    └──────────────┘             └──────────────┘
└────────────────────────┘
step list block (5 x 48 + 4 x 8 + 16 + caption 72 = 360) vertically centred on the phones.

600-1023   phones side by side, centred: 232 · 72 · 232 = 536 wide, 488 tall.
           Under the stage: the phone stepper (five 44px circles on a hairline) and
           the caption box (active name + caption, fixed 92) = 148.

< 600      ONE iPhone, centred, 232 x 484, doing the whole sequence (§4.3).
           Same stepper + caption box underneath (148). No connector.
```

**Why one phone under 600 (deviation from AC 26's "stack with a vertical connector", logged for the PM).** Two stacked iPhones are 484 + 24 + 484 = 992 tall, more than a 390 x 844 screen minus the nav: the icon would land on a phone the visitor cannot see while they watch the first one. And iOS itself does it in one phone: after Add, Safari closes and the Home Screen shows the new icon. So the single phone is the more faithful picture, and it fits one screen (488 + 148 = 636 <= 737). Fallback if the PM holds the AC: stacked, connector 2 x 24, stage 1,016, stepper below.

`scrollWidth == clientWidth` at 375/390: the stage is 232 wide inside a 343/358 content box.

### 4.2 The two iPhones and the connector

**iPhone A, "Safari".** The client's Gardnr in Safari, signed in after accepting the invite (guide step 1 is done before step 2: `setupGuideCopy.js:22-37`). Content: the client Today screen from the true-to-ui reference `switch-phone-3-client-today-targets-nothing-logged.png` (same sample client Sam Ortiz and the same `todayM` strings as the approved switch page, `featurePagesContent.js:480`), drawn with mockKit `AppScreen role="client" tab="Today"` + `TodayTop` + `NutritionEmpty`, laid out in Safari's page area: the page ends where Safari's toolbar begins, so the app's bottom tab bar sits directly above Safari's bar.

**iPhone B, "Home Screen".** The iOS Home Screen on mockKit's wallpaper (`.lp-ios-lock` gradient, no clock), status bar with time. One page of the Home Screen with **one** app on it, Gardnr, in slot 1 once it lands; the dock is iOS's glass bar with no icons; the "Search" pill above the dock. No other app icons: drawing any would mean drawing Apple's or another company's artwork, and blank stand-in tiles are invented. A page with free space is a real iOS state. Icon: `/apple-touch-icon.png` at 64 x 64 design px, iOS corner radius 14 (squircle approximated by `border-radius`), label "Gardnr" (the manifest `short_name`, `vite.config.js:113`) in the system font 12 px white, 6 under the icon.

**Connector.** The approved duo connector (`.lp-duo-link`): 2 px `--lp-line-strong` at rest, accent `--lp-accent` draws on the crossing. One crossing: step 4 (Add), left to right (A to B), at 500 ms. At the result it draws and stays. No arrowhead, dot or text.

**Acting device.** The device where something happens is opacity 1, the other 0.72 (the duo rule, `data-act`). A acts in steps 1-3, B in step 4 and the result; both 1 under reduced motion.

### 4.3 Storyboard

Holds: `HOLDS.install = [2400, 2600, 2600, 2400, 3200]` = 13.2 s + 350 ms loop fade = 13.55 s (AC 6: 10-14 s). Offsets are from the step start, CSS keyed on `is-s<k>` / `is-a<k>` (no extra timers, AC 25). Only `opacity` and `transform` move.

| Step | Label (copy.md) | iPhone A (Safari) | Connector | iPhone B (Home Screen) |
|---|---|---|---|---|
| 1 Your link | Your link | Safari: Today, address pill `gardnr.fit`. Static. | rest | empty page, 0.72 |
| 2 Share | Share | 0: the toolbar control that opens Share is pressed (`lpPress`, 260). 150: scrim `rgba(0,0,0,.4)` fades in 250; the **share sheet** rises `translateY(100%)→0`, 350, iOS ease. 1300: the sheet's action list slides up (`translateY`, 500) until "Add to Home Screen" is in view. | rest | 0.72 |
| 3 Add to Home Screen | Add to Home Screen | 0: the "Add to Home Screen" row highlights (row fill `rgba(255,255,255,.12)` in 80, out 200; iOS highlights, it does not scale). 250: share sheet drops out (300). 300: the **Add to Home Screen sheet** rises (350): Cancel · title · Add; the icon `apple-touch-icon.png`, name field "Gardnr", URL `gardnr.fit`; Apple's footnote. | rest | 0.72 |
| 4 Add | Add | 0: "Add" text-button press (opacity 0.4, 200). 250: sheet and scrim out (300); A shows Safari Today again and dims to 0.72 at 600. | 500: draws A→B | 1100: the Gardnr icon and its label appear in slot 1 (`opacity 0→1`, `scale(0.6)→1`, 300, `--lp-ease`) |
| Result | marketing's result label | 0.72 → 1 | stays | 300: icon press (`scale 0.92`, 120). 500: the app opens: a layer with the **sign-in screen** grows from the icon's box to full screen (`transform` from the icon's translate+scale to none, 400; opacity 0→1 over the first 150). Holds. |

**Under 600 (one phone):** steps 1-3 as iPhone A. Step 4: Add pressed, sheet out, then at 450 the screen cross-fades (250) to the Home Screen and the icon lands at 900. Result: as iPhone B.

**Step 2's control (Q3, decided in team-log).** The frames follow the reference capture of the current iOS Safari default (§4.5). If Share sits in Safari's bottom toolbar there, step 2 presses it. If it sits behind "•••", step 2 is two beats inside the same hold: 0 press "•••", 150 a menu rises, 900 press "Share", 1050 the share sheet rises; the step label stays "Share" (the guide's word). Either way no new step is added and the loop stays inside 14 s.

### 4.4 Frame contents (every string sourced)

Every string in a mock is Apple's system text (from the dated reference in `reference/`), the app's own (with `// source: file:line`), or sample data. If the app or the reference differs at build time, the reference wins.

| Frame | Contents | Source |
|---|---|---|
| Safari Today (A) | Today header, targets strip with nothing logged, tab bar; Safari address pill `gardnr.fit`, toolbar | `switch-phone-3-client-today-targets-nothing-logged.png`; mockKit `AppScreen`, `TodayTop`, `NutritionEmpty`; Safari bar from `ref-ios-safari.png` |
| Share sheet (A) | header: page icon (the site's `apple-touch-icon.png`), page title, `gardnr.fit`, close; the action list in iOS grouped-list style (text left, line glyph right), scrolled so "Add to Home Screen" is visible. The row of people and app icons above the list is **cropped by the scroll**: it is never drawn, so no Apple or third-party icon is drawn. | `ref-ios-share-sheet.png`, `ref-ios-share-sheet-scrolled.png` |
| Add to Home Screen sheet (A) | Cancel · "Add to Home Screen" · Add; icon 60 + name field "Gardnr" + URL; Apple's footnote; any toggle the current iOS shows (e.g. "Open as Web App"), drawn in its default state | `ref-ios-add-sheet.png` |
| Home Screen (B) | wallpaper, status bar, Gardnr icon + label in slot 1, Search pill, empty dock | `ref-ios-home-screen.png`; icon `public/apple-touch-icon.png`; name `vite.config.js:113` |
| Sign-in (B, result) | `Logo` 40 (`Login.jsx:241`), h1 "Sign in" (`:242`), Email / Password fields (`:321,329`), primary "Sign in" (`:384`), "Forgot password?" (`:396`), "Email me a sign-in code instead" (`:433`, `CODE_SIGNIN_LABEL`), "Don't have an account? Sign up" (`:442`), "Terms · Privacy" (`:445-447`). Layout per `Login.jsx:234-240` (max 400, gap 16, top 80) on the 393 canvas. Status bar: as the standalone launch shows it (no `apple-mobile-web-app-status-bar-style` meta in `index.html`, so draw what the capture shows). | `ref-standalone-signin.png` |

Sign-in fields are empty: nobody types in this demo, and no password dots are drawn. Nothing on the sign-in screen is highlighted: the caption and section 3 carry "sign in once more"; a glowing link in a picture would be an invented hint.

### 4.5 References owed before frames are drawn (designer, AC 8)

Saved in `docs/features/web-app-page/reference/`, each with its date and source in `reference/README.md`:
- `ref-ios-safari.png`, `ref-ios-share-sheet.png`, `ref-ios-share-sheet-scrolled.png`, `ref-ios-add-sheet.png`, `ref-ios-home-screen.png`, `ref-standalone-signin.png`: an iOS Simulator capture (the installed runtime is iOS 27.1) of **public `gardnr.fit`, signed out** in Safari, through Add to Home Screen, then the launched app. Signed out, nothing typed, no account, no local stack.
- `ref-signin-393.png`: `/login` from `npm run build` + `npx vite preview --port 5314 --strictPort` at 393 x 852 dark, then preview stopped. Cross-checks the sim capture against the code.
- If the simulator capture cannot be made, Apple's own iPhone User Guide images for "Add a website icon to your Home Screen" (dated) are the fallback, and design-review.md says which was used.

### 4.6 Step list and caption

At >= 1024 the step list is the left column (the reference's layout); below 1024 it is the duo's phone stepper under the stage.

- `<ol aria-label="Steps" aria-describedby="<summary id>">`, five items: four steps + the result. Each a `<button>` (`.lp-flow-step-btn`, 48 tall, full column width 280), `aria-current="step"` on the active one; click selects that frame and stops autoplay (engine `select`).
- Number circle `.lp-flow-num` 24: todo = numeral `--lp-muted`; active = accent border, numeral `--lp-text`, the button's `::before` tint (no edge bar, rejected pattern 1); done and result = `LpIcon check` 13 in accent. No leaf, no logo in the stepper.
- **Label <= 22 chars** (copy.md's longest is "Add to Home Screen", 18). **Result label <= 24 chars.** One line, never wraps (column is fixed).
- Caption box under the list (>= 1024) / under the circles (< 1024): the active step's detail line from copy.md, 0.95rem/1.5 `--lp-body`, **fixed 3 lines (72 px)** at >= 1024; < 1024 the duo's 92 px box (name 1rem 500 `--lp-text` + caption 0.9rem, clamped to 3 lines). **Caption <= 60 chars** (copy.md's longest is 51). `aria-hidden`; each button carries its caption as `.lp-sr` (the duo pattern, no live region).
- Visually hidden summary: copy.md's 196-char line (**<= 300**), after the list.

### 4.7 The control

One control: the stage (both phones + connector). `role="button"`, `tabIndex=0`, "Pause animation" / "Play animation", Enter on keydown, Space on keyup (keydown prevented), focus ring 2px `--lp-accent` offset 6 radius 20 on `:focus-visible`, `scale(0.995)` press. The step list is outside the control and stays reachable. Nothing inside the stage is focusable; it is all `aria-hidden` (AC 7, 21).

---

## 5. Install it on your device (`id="install"`)

`<section aria-labelledby="install-h2">`, `.lp-section`. H2 (copy.md, **<= 40 chars**, `tabIndex=-1` for the hero link), intro line `.lp-subhead` size 1rem (**<= 60 chars**; "Same steps for you and your clients." is the coach-and-client line, so it stays).

```
>= 1024: three equal columns, gap 32, 1px --lp-line top rule over each (template "How it works")
  ▯ iPhone              ▯ Android              ▭ Computer
  1 Open this page in   1 On Android, use      1 Open gardnr.fit in
    Safari. Gmail and     Chrome.                Chrome or Edge.
    Instagram can't ...  2 Open your Gardnr    2 Look for the install
  2 Open your Gardnr      link.                  icon at the right ...
    link.               3 Chrome menu › Add    3 Gardnr opens in its
  3 Share › Add to Home   to Home screen (or     own window, with its
    Screen › Add.         Install app).          own icon.
  4 You'll sign in once 4 You'll sign in once
    more there. Tap ...   more there. Tap ...

768-1023: iPhone | Android in two columns, Computer full width under them.
< 768: one column, blocks stacked, 32 between blocks, hairline rule above each.
```

- Each block: an `<h3>` (1.1rem 600 `--lp-text`) with a 20 px `--lp-muted` line glyph before it, `aria-hidden` (`phone` for iPhone and Android, `monitor` for Computer). Then an `<ol>` of <= 4 items: numeral 0.75rem mono `--lp-muted`, text 0.95rem/1.6 `--lp-body`. **Item <= 120 chars.** The `›` separators in the step strings are text, not icons.
- iPhone and Android items are imported from `setupGuideCopy.js` (AC 11), never retyped. "Email me a sign-in code instead" stays inside quotes as the guide writes it.
- Computer block: marketing's three lines, with the dated official source in a code comment (copy.md §5 still owes it; do not ship line 2 without it).
- Static text. No mock, no screenshot, no device chrome in this section.

## 6. One app for you and your clients (four facts)

`<section aria-labelledby>`, H2 (copy.md, **<= 40 chars**).

```
>= 768: 2 x 2 grid, gap 32 x 40, max 880 centred        < 768: one column, hairline between, none after last
  ▯ Opens full screen          ↻ Tells you about new versions
    Tap the Gardnr icon and      When a new version is ready, a bar says ...
    it opens without the ...
  ◐ Light, dark, or your       ⚇ Same app, different screens
    device                       Coaches sign in and get their client list ...
```

- Each fact: glyph 20 `--lp-muted` (`phone`, `refresh`, `contrast`, `users`), 12 right of it the heading 1.05rem 600 `--lp-text` (**<= 32 chars**), text 0.95rem/1.6 `--lp-body` (**<= 140 chars**). No card, no border, no tint, no edge.
- The update fact quotes the real bar text "A new version of Gardnr is available." (`PWAUpdatePrompt.jsx:102`) in plain quotes; no drawn bar (a picture of the bar would imply it appears on its own schedule).
- This is where the coach angle lands: "you" is the coach. The client never needs this section.

## 7. More and Final

Template unchanged (feature-pages ux.md §1.4, §1.5), with two rules for this page:
- **More** lists the four existing pages in `FEATURE_SLUGS` order (`MORE_SLUGS`, architect) plus "See everything" (AC 5). The four existing pages' More lists are unchanged (Q1, AC 4).
- **Final**: `shared.final`, `cta_click { location: 'feature-web-app-end' }`.

## 8. Features menu

Switch group, after "Bring their history": icon `phone` (20, the menu's `--lp-muted` → accent on hover/current), name "Web app" (**<= 26**), line "Clients add Gardnr to their Home Screen." (**<= 46**). `aria-current="page"` styling on this page as on the others (accent icon, text name, no tint box).

Size: the Switch column becomes 3 rows, equal to See why, so the desktop panel's height does not change. The phone menu grows by one row (~56 px); at 375 the open menu still scrolls inside its own panel with no page-level horizontal scroll (AC 26).

New glyph `phone` (Feather "smartphone": `rect x=5 y=2 w=14 h=20 rx=2` + dot at 12,18). Same stroke and weight as the set. It is not the logo and not a leaf.

---

## 9. States

| State | What shows |
|---|---|
| Served HTML before JS | the page's own `<head>` (title, description, canonical, OG); body is the dark `.lp` background. No flash of light (always dark). |
| Route chunk loading | `FeatureRoute`'s existing fallback (dark, empty). No spinner added. |
| Stage not yet in view | step 1 frame, no beats played, step 1 current. Nothing plays before 35% in view (`started` latch). |
| Playing | steps 1 → result, loop fade 350 to 0.35, back to step 1. |
| Paused by the visitor (stage tap, Enter/Space) | frozen on the current frame; label flips to "Play animation"; holds through scroll out and back. |
| Step chosen from the list | that frame, all its beats shown at their end state; autoplay stops (engine `select`). |
| Off screen / tab hidden | paused; resumes on return unless the visitor paused. |
| Result | Safari phone at 1, connector drawn, Home Screen phone showing the opened sign-in screen. |
| Reduced motion (AC 23) | no autoplay, no transitions. All four steps done, result current. **>= 600:** iPhone A shows the **Add to Home Screen sheet** (the frame that shows the icon and name, which A's Safari frame does not), connector drawn, iPhone B shows the **sign-in screen**. **< 600:** the one phone shows the **Home Screen with the icon landed** (the result caption names the sign-in). Stage is not a control (no role, not focusable). Step buttons still switch frames on click, instantly. Interpretation of AC 23's "icon landed, app open" logged for the PM. |
| Image fails (`apple-touch-icon.png` 404) | the icon box keeps its 64 x 64 size (width/height attributes), empty; label still reads "Gardnr". No broken-image glyph (`alt=""`). |
| Signed-in visitor | same page; the nav is the landing's (template rule). |
| Arrived from the menu or a More link | focus on the h1 (template). |
| Client link used | scrolled to `#install`, focus on its h2. |
| Menu open (390) | menu over the page, no horizontal scroll, "Web app" visible as the last Switch item. |
| Returning visitor | identical; nothing stored. |
| Error | none specific: a static page. Unknown `/features/<x>` still falls through to the catch-all (AC 1). |

"Data: none / one / many" does not apply: the page shows no visitor data. Its analogue is the sample: one client, Sam Ortiz, the same sample person as the approved switch page (her invite there, her install here).

## 10. Matrix (design review fills it; AC 27 names the screenshots)

Widths 375, 390, 768, 1024, 1280, 1512 × OS theme light and dark (the page must render **identically** in both: always dark) × signed out / signed in.

| State | 375 | 390 | 768 | 1024 | 1280 | 1512 |
|---|---|---|---|---|---|---|
| Hero + stage, step 1 | one phone | one phone | two phones, stepper below | list beside | list beside | list beside (above fold) |
| `mid` (step 2, share sheet up) | ✓ | shot | ✓ | ✓ | ✓ | shot |
| Step 4 (connector drawing, icon landing) | ✓ (cross-fade to Home) | ✓ | ✓ | ✓ | ✓ | ✓ |
| `result` (sign-in open) | ✓ | shot | ✓ | ✓ | ✓ | shot |
| `reduced` | ✓ | shot | ✓ | ✓ | ✓ | shot |
| Paused (focus ring visible) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `#install` after client link | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Facts, More, Final | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `menu` open | ✓ | shot | ✓ | — | — | ✓ |
| OS light vs dark identical | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Four existing pages before/after (AC 4) | — | shot | — | — | — | shot |

"shot" = a required file under `screenshots/` (`web-app-<state>-<width>.png`); ✓ = checked in the Playwright run and recorded in design-review.md.

## 11. Accessibility

- **Landmarks and headings:** `nav`, `main`, `footer`. One `h1`. h2s in order: demo (visually hidden), install, facts, more, final. h3s: iPhone, Android, Computer.
- **Focus order:** skip/nav → menu button → Sign in → nav Start free → hero Start free → client link → stage control (>= 1024 the step list comes before the stage in the DOM, matching reading order left to right; below 1024 the stage then the stepper) → five step buttons → section 3 (no focusables) → More links → See everything → final Start free → footer.
- **Screen reader:** stage contents `aria-hidden`; the control is named "Pause animation"/"Play animation"; each step button reads its label + caption; the summary (copy.md, 196 chars) describes the whole install including the sign-in. Install steps are real `<ol>`s. `›` is read as text; if VoiceOver reads it as "single right-pointing angle quotation mark", wrap it `aria-hidden` with an `.lp-sr` "then" (checked at review).
- **Keyboard:** Enter/Space on the stage; Enter on step buttons; client link moves focus to `#install` h2.
- **Contrast** (on `--lp-bg`): body `--lp-body` and text `--lp-text` as approved on the four pages (>= 4.5:1); muted numerals and glyphs are decoration next to text. The client link is `--lp-text` (not accent) so it passes at 0.95rem. Measured again at review.
- **Targets:** step buttons 48 (>= 1024) / 44 circles (< 1024); client link 44 tall; menu rows as #8.
- **Motion:** only `opacity`/`transform`; no parallax; nothing flashes more than once a second; reduced motion as §9. The loop pauses off screen and on a hidden tab, and the visitor can pause it (WCAG 2.2.2).

## 12. Copy placement and limits (marketing owns the words)

| Key | Where | Limit |
|---|---|---|
| `meta.title` / `meta.description` | head | 60 / 70-160 |
| menu `name` / `line` | Features menu | 26 / 46 |
| `hero.h1` / `hero.subhead` | hero | 70 / 160 |
| `hero.clientLink` | under the note | 48 |
| `demo.h2` | visually hidden stage heading | 60 |
| `flow.steps[].name` / `.caption` | step list / caption | 22 / 60 |
| `flow.result.label` / caption | result row / caption | 24 / 60 |
| `flow.srSummary` | hidden | 300 |
| `install.h2` / `install.intro` | section 3 | 40 / 60 |
| `install.computer[]` | Computer block | 3 items x 120 |
| `facts.h2`, `facts[].name`, `facts[].text` | section 4 | 40, 32, 140 |
| FAQ (copy.md §8) | not placed: spec §5 cuts it; PM decides. If approved, it goes between facts and More as `<details>` rows, <= 6 questions, no structured data. | |
