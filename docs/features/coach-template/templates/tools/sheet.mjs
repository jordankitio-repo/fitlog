import { chromium } from '/Users/jordankitio/fitlog/node_modules/playwright/index.mjs'
import { readdirSync, writeFileSync } from 'node:fs'
const sec = process.argv[2] || 'A', mode = process.argv[3] || 'dark'
const dir = new URL('../preview/', import.meta.url).pathname
const files = readdirSync(dir).filter(f => f.startsWith(sec) && f.endsWith(`-${mode}.png`)).sort()
const html = `<body style="margin:0;background:#8a8a8a;display:flex;flex-wrap:wrap;gap:10px;width:${4*412}px">${files.map(f=>`<img src="${dir}${f}" style="width:402px;height:874px">`).join('')}</body>`
writeFileSync(dir + '_sheet.html', html)
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 4*412, height: 900 } })
await p.goto('file://' + dir + '_sheet.html'); await p.screenshot({ path: dir + `_sheet-${sec}-${mode}.png`, fullPage: true }); await b.close()
