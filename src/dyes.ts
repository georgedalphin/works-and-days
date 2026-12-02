/**
 * Flowers and dyes. More wild flowers in the meadows and woods (anemone, hyacinth, narcissus, violets, iris, lily),
 * the dye plants (madder for red, weld for yellow, woad for blue, the saffron crocus), murex shells from the shore
 * for purple, and alum from the hills to fix the colors. A dye vat on the homestead dyes cloth, or the clothes you wear.
 */
import { ITEMS, RECIPES } from "./data";
import { FORAGE } from "./forage";
import { LORE } from "./lore";

const SPRING = [9, 10, 11], SUMMER = [0, 1, 2], AUTUMN = [3, 4, 5], ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

interface NewPlant {
  item: string; name: string; greek?: string; value: number; desc: string;
  forage: { id: string; qty: number; regrow: number; months: number[]; terrains: number[]; bearsWhen: string; weight: number };
  lore: { vague: string; category: string; rarity: "Common" | "Uncommon" | "Rare"; found: string; patron: string; season: string; mundane: string; magical: string; habits: string };
}

/** The flowers: for gifts, offerings and garlands, and the eye. */
const FLOWERS: NewPlant[] = [
  { item: "Anemone", name: "Anemones", greek: "anemone", value: 3, desc: "Scarlet windflowers, which sprang where Adonis bled. They open with the spring wind and are gone with it.",
    forage: { id: "anemone", qty: 2, regrow: 3, months: [9, 10], terrains: [1, 3, 10], bearsWhen: "early spring", weight: 2 },
    lore: { vague: "a scarlet flower with a dark eye", category: "Flower", rarity: "Common", found: "Flowering Valleys, Farmlands, Windswept Plains", patron: "Aphrodite", season: "Early spring", mundane: "Garlands", magical: "Grief and love: Aphrodite's tears for Adonis", habits: "The first bright flowers of the year, in the grass and among the stones. Picked, they wilt in a day." } },
  { item: "Hyacinth", name: "Hyacinths", greek: "hyakinthos", value: 4, desc: "Deep blue, sweet-smelling: Apollo's grief for the boy Hyacinthus, whom his discus killed. AI AI is written on the petals.",
    forage: { id: "hyacinth", qty: 2, regrow: 4, months: SPRING, terrains: [1, 2], bearsWhen: "spring", weight: 2 },
    lore: { vague: "a spike of deep blue bells", category: "Flower", rarity: "Common", found: "Flowering Valleys, Wild Forests", patron: "Apollo", season: "Spring", mundane: "Garlands; scent", magical: "Mourning; Apollo's favor", habits: "Flowers in spring in light woods and meadows. The Spartans keep a festival for him, the Hyakinthia." } },
  { item: "Narcissus", name: "Narcissus", greek: "narkissos", value: 4, desc: "White petals round a yellow cup, heavy-scented. Persephone reached for one, and the earth opened.",
    forage: { id: "narcissus", qty: 2, regrow: 4, months: [7, 8, 9], terrains: [5, 1], bearsWhen: "late winter and early spring", weight: 2 },
    lore: { vague: "a white flower with a yellow cup", category: "Flower", rarity: "Common", found: "Marshy Swamps, Flowering Valleys", patron: "Hades", season: "Late winter, early spring", mundane: "Scent; a numbing salve", magical: "The underworld's flower: crowns for the dead", habits: "Flowers by water as the winter ends. The name is the same as numbness (narke)." } },
  { item: "Violets", name: "Violets", greek: "ion", value: 3, desc: "Small purple flowers from the shade. Athens is violet-crowned; Aphrodite too.",
    forage: { id: "violets", qty: 2, regrow: 3, months: [8, 9, 10], terrains: [2, 1], bearsWhen: "late winter and spring", weight: 3 },
    lore: { vague: "small purple flowers in the shade", category: "Flower", rarity: "Common", found: "Wild Forests, Flowering Valleys", patron: "Aphrodite", season: "Late winter, spring", mundane: "Garlands; a sweet syrup", magical: "Love; the violet crown", habits: "Low in the shade of trees and rocks, among the first flowers of the year." } },
  { item: "Iris", name: "Irises", greek: "iris", value: 4, desc: "Tall flags in many colors, named for the rainbow and Hera's messenger. The root dries to sweet-smelling orris.",
    forage: { id: "iris", qty: 1, regrow: 4, months: [10, 11], terrains: [5, 1], bearsWhen: "late spring", weight: 2 },
    lore: { vague: "a tall flower like a flag", category: "Flower", rarity: "Common", found: "Marshy Swamps, Flowering Valleys", patron: "Hera", season: "Late spring", mundane: "Orris root: perfume", magical: "Messages between gods and mortals", habits: "Stands in wet ground in late spring, in more colors than any other flower." } },
  { item: "Lily", name: "White lilies", greek: "krinon", value: 5, desc: "Tall, white, scented: they sprang from the drops of Hera's milk that made the Milky Way.",
    forage: { id: "lily", qty: 1, regrow: 5, months: [11, 0, 1], terrains: [1, 3], bearsWhen: "early summer", weight: 1 },
    lore: { vague: "a tall white trumpet flower", category: "Flower", rarity: "Uncommon", found: "Flowering Valleys, Farmlands", patron: "Hera", season: "Early summer", mundane: "Perfume", magical: "Purity; Hera's own", habits: "Flowers at the start of summer, on long stems, smelling of the evening." } },
];

/** The dyestuffs, and the mordant that fixes them. */
const DYESTUFFS: NewPlant[] = [
  { item: "Madder", name: "Madder root", greek: "erythrodanon", value: 4, desc: "Red roots from a straggling, clinging plant. Boiled with alum, they dye wool and linen a deep red.",
    forage: { id: "madder", qty: 2, regrow: 6, months: [1, 2, 3, 4], terrains: [3, 1, 10], bearsWhen: "late summer and autumn (dig the roots)", weight: 2 },
    lore: { vague: "a straggling plant with whorled, clinging leaves", category: "Dye plant", rarity: "Common", found: "Farmlands, Flowering Valleys, Windswept Plains", patron: "Ares", season: "Roots late summer, autumn", mundane: "Red dye (with alum)", magical: "—", habits: "The small yellow-green flowers are nothing; the red is in the root. Dig it in late summer when it is fat." } },
  { item: "Weld", name: "Weld", value: 3, desc: "Tall spikes of a yellow-green flower. The whole plant, boiled with alum, gives a clear yellow.",
    forage: { id: "weld", qty: 2, regrow: 4, months: SUMMER, terrains: [4, 8, 10, 3], bearsWhen: "summer", weight: 2 },
    lore: { vague: "tall spikes of small yellow-green flowers", category: "Dye plant", rarity: "Common", found: "Mineral Hills, Desolate Desert, Windswept Plains, Farmlands", patron: "Demeter", season: "Summer", mundane: "Yellow dye (with alum); over blue, green", magical: "—", habits: "Grows on dry, stony ground and old field edges. The spikes turn to follow the sun." } },
  { item: "Woad", name: "Woad leaves", greek: "isatis", value: 4, desc: "Blue-green leaves of a yellow-flowered plant. Steeped and left to ferment, they dye a fast blue, no alum needed.",
    forage: { id: "woad", qty: 2, regrow: 4, months: [10, 11, 0, 1], terrains: [3, 1], bearsWhen: "late spring and summer", weight: 2 },
    lore: { vague: "a tall plant with yellow flower-sprays", category: "Dye plant", rarity: "Common", found: "Farmlands, Flowering Valleys", patron: "Athena", season: "Leaves late spring, summer", mundane: "Blue dye; the dyers' vat stinks of it", magical: "—", habits: "Cut the leaves, crush them, let them sour. The cloth comes out of the vat yellow and turns blue in the air." } },
  { item: "Saffron", name: "Saffron", greek: "krokos", value: 12, desc: "The red threads from the heart of the autumn crocus: a hundred flowers for a pinch. It dyes the costliest yellow, the krokotos of girls at Brauron and of Dawn herself.",
    forage: { id: "krokos", qty: 1, regrow: 6, months: [3, 4], terrains: [4, 12, 1], bearsWhen: "autumn", weight: 2 },
    lore: { vague: "a pale purple crocus with three red threads", category: "Dye plant", rarity: "Uncommon", found: "Mineral Hills, Dominating Heights, Flowering Valleys", patron: "Artemis", season: "Flowers autumn", mundane: "Saffron-yellow dye; spice; medicine", magical: "Dawn's color; Artemis' maidens", habits: "Flowers in autumn on stony hillsides. Pick the three red threads out by hand: the rest of the flower is nothing." } },
  { item: "Murex", name: "Murex shells", greek: "porphyra", value: 10, desc: "Spiny sea snails. Thousands of them, crushed and left to rot in the sun, give a little of the purple that kings wear.",
    forage: { id: "murex", qty: 1, regrow: 6, months: ALL, terrains: [7], bearsWhen: "any time", weight: 1 },
    lore: { vague: "a spiny shell in the tide pools", category: "Sea creature", rarity: "Uncommon", found: "Coastal Waters", patron: "Poseidon", season: "All year", mundane: "Purple dye: the most precious of all", magical: "Royalty; the gods' own color", habits: "Lives on the rocks below the tide line. Herakles' dog bit one and came back with a purple mouth, or so the Tyrians say." } },
  { item: "Alum", name: "Alum", greek: "stypteria", value: 5, desc: "White crystals that crust on the rock. Boiled with cloth before the dye, it fixes the color so it doesn't wash out.",
    forage: { id: "alum", qty: 1, regrow: 6, months: ALL, terrains: [4, 11], bearsWhen: "any time", weight: 2 },
    lore: { vague: "a white crust on the rock", category: "Mineral", rarity: "Common", found: "Mineral Hills, Rugged Badlands", patron: "Hephaestus", season: "All year", mundane: "Mordant for dyes; staunches cuts; tans hides", magical: "—", habits: "Seeps out of certain rocks and dries white. Every dyer needs it, and the best comes from over the sea." } },
];

for (const h of [...FLOWERS, ...DYESTUFFS]) {
  ITEMS[h.item] = { id: h.item, name: h.name, ...(h.greek ? { greek: h.greek } : {}), value: h.value, kind: "material", desc: h.desc };
  FORAGE[h.forage.id] = { ...h.forage, item: h.item };
  const f = h.forage;
  LORE[f.id] = { id: f.id, name: h.name.replace(/ (root|leaves|shells)$/, "").replace(/^White lilies$/, "White lily").replace(/^Saffron$/, "Saffron crocus"), ...h.lore,
    full: `${f.qty} a picking; ready again after ${f.regrow} days.`, perk: `${h.name} gives 1 more.` };
}

/** The colors a dye vat makes. */
export type DyeId = "red" | "yellow" | "saffron" | "blue" | "green" | "purple";
export const DYES: Record<DyeId, { name: string; col: string; needs: [string, number][]; cloth: string; clothName: string; value: number }> = {
  red: { name: "madder red", col: "#a8382c", needs: [["Madder", 2], ["Alum", 1]], cloth: "RedCloth", clothName: "Madder-red cloth", value: 14 },
  yellow: { name: "weld yellow", col: "#d4b43a", needs: [["Weld", 2], ["Alum", 1]], cloth: "YellowCloth", clothName: "Weld-yellow cloth", value: 12 },
  saffron: { name: "saffron", col: "#e2902a", needs: [["Saffron", 3], ["Alum", 1]], cloth: "SaffronCloth", clothName: "Saffron cloth", value: 34 },
  blue: { name: "woad blue", col: "#3a5a98", needs: [["Woad", 3]], cloth: "BlueCloth", clothName: "Woad-blue cloth", value: 14 },
  green: { name: "green", col: "#4a7a3e", needs: [["Woad", 2], ["Weld", 2], ["Alum", 1]], cloth: "GreenCloth", clothName: "Green cloth", value: 18 },
  purple: { name: "purple", col: "#6a2a5e", needs: [["Murex", 3]], cloth: "PurpleCloth", clothName: "Purple cloth", value: 60 },
};
export const DYE_IDS = Object.keys(DYES) as DyeId[];
/** The clothes a dye vat can color (the rest are leather, bronze or straw). */
export const DYEABLE = ["Chiton", "Exomis", "Peplos", "Robes", "Cloak", "Himation"];

for (const id of DYE_IDS) {
  const d = DYES[id];
  ITEMS[d.cloth] = { id: d.cloth, name: d.clothName, value: d.value, kind: "material",
    desc: id === "purple" ? "Cloth dyed in the sea-purple of kings: worth its weight in silver, almost." : id === "saffron" ? "Cloth the deep gold of saffron, the color of Dawn's robe." : `A bolt of cloth dyed ${d.name}.` };
}

/** The dye vat itself, and what it makes. */
ITEMS.DyeVat = { id: "DyeVat", value: 20, name: "Dye vat", greek: "bapheion", kind: "place", desc: "A great clay vat over a hearth, for dyeing cloth and clothes. Place it on your homestead." };
RECIPES.push({ out: "DyeVat", qty: 1, needs: [["Clay", 10], ["Stone", 5], ["Wood", 3]], desc: "A clay vat over a fire, for dyeing.", at: "workbench" });
for (const id of DYE_IDS) {
  const d = DYES[id];
  RECIPES.push({ out: d.cloth, qty: 1, needs: [["Cloth", 1], ...d.needs], desc: id === "green" ? "Woad first, then weld over it." : id === "blue" || id === "purple" ? "A vat dye: no alum needed." : `Alum first, to fix it; then the ${d.name} bath.`, at: "dyevat", quality: true });
}

/** Item ids that need icons (added to the icon sheet's order in textures.ts). */
export const DYE_ICON_IDS = [...FLOWERS.map((f) => f.item), ...DYESTUFFS.map((f) => f.item), ...DYE_IDS.map((id) => DYES[id].cloth), "DyeVat"];
/** Which forage art each item's icon is drawn from. */
export const DYE_FORAGE_ICON: Record<string, string> = Object.fromEntries([...FLOWERS, ...DYESTUFFS].map((h) => [h.item, h.forage.id]));
/** The new flowers, by item id. */
export const FLOWER_IDS = FLOWERS.map((f) => f.item);
// The wild poppy: the scarlet field poppy among the grain, scarcer than the common flowers. It gives the same poppy heads as the garden's.
FORAGE.poppy = { id: "poppy", item: "Poppy", qty: 2, regrow: 5, months: [10, 11, 0], terrains: [1, 3, 10], bearsWhen: "late spring and early summer", weight: 1 };
