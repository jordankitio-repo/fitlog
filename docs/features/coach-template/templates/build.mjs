// Coach tab templates: build previews (HTML + PNG) and the Claude Design canvas.
//   node build.mjs        all sections: previews + out/project (dc.html + canvas.json)
//   node build.mjs C      only section C's previews (out/project is still rebuilt in full)
// KIT_URL env var sets the kit href inside the .dc.html files (default ./kit.css).
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '/Users/jordankitio/fitlog/node_modules/playwright/index.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const SECTIONS = [
  ['A', 'Coach page – states'],
  ['B', 'Photo request card – states'],
  ['C', 'Reports list and report reader'],
  ['D', 'Bell sheet and wider screens'],
]
const MODES = ['dark', 'light']
const KIT_URL = process.env.KIT_URL || './kit.css'
const only = process.argv[2] ? process.argv[2].toUpperCase() : null

const PREVIEW = join(ROOT, 'preview')
const OUT = join(ROOT, 'out', 'project')
mkdirSync(PREVIEW, { recursive: true })
mkdirSync(OUT, { recursive: true })

// One stylesheet for everything: kit.css + each section's own kit/section-<X>.css
// (sections never edit kit.css, so parallel designers cannot overwrite each other).
const BUNDLE = join(ROOT, 'kit', 'bundle.css')
writeFileSync(BUNDLE, [readFileSync(join(ROOT, 'kit', 'kit.css'), 'utf8'),
  ...readdirSync(join(ROOT, 'kit')).filter((f) => /^section-[A-Z]\.css$/.test(f)).sort()
    .map((f) => `/* ---- ${f} ---- */\n` + readFileSync(join(ROOT, 'kit', f), 'utf8'))].join('\n'))

// ---- validation -----------------------------------------------------------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
// SVG children that are normally self-closed are allowed to self-close.
const SELF_OK = new Set([...VOID, 'path', 'polyline', 'polygon', 'line', 'circle', 'rect', 'ellipse', 'stop', 'use'])
function validate(id, html) {
  const errs = []
  for (const bad of ['{{', '}}', '<script', '<iframe', 'data:', 'http']) {
    if (html.includes(bad)) errs.push(`contains "${bad}"`)
  }
  // emoji (pictographic range)
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html)) errs.push('contains an emoji')
  const stripped = html.replace(/<!--[\s\S]*?-->/g, '')
  const re = /<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g
  const stack = []
  let m
  while ((m = re.exec(stripped))) {
    const [full, rawName, attrs, selfClose] = m
    const name = rawName.toLowerCase()
    if (/\s[^\s=>/]+=(?!["'])/.test(attrs)) errs.push(`unquoted attribute in <${name}>`)
    if (full.startsWith('</')) {
      const top = stack.pop()
      if (top !== name) { errs.push(`unbalanced: </${name}> closes <${top || 'nothing'}>`); break }
    } else if (selfClose) {
      if (!SELF_OK.has(name)) errs.push(`<${name} /> self-closed (not a void element)`)
    } else if (!VOID.has(name)) {
      stack.push(name)
    }
  }
  if (stack.length) errs.push(`unclosed: ${stack.join(' > ')}`)
  if (!/^\s*<div class="screen[ "]/.test(stripped)) errs.push('root element must be <div class="screen">')
  if (errs.length) {
    console.error(`\nFAIL ${id}:\n  - ${errs.join('\n  - ')}`)
    process.exitCode = 1
    return false
  }
  return true
}

// ---- read manifests -------------------------------------------------------
const sections = []
for (const [letter, title] of SECTIONS) {
  const mf = join(ROOT, 'screens', letter, 'manifest.json')
  if (!existsSync(mf)) continue
  const items = JSON.parse(readFileSync(mf, 'utf8')).map((it) => {
    const html = readFileSync(join(ROOT, 'screens', letter, it.file), 'utf8').trim()
    return { ...it, w: it.w || 402, h: it.h || 874, html }
  })
  sections.push({ letter, title, items })
}

let ok = true
for (const s of sections) for (const it of s.items) ok = validate(it.id, it.html) && ok
if (!ok) { console.error('\nValidation failed; nothing written.'); process.exit(1) }

// ---- canvas project -------------------------------------------------------
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function dcHtml(it, mode) {
  const title = `${it.title} · ${mode === 'dark' ? 'Dark' : 'Light'}`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="${KIT_URL}">
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div class="t-${mode}" style="width: ${it.w}px; height: ${it.h}px; font-family: Inter, -apple-system, sans-serif">
${it.html}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${it.w},"height":${it.h}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`
}

const boards = {}
const order = []
const notes = {}
const FRAME_GAP = 80
const ROW_GAP = 120
const TITLE_ABOVE = 240   // >= 223 above the first row
const SECTION_GAP = 400
let y = 0
for (const s of sections) {
  const rowW = s.items.reduce((a, it) => a + it.w, 0) + FRAME_GAP * (s.items.length - 1)
  const rowH = Math.max(...s.items.map((it) => it.h))
  notes[`title-${s.letter}`] = { x: 0, y, text: s.title, kind: 'title1', maxW: rowW }
  const darkY = y + TITLE_ABOVE
  const lightY = darkY + rowH + ROW_GAP
  let x = 0
  for (const it of s.items) {
    for (const [mode, by] of [['dark', darkY], ['light', lightY]]) {
      const key = `${it.id}-${mode}.dc.html`
      writeFileSync(join(OUT, key), dcHtml(it, mode))
      boards[key] = { x, y: by, w: it.w, h: it.h, title: `${it.id} ${it.title} · ${mode === 'dark' ? 'Dark' : 'Light'}` }
      order.push(key)
    }
    x += it.w + FRAME_GAP
  }
  y = lightY + rowH + SECTION_GAP
}
writeFileSync(join(OUT, 'canvas.json'), JSON.stringify({
  v: 3,
  createdOnFiles: { v: 1, at: new Date().toISOString() },
  title: 'Coach tab – design templates',
  launch: { view: 'canvas' },
  pages: [],
  boards,
  order,
  notes,
  designSystems: [],
}, null, 2))
if (KIT_URL === './kit.css') copyFileSync(BUNDLE, join(OUT, 'kit.css'))
console.log(`canvas: ${order.length} boards in ${sections.length} section(s) -> out/project`)

// ---- previews ---------------------------------------------------------------
const targets = sections.filter((s) => !only || s.letter === only)
const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 520, height: 1000 } })
for (const s of targets) {
  for (const it of s.items) {
    for (const mode of MODES) {
      const file = join(PREVIEW, `${it.id}-${mode}.html`)
      writeFileSync(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(it.title)} · ${mode}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="../kit/bundle.css">
<style>body{margin:0;padding:40px;background:#8a8a8a}</style>
</head>
<body>
<div class="t-${mode}" id="frame" style="width:${it.w}px;height:${it.h}px;font-family:Inter,-apple-system,sans-serif">
${it.html}
</div>
</body>
</html>
`)
      await page.setViewportSize({ width: it.w + 80, height: it.h + 80 })
      await page.goto('file://' + file)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(150)
      await page.screenshot({ path: join(PREVIEW, `${it.id}-${mode}.png`), clip: { x: 40, y: 40, width: it.w, height: it.h }, omitBackground: false })
    }
    console.log(`preview ${it.id}`)
  }
}
await browser.close()
