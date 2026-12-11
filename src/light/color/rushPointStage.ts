import type { UniformMap } from '../scene'
import { defaultMix, mixColors, mixFromShares, type ColorMix } from './mix'
import { linearToOklab } from './oklab'
import { getPack, isPackId, type ColorPack, type PackId } from './packs'
import { rampFor, rampOklab } from './ramps'
import { saffronOrder } from './saffron'
import { hexToLinear } from './srgb'
import type { ColorStageInput, PreparedColorStage } from './stage'
import { groundColor, lightGroundLevel } from './stageLight'

/**
 * The colors of Rush Part Two (`rush.point`, an experiment; Toga, 2026-12-11). The recipe gives each pixel a place
 * along the fan (0 to 1, by the frame's area), a tone and the glow over the vanishing point. Here the pack's colors
 * that are on lie along the place in the pack's allowed order (`saffronOrder`), each as wide as its share, and blend
 * into their neighbours in Oklab. The tone moves a color through its own deeper and paler shades (its ramp), and a
 * shadow takes it deeper along the same ramp, so a shadow in Yellow is gold, never olive, and nothing goes to white.
 */

type Lab = [number, number, number]

const MAX_STOPS = 5
/** How far under and over its swatch (Oklab L) a color's deepest and palest streaks go; a light color goes less deep, so Yellow stays yellow. */
const DEEPER = 0.3
const DEEPER_LIGHT = 0.07
const PALER = 0.16
/** The palest any patch goes: a light shade of its color, not white. A color lighter than this keeps its swatch. */
export const PALE_TOP = 0.94
/** The glow over the vanishing point: this far over the lightest color on, and how much of it shows. */
const GLOW_OVER = 0.16
const GLOW_SHARE = 0.88
/** A blend between two colors is at most this wide (place units) to each side of their boundary, and at least this. */
const BLEND_MOST = 0.17
/** The white streaks (Toga, 2026-12-11): how light they are. */
const STREAK_WHITE: Lab = [0.985, 0, 0]
/**
 * The shadows (Toga, 2026-12-11: "make the black streaks feel more like a shadow than just a black streak"). A shadow
 * takes each color it falls on to a deeper shade of that color: this far under the swatch (Oklab L) for a dark or
 * middle color (Meta Blue to navy) and less for a light one, so Yellow in shadow is gold and never olive or brown.
 */
const SHADOW_UNDER = 0.4
const SHADOW_UNDER_LIGHT = 0.12
/** Swatches from this lightness to this one go from the full drop to the light colors' drop. */
const SHADOW_LIGHT_FROM = 0.5
const SHADOW_LIGHT_TO = 0.8
/** The deepest a shadow goes, and how much of it shows where it is strongest. */
const SHADOW_FLOOR = 0.08
const SHADOW_SHARE = 0.92
/** A white streak shows less of its white than a dark streak does of its dark, so it is a very light tint of the color under it, not pure white (Toga, 2026-12-11). */
const STREAK_WHITE_SHARE = 0.6
const BLEND_LEAST = 0.04

const labOf = (hex: string): Lab => linearToOklab(hexToLinear(hex)) as Lab

/** A color's shade at Oklab lightness L: along its ramp, or its own hue with the chroma eased where it has no ramp. */
function shade(hex: string, pack: PackId, L: number): Lab {
  const ramp = rampFor(hex, pack)
  if (ramp) return rampOklab(ramp, L) as Lab
  const [own, a, b] = labOf(hex)
  const keep = 1 - 0.35 * Math.min(1, Math.abs(L - own) / 0.3)
  return [L, a * keep, b * keep]
}

/**
 * The colors' order along the fan, from its axis to straight behind it: the pack's allowed order (`saffronOrder`),
 * turned so Meta Blue is in the half behind. A dragged line then points at the pack's other colors, with Meta Blue,
 * most of the default picture, round them. Which colors are on sets the order, never their shares, so a slider step
 * doesn't flip it.
 */
export function fanOrder(pack: ColorPack, active: readonly number[]): number[] {
  const order = saffronOrder(pack, active)
  const blue = order.findIndex((index) => pack.colors[index].name === 'Meta Blue')
  return blue >= 0 && blue < (order.length - 1) / 2 ? [...order].reverse() : order
}

export interface RushPointTable {
  hexes: string[]
  shares: number[]
  /** Each color's swatch, deep shade and pale shade, in Oklab. */
  mid: Lab[]
  deep: Lab[]
  pale: Lab[]
  /** The places where one color hands over to the next, and each blend's half width. */
  bounds: number[]
  halfWidths: number[]
  glow: Lab
  /** What the white streaks go to. */
  white: Lab
  /** Each color's shade in the deepest part of a shadow. */
  shadow: Lab[]
}

/**
 * The colors along the fan for a pack and mix. In light mode (a first pass) each color is drawn halfway to the White or
 * Ice ground, its streaks of shadow are its own swatch, and its pale streaks and the glow go to the ground.
 */
export function rushPointTable(pack: ColorPack, mix: ColorMix, ground: Lab | null): RushPointTable {
  const on = mixColors(pack, mix)
  const ordered = fanOrder(pack, on.map(({ color }) => pack.colors.indexOf(color)))
  const raw = ordered.map((index) => on.find(({ color }) => pack.colors.indexOf(color) === index)?.share ?? 0)
  const total = raw.reduce((a, b) => a + b, 0) || 1
  const shares = raw.map((share) => share / total)
  const hexes = ordered.map((index) => pack.colors[index].hex)
  const swatch = hexes.map(labOf)
  const toGround = (lab: Lab, t: number): Lab => (ground ? ([0, 1, 2].map((c) => lab[c] + t * (ground[c] - lab[c])) as Lab) : lab)
  const mid = swatch.map((lab) => toGround(lab, 0.5))
  const deep = hexes.map((hex, i) => {
    if (ground) return swatch[i]
    const light = Math.min(1, Math.max(0, (mid[i][0] - 0.5) / 0.2))
    return shade(hex, pack.id, Math.max(0.1, mid[i][0] - (DEEPER + (DEEPER_LIGHT - DEEPER) * light)))
  })
  const pale = hexes.map((hex, i): Lab => {
    if (ground) return toGround(swatch[i], 0.88)
    return mid[i][0] >= PALE_TOP ? mid[i] : shade(hex, pack.id, Math.min(PALE_TOP, mid[i][0] + PALER))
  })
  const bounds: number[] = []
  let sum = 0
  for (let i = 0; i < shares.length - 1; i++) bounds.push((sum += shares[i]))
  const halfWidths = bounds.map((_, i) => Math.max(BLEND_LEAST, Math.min(BLEND_MOST, 0.7 * Math.min(shares[i], shares[i + 1]))))
  let lightest = 0
  mid.forEach((lab, i) => {
    if (lab[0] > mid[lightest][0]) lightest = i
  })
  const glow = ground ?? (mid[lightest][0] >= PALE_TOP ? mid[lightest] : shade(hexes[lightest], pack.id, Math.min(0.95, mid[lightest][0] + GLOW_OVER)))
  // The white streaks go to white (the ground in light mode). A shadow takes each color to a deeper shade of itself:
  // Meta Blue to navy, Orange-red to a deep red, Cyan to a teal blue, Yellow to gold. In light mode the colors are drawn
  // pale, so a shadow there is a little under the color's own swatch.
  const shadow = hexes.map((hex, i): Lab => {
    const own = swatch[i][0]
    if (ground) return shade(hex, pack.id, Math.max(SHADOW_FLOOR, own - 0.08))
    const light = Math.min(1, Math.max(0, (own - SHADOW_LIGHT_FROM) / (SHADOW_LIGHT_TO - SHADOW_LIGHT_FROM)))
    const L = Math.max(SHADOW_FLOOR, own - (SHADOW_UNDER + (SHADOW_UNDER_LIGHT - SHADOW_UNDER) * light))
    return shade(hex, pack.id, Math.min(deep[i][0], L))
  })
  return { hexes, shares, mid, deep, pale, bounds, halfWidths, glow, white: ground ?? STREAK_WHITE, shadow }
}

export const RUSH_POINT_STAGE_GLSL = /* glsl */ `
uniform int uRpCount;
uniform vec3 uRpMid[${MAX_STOPS}];
uniform vec3 uRpDeep[${MAX_STOPS}];
uniform vec3 uRpPale[${MAX_STOPS}];
uniform vec4 uRpBounds;
uniform vec4 uRpHalfW;
uniform vec3 uRpGlow;
uniform float uRpGlowShare;
uniform vec3 uRpWhite;
uniform vec3 uRpShadow[${MAX_STOPS}];
uniform float uRpShadowShare;
uniform float uRpWhiteShare;

float rpEase(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

// Color k at a tone from -1 (its deep shade) through 0 (its swatch) to 1 (its pale shade).
vec3 rpShade(int k, float tone) {
  return tone < 0.0 ? mix(uRpMid[k], uRpDeep[k], -tone) : mix(uRpMid[k], uRpPale[k], tone);
}

vec3 colorStage(vec2 uv, vec3 radiance) {
  if (uRpCount <= 0) return radiance;
  float place = clamp(radiance.r, 0.0, 1.0);
  // The tone comes as -2 to 2: to 1 either way it is the color's own shades, and past that a white streak or a shadow.
  float wide = clamp(radiance.g * 4.0 - 2.0, -2.0, 2.0);
  float tone = clamp(wide, -1.0, 1.0);
  float glow = clamp(radiance.b, 0.0, 1.0);

  // Round the vanishing point the blends widen, so the colors meet there softly and not in sharp tips. Elsewhere a
  // blend is wider in a color's deep shades and tighter in the light, so the edges change softness along their length.
  // Under a shadow it tightens again: two colors far apart in hue meet through a dull shade there, so that meeting is
  // kept thin.
  float under = clamp(-wide - 1.0, 0.0, 1.0);
  vec4 hw = uRpHalfW * (1.0 + 4.0 * glow) * mix(1.7, 0.55, 0.5 + 0.5 * tone) * mix(1.0, 0.45, under);
  vec4 w = vec4(0.0);
  if (uRpCount >= 2) w.x = rpEase((place - (uRpBounds.x - hw.x)) / max(2.0 * hw.x, 1e-4));
  if (uRpCount >= 3) w.y = rpEase((place - (uRpBounds.y - hw.y)) / max(2.0 * hw.y, 1e-4));
  if (uRpCount >= 4) w.z = rpEase((place - (uRpBounds.z - hw.z)) / max(2.0 * hw.z, 1e-4));
  if (uRpCount >= 5) w.w = rpEase((place - (uRpBounds.w - hw.w)) / max(2.0 * hw.w, 1e-4));
  vec3 lab = rpShade(0, tone);
  lab = mix(lab, rpShade(1, tone), w.x);
  lab = mix(lab, rpShade(2, tone), w.y);
  lab = mix(lab, rpShade(3, tone), w.z);
  lab = mix(lab, rpShade(4, tone), w.w);
  // A shadow takes the colors under it to their own shadow shades, blended the way the colors are, so it changes
  // color with what it falls on and never mixes a light color toward a dark one, which goes grey or brown.
  vec3 shadow = mix(mix(mix(mix(uRpShadow[0], uRpShadow[1], w.x), uRpShadow[2], w.y), uRpShadow[3], w.z), uRpShadow[4], w.w);
  lab = mix(lab, shadow, uRpShadowShare * under * under * (3.0 - 2.0 * under));
  // The white streaks show over every color.
  lab = mix(lab, uRpWhite, uRpWhiteShare * rpEase(wide - 1.0));
  lab = mix(lab, uRpGlow, uRpGlowShare * glow);

  // A fine dither, so the long soft blends don't band.
  vec2 px = gl_FragCoord.xy + uTileOrigin;
  uvec3 h1 = hashKey(ivec3(int(px.x), int(px.y), uSeed + 6113));
  uvec3 h2 = pcg3d(h1 ^ uvec3(0x9E3779B9u, 0x85EBCA6Bu, 0xC2B2AE35u));
  lab.x = clamp(lab.x + (unitFromUint(h1).x + unitFromUint(h2).x - 1.0) * 0.006, 0.0, 1.0);
  return saturate(oklabToLinear(lab));
}
`

/** The stage for one `rush.point` render. */
export function prepareRushPointStage(
  input: ColorStageInput,
  defaultPackId: PackId,
): {
  prepared: PreparedColorStage
  report: { hexes: string[]; light: number[]; reads: number[]; fields: string[] }
} {
  const pack = getPack(isPackId(input.settings.pack) ? input.settings.pack : defaultPackId)
  const mix = mixFromShares(pack, input.settings.shares) ?? defaultMix(pack)
  const level = lightGroundLevel(pack, input.settings)
  const table = rushPointTable(pack, mix, level > 0 ? (linearToOklab(groundColor(pack, level)) as Lab) : null)
  const flat = (labs: readonly Lab[]) => {
    const out = new Float32Array(MAX_STOPS * 3)
    for (let k = 0; k < MAX_STOPS; k++) out.set(labs[Math.min(k, labs.length - 1)] ?? [0, 0, 0], 3 * k)
    return out
  }
  const uniforms: UniformMap = {
    uRpCount: Math.min(MAX_STOPS, table.hexes.length),
    uRpMid: flat(table.mid),
    uRpDeep: flat(table.deep),
    uRpPale: flat(table.pale),
    uRpBounds: [0, 1, 2, 3].map((i) => table.bounds[i] ?? 1),
    uRpHalfW: [0, 1, 2, 3].map((i) => table.halfWidths[i] ?? 0.05),
    uRpGlow: table.glow,
    uRpGlowShare: GLOW_SHARE,
    uRpWhite: table.white,
    uRpShadow: flat(table.shadow),
    uRpShadowShare: SHADOW_SHARE,
    uRpWhiteShare: STREAK_WHITE_SHARE,
  }
  return {
    prepared: { chunk: RUSH_POINT_STAGE_GLSL, uniforms, textures: {}, release() {} },
    report: { hexes: table.hexes, light: table.shares, reads: table.shares, fields: table.hexes.map((_, i) => `fan${i + 1}`) },
  }
}
