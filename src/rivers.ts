/**
 * Rivers (Dec 16): a few to a world, each from a spring inland down to its sea (seaplan.ts). They're worked out once
 * and kept in the save, screen by screen: where the river crosses each border (a tile along it), so neighbours join
 * up, as the coast's borders do. A river runs downhill on the sea field with a little meander; it keeps clear of
 * home, the citadels and sanctuaries, and any screen already walked (which can't grow a river now); meeting another
 * river it joins it; reaching the shore it runs into the sea there. One that can go no further ends in a pool.
 */
import { seaField, type SeaPlan } from "./seaplan";
import type { Side } from "./coast";

export interface RiverCell { sides: Partial<Record<Side, number>>; end?: "spring" | "sea" | "pool"; river: number }
export type RiverPlan = Record<string, RiverCell>;

function h32(a: number, b: number, c: number) {
  let h = Math.imul(a ^ 0x2545f491, 0x85ebca6b) ^ Math.imul(b + 0x9e3779b9, 0xc2b2ae35) ^ Math.imul(c - 0x61c88647, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const STEP: Record<Side, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const OPP: Record<Side, Side> = { N: "S", S: "N", E: "W", W: "E" };

/**
 * Plan a world's rivers. `blocked(x, y)` is true where no river may go (home, sites, screens already walked); W, H
 * the screen's size in tiles (a crossing stays well in from the corners).
 */
export function planRivers(seed: number, sea: SeaPlan, W: number, H: number, blocked: (x: number, y: number) => boolean, n = 4, springs?: [number, number][], height?: (x: number, y: number) => number, first = 0): RiverPlan {
  const plan: RiverPlan = {};
  const cross = (x: number, y: number, sd: Side) => { // where the river crosses the border between a screen and its neighbour: the same tile from either side
    const [dx, dy] = STEP[sd], ax = Math.min(x, x + dx), ay = Math.min(y, y + dy), vert = sd === "E" || sd === "W", len = vert ? H : W;
    return 7 + Math.floor(h32(seed, ax * 131 + ay * 7919, vert ? 1 : 2) * (len - 14));
  };
  if (springs) n = springs.length;
  for (let i0 = 0; i0 < n; i0++) {
    const i = i0 + first;
    // A spring: on the high ground given, or else inland, away from the sea, fanned out round the land side.
    let sx = 0, sy = 0, found = false;
    if (springs) { [sx, sy] = springs[i0]; if (plan[`${sx},${sy}`] || ["N", "S", "E", "W"].some((sd) => plan[`${sx + STEP[sd as Side][0]},${sy + STEP[sd as Side][1]}`])) continue; found = true; } // (a spring on or beside another river: none)
    for (let t = 0; t < 40 && !found; t++) {
      const a = sea.ang + Math.PI + (i - (n - 1) / 2) * 0.75 + (h32(seed, i, t + 100) - 0.5) * 0.6, d = 5 + Math.floor(h32(seed, i, t + 200) * 9);
      sx = Math.round(Math.cos(a) * d); sy = Math.round(Math.sin(a) * d);
      found = !blocked(sx, sy) && !plan[`${sx},${sy}`] && seaField(sea, sx, sy) < -5;
    }
    if (!found) continue;
    let x = sx, y = sy, from: Side | undefined;
    const seen = new Set<string>([`${x},${y}`]), cells: [number, number][] = [[x, y]];
    plan[`${x},${y}`] = { sides: {}, end: "spring", river: i };
    for (let step = 0; step < 80; step++) {
      if (step === 79) { plan[`${x},${y}`].end ??= "pool"; break; } // a long way and no sea: it ends in a lake
      // Downhill toward the sea, with a little meander.
      const opts = (["N", "S", "E", "W"] as Side[]).filter((sd) => sd !== from).map((sd) => {
        const [dx, dy] = STEP[sd], nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
        const down = height ? -height(nx, ny) * 0.9 + seaField(sea, nx, ny) * 0.75 : seaField(sea, nx, ny); // downhill: off the heights, and on toward the sea
        return { sd, nx, ny, k, score: down + (h32(seed, nx * 31 + i, ny * 17 + step) - 0.5) * 1.6 };
      }).filter((o) => !seen.has(o.k) && !blocked(o.nx, o.ny)).sort((a, b) => b.score - a.score);
      const o = opts[0];
      if (!o) { plan[`${x},${y}`].end ??= "pool"; break; } // nowhere to go: a pool
      const here = plan[`${x},${y}`], at = cross(x, y, o.sd);
      here.sides[o.sd] = at;
      const there = plan[o.k];
      if (there) { there.sides[OPP[o.sd]] = at; break; } // into another river: a tributary
      const coastal = seaField(sea, o.nx, o.ny) > -0.6; // the shore: the river runs into the sea there
      plan[o.k] = { sides: { [OPP[o.sd]]: at }, river: i, ...(coastal ? { end: "sea" as const } : {}) };
      if (coastal) break;
      seen.add(o.k); cells.push([o.nx, o.ny]); x = o.nx; y = o.ny; from = OPP[o.sd];
    }
  }
  return plan;
}
