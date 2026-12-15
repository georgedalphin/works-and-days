/**
 * The village market: three stalls in the agora every day (the potter's, the fruit-seller's, the clothier's), and on
 * market day, every seventh day, two more (a fishmonger up from the coast and a traveling merchant) and a crowd of
 * strangers. Each stall sells what fits the season, from a stock that runs out and comes back at dawn, and buys the
 * goods of its trade at a better price than the miller, though less and less as you sell it more in a day.
 */
import { ITEMS, CROPS, QUALITY_MULT } from "./data";
import { FISH } from "./fishing";
import { finePicks } from "./finethings";
import { ASK_RATE, offer, soldKey } from "./trade";

/** Whether the merchant knows your name (set by the game: known in the citadels): he brings out a third fine thing. */
export const MARKET_FAME = { renowned: () => false };
export type StallId = "pots" | "fruit" | "cloth" | "fish" | "merchant";
export type Season = "Spring" | "Summer" | "Autumn" | "Winter";
type Rng = () => number;

export interface StallDef {
  id: StallId;
  trade: string; // "the potter"
  title: string; // "The potter's stall"
  greet: string[];
  cries: string[];
  /** What it has today: [item id, how many]. */
  wares: (season: Season, r: Rng) => [string, number][];
  marketDayOnly?: boolean;
}

const pick = <T>(r: Rng, xs: T[], n: number) => { const a = [...xs], out: T[] = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
const some = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const has = (id: string) => !!ITEMS[id] && (ITEMS[id].value ?? 0) > 0;

/** Fruits and the like by season (beyond the crops). */
const SEASON_FRUIT: Record<Season, string[]> = {
  Spring: ["Purslane", "Milk", "Honey"],
  Summer: ["Plum", "Purslane", "Honey"],
  Autumn: ["WildGrapes", "Cornel", "Must", "Olives", "Mushrooms"],
  Winter: ["Olives", "OliveOil", "Mushrooms"],
};
const FRUIT_BUYS = new Set(["WildGrapes", "Plum", "Cornel", "Purslane", "Mushrooms", "Honey", "Wax", "Milk", "OliveOil", "Must", "Wine", "Thyme", "Fennel", "Capers", "MountainTea", "SeaFennel", "Olives", "Meat"]);
const CLOTHES = ["Chiton", "Exomis", "Peplos", "Himation", "Petasos", "Sandals"];
/** Dyed cloth, and the dyer's stuff the clothier deals in; the flowers the fruit-seller will take for her garlands. */
const DYED = ["RedCloth", "YellowCloth", "BlueCloth", "GreenCloth", "SaffronCloth", "PurpleCloth"], DYESTUFF = ["Madder", "Weld", "Woad", "Alum"];
const BLOOMS = ["Anemone", "Hyacinth", "Narcissus", "Violets", "Iris", "Lily", "Flowers", "WildRose", "Garland"];
const MERCHANT = ["Copper", "GoldDust", "Obsidian", "Amber", "Ochre", "Mirror", "Scale", "Tackle", "Waterskin", "HealerKit", "Knife", "Pack", "Pelte", "Kopis", "Pearl", "Frankincense", "Myrrh", "Frankincense"];

export const STALLS: Record<StallId, StallDef> = {
  pots: {
    id: "pots", trade: "the potter", title: "The potter's stall",
    greet: ["\"Good Attic clay, fired hard. Tap it: hear that ring?\"", "\"Jars for oil, jars for wine, lamps for the long nights.\""],
    cries: ["Pots! Good pots!", "Jars for oil, jars for wine!", "Lamps, lamps for the dark!"],
    wares: (s, r) => [["Amphora", some(r, 2, 4) + (s === "Autumn" ? 3 : 0)], ["Lamp", some(r, 1, 2) + (s === "Winter" ? 2 : 0)], ["Vase", some(r, 0, 2)], ["jar", some(r, 1, 2)], ["Clay", some(r, 3, 6)], ["Ochre", some(r, 0, 2)]],
  },
  fruit: {
    id: "fruit", trade: "the fruit-seller", title: "The fruit-seller's stall",
    greet: ["\"Fresh this morning. Smell that.\"", "\"What the season gives, I sell. Taste one.\""],
    cries: ["Fresh from the orchard!", "Sweet and ripe!", "Honey from the hills!"],
    wares: (s, r) => {
      const crops = Object.values(CROPS).filter((c) => (c.seasons as string[]).includes(s)).map((c) => c.id);
      return [...pick(r, crops, 3).map((id) => [id, some(r, 2, 5)] as [string, number]), ...pick(r, SEASON_FRUIT[s], 2).map((id) => [id, some(r, 1, 3)] as [string, number]), ["Wine", some(r, 0, 2)]];
    },
  },
  cloth: {
    id: "cloth", trade: "the clothier", title: "The clothier's stall",
    greet: ["\"Wool from the hill flocks, linen from the coast. Feel the weight of it.\"", "\"A good cloak outlasts the man who wears it.\""],
    cries: ["Fine wool, finely dyed!", "Cloth for a cloak!", "Sandals, hats, good stout tunics!"],
    wares: (s, r) => [["Cloth", some(r, 2, 5)], ["Wool", some(r, 0, 4)], ...pick(r, DYED.slice(0, 4), 1).map((id) => [id, some(r, 0, 2)] as [string, number]), ...pick(r, DYESTUFF, 2).map((id) => [id, some(r, 1, 3)] as [string, number]), ...pick(r, CLOTHES, 3).map((id) => [id, 1] as [string, number]), ...(s === "Winter" || s === "Autumn" ? [["Cloak", 1], ["Boots", some(r, 0, 1)]] as [string, number][] : [])],
  },
  fish: {
    id: "fish", trade: "the fishmonger", title: "The fishmonger's stall", marketDayOnly: true,
    greet: ["\"Up from the coast before dawn. Look at the eyes on that: clear as a spring.\"", "\"Tunny, mullet, a fine octopus. What will it be?\""],
    cries: ["Fish! Fresh fish from the sea!", "Tunny! Red mullet!", "Octopus, beaten soft!"],
    wares: (_s, r) => pick(r, FISH.map((f) => f.id), 4).map((id) => [id, some(r, 1, 3)] as [string, number]),
  },
  merchant: {
    id: "merchant", trade: "the merchant", title: "A traveling merchant", marketDayOnly: true,
    greet: ["\"From Corinth, and before that Tyre. Things you won't see again this year.\"", "\"Copper from Cyprus, amber from the far north. For the right price.\""],
    cries: ["Goods from over the sea!", "Copper from Cyprus!", "Amber! Pearls! Rare things!"],
    wares: (_s, r) => [["bow", 1], ["Arrow", some(r, 8, 16)], ...pick(r, MERCHANT, 4).map((id) => [id, ITEMS[id]?.kind === "material" || ITEMS[id]?.kind === "find" ? some(r, 1, 3) : 1] as [string, number]), ...finePicks("merchant", Math.floor(r() * 4294967295), MARKET_FAME.renowned() ? 3 : 2).map((id) => [id, 1] as [string, number])] as [string, number][], // and two fine things, different each week (three for a name he knows) // always a bow and a quiver of arrows
  },
};
export const DAILY_STALLS: StallId[] = ["pots", "fruit", "cloth"];
export const MARKET_STALLS: StallId[] = ["fish", "merchant"];

/** Every seventh day is market day. */
export const isMarketDay = (day: number) => day % 7 === 3;
export const daysToMarket = (day: number) => (3 - (day % 7) + 7) % 7;

export interface MarketData { day: number; stock: Partial<Record<StallId, Record<string, number>>>; sold: Record<string, number> }
/** A new day: stalls restock and everyone has bought nothing from you yet. */
export function freshDay(m: MarketData, day: number) { if (m.day !== day) { m.day = day; m.stock = {}; m.sold = {}; } }
/** How many of this a buyer has had from you today. */
export function soldToday(m: MarketData, buyer: string, id: string, day: number) { freshDay(m, day); return m.sold[soldKey(buyer, id)] ?? 0; }
export function noteSold(m: MarketData, buyer: string, id: string, day: number, n = 1) { freshDay(m, day); const k = soldKey(buyer, id); m.sold[k] = (m.sold[k] ?? 0) + n; }
export const newMarket = (): MarketData => ({ day: -1, stock: {}, sold: {} });

/** Today's stock, made fresh at the first visit of the day (twice as much on market day). */
export function stockOf(m: MarketData, id: StallId, day: number, seed: number, season: Season): Record<string, number> {
  freshDay(m, day);
  if (!m.stock[id]) {
    let s = (seed ^ (day * 2654435761) ^ id.length * 97 ^ id.charCodeAt(0) * 7919) >>> 0 || 1;
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    // On market day the everyday stalls bring twice the produce and stuff (not twice the cloaks and lamps).
    const st: Record<string, number> = {}, more = isMarketDay(day) && !STALLS[id].marketDayOnly;
    for (const [w, n] of STALLS[id].wares(season, r)) if (has(w) && n > 0) st[w] = (st[w] ?? 0) + n * (more && ["material", "crop"].includes(ITEMS[w].kind) && n > 1 ? 2 : 1);
    m.stock[id] = st;
  }
  return m.stock[id]!;
}

/** What a stall asks for one: dearer than the miller pays; less in season and on market day. */
export function askPrice(id: string, season: Season, day: number) {
  const v = ITEMS[id]?.value ?? 0, crop = CROPS[id], inSeason = crop && (crop.seasons as string[]).includes(season);
  return Math.max(1, Math.ceil(v * ASK_RATE * (inSeason ? 0.85 : 1) * (isMarketDay(day) ? 0.9 : 1)));
}

/** What a stall pays you for one: the buyer table's offer (trade.ts), a little more on market day. */
export function bidPrice(stall: StallId, id: string, q: number, m: MarketData, day: number, hermes: number, scale: number) {
  return offer(stall, id, q, soldToday(m, stall, id, day), { hermes, scale, market: isMarketDay(day) });
}
