/**
 * Retainers (George, Dec 15; the Core Rules: Kleos "attracts followers and opportunities", Recruit, Foster Loyalty):
 * once your name is known in the country, people come to your door wanting to serve someone famous, and a king will
 * lend a man of his household to a name he knows. They work for a wage, paid at each month's turn from your purse,
 * and stay for their loyalty: wages paid, gifts, and your renown keep it up; wages missed, or a name that has sunk
 * below what drew them, wear it down, and at nothing they go. How many you can keep: your renown, and your house.
 */
import type { GameState } from "./state";
import type { Chore } from "./friends";
import { renownTier } from "./renown";
import { polisTier } from "./hamlet";

export type RetainerKind = "fieldhand" | "herder" | "housekeeper" | "hunter" | "spearman" | "bard";
export interface RetainerDef { title: string; chore?: Chore; role: "home" | "follow"; wage: number; tier: number; does: string; ask: string; pole?: "spear" | "bow" | "club" | "staff" }
export const RETAINERS: Record<RetainerKind, RetainerDef> = {
  fieldhand: { title: "a field hand", chore: "fields", role: "home", wage: 12, tier: 2, does: "waters your fields every morning, and pulls up what withered",
    ask: "\"I can dig and I can carry, and I'm not afraid of a long day. I heard the farmer up here was someone worth working for.\"" },
  herder: { title: "a herder", chore: "goats", role: "home", wage: 10, tier: 2, does: "keeps your flock fed and watered, and fond of the place",
    ask: "\"I've kept goats since I could walk. Yours look like they want someone with them all day.\"" },
  housekeeper: { title: "a housekeeper", chore: "hearth", role: "home", wage: 15, tier: 2, does: "keeps the house and the hearth, and has bread ready in the morning (Energy +10)",
    ask: "\"A house wants a hand in it while you're away being famous. I keep a good hearth.\"" },
  hunter: { title: "a hunter", chore: "hunt", role: "home", wage: 15, tier: 3, does: "goes out after game, and brings back meat, and now and then a hide",
    ask: "\"I hunt the hills, mostly alone. I'd hunt them for you, for a wage and a place by your fire.\"" },
  spearman: { title: "a spearman", role: "follow", wage: 30, tier: 3, pole: "spear", does: "goes with you and fights at your side",
    ask: "\"I've stood in the line, and I'd rather stand behind someone whose name means something. Feed me and pay me and point me at your enemies.\"" },
  bard: { title: "a singer", chore: "bard", role: "home", wage: 25, tier: 4, does: "carries your deeds to the inns and the halls: each week, what's untold of them is told",
    ask: "\"Your name is in the songs already, but badly made. Let me make them properly, and sing them where it matters.\"" },
};
export const RETAINER_KINDS = Object.keys(RETAINERS) as RetainerKind[];
/** How many will serve you: your renown (none till you're known in the country), and how many your house can sleep. */
export function retinueCap(G: GameState): number {
  const byName = [0, 0, 1, 2, 3, 4][renownTier(G)], byHouse = [1, 2, 4][G.data.homeLevel ?? 1] ?? 4;
  return Math.min(byName, byHouse) + (polisTier(G).tier >= 4 ? 2 : polisTier(G).tier >= 3 ? 1 : 0); // (Dec 28: a town can find you a guard among your own people)
}
export const retinue = (G: GameState) => (G.data.friends ?? []).filter((f) => f.from === "hire");
/** Loyalty: 0 to 10; a new retainer starts at 5. */
export const LOYAL_START = 5, LOYAL_MAX = 10;
/** On a day someone may come asking to serve you (from dawn), the chance (tests: window.SEEKER_SURE). */
export const SEEKER_CHANCE = 0.2;
