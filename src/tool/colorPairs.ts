import { getPack, type ColorPack, type PackId } from '@/light'
import { defaultMix, isColorOn, mixFromShares, type ColorMix } from '@/light/color/mix'

/** A premade pair of a pack's colors, or a few more: each color by its name in the pack, with its percent of the picture. */
export interface ColorPair {
  name: string
  colors: readonly (readonly [name: string, percent: number])[]
}

/**
 * The premade pairs under each pack's strips, over the color sliders (Toga, 2026-12-10: "add another module that
 * includes a few premade color pairs", "Blue and teal", "Yellow and orange", "blue and yellow"; teal is the pack's
 * Cyan). Picking one turns the pack's other colors off and sets the two at these percents, which the sliders then
 * adjust. Bold's three are the ones Toga named. The other packs' pairs and every percent are first guesses. Bold has a
 * fourth option of three colors (Toga, 2026-12-10: "Add this combination to the bold color pack: blue, teal, yellow").
 */
export const COLOR_PAIRS: Readonly<Record<PackId, readonly ColorPair[]>> = {
  primary: [
    { name: 'Blue & White', colors: [['Meta Blue', 60], ['White', 40]] },
    { name: 'Blue & Black', colors: [['Meta Blue', 60], ['Near-black', 40]] },
    { name: 'White & Black', colors: [['White', 50], ['Near-black', 50]] },
  ],
  bold: [
    { name: 'Blue & Cyan', colors: [['Meta Blue', 60], ['Cyan', 40]] },
    { name: 'Yellow & Orange', colors: [['Yellow', 50], ['Orange-red', 50]] },
    { name: 'Blue & Yellow', colors: [['Meta Blue', 60], ['Yellow', 40]] },
    { name: 'Blue, Cyan & Yellow', colors: [['Meta Blue', 50], ['Cyan', 25], ['Yellow', 25]] },
  ],
  elemental: [
    { name: 'Blue & Lime', colors: [['Meta Blue', 60], ['Lime', 40]] },
    { name: 'Forest & Lime', colors: [['Forest', 50], ['Lime', 50]] },
    { name: 'Blue & Plum', colors: [['Meta Blue', 60], ['Plum', 40]] },
    // Toga, 2026-12-11: "add sand to blue". Sand is the pack's Tan. Saffron disallows Tan next to Meta Blue.
    { name: 'Sand & Blue', colors: [['Tan', 50], ['Meta Blue', 50]] },
    // Toga, 2026-12-11: "add sand, blue, and lime as a combination".
    { name: 'Sand, Blue & Lime', colors: [['Tan', 35], ['Meta Blue', 40], ['Lime', 25]] },
    // Toga, 2026-12-11: "also add tan, blue, plum as a combo". Saffron disallows Tan next to Meta Blue and to Plum.
    { name: 'Sand, Blue & Plum', colors: [['Tan', 35], ['Meta Blue', 40], ['Plum', 25]] },
    // Toga, 2026-12-11, with a picture of the sliders at these percents and Forest off: "add this as a default too".
    { name: 'Sand, Lime, Blue & Plum', colors: [['Tan', 20], ['Lime', 20], ['Meta Blue', 35], ['Plum', 25]] },
  ],
  atmospheric: [
    { name: 'Blue & Ice', colors: [['Meta Blue', 60], ['Ice', 40]] },
    { name: 'Steel & Ice', colors: [['Steel', 50], ['Ice', 50]] },
    { name: 'Blue & Steel', colors: [['Meta Blue', 60], ['Steel', 40]] },
  ],
}

/** The name of the option that brings every color of the pack back, at the pack's default mix. */
export const ALL_COLORS = 'All colors'

/**
 * The packs whose options start with "All colors". Bold and Elemental have only their pairs (Toga, 2026-12-10: "Remove
 * All colors option from Bold and Elemental"), so there every color is on only until a pair is picked, or again once
 * the sliders turn the others back on.
 */
export const ALL_COLORS_PACKS: readonly PackId[] = ['primary', 'atmospheric']

/** The names of the pack's options in panel order: "All colors" where the pack has it, then its pairs. */
export function optionNames(packId: PackId): string[] {
  return [...(ALL_COLORS_PACKS.includes(packId) ? [ALL_COLORS] : []), ...COLOR_PAIRS[packId].map((pair) => pair.name)]
}

/**
 * The options' key in the panel, set on their tiles as `data-dial-path` (TilePicker). No DialKit control has it, so
 * their slot sits right after the pack strips' (ToolPanel), and no link parameter has it either: a link keeps a pair as
 * its `mix=`.
 */
export const PAIR_PATH = 'pair'

/** The mix a pair sets: its two colors at their percents and the pack's other colors off. */
export function pairMix(pack: ColorPack, pair: ColorPair): ColorMix {
  const shares = pack.colors.map((color) => pair.colors.find(([name]) => name === color.name)?.[1] ?? 0)
  const mix = mixFromShares(pack, shares)
  if (!mix || pair.colors.some(([name]) => !pack.colors.some((color) => color.name === name))) throw new Error(`${pair.name} is not a pair of ${pack.id}`)
  return mix
}

/** The mix an option sets, by its name: a pair's, or the pack's default mix for "All colors". */
export function optionMix(packId: PackId, name: string): ColorMix {
  const pack = getPack(packId)
  const pair = COLOR_PAIRS[packId].find((candidate) => candidate.name === name)
  return pair ? pairMix(pack, pair) : defaultMix(pack)
}

/**
 * The mix a pack starts on: its first option's (Toga, 2026-12-10: "For each color pack, make the first combination the
 * default combination to show"). That is "All colors" in Primary and Atmospheric and the first pair in Bold and
 * Elemental, where the picture should not start on every color ("All colors for bold should never occur").
 */
export function startMix(packId: PackId): ColorMix {
  return optionMix(packId, optionNames(packId)[0])
}

/**
 * The option the mix shows, by which colors are on: a pair while exactly its two colors are on, whatever their
 * percents, so the ring stays through slider adjustments; "All colors" while every color is on, in a pack that has
 * that option; null otherwise.
 */
export function shownOption(packId: PackId, mix: ColorMix): string | null {
  const pack = getPack(packId)
  const on = pack.colors.filter((_, index) => isColorOn(mix, index)).map((color) => color.name)
  if (on.length === pack.colors.length) return ALL_COLORS_PACKS.includes(packId) ? ALL_COLORS : null
  const pair = COLOR_PAIRS[packId].find((candidate) => on.length === candidate.colors.length && candidate.colors.every(([name]) => on.includes(name)))
  return pair?.name ?? null
}
