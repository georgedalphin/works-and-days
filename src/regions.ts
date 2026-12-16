/**
 * Regions (Dec 16): the lie of each world's land, decided by its seed, so the lands come in broad stretches (a belt
 * of forest, a spine of mountains, a dry interior) instead of a patchwork where every screen is rolled from the last.
 *
 * Two smooth fields over the world, in screens: height (rising inland, away from the sea, with hills and ranges in
 * it) and wetness. A screen's land is read from them; then about one screen in eight is something else nearby in
 * kind (a meadow in the forest, a crag in the hills), so a region is never all one thing. Rivers bring green land
 * along their banks: the desert and the badlands give way to valleys and fields where water runs.
 *
 * Everything here is pure: the same seed gives the same land, whatever order the screens are walked in.
 */
import { seaField, vnoise, type SeaPlan } from "./seaplan";

function h32(a: number, b: number, c: number) {
  let h = Math.imul(a ^ 0x3c6ef372, 0x85ebca6b) ^ Math.imul(b + 0x9e3779b9, 0xc2b2ae35) ^ Math.imul(c - 0x5bd1e995, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const salt = (seed: number, n: number) => Math.floor(h32(seed, 41, n) * 2 ** 30);

/** Height: rising inland (gently), with ranges and hills. Roughly -1.5 (low shore) to 2.5 (high peaks). */
export function heightAt(seed: number, sea: SeaPlan, x: number, y: number) {
  const inland = Math.max(-1.5, Math.min(1.2, -seaField(sea, x, y) * 0.07));
  const range = vnoise(salt(seed, 1), x / 9, y / 9), ridge = 1 - Math.abs(vnoise(salt(seed, 2), x / 6, y / 6)); // ridges make ranges, not blobs
  return inland + range * 0.9 + (ridge - 0.5) * 0.9 + vnoise(salt(seed, 3), x / 2.5, y / 2.5) * 0.15;
}
/** Wetness: -1 (dry) to 1 (wet), in broad sweeps, wetter by the sea. */
export function wetAt(seed: number, sea: SeaPlan, x: number, y: number) {
  const shore = Math.max(0, 1 - Math.abs(seaField(sea, x, y)) / 4) * 0.25;
  return vnoise(salt(seed, 4), x / 10, y / 10) * 0.85 + vnoise(salt(seed, 5), x / 3.5, y / 3.5) * 0.3 + shore;
}
/** A third field to choose among the in-between lands (valleys, farmland, plains). */
const mixAt = (seed: number, x: number, y: number) => vnoise(salt(seed, 6), x / 5, y / 5);

/** Which lands are near which, for the odd screen that differs from its region. */
const KIN: Record<number, number[]> = {
  1: [3, 2, 10], 2: [1, 5, 4], 3: [1, 10, 2], 4: [9, 11, 2, 12], 5: [2, 1, 3], 8: [11, 10, 12],
  9: [12, 4, 2], 10: [3, 8, 1, 11], 11: [8, 4, 12], 12: [9, 11, 4],
};

/** The region's own land at a screen, before any odd screens. */
export function regionLand(seed: number, sea: SeaPlan, x: number, y: number, river = false) {
  const e = heightAt(seed, sea, x, y), w = wetAt(seed, sea, x, y), m = mixAt(seed, x, y);
  let t: number;
  if (e > 1.55) t = w > -0.1 ? 9 : 12; // the peaks: sacred mountains where wet, bare heights where dry
  else if (e > 1.15) t = w < -0.38 ? 11 : w > 0.35 ? 2 : 4; // the uplands: hills, or badlands, or forested slopes
  else if (w < -0.36) t = e > 0.85 ? 11 : 8; // dry country: badlands and desert
  else if (w < -0.14) t = m > 0.3 ? 3 : 10; // the windswept plains (farmed here and there)
  else if (w > 0.38 && e < 0.6) t = 5; // low and wet: marsh
  else if (w > 0.28) t = 2; // the forests
  else t = m > 0.3 ? 1 : m < -0.35 ? 10 : 3; // in between: farmland mostly, valleys and plains
  if (river && (t === 8 || t === 11 || t === 12)) t = m > 0 ? 1 : 3; // green land along a river
  if (river && t === 10 && m > -0.1) t = 3;
  return t;
}

/** The land a screen has: its region's, or now and then something near it in kind. Never sea or coast. */
export function regionTerrain(seed: number, sea: SeaPlan, x: number, y: number, river = false) {
  const t = regionLand(seed, sea, x, y, river);
  const odd = h32(seed, x * 7919 + 13, y * 104729 + 7);
  if (odd < 0.12) { const k = KIN[t]; return k[Math.floor(h32(seed, x, y * 31 + 5) * k.length)]; }
  return t;
}

/**
 * Where rivers rise: high ground inland, spread out (no two springs within six screens), the highest first.
 * `blocked(x, y)`: no spring there.
 */
export function riverSprings(seed: number, sea: SeaPlan, n: number, blocked: (x: number, y: number) => boolean): [number, number][] {
  const cand: [number, number, number][] = [];
  for (let y = -26; y <= 26; y++) for (let x = -26; x <= 26; x++) {
    const d = Math.max(Math.abs(x), Math.abs(y)); if (d < 4) continue;
    if (seaField(sea, x, y) > -4 || blocked(x, y)) continue;
    cand.push([x, y, heightAt(seed, sea, x, y) + h32(seed, x, y) * 0.6 - d * 0.015]);
  }
  cand.sort((a, b) => b[2] - a[2]);
  const out: [number, number][] = [];
  for (const [x, y] of cand) { if (out.length >= n) break; if (out.every(([ox, oy]) => Math.hypot(ox - x, oy - y) >= 6)) out.push([x, y]); }
  return out;
}
