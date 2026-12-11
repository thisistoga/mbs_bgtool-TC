// Renders every premade combination of every pack in each mood, on the tool page of a running dev server, into one
// sheet: artifacts/combos/sheet.jpg. Usage: node scripts/light/combo-sheet.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { parseArgs } from './lib/args.mjs'
import { ROOT } from './lib/harness.mjs'

const args = parseArgs()
const url = typeof args.url === 'string' ? args.url.replace(/\/$/, '') : 'http://localhost:3000'
const outDir = path.resolve(ROOT, 'artifacts/combos')
const COMBOS = {
  primary: [['All colors', ''], ['Blue & White', 'meta-blue:60,white:40'], ['Blue & Black', 'meta-blue:60,near-black:40'], ['White & Black', 'white:50,near-black:50']],
  bold: [['Blue & Cyan', 'meta-blue:60,cyan:40'], ['Yellow & Orange', 'yellow:50,orange-red:50'], ['Blue & Yellow', 'meta-blue:60,yellow:40'], ['Blue, Cyan & Yellow', 'meta-blue:50,cyan:25,yellow:25']],
  elemental: [['Blue & Lime', 'meta-blue:60,lime:40'], ['Forest & Lime', 'forest:50,lime:50'], ['Blue & Plum', 'meta-blue:60,plum:40'], ['Sand & Blue', 'tan:50,meta-blue:50'], ['Sand, Blue & Lime', 'tan:35,meta-blue:40,lime:25'], ['Sand, Blue & Plum', 'tan:35,meta-blue:40,plum:25'], ['Sand, Lime, Blue & Plum', 'tan:20,lime:20,meta-blue:35,plum:25']],
  atmospheric: [['All colors', ''], ['Blue & Ice', 'meta-blue:60,ice:40'], ['Steel & Ice', 'steel:50,ice:50'], ['Blue & Steel', 'meta-blue:60,steel:40']],
}
const VIEWS = [['Sunrise 1', 'mood=sunset&look=merged&seed=1'], ['Sunrise 3', 'mood=sunset&look=merged&seed=3'], ['Contour 12', 'mood=contour&look=merged&seed=12'], ['Rush 1', 'mood=rush&look=split&seed=1']]

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
let rows = ''
for (const [pack, combos] of Object.entries(COMBOS)) {
  for (const [name, mix] of combos) {
    rows += `<figure><div>`
    for (const [, query] of VIEWS) {
      await page.goto(`${url}/?${query}&pack=${pack}${mix ? `&mix=${mix}` : ''}&format=16x9`)
      await page.waitForFunction(() => document.querySelector('.tool-frame canvas')?.dataset.settled === 'true', null, { timeout: 180_000 })
      await page.waitForTimeout(300)
      await page.addStyleTag({ content: '.tool-frame > :not(canvas){visibility:hidden}' })
      const shot = await page.locator('.tool-frame canvas').screenshot({ type: 'jpeg', quality: 88 })
      rows += `<img src="data:image/jpeg;base64,${shot.toString('base64')}">`
    }
    rows += `</div><figcaption>${pack}: ${name} (${VIEWS.map(([label]) => label).join(', ')})</figcaption></figure>`
  }
}
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:24px;background:#111;color:#ddd;font:13px system-ui}
figure{margin:0 0 14px}figure div{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}img{width:100%;display:block}figcaption{color:#999;font-size:12px;margin-top:4px}</style>${rows}`
await writeFile(path.join(outDir, 'sheet.html'), html)
await page.setViewportSize({ width: 1600, height: 1000 })
await page.goto(`file://${path.join(outDir, 'sheet.html')}`)
await page.screenshot({ path: path.join(outDir, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 85 })
await browser.close()
console.log(path.join(outDir, 'sheet.jpg'))
