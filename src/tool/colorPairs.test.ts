import { describe, expect, it } from 'vitest'
import { getPack, PACK_IDS } from '@/light'
import { defaultMix, linkMix, MIX_STEP, mixPercents, parseMix, formatMix, setStep } from '@/light/color/mix'
import { ALL_COLORS, COLOR_PAIRS, optionMix, optionNames, pairMix, shownOption, startMix } from './colorPairs'
import { openingState, parseQuery, toQuery } from './state'

describe('the premade color pairs', () => {
  it('are three pairs or four options for every pack, each of the pack\'s own colors, with the pairs Toga named in Bold and Bold\'s fourth option of three colors', () => {
    for (const id of PACK_IDS) {
      const names = getPack(id).colors.map((color) => color.name)
      expect(COLOR_PAIRS[id], id).toHaveLength(id === 'bold' ? 4 : id === 'elemental' ? 7 : 3)
      expect(new Set(COLOR_PAIRS[id].map((pair) => pair.name)).size, id).toBe(COLOR_PAIRS[id].length)
      for (const [index, pair] of COLOR_PAIRS[id].entries()) {
        expect(pair.colors, pair.name).toHaveLength(id === 'elemental' && index === 6 ? 4 : (id === 'bold' && index === 3) || (id === 'elemental' && index >= 4) ? 3 : 2)
        for (const [name] of pair.colors) expect(names, pair.name).toContain(name)
      }
    }
    expect(COLOR_PAIRS.bold.map((pair) => pair.colors.map(([name]) => name))).toEqual([
      ['Meta Blue', 'Cyan'],
      ['Yellow', 'Orange-red'],
      ['Meta Blue', 'Yellow'],
      ['Meta Blue', 'Cyan', 'Yellow'],
    ])
  })

  it('set their two colors on the sliders\' 5% steps, adding up to 100, with the other colors off', () => {
    for (const id of PACK_IDS) {
      const pack = getPack(id)
      for (const pair of COLOR_PAIRS[id]) {
        const percents = mixPercents(pack, pairMix(pack, pair))
        expect(percents.reduce((sum, percent) => sum + percent, 0), pair.name).toBe(100)
        expect(percents.filter((percent) => percent > 0), pair.name).toHaveLength(pair.colors.length)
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

  it('start each pack on its first option: the first pair in Bold and Elemental, "All colors" in Primary and Atmospheric', () => {
    for (const id of PACK_IDS) expect(shownOption(id, startMix(id)), id).toBe(optionNames(id)[0])
    expect(shownOption('bold', startMix('bold'))).toBe('Blue & Cyan')
  })

  it('open a plain link on its pack\'s first combination, and a link that names a pack as before', () => {
    const plain = openingState({})
    expect(shownOption(plain.pack, plain.mix)).toBe('Blue & Cyan')
    // The address the page then writes names the mix, so a reload keeps it.
    expect(openingState(new URLSearchParams(toQuery(plain))).mix).toEqual(plain.mix)
    expect(openingState({ pack: 'bold', seed: '3' })).toEqual(parseQuery({ pack: 'bold', seed: '3' }))
    expect(openingState({ mix: 'meta-blue:50,cyan:25,yellow:25' })).toEqual(parseQuery({ mix: 'meta-blue:50,cyan:25,yellow:25' }))
  })

  it('ring a pair while its two colors are on, through slider moves, "All colors" while every color is on, and nothing otherwise', () => {
    const bold = getPack('bold')
    const [blueCyan] = COLOR_PAIRS.bold
    const picked = pairMix(bold, blueCyan)
    expect(shownOption('bold', picked)).toBe(blueCyan.name)
    expect(shownOption('bold', setStep(bold, picked, 0, 0.75))).toBe(blueCyan.name)
    expect(shownOption('primary', defaultMix(getPack('primary')))).toBe(ALL_COLORS)
    expect(shownOption('atmospheric', defaultMix(getPack('atmospheric')))).toBe(ALL_COLORS)
    // Cyan and Orange-red is no premade pair, and neither are Meta Blue, Cyan and Orange-red.
    expect(shownOption('bold', parseMix(bold, 'cyan:50,orange-red:50'))).toBeNull()
    expect(shownOption('bold', parseMix(bold, 'meta-blue:50,cyan:25,yellow:25'))).toBe('Blue, Cyan & Yellow')
    expect(shownOption('bold', parseMix(bold, 'meta-blue:50,cyan:25,orange-red:25'))).toBeNull()
  })
})
