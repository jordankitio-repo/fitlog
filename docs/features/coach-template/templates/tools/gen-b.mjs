// Generates screens/B/*.html + manifest. Run: node tools/gen-b.mjs
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { shellOpen, shellClose, titleRow, day, coachMsg, mineMsg, composer, island } from './b-parts.mjs'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const spinner = '<span class="b-spinner" aria-hidden="true"></span>'
const tick = '<svg class="b-tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>'
// Round 5 (founder 5): ONE consent checkbox (unchecked by default) + ONE "Send answer" button, equal weight.
// Unchecked + Send answer = declined (the safe default); checked = allowed. NEW COPY: needs the founder's OK.
const card = ({ from = 'Oct 5', to = 'Dec 7', image = 'shown', status = 'pending', checked = false, busy = false, error = '', outcome = '' }) => {
  const pic = image === 'loading'
    ? `<span class="skel" style="width: 180px; height: 240px" aria-label="Loading image" role="img"></span>`
    : image === 'missing'
      ? '<p class="b-note">These photos were removed.</p>'
      : `<div data-picture-slot="" class="b-pic" role="img" aria-label="Before and after, ${from} and ${to}">Before / after image</div>`
  const boxOff = busy || image === 'missing'
  const tail = status === 'pending'
    ? `<label class="b-consent${boxOff ? ' is-disabled' : ''}"><span class="b-box"><input type="checkbox" class="b-check"${checked ? ' checked="checked"' : ''}${boxOff ? ' disabled="disabled"' : ''} />${tick}</span><span class="b-consent-text">Let Jordan save this image and post it to show their clients' results.</span></label>
<button type="button" class="btn btn-muted b-send"${busy ? ' disabled="disabled" aria-busy="true"' : ''}>${busy ? spinner : ''}Send answer</button>${error ? `\n<p class="b-note b-error" role="alert">${error}</p>` : ''}`
    : `<p class="b-note">${outcome}</p>`
  return `<div class="b-card">
<span class="b-kind">Photo request</span>
<p class="b-body">Jordan asked to share your progress photos from ${from} and ${to}.</p>
${pic}
${tail}
</div>`
}

const page = (thread, { tall = false } = {}) => `${shellOpen.replace('class="screen"', `class="screen${tall ? ' b-tall' : ''}"`)}
<div class="page">
${titleRow({ badge: 1 })}
<div class="thread">
${thread}
<span class="thread-end" aria-hidden="true"></span>
</div>
</div>
${composer()}
${island()}
${shellClose}`

// Round 5: the card alone under 'Today', so at rest nothing half-shows under the floating header.
const before = day('Today')
const longer = [day('Friday'), coachMsg('Great week on protein. Keep that Tuesday breakfast.'), mineMsg('Thanks, will do!'), day('Today')].join('\n')
const one = (opts) => page(`${opts.image === 'missing' ? longer : before}\n${card(opts)}`)

const screens = [
  { id: 'B1-pending', title: 'Pending (unchecked)', html: one({}), note: 'Full-width card in the coach column, like the report card. Image 180x240, then ONE consent checkbox row (44 tall, unchecked by default) and ONE "Send answer" button (44, muted, full card width). Sent unchecked = declined. New copy, founder OK needed.' },
  { id: 'B1b-checked', title: 'Pending (checked)', html: one({ checked: true }), note: 'Box ticked: the commit green with a white tick. Send answer now sends an allow. The button looks the same either way (equal weight).' },
  { id: 'B2-busy', title: 'Sending the answer', html: one({ checked: true, busy: true }), note: 'Spinner before "Send answer"; button and checkbox disabled and aria-busy until the answer lands. No 0.6 fade.' },
  { id: 'B3-error', title: 'Error', html: one({ checked: true, error: "Couldn't do that. Try again." }), note: 'Checkbox keeps its state, button enabled again; the generic error line in --color-error under it.' },
  {
    id: 'B4-outcomes', title: 'Decided: allowed, declined, stopped', tall: true,
    html: page([
      day('Nov 3'), card({ from: 'Sep 7', to: 'Nov 2', status: 'allowed', outcome: 'You allowed this on Nov 3.' }),
      mineMsg('Happy for you to use that one!'),
      day('Nov 17'), card({ from: 'Sep 7', to: 'Nov 16', status: 'declined', outcome: "You didn't allow this." }),
      day('Tuesday'), card({ status: 'revoked', outcome: 'You stopped sharing this on Dec 12.' }),
    ].join('\n'), { tall: true }),
    note: 'Full-length capture (402x1640) of a scrolled thread: the three decided outcomes stacked across days, outcome lines unchanged. No controls once decided.',
  },
  { id: 'B5-removed', title: 'Photos removed', html: one({ image: 'missing' }), note: 'Text in place of the image; the checkbox is disabled (nothing to allow); Send answer stays enabled and sends a decline.' },
  { id: 'B6-image-loading', title: 'Image loading', html: one({ image: 'loading' }), note: '180x240 skeleton in place of the image; checkbox and Send answer live.' },
]
for (const s of screens) writeFileSync(join(ROOT, 'screens', 'B', `${s.id}.html`), s.html + '\n')
writeFileSync(join(ROOT, 'screens', 'B', 'manifest.json'), JSON.stringify(screens.map((s) => ({ id: s.id, title: s.title, file: `${s.id}.html`, w: 402, h: s.tall ? 1640 : 874, note: s.note })), null, 2) + '\n')
