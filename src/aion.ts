/**
 * Aion: letting a whole month go by (George, Dec 15). Where Chronos passes a day or three in routine, Aion passes a
 * month: every day your chosen routines run as they would under Chronos, and beside them you give the month to one
 * long work, the kind of thing that only comes of many days given to it: an apprenticeship, a month's service at the
 * shrine, a subject studied through, your goods carried to market every market day, a wonder worked to its end.
 * A long work takes its share of each day's Essence, like a routine. Discoveries, adventures and the gods' monthly
 * threads are not had in Aion: a month spent so is a month the world goes on without you.
 */
import type { GameState } from "./state";
import type { Elem } from "./chronos";

export type AionWorkId = "apprentice" | "shrine" | "study" | "market" | "wonder";
export interface AionData { work: AionWorkId | ""; arg: string }
export const aionData = (G: GameState): AionData => (G.data.aion ??= { work: "", arg: "" });

export interface AionWork { id: AionWorkId; name: string; does: string; cost: Partial<Record<Elem, number>> }
export const AION_WORKS: AionWork[] = [
  { id: "apprentice", name: "Apprentice yourself", does: "Spend the month at someone's side, learning their craft: an Expertise grows with every day of it (as far as your Arete allows), and so does the friendship.", cost: { Water: 2, Fire: 1 } },
  { id: "shrine", name: "Serve at the shrine", does: "A month's service to one god at the village shrine: sweeping, the lamps, the morning portions, the hymns. The god notices (favor, up to 6), and you grow surer at the rites.", cost: { Air: 3 } },
  { id: "study", name: "Study one thing through", does: "Give the month to one subject you've seen: each day a Gnosis check, and each success a fact learned, the whole truth of it included.", cost: { Water: 3 } },
  { id: "market", name: "Take your goods to market", does: "Every market day, carry what you have to spare (keeping 5 of each) down to the agora and sell it yourself at the stalls' prices, better than the cart's.", cost: { Fire: 1, Air: 1 } },
  { id: "wonder", name: "Work the wonder through", does: "A day's work at your forge on the wonder you've begun, every day of the month till it's done; then the checks, as at the forge.", cost: { Earth: 2, Fire: 2 } },
];

/** Who can teach you what, and the Expertise it grows: the four of the village, and each household's trade. */
export const TEACH_VILLAGER: Record<string, string> = { lykos: "weaponsmith", theron: "farming", eudora: "cooking", myrrhine: "ritual" };
export const TEACH_TRADE: Record<string, string> = { potter: "pottery", weaver: "weaving", goatherd: "husbandry", carpenter: "woodworking", beekeeper: "husbandry", basketmaker: "weaving", oldsoldier: "spear", midwife: "healing", baker: "cooking", charcoal: "stonemasonry" };
/** Friendship needed before someone takes you on for a month. */
export const TEACH_REL = 3;
/** Goods you'll carry to market (what a farm makes), and how many of each you keep back. */
export const MARKET_KEEP = 5;
/** The stalls pay this much more than the cart, for selling it yourself. */
export const MARKET_RATE = 1.15;
/** A month's service: favor this high at most (the village shrine is a humble one). */
export const SHRINE_CAP = 6;
/** Aion is opened once you've lived a month on your land. */
export const aionOpen = (G: GameState) => G.dayNumber >= 31;
