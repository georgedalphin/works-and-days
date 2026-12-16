/**
 * The sea plan (Dec 16): where each world's sea lies, decided by its seed, so the coast is one long shoreline and not
 * a thing that breeds wherever you walk. The sea lies one way from home (the seed's angle), beyond a wavy line some
 * screens out; the line bends with two octaves of smooth noise into bays and capes, and here and there an islet.
 *
 * seaField(plan, x, y) is a smooth field over world coordinates in screens (a screen's centre at its integers): above
 * nothing is sea, below is land. A screen's shore is drawn where the field crosses nothing along its borders, so
 * neighbours agree, and a coast can close on itself (a bay inside one screen) instead of having to run on forever.
 */
export interface SeaPlan { ang: number; dist: number; amp: number; salt: number }

function h32(a: number, b: number, c: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c - 0x7f4a7c15, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** Smooth value noise in [-1, 1]. */
function vnoise(salt: number, x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), u0 = x - xi, v0 = y - yi, s = (t: number) => t * t * (3 - 2 * t), u = s(u0), v = s(v0);
  const c = (i: number, j: number) => h32(salt, xi + i, yi + j) * 2 - 1;
  const a = c(0, 0), b = c(1, 0), d = c(0, 1), e = c(1, 1);
  return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
}

/** A new world's plan, from its seed: the sea some 5 to 9 screens out, in a direction of its own. */
export function makeSeaPlan(seed: number): SeaPlan {
  const r1 = h32(seed, 17, 1), r2 = h32(seed, 17, 2), r3 = h32(seed, 17, 3);
  return { ang: r1 * Math.PI * 2, dist: 5 + Math.floor(r2 * 5), amp: 2 + r3 * 1.5, salt: Math.floor(h32(seed, 17, 4) * 2 ** 31) };
}

/** Above nothing: sea. World coordinates in screens. */
export function seaField(p: SeaPlan, x: number, y: number) {
  return x * Math.cos(p.ang) + y * Math.sin(p.ang) - p.dist + p.amp * vnoise(p.salt, x / 5, y / 5) + 0.8 * vnoise(p.salt + 1, x / 1.7, y / 1.7);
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
  return { ...base, ang, dist: Math.max(3, proj[Math.floor(proj.length * 0.25)] - 0.5) };
}
