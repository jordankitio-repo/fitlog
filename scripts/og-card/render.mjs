// Render scripts/og-card/og.html to public/og.png (1200x630).
//   node scripts/og-card/render.mjs
// Uses Playwright (a dev dependency). Needs network once for the DM Sans font.
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 } })).newPage()
await page.goto('file://' + join(here, 'og.html'), { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
if (!(await page.evaluate(() => document.fonts.check('900 68px "DM Sans"')))) {
  console.error('DM Sans did not load; refusing to write a card in a fallback font.')
  process.exit(1)
}
await page.screenshot({ path: join(here, '..', '..', 'public', 'og.png') })
await browser.close()
console.log('wrote public/og.png')
