// The realm below (Dec 21, George: "a much larger realm, multiple maps like the realm above, each one of the underworld
// terrains, with the palace of Hades and Persephone a unique one-map citadel somewhere down there"): five by five screens,
// in the order of the myths, its details rolled for each world.
//
//   row 0   the near shore: the Acheron's banks and the wailing marshes of Cocytus; the Styx runs along its foot
//   rows 1–4  the far side: the Asphodel meadows (the crossroads of the three roads at the heart), Erebus in the dark,
//             the Fields of Mourning; west, the Phlegethon's banks and the one bridge of fire into Tartarus (Kampe at its
//             deepest corner); east, the plain of Lethe and the one gate into Elysium; and, somewhere south, Dis.

export type UTerrain = "shore" | "cocytus" | "asphodel" | "erebus" | "mourning" | "lethe" | "phlegethon" | "tartarus" | "elysium" | "dis";
export interface UCell { x: number; y: number; t: UTerrain; name: string; hub?: boolean; landing?: boolean; entry?: boolean; him?: boolean }
export const UN = 5;
export const UW_W = 40, UW_H = 30; // tiles per screen, like a screen above
/** The gaps between screens: across a top or bottom edge, columns GAP_X; across a side edge, rows GAP_Y. */
export const GAP_X: [number, number] = [17, 22], GAP_Y: [number, number] = [12, 17];

export const TERRAIN_NAME: Record<UTerrain, string> = {
  shore: "the banks of the Acheron", cocytus: "the marshes of Cocytus", asphodel: "the Asphodel meadows", erebus: "Erebus", mourning: "the Fields of Mourning",
  lethe: "the plain of Lethe", phlegethon: "the banks of the Phlegethon", tartarus: "Tartarus", elysium: "Elysium", dis: "Dis, the house of Hades",
};
const ASPH_NAMES = ["the meadows by the white poplars", "the meadows of long shadows", "the meadows by the dry spring", "the meadows where the asphodel grows tallest", "the meadows of the grey stones", "the meadows by the fallen herm", "the meadows of the silent birds"];

const R = (seed: number) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

export function realm(seed: number): UCell[][] {
  const r = R(seed ^ 0x0dead);
  const g: UCell[][] = [];
  for (let y = 0; y < UN; y++) { g.push([]); for (let x = 0; x < UN; x++) g[y].push({ x, y, t: "asphodel", name: "" }); }
  const set = (x: number, y: number, t: UTerrain) => { g[y][x].t = t; };
  // the near shore, two stretches of it marsh
  const marsh = [0, 1, 3, 4].sort(() => r() - 0.5).slice(0, 2);
  for (let x = 0; x < UN; x++) set(x, 0, marsh.includes(x) ? "cocytus" : "shore");
  g[0][2].entry = true; g[1][2].landing = true;
  // the fixed order of the deep
  set(0, 2, "phlegethon"); for (const [x, y] of [[0, 3], [0, 4], [1, 4]]) set(x, y, "tartarus");
  set(4, 1, "lethe"); for (const [x, y] of [[4, 2], [4, 3], [4, 4], [3, 4]]) set(x, y, "elysium");
  g[2][2].hub = true;
  // Dis, somewhere south (never where it would cut a screen off)
  const [dx, dy] = [[1, 3], [3, 3], [2, 4]][Math.floor(r() * 3)]; set(dx, dy, "dis");
  // the rest of the middle: Erebus twice, the Fields of Mourning, and the meadows
  const rest: [number, number][] = ([[0, 1], [1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 3], [2, 4]] as [number, number][]).filter(([x, y]) => g[y][x].t === "asphodel");
  rest.sort(() => r() - 0.5);
  set(...rest[0], "erebus"); set(...rest[1], "erebus"); set(...rest[2], "mourning");
  // names
  const names = [...ASPH_NAMES].sort(() => r() - 0.5); let ni = 0;
  for (const row of g) for (const c of row) c.name = c.t === "asphodel" ? (c.hub ? "the crossroads of the three roads" : names[ni++ % names.length]) : TERRAIN_NAME[c.t];
  return g;
}

/** Whether you can walk from one screen to the next across their shared edge. */
export function edgeOpen(g: UCell[][], ax: number, ay: number, bx: number, by: number): boolean {
  if (bx < 0 || by < 0 || bx >= UN || by >= UN) return false;
  if (Math.abs(ax - bx) + Math.abs(ay - by) !== 1) return false;
  const a = g[ay][ax], b = g[by][bx];
  if ((ay === 0) !== (by === 0)) return false; // the Styx: Charon only
  const pair = (p: UCell, q: UCell, x0: number, y0: number, x1: number, y1: number) => (p.x === x0 && p.y === y0 && q.x === x1 && q.y === y1) || (q.x === x0 && q.y === y0 && p.x === x1 && p.y === y1);
  if ((a.t === "tartarus") !== (b.t === "tartarus")) return pair(a, b, 0, 2, 0, 3); // the bridge over the river of fire
  if ((a.t === "elysium") !== (b.t === "elysium")) return pair(a, b, 4, 1, 4, 2); // Elysium's one gate
  if (a.t === "dis" || b.t === "dis") { const d = a.t === "dis" ? a : b, o = d === a ? b : a; return o.x === d.x && o.y === d.y - 1; } // Dis opens north
  return true;
}

export const cellOf = (g: UCell[][], x: number, y: number) => g[y]?.[x];
export const asphodels = (g: UCell[][]) => g.flat().filter((c) => c.t === "asphodel");
/** Where he keeps: one of the meadows (never the crossroads or the landing, where everyone looks first). */
export function hisCell(g: UCell[][], seed: number): UCell { const a = asphodels(g).filter((c) => !c.hub && !c.landing); return a[(seed >>> 3) % a.length]; }
/** The peopled screens, for the crowd: the meadows thickest. */
export function crowdCell(g: UCell[][], seed: number): UCell {
  const pool: UCell[] = [];
  for (const c of g.flat()) { const w = c.t === "asphodel" ? 3 : c.t === "lethe" || c.t === "mourning" || c.t === "erebus" ? 1 : 0; for (let i = 0; i < w; i++) pool.push(c); }
  return pool[(seed >>> 5) % pool.length];
}
export function dirWord(fx: number, fy: number, tx: number, ty: number): string {
  const dx = tx - fx, dy = ty - fy; if (!dx && !dy) return "here";
  const ns = dy < 0 ? "north" : dy > 0 ? "south" : "", ew = dx < 0 ? "west" : dx > 0 ? "east" : "";
  return `${Math.abs(dx) + Math.abs(dy)} stadia ${ns}${ns && ew ? "-" : ""}${ew}`;
}
