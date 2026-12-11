import { describe, expect, it } from 'vitest'
import { defaultMix } from '../../color/mix'
import { getPack, PACKS } from '../../color/packs'
import { fanOrder, PALE_TOP, rushPointTable } from '../../color/rushPointStage'
import { isSaffronAllowed } from '../../color/saffron'
import { composePoint, fanField, FAN_STEPS, MAX_STREAKS, pointLayout, streaks } from './point'

const FORMATS = [16 / 9, 9 / 16, 1, 4 / 5]

describe('Rush Part Two', () => {
  it('puts the vanishing point outside the frame for every seed and format', () => {
    for (const aspect of FORMATS) {
      const [hw, hh] = [Math.max(aspect, 1) / 2, Math.max(1 / aspect, 1) / 2]
      for (let seed = 1; seed <= 100; seed++) {
        const { point } = pointLayout(seed, aspect)
        expect(Math.abs(point[0]) > hw || Math.abs(point[1]) > hh).toBe(true)
      }
    }
  })

  it('puts the point where a dragged line starts and sweeps the colors round the line, faster for a longer line', () => {
    const short = pointLayout(3, 16 / 9, { from: [0.5, 0.5], to: [0.6, 0.5] })
    const long = pointLayout(3, 16 / 9, { from: [0.5, 0.5], to: [1, 0.5] })
    expect(short.point).toEqual([0, 0])
    expect(short.axis).toBeCloseTo(0)
    expect(short.around).toBe(true)
    expect(pointLayout(3, 16 / 9).around).toBe(false)
    expect(long.speed).toBeGreaterThan(short.speed)
    expect(pointLayout(3, 16 / 9, { from: [0.2, 0.8], to: [0.2, 0.1] }).axis).toBeCloseTo(-Math.PI / 2)
  })

  it("reads a color's place from the share of the frame's area under it, from 0 to 1", () => {
    for (const aspect of FORMATS) {
      for (const seed of [1, 2, 5, 8, 40]) {
        for (const drag of [undefined, { from: [0.4, 0.6], to: [0.9, 0.3] }] as const) {
          const { cdf } = fanField(pointLayout(seed, aspect, drag), seed, aspect)
          expect(cdf).toHaveLength(FAN_STEPS)
          expect(cdf[0]).toBe(0)
          expect(cdf[FAN_STEPS - 1]).toBeCloseTo(1)
          for (let i = 1; i < FAN_STEPS; i++) expect(cdf[i]).toBeGreaterThanOrEqual(cdf[i - 1])
        }
      }
    }
  })

  it('keeps the patches the same size across the rays in every format, in tables that repeat cleanly', () => {
    for (const aspect of FORMATS) {
      for (let seed = 1; seed <= 16; seed++) {
        const { cells, rows } = pointLayout(seed, aspect)
        expect(cells % 8).toBe(0)
        expect(cells).toBeGreaterThanOrEqual(8)
        expect(rows).toBeGreaterThan(0)
      }
    }
  })

  it('keeps the design when the pack changes', () => {
    const design = (pack: string) => {
      const { params } = composePoint({ pack: getPack(pack as 'bold'), controls: { intensity: 0.5, softness: 0.5, mood: 0.5 }, seed: 7, aspect: 16 / 9 })
      return [params.point, params.axis, params.bend, params.cells, params.cdf, params.patchTable]
    }
    expect(design('bold')).toEqual(design('elemental'))
  })

  it('lays the colors that are on in an order the pack allows, each as wide as its share, with Meta Blue in the half behind', () => {
    for (const pack of PACKS) {
      const all = pack.colors.map((_, index) => index)
      const order = fanOrder(pack, all)
      expect([...order].sort()).toEqual(all)
      for (let i = 1; i < order.length; i++) expect(isSaffronAllowed(pack.id, pack.colors[order[i - 1]].name, pack.colors[order[i]].name)).toBe(true)
      expect(order.findIndex((index) => pack.colors[index].name === 'Meta Blue')).toBeGreaterThanOrEqual((order.length - 1) / 2)
      const table = rushPointTable(pack, defaultMix(pack), null)
      expect(table.shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1)
      table.bounds.forEach((bound, i) => expect(bound).toBeCloseTo(table.shares.slice(0, i + 1).reduce((a, b) => a + b, 0)))
    }
  })

  it('keeps every patch a shade of its color and under white, unless the color itself is lighter', () => {
    for (const pack of PACKS) {
      const table = rushPointTable(pack, defaultMix(pack), null)
      table.pale.forEach((lab, i) => expect(lab[0]).toBeLessThanOrEqual(Math.max(PALE_TOP, table.mid[i][0]) + 1e-6))
      table.deep.forEach((lab, i) => expect(lab[0]).toBeLessThanOrEqual(table.mid[i][0]))
    }
  })

  it('gives every seed one or two white streaks and one or two dark ones, apart and off the frame edges', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const list = streaks(seed)
      expect(list).toHaveLength(MAX_STREAKS * 4)
      const rows = Array.from({ length: MAX_STREAKS }, (_, i) => list.slice(4 * i, 4 * i + 4))
      const white = rows.filter((row) => row[2] > 0).length
      const dark = rows.filter((row) => row[2] < 0).length
      expect(white === 1 || white === 2).toBe(true)
      expect(dark === 1 || dark === 2).toBe(true)
      rows.forEach(([at, width], i) => {
        expect(at).toBeGreaterThan(0.1)
        expect(at).toBeLessThan(0.9)
        expect(Math.abs(width)).toBeGreaterThan(0.01)
        // A shadow is wider than a white streak, and only a shadow's width has a sign.
        if (rows[i][2] > 0) expect(width).toBeLessThan(0.03)
        if (rows[i][2] < 0) expect(Math.abs(width)).toBeGreaterThan(0.03)
        if (i > 0) expect(at - rows[i - 1][0]).toBeGreaterThan(0.05)
      })
    }
  })

  it('draws a shadow as a deeper shade of each color it falls on, and the white streaks white', () => {
    for (const pack of PACKS) {
      const table = rushPointTable(pack, defaultMix(pack), null)
      expect(table.white[0]).toBeGreaterThan(0.97)
      expect(table.shadow).toHaveLength(table.mid.length)
      table.shadow.forEach((lab, i) => {
        // Never lighter than the color's own deep shade, and a light color keeps most of its lightness.
        expect(lab[0]).toBeLessThanOrEqual(table.deep[i][0] + 1e-6)
        if (table.mid[i][0] > 0.85) expect(lab[0]).toBeGreaterThan(0.6)
      })
    }
  })

  it('falls to either side of a shadow\'s firm edge, by seed', () => {
    const widths = Array.from({ length: 60 }, (_, i) => streaks(i + 1)).flatMap((list) => Array.from({ length: MAX_STREAKS }, (_, i) => list.slice(4 * i, 4 * i + 4)).filter((row) => row[2] < 0).map((row) => row[1]))
    expect(widths.some((width) => width > 0)).toBe(true)
    expect(widths.some((width) => width < 0)).toBe(true)
  })
})
