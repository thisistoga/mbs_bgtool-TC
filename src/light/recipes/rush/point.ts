import { defaultMix, mixColors } from '../../color/mix'
import type { ColorPack } from '../../color/packs'
import { fanOrder } from '../../color/rushPointStage'
import type { ComposeInput, Composition, ControlValues, ParamSpec, RecipeContext, RecipeDefinition, UniformMap } from '../../scene'

/**
 * Rush Part Two (`rush.point`), an experiment (Toga, 2026-12-11: "create another mood called 'Rush Part Two'",
 * "explore this new one-point perspective 'Rush'"; then, with a photo of soft patches of color smeared by motion:
 * "not quite. can we try and get it closer to this?"). A motion blur toward one point: soft patches of the pack's
 * colors, smeared along the rays to the point, with tapered ends where a patch stops.
 *
 * - The point sits well outside the frame, past an edge or corner (seed), so the rays cross the frame as gentle arcs;
 *   or where a dragged line starts.
 * - Each pixel has a place from 0 to 1 that picks its color. The place is part a sweep across the rays (so the colors
 *   keep an overall order across the frame) and part soft noise in the ray's angle and the log of its distance, which
 *   breaks the sweep into patches. The noise is pushed along each ray by a finer noise in the angle alone (the
 *   "tongues"), which is what smears a patch's ends into tapered fingers.
 * - The place is then read through the share of the frame's area under it (`fanField`), so a color whose share is 30%
 *   covers 30% of the frame.
 * - A second noise, smeared the same way, is the tone: where a color goes to its deeper or paler shade.
 * - One or two white streaks and one or two shadows run along the rays (`streaks`; Toga, 2026-12-11: "add a streak
 *   or two of white and dark streaks", then "make the black streaks feel more like a shadow than just a black
 *   streak"). A shadow has one firm edge with a paler line along it and fades out slowly to its other side, like the
 *   shade beside a fold. Each fades in and out along its length.
 * - A dragged line starts at the point, the sweep runs round the line's direction, and the line's length is the speed:
 *   a longer line gives longer tongues.
 *
 * The noise is read from small tables of numbers made from the seed (`lattices`), the same ones here and in the
 * shader, so `fanField` measures the same field the shader draws. With the color stage on the recipe outputs three
 * fields (`fieldsOnly`): the place, the tone and the glow over the point. `rushPointStage.ts` turns them into colors.
 */

const NO_LIGHT = '#000000'
const MAX_COLORS = 5
/** Samples of the frame's area by place, from the lowest place the frame has (0) to the highest (1). */
export const FAN_STEPS = 65
/** The radius (short sides) the bend is measured from: rays keep their angle there. */
const BEND_AT = 0.9
/** The shortest radius the field counts, so it stays finite at the point. */
const RADIUS_FLOOR = 0.03
/** A dragged line of this length (short sides) is full speed, and the shortest line still has this much. */
const FULL_SPEED = 0.9
const SLOWEST = 0.4
/** How many patches lie across the rays the frame shows, and how much longer than wide a patch is. */
const PATCHES_ACROSS = 1.7
const PATCH_LENGTH = 2.6
/** How much of the place is the sweep across the rays; the rest is the patches. */
const SWEEP = 0.4
/** How far the tongues push the patches along a ray, in patch lengths, at full speed; with long patches (the point in or near the frame), in e-folds of radius. */
const TONGUE = 1.05

export interface PointLayout {
  /** The vanishing point, in short sides from the frame's center, y down. */
  point: [number, number]
  /** The direction the sweep is measured from, radians (atan2 of y down, x right): a dragged line's, or toward the frame's center. */
  axis: number
  /** True with a dragged line: the sweep runs round the axis to straight behind it. False: across the rays the frame shows. */
  around: boolean
  /** 1 or -1: which side of the frame the sweep starts on, without a dragged line. */
  flip: number
  /** How much the rays bend: radians per e-fold of radius. */
  bend: number
  /** 0 for short tongues to 1 for the full smear. */
  speed: number
  /** Patches round the full turn (a multiple of 8, so the tables repeat cleanly) and per e-fold of radius. */
  cells: number
  rows: number
}

function seeded(seed: number, salt = 0): () => number {
  let state = (Math.imul((Math.round(seed) | 0) ^ 0x2f6b3a15 ^ salt, 0x9e3779b1) ^ 0x7f4a7c15) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let r = Math.imul(state ^ (state >>> 15), 1 | state)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

/** The seed's tables of noise: two of 8 by 8 (the patches, the tone) and one of 32 (the tongues). */
export function lattices(seed: number): { a: number[]; b: number[]; t: number[] } {
  const next = seeded(seed, 0x51ed270b)
  const fill = (n: number) => Array.from({ length: n }, () => next())
  return { a: fill(64), b: fill(64), t: fill(32) }
}

/**
 * The most streaks a picture has, and how many numbers describe one: where across the rays, how wide, a white streak
 * (1) or a shadow (-1), and a phase. A shadow's width has a sign: which side of its firm edge the shade falls to.
 */
export const MAX_STREAKS = 4
const STREAK_SIZE = 4
/** A shadow's width across the rays (shares of the sweep the frame shows): the least and the most. */
const SHADOW_WIDTH: [number, number] = [0.03, 0.05]
/** A shadow's firm edge, its slow side and the paler line along the firm edge, in shadow widths; and how far that line lifts the tone. */
const SHADOW_EDGE = 0.4
const SHADOW_REACH = 2.4
const SHADOW_RIM = 0.45
const SHADOW_RIM_LIFT = 0.45

/**
 * The seed's streaks: one or two white and one or two shadows, each at its own place across the rays the frame shows
 * (0 to 1, kept off the frame's edges and apart from each other). A shadow is much wider than a white streak and falls
 * to one side of its place, which the seed picks. Unused places have kind 0.
 */
export function streaks(seed: number): number[] {
  const next = seeded(seed, 0x3c6ef372)
  const side = seeded(seed, 0x1b873593)
  const kinds = [1, -1, next() < 0.5 ? 1 : 0, next() < 0.5 ? -1 : 0]
  // Shuffle which place each kind takes, so white and dark fall in a different order by seed.
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[kinds[i], kinds[j]] = [kinds[j], kinds[i]]
  }
  return kinds.flatMap((kind, i) => {
    const at = 0.12 + ((i + 0.2 + 0.6 * next()) / MAX_STREAKS) * 0.76
    const width = kind > 0 ? 0.012 + 0.012 * next() : SHADOW_WIDTH[0] + (SHADOW_WIDTH[1] - SHADOW_WIDTH[0]) * next()
    // The side comes from its own draws, so the streaks keep the places they had before the shadows had a side.
    return [at, kind < 0 && side() < 0.5 ? -width : width, kind, 8 * next()]
  })
}

/** Smooth noise from an 8 by 8 table that repeats every 8 cells each way: the same in the shader. */
function noise2(table: readonly number[], x: number, y: number, ox: number, oy: number): number {
  const cx = Math.floor(x)
  const cy = Math.floor(y)
  const sx = ease(x - cx)
  const sy = ease(y - cy)
  const at = (i: number, j: number) => table[((cy + j + oy) & 7) * 8 + ((cx + i + ox) & 7)]
  const top = at(0, 0) + (at(1, 0) - at(0, 0)) * sx
  const bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * sx
  return top + (bottom - top) * sy
}

/** Smooth noise from the first `mask + 1` numbers of a table (16 or 32), repeating after them. */
function noise1(table: readonly number[], x: number, o: number, mask: number): number {
  const cx = Math.floor(x)
  const s = ease(x - cx)
  const a = table[(cx + o) & mask]
  return a + (table[(cx + 1 + o) & mask] - a) * s
}

/** The vanishing point, the sweep and the patch sizes for a seed, a frame and a dragged line. */
export function pointLayout(seed: number, aspect: number, drag?: ControlValues['drag']): PointLayout {
  const frameW = Math.max(aspect, 1)
  const frameH = Math.max(1 / aspect, 1)
  const hw = frameW / 2
  const hh = frameH / 2
  const next = seeded(seed)
  const bend = (next() < 0.5 ? -1 : 1) * (0.14 + 0.16 * next())
  const flip = next() < 0.5 ? -1 : 1
  let point: [number, number]
  let axis: number
  let speed = 1
  if (drag) {
    point = [(drag.from[0] - 0.5) * frameW, (drag.from[1] - 0.5) * frameH]
    const dx = (drag.to[0] - drag.from[0]) * frameW
    const dy = (drag.to[1] - drag.from[1]) * frameH
    const length = Math.hypot(dx, dy)
    axis = length > 1e-6 ? Math.atan2(dy, dx) : 0
    speed = Math.min(1.25, SLOWEST + ((1 - SLOWEST) * length) / FULL_SPEED)
  } else {
    // Eight places round the frame, by seed: past its corners and past the middles of its sides.
    const place = (Math.round(seed) - 1 + 8 * 1000) % 8
    const out = 0.3 + 0.5 * next()
    const slide = (next() - 0.5) * 0.5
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
    point = place % 2 === 0 ? corners[place / 2] : sides[(place - 1) / 2]
    axis = Math.atan2(-point[1], -point[0])
  }
  // The angle the frame takes up as seen from the point: all the way round with the point inside it.
  let span = 2 * Math.PI
  if (Math.abs(point[0]) > hw || Math.abs(point[1]) > hh) {
    const toCenter = Math.atan2(-point[1], -point[0])
    const angles = [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ].map(([cx, cy]) => wrap(Math.atan2(cy - point[1], cx - point[0]) - toCenter))
    span = Math.max(...angles) - Math.min(...angles)
  }
  const cells = Math.max(8, 8 * Math.round((2 * Math.PI * PATCHES_ACROSS) / span / 8))
  return { point, axis: wrap(axis), around: Boolean(drag), flip, bend, speed, cells, rows: cells / (2 * Math.PI * PATCH_LENGTH) }
}

/** The sweep (before it is fitted to the frame) and the patches at a place, as the shader computes them. */
function fieldParts(dx: number, dy: number, layout: PointLayout, tables: ReturnType<typeof lattices>): { sweep: number; patches: number } {
  const dist = Math.hypot(dx, dy)
  const logR = Math.log(Math.max(dist, RADIUS_FLOOR) / BEND_AT)
  const theta = Math.atan2(dy, dx) + layout.bend * logR
  const a = wrap(theta - layout.axis)
  const sweep = layout.around ? 0.5 - 0.5 * Math.cos(a) : layout.flip * a
  const u = (theta / (2 * Math.PI)) * layout.cells
  const near = Math.min(1, Math.max(0, (dist - 0.05) / 0.45))
  const strength = Math.min(1.25, Math.max(0, layout.speed)) * near * near * (3 - 2 * near)
  const tongue = 0.6 * (noise1(tables.t, 2 * u, 0, 15) - 0.5) + 0.4 * (noise1(tables.t, 4 * u, 11, 31) - 0.5)
  const v = logR * layout.rows + TONGUE * Math.min(layout.rows, 1) * strength * 2 * tongue
  const patches = 0.84 * noise2(tables.a, u, v, 0, 0) + 0.16 * noise2(tables.a, 2 * u, 2 * v, 3, 5)
  return { sweep, patches }
}

export interface FanField {
  /** The sweep's lowest and highest value over the frame, and the place's before it is read through the area. */
  sweepRange: [number, number]
  placeRange: [number, number]
  /** The share of the frame's area under each place, at FAN_STEPS places from the lowest to the highest. */
  cdf: number[]
}

const fieldCache = new Map<string, FanField>()

/** Measures the field over the frame, so the shader can turn a pixel's place into a share of the frame's area. */
export function fanField(layout: PointLayout, seed: number, aspect: number): FanField {
  const key = `${Math.round(seed)}|${aspect.toFixed(5)}|${layout.point.map((v) => v.toFixed(5)).join(',')}|${layout.axis.toFixed(5)}|${layout.around}|${layout.speed.toFixed(4)}`
  const known = fieldCache.get(key)
  if (known) return known
  const tables = lattices(seed)
  const frameW = Math.max(aspect, 1)
  const frameH = Math.max(1 / aspect, 1)
  const w = 128
  const h = Math.max(8, Math.round((w * frameH) / frameW))
  const sweeps = new Float64Array(w * h)
  const patches = new Float64Array(w * h)
  let lo = Infinity
  let hi = -Infinity
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const parts = fieldParts(((x + 0.5) / w - 0.5) * frameW - layout.point[0], ((y + 0.5) / h - 0.5) * frameH - layout.point[1], layout, tables)
      sweeps[y * w + x] = parts.sweep
      patches[y * w + x] = parts.patches
      lo = Math.min(lo, parts.sweep)
      hi = Math.max(hi, parts.sweep)
    }
  }
  const sweepRange: [number, number] = [lo, Math.max(hi, lo + 1e-4)]
  const places = new Float64Array(w * h)
  let low = Infinity
  let high = -Infinity
  for (let i = 0; i < places.length; i++) {
    places[i] = (SWEEP * (sweeps[i] - sweepRange[0])) / (sweepRange[1] - sweepRange[0]) + (1 - SWEEP) * patches[i]
    low = Math.min(low, places[i])
    high = Math.max(high, places[i])
  }
  const placeRange: [number, number] = [low, Math.max(high, low + 1e-4)]
  const bins = new Float64Array(FAN_STEPS - 1)
  for (const place of places) bins[Math.min(FAN_STEPS - 2, Math.floor(((place - low) / (placeRange[1] - low)) * (FAN_STEPS - 1)))] += 1
  const cdf = [0]
  let sum = 0
  for (const count of bins) cdf.push((sum += count) / places.length)
  const field = { sweepRange, placeRange, cdf }
  if (fieldCache.size > 96) fieldCache.clear()
  fieldCache.set(key, field)
  return field
}

export interface PointInput extends ComposeInput {
  /** One share per pack color in pack order, for renders without the color stage. */
  mix?: readonly number[]
}

/** The scene for a pack, a seed, a frame and a dragged line. The design depends on the seed, frame and line only. */
export function composePoint({ pack, controls, seed, aspect, mix }: PointInput): Composition {
  const layout = pointLayout(seed, aspect, controls.drag)
  const field = fanField(layout, seed, aspect)
  const tables = lattices(seed)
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
      around: layout.around,
      flip: layout.flip,
      bend: layout.bend,
      speed: layout.speed,
      cells: layout.cells,
      rows: layout.rows,
      sweepRange: field.sweepRange,
      placeRange: field.placeRange,
      cdf: field.cdf,
      patchTable: tables.a,
      toneTable: tables.b,
      tongueTable: tables.t,
      streaks: streaks(seed),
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

const table = (n: number) => Array.from({ length: n }, (_, i) => ((i * 37) % n) / n)

const PARAMS: readonly ParamSpec[] = [
  { kind: 'vector', key: 'point', label: 'Vanishing point (short sides from the center)', min: -8, max: 8, step: 1e-4, default: [-1.4, 1] },
  { kind: 'number', key: 'axis', label: 'Sweep axis (radians)', min: -7, max: 7, step: 1e-4, default: 0 },
  { kind: 'boolean', key: 'around', label: 'The sweep runs round the axis', default: false },
  { kind: 'number', key: 'flip', label: 'Sweep side (1 or -1)', min: -1, max: 1, step: 1, default: 1 },
  { kind: 'number', key: 'bend', label: 'Ray bend (radians per e-fold of radius)', min: -1, max: 1, step: 1e-4, default: 0.2 },
  { kind: 'number', key: 'speed', label: 'Speed (0 short tongues to 1 full smear)', min: 0, max: 2, step: 1e-4, default: 1 },
  { kind: 'number', key: 'cells', label: 'Patches round the full turn', min: 8, max: 512, step: 8, default: 16 },
  { kind: 'number', key: 'rows', label: 'Patches per e-fold of radius', min: 0.01, max: 64, step: 1e-4, default: 1.2 },
  { kind: 'vector', key: 'sweepRange', label: 'Sweep range over the frame', min: -8, max: 8, step: 1e-5, default: [-1, 1] },
  { kind: 'vector', key: 'placeRange', label: 'Place range over the frame', min: -2, max: 2, step: 1e-5, default: [0, 1] },
  { kind: 'vector', key: 'cdf', label: 'Frame area by place', min: 0, max: 1, step: 1e-5, default: Array.from({ length: FAN_STEPS }, (_, i) => i / (FAN_STEPS - 1)) },
  { kind: 'vector', key: 'patchTable', label: 'Noise table: patches', min: 0, max: 1, step: 1e-6, default: table(64) },
  { kind: 'vector', key: 'toneTable', label: 'Noise table: tone', min: 0, max: 1, step: 1e-6, default: table(64) },
  { kind: 'vector', key: 'tongueTable', label: 'Noise table: tongues', min: 0, max: 1, step: 1e-6, default: table(32) },
  { kind: 'vector', key: 'streaks', label: 'Streaks: place, width, white or dark, phase', min: -1, max: 8, step: 1e-5, default: Array.from({ length: MAX_STREAKS * STREAK_SIZE }, () => 0) },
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
    uRpAround: ctx.bool('around') ? 1 : 0,
    uRpFlip: ctx.num('flip'),
    uRpBend: ctx.num('bend'),
    uRpSpeed: ctx.num('speed'),
    uRpCells: ctx.num('cells'),
    uRpRows: ctx.num('rows'),
    uRpSweepRange: ctx.vec('sweepRange'),
    uRpPlaceRange: ctx.vec('placeRange'),
    uRpCdf: new Float32Array(ctx.vec('cdf')),
    uRpTableA: new Float32Array(ctx.vec('patchTable')),
    uRpTableB: new Float32Array(ctx.vec('toneTable')),
    uRpTableT: new Float32Array(ctx.vec('tongueTable')),
    uRpStreaks: new Float32Array(ctx.vec('streaks')),
    uRpFieldsOnly: ctx.bool('fieldsOnly') ? 1 : 0,
    uRpDirectCount: count,
    uRpDirect: direct,
    uRpDirectStops: ctx.vec('directStops'),
  }
}

const noise2Glsl = (name: string) => /* glsl */ `
float rpNoise${name}(vec2 x, int ox, int oy) {
  vec2 cell = floor(x);
  vec2 f = x - cell;
  vec2 s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  int ix = int(cell.x) + ox;
  int iy = int(cell.y) + oy;
  float a = uRpTable${name}[(iy & 7) * 8 + (ix & 7)];
  float b = uRpTable${name}[(iy & 7) * 8 + ((ix + 1) & 7)];
  float c = uRpTable${name}[((iy + 1) & 7) * 8 + (ix & 7)];
  float d = uRpTable${name}[((iy + 1) & 7) * 8 + ((ix + 1) & 7)];
  return mix(mix(a, b, s.x), mix(c, d, s.x), s.y);
}
`

const FRAGMENT = /* glsl */ `
uniform vec2 uRpPoint;
uniform float uRpAxis;
uniform int uRpAround;
uniform float uRpFlip;
uniform float uRpBend;
uniform float uRpSpeed;
uniform float uRpCells;
uniform float uRpRows;
uniform vec2 uRpSweepRange;
uniform vec2 uRpPlaceRange;
uniform float uRpCdf[${FAN_STEPS}];
uniform float uRpTableA[64];
uniform float uRpTableB[64];
uniform float uRpTableT[32];
uniform vec4 uRpStreaks[${MAX_STREAKS}];
uniform int uRpFieldsOnly;
uniform int uRpDirectCount;
uniform vec3 uRpDirect[${MAX_COLORS}];
uniform vec4 uRpDirectStops;
${noise2Glsl('A')}${noise2Glsl('B')}
float rpNoiseT(float x, int o, int mask) {
  float cell = floor(x);
  float f = x - cell;
  float s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  int i = int(cell) + o;
  return mix(uRpTableT[i & mask], uRpTableT[(i + 1) & mask], s);
}

// The share of the frame's area under this place (uRpCdf, from the lowest place the frame has to the highest).
float rpArea(float place) {
  float at = clamp((place - uRpPlaceRange.x) / (uRpPlaceRange.y - uRpPlaceRange.x), 0.0, 1.0) * float(${FAN_STEPS - 1});
  int i = int(min(floor(at), float(${FAN_STEPS - 2})));
  return mix(uRpCdf[i], uRpCdf[i + 1], at - float(i));
}

vec3 radiance(vec2 uv, vec2 p) {
  vec2 d = p - uRpPoint;
  float dist = length(d);
  float logR = log(max(dist, ${RADIUS_FLOOR.toFixed(3)}) / ${BEND_AT.toFixed(3)});
  // The ray's angle, turned by the bend: from the axis, and in patches all the way round.
  float theta = atan(d.y, d.x) + uRpBend * logR;
  float fromAxis = atan(sin(theta - uRpAxis), cos(theta - uRpAxis));
  float sweep = uRpAround == 1 ? 0.5 - 0.5 * cos(fromAxis) : uRpFlip * fromAxis;
  sweep = (sweep - uRpSweepRange.x) / (uRpSweepRange.y - uRpSweepRange.x);
  float u = theta / 6.2831853 * uRpCells;

  // The tongues: a finer noise in the angle alone pushes the patches along each ray, so a patch's ends smear into
  // tapered fingers. They fade out toward the point, where the rays are too thin to draw, and with the speed.
  float strength = clamp(uRpSpeed, 0.0, 1.25) * smoothstep(0.05, 0.5, dist);
  float tongue = 0.6 * (rpNoiseT(2.0 * u, 0, 15) - 0.5) + 0.4 * (rpNoiseT(4.0 * u, 11, 31) - 0.5);
  float v = logR * uRpRows + ${TONGUE.toFixed(3)} * min(uRpRows, 1.0) * strength * 2.0 * tongue;

  // The color's place: the sweep across the rays and the patches, read through the frame's area.
  float patches = 0.84 * rpNoiseA(vec2(u, v), 0, 0) + 0.16 * rpNoiseA(vec2(2.0 * u, 2.0 * v), 3, 5);
  float place = rpArea(${SWEEP.toFixed(3)} * sweep + ${(1 - SWEEP).toFixed(3)} * patches);

  // The tone, -1 (deeper shade) to 1 (paler): its own patches, smeared the same way, with faint soft streaks.
  float tonePatches = 0.8 * rpNoiseB(vec2(u, v * 0.85 + 2.7), 0, 0) + 0.2 * rpNoiseB(vec2(2.0 * u, v * 1.7 + 0.4), 5, 2);
  float streaks = 0.65 * (rpNoiseT(8.0 * u, 5, 31) - 0.5) + 0.35 * (rpNoiseT(16.0 * u, 17, 31) - 0.5);
  float tone = 3.0 * (tonePatches - 0.5) + 0.5 * strength * streaks;
  tone = tone / sqrt(1.0 + tone * tone);

  // The white streaks and the shadows: each follows a ray at its place across the sweep and fades in and out along its
  // length. They push the tone past the color's own shades, to 2 (white) or -2 (shadow), and fade out toward the point.
  // A white streak has a thin core and a faint wider edge. A shadow has a firm edge on one side and fades out slowly to
  // the other, with a paler line just outside the firm edge: the shade beside a fold, with light on the fold's edge.
  for (int i = 0; i < ${MAX_STREAKS}; i++) {
    vec4 streak = uRpStreaks[i];
    if (streak.z == 0.0) continue;
    float off = (sweep - streak.x) / streak.y;
    float along = rpNoiseB(vec2(streak.w, logR * uRpRows * 0.8 + streak.w * 1.7), 1, 3);
    // At its faintest a streak is still a paler or deeper stretch of the color under it, so it never drops out of a frame.
    float shown = (0.5 + 0.5 * smoothstep(0.3, 0.6, along)) * smoothstep(0.05, 0.5, dist);
    // With the point in the frame the sweep runs out both ways from the line, so a streak keeps to one side of it.
    if (uRpAround == 1) shown *= smoothstep(-0.05, 0.05, fromAxis * (streak.w > 4.0 ? 1.0 : -1.0));
    if (streak.z > 0.0) {
      tone = mix(tone, 2.0, (0.8 * exp(-off * off) + 0.2 * exp(-off * off / 9.0)) * shown);
    } else {
      float reach = off < 0.0 ? ${SHADOW_EDGE.toFixed(3)} : ${SHADOW_REACH.toFixed(3)};
      float rim = (off + 1.0) / ${SHADOW_RIM.toFixed(3)};
      tone = mix(tone, max(tone, 1.0), ${SHADOW_RIM_LIFT.toFixed(3)} * exp(-rim * rim) * shown);
      tone = mix(tone, -2.0, exp(-off * off / (reach * reach)) * shown);
    }
  }

  // The glow over the point, where every ray meets.
  float glow = exp(-dist * dist / (0.27 * 0.27));

  vec3 fields = vec3(place, clamp(0.5 + 0.25 * tone, 0.0, 1.0), glow);
  if (uRpFieldsOnly == 1) return fields;

  // Without the stage: the slot colors by place, lighter and darker with the tone.
  vec3 c = uRpDirect[0];
  float hw = 0.05;
  if (uRpDirectCount >= 2) c = mix(c, uRpDirect[1], smoothstep(uRpDirectStops.x - hw, uRpDirectStops.x + hw, place));
  if (uRpDirectCount >= 3) c = mix(c, uRpDirect[2], smoothstep(uRpDirectStops.y - hw, uRpDirectStops.y + hw, place));
  if (uRpDirectCount >= 4) c = mix(c, uRpDirect[3], smoothstep(uRpDirectStops.z - hw, uRpDirectStops.z + hw, place));
  if (uRpDirectCount >= 5) c = mix(c, uRpDirect[4], smoothstep(uRpDirectStops.w - hw, uRpDirectStops.w + hw, place));
  return saturate(c * (1.0 + 0.35 * clamp(tone, -1.0, 1.0)) + 0.25 * glow + 0.6 * clamp(tone - 1.0, 0.0, 1.0)) * (1.0 - 0.7 * clamp(-tone - 1.0, 0.0, 1.0));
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
