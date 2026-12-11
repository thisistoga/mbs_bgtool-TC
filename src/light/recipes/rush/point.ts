import { defaultMix, mixColors } from '../../color/mix'
import type { ColorPack } from '../../color/packs'
import { fanOrder } from '../../color/rushPointStage'
import type { ComposeInput, Composition, ControlValues, ParamSpec, RecipeContext, RecipeDefinition, UniformMap } from '../../scene'

/**
 * Rush Part Two (`rush.point`), an experiment (Toga, 2026-12-11: "create another mood called 'Rush Part Two'",
 * "explore this new one-point perspective 'Rush'"). A motion blur toward one point: the pack's colors are wedges of a
 * fan around a vanishing point, each as wide as its share of the picture, and the smear runs along the rays.
 *
 * - The point sits at or just past a frame edge or corner (seed), or where a dragged line starts.
 * - A color's place is its angle from the fan's axis, measured to both sides, so with the point inside the frame the
 *   colors run down both sides of the axis and the last color never wraps round to meet the first. The two sides are
 *   not the same width (`skew`), so the fan is not a mirror image. The axis is one edge of the visible fan (seed), or
 *   the dragged line's direction.
 * - The angle becomes a share of the frame's area (`fanCdf`), so the stage's bounds are the sliders' shares.
 * - Streaks are noise in the angle, stretched along the rays; they fade out toward the point, where a soft glow covers
 *   the place every ray meets. The rays bend a little (a log spiral), so no boundary is a ruler line.
 * - A dragged line's length is the speed: a short line gives a smoother fan, a long one the full streaks.
 *
 * With the color stage on it outputs three fields (`fieldsOnly`): the color place, the tone and the glow.
 * `rushPointStage.ts` turns them into the pack's colors.
 */

const NO_LIGHT = '#000000'
const MAX_COLORS = 5
/** Samples of the fan's area by angle, from the axis (0) to straight behind it (1). */
export const FAN_STEPS = 65
/** The radius (short sides) the bend is measured from: rays keep their angle there. */
const BEND_AT = 0.6
/** The shortest radius the bend counts, so it stays finite at the point. */
const BEND_FLOOR = 0.03
/** A dragged line of this length (short sides) is full speed, and the shortest line still has this much. */
const FULL_SPEED = 0.9
const SLOWEST = 0.4
/** How far outside the visible fan its axis sits (radians), so the mirror line is off the frame. */
const AXIS_MARGIN = 0.06

export interface PointLayout {
  /** The vanishing point, in short sides from the frame's center, y down. */
  point: [number, number]
  /** The fan's axis, radians (atan2 of y down, x right). */
  axis: number
  /** How much the rays bend: radians per e-fold of radius. */
  bend: number
  /** 0 for a smooth fan to 1 for the full streaks. */
  speed: number
  /** How much wider one side of the axis is than the other, radians: the colors meet again this far past straight behind. */
  skew: number
}

function seeded(seed: number): () => number {
  let state = (Math.imul((Math.round(seed) | 0) ^ 0x2f6b3a15, 0x9e3779b1) ^ 0x7f4a7c15) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let r = Math.imul(state ^ (state >>> 15), 1 | state)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

/** A pixel's angle from the axis as 0 to pi on each side, with the rays' bend and the sides' skew: the same in the shader. */
function foldedAngle(dx: number, dy: number, layout: Pick<PointLayout, 'axis' | 'bend' | 'skew'>): number {
  const r = Math.max(Math.hypot(dx, dy), BEND_FLOOR)
  const turn = Math.atan2(dy, dx) + layout.bend * Math.log(r / BEND_AT) - layout.axis
  const a = turn - 2 * Math.PI * Math.floor(turn / (2 * Math.PI))
  const wide = Math.PI + layout.skew
  return a <= wide ? (a * Math.PI) / wide : ((2 * Math.PI - a) * Math.PI) / (2 * Math.PI - wide)
}

/** The vanishing point, axis, bend and speed for a seed, a frame and a dragged line. */
export function pointLayout(seed: number, aspect: number, drag?: ControlValues['drag']): PointLayout {
  const frameW = Math.max(aspect, 1)
  const frameH = Math.max(1 / aspect, 1)
  const next = seeded(seed)
  const bend = (next() < 0.5 ? -1 : 1) * (0.05 + 0.07 * next())
  const skew = (next() < 0.5 ? -1 : 1) * (0.45 + 0.4 * next())
  if (drag) {
    const point: [number, number] = [(drag.from[0] - 0.5) * frameW, (drag.from[1] - 0.5) * frameH]
    const dx = (drag.to[0] - drag.from[0]) * frameW
    const dy = (drag.to[1] - drag.from[1]) * frameH
    const length = Math.hypot(dx, dy)
    return { point, axis: length > 1e-6 ? Math.atan2(dy, dx) : 0, bend, speed: Math.min(1.25, SLOWEST + ((1 - SLOWEST) * length) / FULL_SPEED), skew }
  }
  // Eight places round the frame, by seed: its corners and the middles of its sides, a little outside.
  const place = (Math.round(seed) - 1 + 8 * 1000) % 8
  const out = 0.04 + 0.1 * next()
  const slide = (next() - 0.5) * 0.5
  const hw = frameW / 2
  const hh = frameH / 2
  const corners: [number, number][] = [
    [-hw - out, hh + out],
    [hw + out, hh + out],
    [hw + out, -hh - out],
    [-hw - out, -hh - out],
  ]
  const sides: [number, number][] = [
    [slide * frameW, hh + out],
    [hw + out, slide * frameH],
    [slide * frameW, -hh - out],
    [-hw - out, slide * frameH],
  ]
  const point = place % 2 === 0 ? corners[place / 2] : sides[(place - 1) / 2]
  // The visible fan's two edges, as angles from the direction to the frame's center.
  const toCenter = Math.atan2(-point[1], -point[0])
  let low = Infinity
  let high = -Infinity
  for (const [cx, cy] of [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ]) {
    const a = wrap(Math.atan2(cy - point[1], cx - point[0]) - toCenter)
    low = Math.min(low, a)
    high = Math.max(high, a)
  }
  // The bend turns rays by up to this much across the frame, so the axis clears it.
  const reach = Math.abs(bend) * Math.log((Math.hypot(frameW, frameH) + 0.3) / BEND_FLOOR)
  // The frame lies to one side of the axis, and that side is the wider one, so the colors run across the frame once.
  const before = next() < 0.5
  const axis = before ? toCenter + low - AXIS_MARGIN - reach : toCenter + high + AXIS_MARGIN + reach
  return { point, axis: wrap(axis), bend, speed: 1, skew: before ? Math.abs(skew) : -Math.abs(skew) }
}

/**
 * The share of the frame's area within each angle of the axis, at FAN_STEPS angles from 0 to pi: the shader reads a
 * pixel's color place from it, so a color whose share is 30% covers 30% of the frame.
 */
export function fanCdf(layout: PointLayout, aspect: number): number[] {
  const frameW = Math.max(aspect, 1)
  const frameH = Math.max(1 / aspect, 1)
  const bins = new Float64Array(FAN_STEPS - 1)
  const w = 160
  const h = Math.max(8, Math.round((w * frameH) / frameW))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = ((x + 0.5) / w - 0.5) * frameW - layout.point[0]
      const dy = ((y + 0.5) / h - 0.5) * frameH - layout.point[1]
      const at = (foldedAngle(dx, dy, layout) / Math.PI) * (FAN_STEPS - 1)
      bins[Math.min(FAN_STEPS - 2, Math.floor(at))] += 1
    }
  }
  const cdf = [0]
  let sum = 0
  for (const count of bins) cdf.push((sum += count) / (w * h))
  return cdf
}

export interface PointInput extends ComposeInput {
  /** One share per pack color in pack order, for renders without the color stage. */
  mix?: readonly number[]
}

/** The scene for a pack, a seed, a frame and a dragged line. The design depends on the seed, frame and line only. */
export function composePoint({ pack, controls, seed, aspect, mix }: PointInput): Composition {
  const layout = pointLayout(seed, aspect, controls.drag)
  const on = mixColors(pack, { shares: [...(mix ?? defaultMix(pack).shares)] })
  const ordered = fanOrder(pack, on.map(({ color }) => pack.colors.indexOf(color)))
  const hexes = ordered.map((index) => pack.colors[index].hex)
  const shares = ordered.map((index) => on.find(({ color }) => pack.colors.indexOf(color) === index)?.share ?? 0)
  const total = shares.reduce((a, b) => a + b, 0) || 1
  const stops: number[] = []
  let sum = 0
  for (let i = 0; i < 4; i++) {
    sum += (shares[i] ?? 0) / total
    stops.push(i < shares.length - 1 ? sum : 1)
  }
  return {
    colors: [...hexes, NO_LIGHT, NO_LIGHT, NO_LIGHT, NO_LIGHT, NO_LIGHT].slice(0, MAX_COLORS),
    params: {
      point: layout.point,
      axis: layout.axis,
      bend: layout.bend,
      speed: layout.speed,
      skew: layout.skew,
      cdf: fanCdf(layout, aspect),
      directCount: Math.min(MAX_COLORS, hexes.length),
      directStops: stops,
    },
    lens: { bloom: 0, halation: 0, glare: 0, veil: 0 },
    output: { grain: 0, exposure: 0, toe: 0 },
  }
}

/** The params that make `rush.point` output its fields for the color stage. */
export function fieldsOnlyParams<T extends Record<string, unknown>>(params: T): T & { fieldsOnly: true } {
  return { ...params, fieldsOnly: true }
}

const PARAMS: readonly ParamSpec[] = [
  { kind: 'vector', key: 'point', label: 'Vanishing point (short sides from the center)', min: -8, max: 8, step: 1e-4, default: [-1, 0.6] },
  { kind: 'number', key: 'axis', label: 'Fan axis (radians)', min: -7, max: 7, step: 1e-4, default: 0 },
  { kind: 'number', key: 'bend', label: 'Ray bend (radians per e-fold of radius)', min: -1, max: 1, step: 1e-4, default: 0.08 },
  { kind: 'number', key: 'speed', label: 'Speed (0 smooth to 1 full streaks)', min: 0, max: 2, step: 1e-4, default: 1 },
  { kind: 'number', key: 'skew', label: 'How much wider one side of the axis is (radians)', min: -2, max: 2, step: 1e-4, default: 0.6 },
  { kind: 'vector', key: 'cdf', label: 'Frame area by angle from the axis', min: 0, max: 1, step: 1e-5, default: Array.from({ length: FAN_STEPS }, (_, i) => i / (FAN_STEPS - 1)) },
  { kind: 'boolean', key: 'fieldsOnly', label: 'Output the fields for the color stage', default: false },
  { kind: 'number', key: 'directCount', label: 'Colors without the stage', min: 1, max: MAX_COLORS, step: 1, default: 4 },
  { kind: 'vector', key: 'directStops', label: 'Stops without the stage', min: 0, max: 1, step: 1e-4, default: [0.55, 0.7, 0.85, 1] },
]

function uniforms(ctx: RecipeContext): UniformMap {
  const count = Math.max(1, Math.min(MAX_COLORS, Math.round(ctx.num('directCount'))))
  const direct = new Float32Array(MAX_COLORS * 3)
  for (let i = 0; i < MAX_COLORS; i++) direct.set(ctx.colors[Math.min(i, count - 1)], 3 * i)
  return {
    uRpPoint: ctx.vec('point'),
    uRpAxis: ctx.num('axis'),
    uRpBend: ctx.num('bend'),
    uRpSpeed: ctx.num('speed'),
    uRpSkew: ctx.num('skew'),
    uRpCdf: new Float32Array(ctx.vec('cdf')),
    uRpFieldsOnly: ctx.bool('fieldsOnly') ? 1 : 0,
    uRpDirectCount: count,
    uRpDirect: direct,
    uRpDirectStops: ctx.vec('directStops'),
  }
}

const FRAGMENT = /* glsl */ `
uniform vec2 uRpPoint;
uniform float uRpAxis;
uniform float uRpBend;
uniform float uRpSpeed;
uniform float uRpSkew;
uniform float uRpCdf[${FAN_STEPS}];
uniform int uRpFieldsOnly;
uniform int uRpDirectCount;
uniform vec3 uRpDirect[${MAX_COLORS}];
uniform vec4 uRpDirectStops;

// Value noise on a lattice that repeats every period cells in x (the angle, all the way round), smooth in both.
float rpLattice(int ix, int iy, int period, int salt) {
  int wrapped = ix - period * int(floor(float(ix) / float(period)));
  return unitFromUint(hashKey(ivec3(wrapped, iy, uSeed * 31 + salt))).x;
}
float rpNoise(vec2 x, int period, int salt) {
  vec2 cell = floor(x);
  vec2 f = x - cell;
  vec2 s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  int ix = int(cell.x);
  int iy = int(cell.y);
  float a = rpLattice(ix, iy, period, salt);
  float b = rpLattice(ix + 1, iy, period, salt);
  float c = rpLattice(ix, iy + 1, period, salt);
  float d = rpLattice(ix + 1, iy + 1, period, salt);
  return mix(mix(a, b, s.x), mix(c, d, s.x), s.y);
}

// The share of the frame's area within this angle of the axis (uRpCdf, from 0 at the axis to pi behind it).
float rpArea(float folded) {
  float at = clamp(folded / 3.14159265, 0.0, 1.0) * float(${FAN_STEPS - 1});
  int i = int(min(floor(at), float(${FAN_STEPS - 2})));
  return mix(uRpCdf[i], uRpCdf[i + 1], at - float(i));
}

vec3 radiance(vec2 uv, vec2 p) {
  vec2 d = p - uRpPoint;
  float r = length(d);
  float logR = log(max(r, ${BEND_FLOOR.toFixed(3)}) / ${BEND_AT.toFixed(3)});
  // The ray's angle, turned by the bend, all the way round (0 to 1) and from the axis (0 to pi on each side).
  float theta = atan(d.y, d.x) + uRpBend * logR;
  float fromAxis = mod(theta - uRpAxis, 6.2831853);
  float wide = 3.14159265 + uRpSkew;
  float folded = fromAxis <= wide ? fromAxis * 3.14159265 / wide : (6.2831853 - fromAxis) * 3.14159265 / (6.2831853 - wide);
  float turn = theta / 6.2831853;

  // Streaks: noise in the angle, long along the ray. They fade out toward the point, where the rays are too thin
  // to draw, and with the speed.
  float near = smoothstep(0.05, 0.5, r);
  float strength = clamp(uRpSpeed, 0.0, 1.25) * near;
  float broad = rpNoise(vec2(turn * 9.0, logR * 0.55 + 3.1), 9, 11) - 0.5;
  float mid = rpNoise(vec2(turn * 26.0, logR * 0.9 + 7.7), 26, 23) - 0.5;
  float fine = rpNoise(vec2(turn * 70.0, logR * 1.3 + 1.3), 70, 37) - 0.5;
  float lines = pow(rpNoise(vec2(turn * 120.0, logR * 0.45 + 5.9), 120, 53), 9.0);

  // The color's place: the area share at this angle, pushed along by the streaks so neighbours run into each other.
  float place = rpArea(folded) + strength * (0.11 * broad + 0.07 * mid + 0.03 * fine);
  place = clamp(place, 0.0, 1.0);

  // The tone, -1 (deeper shade) to 1 (paler): streaks of light and shadow, a few thin fast lines, deeper far out.
  float toneBroad = rpNoise(vec2(turn * 14.0, logR * 0.7 + 9.4), 14, 71) - 0.5;
  float toneFine = rpNoise(vec2(turn * 44.0, logR * 1.1 + 2.2), 44, 89) - 0.5;
  float tone = strength * (1.25 * toneBroad + 0.7 * toneFine + 0.45 * mid + 0.9 * lines) - 0.3 * smoothstep(0.9, 2.4, r) + 0.25 * (1.0 - near);

  // The glow over the point, where every ray meets.
  float glow = exp(-r * r / (0.27 * 0.27));

  vec3 fields = vec3(place, clamp(0.5 + 0.5 * tone, 0.0, 1.0), glow);
  if (uRpFieldsOnly == 1) return fields;

  // Without the stage: the slot colors by place, lighter and darker with the tone.
  vec3 c = uRpDirect[0];
  float hw = 0.05;
  if (uRpDirectCount >= 2) c = mix(c, uRpDirect[1], smoothstep(uRpDirectStops.x - hw, uRpDirectStops.x + hw, place));
  if (uRpDirectCount >= 3) c = mix(c, uRpDirect[2], smoothstep(uRpDirectStops.y - hw, uRpDirectStops.y + hw, place));
  if (uRpDirectCount >= 4) c = mix(c, uRpDirect[3], smoothstep(uRpDirectStops.z - hw, uRpDirectStops.z + hw, place));
  if (uRpDirectCount >= 5) c = mix(c, uRpDirect[4], smoothstep(uRpDirectStops.w - hw, uRpDirectStops.w + hw, place));
  return saturate(c * (1.0 + 0.35 * clamp(tone, -1.0, 1.0)) + 0.25 * glow);
}
`

const SLOTS = [
  { key: 'stop1', label: 'Color 1' },
  { key: 'stop2', label: 'Color 2' },
  { key: 'stop3', label: 'Color 3' },
  { key: 'stop4', label: 'Color 4' },
  { key: 'stop5', label: 'Color 5' },
]

export const rushPoint: RecipeDefinition = {
  id: 'rush.point',
  mood: 'rush2',
  label: 'Rush Part Two',
  colorSlots: SLOTS,
  defaultColors: ['#0064E0', '#25C8EE', '#FFD61E', '#FF4F00', NO_LIGHT],
  params: PARAMS,
  fragment: FRAGMENT,
  uniforms,
  radianceScale: 1,
  fromPack: (pack: ColorPack) => composePoint({ pack, controls: { intensity: 0.5, softness: 0.5, mood: 0.5 }, seed: 1, aspect: 16 / 9 }).colors,
  compose: (input) => composePoint(input),
}
