import { fortressLayoutMycenae, fortressLayout } from "../src/sites";
const T: any = { WALL: 1, FLAGS: 2, COLUMN: 3, STONE: 4, BOULDER: 5, BRUSH: 6, TREE: 7, OLIVE: 8, WATER: 9, PATH: 10, DIRT: 11, LIMESTONE: 12, TERRACE: 1, CYPRESS: 14 };
const BLOCK = new Set([1, 3, 5, 9, 13]);
let bad = 0;
for (const layoutN of [2, 1]) for (const gate of ["N", "S", "E", "W"]) for (const fate of ["thriving", "brigands", "haunted", "beast"]) for (let seed = 1; seed < 60; seed++) {
  const si: any = { id: "x", kind: "fortress", x0: 0, y0: 0, w: 3, h: 3, seed: seed * 7919, gate, fate };
  const L = layoutN === 2 ? fortressLayoutMycenae(si, T) : fortressLayout(si, T);
  const W = 120, H = 90, ok = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !BLOCK.has(L.cells[y][x]?.o ?? -1);
  const start: [number, number] = gate === "S" ? [60, H - 1] : gate === "N" ? [60, 0] : gate === "W" ? [0, 45] : [W - 1, 45];
  // the road must start open at the site edge, on the gate-edge gap (x/y 19..21 of the middle screen)
  const seen = new Uint8Array(W * H), q: [number, number][] = [];
  const alts = gate === "S" || gate === "N" ? [59, 60, 61].map((x) => [x, start[1]]) : [44, 45, 46].map((y) => [start[0], y]);
  for (const [x, y] of alts) if (ok(x, y)) { q.push([x, y]); seen[y * W + x] = 1; }
  while (q.length) { const [x, y] = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (ok(nx, ny) && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; q.push([nx, ny]); } } }
  const reach = (p: [number, number]) => [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => seen[(p[1] + dy) * W + p[0] + dx]);
  const res = { gate: reach(L.gateAt), hearth: reach(L.hearth), throne: reach(L.throne), treasury: reach(L.treasury), altar: reach(L.altar) };
  if (!q && false) {}
  if (!res.gate || !res.hearth || !res.treasury || !res.altar) { bad++; if (bad < 25) console.log("BLOCKED layout", layoutN, gate, fate, "seed", seed, JSON.stringify(res), "start open:", alts.filter(([x, y]) => ok(x, y)).length); }
}
console.log("bad", bad);
