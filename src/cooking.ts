/**
 * Cooking: at a campfire (three things in the pot) or the hearth (four, and an oven for baking).
 * Only real recipes make real dishes: the right things together, nothing missing and nothing extra. A dish
 * strengthens one Aretai for a while; a god's own dish brings that god's favor closer. Anything else in the
 * pot comes out as plain fare: it fills you, and that's all. Recipes are found by trying (the pot tells you
 * when you're close) or learned from people, who may tell you all of it or keep something back.
 * The rarer the ingredients, the stronger the dish and the longer it lasts.
 */
import { ITEMS } from "./data";

export type IngKind = "meat" | "grain" | "veg" | "herb" | "fruit" | "dairy" | "sweet" | "drink";
/** What can go in the pot: how rare it is (1 common, 2 uncommon, 3 rare), what kind of food, and the Aretai it feeds. */
export const INGREDIENTS: Record<string, { rarity: number; kind: IngKind; aretai: string }> = {
  Meat: { rarity: 1, kind: "meat", aretai: "Kratos" },
  Millet: { rarity: 1, kind: "grain", aretai: "Oikos" },
  Oats: { rarity: 1, kind: "grain", aretai: "Oikos" },
  Chickpeas: { rarity: 1, kind: "veg", aretai: "Oikos" },
  Purslane: { rarity: 1, kind: "veg", aretai: "Oikos" },
  Melon: { rarity: 2, kind: "fruit", aretai: "Phoenix" },
  Plum: { rarity: 1, kind: "fruit", aretai: "Phoenix" },
  Figs: { rarity: 1, kind: "fruit", aretai: "Oikos" },
  Dates: { rarity: 2, kind: "fruit", aretai: "Aiolos" },
  Cornel: { rarity: 1, kind: "fruit", aretai: "Kardia" },
  Mushrooms: { rarity: 2, kind: "veg", aretai: "Kardia" },
  Grapes: { rarity: 1, kind: "fruit", aretai: "Pneuma" },
  WildGrapes: { rarity: 1, kind: "fruit", aretai: "Pneuma" },
  Wine: { rarity: 2, kind: "drink", aretai: "Pneuma" },
  Mint: { rarity: 1, kind: "herb", aretai: "Pneuma" },
  Milk: { rarity: 1, kind: "dairy", aretai: "Gnosis" },
  Honey: { rarity: 2, kind: "sweet", aretai: "Ourania" },
  MountainTea: { rarity: 3, kind: "herb", aretai: "Ourania" },
  Olives: { rarity: 1, kind: "fruit", aretai: "Logos" },
  OliveOil: { rarity: 2, kind: "sweet", aretai: "Logos" },
  Thyme: { rarity: 2, kind: "herb", aretai: "Thymos" },
  Thistle: { rarity: 2, kind: "veg", aretai: "Kratos" },
  Fennel: { rarity: 2, kind: "herb", aretai: "Techne" },
  Capers: { rarity: 2, kind: "herb", aretai: "Aiolos" },
  Saltbush: { rarity: 3, kind: "herb", aretai: "Aiolos" },
  SeaFennel: { rarity: 3, kind: "herb", aretai: "Metis" },
  Barley: { rarity: 1, kind: "grain", aretai: "Oikos" },
  Wheat: { rarity: 1, kind: "grain", aretai: "Oikos" },
  Garlic: { rarity: 1, kind: "veg", aretai: "Thymos" },
  Celery: { rarity: 1, kind: "veg", aretai: "Aiolos" },
  Parsley: { rarity: 1, kind: "herb", aretai: "Gnosis" },
  Asphodel: { rarity: 1, kind: "veg", aretai: "Pneuma" },
  Must: { rarity: 1, kind: "drink", aretai: "Pneuma" },
  Poppy: { rarity: 2, kind: "herb", aretai: "Gnosis" },
  Sage: { rarity: 2, kind: "herb", aretai: "Ourania" },
  Laurel: { rarity: 2, kind: "herb", aretai: "Pneuma" },
  Myrtle: { rarity: 2, kind: "fruit", aretai: "Phoenix" },
  WildRose: { rarity: 2, kind: "fruit", aretai: "Ourania" },
  Dittany: { rarity: 3, kind: "herb", aretai: "Ourania" },
  Saffron: { rarity: 3, kind: "herb", aretai: "Phoenix" },
  // Things you cook that go into other dishes.
  Bread: { rarity: 2, kind: "grain", aretai: "Oikos" },
  Maza: { rarity: 1, kind: "grain", aretai: "Oikos" },
  Cheese: { rarity: 2, kind: "dairy", aretai: "Kardia" },
};
/** How the pot hints at what it lacks, by the kind of thing. */
export const KIND_HINT: Record<IngKind, string> = { meat: "meat or fish", grain: "a grain, or bread", veg: "something green, or a root", herb: "an herb", fruit: "some fruit or berries", dairy: "milk, or cheese", sweet: "something rich: honey or oil", drink: "something to pour" };

/** The old everyday dishes of each Aretai (no longer cooked: kept so dishes already in a save still work). */
export const PLAIN: Record<string, { name: string; desc: string }> = {
  Kratos: { name: "Hearty roast", desc: "Meat and something to go with it. Strength for heavy work." },
  Oikos: { name: "Farmhouse porridge", desc: "Grain and greens, the food of the fields." },
  Phoenix: { name: "Sweet dish", desc: "Fruit, soft and fragrant. It puts you in a warm humor." },
  Kardia: { name: "Forager's stew", desc: "What the woods give, stewed. Sharpens the hunter's senses." },
  Pneuma: { name: "Heady stew", desc: "Grape and mint. It lifts the spirit." },
  Gnosis: { name: "Milk pottage", desc: "Gentle food that clears the mind." },
  Ourania: { name: "Honeyed broth", desc: "Sweet and herbal, a healer's food." },
  Logos: { name: "Olive dish", desc: "Athena's tree on the plate. A clear head for reasoning." },
  Thymos: { name: "Thyme-roasted dish", desc: "Thyme gives courage, the old people say." },
  Techne: { name: "Fennel roast", desc: "Fennel carried fire once. Steady hands." },
  Aiolos: { name: "Road fare", desc: "Salty and keeping, for the traveler." },
  Metis: { name: "Shore broth", desc: "Sea herbs, salt and cunning." },
};

/** A recipe. Each entry of `needs` is one ingredient, or a list of which any one will do; the same ingredient may be
 * needed twice. A god's dish has `god`; an everyday one strengthens `aretai`. `out` is the item it makes (by default
 * dish_<key>); `hearth` wants an oven. */
export interface Recipe { key: string; name: string; greek?: string; god?: string; aretai?: string; needs: (string | string[])[]; desc: string; eaten?: string; hearth?: boolean; out?: string }
export type Named = Recipe & { god: string };
/** The fish (see fishing.ts), for the dishes that take any of them. */
const FISH_IDS = ["Chub", "Perch", "Trout", "Eel", "Mullet", "Sardine", "Bream", "RedMullet", "Octopus", "Tuna", "Cuttlefish"];
const FINE_FISH = ["Tuna", "Bream", "RedMullet", "Trout", "Eel", "Octopus"];
const SMALL_FISH = ["Sardine", "Chub", "Perch", "Mullet"];
export const GRAINS = ["Millet", "Oats", "Barley", "Wheat"];
const GREENS = ["Purslane", "Thistle", "Celery", "Parsley", "Asphodel"];
/** Names for the usual alternatives, so a recipe reads "any grain" rather than a list. */
export const GROUP_NAMES: [string[], string][] = [[GRAINS, "any grain"], [FISH_IDS, "any fish"], [FINE_FISH, "a fine fish"], [SMALL_FISH, "small fish"], [GREENS, "greens"], [["Meat", ...FISH_IDS], "meat or fish"]];
export const NAMED: Named[] = [
  { key: "kykeon", name: "Kykeon", greek: "kykeon", god: "Demeter", needs: [GRAINS, "Mint", "Milk"], desc: "Barley-groats, pennyroyal and milk: the drink Demeter took at Eleusis, ending her fast.", eaten: "Demeter's own drink. The grief of the Mother eases in you, and the fields seem nearer." },
  { key: "melikraton", name: "Melikraton", greek: "melikraton", god: "Hades", needs: ["Honey", "Milk"], desc: "Honey mixed with milk, as is poured for the dead.", eaten: "Sweet, and strangely cold. The ones below remember the taste." },
  { key: "hecate", name: "Hecate's supper", greek: "Hekates deipnon", god: "Hecate", needs: ["Honey", ["Mushrooms", "RedMullet"], ["Milk", "Meat", "RedMullet"]], desc: "The supper left at the crossroads at the month's end: honey, and mushrooms or her red mullet. Best left at a herm by night.", eaten: "You eat the goddess's supper. The dark seems to lean closer, curious." },
  { key: "oulochytai", name: "Sacrificial portion", greek: "thysia", god: "Zeus", needs: ["Meat", "Wine", GRAINS], desc: "Meat roasted with wine poured over and grain scattered, the sacrificer's share.", eaten: "The share of the sacrifice. The sky feels close, and approving." },
  { key: "heroroast", name: "Hero's portion", god: "Ares", needs: ["Meat", "Thyme", "OliveOil"], desc: "The chine of meat, oiled and thyme-roasted, given to the bravest at the feast.", eaten: "The hero's portion. Your blood runs hot." },
  { key: "kakavia", name: "Kakavia", greek: "kakavia", god: "Poseidon", needs: [["Meat", ...FISH_IDS], "SeaFennel", ["Capers", "OliveOil"]], desc: "A fisherman's stew of the shore: fish (or meat), sea fennel, capers or oil.", eaten: "Salt and the sea's bounty. Poseidon smiles on full bellies." },
  { key: "relish", name: "Olive and chickpea relish", god: "Athena", needs: [["Olives", "OliveOil"], "Chickpeas", "Thyme"], desc: "Simple, careful food, the kind wise people eat.", eaten: "Athena's tree, Athena's patience. Your thoughts line up neatly." },
  { key: "venison", name: "Huntress' spit", god: "Artemis", needs: ["Meat", "Cornel", ["Saltbush", "Purslane", "Mushrooms"]], desc: "Game roasted with cornel berries and wild greens, as hunters eat in the hills.", eaten: "The huntress' food. You hear the woods more keenly." },
  { key: "roadbread", name: "Traveler's bread", god: "Hermes", needs: [GRAINS, "Capers", "OliveOil"], desc: "Hard bread with capers and oil, that keeps for a long road.", eaten: "Hermes' bread. Your feet feel lighter already." },
  { key: "tisane", name: "Healer's tisane", god: "Apollo", needs: ["MountainTea", "Honey"], desc: "Mountain tea steeped with honey, as Apollo's healers brew it.", eaten: "Clean, bright, warming. Apollo's healing in a cup." },
  { key: "melon", name: "Honeyed melon", god: "Aphrodite", needs: ["Melon", "Honey", ["Mint", "Plum"]], desc: "Sweet melon with honey and fruit or mint. A gift for a lover.", eaten: "Sweetness on sweetness. Aphrodite laughs somewhere." },
  { key: "plums", name: "Drunken plums", god: "Dionysus", needs: ["Plum", "Wine", "Honey"], desc: "Plums stewed in wine and honey.", eaten: "The god of the vine is in this dish, and now in you." },
  { key: "fennelroast", name: "Prometheus' roast", god: "Hephaestus", needs: ["Meat", "Fennel"], desc: "Meat roasted over fennel stalks, the way fire first came to men.", eaten: "Fire's own food. The smith-god warms to you." },
  { key: "grilledfish", name: "Fish grilled in fig leaves", god: "Poseidon", needs: [FINE_FISH, "OliveOil", ["Thyme", "Fennel", "Capers"]], desc: "The fisherman's feast: a fine fish, oiled, herbed and grilled.", eaten: "Salt, smoke and the sea. Poseidon knows a fisherman's thanks." },
  { key: "weddingcake", name: "Wedding cake", greek: "plakous", god: "Hera", needs: [GRAINS, "Honey", "Milk"], desc: "A honey-cake of grain and milk, as is baked for a wedding.", eaten: "The marriage-cake. Hera, queen of the household, is pleased." },
];
/** Everyday dishes: each strengthens one Aretai. Bread, barley cake and cheese also go into other dishes. */
export const EVERYDAY: Recipe[] = [
  { key: "bread", name: "Bread", greek: "artos", aretai: "Oikos", needs: ["Wheat", "Wheat"], hearth: true, out: "Bread", desc: "Wheat ground, kneaded and baked: a loaf. Good alone, better with things." },
  { key: "maza", name: "Barley cake", greek: "maza", aretai: "Oikos", needs: ["Barley", ["Milk", "OliveOil"]], out: "Maza", desc: "Barley meal kneaded with milk or oil and not baked: the everyday food of the countryside." },
  { key: "cheese", name: "Cheese", greek: "tyros", aretai: "Kardia", needs: ["Milk", "Milk", "Thistle"], out: "Cheese", desc: "Thistle-flowers curdle warm milk; the curds are pressed into a cheese." },
  { key: "etnos", name: "Pease soup", greek: "etnos", aretai: "Oikos", needs: ["Chickpeas", "Garlic", "OliveOil"], desc: "Chickpeas and garlic simmered soft, oil on top. Workmen eat it from street-sellers' pots." },
  { key: "lachana", name: "Greens in oil", greek: "lachana", aretai: "Kardia", needs: [GREENS, GREENS, "OliveOil"], desc: "Two kinds of wild greens wilted with oil, what a forager eats." },
  { key: "ploughman", name: "Ploughman's meal", aretai: "Oikos", needs: ["Bread", "Cheese", "Olives"], desc: "Bread, cheese and olives, eaten in the shade at noon." },
  { key: "myttotos", name: "Garlic-and-cheese relish", greek: "myttotos", aretai: "Thymos", needs: ["Garlic", "Cheese", "Honey", "OliveOil"], desc: "Garlic pounded with cheese, honey and oil: strong food." },
  { key: "rations", name: "Soldier's rations", aretai: "Thymos", needs: ["Maza", "Garlic", "Cheese"], desc: "Barley cake, garlic and cheese: what a soldier carries to war." },
  { key: "blackbroth", name: "Black broth", greek: "melas zomos", aretai: "Thymos", needs: ["Meat", "Meat", "Wine"], desc: "Meat boiled black and sour in wine, as the Spartans eat it. Nobody else can stand it." },
  { key: "groats", name: "Honeyed groats", aretai: "Phoenix", needs: [GRAINS, "Honey"], desc: "Porridge sweetened with honey, a child's treat." },
  { key: "melonmint", name: "Melon with mint", aretai: "Phoenix", needs: ["Melon", "Mint"], desc: "Cool melon and torn mint, for a hot afternoon." },
  { key: "myrtites", name: "Myrtle wine", greek: "myrtites", aretai: "Phoenix", needs: ["Myrtle", "Wine", "Honey"], desc: "Wine steeped with myrtle berries and honey." },
  { key: "saffroncakes", name: "Saffron cakes", aretai: "Phoenix", needs: ["Wheat", "Honey", "Saffron", "Milk"], hearth: true, desc: "Golden honey-cakes, saffron in the dough: food for a festival." },
  { key: "moustalevria", name: "Must pudding", aretai: "Pneuma", needs: ["Must", "Wheat"], desc: "New grape juice thickened with flour: the taste of the vintage." },
  { key: "mushrooms", name: "Mushroom stew", aretai: "Kardia", needs: ["Mushrooms", "Garlic", "Thyme"], desc: "Mushrooms from the woods, stewed with garlic and thyme." },
  { key: "greenspie", name: "Greens pie", aretai: "Kardia", needs: ["Wheat", "Cheese", GREENS], hearth: true, desc: "Wild greens and cheese in a crust." },
  { key: "oinomeli", name: "Honey wine", greek: "oinomeli", aretai: "Pneuma", needs: ["Wine", "Honey"], desc: "Wine and honey mixed: easy drinking." },
  { key: "asphodel", name: "Mallow and asphodel", aretai: "Pneuma", needs: ["Asphodel", ["Purslane", "Thistle", "Celery", "Parsley"]], desc: "Asphodel root and greens, the poor man's supper. Fools, says Hesiod, don't know how much good there is in it." },
  { key: "breadmilk", name: "Bread and milk", aretai: "Gnosis", needs: ["Bread", "Milk"], desc: "Bread broken into warm milk. Plain food for a clear head." },
  { key: "poppycakes", name: "Poppy-seed cakes", aretai: "Gnosis", needs: ["Wheat", "Poppy", "Honey"], hearth: true, desc: "Little honey-cakes scattered with poppy seed: they calm the mind." },
  { key: "rosehips", name: "Rose-hip syrup", aretai: "Ourania", needs: ["WildRose", "Honey"], desc: "Wild rose-hips boiled down with honey, for coughs and winter." },
  { key: "dittany", name: "Dittany tea", aretai: "Ourania", needs: ["Dittany", "Mint"], desc: "The Cretan herb steeped with mint. Healers swear by it." },
  { key: "sagemeat", name: "Sage-roasted meat", aretai: "Kratos", needs: ["Meat", "Sage"], desc: "Meat roasted under sage leaves." },
  { key: "stifado", name: "Stewed meat with bay", aretai: "Kratos", needs: ["Meat", "Wine", "Laurel", "Garlic"], hearth: true, desc: "Meat stewed slowly in wine with bay and garlic, a feast-day pot." },
  { key: "cardoons", name: "Cardoons with cheese", aretai: "Kratos", needs: ["Thistle", "Cheese", "OliveOil"], desc: "Thistle stalks stewed in oil and smothered in cheese." },
  { key: "epityron", name: "Olive relish", greek: "epityron", aretai: "Logos", needs: ["Olives", "Fennel", "Mint", "OliveOil"], desc: "Olives chopped with fennel and mint under oil, the Greek relish." },
  { key: "breadoil", name: "Bread in oil", aretai: "Logos", needs: ["Bread", "OliveOil"], desc: "Bread dipped in new oil: the simplest good thing." },
  { key: "smith", name: "Smith's supper", aretai: "Techne", needs: ["Bread", "Meat", "Garlic"], desc: "Bread, meat and garlic, eaten at the anvil." },
  { key: "chickfennel", name: "Roast chickpeas with fennel", aretai: "Techne", needs: ["Chickpeas", "Fennel"], desc: "Chickpeas roasted in the embers with fennel seed, to nibble while working." },
  { key: "saltmeat", name: "Salt meat", aretai: "Aiolos", needs: ["Meat", "Saltbush"], desc: "Meat rubbed with saltbush and dried: it keeps on the road." },
  { key: "purslane", name: "Purslane and capers", aretai: "Aiolos", needs: ["Purslane", "Capers", "OliveOil"], desc: "A sharp, salty salad that travels well." },
  { key: "friedfish", name: "Fried small fish", greek: "mainides", aretai: "Metis", needs: [SMALL_FISH, "OliveOil"], desc: "Little fish fried crisp in oil, eaten whole." },
  { key: "octopus", name: "Octopus in wine", aretai: "Metis", needs: ["Octopus", "Wine", "Laurel"], desc: "Octopus stewed tender in wine with bay." },
  { key: "shoresalad", name: "Shore salad", aretai: "Metis", needs: ["SeaFennel", "Capers", "Olives"], desc: "Sea fennel, capers and olives, the taste of the coast." },
];
export const RECIPES: Recipe[] = [...EVERYDAY, ...NAMED];
/** Who knows which recipes: by the topic keys hearsay uses (villager ids, trades, hut kinds, wayfarer kinds, farm_<kind>). */
export const RECIPE_FROM: Record<string, string[]> = {
  eudora: ["etnos", "blackbroth", "oinomeli", "stifado", "ploughman", "epityron", "friedfish", "myttotos", "breadoil", "octopus"],
  theron: ["bread", "maza", "groats", "moustalevria", "poppycakes", "breadmilk", "weddingcake"],
  myrrhine: ["kykeon", "melikraton", "weddingcake", "oulochytai", "hecate", "tisane", "rosehips", "dittany"],
  lykos: ["smith", "fennelroast", "heroroast", "saltmeat", "sagemeat", "chickfennel"],
  baker: ["bread", "poppycakes", "saffroncakes", "greenspie", "weddingcake"],
  goatherd: ["cheese", "breadmilk", "maza", "cardoons"], shepherd: ["cheese", "breadmilk", "maza", "saltmeat"],
  beekeeper: ["oinomeli", "rosehips", "groats", "melikraton", "myrtites"],
  oldsoldier: ["rations", "blackbroth", "myttotos", "heroroast"], midwife: ["dittany", "rosehips", "breadmilk", "tisane"],
  potter: ["etnos", "lachana", "chickfennel"], weaver: ["melonmint", "greenspie", "myrtites"], carpenter: ["smith", "ploughman", "chickfennel"],
  basketmaker: ["lachana", "asphodel", "purslane"], charcoal: ["maza", "saltmeat", "asphodel"], rootcutter: ["lachana", "mushrooms", "asphodel", "dittany"],
  hunter: ["sagemeat", "saltmeat", "venison", "mushrooms"], hermit: ["asphodel", "dittany", "tisane", "kykeon"], fisher: ["friedfish", "octopus", "shoresalad", "kakavia", "grilledfish"],
  horsebreeder: ["sagemeat", "blackbroth", "cheese"],
  traveler: ["roadbread", "saltmeat", "purslane"], peddler: ["roadbread", "oinomeli", "saltmeat", "myrtites"], pilgrim: ["kykeon", "tisane", "breadmilk"], pilgrims: ["kykeon", "tisane", "weddingcake"],
  rhapsode: ["heroroast", "oulochytai", "melon"], herder: ["cheese", "maza", "rations"], woodcutter: ["maza", "mushrooms", "smith"], herbwoman: ["lachana", "dittany", "rosehips", "mushrooms"],
  soldiers: ["rations", "blackbroth", "myttotos"], caravan: ["saffroncakes", "myrtites", "shoresalad"], camp: ["saltmeat", "sagemeat", "friedfish"], couple: ["melonmint", "melon"], procession: ["weddingcake", "oulochytai"],
  farm_flock: ["cheese", "breadmilk", "cardoons"], farm_herbs: ["lachana", "epityron", "chickfennel"], farm_grain: ["bread", "maza", "poppycakes"], farm_orchard: ["moustalevria", "epityron", "myrtites"], farm_bees: ["groats", "oinomeli", "rosehips"],
};
/** What anyone might know, when the speaker has nothing of their own to tell. */
export const COMMON_RECIPES = ["etnos", "groats", "breadmilk", "lachana", "maza", "bread", "breadoil"];

export const recipeOut = (r: Recipe) => r.out ?? `dish_${r.key}`;
export const dishId = recipeOut;
export const recipeByKey = (key: string) => RECIPES.find((r) => r.key === key);
export const recipeByOut = (id: string) => RECIPES.find((r) => recipeOut(r) === id);
export const plainId = (aretai: string) => `meal_${aretai}`;
/** Plain fare: what a pot of things that make no dish comes out as. It fills you, and does nothing more. */
export const PLAIN_FARE = "meal_plain";
/** The name of one need: an item, a known group ("any grain"), or "A or B". */
export function needLabel(n: string | string[], name: (id: string) => string): string {
  if (!Array.isArray(n)) return name(n);
  const g = GROUP_NAMES.find(([ids]) => ids.length === n.length && ids.every((x) => n.includes(x)));
  return g ? g[1] : n.map(name).join(" or ");
}
/** The old plain dishes (saves), plain fare, and every recipe's dish. */
for (const [ar, p] of Object.entries(PLAIN)) ITEMS[plainId(ar)] = { id: plainId(ar), name: p.name, kind: "meal", desc: `${p.desc} Eat it (Space): ${ar} +1 for a while.`, value: 6 };
ITEMS[PLAIN_FARE] = { id: PLAIN_FARE, name: "Plain fare", kind: "meal", desc: "Whatever was in the pot, cooked. It fills you, and that's all: real recipes do more.", value: 2 };
for (const r of RECIPES) ITEMS[recipeOut(r)] = { id: recipeOut(r), name: r.name, greek: r.greek, kind: "meal", value: r.god ? 12 : 4 + 2 * r.needs.length,
  desc: `${r.desc} Eat it (Space): ${r.god ? `${r.god}${r.god.endsWith("s") ? "'" : "'s"} favor` : `${r.aretai} up`}, for a while.${r.out ? " It goes into other dishes, too." : ""}` };
export const DISH_IDS = [...Object.keys(PLAIN).map(plainId), PLAIN_FARE, ...RECIPES.filter((r) => !r.out).map(recipeOut)];
/** The things you cook that are ingredients too (they have their own icons). */
export const COOKED_ITEMS = RECIPES.filter((r) => r.out).map((r) => r.out!);

/** How long a dish works, and how strong it is, by tier (1–3). Hours are clock hours (24 to a day). */
export const PLAIN_EFFECT = [null, { n: 1, hours: 6 }, { n: 1, hours: 12 }, { n: 2, hours: 12 }] as const;
export const NAMED_EFFECT = [null, { n: 2, hours: 12 }, { n: 3, hours: 18 }, { n: 4, hours: 24 }] as const;
/** What a dish does: a god's favor, an Aretai (more and longer for a dish of three or four things), or nothing. */
export function dishEffect(id: string, q: number): { ar?: string; god?: string; n: number; hours: number } {
  const r = recipeByOut(id);
  if (r?.god) { const e = NAMED_EFFECT[q]!; return { god: r.god, n: e.n, hours: e.hours }; }
  if (r) { const e = PLAIN_EFFECT[q]!; return { ar: r.aretai, n: e.n + (r.needs.length >= 4 ? 1 : 0), hours: e.hours + (r.needs.length >= 3 ? 6 : 0) }; }
  if (id === PLAIN_FARE) return { n: 0, hours: 0 };
  const e = PLAIN_EFFECT[q]!; return { ar: id.slice(5), n: e.n, hours: e.hours };
}

/** Match a pot (with repeats) to a recipe's needs exactly: every ingredient used once, every need met. Returns how
 * many needs went unmet and how many ingredients were left over, at the best assignment. */
function fitNeeds(pot: string[], needs: (string | string[])[]): { missing: number; extra: number; missed: (string | string[])[] } {
  let best = { missing: needs.length, extra: pot.length, missed: needs as (string | string[])[] };
  const used = pot.map(() => false);
  const go = (i: number, met: number, missed: (string | string[])[]) => {
    if (i === needs.length) {
      const r = { missing: needs.length - met, extra: pot.length - met, missed: [...missed] };
      if (r.missing + r.extra < best.missing + best.extra) best = r;
      return;
    }
    const opts = Array.isArray(needs[i]) ? (needs[i] as string[]) : [needs[i] as string];
    let tried = false;
    for (let k = 0; k < pot.length; k++) if (!used[k] && opts.includes(pot[k])) { tried = true; used[k] = true; go(i + 1, met + 1, missed); used[k] = false; if (best.missing + best.extra === 0) return; }
    go(i + 1, met, [...missed, needs[i]]);
    void tried;
  };
  go(0, 0, []);
  return best;
}
/** The recipe a pot makes exactly, if any. */
export function recipeFor(pot: string[]): Recipe | null {
  for (const r of RECIPES) if (r.needs.length === pot.length) { const f = fitNeeds(pot, r.needs); if (!f.missing && !f.extra) return r; }
  return null;
}
/** Back-compatible name: the god's dish a pot makes. */
export function namedFor(pot: string[]): Named | null { const r = recipeFor(pot); return r?.god ? (r as Named) : null; }
/**
 * What the pot is nearest to, for hints while you try things: a recipe one thing short, or one thing over.
 * `known` recipes are skipped (you know those); returns the recipe and what is wrong.
 */
export function potHint(pot: string[], known: string[]): { r: Recipe; missing: number; extra: number; missed: (string | string[])[] } | null {
  if (!pot.length) return null;
  let best: { r: Recipe; missing: number; extra: number; missed: (string | string[])[] } | null = null;
  for (const r of RECIPES) {
    if (known.includes(r.key)) continue;
    const f = fitNeeds(pot, r.needs), met = pot.length - f.extra;
    if (met < 1 || f.missing + f.extra > 2) continue;
    if (f.missing + f.extra === 2 && met < 2) continue; // two off with only one thing right says nothing
    if (!best || f.missing + f.extra < best.missing + best.extra) best = { r, ...f };
  }
  return best;
}

/** What a pot makes, before the cook's own skill: the dish, its tier, and the recipe (if any). */
export function cookResult(pot: string[]): { id: string; tier: number; score: number; recipe: Recipe | null; named: Named | null; aretai?: string } {
  const ings = pot.map((id) => INGREDIENTS[id]);
  const kinds = new Set(ings.map((i) => i.kind));
  // Rarity adds up; three different kinds of food make a fuller dish.
  const score = ings.reduce((s, i) => s + i.rarity, 0) + (kinds.size >= 3 ? 1 : 0);
  const tier = score >= 7 ? 3 : score >= 4 ? 2 : 1;
  const recipe = recipeFor(pot);
  return { id: recipe ? recipeOut(recipe) : PLAIN_FARE, tier: recipe ? tier : 1, score, recipe, named: recipe?.god ? (recipe as Named) : null, aretai: recipe?.aretai };
}

/** The god whose dish this is, for offerings. */
export const DISH_GOD: Record<string, string> = Object.fromEntries(NAMED.map((n) => [recipeOut(n), n.god]));

/**
 * (Dec 31, George) A good meal is a brief bump to your Health, and so to your greatest Vitality: hearty food (meat, fish,
 * milk and cheese, pulses) +2, anything else cooked +1; +1 more for the best. It lasts a few hours (4, 6, 8 by quality),
 * and meals stack: each one's bump lasts its own hours. (A meal at most every two hours: main.ts MEAL_GAP.)
 */
const HEARTY = new Set(["Meat", "Milk", "Cheese", "Chickpeas", "Octopus"]);
export function dishHealth(id: string, q: number): { n: number; hours: number } {
  const r = recipeByOut(id), flat = r ? r.needs.flat() : [];
  const fishy = flat.some((x) => typeof x === "string" && /fish|Mullet|Tuna|Bonito|Grouper|Octopus|Sardine|Anchov|Bream|Mackerel/i.test(x));
  const hearty = !!r && (fishy || flat.some((x) => HEARTY.has(x as string)));
  const n = (id === PLAIN_FARE ? 1 : hearty ? 2 : 1) + (q >= 3 ? 1 : 0);
  return { n, hours: q >= 3 ? 8 : q >= 2 ? 6 : 4 };
}
