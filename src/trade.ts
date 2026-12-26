/**
 * Who buys what. Every thing has a kind of goods (grain, flowers, healing herbs, ore...), and every buyer (the miller,
 * the stalls, Eudora, Lykos, Myrrhine, the village households, the huts in the wild, the farmsteads, the peddler)
 * cares for some kinds more than others. An item's `value` is what it is worth to someone who has a use for it;
 * a buyer pays value × their interest × SELL_RATE, so the same armful of flowers fetches a little from the miller,
 * nothing from the smith and a fair price from the beekeeper or the priestess. Selling one buyer a lot of one thing
 * in a day lowers what they'll pay for more (keen buyers mind less).
 */
import { ITEMS, QUALITY_MULT, MELEE } from "./data";
import { FISH } from "./fishing";
import { HERBS } from "./pharmakeia";
import { FLOWER_IDS } from "./dyes";
import { WEAR } from "./gear";

export type Goods =
  | "grain" | "greens" | "fruit" | "cookherb" | "herb" | "poison" | "flower" | "sacred" | "dye" | "food" | "meat" | "fish"
  | "dairy" | "honey" | "drink" | "hide" | "wool" | "cloth" | "clothes" | "armor" | "weapon" | "tool" | "raw" | "ore"
  | "gem" | "pottery" | "furniture" | "remedy" | "seed" | "other";

/** How the kinds are named when a buyer says what they're after. */
export const GOODS_WORDS: Record<Goods, string> = {
  grain: "grain", greens: "greens and roots", fruit: "fruit", cookherb: "kitchen herbs", herb: "healing herbs", poison: "dangerous roots",
  flower: "flowers", sacred: "holy boughs and garlands", dye: "dyestuffs", food: "cooked food", meat: "meat", fish: "fish", dairy: "milk and cheese",
  honey: "honey and wax", drink: "wine and oil", hide: "hides, horn and feathers", wool: "wool", cloth: "cloth", clothes: "clothes",
  armor: "armor", weapon: "weapons", tool: "tools", raw: "wood, stone and fiber", ore: "ore and metal", gem: "rare finds and stones",
  pottery: "pottery", furniture: "furnishings", remedy: "remedies", seed: "seed", other: "odds and ends",
};

const S = (...ids: string[]) => new Set(ids);
const GRAIN = S("Millet", "Oats", "Barley", "Wheat", "Chickpeas");
const GREENS = S("Purslane", "Garlic", "Celery", "Thistle", "Asphodel", "Mushrooms", "Saltbush");
const FRUIT = S("Melon", "Plum", "Figs", "Dates", "Cornel", "Grapes", "WildGrapes", "Olives");
const COOKHERB = S("Mint", "Thyme", "Fennel", "Capers", "SeaFennel", "Parsley", "MountainTea", "Sage");
const SACRED = S("Garland", "OliveSprig", "OakLeaves", "PineBoughs", "Myrtle", "Ivy", "Poplar", "Laurel");
const DYE = S("Madder", "Weld", "Woad", "Saffron", "Murex", "Alum", "Ochre");
const DAIRY = S("Milk", "Cheese"), HONEY = S("Honey", "Wax"), DRINK = S("Wine", "Must", "OliveOil", "WineAmphora");
const HIDE = S("Hide", "SnakeSkin", "LionPelt", "Pelt", "Antler", "Horn", "Tusk", "Feather", "OwlFeather");
const CLOTH = S("Cloth", "RedCloth", "YellowCloth", "BlueCloth", "GreenCloth", "SaffronCloth", "PurpleCloth");
const RAW = S("Wood", "Stone", "Clay", "Fiber", "WillowBark");
const ORE = S("Copper", "Lead", "Sulphur", "GoldDust", "NativeSilver", "Electrum", "Salt", "LeadShot");
const POTTERY = S("Amphora", "Vase", "Lamp");
const FLOWERS = new Set([...FLOWER_IDS, "Flowers", "WildRose"]); // (poppies go with the healing herbs: the midwife wants them)
const AMMO = S("Arrow", "FireArrow", "Javelin", "Sling", "Cestus");

/** The kind of goods a thing is. */
export function goodsOf(id: string): Goods {
  const d = ITEMS[id]; if (!d) return "other";
  if (id.startsWith("seed_")) return "seed";
  if (GRAIN.has(id)) return "grain"; if (FRUIT.has(id)) return "fruit"; if (GREENS.has(id)) return "greens";
  if (SACRED.has(id)) return "sacred"; if (COOKHERB.has(id)) return "cookherb"; if (FLOWERS.has(id)) return "flower";
  if (DYE.has(id)) return "dye"; if (DAIRY.has(id)) return "dairy"; if (HONEY.has(id)) return "honey"; if (DRINK.has(id)) return "drink";
  if (HIDE.has(id)) return "hide"; if (id === "Wool") return "wool"; if (CLOTH.has(id)) return "cloth"; if (RAW.has(id)) return "raw";
  if (ORE.has(id)) return "ore"; if (POTTERY.has(id)) return "pottery"; if (id === "Meat") return "meat";
  if (FISH.some((f) => f.id === id)) return "fish";
  if (d.kind === "find") return "gem"; // (amber, coral and the like go into brews too, but they're treasures first)
  if (HERBS[id]) return HERBS[id].toxic ? "poison" : "herb";
  if (d.kind === "meal" || id.startsWith("dish_") || id === "Bread" || id === "Maza") return "food";
  if (d.kind === "remedy") return "remedy";
  if (d.kind === "wear") { const w = WEAR[id]; return w?.cover?.length && !(w.slot === "back" && w.look?.kind === "cloak") ? "armor" : "clothes"; } // (a cloak keeps off weather, not blows: it's clothes)
  if (MELEE[id] || AMMO.has(id)) return "weapon";
  if (d.kind === "tool") return "tool";
  if (d.kind === "place") return "furniture";
  if (d.kind === "material" && (d.value ?? 0) >= 10) return "gem";
  return "other";
}

export interface Buyer {
  /** How much they care for each kind (1 = it's their trade); a kind left out they won't buy. */
  wants: Partial<Record<Goods, number>>;
  /** Particular things that matter more (or less) to them than their kind would say. */
  items?: Record<string, number>;
  /** What they pay for anything else they'd take at all (a merchant buys nearly anything, cheaply). */
  rest?: number;
}

export const BUYERS: Record<string, Buyer> = {
  // The village.
  miller: { wants: { grain: 0.9, seed: 0.5, greens: 0.5, fruit: 0.45, drink: 0.45, honey: 0.4, dairy: 0.35 } },
  eudora: { wants: { drink: 1, food: 0.9, meat: 0.9, dairy: 0.9, fish: 0.85, honey: 0.8, cookherb: 0.8, fruit: 0.7, greens: 0.7, grain: 0.5, flower: 0.2 } },
  lykos: { wants: { ore: 1, weapon: 0.6, armor: 0.6, tool: 0.55, raw: 0.35, hide: 0.35, gem: 0.3 }, items: { Wood: 0.6, Horn: 0.6, Antler: 0.6 } },
  myrrhine: { wants: { sacred: 1, flower: 0.75, remedy: 0.7, honey: 0.6, herb: 0.5, drink: 0.5, gem: 0.45, cookherb: 0.3 }, items: { Wax: 0.9, Wine: 0.7 } },
  // Circe on Aiaia: herbs and roots, and what is made from them.
  lemnos: { wants: { tool: 1, weapon: 0.9, cloth: 0.9, clothes: 0.9, honey: 0.8, flower: 0.6, gem: 0.7, drink: 0.4 } },
  circe: { wants: { herb: 1.2, poison: 1.15, remedy: 1, flower: 0.6, sacred: 0.5 } },
  // The stalls in the agora.
  pots: { wants: { pottery: 1, raw: 0.3, dye: 0.3 }, items: { Clay: 0.9, Ochre: 0.9, Wood: 0.5 } },
  fruit: { wants: { fruit: 1, greens: 0.9, honey: 0.8, cookherb: 0.7, dairy: 0.7, drink: 0.7, flower: 0.6, grain: 0.5, meat: 0.5, sacred: 0.4 } },
  cloth: { wants: { cloth: 1, wool: 1, clothes: 0.9, dye: 0.9, hide: 0.6 }, items: { Fiber: 0.6 } },
  fish: { wants: { fish: 1 }, items: { Salt: 0.6 } },
  merchant: { wants: { gem: 1.1, ore: 0.8, dye: 0.8, hide: 0.7, drink: 0.6, cloth: 0.6, weapon: 0.5, armor: 0.5, tool: 0.5, remedy: 0.4, poison: 0.4 }, items: { PurpleCloth: 1.1, SaffronCloth: 1, Saffron: 1, Murex: 1 }, rest: 0.2 },
  // The village households, by trade.
  "house:potter": { wants: { pottery: 0.7, raw: 0.3, dye: 0.3 }, items: { Clay: 0.9, Ochre: 0.8 } },
  "house:weaver": { wants: { wool: 1, dye: 1, clothes: 0.85, cloth: 0.7, flower: 0.3 }, items: { Fiber: 0.8 } }, // (Dec 26: they'll take good clothes back, to mend and sell on)
  "house:goatherd": { wants: { grain: 0.7, greens: 0.4 }, items: { Salt: 0.9 } },
  "house:carpenter": { wants: { tool: 0.5, raw: 0.3 }, items: { Wood: 0.9 } },
  "house:beekeeper": { wants: { flower: 0.85, honey: 0.5, cookherb: 0.4 }, items: { Thyme: 0.9 } },
  "house:basketmaker": { wants: { flower: 0.3 }, items: { Fiber: 0.9, Poplar: 0.8, WillowBark: 0.8 } },
  "house:oldsoldier": { wants: { weapon: 0.8, armor: 0.8, hide: 0.4 } },
  "house:midwife": { wants: { herb: 1, remedy: 1, cookherb: 0.6, poison: 0.5, flower: 0.4 } },
  "house:baker": { wants: { grain: 1, honey: 0.7, dairy: 0.6, cookherb: 0.4 }, items: { OliveOil: 0.6 } },
  "house:charcoal": { wants: { food: 0.5 }, items: { Wood: 1 } },
  // Huts in the wild, by kind.
  "hut:shepherd": { wants: { grain: 0.7, food: 0.6, drink: 0.5 }, items: { Salt: 1 } },
  "hut:goatherd": { wants: { grain: 0.7, food: 0.6, drink: 0.5 }, items: { Salt: 1 } },
  "hut:charcoal": { wants: { drink: 0.7, food: 0.6, grain: 0.5 } },
  "hut:rootcutter": { wants: { poison: 1.2, herb: 1.1, remedy: 0.8, cookherb: 0.6, flower: 0.5 } },
  "hut:hunter": { wants: { weapon: 0.6, food: 0.5, drink: 0.5 }, items: { Salt: 0.9 } },
  "hut:hermit": { wants: { honey: 0.5, food: 0.4, herb: 0.3 } },
  "hut:fisher": { wants: { drink: 0.6, food: 0.5, grain: 0.5 }, items: { Fiber: 0.8 } },
  "hut:horsebreeder": { wants: { grain: 0.9 }, items: { Salt: 0.7 } },
  // Farmsteads, by their business.
  "farm:flock": { wants: { grain: 0.7 }, items: { Salt: 0.9 } },
  "farm:herbs": { wants: { herb: 0.6, cookherb: 0.4, pottery: 0.5 } },
  "farm:grain": { wants: { tool: 0.45, food: 0.4 } },
  "farm:orchard": { wants: { pottery: 0.8 }, items: { Wood: 0.5 } },
  "farm:bees": { wants: { flower: 0.9, pottery: 0.5 } },
  // On the road.
  // A living citadel: the palace steward buys for the king's table and stores.
  palace: { wants: { food: 0.9, drink: 0.9, grain: 0.8, meat: 0.8, dairy: 0.7, honey: 0.8, cloth: 0.8, clothes: 0.7, gem: 0.9, weapon: 0.7, armor: 0.7, pottery: 0.6, sacred: 0.6 }, items: { OliveOil: 0.9, Wine: 1 } },
  peddler: { wants: { gem: 0.6, tool: 0.5, clothes: 0.5 }, rest: 0.3 },
};

/** A buyer pays this share of a thing's worth when it's just what they want. */
export const SELL_RATE = 0.9;
/** The stalls ask this much over a thing's worth (before season and market day). */
export const ASK_RATE = 1.45;
/** Every shop's price is this much over what it says (charm takes some off). */
export const BUY_MARKUP = 1.12;
/** The miller's carter takes his cut for coming out to you. */
export const CART_CUT = 0.85;

/** How much a buyer cares for a thing: 0 if they won't buy it. */
export function interest(buyer: string, id: string): number {
  const b = BUYERS[buyer]; if (!b || !(ITEMS[id]?.value)) return 0;
  return b.items?.[id] ?? b.wants[goodsOf(id)] ?? b.rest ?? 0;
}

/** What a buyer pays for one, before charm: value × quality × interest × SELL_RATE × the day's mood, less as you sell them more of it. */
export function offer(buyer: string, id: string, q: number, soldToday: number, mods: { hermes?: number; scale?: number; market?: boolean } = {}): number {
  const i = interest(buyer, id); if (!i) return 0;
  const v = ITEMS[id].value ?? 0, keen = i >= 0.9;
  const sat = Math.max(0.45, 1 - (keen ? 0.025 : 0.05) * soldToday);
  const p = v * QUALITY_MULT[q ?? 1] * i * SELL_RATE * (mods.hermes ?? 1) * (mods.scale ?? 1) * (mods.market ? 1.1 : 1) * sat;
  return Math.round(Math.min(p, v * QUALITY_MULT[q ?? 1] * ASK_RATE * 0.8));
}

/** What a buyer is keenest on, in words ("pottery, clay and ochre"): their best kinds and the particular things they prize. */
export function keenWords(buyer: string, n = 3): string {
  const b = BUYERS[buyer]; if (!b) return "";
  const kinds = (Object.entries(b.wants) as [Goods, number][]).filter(([, v]) => v >= 0.55).map(([k, v]) => [GOODS_WORDS[k], v] as [string, number]);
  const things = Object.entries(b.items ?? {}).filter(([, v]) => v >= 0.8).map(([id, v]) => [(ITEMS[id]?.name ?? id).toLowerCase(), v] as [string, number]);
  let ks = [...kinds, ...things].sort((a, c) => c[1] - a[1]).slice(0, n).map(([w]) => w);
  if (!ks.length) ks = (Object.entries(b.wants) as [Goods, number][]).sort((a, c) => c[1] - a[1]).slice(0, 1).map(([k]) => GOODS_WORDS[k]);
  return ks.length <= 1 ? ks.join("") : `${ks.slice(0, -1).join(", ")} and ${ks[ks.length - 1]}`;
}

/** A word for how keen a buyer is on something. */
export const keenness = (i: number) => i >= 0.9 ? "wanted" : i >= 0.55 ? "" : "cheap";

/** Sales today per buyer and thing, kept in the market record (reset each day). */
export const soldKey = (buyer: string, id: string) => `${buyer}:${id}`;
