// Renders Sunrise with two colors on, on the tool page of a running dev server, and saves each preview. Run it once
// with --tag before, change the color stage, run it with --tag after, then --sheet puts the two sets side by side
// (Toga, 2026-12-10: with two colors the dim ground by a color is a darker shade of that color, not of the other).
// Usage: node scripts/light/two-color-sheet.mjs --tag before|after [--url http://localhost:3000]
//        node scripts/light/two-color-sheet.mjs --sheet
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { parseArgs } from './lib/args.mjs'
import { ROOT } from './lib/harness.mjs'

const args = parseArgs()
const url = typeof args.url === 'string' ? args.url.replace(/\/$/, '') : 'http://localhost:3000'
const outDir = path.resolve(ROOT, 'artifacts/two-color')

const MIXES = [
  ['Tan 70, Lime 30', 'elemental', 'tan:70,lime:30'],
  ['Blue 60, Lime 40', 'elemental', 'meta-blue:60,lime:40'],
  ['Forest 50, Lime 50', 'elemental', 'forest:50,lime:50'],
  ['Blue 60, Plum 40', 'elemental', 'meta-blue:60,plum:40'],
  ['Blue 60, Cyan 40', 'bold', 'meta-blue:60,cyan:40'],
  ['Yellow 50, Orange 50', 'bold', 'yellow:50,orange-red:50'],
  ['Blue 60, Yellow 40', 'bold', 'meta-blue:60,yellow:40'],
  ['Blue 60, White 40', 'primary', 'meta-blue:60,white:40'],
  ['Blue 60, Black 40', 'primary', 'meta-blue:60,near-black:40'],
  ['Steel 50, Ice 50', 'atmospheric', 'steel:50,ice:50'],
  ['Blue 60, Slate 40', 'atmospheric', 'meta-blue:60,slate:40'],
  ['Three colors (unchanged)', 'bold', 'meta-blue:50,cyan:25,yellow:25'],
]
const VIEWS = [
  ['seed 1', 'seed=1'],
  ['seed 5 (Rise)', 'seed=5'],
  ['seed 1, dragged up right', 'from=0.4,0.62&to=0.9,0.15&seed=1'],
  ['seed 1, dragged down', 'from=0.5,0.3&to=0.5,0.9&seed=1'],
]
const name = (m, v) => `${m}-${v}`

if (args.sheet) {
  const img = async (tag, file) => `data:image/jpeg;base64,${(await readFile(path.join(outDir, tag, file))).toString('base64')}`
  let rows = ''
  for (let m = 0; m < MIXES.length; m++) {
    rows += `<h2>${MIXES[m][0]} <span>${MIXES[m][1]}</span></h2><div class="row">`
    for (let v = 0; v < VIEWS.length; v++) {
      const file = `${name(m, v)}.jpg`
      rows += `<figure><div><img src="${await img('before', file)}"><img src="${await img('after', file)}"></div><figcaption>${VIEWS[v][0]}: before, after</figcaption></figure>`
    }
    rows += '</div>'
  }
  const html = `<!doctype html><meta charset="utf-8"><title>Sunrise with two colors: before and after</title><style>
    body{margin:24px;background:#111;color:#ddd;font:13px system-ui}h1{font-size:18px}h2{font-size:14px;margin:22px 0 8px}h2 span{color:#888;font-weight:400}
    .row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}figure{margin:0}figure div{display:grid;grid-template-columns:1fr 1fr;gap:3px}
    img{width:100%;display:block}figcaption{color:#888;font-size:11px;margin-top:4px}</style>
    <h1>Sunrise with two colors: before (left) and after (right)</h1>${rows}`
  await writeFile(path.join(outDir, 'sheet.html'), html)
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } })
  await page.goto(`file://${path.join(outDir, 'sheet.html')}`)
  await page.screenshot({ path: path.join(outDir, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 88 })
  await browser.close()
  console.log(path.join(outDir, 'sheet.jpg'))
} else {
  const tag = args.tag === 'after' ? 'after' : 'before'
  await mkdir(path.join(outDir, tag), { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  for (let m = 0; m < MIXES.length; m++)
    for (let v = 0; v < VIEWS.length; v++) {
      await page.goto(`${url}/?mood=sunset&look=merged&pack=${MIXES[m][1]}&mix=${MIXES[m][2]}&${VIEWS[v][1]}&format=16x9`)
      await page.waitForFunction(() => document.querySelector('.tool-frame canvas')?.dataset.settled === 'true', null, { timeout: 180_000 })
      await page.waitForTimeout(300)
      // Hides the hint, then a screenshot: a WebGL canvas reads back black once its frame is shown.
      await page.addStyleTag({ content: '.tool-frame > :not(canvas){visibility:hidden}' })
      await page.locator('.tool-frame canvas').screenshot({ path: path.join(outDir, tag, `${name(m, v)}.jpg`), type: 'jpeg', quality: 90 })
      console.log(tag, MIXES[m][0], VIEWS[v][0])
    }
  await browser.close()
}
