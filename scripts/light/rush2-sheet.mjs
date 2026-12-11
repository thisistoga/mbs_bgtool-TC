// Renders Rush Part Two (mood=rush2) on the tool page of a running dev server and puts the pictures on one sheet
// (Toga, 2026-12-11: the one-point perspective Rush experiment).
// Usage: node scripts/light/rush2-sheet.mjs --set packs      every pack's first color mixes, seeds 1 to 4, 16:9
//        node scripts/light/rush2-sheet.mjs --set seeds      Bold, seeds 1 to 12
//        node scripts/light/rush2-sheet.mjs --set formats    9:16, 1:1 and 4:5
//        node scripts/light/rush2-sheet.mjs --set type       with the sample headline on
//        add --mood rush to render today's Rush with the same views
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { parseArgs } from './lib/args.mjs'
import { ROOT } from './lib/harness.mjs'

const args = parseArgs()
const url = typeof args.url === 'string' ? args.url.replace(/\/$/, '') : 'http://localhost:3000'
const set = typeof args.set === 'string' ? args.set : 'packs'
const mood = typeof args.mood === 'string' ? args.mood : 'rush2'
const outDir = path.resolve(ROOT, 'artifacts/rush2', `${set}-${mood}`)

const MIXES = [
  ['Bold, Blue & Cyan', 'pack=bold&mix=meta-blue:60,cyan:40'],
  ['Bold, Yellow & Orange', 'pack=bold&mix=yellow:50,orange-red:50'],
  ['Bold, Blue, Cyan & Yellow', 'pack=bold&mix=meta-blue:50,cyan:25,yellow:25'],
  ['Bold, all colors', 'pack=bold'],
  ['Primary, all colors', 'pack=primary'],
  ['Primary, Blue & White', 'pack=primary&mix=meta-blue:60,white:40'],
  ['Atmospheric, all colors', 'pack=atmospheric'],
  ['Atmospheric, Steel & Ice', 'pack=atmospheric&mix=steel:50,ice:50'],
  ['Elemental, all colors', 'pack=elemental'],
  ['Elemental, Blue & Lime', 'pack=elemental&mix=meta-blue:60,lime:40'],
  ['Elemental, Sand, Lime, Blue & Plum', 'pack=elemental&mix=tan:20,lime:20,meta-blue:35,plum:25'],
  ['Primary, Meta Blue alone', 'pack=primary&mix=meta-blue:100'],
]

const SETS = {
  packs: { columns: 4, views: MIXES.map(([name, query], i) => [`${name}, seed ${(i % 8) + 1}`, `${query}&seed=${(i % 8) + 1}&format=16x9`]) },
  seeds: { columns: 4, views: Array.from({ length: 12 }, (_, i) => [`Bold, all colors, seed ${i + 1}`, `pack=bold&seed=${i + 1}&format=16x9`]) },
  formats: {
    columns: 6,
    views: ['9x16', '1x1', '4x5'].flatMap((format) =>
      [
        ['Bold, all colors', 'pack=bold', 1],
        ['Bold, all colors', 'pack=bold', 2],
        ['Elemental, all colors', 'pack=elemental', 3],
        ['Primary, all colors', 'pack=primary', 6],
      ].map(([name, query, seed]) => [`${name}, seed ${seed}, ${format}`, `${query}&seed=${seed}&format=${format}`]),
    ),
  },
  type: {
    columns: 4,
    headline: true,
    views: [0, 1, 3, 4, 5, 7, 8, 10].map((m, i) => [`${MIXES[m][0]}, seed ${i + 1}`, `${MIXES[m][1]}&seed=${i + 1}&format=16x9`]),
  },
  tall: {
    columns: 6,
    views: [
      ['Bold, all colors', 'pack=bold', 1],
      ['Bold, all colors', 'pack=bold', 3],
      ['Bold, all colors', 'pack=bold', 5],
      ['Bold, all colors', 'pack=bold', 6],
      ['Bold, even mix', 'pack=bold&mix=meta-blue:30,cyan:20,yellow:25,orange-red:25', 2],
      ['Bold, even mix', 'pack=bold&mix=meta-blue:30,cyan:20,yellow:25,orange-red:25', 7],
      ['Elemental, Sand, Lime, Blue & Plum', 'pack=elemental&mix=tan:20,lime:20,meta-blue:35,plum:25', 4],
      ['Elemental, all colors', 'pack=elemental', 8],
      ['Primary, all colors', 'pack=primary', 9],
      ['Atmospheric, all colors', 'pack=atmospheric', 10],
      ['Bold, Yellow & Orange', 'pack=bold&mix=yellow:50,orange-red:50', 11],
      ['Bold, Blue & Cyan', 'pack=bold&mix=meta-blue:60,cyan:40', 12],
    ].map(([name, query, seed]) => [`${name}, seed ${seed}`, `${query}&seed=${seed}&format=9x16`]),
  },
  drags: {
    columns: 4,
    views: [
      ['from the center, to the right', 'from=0.5,0.5&to=0.95,0.5'],
      ['from the center, short', 'from=0.5,0.5&to=0.6,0.45'],
      ['from the left third, up', 'from=0.3,0.6&to=0.35,0.05'],
      ['from the bottom middle, up', 'from=0.5,1.05&to=0.5,0.1'],
      ['from the top right, down left', 'from=0.9,0.1&to=0.3,0.8'],
      ['from the lower left, long', 'from=0.1,0.9&to=0.95,0.2'],
      ['from the right edge, short', 'from=1,0.5&to=0.85,0.5'],
      ['from the upper left, across', 'from=0.15,0.2&to=0.9,0.3'],
    ].map(([name, query], i) => [`Bold, all colors, ${name}`, `pack=${i % 2 ? 'elemental' : 'bold'}&seed=1&format=16x9&${query}`]),
  },
}

const { columns, views, headline } = SETS[set]
await mkdir(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
let figures = ''
for (let v = 0; v < views.length; v++) {
  await page.goto(`${url}/?mood=${mood}&${views[v][1]}`)
  await page.waitForFunction(() => document.querySelector('.tool-frame canvas')?.dataset.settled === 'true', null, { timeout: 180_000 })
  if (headline) await page.locator('[role="radio"][aria-label="Center"]').click()
  await page.waitForTimeout(600)
  await page.addStyleTag({ content: '.tool-frame > svg, .tool-hint{visibility:hidden}' })
  const file = path.join(outDir, `${v}.jpg`)
  await page.locator('.tool-frame').screenshot({ path: file, type: 'jpeg', quality: 90 })
  figures += `<figure><img src="data:image/jpeg;base64,${(await readFile(file)).toString('base64')}"><figcaption>${views[v][0]}</figcaption></figure>`
}
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:20px;background:#111;color:#ddd;font:13px system-ui}.grid{display:grid;grid-template-columns:repeat(${columns},1fr);gap:14px;align-items:start}
  figure{margin:0}img{width:100%;display:block}figcaption{color:#999;font-size:12px;margin-top:4px}</style><div class="grid">${figures}</div>`
await writeFile(path.join(outDir, 'sheet.html'), html)
await page.setViewportSize({ width: 1800, height: 1000 })
await page.goto(`file://${path.join(outDir, 'sheet.html')}`)
await page.screenshot({ path: path.join(outDir, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 86 })
await browser.close()
console.log(path.join(outDir, 'sheet.jpg'))
