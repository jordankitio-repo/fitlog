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

export const meta = {
  // Shown as the bold title on link previews and search results. Keep the
  // ' — ' separator: Landing.jsx takes the brand name from the part before it.
  title: 'Gardnr — Client tracking for nutrition coaches',
  // Kept under ~160 chars so it isn't truncated in search results.
  description:
    'See who’s slipping before they go quiet. Client tracking for nutrition coaches, with weekly reports drafted from real data. Free in early access.',
  // Same specific line as the description. "Client logging, compliance and
  // weekly reports in one place" was cut in the 2026-12-03 anti-AI pass.
  ogDescription:
    'See who’s slipping before they go quiet. Client tracking for nutrition coaches, with weekly reports drafted from real data. Free in early access.',
}

export const nav = {
  // No "Pricing" link — there is no pricing section to point it at. See the
  // note where that section used to live, further down this file.
  links: [
    ['#features', 'Features'],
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
    note: 'Sample data',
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
  sampleNote: 'Sample data',
  items: [
    {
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
  blurb: 'Client tracking for nutrition coaches.',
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
  // Rendered as "© <year> Digigarden LLC", the entity named in the Terms.
  entity: 'Digigarden LLC',
  tagline: 'Create conditions for growth.',
}
