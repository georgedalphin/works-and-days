/**
 * Stepped levels, for divine favor and for friendship: level n takes n moments more than level n − 1, so +1 takes one
 * moment, +2 two more (three in all), +3 three more (six), ... +12 seventy-eight. Disfavor and dislike go down the same way.
 * Each level is kept beside its moments ("points"); a level set directly elsewhere (creation, a story event) is trusted,
 * and its points taken from it the next time it changes.
 */
export const tri = (n: number) => (n * (n + 1)) / 2;
/** The points at which a level begins. */
export const ptsOf = (l: number) => Math.sign(l) * tri(Math.abs(l));
/** The level a number of points has reached. */
export const levelOf = (p: number) => Math.sign(p) * Math.floor((Math.sqrt(8 * Math.abs(p) + 1) - 1) / 2 + 1e-9);
/** The most points a level can hold before the next (the top level holds exactly its own). */
const topOf = (l: number) => l >= 12 ? ptsOf(12) : l <= -12 ? ptsOf(-12) : l >= 0 ? ptsOf(l + 1) - 1 : ptsOf(l) ;
const bottomOf = (l: number) => l <= -12 ? ptsOf(-12) : l <= 0 ? ptsOf(l - 1) + 1 : ptsOf(l);
/** Add d moments to a level with its points, kept within [min, max] levels; returns the new level and points. */
export function advance(level: number, pts: number | undefined, d: number, min: number, max: number): [number, number] {
  let p = pts === undefined || levelOf(pts) !== level ? ptsOf(level) : pts;
  p = Math.max(bottomOf(min), Math.min(topOf(max), p + d));
  return [levelOf(p), p];
}
/** Moments still wanted for the next level up from here (toward +12). */
export function toNext(level: number, pts: number | undefined): number {
  const p = pts === undefined || levelOf(pts) !== level ? ptsOf(level) : pts;
  if (level >= 12) return 0;
  return level >= 0 ? ptsOf(level + 1) - p : Math.abs(p) - tri(Math.abs(level)) + 1;
}
export const toNextWords = (level: number, pts: number | undefined) => level >= 12 ? "the highest" : `${toNext(level, pts)} more for ${level + 1 >= 0 ? "+" : ""}${level + 1}`;
