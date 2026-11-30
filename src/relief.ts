/**
 * The lie of the land: a height for every tile of the wild, from one smooth field laid across the whole world (so the
 * edges of neighbouring stretches always agree), stronger in the hills and mountains and gentle in the farmland, flat by
 * the water. Slopes speed you downhill and slow you up; where the land drops too sharply there are cliffs.
 */

/** How strongly each land rises and falls (height units, either way from its middle). */
export const RELIEF: Record<number, number> = { 1: 3, 2: 3.5, 3: 1.5, 4: 6.5, 5: 0.6, 6: 0, 7: 1, 8: 3, 9: 8, 10: 2, 11: 6.5, 12: 7, 99: 0 };
/** Where cliffs form: the cliff field must pass this (lower means more cliffs); lands not listed have none. */
const CLIFFY: Record<number, number> = { 4: 0.42, 9: 0.36, 11: 0.38, 12: 0.4, 2: 0.66, 8: 0.62 };
/** At the edges of every stretch the relief is the same, so neighbours meet; it grows to the land's own over FADE tiles. */
const BASE_AMP = 2.2, FADE = 7;
/** The height of one cliff step. */
export const STEP = 2.0;

function hash(seed: number, x: number, y: number) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Smooth value noise, 0..1, with lattice points every `scale` tiles. */
export function vnoise(seed: number, x: number, y: number, scale: number) {
  const fx = x / scale, fy = y / scale, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = smooth(fx - x0), ty = smooth(fy - y0);
  const a = hash(seed, x0, y0), b = hash(seed, x0 + 1, y0), c = hash(seed, x0, y0 + 1), d = hash(seed, x0 + 1, y0 + 1);
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
}
/** The world's raw height at a corner point (in world tiles), -0.5..0.5. */
function rawH(seed: number, gx: number, gy: number) {
  return vnoise(seed ^ 0x51ab, gx, gy, 22) * 0.65 + vnoise(seed ^ 0x9e37, gx, gy, 9) * 0.35 - 0.5;
}

export interface Relief {
  W: number; H: number;
  /** Heights at tile corners, (W+1)×(H+1). */
  corner: Float32Array;
  /** The step each tile stands on (for cliffs). */
  lvl: Int16Array;
  /** Where cliffs may stand (1), W×H. */
  mask: Uint8Array;
  /** Tiles that are the rock face of a cliff dropping south (seen face-on, impassable). */
  face: Uint8Array;
  /** Any cliff at all on this stretch. */
  any: boolean;
}

/** Heights for one stretch of country (wx, wy) in the land `terrain`. */
export function makeRelief(seed: number, wx: number, wy: number, W: number, H: number, terrain: number): Relief {
  const corner = new Float32Array((W + 1) * (H + 1));
  const amp0 = RELIEF[terrain] ?? 2;
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
    const e = Math.min(x, y, W - x, H - y), t = smooth(Math.max(0, Math.min(1, e / FADE)));
    const amp = BASE_AMP + (amp0 - BASE_AMP) * t;
    corner[y * (W + 1) + x] = rawH(seed, wx * W + x, wy * H + y) * 2 * amp;
  }
  const r: Relief = { W, H, corner, lvl: new Int16Array(W * H), mask: new Uint8Array(W * H), face: new Uint8Array(W * H), any: false };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) r.lvl[y * W + x] = Math.floor(tileH(r, x, y) / STEP);
  return r;
}
/** A tile's height (the mean of its corners). */
export function tileH(r: Relief, x: number, y: number) {
  const W1 = r.W + 1, c = r.corner;
  return (c[y * W1 + x] + c[y * W1 + x + 1] + c[(y + 1) * W1 + x] + c[(y + 1) * W1 + x + 1]) / 4;
}
/** The height at a point (in tiles, fractional), and its slope (height per tile, east and south). */
export function heightAt(r: Relief, fx: number, fy: number): [number, number, number] {
  const x = Math.max(0, Math.min(r.W - 1, Math.floor(fx))), y = Math.max(0, Math.min(r.H - 1, Math.floor(fy)));
  const u = Math.max(0, Math.min(1, fx - x)), v = Math.max(0, Math.min(1, fy - y)), W1 = r.W + 1, c = r.corner;
  const h00 = c[y * W1 + x], h10 = c[y * W1 + x + 1], h01 = c[(y + 1) * W1 + x], h11 = c[(y + 1) * W1 + x + 1];
  const h = (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
  const gx = (h10 - h00) * (1 - v) + (h11 - h01) * v, gy = (h01 - h00) * (1 - u) + (h11 - h10) * u;
  return [h, gx, gy];
}

/** Is there a cliff between two neighbouring tiles? +1 if going a→b is down it, -1 if up, 0 if none. */
export function cliffDir(r: Relief, ax: number, ay: number, bx: number, by: number): number {
  if (!r.any || ax < 0 || ay < 0 || bx < 0 || by < 0 || ax >= r.W || bx >= r.W || ay >= r.H || by >= r.H) return 0;
  const a = ay * r.W + ax, b = by * r.W + bx;
  if (!r.mask[a] || !r.mask[b] || r.lvl[a] === r.lvl[b]) return 0;
  return r.lvl[a] > r.lvl[b] ? 1 : -1;
}

/**
 * Lay the cliffs: where the cliff field allows and the land steps from one level to the next. None near the edges, on
 * water, roads and the cleared ways (`keep`), and none in lands without them. Then any pocket of open ground that only a
 * drop could reach is opened by a ramp, so nothing is ever trapped; and the faces of south-dropping cliffs are found.
 */
export function layCliffs(r: Relief, seed: number, wx: number, wy: number, terrain: number, keep: (x: number, y: number) => boolean, open: (x: number, y: number) => boolean, starts: [number, number][]) {
  const thr = CLIFFY[terrain], W = r.W, H = r.H;
  if (thr === undefined) return;
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (keep(x, y)) continue;
    if (vnoise(seed ^ 0xc11f, wx * W + x, wy * H + y, 19) > thr) r.mask[y * W + x] = 1;
  }
  const faces = () => computeFaces(r);
  pruneShort(r, 6); pruneShort(r, 6);
  faces();
  // Pockets: everything open must be reachable from the ways in without dropping or climbing.
  const walk = (x: number, y: number) => open(x, y) && !r.face[y * W + x];
  for (let round = 0; round < 40 && r.any; round++) {
    const seen = new Uint8Array(W * H), q: number[] = [];
    for (const [sx, sy] of starts) if (sx >= 0 && sy >= 0 && sx < W && sy < H && walk(sx, sy) && !seen[sy * W + sx]) { seen[sy * W + sx] = 1; q.push(sy * W + sx); }
    while (q.length) {
      const n = q.pop()!, x = n % W, y = (n / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const m = ny * W + nx; if (seen[m] || !walk(nx, ny) || cliffDir(r, x, y, nx, ny)) continue;
        seen[m] = 1; q.push(m);
      }
    }
    // The first cut-off tile next to the reached ground: a ramp there, three tiles wide, clears the mask.
    let fixed = false;
    outer: for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (seen[y * W + x] || !open(x, y) || r.face[y * W + x]) continue; // (a rock face is no pocket)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 2], [0, -2]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || !seen[ny * W + nx]) continue;
        // Only where a cliff is what parts them (the edge between, or a south-facing face standing between).
        const across = Math.abs(dy) === 2 ? r.face[(y + dy / 2) * W + x] === 1 : cliffDir(r, x, y, nx, ny) !== 0;
        if (!across) continue;
        for (const [cx, cy] of [[x, y], [nx, ny]]) for (let yy = cy - 2; yy <= cy + 2; yy++) for (let xx = cx - 2; xx <= cx + 2; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) r.mask[yy * W + xx] = 0;
        fixed = true; break outer;
      }
    }
    if (!fixed) break;
    faces();
  }
}

/** The south-facing rock faces, and whether any cliff stands here at all. */
export function computeFaces(r: Relief) {
  const W = r.W, H = r.H;
  r.face.fill(0); r.any = false;
  for (let y = 0; y < H - 2; y++) for (let x = 0; x < W; x++) if (rawDir(r, x, y, x, y + 1) && r.lvl[y * W + x] > r.lvl[(y + 1) * W + x]) { r.face[(y + 1) * W + x] = 1; r.any = true; }
  if (!r.any) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < W - 1 && rawDir(r, x, y, x + 1, y)) { r.any = true; return; }
    if (y < H - 1 && rawDir(r, x, y, x, y + 1)) { r.any = true; return; }
  }
}
function rawDir(r: Relief, ax: number, ay: number, bx: number, by: number) {
  const a = ay * r.W + ax, b = by * r.W + bx;
  return r.mask[a] && r.mask[b] && r.lvl[a] !== r.lvl[b];
}

/**
 * A cliff is a line of rock, not a post: runs of cliff edge shorter than `min` (joined end to end, corners included)
 * are smoothed away.
 */
function pruneShort(r: Relief, min: number) {
  const W = r.W, H = r.H, segs: [number, number, number, number, number, number][] = []; // a, b tiles; endpoints in the corner grid
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < W - 1 && rawDir(r, x, y, x + 1, y)) segs.push([y * W + x, y * W + x + 1, x + 1, y, x + 1, y + 1]);
    if (y < H - 1 && rawDir(r, x, y, x, y + 1)) segs.push([y * W + x, (y + 1) * W + x, x, y + 1, x + 1, y + 1]);
  }
  const at = new Map<number, number[]>(), key = (x: number, y: number) => y * (W + 1) + x;
  segs.forEach((sg, i) => { for (const k of [key(sg[2], sg[3]), key(sg[4], sg[5])]) { const l = at.get(k); if (l) l.push(i); else at.set(k, [i]); } });
  const comp = new Int32Array(segs.length).fill(-1);
  let c = 0;
  for (let i = 0; i < segs.length; i++) {
    if (comp[i] >= 0) continue;
    const q = [i], members: number[] = []; comp[i] = c;
    while (q.length) { const j = q.pop()!; members.push(j); for (const k of [key(segs[j][2], segs[j][3]), key(segs[j][4], segs[j][5])]) for (const n of at.get(k) ?? []) if (comp[n] < 0) { comp[n] = c; q.push(n); } }
    if (members.length < min) for (const j of members) { r.mask[segs[j][0]] = 0; r.mask[segs[j][1]] = 0; }
    c++;
  }
}
