// Generates screens/B/*.html + manifest. Run: node tools/gen-b.mjs
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { shellOpen, shellClose, titleRow, day, coachMsg, mineMsg, composer, island } from './b-parts.mjs'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const spinner = '<span class="b-spinner" aria-hidden="true"></span>'
const tick = '<svg class="b-tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>'
// Round 6 (founder, after marketing + PM): a purpose line (what, where, how to stop: the WA health-data
// law wants it on the card, not only behind the link), then ONE consent checkbox (unchecked by default) whose
// label is the founder's line, then ONE button whose label follows the box: "Don't allow" unticked, "Allow" ticked.
const card = ({ from = 'Oct 5', to = 'Dec 7', image = 'shown', status = 'pending', checked = false, busy = false, error = '', outcome = '' }) => {
  const pic = image === 'loading'
    ? `<span class="skel" style="width: 180px; height: 240px" aria-label="Loading image" role="img"></span>`
    : image === 'missing'
      ? '<p class="b-note">These photos were removed.</p>'
      : `<div data-picture-slot="" class="b-pic" role="img" aria-label="Before and after, ${from} and ${to}">Before / after image</div>`
  const boxOff = busy || image === 'missing'
  const purpose = image === 'missing' ? '' : `<p class="b-note b-purpose">Jordan wants to post this before and after to show client results, for example on Instagram or their website. You can stop sharing any time in Profile › Data › Shared photos. Copies already posted stay up until Jordan removes them.</p>\n`
  const tail = status === 'pending'
    ? `${purpose}<label class="b-consent${boxOff ? ' is-disabled' : ''}"><span class="b-box"><input type="checkbox" class="b-check"${checked ? ' checked="checked"' : ''}${boxOff ? ' disabled="disabled"' : ''} />${tick}</span><span class="b-consent-text">I hereby grant Jordan permission to use these images in accordance with the <a href="#" class="b-link">Gardnr sharing policy</a>.</span></label>
<button type="button" class="btn btn-muted b-send"${busy ? ' disabled="disabled" aria-busy="true"' : ''}>${busy ? spinner : ''}${checked ? 'Allow' : "Don't allow"}</button>${error ? `\n<p class="b-note b-error" role="alert">${error}</p>` : ''}`
    : `<p class="b-note">${outcome}</p>`
  return `<div class="b-card">
<span class="b-kind">Photo request</span>
<p class="b-body">Jordan asked to share your progress photos from ${from} and ${to}.</p>
${pic}
${tail}
</div>`
}

const page = (thread, { tall = false, full = false } = {}) => `${shellOpen.replace('class="screen"', `class="screen${tall ? ' b-tall' : ''}${full ? ' b-full' : ''}"`)}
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
const one = (opts, pg = {}) => page(`${opts.image === 'missing' ? longer : before}\n${card(opts)}`, pg)

const screens = [
  { id: 'B1-pending', title: 'Pending (unchecked), whole card', full: true, html: one({}, { full: true }), note: 'Taller capture (402x1000) so the whole card shows; on a phone its top scrolls under the header, as in B1b-B6. Full-width card in the coach column, like the report card. Image 180x240, the purpose line (what, where, how to stop), then ONE consent checkbox row (44 tall, unchecked by default; "Gardnr sharing policy" links to the photo-sharing section of the Consumer Health Data page) and ONE button (44, muted, full card width) that reads "Don\'t allow" while the box is unticked. Copy approved by the founder (round 6).' },
  { id: 'B1b-checked', title: 'Pending (checked)', html: one({ checked: true }), note: 'Box ticked: the commit green with a white tick. The button now reads "Allow". Same muted style either way (equal weight); only the label follows the box.' },
  { id: 'B2-busy', title: 'Sending the answer', html: one({ checked: true, busy: true }), note: 'Spinner before "Allow"; button and checkbox disabled and aria-busy until the answer lands. No 0.6 fade.' },
  { id: 'B3-error', title: 'Error', html: one({ checked: true, error: "Couldn't do that. Try again." }), note: 'Checkbox keeps its state, button enabled again; the generic error line in --color-error under it.' },
  {
    id: 'B4-outcomes', title: 'Decided: allowed, declined, stopped', tall: true,
    html: page([
      day('Nov 3'), card({ from: 'Sep 7', to: 'Nov 2', status: 'allowed', outcome: 'You allowed this on Nov 3.' }),
      mineMsg('Happy for you to use that one!'),
      day('Nov 17'), card({ from: 'Sep 7', to: 'Nov 16', status: 'declined', outcome: "You didn't allow this." }),
      day('Tuesday'), card({ status: 'revoked', outcome: 'You stopped sharing this on Dec 12.' }),
    ].join('\n'), { tall: true }),
    note: 'Full-length capture (402x1680) of a scrolled thread: the three decided outcomes stacked across days, outcome lines unchanged. No controls once decided.',
  },
  { id: 'B5-removed', title: 'Photos removed', html: one({ image: 'missing' }), note: 'Text in place of the image; the checkbox is disabled (nothing to allow); no purpose line (nothing to post); the button reads "Don\'t allow" and stays enabled.' },
  { id: 'B6-image-loading', title: 'Image loading', html: one({ image: 'loading' }), note: '180x240 skeleton in place of the image; purpose line, checkbox and "Don\'t allow" live.' },
]
for (const s of screens) writeFileSync(join(ROOT, 'screens', 'B', `${s.id}.html`), s.html + '\n')
writeFileSync(join(ROOT, 'screens', 'B', 'manifest.json'), JSON.stringify(screens.map((s) => ({ id: s.id, title: s.title, file: `${s.id}.html`, w: 402, h: s.tall ? 1680 : s.full ? 1000 : 874, note: s.note })), null, 2) + '\n')
