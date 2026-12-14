// Generates screens/B/*.html + manifest. Run: node tools/gen-b.mjs
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { shellOpen, shellClose, titleRow, day, coachMsg, mineMsg, composer, island } from './b-parts.mjs'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const spinner = '<span class="b-spinner" aria-hidden="true"></span>'
const card = ({ from = 'Oct 5', to = 'Dec 7', image = 'shown', status = 'pending', busy = null, error = '', outcome = '' }) => {
  const pic = image === 'loading'
    ? `<span class="skel" style="width: 180px; height: 240px" aria-label="Loading image" role="img"></span>`
    : image === 'missing'
      ? '<p class="b-note">These photos were removed.</p>'
      : `<div data-picture-slot="" class="b-pic" role="img" aria-label="Before and after, ${from} and ${to}">Before / after image</div>`
  const dis = (on) => (on ? ' disabled="disabled"' : '')
  const tail = status === 'pending'
    ? `<p class="b-note">Jordan can save this image and post it to show their clients' results.</p>
<div class="b-actions">
<button type="button" class="btn btn-primary btn-sm"${dis(busy || image === 'missing')}${busy === 'allow' ? ' aria-busy="true"' : ''}>${busy === 'allow' ? spinner : ''}Allow</button>
<button type="button" class="btn btn-muted btn-sm"${dis(busy)}>Don't allow</button>
</div>${error ? `\n<p class="b-note b-error" role="alert">${error}</p>` : ''}`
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

const before = [mineMsg('Thanks, will do!'), day('Today')].join('\n')
const longer = [day('Friday'), coachMsg('Great week on protein. Keep that Tuesday breakfast.'), mineMsg('Thanks, will do!'), day('Today')].join('\n')
const one = (opts) => page(`${opts.image === 'missing' ? longer : before}\n${card(opts)}`)

const screens = [
  { id: 'B1-pending', title: 'Pending', html: one({}), note: 'Full-width glass card in the coach column, like the report card. Image 180x240, note, Allow (primary sm) and Don\'t allow (muted sm).' },
  { id: 'B2-busy', title: 'Allow pressed (busy)', html: one({ busy: 'allow' }), note: 'Spinner before "Allow"; both buttons disabled at 0.6 until the answer lands.' },
  { id: 'B3-error', title: 'Error', html: one({ error: "Couldn't do that. Try again." }), note: 'Buttons enabled again; generic error line in --color-error under them.' },
  {
    id: 'B4-outcomes', title: 'Decided: allowed, declined, stopped', tall: true,
    html: page([
      day('Nov 3'), card({ from: 'Sep 7', to: 'Nov 2', status: 'allowed', outcome: 'You allowed this on Nov 3.' }),
      mineMsg('Happy for you to use that one!'),
      day('Nov 17'), card({ from: 'Sep 7', to: 'Nov 16', status: 'declined', outcome: "You didn't allow this." }),
      day('Tuesday'), card({ status: 'revoked', outcome: 'You stopped sharing this on Dec 12.' }),
    ].join('\n'), { tall: true }),
    note: 'Full-length capture (402x1640) of a scrolled thread: the three decided outcomes stacked across days. No buttons once decided.',
  },
  { id: 'B5-removed', title: 'Photos removed', html: one({ image: 'missing' }), note: 'Text in place of the image; Allow disabled, Don\'t allow still enabled.' },
  { id: 'B6-image-loading', title: 'Image loading', html: one({ image: 'loading' }), note: '180x240 skeleton in place of the image; buttons live.' },
]
for (const s of screens) writeFileSync(join(ROOT, 'screens', 'B', `${s.id}.html`), s.html + '\n')
writeFileSync(join(ROOT, 'screens', 'B', 'manifest.json'), JSON.stringify(screens.map((s) => ({ id: s.id, title: s.title, file: `${s.id}.html`, w: 402, h: s.tall ? 1640 : 874, note: s.note })), null, 2) + '\n')
