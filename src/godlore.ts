// What pleases the gods (Dec 17, George): a page in your knowledge book for each god, filled in as you find out what
// pleases them: by offering at an altar (the right god, or the wrong one), or hearing it from people in talk.
import { OFFER_PATRON, TWELVE, CHTHONIC } from "./gods";
import { ITEMS } from "./data";

/** Whose pages the book keeps: the Twelve and the two below. */
export const LORE_GODS = [...TWELVE, ...CHTHONIC];
/** Everything that pleases a god (as an offering). */
export function likesOf(god: string): string[] { return Object.keys(OFFER_PATRON).filter((i) => OFFER_PATRON[i] === god && ITEMS[i]).sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name)); }
interface GodLoreData { godLikes?: Record<string, string[]>; godNot?: Record<string, string[]> }
/** Whether you know that this pleases that god. */
export function knowsLike(d: GodLoreData, god: string, item: string) { return !!d.godLikes?.[god]?.includes(item); }
/** Note that it pleases them (true if this is news). */
export function learnLike(d: GodLoreData, god: string, item: string): boolean { const l = ((d.godLikes ??= {})[god] ??= []); if (l.includes(item)) return false; l.push(item); return true; }
/** Note that it does not please them (an offering that brought no sign). */
export function learnNot(d: GodLoreData, god: string, item: string) { const l = ((d.godNot ??= {})[god] ??= []); if (!l.includes(item)) l.push(item); }
/** The god a held thing is known to please, if you know it. */
export function knownGodFor(d: GodLoreData, item: string): string | undefined { const g = OFFER_PATRON[item]; return g && knowsLike(d, g, item) ? g : undefined; }
/** One thing about a god's likes that you don't know yet, for people to mention: their god first if they have one. */
export function likeToTell(d: GodLoreData, god: string | undefined, r: () => number): [string, string] | null {
  const open = (g: string) => likesOf(g).filter((i) => !knowsLike(d, g, i));
  const gods = god && LORE_GODS.includes(god) && open(god).length && r() < 0.6 ? [god] : LORE_GODS.filter((g) => open(g).length);
  if (!gods.length) return null;
  const g = gods[Math.floor(r() * gods.length)], items = open(g);
  return [g, items[Math.floor(r() * items.length)]];
}
/** How people put it. */
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const poss = (g: string) => (/s$/.test(g) ? `${g}'` : `${g}'s`);
export const LIKE_SAID = [
  (who: string, god: string, item: string) => `${cap(who)} mentions, in passing, that ${god} is always pleased by ${item}: "my mother swore by it."`,
  (who: string, god: string, item: string) => `"If you want ${god} to notice you," ${who} says, "bring ${item}. Everyone knows that."`,
  (who: string, god: string, item: string) => `${cap(who)} talks of an altar where people leave ${item} for ${god}, and of how the god favored them for it.`,
  (who: string, god: string, item: string) => `"${cap(item)}?" says ${who}. "That's ${poss(god)}, of course. Give it to anyone else and it's wasted."`,
];
/** A life begins knowing as many things each god likes as its favor with them (Dec 17, George): +2 with Demeter, two
 *  of hers. Once only (a save with nothing recorded, old or new); chosen by the world's seed, so the same each load. */
export function seedGodLikes(d: GodLoreData & { favor: Record<string, number>; seed: number }) {
  if (d.godLikes) return;
  d.godLikes = {};
  let s = (d.seed ^ 0x60d5) >>> 0;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (const g of LORE_GODS) {
    const n = Math.max(0, Math.floor(d.favor[g] ?? 0)); if (!n) continue;
    const pool = likesOf(g);
    for (let i = 0; i < n && pool.length; i++) learnLike(d, g, pool.splice(Math.floor(r() * pool.length), 1)[0]);
  }
}
