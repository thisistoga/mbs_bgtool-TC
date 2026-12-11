import { describe, expect, it } from 'vitest'
import { defaultMix } from '../../color/mix'
import { getPack, PACKS } from '../../color/packs'
import { fanOrder, rushPointTable } from '../../color/rushPointStage'
import { isSaffronAllowed } from '../../color/saffron'
import { composePoint, fanCdf, FAN_STEPS, pointLayout } from './point'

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

  it('starts the fan where a dragged line starts and points it along the line, faster for a longer line', () => {
    const short = pointLayout(3, 16 / 9, { from: [0.5, 0.5], to: [0.6, 0.5] })
    const long = pointLayout(3, 16 / 9, { from: [0.5, 0.5], to: [1, 0.5] })
    expect(short.point).toEqual([0, 0])
    expect(short.axis).toBeCloseTo(0)
    expect(long.speed).toBeGreaterThan(short.speed)
    expect(pointLayout(3, 16 / 9, { from: [0.2, 0.8], to: [0.2, 0.1] }).axis).toBeCloseTo(-Math.PI / 2)
  })

  it("reads a color's place from the share of the frame's area, from 0 at the axis to 1 behind it", () => {
    for (const aspect of FORMATS) {
      for (const seed of [1, 2, 5, 8, 40]) {
        for (const drag of [undefined, { from: [0.4, 0.6], to: [0.9, 0.3] }] as const) {
          const cdf = fanCdf(pointLayout(seed, aspect, drag), aspect)
          expect(cdf).toHaveLength(FAN_STEPS)
          expect(cdf[0]).toBe(0)
          expect(cdf[FAN_STEPS - 1]).toBeCloseTo(1)
          for (let i = 1; i < FAN_STEPS; i++) expect(cdf[i]).toBeGreaterThanOrEqual(cdf[i - 1])
        }
      }
    }
  })

  it('keeps the design when the pack changes', () => {
    const design = (pack: string) => {
      const { params } = composePoint({ pack: getPack(pack as 'bold'), controls: { intensity: 0.5, softness: 0.5, mood: 0.5 }, seed: 7, aspect: 16 / 9 })
      return [params.point, params.axis, params.bend, params.skew, params.cdf]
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

  it('keeps every streak under white, so white type reads over it, unless the color itself is lighter', () => {
    for (const pack of PACKS) {
      const table = rushPointTable(pack, defaultMix(pack), null)
      table.pale.forEach((lab, i) => expect(lab[0]).toBeLessThanOrEqual(Math.max(0.9, table.mid[i][0]) + 1e-6))
      table.deep.forEach((lab, i) => expect(lab[0]).toBeLessThanOrEqual(table.mid[i][0]))
    }
  })
})
