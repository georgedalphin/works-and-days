// Enclosures (Dec 17, George): fence round a space (trees and rocks can stand in for fence), leave at most one gap (or
// set a gate in it), put a feed trough and a water trough inside, and it holds one more goat or sheep for every six open
// squares. The old pen holds its six as before.

export const SQUARES_PER_HEAD = 6;
export interface Enclosure { tiles: [number, number][]; open: number; gaps: number; room: number; ok: boolean; why: string; box: { x0: number; y0: number; x1: number; y1: number } }

/**
 * The enclosed spaces on a W×H map. `barrier`: fence, gate, or anything you can't walk through. `ground`: open ground an
 * animal may stand on. `taken`: a square something stands on (a trough, a chest): inside, not open. A square of open
 * ground between two barriers in a line is a gap (a doorway): it closes the space but counts against it.
 */
export function findEnclosures(W: number, H: number, barrier: (x: number, y: number) => boolean, ground: (x: number, y: number) => boolean,
  taken: (x: number, y: number) => boolean, hasFeed: (tiles: Set<string>) => boolean, hasWater: (tiles: Set<string>) => boolean, skip: (x: number, y: number) => boolean): Enclosure[] {
  const B = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || barrier(x, y);
  const gap = (x: number, y: number) => !B(x, y) && ground(x, y) && ((B(x - 1, y) && B(x + 1, y)) || (B(x, y - 1) && B(x, y + 1)));
  const seen = new Set<string>(), out: Enclosure[] = [];
  for (let y0 = 1; y0 < H - 1; y0++) for (let x0 = 1; x0 < W - 1; x0++) {
    const k0 = `${x0},${y0}`;
    if (seen.has(k0) || B(x0, y0) || gap(x0, y0) || !(ground(x0, y0) || taken(x0, y0))) continue;
    const tiles: [number, number][] = [], gaps = new Set<string>(), q: [number, number][] = [[x0, y0]]; seen.add(k0);
    let leak = false, skipped = false;
    while (q.length) {
      const [x, y] = q.pop()!; tiles.push([x, y]);
      if (x <= 1 || y <= 1 || x >= W - 2 || y >= H - 2) leak = true; // (out to the edge of the land: not enclosed)
      if (skip(x, y)) skipped = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
        if (B(nx, ny)) continue;
        if (gap(nx, ny)) { gaps.add(k); continue; }
        if (seen.has(k) || !(ground(nx, ny) || taken(nx, ny))) { if (!ground(nx, ny) && !taken(nx, ny)) leak = true; continue; } // (water, a building: open to it)
        seen.add(k); q.push([nx, ny]);
      }
    }
    if (leak || skipped || tiles.length > 400) continue;
    const set = new Set(tiles.map(([x, y]) => `${x},${y}`)), open = tiles.filter(([x, y]) => ground(x, y) && !taken(x, y)).length;
    const feed = hasFeed(set), water = hasWater(set), room = Math.floor(open / SQUARES_PER_HEAD);
    const why = gaps.size > 1 ? `${gaps.size} gaps in its fence (one at most, or set a gate in them)` : open < SQUARES_PER_HEAD ? `only ${open} open squares (${SQUARES_PER_HEAD} for each head)` : !feed && !water ? "no feed trough or water trough inside" : !feed ? "no feed trough inside" : !water ? "no water trough inside" : "";
    const xs = tiles.map((t) => t[0]), ys = tiles.map((t) => t[1]);
    out.push({ tiles, open, gaps: gaps.size, room: why ? 0 : room, ok: !why, why, box: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } });
  }
  return out;
}
