/**
 * The sea plan (Dec 16): where each world's sea lies, decided by its seed, so the coast is one long shoreline and not
 * a thing that breeds wherever you walk. The sea lies one way from home (the seed's angle), beyond a wavy line some
 * screens out; the line bends with two octaves of smooth noise into bays and capes, and here and there an islet.
 *
 * seaField(plan, x, y) is a smooth field over world coordinates in screens (a screen's centre at its integers): above
 * nothing is sea, below is land. A screen's shore is drawn where the field crosses nothing along its borders, so
 * neighbours agree, and a coast can close on itself (a bay inside one screen) instead of having to run on forever.
 */
export interface SeaPlan { ang: number; dist: number; amp: number; salt: number; /** 2: the Greek coast (gulfs and peninsulas); older plans keep the plainer line */ shape?: number; isles?: Isle[]; crete?: Crete | null; /** (Jan 1) the far shore across the sea, where Colchis is */ far?: FarShore | null }
/**
 * (Jan 1, George: Colchis on a coast far in the east) The far shore: a great land on the other side of the sea, its
 * near coast some 30 screens beyond the sea's edge, on the bearing across the sea that lies nearest east. An ellipse
 * len (along the bearing) by wid screens, centred past its coast, its shore wobbling.
 */
export interface FarShore { x: number; y: number; len: number; wid: number; rot: number; cx: number; cy: number }
export function farD(f: FarShore, x: number, y: number) { const dx = x - f.x, dy = y - f.y, u = (dx * Math.cos(f.rot) + dy * Math.sin(f.rot)) / f.len, v = (-dx * Math.sin(f.rot) + dy * Math.cos(f.rot)) / f.wid; return Math.hypot(u, v); }
export function placeFarShore(seed: number, p: SeaPlan, keep: (x: number, y: number) => boolean = () => false): FarShore | null {
  // The bearing: east if the sea lies that way, else as near east as the sea allows (within 60 degrees of straight out to sea).
  let d = Math.atan2(Math.sin(0 - p.ang), Math.cos(0 - p.ang)); d = Math.max(-1.05, Math.min(1.05, d));
  const rot = p.ang + d, len = 11, wid = 14;
  for (let t = 0; t < 12; t++) {
    const near = p.dist + 28 + t * 2 + h32(seed, 31, t) * 4, cx = Math.cos(rot) * near, cy = Math.sin(rot) * near;
    const f: FarShore = { x: Math.cos(rot) * (near + len), y: Math.sin(rot) * (near + len), len, wid, rot, cx: Math.round(cx), cy: Math.round(cy) };
    let ok = true;
    for (let y = Math.floor(f.y - wid - 2); y <= f.y + wid + 2 && ok; y++) for (let x = Math.floor(f.x - wid - 2); x <= f.x + wid + 2 && ok; x++) if (farD(f, x, y) < 1.3 && keep(x, y)) ok = false;
    if (ok && p.crete && Math.hypot(p.crete.x - cx, p.crete.y - cy) < p.crete.len + 6) ok = false;
    if (ok) return f;
  }
  return null;
}
/** Crete: one long island far out, an ellipse len by wid screens (half-lengths), turned rot from east. Knossos stands on it. */
export interface Crete { x: number; y: number; len: number; wid: number; rot: number }
/** How far into Crete a point is: below 1 is the island (its shore about 1), 0 its middle; and along its length (-1 to 1). */
export function creteD(c: Crete, x: number, y: number) {
  const dx = x - c.x, dy = y - c.y, u = (dx * Math.cos(c.rot) + dy * Math.sin(c.rot)) / c.len, v = (-dx * Math.sin(c.rot) + dy * Math.cos(c.rot)) / c.wid;
  return { d: Math.hypot(u, v), u };
}
/** Is a screen on Crete (its land or its shore)? */
export function onCrete(p: SeaPlan, x: number, y: number) { return !!p.crete && creteD(p.crete, x, y).d < 1.25; }
/**
 * Where Crete lies: out on the sea some 9 to 18 screens past where the sea begins, open water all round it, clear of
 * any islands already placed and of screens already walked (keep).
 */
export function placeCrete(seed: number, p: SeaPlan, keep: (x: number, y: number) => boolean = () => false): Crete | null {
  for (let t = 0; t < 300; t++) {
    const a = p.ang + (h32(seed, 29, t * 4 + 1) - 0.5) * 1.8, d = p.dist + 11 + h32(seed, 29, t * 4 + 2) * 12;
    const c: Crete = { x: Math.cos(a) * d, y: Math.sin(a) * d, len: 6 + h32(seed, 29, t * 4 + 3) * 1.4, wid: 2.4, rot: h32(seed, 29, t * 4 + 4) * Math.PI };
    let ok = true;
    for (let y = Math.floor(c.y - c.len - 3); y <= c.y + c.len + 3 && ok; y++) for (let x = Math.floor(c.x - c.len - 3); x <= c.x + c.len + 3 && ok; x++) {
      const k = creteD(c, x, y).d; if (k > 1.9) continue;
      if (baseField(p, x, y) < 2.5 || keep(x, y)) ok = false;
    }
    if (ok && (p.isles ?? []).some((o) => Math.hypot(o.x - c.x, o.y - c.y) < c.len + o.r + 3)) ok = false;
    if (ok) return c;
  }
  return null;
}
/** An island out in the sea: land within about r screens of (x, y), its shore wobbling. */
export interface Isle { x: number; y: number; r: number }

function h32(a: number, b: number, c: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c - 0x7f4a7c15, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** Smooth value noise in [-1, 1]. */
export function vnoise(salt: number, x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), u0 = x - xi, v0 = y - yi, s = (t: number) => t * t * (3 - 2 * t), u = s(u0), v = s(v0);
  const c = (i: number, j: number) => h32(salt, xi + i, yi + j) * 2 - 1;
  const a = c(0, 0), b = c(1, 0), d = c(0, 1), e = c(1, 1);
  return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
}

/** A new world's plan, from its seed: the sea some 5 to 9 screens out, in a direction of its own. */
export function makeSeaPlan(seed: number): SeaPlan {
  const r1 = h32(seed, 17, 1), r2 = h32(seed, 17, 2), r3 = h32(seed, 17, 3);
  const p: SeaPlan = { ang: r1 * Math.PI * 2, dist: 5 + Math.floor(r2 * 5), amp: 2 + r3 * 1.5, salt: Math.floor(h32(seed, 17, 4) * 2 ** 31), shape: 2 };
  p.crete = placeCrete(seed, p);
  p.isles = placeIsles(seed, p);
  p.far = placeFarShore(seed, p);
  return p;
}

/**
 * Islands: four to seven out in the sea, each two to five screens across, clear of the mainland (open water between)
 * and of one another. `keep(x, y)` says a screen may not change (already walked): an island that would touch one is
 * left out.
 */
export function placeIsles(seed: number, p: SeaPlan, keep: (x: number, y: number) => boolean = () => false): Isle[] {
  const out: Isle[] = [], want = 4 + Math.floor(h32(seed, 23, 0) * 4);
  for (let t = 0; t < 200 && out.length < want; t++) {
    const a = p.ang + (h32(seed, 23, t * 3 + 1) - 0.5) * 2.4, d = p.dist + 5 + h32(seed, 23, t * 3 + 2) * 22, r = 1.4 + h32(seed, 23, t * 3 + 3) * 1.8;
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    if (baseField(p, x, y) < 2.5 + r * 1.3) continue; // open water all round it, not a cape of the mainland
    if (out.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + 3)) continue;
    if (p.crete && Math.hypot(p.crete.x - x, p.crete.y - y) < p.crete.len + r + 3) continue; // clear of Crete
    let touches = false; for (let yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (let xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) if (keep(xx, yy)) touches = true;
    if (!touches) out.push({ x, y, r });
  }
  return out;
}

/** Above nothing: sea. World coordinates in screens. */
export function seaField(p: SeaPlan, x: number, y: number) {
  let f = baseField(p, x, y);
  if (p.crete) { const { d } = creteD(p.crete, x, y); if (d < 2) f = Math.min(f, (d - 1 + 0.15 * vnoise(p.salt + 9, x / 1.4, y / 1.4)) * p.crete.wid * 1.4); } // Crete
  if (p.far) { const d = farD(p.far, x, y); if (d < 1.6) f = Math.min(f, (d - 1 + 0.08 * vnoise(p.salt + 13, x / 2, y / 2)) * p.far.len); } // (Jan 1) the far shore
  for (const o of p.isles ?? []) { // an island: dry within its (wobbling) radius
    const d = Math.hypot(x - o.x, y - o.y); if (d > o.r + 3) continue;
    f = Math.min(f, (d - o.r * (1 + 0.3 * vnoise(p.salt + 7, x / 1.3, y / 1.3))) * 1.4);
  }
  return f;
}
/** The mainland's field alone, without the islands. */
function baseField(p: SeaPlan, x: number, y: number) {
  const c = Math.cos(p.ang), s = Math.sin(p.ang), t = x * c + y * s;
  let f = t - p.dist + p.amp * vnoise(p.salt, x / 5, y / 5) + 0.8 * vnoise(p.salt + 1, x / 1.7, y / 1.7);
  if (p.shape === 2) {
    // The Greek coast: noise stretched across the shore (slow seaward, quick along it) runs long fingers of land out
    // into the sea and long gulfs into the land, a few screens each way; a gentle warp keeps them from lining up.
    const wx = x + 3 * vnoise(p.salt + 11, x / 9, y / 9), wy = y + 3 * vnoise(p.salt + 12, x / 9, y / 9);
    const along = -wx * s + wy * c, across = wx * c + wy * s, near = Math.max(0, 1 - Math.abs(t - p.dist) / 16);
    f += near * (7.5 * vnoise(p.salt + 4, along / 3.8, across / 13) + 2 * vnoise(p.salt + 5, along / 1.7, across / 5));
  }
  return f;
}

/**
 * A world from before the plan: fit the plan to the sea already found, so nothing jumps. The sea lies the way the sea
 * screens lie (on average), and begins about where the nearer of them begin. A world with no sea yet gets its seed's.
 */
export function fitSeaPlan(seed: number, screens: Record<string, { terrain: number; shore?: Record<string, string> }>): SeaPlan {
  const base = makeSeaPlan(seed);
  const wet = Object.entries(screens).filter(([, s]) => s.terrain === 6 || (s.terrain === 7 && s.shore && Object.values(s.shore).some((q) => q.includes("1")))).map(([k]) => k.split(",").map(Number));
  if (wet.length < 2) return base;
  let sx = 0, sy = 0; for (const [x, y] of wet) { const d = Math.hypot(x, y) || 1; sx += x / d; sy += y / d; }
  const ang = Math.atan2(sy, sx), proj = wet.map(([x, y]) => x * Math.cos(ang) + y * Math.sin(ang)).sort((a, b) => a - b);
  const fit: SeaPlan = { ...base, shape: undefined, ang, dist: Math.max(3, proj[Math.floor(proj.length * 0.25)] - 0.5) };
  fit.crete = placeCrete(seed, fit, (x, y) => !!screens[`${x},${y}`]);
  fit.isles = placeIsles(seed, fit, (x, y) => !!screens[`${x},${y}`]);
  return fit;
}
