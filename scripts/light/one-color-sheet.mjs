// Renders each mood with one color on, on the tool page of a running dev server, and puts the previews on one sheet
// (Toga, 2026-12-10: one color alone draws as one hue in its own lighter and darker shades).
// Usage: node scripts/light/one-color-sheet.mjs [--tag name] [--url http://localhost:3000]
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { parseArgs } from './lib/args.mjs'
import { ROOT } from './lib/harness.mjs'

const args = parseArgs()
const url = typeof args.url === 'string' ? args.url.replace(/\/$/, '') : 'http://localhost:3000'
const tag = typeof args.tag === 'string' ? args.tag : 'now'
const outDir = path.resolve(ROOT, 'artifacts/one-color', tag)

const COLORS = [
  ['Meta Blue', 'bold', 'meta-blue'],
  ['Cyan', 'bold', 'cyan'],
  ['Yellow', 'bold', 'yellow'],
  ['Orange-red', 'bold', 'orange-red'],
  ['Tan', 'elemental', 'tan'],
  ['Lime', 'elemental', 'lime'],
  ['Forest', 'elemental', 'forest'],
  ['Plum', 'elemental', 'plum'],
  ['White', 'primary', 'white'],
  ['Near-black', 'primary', 'near-black'],
  ['Steel', 'atmospheric', 'steel'],
  ['Slate', 'atmospheric', 'slate'],
]
const VIEWS = [
  ['Sunrise, seed 1', 'mood=sunset&look=merged&seed=1'],
  ['Sunrise, seed 5', 'mood=sunset&look=merged&seed=5'],
  ['Sunrise, dragged', 'mood=sunset&look=merged&from=0.4,0.62&to=0.9,0.15&seed=1'],
  ['Contour, seed 12', 'mood=contour&look=merged&seed=12'],
  ['Contour, seed 27', 'mood=contour&look=merged&seed=27'],
  ['Rush, seed 1', 'mood=rush&look=merged&seed=1'],
]

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
let rows = ''
for (let c = 0; c < COLORS.length; c++) {
  rows += `<h2>${COLORS[c][0]} <span>${COLORS[c][1]}</span></h2><div class="row">`
  for (let v = 0; v < VIEWS.length; v++) {
    const file = path.join(outDir, `${c}-${v}.jpg`)
    await page.goto(`${url}/?${VIEWS[v][1]}&pack=${COLORS[c][1]}&mix=${COLORS[c][2]}:100&format=16x9`)
    await page.waitForFunction(() => document.querySelector('.tool-frame canvas')?.dataset.settled === 'true', null, { timeout: 180_000 })
    await page.waitForTimeout(300)
    // Hides the hint, then a screenshot: a WebGL canvas reads back black once its frame is shown.
    await page.addStyleTag({ content: '.tool-frame > :not(canvas){visibility:hidden}' })
    await page.locator('.tool-frame canvas').screenshot({ path: file, type: 'jpeg', quality: 90 })
    rows += `<figure><img src="data:image/jpeg;base64,${(await readFile(file)).toString('base64')}"><figcaption>${VIEWS[v][0]}</figcaption></figure>`
    console.log(COLORS[c][0], VIEWS[v][0], new URL(page.url()).searchParams.get('mix'))
  }
  rows += '</div>'
}
const html = `<!doctype html><meta charset="utf-8"><title>One color</title><style>
  body{margin:24px;background:#111;color:#ddd;font:13px system-ui}h1{font-size:18px}h2{font-size:14px;margin:22px 0 8px}h2 span{color:#888;font-weight:400}
  .row{display:grid;grid-template-columns:repeat(${VIEWS.length},1fr);gap:10px}figure{margin:0}
  img{width:100%;display:block}figcaption{color:#888;font-size:11px;margin-top:4px}</style>
  <h1>One color on (${tag})</h1>${rows}`
await writeFile(path.join(outDir, 'sheet.html'), html)
const sheet = await browser.newPage({ viewport: { width: 1800, height: 1000 } })
await sheet.goto(`file://${path.join(outDir, 'sheet.html')}`)
await sheet.screenshot({ path: path.join(outDir, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 88 })
await browser.close()
console.log(path.join(outDir, 'sheet.jpg'))
