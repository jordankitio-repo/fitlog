// Landing page content. Copy only — no markup, no logic, no styling.
//
// This module is the single source of truth for every string on the marketing
// page. Landing.jsx renders it; it must not define copy of its own. The intent
// is that positioning can change without touching components, and that no claim
// reaches the page without someone checking it's true.
//
// ⚠️ BILLING IS OFF. This page must not describe a trial, a price you charge
// today, or a card requirement.
//
// `BILLING_ENABLED = false` (src/App.jsx) — committed in b451ce6, "turn off the
// coach paywall (pre-public)". CoachPaywall is the ONLY path a coach has to
// create-checkout-session, and it never renders. So today a coach signs up, walks
// straight into the app, and is never asked for a card or charged anything.
//
// An earlier draft of this file described a "$19/month, 30-day trial, card
// required" flow, inferred from create-checkout-session without checking whether
// the paywall that calls it was reachable. It wasn't. That copy invented a price
// and a credit-card wall that do not exist — the most expensive possible error
// for a product whose only constraint is distribution.
//
// 🔒 If you flip BILLING_ENABLED back to true, the pricing, trial, hero and FAQ
// copy below all become lies in the other direction. Change them in the SAME PR.
//
// Claims here, and how each was verified:
//   - "free, no card"        → BILLING_ENABLED === false, so CoachPaywall (the
//                              only coach checkout entry point) never mounts.
//   - "every client included"→ create-checkout-session hardcodes line_items
//                              quantity to 1; nothing multiplies by roster size.
//                              No client cap exists in the schema.
//   - "$19/month planned"    → the configured Stripe price. Stated as INTENT,
//                              never as a charge that happens today.
//   - "clients can delete"   → account erasure ships (delete-account fn).
//                              NOTE: data *export* does NOT ship — do not claim it.
//
// Features menu, More rows and the two flow demos (job #8, 2026-12-04).
// Every new line has its code fact beside it in a `// fact:` comment, and
// every string drawn inside a flow mock is in `mock` below with a
// `// source:` comment. The claims, and how each was verified:
//   - "sorted by who needs you"  → CoachDashboard.jsx:705-708 (View: Attention,
//                                  Compliance, Last logged, Check-in);
//                                  attentionLevel.js:66-70 (the status words).
//   - "check-ins in one queue"   → CheckinQueue.jsx:19,158 ("Check-ins to
//                                  review"), :132 (reviewed + coach comment).
//   - "each day graded against   → attentionLevel.js:91 ("x/y days on target");
//      that client's target"       ComplianceHeatmap.jsx:21-33; targetHistory.js
//                                  (each day keeps the target it had).
//   - "weekly report drafted,    → ClientView.jsx:124 ("Draft to review, then
//      you edit and send"          send"), :3279-3295 (coach edits subject/text).
//   - "charts and measurements   → ClientView.jsx:184,264 (Progress chart:
//      on each client's record"    weight, calories, steps, cardio) and :343
//                                  (tape measurements). The average-and-direction
//                                  rows are the CLIENT's Progress tab: not claimed.
//   - "nudge, one tap, every 48h"→ CoachDashboard.jsx:372,376,867; nudgeReason.js.
//   - nudge channels             → nudge-client/index.ts:93-140: the in-app
//                                  notice ALWAYS (last_nudged_at ->
//                                  NotificationCenter.jsx:210); the email only if
//                                  the client hasn't turned nudge emails off
//                                  (wantsEmail). Never say the email always
//                                  arrives. Never say "push".
//   - "call prep, private brief" → ClientView.jsx:117-119; call-prep/index.ts.
//   - "paste or CSV, up to 50,   → InviteListSheet.jsx:157-177; inviteList.js:11
//      starting targets"           (MAX_INVITES), :33 (template columns).
//   - "anyone who can't be       → InviteListSheet.jsx:19-24 (BLOCKED), :207.
//      invited says why"
//   - "their Today shows your    → client_migration.sql:4-5 (accept_invitation
//      targets"                    writes invitations.plan as the targets);
//                                  InviteListSheet.jsx:237. NOT "graded": new
//                                  clients get a 48h first-week grace.
//   - "clients import history,   → HistoryImport.jsx:8-12 (Profile > Data, the
//      not graded"                 CLIENT imports; shown in trends, never graded).
//   - Suggested meals is in `featureMenu` with `gated: true` and is NOT rendered:
//     its launch gate (meal-plans launch.md §0) needs lawyer review first.

export const meta = {
  // Shown as the bold title on link previews and search results. Keep the
  // ' — ' separator: Landing.jsx takes the brand name from the part before it.
  // eslint-disable-next-line no-restricted-syntax -- a page-title separator, not a clause joiner; pageHead.js and LandingChrome split the brand name on it
  title: 'Gardnr — Client accountability for nutrition coaches',
  // Kept under ~160 chars so it isn't truncated in search results.
  description:
    'See who’s slipping before they go quiet. Client accountability for nutrition coaches, with weekly reports drafted from real data. Free in early access.',
  // Same specific line as the description. "Client logging, compliance and
  // weekly reports in one place" was cut in the 2026-12-03 anti-AI pass.
  ogDescription:
    'See who’s slipping before they go quiet. Client accountability for nutrition coaches, with weekly reports drafted from real data. Free in early access.',
}

export const nav = {
  // No "Pricing" link — there is no pricing section to point it at. See the
  // note where that section used to live, further down this file.
  // "Features" is not a link any more: it opens the Features menu, built from
  // `featureMenu` below (components/landing/FeaturesMenu.jsx). The footer's
  // "Features" link still goes to #features.
  features: 'Features',
  links: [
    ['#founding', 'Founding coaches'],
    ['#faq', 'FAQ'],
  ],
  signIn: 'Sign in',
  cta: 'Start free',
}

// 2026-12-03 align pass: the page a coach lands on from an Instagram DM must
// tell the same story as @gardnr.fit. Same headline as the bio, same founding
// offer as the pinned post, same plain voice. No em dashes in UI copy (design
// system, rejected pattern 0).
export const hero = {
  eyebrow: 'For nutrition coaches',
  // Rendered as two parts so the second can carry the one green accent, the
  // way every Instagram post does.
  h1: 'See who’s slipping',
  h1Accent: 'before they go quiet.',
  subhead:
    'Your clients log food, weight, steps and check-ins from their phone. Gardnr ranks who needs you first and drafts their weekly report, so you walk into every check-in already knowing how the week went.',
  cta: 'Start free',
  secondaryCta: 'Claim a founding spot',
  // Free is a fact stated once, here, and answered once in the FAQ.
  trust: [
    'Free while we’re in early access',
    'No client caps',
    'No card required',
  ],
  // The hero shows both sides at once (2026-12-03, after the Kahunas
  // homepage): the coach's client list on desktop, with a client's Today screen
  // on a phone overlapping its corner. "Clients log here, you see it there"
  // without reading a word. Real screenshots on sample data, US units.
  // Phones get `phone` alone: the desktop list is unreadable at phone width.
  shots: {
    coach: {
      img: '/landing/hero-coach.webp',
      width: 2000,
      height: 1236,
      alt: 'The coach’s client list in Gardnr, ranked by attention. At the top in red: Hugo Bennett, 6 days no log; Iris Calder, never logged; Dan Moreau, 0 of 28 days on target. Then amber, then clients who logged today in green.',
    },
    client: {
      img: '/landing/hero-client.webp',
      width: 585,
      height: 1266,
      alt: 'Ava Lindqvist’s Today screen on her phone: calories, protein, carbs and fat against her targets, cardio, steps and weight, and the meals she logged. She is the client shown as logged today on the coach’s list.',
    },
    phone: {
      img: '/landing/triage-phone.webp',
      width: 820,
      height: 1276,
      alt: 'The Gardnr client list on a phone, ranked by attention. In red at the top: Hugo Bennett, 6 days no log; Iris Calder, never logged; Dan Moreau, 0 of 28 days on target. Then in amber: Gia Ferrante, 3 days no log; Tom Byrne, 18 of 28 days on target. Then in green: Ava Lindqvist, logged today.',
    },
  },
}

// The emoji icons are gone (design system, rejected pattern 4). The three
// lines carry the section on their own.
export const pain = {
  eyebrow: 'The problem',
  // "Loses the signal" named a category, not a thing (anti-AI pass).
  h2: 'Most of your clients’ week never reaches you.',
  items: [
    'Food screenshots buried in three different message threads.',
    'Rebuilding the same compliance spreadsheet every Sunday.',
    'Starting every check-in by asking “how did your week go?”',
  ],
}

// Three things a spreadsheet can't do, each shown with a REAL screenshot of the
// product on sample data (public/landing/*.webp, captured from the seeded demo
// roster in US units). The old "Without / With Gardnr" table and the separate
// workflow section said the same things again and were cut.
export const instruments = {
  eyebrow: 'What changes',
  h2: 'Three things a spreadsheet will never do for you.',
  items: [
    {
      anchor: 'f-attention', // Features menu: "Who needs you today"
      title: 'See who needs you first.',
      // The coach picks the order (View: Attention, Compliance, Last logged,
      // Check-in). "Ranks itself" undersold that and was not quite true.
      copy: 'Sort your clients by what matters to you: who needs attention, compliance, last log or check-in. The client who went quiet five days ago doesn’t get buried.',
      // Desktop: the list as a coach sees it on their phone (the desktop list
      // is already the hero). Phones: the summary of the same screen, since
      // the list itself is their hero image.
      img: '/landing/triage-phone.webp',
      alt: 'The Gardnr client list on a phone, ranked by attention: Hugo Bennett, 6 days no log, at the top; clients who logged today at the bottom.',
      width: 820,
      height: 1276,
      tall: true,
      imgPhone: '/landing/triage-summary-phone.webp',
      phoneWidth: 900,
      phoneHeight: 550,
    },
    {
      anchor: 'f-report', // Features menu: "Weekly report"
      title: 'Your weekly report, already drafted.',
      // An unmeasured time saving ("about a minute instead of an evening") was
      // cut on 2026-12-03: a number in marketing copy needs evidence behind it.
      copy: 'Each week’s report is drafted from what the client logged: adherence, weight, measurements and steps. You edit it and send it.',
      // Rendered live (ReportDraft in Landing.jsx): each figure from the
      // client's week lights up as the line it produced appears in the draft.
      // Same sample report as the screenshot it replaced (report.webp), with
      // its two em dashes taken out (no em dashes in UI copy).
      live: 'report',
      alt: 'A weekly report being drafted from a client’s week. Above it, Maya’s figures: adherence 94%, weight trending down, waist down 2 inches, steps on target 7 of 7 days. Each figure lights up as the line it produced appears in the draft, then the Send to client button becomes ready.',
      demo: {
        subjectLabel: 'Subject',
        subject: 'Great week, and the weekend held',
        weekLabel: 'Maya’s week',
        stats: [
          { label: 'Adherence', value: '94%' },
          { label: 'Weight', value: '↓ trend' },
          { label: 'Waist', value: '−2 in' },
          { label: 'Steps', value: '7/7 days' },
        ],
        previewLabel: 'As Maya will see it',
        // One line per stat above, in the same order; `close` comes last.
        lines: [
          { lead: 'Great week.', text: 'Nutrition adherence held at ~94% and your weekend stayed in range, which has been the hard part.' },
          { lead: 'Weight:', text: 'trending down gently, right on plan for the cut.', bullet: true },
          { lead: 'Body comp:', text: 'waist down 2 in since we started while your arm is up. That’s a recomp the scale alone would hide.', bullet: true },
          { lead: 'Cardio & steps:', text: 'consistently clearing target.', bullet: true },
        ],
        close: { lead: 'This week:', text: 'hold protein where it is and keep the Zone-2 walks. Nothing to change.' },
        send: 'Send to client',
        edit: 'Edit',
      },
    },
    {
      // Was "Every day. Not just check-in day." (a not-X-but-Y line). The
      // Friday row is the one detail only this page has, so it leads.
      anchor: 'f-grading', // Features menu: "Daily grading"
      title: 'Spot the Fridays that go quiet.',
      copy: 'Every day of the last two months on one grid, graded against the client’s calorie target. A client who stops logging on Fridays shows up as an empty row.',
      // Rendered live (ComplianceFill in Landing.jsx) so it can fill in day by
      // day. The alt text becomes its accessible label.
      live: 'compliance',
      alt: 'A calorie compliance grid by weekday over two months. The Friday row is almost entirely empty.',
    },
  ],
}


// No pricing section, deliberately: Gardnr is free while in early access, so
// there is no price objection to answer. Bring one back the day there is a
// number to put in it (see the BILLING_ENABLED note at the top of this file).

// Founding coaches. Replaces "The proof plan". Wording matches the pinned
// Instagram post and the DM scripts in docs/coach-outreach.md, word for word, so
// a coach hears one offer wherever they meet it. The CTA opens an Instagram DM
// to @gardnr.fit, which is where the offer says to reply.
export const founding = {
  eyebrow: 'Private early access',
  h2: 'We’re looking for 5 founding coaches.',
  copy: 'For coaches tired of chasing food photos, who want a say in what we build next.',
  getTitle: 'What you get',
  // "Free for 60 days" read as LESS than everyone else gets (the whole product
  // is free during early access). The perk is now 60 free days once billing
  // starts. Decided 2026-12-03; honour it when BILLING_ENABLED goes true.
  get: [
    'Free through early access, plus 60 days after',
    'We set up your account and your clients for you',
    'A direct line to the team',
    'Founding price, locked in',
  ],
  askTitle: 'What we ask',
  ask: [
    'Use it with at least 3 real clients',
    'A 15-minute call every two weeks to help shape what we build next',
  ],
  cta: 'DM us “FOUNDING”',
  ctaHref: 'https://ig.me/m/gardnr.fit',
  secondaryCta: 'Or just start free',
}

// Every objection below is one a coach will actually have, and an unanswered
// objection resolves as "no". Each answer is checkable against the code.
export const faq = {
  eyebrow: 'FAQ',
  // Not "the questions coaches actually ask": no coach calls have happened
  // yet, so that claimed evidence we don't have.
  h2: 'Before you sign up.',
  items: [
    {
      q: 'What does Gardnr cost?',
      a: 'Nothing right now. It’s free while we’re in early access. No card, no limits.',
    },
    {
      q: 'What is a founding coach?',
      a: 'One of the first five coaches using Gardnr with real clients. You stay free through early access plus 60 days after paid plans start, we set everything up for you, and your founding price is locked in. In return, a 15-minute call every two weeks to help shape what we build next.',
    },
    {
      q: 'How many clients can I coach?',
      a: 'As many as you like. There’s no per-client fee and no cap on your roster.',
    },
    {
      q: 'Do my clients pay anything?',
      a: 'No. Clients use Gardnr free, and they always will.',
    },
    {
      q: 'What happens to my clients’ health data?',
      a: 'It’s theirs. We don’t sell it, and we don’t share it with advertisers. Clients can permanently delete their account and everything in it at any time. The details are in our Consumer Health Data Privacy Policy.',
    },
  ],
}

export const finalCta = {
  // Non-breaking hyphen (U+2011): on phones the line broke as "check-" / "in".
  h2: 'Start your next check\u2011in from Gardnr.',
  // No supporting line: the old one only repeated the page (anti-AI pass).
  note: 'Free while we’re in early access',
  cta: 'Start free',
  signIn: 'Sign in',
}

// Footer: brand block, three link columns, legal base line. Every link points
// somewhere real (in-page anchors, live routes, the contact address used across
// the legal pages).
//
// 2026-12-03: the "Key features" chip cloud (each chip with a dot) and the
// pulsing status dot were removed. Status dots are a banned pattern (design
// system C1), and the chip cloud restated sections the page already shows. The
// solo sign-up link went with the retired solo plan.
//
// Link convention consumed by Landing.jsx: a target starting with '#', 'mailto:'
// or 'http' renders as a plain <a>; anything else renders as a router <Link>.
export const footer = {
  blurb: 'Client accountability for nutrition coaches.',
  status: 'Early access',
  // Real accounts only. Add LinkedIn here the day it exists (the icon is
  // already in SOCIAL_PATHS). The row renders only when non-empty.
  social: [
    { label: 'X', icon: 'x', href: 'https://x.com/gardnr_fit' },
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/gardnr.fit' },
  ],
  columns: [
    {
      title: 'Product',
      links: [
        ['Features', '#features'],
        ['Founding coaches', '#founding'],
        ['FAQ', '#faq'],
      ],
    },
    {
      title: 'Get started',
      links: [
        ['Start free', '/login?mode=signup&role=coach'],
        ['Sign in', '/login'],
      ],
    },
    {
      title: 'Company',
      links: [
        ['Contact', 'mailto:digigardenllc@gmail.com'],
        ['Terms', '/terms'],
        ['Privacy', '/privacy'],
        ['Consumer Health Data', '/health-data-privacy'],
      ],
    },
  ],
  // One quiet line in place of the "Sample data" labels that used to sit on
  // every product image (founder, 2026-12-04: the labels read as tacky). The
  // flows' screen-reader summaries still say "sample data" where they did.
  examples: 'Names and numbers in product images are examples.',
  // Rendered as "© <year> Digigarden LLC", the entity named in the Terms.
  entity: 'Digigarden LLC',
  tagline: 'Create conditions for growth.',
}

// ── Features menu ───────────────────────────────────────────────────────────
// The "Features" button in the top bar opens this. Four groups in the order a
// coach works: spot who is slipping, see why, act, and (moving over) switch.
// `href`: job #8 had every item jump to a block on this page. Job #9 (feature
// pages spec §4): Who needs you today, Check-ins, Weekly report and Invite
// your whole list link to their own page at /features/<slug>; the other five
// keep their anchors (rendered as /#<anchor> off the landing). Words: copy.md (marketing). Limits (ux.md §7):
// name 26, line 46. Lines marked "trimmed" were cut to fit 46 (build-notes).
export const featureMenu = {
  id: 'lp-features-menu',
  groups: [
    {
      id: 'spot',
      label: 'Spot',
      items: [
        {
          id: 'attention', icon: 'users', href: '/features/who-needs-you-today',
          name: 'Who needs you today',
          line: 'Your clients, sorted by who needs you first.', // trimmed; fact: CoachDashboard.jsx:705-708
        },
        {
          id: 'checkins', icon: 'checkins', href: '/features/check-ins',
          name: 'Check-ins',
          line: 'Every check-in waiting on you, in one queue.', // fact: CheckinQueue.jsx:19,158
        },
      ],
    },
    {
      id: 'why',
      label: 'See why',
      items: [
        {
          id: 'grading', icon: 'grid', href: '#f-grading',
          name: 'Daily grading',
          line: 'Each day graded against that client’s target.', // trimmed; fact: attentionLevel.js:91, ComplianceHeatmap.jsx:21-33
        },
        {
          id: 'report', icon: 'report', href: '/features/weekly-report',
          name: 'Weekly report',
          line: 'Drafted from their logs. You edit and send.', // trimmed; fact: ClientView.jsx:124,3279-3295
        },
        {
          id: 'trends', icon: 'trend', href: '#f-trends',
          name: 'Progress and trends',
          line: 'Weight, calories, steps and cardio over time.', // fact: ClientView.jsx:184,264
        },
      ],
    },
    {
      id: 'act',
      label: 'Act',
      items: [
        {
          id: 'nudges', icon: 'bell', href: '#how',
          name: 'Nudges',
          line: 'One tap to a client who went quiet.', // fact: nudgeReason.js:11-24, CoachDashboard.jsx:867
        },
        {
          id: 'prep', icon: 'prep', href: '#f-prep',
          name: 'Call prep',
          line: 'A private brief before you talk to a client.', // fact: ClientView.jsx:117-119
        },
        {
          // GATED: not rendered until meal-plans launch.md §0 is met (prod live
          // AND lawyer review). Flipping this is a founder decision.
          id: 'meals', icon: 'utensils', href: '#f-meals', gated: true,
          name: 'Suggested meals',
          line: 'Add a meal. It shows on the client’s Today tab.', // fact: suggestedMealsCopy.js:9,16
        },
      ],
    },
    {
      id: 'switch',
      label: 'Switch',
      items: [
        {
          id: 'invite', icon: 'userPlus', href: '/features/switch',
          name: 'Invite your whole list',
          line: 'Paste your clients, up to 50 at a time.', // fact: inviteList.js:11 (MAX_INVITES)
        },
        {
          id: 'history', icon: 'upload', href: '#f-history',
          name: 'Bring their history',
          line: 'Clients import past food and weigh-ins.', // fact: HistoryImport.jsx:8-12
        },
        {
          id: 'webapp', icon: 'phone', href: '/features/web-app',
          name: 'Web app',
          line: 'Clients add Gardnr to their Home Screen.', // fact: vite.config.js manifest (display standalone); setupGuideCopy.js:33,36
        },
      ],
    },
  ],
}

// The items that render: everything not gated.
export function liveMenuGroups(menu = featureMenu) {
  return menu.groups
    .map((g) => ({ ...g, items: g.items.filter((it) => !it.gated) }))
    .filter((g) => g.items.length)
}

// ── More in Gardnr ──────────────────────────────────────────────────────────
// Text rows, inside #features after the three instruments, for live features
// with no instrument or flow of their own. Words: copy.md feature blocks,
// trends cut per spec ruling 7. Limits: name 28, copy 140.
export const more = {
  h3: 'More in Gardnr',
  items: [
    {
      id: 'f-checkins', group: 'Spot', icon: 'checkins',
      name: 'Check-ins in one queue',
      copy: 'Every check-in your clients have sent waits in one list until you review it. Open one, read it, leave a note, move to the next.',
      // fact: CheckinQueue.jsx:19,132,158
    },
    {
      id: 'f-trends', group: 'See why', icon: 'trend',
      name: 'Progress and trends',
      copy: 'Weight, calories, steps and cardio over time sit on each client’s record, with tape measurements.',
      // fact: ClientView.jsx:184,264 (Progress chart), :343 (measurements)
    },
    {
      id: 'f-prep', group: 'Act', icon: 'prep',
      name: 'Call prep',
      copy: 'Before a call, one tap drafts a private brief from the client’s real numbers: what to bring up and questions to ask. Only you see it.',
      // fact: ClientView.jsx:117-119; call-prep/index.ts:118,135-147
    },
  ],
}

// The row under Flow B. The CLIENT imports, from their own account.
// Limits: name 28, copy 160.
export const history = {
  id: 'f-history', group: 'Switch', icon: 'upload',
  name: 'Bring their history',
  copy: 'Clients can import past food totals and weigh-ins from another food-tracking app or a spreadsheet. Those days show up in their trends. They aren’t graded.',
  // fact: HistoryImport.jsx:8-12
}

// ── Flow demos ──────────────────────────────────────────────────────────────
// A numbered step list beside a drawn phone that acts out the current step,
// then the destination cards (data-flow ux.md §6). Limits: eyebrow 24, h2 60,
// lede 160, step name 24, detail 72, dest label 28, dest cue 36, srSummary 300.
export const flows = {
  pause: 'Pause animation',
  play: 'Play animation',
  spot: {
    id: 'how',
    eyebrow: 'A morning in Gardnr',
    h2: 'From the client list to a sent nudge.',
    steps: [
      {
        name: 'See who needs you',
        detail: 'The list ranks by attention. Hugo Bennett, 6 days no log, is on top.',
        // fact: attentionLevel.js:66-68, CoachDashboard.jsx:705
      },
      {
        name: 'Open the record',
        detail: 'Each day is graded against his target. Grey days are where he stopped.',
        // fact: ComplianceHeatmap.jsx:21-33 (no log = grey), attentionLevel.js:91
      },
      {
        name: 'Send a nudge',
        detail: 'One tap. You can nudge a client once every 48 hours.',
        // fact: CoachDashboard.jsx:372,867
      },
    ],
    // The destination (data-flow, founder 2026-12-05: "the destination is too
    // heavy"): two small cards beside the coach's phone, each an excerpt of
    // one real screen, keyed by card. The bell card is always true; the mail
    // card is conditional and its cue says so. Limits: label 28, cue 36.
    dest: {
      bell: {
        label: 'Hugo’s notices',
        // fact: clientStats.js:177,222-226 (nudged = nudgedRecently && !loggedToday, 48h window)
        cue: 'Until Hugo logs, up to 48 hours',
      },
      mail: {
        label: 'Hugo’s email',
        // fact: nudge-client/index.ts:97 (email only when wantsEmail(..., 'nudge'))
        cue: 'If Hugo gets nudge emails',
      },
    },
    srSummary: 'Alex sees Hugo has not logged in 6 days and taps Nudge. In Hugo’s notices: Alex sent a reminder, Log your meals today. If Hugo gets nudge emails, a message from Gardnr arrives too: Time to log your day. Sample data.',
  },
  switch: {
    id: 'switch',
    eyebrow: 'Moving over',
    h2: 'Switch in three steps.',
    lede: 'Moving over from another app or a spreadsheet?',
    steps: [
      {
        name: 'Paste your list',
        detail: 'Names and emails, or a CSV. Up to 50 at a time, with starting targets.',
        // fact: InviteListSheet.jsx:157-169; inviteList.js:11,33
      },
      {
        name: 'Check the list',
        detail: 'Each row is checked first. Anyone who can’t be invited says why.',
        // fact: InviteListSheet.jsx:19-24,185,207
      },
      {
        name: 'Send the invites',
        detail: 'One tap. Their starting targets go with the invite.',
        // fact: InviteListSheet.jsx:211,237; client_migration.sql:4-5
      },
    ],
    dest: {
      targets: {
        label: 'Maya’s targets',
        cue: 'Set when Maya accepts', // fact: client_migration.sql:4-5 (accept_invitation writes the plan as targets)
      },
      roster: {
        label: 'Alex’s Clients',
        // fact: CoachDashboard.jsx has no .channel( (no realtime feed): the row
        // is there the next time Alex opens Clients. Never "live".
        cue: 'When Alex opens Clients',
      },
    },
    srSummary: 'Alex pastes a list of clients with their starting targets and sends 3 invites. Maya accepts, and her targets are already set. When Alex opens Clients, Maya is on the list as Joined today, in grey. Sample data.',
  },
}

// ── Strings drawn inside the flow mocks ─────────────────────────────────────
// Either the app's own text (with its source line) or sample data (names,
// numbers, dates). If an app string changes, change it here too. Every screen
// is drawn after the real one (docs/features/true-to-ui/reference).

// The Clients tab's lens bar on a phone (CoachDashboard.jsx:695-750): the
// view chips (the "View:" label is hidden on a phone), then search and the
// sort direction (uppercase in CSS, as .ds-colhead draws it).
const lensStrings = {
  chips: ['Attention', 'Compliance', 'Last logged', 'Check-in'], // source: CoachDashboard.jsx:707-710
  search: 'Search clients',                     // source: CoachDashboard.jsx:744
  sort: 'Worst first',                          // source: CoachDashboard.jsx:733
}

export const mock = {
  spot: {
    coachInitials: 'AR',                        // sample coach (Alex Rivera, as on the feature pages)
    rosterTitle: 'Clients',                     // source: CoachDashboard.jsx:616
    invite: 'Invite',                           // source: CoachDashboard.jsx:624
    // Summary tiles: CoachDashboard.jsx:90-97. Counts are sample data.
    summary: [['At risk', '3', 'red'], ['Needs attention', '2', 'amber'], ['On track', '4', 'green']],
    checkedIn: ['Checked in this week', '8', '8'],
    toReview: '3 check-ins to review',          // source: CoachDashboard.jsx roster banner
    ...lensStrings,
    nudge: 'Nudge',                             // source: CoachDashboard.jsx:867
    // Sample clients and statuses: the reference roster, in its order.
    // Status words: attentionLevel.js:66-70 / :91. meta: CoachDashboard.jsx:127.
    roster: [
      { name: 'Hugo Bennett', initials: 'HB', status: '6 days no log', tone: 'red', nudge: true, meta: ['Adh 4/10 · Energy 3/10'] },
      { name: 'Iris Calder', initials: 'IC', status: 'Never logged', tone: 'red', nudge: true, meta: ['No targets set'] },
      { name: 'Dan Moreau', initials: 'DM', status: '0/28 days on target', tone: 'red', meta: ['Adh 4/10 · Energy 4/10'] },
      { name: 'Gia Ferrante', initials: 'GF', status: '3 days no log', tone: 'amber', nudge: true, meta: ['Adh 5/10 · Energy 4/10'] },
    ],
    // Hugo's record on a phone (ClientView.jsx).
    record: {
      name: 'Hugo Bennett',
      since: 'Client since Sep 2026',           // source: ClientView.jsx:2969
      status: '6 days no log · 3/28 days on target · Awaiting your review', // source: ClientView.jsx:2928; 3/28 counts the green days in `heat`
      nudgeToLog: 'Nudge to log',               // source: ClientView.jsx:2911
      ciTitle: 'This week’s check-in',          // source: ClientView.jsx:3967
      ciNew: 'New',                             // source: ClientView.jsx:2546
      week: 'Week of Nov 29',                   // source: CheckinReview.jsx:68
      // useCheckinWeekCells.js:76-86; values sample (nothing logged this week)
      cells: [['Weight', null], ['Logged', '0/6', 'days'], ['Calories', null], ['Steps', null]],
      ratings: [['Adherence', '4'], ['Energy level', '3']], // source: CheckinReview.jsx:102,106
      notesLabel: 'Notes for coach',            // the configured form's notes field
      notes: 'Travel midweek made dinners harder, otherwise steady.', // sample, the client's words
      comment: 'Comment for the client (optional)…', // source: CheckinReview.jsx:141
      markReviewed: 'Mark reviewed',            // source: CheckinReview.jsx:146
      groundwork: 'Groundwork',                 // source: ClientView.jsx:3261
      tools: [['prep', 'Meeting prep', 'Private brief before a call'], ['report', 'Weekly report', 'Draft to review, then send']], // source: ClientView.jsx:120,125
      day: 'Nov 28',                            // his last logged day (sample)
      statsTitle: 'Stats · Saturday, Nov 28',   // source: ClientView.jsx Stats card title
      // Stat tiles (ClientView.jsx Stats card); values sample.
      stats: [
        { label: 'Calories', value: '1,312', sub: ['of 2,000 cal · 66%'], metric: 'cal', pct: 0.66 },
        { label: 'Protein', value: '98g', sub: ['of 150g · 65%'], metric: 'protein', pct: 0.65 },
        { label: 'Carbs', value: '131g', sub: ['of 200g · 66%'], metric: 'carbs', pct: 0.66 },
        { label: 'Fat', value: '44g', sub: ['of 67g · 66%'], metric: 'fat', pct: 0.66 },
        { label: 'Cardio', value: '33 min', sub: ['of 120 min · 28%'], metric: 'cardio', pct: 0.28 },
        { label: 'Steps', value: '6,172', sub: ['of 10,000 · 62%'], metric: 'steps', pct: 0.62 },
        { label: 'Weight', value: '224.6 lb', sub: ['7:15 AM', 'No change since Nov 25'], wide: true },
      ],
      adherence: 'Adherence',                   // source: ClientView.jsx Adherence card
      daysLogged: 'Days logged',
      // [label, value, of, sub, tone]: the Days logged tiles on a phone
      // (ClientView.jsx:3428-3480, `compact` labels). Every figure is counted
      // from `heat` below (today is Friday Dec 4, the grid's last-but-one
      // cell): 7 days = Nov 28 only; weekday/weekend = the 90 days shown.
      // Tones are the app's thresholds (:3437-3476); a 0 is muted.
      adTiles: [
        ['Streak', '0', ' days', null, 'muted'], ['7 days', '1', '/7', null, 'red'], ['30 days', '11', '/30', null, 'amber'],
        ['Weekdays logged', '49', '/65', '75%', 'amber'], ['Weekends logged', '12', '/25', '48%', 'red'], ['Best week', '7', '/7', 'Sep 13 – Sep 19', 'green'],
      ],
      heatTitle: 'Calorie compliance · last 3 months', // source: ComplianceHeatmap.jsx title
      heatToggle: ['Daily', 'Weekly'],
      // Month labels and the week column they start over (13 weeks, Sunday first).
      months: [['Sep', 1], ['Oct', 5], ['Nov', 10]],
      weekdays: ['S', 'M', 'T', 'W', 'Th', 'F', 'S'],
      // 13 weeks x 7 days, Sunday Aug 30 to Saturday Dec 5, week by week:
      // g 90-110%, o over 110%, a 60-89%, r under 60%, n no log, x not yet.
      // Steady through September and October, thinning in November, then
      // nothing after Saturday Nov 28: the six grey days of his status.
      heat: 'ggaggon' + 'gggagng' + 'ggoggag' + 'nggaggg' + 'gggngag' + 'ggagogn' + 'gaggnag'
        + 'nganagn' + 'ngarnan' + 'ngnrann' + 'nannagn' + 'ngrnana' + 'nnnnnnx',
      legend: [['90-110%', 'g'], ['>110%', 'o'], ['60-89%', 'a'], ['<60%', 'r'], ['No log', 'n']], // complianceScale.js
    },
    toast: 'Nudge sent to Hugo Bennett.',       // source: CoachDashboard.jsx:376
    // ── The destination cards (data-flow): excerpts of Hugo's Notifications
    // sheet and of the nudge email's Mail banner. No phone around them.
    hugo: {
      panelTitle: 'Notifications',               // source: NotificationCenter.jsx:323
      panelDone: 'Done',                         // source: NotificationCenter.jsx:345 (phone sheet)
      caughtUp: 'You’re all caught up.',         // source: NotificationCenter.jsx:355 (empty state)
      noticeTitle: 'Alex sent a reminder',       // source: NotificationCenter.jsx:210 (`${coachFirst} sent a reminder`)
      noticeSub: 'Log your meals today',         // source: NotificationCenter.jsx:210 (level yellow: amber text, :47)
      emailFrom: 'Gardnr',                       // source: nudge-client/index.ts:115 (from: Gardnr <noreply@gardnr.fit>)
      emailSubject: 'Time to log your day',      // source: _shared/nudgeEmail.ts:57
    },
  },
  switch: {
    coachInitials: 'AR',
    rosterTitle: 'Clients',
    invite: 'Invite',
    summary: [['At risk', '3', 'red'], ['Needs attention', '2', 'amber'], ['On track', '4', 'green']],
    checkedIn: ['Checked in this week', '8', '8'],
    toReview: '3 check-ins to review',
    ...lensStrings,
    nudge: 'Nudge',
    roster: [
      { name: 'Hugo Bennett', initials: 'HB', status: '6 days no log', tone: 'red', nudge: true, meta: ['Adh 4/10 · Energy 3/10'] },
      { name: 'Iris Calder', initials: 'IC', status: 'Never logged', tone: 'red', nudge: true, meta: ['No targets set'] },
      { name: 'Dan Moreau', initials: 'DM', status: '0/28 days on target', tone: 'red', meta: ['Adh 4/10 · Energy 4/10'] },
      { name: 'Gia Ferrante', initials: 'GF', status: '3 days no log', tone: 'amber', nudge: true, meta: ['Adh 5/10 · Energy 4/10'] },
    ],
    sheetTitle: 'Invite a list',                // source: InviteListSheet.jsx:149
    instructions: 'One client per line: a name and an email. Columns copied from a spreadsheet work too, and can add their starting targets (calories, protein, carbs, fat, steps, cardio). Up to 50 at a time.', // source: InviteListSheet.jsx:157-158
    // A header row, so the target columns are read as targets (inviteList.js:
    // 44-58; without a header every non-email cell becomes the name).
    pasted: [
      'name,email,calories,protein,carbs,fat',
      'Maya Ortiz,maya@example.com,2000,150,200,60',
      'Leo Park,leo@example.com,2400,180,260,75',
      'Sam Lee,sam@example.com,2200,160,240,70',
      'Ben Ruiz,ben@example.com',
    ],
    csvButton: 'Choose a CSV file',             // source: InviteListSheet.jsx:169
    template: 'Download a template',            // source: InviteListSheet.jsx:171
    checkButton: 'Check list',                  // source: InviteListSheet.jsx:177
    reviewTitle: 'Check the list',              // source: InviteListSheet.jsx:149
    ready: ['3 ready', '1 won’t be sent'],   // source: InviteListSheet.jsx:185
    rows: [
      // plan: planSummary format (inviteList.js:103-114). status: :95 "Ready".
      { name: 'Maya Ortiz', email: 'maya@example.com', plan: '2,000 cal · 150 P · 200 C · 60 F', status: 'Ready' },
      { name: 'Leo Park', email: 'leo@example.com', plan: '2,400 cal · 180 P · 260 C · 75 F', status: 'Ready' },
      { name: 'Sam Lee', email: 'sam@example.com', plan: '2,200 cal · 160 P · 240 C · 70 F', status: 'Ready' },
      // BLOCKED['duplicate-pending'] (InviteListSheet.jsx:23), rendered at :207
      { name: 'Ben Ruiz', email: 'ben@example.com', status: 'Won’t be sent: already invited', blocked: true },
    ],
    sendButton: 'Send 3 invites',               // source: InviteListSheet.jsx:211
    back: 'Back',                               // source: InviteListSheet.jsx:213
    sendingTitle: 'Sending invites',            // source: InviteListSheet.jsx:149
    sending: ['Sending 1 of 3…', 'Sending 2 of 3…', 'Sending 3 of 3…'], // source: InviteListSheet.jsx:220
    doneTitle: 'Invites sent',                  // source: InviteListSheet.jsx:150
    doneLine: '3 invites emailed.',             // source: InviteListSheet.jsx:228
    doneNote: 'The targets you gave are set the moment each client accepts.', // source: InviteListSheet.jsx:237
    done: 'Done',                               // source: InviteListSheet.jsx:240
    // ── The destination cards (data-flow). Maya's Today macro card the
    // moment she accepts: nothing logged, so every value is 0 and the bars are
    // empty; the targets are her pasted row above (2000,150,200,60).
    // source: TodayPanel.jsx:22-61,115-118 (cells), todayCells.js:7-16 (`of ${num}${unit}`, toLocaleString)
    targets: [
      ['Calories', '0', '2,000'],
      ['Protein', '0g', '150g'],
      ['Carbs', '0g', '200g'],
      ['Fat', '0g', '60g'],
    ],
    // Her row on Alex's Clients (phone). Grey, not graded, in the 48h grace.
    // source: CoachDashboard.jsx:814-866 (row), attentionLevel.js:64 + firstWeekCopy.js:7 ("Joined today", tone setup),
    // No history line: nothing was imported, so the real row shows nothing (historySummary.js, founder rule 2026-12-05).
    joined: { name: 'Maya Ortiz', initials: 'MO', status: 'Joined today' },
  },
}
