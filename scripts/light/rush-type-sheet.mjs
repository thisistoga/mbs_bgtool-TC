// Renders Rush pictures with the sample headline on, on the tool page of a running dev server, one set per --tag;
// --sheet puts the sets named in --tags side by side (Toga, 2026-12-11: Rush's whites under white type).
// Usage: node scripts/light/rush-type-sheet.mjs --tag before
//        node scripts/light/rush-type-sheet.mjs --sheet --tags before,after
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { parseArgs } from './lib/args.mjs'
import { ROOT } from './lib/harness.mjs'

const args = parseArgs()
const url = typeof args.url === 'string' ? args.url.replace(/\/$/, '') : 'http://localhost:3000'
const outDir = path.resolve(ROOT, 'artifacts/rush-type')
const VIEWS = [
  ['Primary, all colors, seed 1', 'pack=primary&seed=1'],
  ['Primary, all colors, seed 4', 'pack=primary&seed=4'],
  ['Primary, Blue & White, seed 7', 'pack=primary&mix=meta-blue:60,white:40&seed=7'],
  ['Atmospheric, all colors, seed 1', 'pack=atmospheric&seed=1'],
  ['Atmospheric, Steel & Ice, seed 2', 'pack=atmospheric&mix=steel:50,ice:50&seed=2'],
  ['Bold, Blue & Cyan, seed 1', 'pack=bold&mix=meta-blue:60,cyan:40&seed=1'],
  ['Bold, Yellow & Orange, seed 1', 'pack=bold&mix=yellow:50,orange-red:50&seed=1'],
  ['Elemental, Blue & Lime, seed 3', 'pack=elemental&mix=meta-blue:60,lime:40&seed=3'],
]

if (args.sheet) {
  const tags = String(args.tags ?? 'before,after').split(',')
  let rows = ''
  for (let v = 0; v < VIEWS.length; v++) {
    rows += `<figure><div style="grid-template-columns:repeat(${tags.length},1fr)">`
    for (const tag of tags) rows += `<img src="data:image/jpeg;base64,${(await readFile(path.join(outDir, tag, `${v}.jpg`))).toString('base64')}">`
    rows += `</div><figcaption>${VIEWS[v][0]}: ${tags.join(', ')}</figcaption></figure>`
  }
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:24px;background:#111;color:#ddd;font:13px system-ui}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
    figure{margin:0}figure div{display:grid;gap:3px}img{width:100%;display:block}figcaption{color:#999;font-size:12px;margin-top:4px}</style><div class="grid">${rows}</div>`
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
    await page.goto(`${url}/?mood=rush&look=split&${VIEWS[v][1]}&format=16x9`)
    await page.waitForFunction(() => document.querySelector('.tool-frame canvas')?.dataset.settled === 'true', null, { timeout: 180_000 })
    await page.locator('[role="radio"][aria-label="Center"]').click()
    await page.waitForTimeout(600)
    await page.addStyleTag({ content: '.tool-frame > svg, .tool-hint{visibility:hidden}' })
    await page.locator('.tool-frame').screenshot({ path: path.join(outDir, tag, `${v}.jpg`), type: 'jpeg', quality: 90 })
  }
  await browser.close()
  console.log(tag, 'done')
}
