import { describe, expect, it } from 'vitest'
import { getPack, PACK_IDS } from '@/light'
import { defaultMix, linkMix, MIX_STEP, mixPercents, parseMix, formatMix, setStep } from '@/light/color/mix'
import { ALL_COLORS, COLOR_PAIRS, optionMix, optionNames, pairMix, shownOption } from './colorPairs'

describe('the premade color pairs', () => {
  it('are three for every pack, each two of the pack\'s own colors, with the pairs Toga named in Bold', () => {
    for (const id of PACK_IDS) {
      const names = getPack(id).colors.map((color) => color.name)
      expect(COLOR_PAIRS[id], id).toHaveLength(3)
      expect(new Set(COLOR_PAIRS[id].map((pair) => pair.name)).size, id).toBe(3)
      for (const pair of COLOR_PAIRS[id]) {
        expect(pair.colors, pair.name).toHaveLength(2)
        for (const [name] of pair.colors) expect(names, pair.name).toContain(name)
      }
    }
    expect(COLOR_PAIRS.bold.map((pair) => pair.colors.map(([name]) => name))).toEqual([
      ['Meta Blue', 'Cyan'],
      ['Yellow', 'Orange-red'],
      ['Meta Blue', 'Yellow'],
    ])
  })

  it('set their two colors on the sliders\' 5% steps, adding up to 100, with the other colors off', () => {
    for (const id of PACK_IDS) {
      const pack = getPack(id)
      for (const pair of COLOR_PAIRS[id]) {
        const percents = mixPercents(pack, pairMix(pack, pair))
        expect(percents.reduce((sum, percent) => sum + percent, 0), pair.name).toBe(100)
        expect(percents.filter((percent) => percent > 0), pair.name).toHaveLength(2)
        for (const percent of percents) expect(percent % Math.round(MIX_STEP * 100), pair.name).toBe(0)
        for (const [name, percent] of pair.colors) expect(percents[pack.colors.findIndex((color) => color.name === name)], pair.name).toBe(percent)
      }
    }
  })

  it('come back from a link as they were set', () => {
    for (const id of PACK_IDS) {
      const pack = getPack(id)
      for (const pair of COLOR_PAIRS[id]) {
        const mix = pairMix(pack, pair)
        expect(parseMix(pack, formatMix(pack, mix)).shares, pair.name).toEqual(linkMix(pack, mix).shares)
        expect(shownOption(id, parseMix(pack, formatMix(pack, mix))), pair.name).toBe(pair.name)
      }
    }
  })

  it('"All colors" sets the pack\'s default mix', () => {
    for (const id of PACK_IDS) expect(optionMix(id, ALL_COLORS)).toEqual(defaultMix(getPack(id)))
  })

  it('start with "All colors" in Primary and Atmospheric only; Bold and Elemental list just their pairs and ring nothing while every color is on', () => {
    for (const id of PACK_IDS) {
      const pairs = COLOR_PAIRS[id].map((pair) => pair.name)
      const withAll = id === 'primary' || id === 'atmospheric'
      expect(optionNames(id), id).toEqual(withAll ? [ALL_COLORS, ...pairs] : pairs)
      expect(shownOption(id, defaultMix(getPack(id))), id).toBe(withAll ? ALL_COLORS : null)
    }
  })

  it('ring a pair while its two colors are on, through slider moves, "All colors" while every color is on, and nothing otherwise', () => {
    const bold = getPack('bold')
    const [blueCyan] = COLOR_PAIRS.bold
    const picked = pairMix(bold, blueCyan)
    expect(shownOption('bold', picked)).toBe(blueCyan.name)
    expect(shownOption('bold', setStep(bold, picked, 0, 0.75))).toBe(blueCyan.name)
    expect(shownOption('primary', defaultMix(getPack('primary')))).toBe(ALL_COLORS)
    expect(shownOption('atmospheric', defaultMix(getPack('atmospheric')))).toBe(ALL_COLORS)
    // Cyan and Orange-red is no premade pair, and three colors are neither a pair nor all.
    expect(shownOption('bold', parseMix(bold, 'cyan:50,orange-red:50'))).toBeNull()
    expect(shownOption('bold', parseMix(bold, 'meta-blue:50,cyan:25,yellow:25'))).toBeNull()
  })
})
