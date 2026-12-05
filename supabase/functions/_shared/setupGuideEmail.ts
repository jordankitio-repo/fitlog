// Client setup guide block for the invite email (notify-invite).
// docs/features/client-setup-guide/ (copy.md, ux.md §2, design.md A1/A11).
//
// The edge function cannot import from src/, so these strings are a copy of
// their twins in src/utils/setupGuideCopy.js. src/utils/setupGuideCopy.test.js
// imports both and fails if any shared string drifts, including the sign-in
// link label (CODE_SIGNIN_LABEL in the app).
//
// Pure: no imports, no Deno.*, no interpolated user data. Inline styles and
// literal hex are correct here (email). No background or border, so mail
// clients' dark modes invert the text cleanly.

export const CODE_SIGNIN_LABEL = 'Email me a sign-in code instead'

export const EMAIL_GUIDE = {
  heading: 'Getting set up',
  step0: {
    title: 'Open in Safari',
    detail: "iPhone: Gmail and Instagram can't add Gardnr to your Home Screen, so open this in Safari. Android: use Chrome.",
  },
  step1: { title: 'Accept your invite', detailEmail: 'Tap the button above.' },
  step2: {
    title: 'Add to Home Screen',
    ios: 'Share › Add to Home Screen › Add.',
    android: 'Chrome menu › Add to Home screen (or Install app).',
    signInAgainLink: `You'll sign in once more there. Tap "${CODE_SIGNIN_LABEL}" and we email you a code.`,
  },
  step3: {
    title: 'Bring your history (optional)',
    detail: 'Daily food totals and weigh-ins only. Add them any time in Profile › Data.',
  },
  label: { iphone: 'iPhone:', android: 'Android:' },
}

const TITLE = 'color:#111827;font-size:14px;'
const DETAIL = 'display:block;color:#4b5563;font-size:14px;line-height:1.5;'
const LI = 'margin-top:8px;'

function item(title: string, details: string[]): string {
  const lines = details.map((d) => `<span style="${DETAIL}">${d}</span>`).join('')
  return `<li style="${LI}"><strong style="${TITLE}">${title}</strong>${lines}</li>`
}

export function setupGuideEmailHtml(): string {
  const g = EMAIL_GUIDE
  return [
    `<h3 style="color:#111827;font-size:16px;font-weight:600;margin:24px 0 0;">${g.heading}</h3>`,
    '<ol style="padding-left:20px;margin:8px 0 0;">',
    item(g.step0.title, [g.step0.detail]),
    item(g.step1.title, [g.step1.detailEmail]),
    item(g.step2.title, [
      `${g.label.iphone} ${g.step2.ios}`,
      `${g.label.android} ${g.step2.android}`,
      g.step2.signInAgainLink,
    ]),
    item(g.step3.title, [g.step3.detail]),
    '</ol>',
  ].join('')
}
