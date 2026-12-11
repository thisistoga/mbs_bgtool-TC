// Renders pictures with one or two colors on whose shadows went muddy, on the tool page of a running dev server, one
// set per --tag; --sheet puts the sets named in --tags side by side (Toga, 2026-12-10: softer shadows).
// Usage: node scripts/light/shadow-sheet.mjs --tag before
//        node scripts/light/shadow-sheet.mjs --sheet --tags before,after
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { parseArgs } from './lib/args.mjs'
import { ROOT } from './lib/harness.mjs'

const args = parseArgs()
const url = typeof args.url === 'string' ? args.url.replace(/\/$/, '') : 'http://localhost:3000'
const outDir = path.resolve(ROOT, 'artifacts/shadow')
const DRAG = 'from=0.12,0.3&to=0.95,0.5'
const VIEWS = [
  ['Yellow & Orange, dragged right', `mood=sunset&look=merged&pack=bold&mix=yellow:50,orange-red:50&seed=1&${DRAG}`],
  ['Yellow & Orange, seed 5', 'mood=sunset&look=merged&pack=bold&mix=yellow:50,orange-red:50&seed=5'],
  ['Blue & Yellow, dragged right', `mood=sunset&look=merged&pack=bold&mix=meta-blue:60,yellow:40&seed=1&${DRAG}`],
  ['Blue & Cyan, seed 5', 'mood=sunset&look=merged&pack=bold&mix=meta-blue:60,cyan:40&seed=5'],
  ['Tan & Lime, dragged right', `mood=sunset&look=merged&pack=elemental&mix=tan:70,lime:30&seed=1&${DRAG}`],
  ['Blue & Plum, seed 5', 'mood=sunset&look=merged&pack=elemental&mix=meta-blue:60,plum:40&seed=5'],
  ['Yellow alone, seed 5', 'mood=sunset&look=merged&pack=bold&mix=yellow:100&seed=5'],
  ['Orange-red alone, dragged right', `mood=sunset&look=merged&pack=bold&mix=orange-red:100&seed=1&${DRAG}`],
  ['Contour, Yellow & Orange, seed 12', 'mood=contour&look=merged&pack=bold&mix=yellow:50,orange-red:50&seed=12'],
  ['Contour, Yellow & Orange, seed 27', 'mood=contour&look=merged&pack=bold&mix=yellow:50,orange-red:50&seed=27'],
  ['Contour, Blue & Cyan, seed 8', 'mood=contour&look=merged&pack=bold&mix=meta-blue:60,cyan:40&seed=8'],
  ['Rush, Yellow & Orange, seed 1', 'mood=rush&look=merged&pack=bold&mix=yellow:50,orange-red:50&seed=1'],
  ['Bold, all four, seed 1', 'mood=sunset&look=merged&pack=bold&mix=meta-blue:55,cyan:15,yellow:15,orange-red:15&seed=1'],
  ['Blue, Cyan & Yellow, dragged right', `mood=sunset&look=merged&pack=bold&mix=meta-blue:50,cyan:25,yellow:25&seed=1&${DRAG}`],
  ['Blue & Yellow, seed 11', 'mood=sunset&look=merged&pack=bold&mix=meta-blue:60,yellow:40&seed=11'],
  ['Orange-red alone, seed 4', 'mood=sunset&look=merged&pack=bold&mix=orange-red:100&seed=4'],
]

if (args.sheet) {
  const tags = String(args.tags ?? 'before,after').split(',')
  let rows = ''
  for (let v = 0; v < VIEWS.length; v++) {
    rows += `<figure><div style="grid-template-columns:repeat(${tags.length},1fr)">`
    for (const tag of tags) rows += `<img src="data:image/jpeg;base64,${(await readFile(path.join(outDir, tag, `${v}.jpg`))).toString('base64')}">`
    rows += `</div><figcaption>${VIEWS[v][0]}: ${tags.join(', ')}</figcaption></figure>`
  }
  const html = `<!doctype html><meta charset="utf-8"><title>Shadows</title><style>
    body{margin:24px;background:#111;color:#ddd;font:13px system-ui}h1{font-size:18px}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
    figure{margin:0}figure div{display:grid;gap:3px}img{width:100%;display:block}figcaption{color:#888;font-size:11px;margin-top:4px}</style>
    <h1>Shadows: ${tags.join(', ')}</h1><div class="grid">${rows}</div>`
  await writeFile(path.join(outDir, 'sheet.html'), html)
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } })
  await page.goto(`file://${path.join(outDir, 'sheet.html')}`)
  await page.screenshot({ path: path.join(outDir, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 88 })
  await browser.close()
  console.log(path.join(outDir, 'sheet.jpg'))
} else {
  const tag = typeof args.tag === 'string' ? args.tag : 'before'
  await mkdir(path.join(outDir, tag), { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  for (let v = 0; v < VIEWS.length; v++) {
    await page.goto(`${url}/?${VIEWS[v][1]}&format=16x9`)
    await page.waitForFunction(() => document.querySelector('.tool-frame canvas')?.dataset.settled === 'true', null, { timeout: 180_000 })
    await page.waitForTimeout(300)
    // Hides the hint, then a screenshot: a WebGL canvas reads back black once its frame is shown.
    await page.addStyleTag({ content: '.tool-frame > :not(canvas){visibility:hidden}' })
    await page.locator('.tool-frame canvas').screenshot({ path: path.join(outDir, tag, `${v}.jpg`), type: 'jpeg', quality: 90 })
  }
  await browser.close()
  console.log(tag, 'done')
}
