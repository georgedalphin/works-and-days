/**
 * Renown (George, Dec 15): the fame your Kleos leaves behind. Kleos is spent, and held too high it brings Notoriety;
 * renown is every Kleos you've ever earned and had told, and it never goes down. It opens doors: kings know your
 * name, merchants show you their best, brigands think twice, and people come to your door wanting to serve you.
 */
import type { GameState } from "./state";

export interface RenownTier { at: number; name: string; doors: string }
export const RENOWN: RenownTier[] = [
  { at: 0, name: "unknown", doors: "No one has heard of you yet." },
  { at: 3, name: "known in the village", doors: "The village knows your name." },
  { at: 10, name: "known in the country", doors: "Farmers and herders on the roads know your name; brigands think twice; people may come to serve you." },
  { at: 20, name: "known in the citadels", doors: "Kings receive you as a name they know; traders show you their finest pieces." },
  { at: 35, name: "sung of", doors: "Singers know your deeds; kings rise to greet you; more come to serve you." },
  { at: 55, name: "a hero of the age", doors: "Your name goes before you everywhere." },
];
export const renown = (G: GameState) => G.data.renown ?? 0;
/** Your tier: 0 (unknown) to 5 (a hero of the age). */
export const renownTier = (G: GameState) => { let t = 0; RENOWN.forEach((r, i) => { if (renown(G) >= r.at) t = i; }); return t; };
export const renownName = (G: GameState) => RENOWN[renownTier(G)].name;
/** How far to the next tier, or null at the top. */
export const renownNext = (G: GameState) => { const n = RENOWN[renownTier(G) + 1]; return n ? n.at - renown(G) : null; };
/**
 * What a one-off use of your name costs in Kleos (George: enough that saving Kleos up, despite Notoriety, is worth it).
 * Spent, it buys more than it used to.
 */
export const KLEOS_COST = { villager: 3, seeker: 3, brigands: 3, king: 5, kingsMan: 6 };
