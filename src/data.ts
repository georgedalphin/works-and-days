import { KIT, KIT_EX_NAMES } from "./threadkit";
// Core data drawn from the Works & Days design docs.

export interface WheelPosition {
  n: number;
  aretai: string;
  god: string;
  color: string; // hex, from the Core Rules' Aretai concepts
  benefit: string; // hour-patron benefit text
}

export const WHEEL: WheelPosition[] = [
  { n: 1, aretai: "Phoenix", god: "Aphrodite", color: "#f2a6c4", benefit: "Charm: friendships, gifts, kinder prices" },
  { n: 2, aretai: "Kardia", god: "Artemis", color: "#b9773f", benefit: "Foraging, tracking, hunting, animals" },
  { n: 3, aretai: "Oikos", god: "Demeter", color: "#6fae52", benefit: "Farm work and clearing brush come easier" },
  { n: 4, aretai: "Techne", god: "Hephaestus", color: "#e6c74a", benefit: "Crafting and forge work" },
  { n: 5, aretai: "Metis", god: "Poseidon", color: "#3fa9a0", benefit: "Fishing and sailing" },
  { n: 6, aretai: "Gnosis", god: "Hera", color: "#4f7fd1", benefit: "Household and family" },
  { n: 7, aretai: "Logos", god: "Athena", color: "#4b4fa8", benefit: "Weaving, the olive press, puzzles" },
  { n: 8, aretai: "Ourania", god: "Apollo", color: "#8d6cc9", benefit: "Aim, reading the sky" },
  { n: 9, aretai: "Pneuma", god: "Dionysus", color: "#7a3f96", benefit: "Wine, music, revelry, festivals" },
  { n: 10, aretai: "Aiolos", god: "Hermes", color: "#c9479a", benefit: "Running, travel, getting away" },
  { n: 11, aretai: "Thymos", god: "Ares", color: "#b02a3a", benefit: "Combat" },
  { n: 12, aretai: "Kratos", god: "Zeus", color: "#d63a2a", benefit: "Heavy labor comes easier" },
];

export interface Month {
  name: string;
  season: string;
  days: number;
  daylight: number; // clock hours of daylight, approximate for Greece
}

/** The day's weather, rolled on a d12 each dawn by season. Rain waters the fields. */
export type Weather = "clear" | "cloudy" | "rain" | "mist" | "wind";
export const WEATHER_BY_SEASON: Record<string, [Weather, number][]> = {
  // [weather, highest d12 roll for it]; anything above the last is clear
  Summer: [["rain", 1], ["cloudy", 3], ["mist", 4], ["wind", 6]],
  Autumn: [["rain", 3], ["cloudy", 5], ["mist", 7], ["wind", 8]],
  Winter: [["rain", 4], ["cloudy", 7], ["mist", 9], ["wind", 10]],
  Spring: [["rain", 2], ["cloudy", 4], ["mist", 6], ["wind", 8]],
};
export function rollWeather(season: string, d12: number): Weather {
  for (const [w, top] of WEATHER_BY_SEASON[season] ?? []) if (d12 <= top) return w;
  return "clear";
}
export const WEATHER_WORD: Record<Weather, string> = { clear: "Clear", cloudy: "Cloudy", rain: "Rain", mist: "Morning mist", wind: "Windy" };

export const MONTHS: Month[] = [
  { name: "Hekatombaion", season: "Summer", days: 30, daylight: 14.5 },
  { name: "Metageitnion", season: "Summer", days: 29, daylight: 13.5 },
  { name: "Boedromion", season: "Summer", days: 30, daylight: 12.3 },
  { name: "Pyanepsion", season: "Autumn", days: 29, daylight: 11.0 },
  { name: "Maimakterion", season: "Autumn", days: 30, daylight: 10.0 },
  { name: "Poseideon", season: "Autumn", days: 29, daylight: 9.5 },
  { name: "Gamelion", season: "Winter", days: 30, daylight: 9.6 },
  { name: "Anthesterion", season: "Winter", days: 29, daylight: 10.5 },
  { name: "Elaphebolion", season: "Winter", days: 30, daylight: 11.7 },
  { name: "Mounichion", season: "Spring", days: 29, daylight: 13.0 },
  { name: "Thargelion", season: "Spring", days: 30, daylight: 14.0 },
  { name: "Skirophorion", season: "Spring", days: 29, daylight: 14.6 },
];

export function moonPhase(day: number): string {
  if (day <= 3 || day >= 28) return "New moon";
  if (day <= 12) return "Waxing moon";
  if (day <= 18) return "Full moon";
  return "Waning moon";
}

/** The year, month and season of any day (as G.dayNumber counts them). */
export function dateOf(day: number): { year: number; month: number; season: string } {
  const yearDays = MONTHS.reduce((n, m) => n + m.days, 0);
  const year = Math.floor((day - 1) / yearDays) + 1; let d = day - (year - 1) * yearDays, month = 0;
  while (month < 11 && d > MONTHS[month].days) { d -= MONTHS[month].days; month++; }
  return { year, month, season: MONTHS[month].season };
}
/**
 * Whether a nanny or ewe gives milk today. Not while young; not in winter, when she's dry, carrying next spring's
 * young; from spring's kidding through the autumn she milks, and for a season after she kids she's fresh, and gives more.
 */
export function milkNow(g: { born?: number; kiddedDay?: number }, today: number, season: string): "young" | "dry" | "fresh" | "yes" {
  if (g.born !== undefined && today - g.born < 56) return "young";
  if (season === "Winter") return "dry";
  return g.kiddedDay !== undefined && today - g.kiddedDay <= 90 ? "fresh" : "yes";
}
/** Whether a ewe can be shorn: "ready" (a year's fleece, and the warm weather come), "later" (grown, but not the season), or "growing". */
export function shearNow(g: { shornDay?: number }, today: number, month: number): "ready" | "later" | "growing" {
  if (today - (g.shornDay ?? -999) < 240) return "growing";
  return [10, 11, 0].includes(month) ? "ready" : "later";
}
/** Whether a hive's comb can be taken: in summer and in autumn, once each ("ready"); "taken" if this season's is in; "season" outside them. */
export function honeyNow(lastTake: number | undefined, today: number): "ready" | "taken" | "season" {
  const now = dateOf(today);
  if (now.season !== "Summer" && now.season !== "Autumn") return "season";
  if (lastTake !== undefined && lastTake >= 1) { const t = dateOf(lastTake); if (t.year === now.year && t.season === now.season) return "taken"; }
  return "ready";
}

// A Young Adult starting build: 36 Aretai points, in wheel order.
export const START_ARETAI: Record<string, number> = {
  Phoenix: 3, Kardia: 3, Oikos: 4, Techne: 3, Metis: 3, Gnosis: 3,
  Logos: 3, Ourania: 3, Pneuma: 3, Aiolos: 3, Thymos: 3, Kratos: 3,
};

/** The element each Aretai draws on: the Cosmic Wheel's four quarters. */
export const ELEMENT_OF: Record<string, "Earth" | "Water" | "Air" | "Fire"> = {
  Kardia: "Earth", Oikos: "Earth", Techne: "Earth", Metis: "Water", Gnosis: "Water", Logos: "Water",
  Ourania: "Air", Pneuma: "Air", Aiolos: "Air", Thymos: "Fire", Kratos: "Fire", Phoenix: "Fire",
};
/**
 * Pacing. Every action tests one Aretai and draws on that Aretai's element. Its Essence cost is its effort,
 * scaled by your skill: 9 / (Aretai + 6), so effort 3 costs 3 at Aretai 3, 2.25 at 6 and 1.5 at 12.
 * Your pool (the sum of the element's three Aretai) holds a few actions; it refills from empty in
 * ESSENCE.refillSeconds, more slowly as Energy runs low.
 */
export const ESSENCE = { refillSeconds: 12, tiredSlowdown: 0.4, runPerSecond: 2, runPerTap: 1.2 };
export const EFFORT = {
  // Fire: Thymos (fighting) and Kratos (heavy labor).
  strike: 1.6, shove: 1.5, throwSpear: 3, chop: 4, sapling: 3, stone: 4, boulder: 6, mine: 5,
  // Earth: Oikos (field work), Techne (making), Kardia (calming).
  till: 2, cut: 2, pull: 3, dig: 3, gather: 1, plant: 1, plantCutting: 2, repair: 5, hand: 1, station: 3, calm: 3,
  // Water: Gnosis (study), Logos (wit).
  study: 3, mock: 2,
  // Water drawn by Oikos: pouring the jar on a furrow (paid from Water, scaled by Oikos).
  water: 0.8,
  // Air: Ourania (aim), Pneuma (rites), Aiolos (running, per second: ESSENCE.runPerSecond).
  shoot: 2.5, rite: 3,
};
export const skillCost = (effort: number, aretai: number) => (effort * 9) / (Math.max(0, aretai) + 6);

export function essencePools(a: Record<string, number>) {
  return {
    Earth: a.Kardia + a.Oikos + a.Techne,
    Water: a.Metis + a.Gnosis + a.Logos,
    Air: a.Ourania + a.Pneuma + a.Aiolos,
    Fire: a.Thymos + a.Kratos + a.Phoenix,
  };
}

// Real seconds of play for the whole daylight period, whatever the season.
export const DAYLIGHT_REAL_SECONDS = 600;
// Night is divided into three watches; the player collapses at the end of the second.
export const NIGHT_WATCHES_PLAYABLE = 2;
// Sleep restores this share of Energy (clears this much fatigue) per clock hour slept.
export const SLEEP_RECOVERY_PER_HOUR = 12;

// ---- items ----
export type ItemKind = "tool" | "material" | "seed" | "crop" | "find" | "place" | "meal" | "wear" | "remedy";
export interface ItemDef { id: string; name: string; greek?: string; kind: ItemKind; desc: string; value?: number }

export const ITEMS: Record<string, ItemDef> = {
  hoe: { id: "hoe", name: "Hoe", greek: "dikella", kind: "tool", desc: "Breaks ground into tilled soil." },
  jar: { id: "jar", name: "Water jar", greek: "hydria", kind: "tool", value: 3, desc: "Waters tilled soil. Refill it at the well." },
  Crook: { id: "Crook", value: 6, name: "Shepherd's crook", greek: "kalaurops", kind: "tool", desc: "A staff with a hooked head. On the farm, lead the flock out of the pen to graze (they need no fodder that night). Space at a charging ram, goat or deer hooks its horns and turns it aside (Kardia). A poor club otherwise." },
  sickle: { id: "sickle", name: "Sickle", greek: "drepanon", kind: "tool", desc: "Cuts brush and flowers." },
  axe: { id: "axe", name: "Bronze axe", greek: "pelekys", kind: "tool", desc: "Fells saplings, and trees with several swings." },
  bow: { id: "bow", name: "Hunting bow", greek: "toxon", kind: "tool", value: 12, desc: "Hold Space to draw and aim, click where you want the arrow to land. Arrows strike only where they fall." },
  mattock: { id: "mattock", name: "Mattock", greek: "makele", kind: "tool", desc: "Breaks and lifts stones." },
  spear: { id: "spear", name: "Spear", greek: "dory", kind: "tool", desc: "Ash shaft, bronze point. Click to thrust: it reaches farther than a sword, but bites a little less. Hold Space to aim, click where you want it to land; then go and fetch it." },
  sword: { id: "sword", name: "Bronze sword", greek: "xiphos", kind: "tool", desc: "A leaf-bladed sword from Lykos' forge. Click to strike: close in, but it hits hardest." },
  Wood: { id: "Wood", value: 1, name: "Wood", kind: "material", desc: "Timber for building and fuel." },
  Stone: { id: "Stone", value: 1, name: "Stone", kind: "material", desc: "Fieldstone for walls and building." },
  Fiber: { id: "Fiber", name: "Fiber", kind: "material", desc: "Plant fiber for cord and thatch, and fodder for the goats." },
  Flowers: { id: "Flowers", value: 1, name: "Wildflowers", kind: "material", desc: "For garlands and small offerings." },
  Arrow: { id: "Arrow", name: "Arrows", greek: "oistos", kind: "material", desc: "Stone-tipped arrows. Craft more from wood and stone (C)." },
  Meat: { id: "Meat", value: 4, name: "Meat", greek: "kreas", kind: "material", desc: "Fresh game. Roast it, salt it, or offer the thigh bones to the gods." },
  Hide: { id: "Hide", value: 6, name: "Hide", greek: "dora", kind: "material", desc: "A pelt for leather, cloaks and bedding." },
  Antler: { id: "Antler", value: 8, name: "Antler", kind: "material", desc: "For tool handles, pins and charms. Artemis' animal: honor her for it." },
  Tusk: { id: "Tusk", value: 10, name: "Boar tusk", kind: "material", desc: "Protective amulets (+3), and the plates of a boar's-tusk helmet." },
  Feather: { id: "Feather", value: 1, name: "Feathers", kind: "material", desc: "For fletching and small charms." },
  WildGrapes: { id: "WildGrapes", value: 2, name: "Wild grapes", kind: "material", desc: "Small and sour, but good for the vat, and cuttings for a vineyard." },
  Plum: { id: "Plum", value: 3, name: "Wild plums", kind: "material", desc: "Sweet fruit for eating fresh or drying." },
  Figs: { id: "Figs", value: 3, name: "Figs", greek: "syka", kind: "material", desc: "Soft purple figs from a wild fig tree, ripe at the end of summer. Dionysus' fruit, and Demeter's gift." },
  Dates: { id: "Dates", value: 4, name: "Dates", greek: "phoinikes", kind: "material", desc: "Sweet dates from a palm, ripe in autumn: they keep well on a long road. Leto clung to a palm on Delos when she bore Apollo." },
  Cornel: { id: "Cornel", value: 3, name: "Cornelian cherries", kind: "material", desc: "Tart red fruit. The wood makes the best javelins." },
  Purslane: { id: "Purslane", value: 1, name: "Purslane", kind: "material", desc: "Fleshy wild greens from the field edges." },
  Oats: { id: "Oats", value: 1, name: "Wild oats", kind: "material", desc: "Fodder: the goats will eat it from the manger." },
  // Rare finds (omens.ts says where they turn up).
  // Made things (crafting.ts says how).
  Boat: { id: "Boat", value: 40, name: "Boat", greek: "akatos", kind: "place", desc: "A little boat of planks and hide. Set it down in the shallows by a shore, get in (E), and row (half again slower than walking, in strokes)." },
  SailBoat: { id: "SailBoat", value: 140, name: "Sailing ship", greek: "naus", kind: "place", desc: "A black-pitched ship with a mast and a linen sail, twice the length of a rowing boat: room aboard for all your companions and all your animals, and a hold for goods (30 stacks: E out at sea, or open it from the shore). Smooth and quick under sail, and quickest of all out on the open sea, where the currents push it about only half as much as a rowing boat." },
  Campfire: { id: "Campfire", value: 4, name: "Campfire", greek: "pyra", kind: "place", desc: "A ring of stones and a bundle of kindling. Set it down anywhere and sleep beside it (half the rest of a bed, but you wake where you lay)." },
  Workbench: { id: "Workbench", value: 20, name: "Workbench", greek: "ergasterion", kind: "place", desc: "A stout bench for joinery. Place it on your homestead and use it to make larger things." },
  Beehive: { id: "Beehive", value: 30, name: "Beehive", greek: "simblos", kind: "place", desc: "A woven skep daubed with clay, on a flat stone. Set it on your land, then hive a swarm in it. Swarms are caught only in spring: at a bee tree in the wild, when your own bees swarm, or bought from a beekeeper. Bring a basket, and smoke." },
  SwarmBasket: { id: "SwarmBasket", value: 5, name: "Swarm basket", greek: "kophinos", kind: "tool", desc: "A tight-woven basket of straw coils with a lid, daubed with clay: for taking a swarm of bees off a branch and carrying it home to a hive." },
  BeeSwarm: { id: "BeeSwarm", name: "Swarm of bees", greek: "hesmos", kind: "find", desc: "A swarm clustered in your basket, humming. Hive it in an empty beehive today, or it will be gone by morning." },
  Gate: { id: "Gate", value: 8, name: "Gate", greek: "thyra", kind: "place", desc: "A wooden field gate. Set it in a gap in a fence: you walk through it; the flock doesn't." },
  FeedTrough: { id: "FeedTrough", value: 8, name: "Feed trough", greek: "phatne", kind: "place", desc: "A wooden trough for fodder. One inside an enclosure (with a water trough) lets the space hold animals; each one also adds to the fodder your farm can keep." },
  WaterTrough: { id: "WaterTrough", value: 10, name: "Water trough", greek: "potistra", kind: "place", desc: "A stone trough for water. One inside an enclosure (with a feed trough) lets the space hold animals; each one also adds to the water your farm can keep." },
  Paving: { id: "Paving", value: 3, name: "Paving stones", greek: "lithostroton", kind: "place", desc: "Dressed cobbles to lay on the farm, one square at a time, even over the path: courtyards, a lane, and one day an agora. A paved yard of six or more squares near a hut pleases those who live there." },
  Bench: { id: "Bench", value: 10, name: "Bench", greek: "bathron", kind: "place", desc: "A plank bench on stone legs, for outside: sit and rest. Pleasant to have near a hut." },
  FlowerBed: { id: "FlowerBed", value: 8, name: "Flower bed", greek: "anthon", kind: "place", desc: "A stone-edged bed of wildflowers. Pleasant to have near a hut." },
  Herm: { id: "Herm", value: 20, name: "Stone herm", greek: "herma", kind: "place", desc: "A square pillar with a bearded head, rough-carved in stone: a boundary marker and a nod to Hermes. Pleasant to have near a hut." },
  Granary: { id: "Granary", value: 120, name: "Granary", greek: "sitobolon", kind: "place", desc: "A mudbrick store on a stone footing, under thatch: it holds twice what a chest does, and counts among the stores your people eat from. A village needs one." },
  Palisade: { id: "Palisade", value: 6, name: "Palisade", greek: "charax", kind: "place", desc: "Sharpened stakes set close in a trench: a stretch of wooden wall, one square at a time. Beasts can't get through it; brigands can hack at it." },
  StoneWall: { id: "StoneWall", value: 14, name: "Stone wall", greek: "teichos", kind: "place", desc: "Dry-laid fieldstone, shoulder-high: a stretch of town wall, one square at a time. Much harder for brigands to break than a palisade." },
  TownGate: { id: "TownGate", value: 20, name: "Town gate", greek: "pyle", kind: "place", desc: "A heavy two-leafed wooden gate in the wall: you and your people pass, beasts don't, and brigands must batter it." },
  Watchtower: { id: "Watchtower", value: 60, name: "Watchtower", greek: "pyrgos", kind: "place", desc: "A timber tower on a stone footing. Two of your people with bows can shoot from it when the farm is attacked, and from it the watch sees trouble coming sooner." },
  WeaponRack: { id: "WeaponRack", value: 16, name: "Weapon rack", greek: "hoplotheke", kind: "place", desc: "A rack for spears, shields and helmets. When the alarm goes up, your people arm themselves from it: the better it's stocked, the better they fight." },
  MarketStall: { id: "MarketStall", value: 30, name: "Market stall", greek: "skene", kind: "place", desc: "A trestle under an awning. Set on a paved square of 24 stones or more, it makes an agora: a trader may come to live in your village, and traders call on its market days." },
  FountainHouse: { id: "FountainHouse", value: 140, name: "Fountain house", greek: "krene", kind: "place", desc: "A roofed stone fountain with bronze spouts: draw water at it, and your people are glad of it. A town needs one." },
  Stoa: { id: "Stoa", value: 200, name: "Stoa", greek: "stoa", kind: "place", desc: "A long colonnade with a back wall and a tiled roof: shade, talk and a place to sit. Everyone in the village is glad of it." },
  Temple: { id: "Temple", value: 320, name: "Temple", greek: "naos", kind: "place", desc: "A god's house of dressed stone and marble, raised to one god. A priestess who keeps it makes the offering every day, and that god's favor can rise higher." },
  Altar: { id: "Altar", value: 60, name: "Altar", greek: "bomos", kind: "place", desc: "A dressed stone altar to set up on the farm: a place for offerings under the open sky. A priestess may come to keep it." },
  Hut: { id: "Hut", value: 90, name: "Hut", greek: "kalybe", kind: "place", desc: "A hut of wattle and daub under a thatched roof, for one household. Set it on the farm, well apart from other huts, and in time someone may come to live in it and work for their keep, eating from the chests at home." },
  HorseBarn: { id: "HorseBarn", value: 160, name: "Horse barn", greek: "hippon", kind: "place", desc: "A timber barn with a thatched roof and a wide door, nearly the size of a hovel: home for a horse. Leave fiber out at it, and a horse you left out in the world will find its way back by morning." },
  HermesHerm: { id: "HermesHerm", value: 220, name: "Herm of Hermes", greek: "hermes", kind: "place", desc: "A herm of white marble, the god's bearded head on a square pillar. Set it on your farm: while Hermes favors you (+6), his road is open to you on your map, once a day, to any herm you've seen." },
  Sundial: { id: "Sundial", value: 90, name: "Sundial", greek: "gnomon", kind: "place", desc: "A dressed stone dial with a black obsidian pointer: Kronos' measure of time. Set it in the sun on your homestead: its shadow tells the hour to the quarter and the daylight left, and by it you can pass days in routine (Chronos) and let whole months go by (Aion)." },
  Kiln: { id: "Kiln", value: 30, name: "Kiln", greek: "kaminos", kind: "place", desc: "A beehive of clay and stone for firing pots. Place it on your homestead." },
  Loom: { id: "Loom", value: 25, name: "Loom", greek: "histos", kind: "place", desc: "An upright warp-weighted loom, Athena's gift. Place it on your homestead." },
  Chest: { id: "Chest", value: 18, name: "Chest", greek: "kibotos", kind: "place", desc: "A wooden chest with a pegged lid. Place it and keep things in it (20 places)." },
  Strongbox: { id: "Strongbox", value: 40, name: "Strongbox", greek: "thesauros", kind: "place", desc: "A fine chest of cypress, bound and locked with bronze: for silver. Place it at home and keep your coin in it, where no brigand on the road can take it." },
  Shelves: { id: "Shelves", value: 6, name: "Shelves", greek: "kanones", kind: "place", desc: "Plain wooden shelves for jars and bundles. Place them and keep things on them (12 places)." },
  Fence: { id: "Fence", value: 2, name: "Fence", greek: "phragmos", kind: "place", desc: "A length of wattle fence. Place it to mark a field or pen a goat." },
  Snare: { id: "Snare", value: 3, name: "Snare", greek: "brochos", kind: "place", desc: "A noose of twisted fiber on a bent stick. Set it in the wild or on your land; check it after a night." },
  Amphora: { id: "Amphora", value: 8, name: "Amphora", greek: "amphoreus", kind: "material", desc: "A two-handled jar for wine and oil." },
  WineAmphora: { id: "WineAmphora", value: 70, name: "Amphora of wine", greek: "amphoreus oinou", kind: "material", desc: "Three measures of wine, sealed with pitch. Worth far more to the miller than loose wine." },
  Lamp: { id: "Lamp", value: 10, name: "Clay lamp", greek: "lychnos", kind: "material", desc: "A little clay lamp. Press T to light it (or Space with it in hand): it lights wider than a torch and burns a good while. Refill it with olive oil." },
  Wool: { id: "Wool", value: 4, name: "Wool", greek: "erion", kind: "material", desc: "A fleece's worth of raw wool. Spin and weave it at the loom into woolen cloth." },
  Horn: { id: "Horn", value: 8, name: "Horn", greek: "keras", kind: "material", desc: "A wild ram's curled horn, or a bull's: for a drinking horn, a bow's tips, or the god's altar." },
  GorgonHead: { id: "GorgonHead", value: 0, name: "Gorgon's head", greek: "gorgoneion", kind: "find", desc: "Medusa's head in a goatskin bag. Raise it (Space) and whatever comes at you near by is turned to stone, once in a day. Its eyes are shut, mostly. Athena would set it on her aegis; every raising is hubris." },
  SnakeSkin: { id: "SnakeSkin", value: 6, name: "Viper skin", greek: "geras opheos", kind: "material", desc: "The patterned skin of a viper. The snake sheds its old skin and is young again: Asclepius' sign, and a healer's ingredient in the mortar." },
  Cloth: { id: "Cloth", value: 6, name: "Linen cloth", greek: "othone", kind: "material", desc: "A bolt of plain linen from your loom." },
  Cloak: { id: "Cloak", value: 30, name: "Woolen cloak", greek: "chlaina", kind: "wear", desc: "A thick traveler's cloak pinned at the shoulder." },
  // Weapons and tools from the Core Rules' Belongings tables.
  Kopis: { id: "Kopis", value: 45, name: "Chopping sword", greek: "kopis", kind: "tool", desc: "A heavy forward-curved blade that hacks like an axe. Hits harder than the xiphos (4), but leaves you open: blows you take land 1 harder while you hold it." },
  Club: { id: "Club", value: 3, name: "Club", greek: "rhopalon", kind: "tool", desc: "A knotted club of olive wood, Heracles' weapon. A crushing blow (it breaks bone, which shrugs off blades), and it knocks a beast back." },
  SilverDagger: { id: "SilverDagger", value: 50, name: "Silver dagger", greek: "argyromachaira", kind: "tool", desc: "A slim blade of silver. It cuts what bronze cannot: it wounds the dead, and bites deeper into monsters." },
  Cestus: { id: "Cestus", value: 8, name: "Boxing straps", greek: "himantes", kind: "tool", desc: "Ox-hide thongs wound round the fists, as boxers wear them. Hold them to punch harder and surer." },
  Sling: { id: "Sling", value: 4, name: "Sling", greek: "sphendone", kind: "tool", desc: "A pouch on two cords. Hold it, aim (hold Space), and loose a stone from your pack. Less sure than a bow, but stones are everywhere, and they break bone." },
  Javelin: { id: "Javelin", value: 4, name: "Javelin", greek: "akontion", kind: "material", desc: "A light throwing spear. Hold Space to aim and click to throw, like the bow; click without aiming to thrust. Carried in threes; some bend and are lost." },
  FireArrow: { id: "FireArrow", value: 5, name: "Fire arrow", greek: "pyrphoros oistos", kind: "material", desc: "Pitch-wrapped, lit as it's loosed. Hold these (with a bow in your pack) to shoot them: they strike harder, and fire touches the dead." },
  HealerKit: { id: "HealerKit", value: 25, name: "Healer's kit", greek: "iatreion", kind: "tool", desc: "Linen bandages, a bronze probe, honey and herbs. Once a day, use it to clean and bind your wounds (heals Vitality; better with Gnosis)." },
  Tackle: { id: "Tackle", value: 8, name: "Fishing tackle", greek: "ankistra", kind: "material", desc: "Bronze hooks, lines and sinkers. Carried, fish bite sooner." },
  Mirror: { id: "Mirror", value: 20, name: "Bronze mirror", greek: "katoptron", kind: "tool", desc: "A polished bronze disc. Carried in a cave, it throws your light further; held up, it shows things as they truly are (Space)." },
  Waterskin: { id: "Waterskin", value: 4, name: "Waterskin", greek: "askos", kind: "tool", desc: "A goatskin bag. Fill it at water (Space, facing a well, spring, river or the sea), and drink from it anywhere: it eases weariness and keeps off the desert heat a while." },
  Tent: { id: "Tent", value: 10, name: "Tent and bedroll", greek: "skene", kind: "place", desc: "Hides on poles, and a fleece to lie on. Pitch it anywhere and sleep in it: nearly a bed's rest, rain or shine. You wake where you pitched it." },
  Map: { id: "Map", value: 15, name: "Map", greek: "pinax", kind: "tool", desc: "A painted map of the lands you've walked. (You keep the map in your head now: press M.)" },
  Loadstone: { id: "Loadstone", value: 40, name: "Loadstone", greek: "magnetis lithos", kind: "find", desc: "A dark stone that turns to the north when floated on water. Carried, you always know which way home lies." },
  Scale: { id: "Scale", value: 15, name: "Merchant's scale", greek: "stathmos", kind: "material", desc: "A beam scale with bronze weights. Carried, nobody cheats you: the miller pays you a sixth more." },
  Knife: { id: "Knife", value: 5, name: "Bronze knife", greek: "encheiridion", kind: "material", desc: "A short blade for every small job. Carried, you skin what you hunt cleanly: an extra hide from any beast that gives one." },
  Pack: { id: "Pack", value: 12, name: "Traveler's pack", greek: "pera", kind: "wear", desc: "A weatherproofed leather pack on a frame, worn on your back (in place of a cloak): ten more places to carry things. Take it off and what's in them stays in the pack." },
  // Things to wear (gear.ts says what each does).
  Chiton: { id: "Chiton", value: 5, name: "Linen tunic", greek: "chiton", kind: "wear", desc: "A plain linen tunic, belted." },
  Exomis: { id: "Exomis", value: 6, name: "Work tunic", greek: "exomis", kind: "wear", desc: "A short tunic fastened on one shoulder, for working in." },
  Peplos: { id: "Peplos", value: 12, name: "Woolen gown", greek: "peplos", kind: "wear", desc: "A long woolen dress, folded over and pinned at the shoulders." },
  Robes: { id: "Robes", value: 20, name: "Ritual robes", greek: "stole", kind: "wear", desc: "White robes for the rites, bordered with saffron." },
  Himation: { id: "Himation", value: 14, name: "Draped mantle", greek: "himation", kind: "wear", desc: "A great rectangular mantle of wool, wrapped and draped." },
  Petasos: { id: "Petasos", value: 5, name: "Broad-brimmed hat", greek: "petasos", kind: "wear", desc: "A broad-brimmed traveler's hat of straw and felt." },
  Kynee: { id: "Kynee", value: 8, name: "Leather cap", greek: "kynee", kind: "wear", desc: "A close cap of hardened leather: a 'dog-skin'." },
  TuskHelm: { id: "TuskHelm", value: 35, name: "Boar's-tusk helmet", greek: "kaprodonton", kind: "wear", desc: "A leather cap sewn with rows of split boar's tusks, as the old heroes wore." },
  Corinthian: { id: "Corinthian", value: 50, name: "Corinthian helmet", greek: "korys", kind: "wear", desc: "Hammered from one sheet of bronze, with cheek-pieces and a nose-guard, crested with horsehair." },
  LeatherShirt: { id: "LeatherShirt", value: 20, name: "Leather jerkin", greek: "spolas", kind: "wear", desc: "A jerkin of thick hide." },
  Linothorax: { id: "Linothorax", value: 40, name: "Linen corselet", greek: "linothorax", kind: "wear", desc: "Layers of linen glued and stitched into a stiff cuirass, with shoulder-pieces." },
  ScaleCuirass: { id: "ScaleCuirass", value: 90, name: "Scale cuirass", greek: "pholidotos thorax", kind: "wear", desc: "Bronze scales sewn on leather, like a fish's side." },
  Cuirass: { id: "Cuirass", value: 125, name: "Bronze cuirass", greek: "chalkochiton", kind: "wear", desc: "A bell of hammered bronze, front and back, shaped to the muscles of the chest." },
  Pelte: { id: "Pelte", value: 18, name: "Wicker shield", greek: "pelte", kind: "wear", desc: "A light crescent shield of wicker and hide." },
  Aspis: { id: "Aspis", value: 40, name: "Round shield", greek: "aspis", kind: "wear", desc: "A great round shield of wood faced with bronze, carried on the forearm." },
  Greaves: { id: "Greaves", value: 25, name: "Greaves", greek: "knemides", kind: "wear", desc: "Bronze shin-guards, sprung to clip around the leg." },
  Sandals: { id: "Sandals", value: 4, name: "Sandals", greek: "pedila", kind: "wear", desc: "Leather soles with thongs." },
  Boots: { id: "Boots", value: 18, name: "High boots", greek: "kothornoi", kind: "wear", desc: "Soft leather boots laced to the calf." },
  Press: { id: "Press", value: 35, name: "Press", greek: "lenos", kind: "place", desc: "A beam press over a stone bed, for olives and grapes. Place it on your homestead." },
  Table: { id: "Table", value: 14, name: "Table", greek: "trapeza", kind: "place", desc: "A low wooden table, for meals and for setting things on. Furniture: set it down in your house." },
  Stool: { id: "Stool", value: 6, name: "Stool", greek: "diphros", kind: "place", desc: "A four-legged stool. Sit on it to rest a while." },
  Chair: { id: "Chair", value: 14, name: "Chair", greek: "klismos", kind: "place", desc: "A chair with a curved back and splayed legs, its seat of stretched hide. Sit in it to rest." },
  Couch: { id: "Couch", value: 30, name: "Couch", greek: "kline", kind: "place", desc: "A couch to recline on, at meals or after a long day. Lying back on it rests you best of all, short of sleep." },
  Rug: { id: "Rug", value: 24, name: "Woven rug", greek: "tapis", kind: "place", desc: "A woolen rug, red with an ochre center and a meander border. Lay it on the floor; other things can stand on it." },
  Pelt: { id: "Pelt", value: 10, name: "Fleece rug", greek: "kodion", kind: "place", desc: "A soft fleece to lay on the floor, by the bed or the hearth." },
  LampStand: { id: "LampStand", value: 18, name: "Lamp stand", greek: "lychnouchos", kind: "place", desc: "A tall stand with a clay lamp on it. At night it lights the room around it." },
  Basket: { id: "Basket", value: 4, name: "Wool basket", greek: "kalathos", kind: "place", desc: "A woven basket of wool, with a spindle stuck in it." },
  Vase: { id: "Vase", value: 8, name: "Jug of flowers", greek: "olpe", kind: "place", desc: "A painted jug with wildflowers in it, to brighten a room." },
  Tapestry: { id: "Tapestry", value: 26, name: "Wall hanging", greek: "parapetasma", kind: "place", desc: "A woven hanging in red, blue and ochre. Face the back wall of your house to hang it." },
  Forge: { id: "Forge", value: 45, name: "Forge", greek: "eschara", kind: "place", desc: "A clay hearth with leather bellows, for working bronze. Place it on your homestead." },
  HolyForge: { id: "HolyForge", value: 90, name: "Consecrated forge", greek: "hiera eschara", kind: "place", desc: "A forge rebuilt as Hephaestus' altar: a stone hearth with a bronze-lipped fire-pit and the god's tongs over it. Once consecrated to him (wine poured, a thigh-bone burnt), wonders can be worked at it, as well as bronze." },
  Olives: { id: "Olives", value: 2, name: "Olives", greek: "elaiai", kind: "crop", desc: "Black and bitter from the tree. Pressed, they give oil." },
  OliveOil: { id: "OliveOil", value: 22, name: "Olive oil", greek: "elaion", kind: "material", desc: "Athena's gift, golden-green: for lamps, for the body, for the table and the altar." },
  Parcel: { id: "Parcel", value: 0, name: "Parcel", kind: "material", desc: "Something a villager asked you to carry. Look in your journal (J) for whom it's for." },
  Garland: { id: "Garland", value: 5, name: "Garland", greek: "stephanos", kind: "material", desc: "Wildflowers woven on a fiber cord. Everyone likes a garland; Aphrodite most of all." },
  EagleFeather: { id: "EagleFeather", value: 6, name: "Eagle feathers", greek: "ptera aetou", kind: "material", desc: "Long flight feathers from an eagle, Zeus' bird: strong for flight and for speaking with the gods (air +3, divination +2)." },
  FoxFur: { id: "FoxFur", value: 7, name: "Fox fur", greek: "alopekis", kind: "material", desc: "A red fox's pelt, soft and quiet: cunning, stealth and concealment (concealment +3). Cures like any hide." },
  PegasusFeather: { id: "PegasusFeather", value: 120, name: "Pegasus feather", greek: "pteron Pegasou", kind: "find", desc: "A great white feather from Pegasus' own wing, given freely: the strongest thing there is for flight (air +4, travel +4, given willingly +2)." },
  ChimaeraGland: { id: "ChimaeraGland", value: 90, name: "Chimaera's fire gland", greek: "pyrphoros aden", kind: "find", desc: "The gland that fed the Chimaera's fire, still warm. Fire and transformation (fire +4, transformation +3; from a legend +3)." },
  PhoenixFeather: { id: "PhoenixFeather", value: 400, name: "Phoenix feather", greek: "pteron phoinikos", kind: "material", desc: "A shed feather of the Phoenix, crimson and gold, that burns without fuel and never gutters: for fire-enchantment and sacred flame (fire +4, beginnings +3, healing +1 in a working). Swallowed (Space), its fire scorches you (half your Vitality) but mends your Life Thread by one: almost nothing else in the world will." },
  GryphonFeather: { id: "GryphonFeather", value: 60, name: "Gryphon's feather", greek: "pteron grypos", kind: "material", desc: "A great flight-feather barred brown and gold, from the beast that guards the gold of the far wastes: sovereignty of sky and earth (air +3, power +2, protection +1 in a working)." },
  BasiliskCrest: { id: "BasiliskCrest", value: 70, name: "Basilisk's crest", greek: "lophos basiliskou", kind: "material", desc: "The little crown of pale scales from the king of serpents. Even dead it smells of nothing living: death and binding (death +3, binding +2, curse +1 in a working)." },
  StymphalianFeather: { id: "StymphalianFeather", value: 25, name: "Bronze feather", greek: "pteron chalkoun", kind: "material", desc: "A feather of bronze from a Stymphalian bird, edged like a blade: power and the piercing of armor (power +3, enhancement +2)." },
  HydraBlood: { id: "HydraBlood", value: 90, name: "Hydra's blood", greek: "haima Hydras", kind: "find", desc: "Dark blood from the Hydra, in a stoppered jar: it regrows what is cut (healing +5, transformation +2; from a legend +3). Never drink it." },
  Frankincense: { id: "Frankincense", value: 20, name: "Frankincense", greek: "libanos", kind: "material", desc: "Resin from far Arabia, burned for the gods: the best of offerings, and for prophecy (divination +3, blessing +2)." },
  Myrrh: { id: "Myrrh", value: 25, name: "Myrrh", greek: "smyrna", kind: "material", desc: "A bitter, fragrant resin from the east: for anointing, for love and for the dead (love +2, death +2, blessing +2)." },
  NemeanPelt: { id: "NemeanPelt", value: 400, name: "Nemean lion's skin", greek: "leonte Nemeia", kind: "wear", desc: "The skin of the lion of Nemea, that no blade or arrow could pierce: its head your helmet, its paws knotted at your chest. Worn on the back." },
  Krotala: { id: "Krotala", value: 30, name: "Bronze rattles", greek: "krotala", kind: "tool", desc: "Athena's bronze clappers, from her old altar by the marsh. Hold them and press Space: their din throws the bronze birds into a panic." },
  GraiaiEye: { id: "GraiaiEye", value: 5, name: "The Gray Sisters' eye", greek: "ophthalmos Graion", kind: "find", desc: "The one eye the three grey sisters shared, stolen out of their hands. Hold it and press Space to see, once a week, where something terrible lairs." },
  GoldCup: { id: "GoldCup", value: 150, name: "King's gold cup", greek: "depas chryseion", kind: "find", desc: "A heavy gold cup with two little gold doves on its handles, the treasure of a king's house. Your brother stole it. Return it to the king, or keep it, or sell it: it's yours to decide." },
  GiantClaw: { id: "GiantClaw", value: 45, name: "Giant crab's claw", greek: "chele karkinou", kind: "find", desc: "A crab's claw as long as your forearm, red as fired clay. Hera sent a crab like this one against Heracles at Lerna. A trophy, and a curiosity anyone would pay for." },
  GiantSting: { id: "GiantSting", value: 55, name: "Giant scorpion's sting", greek: "kentron skorpiou", kind: "find", desc: "The barbed sting of a scorpion as big as a dog, its venom gland still full. Artemis' scorpion killed Orion. Worth a good deal to a root-cutter or a witch." },
  GiantTusk: { id: "GiantTusk", value: 40, name: "Giant boar's tusk", greek: "chauliodous", kind: "find", desc: "A tusk as long as your forearm, from one of the giant boars of the far country, like the boars of Erymanthos and Kalydon. Atalanta would want to see it." },
  CirceWand: { id: "CirceWand", value: 120, name: "Circe's wand", greek: "rhabdos", kind: "find", desc: "A slender wand of cornel wood, smooth with handling, that Circe lent you. With it, and the words she taught you, a man can be struck into a beast (Circe's Changing, a great Art: R)." },
  MedeaSalve: { id: "MedeaSalve", value: 60, name: "Medea's ointment", greek: "Promethion", kind: "find", desc: "An ointment Medea made from the flower that grew where the blood of Prometheus dripped on the Caucasus. Rubbed on, it keeps fire and bronze from your skin for a day: the bronze bulls of Aeetes could not burn Jason through it." },
  MusesStaff: { id: "MusesStaff", value: 80, name: "Laurel staff", greek: "skeptron daphnes", kind: "find", desc: "A staff of laurel the Muses of Helikon gave you, as they gave one to Hesiod when he kept sheep under their mountain, and breathed a voice into him. Carried, it makes your tales easier to believe (+2 when you tell of your deeds)." },
  GoldenFleece: { id: "GoldenFleece", value: 600, name: "Golden Fleece", greek: "chrysomallon deras", kind: "wear", desc: "The fleece of the golden ram that carried Phrixus over the sea, hung in Ares' grove under a serpent that never slept. It shines like the sun. Worn on the back." },
  GoldenApple: { id: "GoldenApple", value: 500, name: "Golden apple", greek: "chryseon melon", kind: "find", desc: "An apple of gold from the garden of the Hesperides, Gaia's wedding gift to Hera. Eaten, it lengthens the thread of a life. Use it to eat it." },
  LionPelt: { id: "LionPelt", value: 70, name: "Lion pelt", greek: "leonte", kind: "material", desc: "The hide of a lion of the high country, mane and all. Heracles wore one. Worth a great deal, and more in glory." },
  Fibula: { id: "Fibula", value: 12, name: "Bronze brooch", greek: "porpe", kind: "find", desc: "A cloak pin, green with age. Someone lost it long ago." },
  Figurine: { id: "Figurine", value: 10, name: "Clay figurine", greek: "kore", kind: "find", desc: "A little clay woman with raised arms: a votive, once offered to a goddess." },
  Arrowhead: { id: "Arrowhead", value: 4, name: "Flint arrowhead", greek: "glochis", kind: "find", desc: "Knapped by hands older than memory. Still sharp: it makes fine arrows." },
  OldCoin: { id: "OldCoin", value: 20, name: "Old silver coin", greek: "argyrion", kind: "find", desc: "Worn smooth; the stamp might be an owl, or a turtle." },
  Nest: { id: "Nest", value: 3, name: "Empty bird's nest", greek: "kalia", kind: "find", desc: "Woven of grass and hair, abandoned after the fledging." },
  Fossil: { id: "Fossil", value: 8, name: "Stone seashell", greek: "konche", kind: "find", desc: "A shell turned to stone, found far from any sea. Poseidon's once." },
  Obsidian: { id: "Obsidian", value: 10, name: "Obsidian flake", greek: "obsidianos", kind: "find", desc: "Black volcanic glass, sharper than bronze. It makes keen arrowheads." },
  Amber: { id: "Amber", value: 15, name: "Amber bead", greek: "elektron", kind: "find", desc: "Golden and warm to the touch; rub it and it draws chaff." },
  OwlFeather: { id: "OwlFeather", value: 6, name: "Owl feather", greek: "pteron glaukos", kind: "find", desc: "Soft and silent. Athena's bird." },
  Pearl: { id: "Pearl", value: 40, name: "Pearl", greek: "margarites", kind: "find", desc: "A sea-pearl, round and moon-pale. Aphrodite's, who rose from the foam." },
  Moly: { id: "Moly", value: 30, name: "Moly", greek: "moly", kind: "find", desc: "Black at the root, milk-white in flower: the herb Hermes gave Odysseus. Carried, no song or spell can bend your will." },
  Clew: { id: "Clew", value: 5, name: "Ariadne's thread", greek: "klôsma", kind: "find", desc: "A ball of red thread from Ariadne. Carried into the Labyrinth, it pays out behind you, so you can find your way back." },
  Labrys: { id: "Labrys", value: 60, name: "Golden double axe", greek: "labrys", kind: "find", desc: "A double axe of gold, the sign of the palace of the Labyrinth, once offered to a goddess older than the Olympians. It is a weapon too: it strikes hard (4), crushes bone, and gives a beast pause while you hold it (+1 Intimidation)." },
  Thunderstone: { id: "Thunderstone", value: 60, name: "Thunderstone", greek: "keraunia", kind: "find", desc: "Black iron fallen from the sky where Zeus' bolt struck. Carried, Zeus' favor sits heavier on you." },
  HeliadTear: { id: "HeliadTear", value: 50, name: "Tear of the Heliades", greek: "dakry Heliadon", kind: "find", desc: "Amber that holds a faint light: a sister of Phaethon wept it. Carried, Apollo's aim is yours." },
  SeaFennel: { id: "SeaFennel", value: 3, name: "Sea fennel", greek: "krithmon", kind: "material", desc: "Salty shore greens, good pickled." },
  Saltbush: { id: "Saltbush", value: 1, name: "Saltbush", greek: "halimos", kind: "material", desc: "Grey desert leaves; fodder for beasts." },
  MountainTea: { id: "MountainTea", value: 4, name: "Mountain tea", greek: "sideritis", kind: "material", desc: "Woolly mountain herb, brewed for tea and medicine." },
  Thistle: { id: "Thistle", value: 1, name: "Thistle", greek: "akantha", kind: "material", desc: "Fodder, and food when the shoots are young." },
  Fennel: { id: "Fennel", value: 3, name: "Fennel", greek: "marathon", kind: "material", desc: "For cooking and medicine. Its hollow stalks make the thyrsus." },
  Thyme: { id: "Thyme", value: 3, name: "Thyme", greek: "thymon", kind: "material", desc: "For cooking and purifying smoke. Bees love it." },
  Capers: { id: "Capers", value: 4, name: "Caper buds", kind: "material", desc: "Pickled, they keep for a year." },
  Clay: { id: "Clay", value: 2, name: "Clay", kind: "material", desc: "For pottery, bricks and votive figurines." },
  Ochre: { id: "Ochre", value: 5, name: "Ochre", kind: "material", desc: "Earth pigment for paint, and for funeral and ritual marks." },
  Mushrooms: { id: "Mushrooms", value: 4, name: "Mushrooms", kind: "material", desc: "Good eating, mostly. Some bring visions, or death." },
  Ivy: { id: "Ivy", value: 2, name: "Ivy", kind: "material", desc: "Dionysus' evergreen: for crowns and the thyrsus." },
  Syrinx: { id: "Syrinx", value: 0, name: "Reed pipes", greek: "syrinx", kind: "material", desc: "Pan's pipes, a satyr's gift. Music Arts will use them." },
  Torch: { id: "Torch", value: 0, name: "Torches", kind: "material", desc: "Pitch-soaked wood. Press T to light it (it burns on in your other hand): a couple of minutes. Swung lit, it frightens most beasts. Underground without light, every action is at -3." },
  Copper: { id: "Copper", value: 6, name: "Copper ore", kind: "material", desc: "Green-stained stone. Lykos will want it, once there is tin to marry it to." },
  GoldDust: { id: "GoldDust", value: 20, name: "Gold dust", kind: "material", desc: "Dug by the giant ants of the deep places. Worth a gold coin a pinch." },
  Must: { id: "Must", value: 3, name: "Must", greek: "gleukos", kind: "material", desc: "Sweet trodden grape juice. Left to work in the vat, it becomes wine." },
  Wine: { id: "Wine", value: 12, name: "Wine", greek: "oinos", kind: "material", desc: "Dionysus' gift: for libations to any god, for guests, and for satyrs who have waited all year." },
  Cutting: { id: "Cutting", value: 0, name: "Vine cutting", kind: "material", desc: "A cutting from a wild vine. Plant it in tilled soil at home: in a year it will bear." },
  Milk: { id: "Milk", value: 5, name: "Milk", greek: "gala", kind: "material", desc: "Fresh from your goats and ewes. Curdle three measures with a little fig sap and press the curds into a cheese (no station needed); or with thistle-flowers in the pot." },
  Honey: { id: "Honey", value: 10, name: "Honey", greek: "meli", kind: "material", desc: "Sweet and sacred: food, medicine and a fine offering." },
  Wax: { id: "Wax", value: 4, name: "Beeswax", greek: "keros", kind: "material", desc: "For candles, writing tablets and sealing jars." },
};

// ---- the homestead's animals ----
export const MANGER_MAX = 10; // fodder, one per goat and working beast per night
export const TROUGH_MAX = 6; // water, one per goat per night
export const HIVE_DAYS = 4; // (old: days for new comb; honey now comes by the season: honeyNow)
/** Honey twice a year: a main take in summer, a smaller one in autumn. The bees keep the rest for winter, and spring is for swarming. */
export const HONEY_YIELD: Record<string, number> = { Summer: 4, Autumn: 2 };
/** Days a newly hived swarm needs to build comb worth taking. */
export const HIVE_SETTLE = 30;
export interface Goat { /** driven off from a farmstead (theft.ts): its screen key */ stolen?: string;
  /** (Dec 31) One of the cattle: a cow (or a bull, male), two head of room; red, one of Geryon's red kine. */ cow?: boolean; male?: boolean; red?: boolean; name: string; tint: number; affection: number; fed: boolean; pettedDay: number; milkedDay: number; songDay?: number; /** A ewe rather than a goat: sheared for wool every few weeks, and a little milk. */ sheep?: boolean; shornDay?: number;
  /** Born on the farm (dayNumber): young until GROW_DAYS have passed, following her mother; dam is the mother's name. */
  born?: number; dam?: string;
  /** The year she last bore young (one lamb or kid a spring), and the day. */
  bredYear?: number; kiddedDay?: number;
  /** The day she grazed her fill out on the farm with you and the crook: she needs no fodder from the manger that night. */
  grazedDay?: number }
/** Days a lamb or kid takes to grow up. */
export const GROW_DAYS = 56;
export const KID_NAMES = ["Kissos", "Chloe", "Pyrrha", "Aix", "Kerasia", "Nyx", "Phoibe", "Myrto", "Klyte", "Doris"];
/** Seconds of grazing near you (with the crook) before an animal has had her fill for the day. */
export const GRAZE_SECONDS = 40;
/** Days a sheep's fleece takes to grow back after shearing: she's shorn once a year, at the end of spring (SHEAR_MONTHS). */
export const FLEECE_DAYS = 240;
/** The months for shearing, when the weather has turned warm: Thargelion, Skirophorion, Hekatombaion. */
export const SHEAR_MONTHS = [10, 11, 0];
/** Wool from a year's fleece (before a contented ewe, a good hand and Pan's blessing add to it). */
export const FLEECE_WOOL = 6;
/** Days after kidding a nanny (or ewe) is fresh, and gives more milk. */
export const FRESH_DAYS = 90;
export const EWE_PRICE = 30, FLOCK_MAX = 6;
export const SHEEP_NAMES = ["Leuke", "Mallia", "Oia", "Arne", "Pokas", "Nephele", "Chione", "Eria", "Melo", "Thalia"];
export const START_GOATS: Goat[] = [
  { name: "Kissa", tint: 0xffffff, affection: 2, fed: true, pettedDay: -1, milkedDay: -1 },
  { name: "Melaina", tint: 0x9a7a5c, affection: 1, fed: true, pettedDay: -1, milkedDay: -1 },
];

export const STACK_MAX = 99;
export const JAR_CAPACITY = 20;
export const INVENTORY_SIZE = 30; // three rows of ten; the first row is the hotbar

// ---- the wilderness ----
export interface Terrain { n: number; name: string; aretai: string; element: "Earth" | "Water" | "Air" | "Fire" }
export const TERRAINS: Terrain[] = [
  { n: 1, name: "Flowering Valleys", aretai: "Phoenix", element: "Fire" },
  { n: 2, name: "Wild Forests", aretai: "Kardia", element: "Earth" },
  { n: 3, name: "Cultivated Farmlands", aretai: "Oikos", element: "Earth" },
  { n: 4, name: "Mineral Hills", aretai: "Techne", element: "Earth" },
  { n: 5, name: "Marshy Swamps", aretai: "Metis", element: "Water" },
  { n: 6, name: "Deep Seas", aretai: "Gnosis", element: "Water" },
  { n: 7, name: "Coastal Waters", aretai: "Logos", element: "Water" },
  { n: 8, name: "Desolate Desert", aretai: "Ourania", element: "Air" },
  { n: 9, name: "Sacred Mountains", aretai: "Pneuma", element: "Air" },
  { n: 10, name: "Windswept Plains", aretai: "Aiolos", element: "Air" },
  { n: 11, name: "Rugged Badlands", aretai: "Thymos", element: "Fire" },
  { n: 12, name: "Dominating Heights", aretai: "Kratos", element: "Fire" },
];
export const terrain = (n: number) => TERRAINS[n - 1];
/** Every land of the wheel can be walked to; the Deep Seas (6) wait for boats. */
export const SLICE_TERRAINS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12];
export const HOME_TERRAIN = 3;

const wrap = (n: number) => ((n - 1 + 120) % 12) + 1;
/** Roll a new screen's terrain from the one the player just left (World & Wilderness doc). */
export function rollTerrain(from: number, r: () => number): { terrain: number; special: boolean; roll: number } {
  const d12 = () => 1 + Math.floor(r() * 12);
  for (let tries = 0; tries < 12; tries++) {
    const roll = d12();
    let t = from, special = false;
    if (roll <= 5) t = from;
    else if (roll <= 7) t = wrap(from + 1);
    else if (roll <= 9) t = wrap(from - 1);
    else if (roll === 10) { const same = TERRAINS.filter((x) => x.element === terrain(from).element && x.n !== from); t = same[Math.floor(r() * same.length)].n; }
    else if (roll === 11) t = wrap(from + (r() < 0.5 ? 2 : -2));
    else { t = 1 + Math.floor(r() * 12); special = true; }
    if (t === 6) continue; // Deep Seas are reached only by boat
    if (!SLICE_TERRAINS.includes(t)) continue;
    return { terrain: t, special, roll };
  }
  return { terrain: from, special: false, roll: 1 };
}

// ---- crops ----
export interface CropDef {
  id: string; name: string; greek: string;
  days: number; // nights of watered growth until ripe
  regrow?: number; // nights to ripen again after picking (nights of moist soil: MOIST_NIGHTS)
  yield: number;
  seasons: string[];
  aretai: string; god: string; // planting in this patron's hour improves the harvest
  value: number; seedPrice: number; packet: number;
  desc: string; seedDesc: string;
}
export const CROPS: Record<string, CropDef> = {
  Millet: { id: "Millet", name: "Millet", greek: "kenchros", days: 25, yield: 5, seasons: ["Summer"], aretai: "Oikos", god: "Demeter", value: 3, seedPrice: 5, packet: 5,
    desc: "A hardy summer grain for porridge and bread.", seedDesc: "Grows in summer. Ripe in about 25 days of moist soil." },
  Chickpeas: { id: "Chickpeas", name: "Chickpeas", greek: "erebinthos", days: 32, yield: 5, seasons: ["Summer"], aretai: "Oikos", god: "Demeter", value: 4, seedPrice: 8, packet: 5,
    desc: "Roasted, stewed or ground: food for the whole year.", seedDesc: "Grows in summer. Ripe in about a month of moist soil." },
  Melon: { id: "Melon", name: "Melon", greek: "pepon", days: 35, yield: 2, seasons: ["Summer"], aretai: "Oikos", god: "Demeter", value: 14, seedPrice: 12, packet: 3,
    desc: "Sweet and heavy with juice; prized at any table.", seedDesc: "Grows in summer. Ripe in about 35 days of moist soil." },
  Mint: { id: "Mint", name: "Mint", greek: "minthe", days: 18, regrow: 10, yield: 2, seasons: ["Spring", "Summer", "Autumn"], aretai: "Night", god: "Hades", value: 3, seedPrice: 6, packet: 3,
    desc: "Fragrant: for the kykeon, for medicine, and for the dead.", seedDesc: "Grows spring to autumn. Ripe in about 18 days, then picked again every 10." },
};
export const seedId = (crop: string) => `seed_${crop}`;
for (const c of Object.values(CROPS)) {
  ITEMS[c.id] = { id: c.id, name: c.name, greek: c.greek, kind: "crop", desc: c.desc, value: c.value };
  ITEMS[seedId(c.id)] = { id: seedId(c.id), name: `${c.name} seed`, kind: "seed", desc: c.seedDesc };
}
ITEMS.Grapes = { id: "Grapes", name: "Grapes", greek: "staphyle", kind: "crop", desc: "From the old vine. Tread them in the vat for wine, when you have one.", value: 2 };
/** Quality, 0–3: poor (a failing harvest: tending.ts), ordinary, fine, excellent. */
export const QUALITY = ["poor", "ordinary", "fine", "excellent"];
export const QUALITY_MULT = [0.5, 1, 1.5, 2];
export const START_SEEDS: [string, number][] = [["Millet", 10], ["Chickpeas", 6], ["Mint", 3], ["Melon", 2]];
// ---- money: silver coins, and gold coins worth 20 silver (a deliberate, archaic anachronism) ----
export const START_SILVER = 20;
export const SILVER_PER_GOLD = 20;
export function money(silver: number): string {
  const g = Math.floor(silver / SILVER_PER_GOLD), s = silver % SILVER_PER_GOLD;
  if (!g) return `${s} silver`;
  return s ? `${g} gold, ${s} silver` : `${g} gold`;
}
/** Nights a planted crop can go unwatered before it withers (after its soil has dried out: MOIST_NIGHTS). */
export const DRY_LIMIT = 3;
/** Nights a watered or rained-on bed stays moist: a crop grows on every one of them. */
export const MOIST_NIGHTS = 3;

// ---- hunting ----
export const BOW_RANGE = 170; // px, the farthest you can send an arrow
export const ARROW_SPEED = 230; // px/s along the ground, plus a moment to loose
export const STARTING_ARROWS = 12;
/** Hits to bring down each creature, and what it leaves. */
/**
 * Hits to bring down each creature (in half-blows: a sickle cut takes 2, a spear thrust or an axe 4, an arrow 3, a
 * strong blow twice as much), and what it leaves. Raised Dec 14 for animals and men, so a fight lasts: small game
 * still falls to a single arrow, but nothing bigger than a hare to one swipe of a sickle.
 */
export const QUARRY: Record<string, { hp: number; size: number; drops: [string, number][] }> = {
  hare: { hp: 3, size: 5, drops: [["Meat", 1], ["Hide", 1]] },
  bird: { hp: 3, size: 4, drops: [["Meat", 1], ["Feather", 2]] },
  fox: { hp: 5, size: 6, drops: [["FoxFur", 1]] },
  deer: { hp: 8, size: 8, drops: [["Meat", 3], ["Hide", 1], ["Antler", 1]] },
  boar: { hp: 36, size: 7, drops: [["Meat", 3], ["Hide", 1], ["Tusk", 1]] },
  wolf: { hp: 32, size: 7, drops: [["Hide", 1]] },
  madhound: { hp: 28, size: 6, drops: [] },
  bat: { hp: 3, size: 4, drops: [] },
  myrmex: { hp: 28, size: 8, drops: [["GoldDust", 1]] },
  eidolon: { hp: 8, size: 6, drops: [] },
  lampad: { hp: 6, size: 6, drops: [] },
  // Hit points in half-blows (a plain spear thrust takes 4): fights with the dangerous ones last (Dec 9).
  centaur: { hp: 36, size: 10, drops: [["Hide", 1], ["Arrow", 3]] },
  // The far lands.
  duck: { hp: 3, size: 5, drops: [["Meat", 1], ["Feather", 2]] },
  gull: { hp: 3, size: 5, drops: [["Feather", 2]] },
  pigeon: { hp: 3, size: 4, drops: [["Meat", 1], ["Feather", 1]] },
  heron: { hp: 3, size: 6, drops: [["Feather", 3]] },
  eagle: { hp: 6, size: 6, drops: [["EagleFeather", 2], ["Feather", 1]] },
  crab: { hp: 3, size: 5, drops: [["Meat", 1]] },
  // The beasts of the myths (Dec 14). To kill one of the gods' own creatures angers its god (main.ts kill).
  hind: { hp: 8, size: 8, drops: [] }, // Artemis' own: nothing to be had from her but her anger
  swan: { hp: 6, size: 7, drops: [["Feather", 4], ["Meat", 1]] },
  owl: { hp: 3, size: 5, drops: [["OwlFeather", 1]] },
  dolphin: { hp: 10, size: 9, drops: [] },
  crow: { hp: 3, size: 4, drops: [["Feather", 1]] },
  tortoise: { hp: 2, size: 4, drops: [["TortoiseShell", 1], ["Meat", 1]] }, // (Dec 17: easy to kill, a little meat, the shell for a lyre)
  frog: { hp: 1, size: 3, drops: [] },
  grasssnake: { hp: 3, size: 4, drops: [] },
  peacock: { hp: 6, size: 7, drops: [["PeacockFeather", 2], ["Meat", 1]] },
  cyclops: { hp: 56, size: 16, drops: [] }, // Polyphemus: two dozen thrusts
  minotaur: { hp: 52, size: 9, drops: [] }, // Asterion, the bull of Minos: a hero's work
  brigand: { hp: 20, size: 7, drops: [] }, // a man: five or six thrusts, ten sickle cuts, and near the end he runs
  jackal: { hp: 10, size: 7, drops: [["Hide", 1]] },
  scorpion: { hp: 8, size: 5, drops: [] },
  ibex: { hp: 8, size: 8, drops: [["Meat", 2], ["Hide", 1], ["Antler", 1]] },
  ram: { hp: 16, size: 8, drops: [["Meat", 2], ["Hide", 1], ["Horn", 1], ["Wool", 1]] },
  sheep: { hp: 8, size: 8, drops: [["Meat", 2], ["Wool", 2]] },
  bear: { hp: 44, size: 10, drops: [["Meat", 4], ["Hide", 2]] },
  horse: { hp: 12, size: 10, drops: [["Meat", 3], ["Hide", 2]] },
  bull: { hp: 48, size: 11, drops: [["Meat", 4], ["Hide", 2], ["Horn", 1]] },
  lykaon: { hp: 40, size: 6, drops: [["Hide", 2]] },
  hoplite: { hp: 45, size: 8, drops: [["Copper", 2]] },
  python: { hp: 56, size: 10, drops: [] },
  porphyrion: { hp: 68, size: 10, drops: [] },
  ketos: { hp: 76, size: 10, drops: [["Meat", 6]] },
  talos: { hp: 80, size: 10, drops: [["Copper", 4]] },
  cerberus: { hp: 68, size: 12, drops: [] }, poine: { hp: 14, size: 3, drops: [] }, kampe: { hp: 99999, size: 12, drops: [] },
  snake: { hp: 4, size: 4, drops: [["SnakeSkin", 1]] },
  pegasus: { hp: 48, size: 10, drops: [] },
  hydrahead: { hp: 10, size: 6, drops: [] },
  gorgon: { hp: 52, size: 8, drops: [] },
  bustard: { hp: 4, size: 6, drops: [["Meat", 2], ["Feather", 2]] },
  siren: { hp: 40, size: 7, drops: [["Feather", 3]] },
  sphinx: { hp: 52, size: 12, drops: [] },
  lion: { hp: 52, size: 10, drops: [["LionPelt", 1], ["Meat", 3]] },
  nemean: { hp: 52, size: 12, drops: [["NemeanPelt", 1]] },
  gcrab: { hp: 32, size: 9, drops: [["Meat", 4], ["GiantClaw", 1]] },
  gscorpion: { hp: 28, size: 9, drops: [["GiantSting", 1]] },
  gboar: { hp: 64, size: 16, drops: [["Meat", 8], ["Hide", 3], ["Tusk", 2], ["GiantTusk", 1]] },
  gsnake: { hp: 28, size: 9, drops: [["SnakeSkin", 4], ["Meat", 2]] },
  drakon: { hp: 60, size: 12, drops: [["SnakeSkin", 3]] },
  ladon: { hp: 64, size: 13, drops: [["SnakeSkin", 4]] },
  chimaera: { hp: 68, size: 13, drops: [["ChimaeraGland", 1], ["LionPelt", 1], ["Horn", 2], ["SnakeSkin", 1]] },
  stymphalian: { hp: 24, size: 6, drops: [["Copper", 1], ["StymphalianFeather", 1], ["Feather", 1]] },
  basilisk: { hp: 40, size: 5, drops: [["BasiliskCrest", 1], ["SnakeSkin", 1]] },
  cow: { hp: 14, size: 9, drops: [["Meat", 4], ["Hide", 2]] },
  suncow: { hp: 14, size: 9, drops: [["Meat", 4], ["Hide", 2]] },
  geryon: { hp: 96, size: 14, drops: [["Hide", 3]] },
  orthros: { hp: 44, size: 8, drops: [["Hide", 2]] },
  osteoborax: { hp: 40, size: 8, drops: [["Hide", 1], ["Horn", 1]] },
  harpy: { hp: 28, size: 6, drops: [["Feather", 3]] },
  phoenix: { hp: 36, size: 13, drops: [] },
  gryphon: { hp: 60, size: 12, drops: [["GryphonFeather", 2], ["Feather", 4]] },
  lamia: { hp: 40, size: 9, drops: [["SnakeSkin", 3]] },
  panoplite: { hp: 32, size: 7, drops: [] },
  strix: { hp: 32, size: 6, drops: [["Feather", 2]] },
  mormolyke: { hp: 40, size: 7, drops: [] }, spartos: { hp: 32, size: 7, drops: [["Arrowhead", 1]] }, erinys: { hp: 52, size: 7, drops: [] },
  skiophos: { hp: 2, size: 5, drops: [] },
  melankyos: { hp: 36, size: 7, drops: [] },
  skeleton: { hp: 20, size: 7, drops: [] },
  empousa: { hp: 30, size: 6, drops: [] },
};
/** Practice makes the archer: experience per shot and per hit, and how much a level is. */
export const ARCHERY = { perShot: 1, perHit: 5, perLevel: 20, maxLevel: 10 };
/** Where a recipe is made: by hand anywhere, or at a station you have built and placed on the homestead. */
export type Station = "hand" | "workbench" | "kiln" | "loom" | "press" | "forge" | "dyevat";
export const STATION_NAME: Record<Station, string> = { hand: "Handwork", workbench: "The workbench", kiln: "The kiln", loom: "The loom", press: "The press", forge: "The forge", dyevat: "The dye vat" };
/** A recipe. `upgrade` raises a tool you carry to that level instead of making a new thing. */
export const RECIPES: { out: string; qty: number; needs: [string, number][]; desc: string; at?: Station; quality?: boolean; upgrade?: number;
  /** A dye vat row that colors something you wear (out is the garment), with its own label. */ dye?: string; label?: string;
  /** A row that mends something worn (wear.ts): a pack slot, or a place you wear things. */ mend?: { i?: number; worn?: string };
  /** A god's favor this needs before you can make it (e.g. Hermes 6). */ favor?: [string, number];
  /** How much harder than usual the crafting roll is (subtracted from what the d12 must beat). */ hard?: number }[] = [
  { out: "Arrow", qty: 4, needs: [["Wood", 1], ["Stone", 1]], desc: "Shafts from wood, points knapped from stone." },
  { out: "bow", qty: 1, needs: [["Wood", 4], ["Fiber", 3]], desc: "A hunting bow of seasoned wood, strung with twisted fiber." },
  { out: "Arrow", qty: 6, needs: [["Wood", 1], ["Obsidian", 1]], desc: "Obsidian points: keener, and more of them." },
  { out: "Arrow", qty: 5, needs: [["Wood", 1], ["Arrowhead", 1]], desc: "An old flint point, rehafted, and its fellows knapped to match." },
  { out: "Torch", qty: 2, needs: [["Wood", 1], ["Fiber", 1]], desc: "Wood wrapped in fiber and pitch, for the dark places." },
  { out: "Snare", qty: 1, needs: [["Fiber", 2], ["Wood", 1]], desc: "A noose on a bent stick. Set it, and check it after a night." },
  { out: "Garland", qty: 1, needs: [["Flowers", 3], ["Fiber", 1]], desc: "Wildflowers woven on a cord: a gift, or an offering." },
  { out: "Beehive", qty: 1, needs: [["Fiber", 8], ["Clay", 6], ["Wax", 2], ["Wood", 2]], at: "workbench", desc: "A skep of woven fiber, daubed with clay, the inside rubbed with wax to call the bees. It stands empty until you hive a swarm in it." },
  { out: "Gate", qty: 1, needs: [["Wood", 6], ["Fiber", 2]], at: "workbench", desc: "A field gate: set it in a gap in a fence. You pass; the flock doesn't." },
  { out: "FeedTrough", qty: 1, needs: [["Wood", 5]], at: "workbench", desc: "A trough for fodder. With a water trough, it makes an enclosure fit for animals." },
  { out: "WaterTrough", qty: 1, needs: [["Stone", 5], ["Wood", 1]], at: "workbench", desc: "A stone trough for water. With a feed trough, it makes an enclosure fit for animals." },
  { out: "Paving", qty: 4, needs: [["Stone", 3]], desc: "Knock stones square: four paving stones to lay on the farm." },
  { out: "Bench", qty: 1, needs: [["Wood", 6], ["Stone", 2]], at: "workbench", desc: "A plank bench on stone legs, for outside." },
  { out: "FlowerBed", qty: 1, needs: [["Stone", 3], ["Flowers", 6]], desc: "Edge a bed with stones and plant it with wildflowers." },
  { out: "Herm", qty: 1, needs: [["Stone", 12]], at: "workbench", desc: "Rough-carve a pillar with a bearded head: a herm for a crossroads or a gate." },
  { out: "Granary", qty: 1, needs: [["Wood", 30], ["Clay", 20], ["Stone", 16], ["Fiber", 10]], at: "workbench", desc: "A mudbrick granary on a stone footing: twice a chest's room, part of the stores. A village needs one." },
  { out: "Palisade", qty: 2, needs: [["Wood", 6]], desc: "Two squares of palisade: sharpened stakes." },
  { out: "StoneWall", qty: 1, needs: [["Stone", 6]], desc: "A square of dry-laid stone wall." },
  { out: "TownGate", qty: 1, needs: [["Wood", 8], ["Copper", 1]], at: "workbench", desc: "A heavy gate for the wall." },
  { out: "Watchtower", qty: 1, needs: [["Wood", 24], ["Stone", 12]], at: "workbench", desc: "A timber watchtower: archers, and an earlier warning." },
  { out: "WeaponRack", qty: 1, needs: [["Wood", 8]], at: "workbench", desc: "A rack to arm your people from." },
  { out: "MarketStall", qty: 1, needs: [["Wood", 12], ["Cloth", 2]], at: "workbench", desc: "A trestle and an awning: set it on 24 paving stones or more for an agora." },
  { out: "FountainHouse", qty: 1, needs: [["Stone", 40], ["Clay", 10], ["Copper", 4]], at: "workbench", desc: "A roofed fountain with bronze spouts. A town needs one." },
  { out: "Stoa", qty: 1, needs: [["Stone", 60], ["Wood", 30], ["Clay", 10]], at: "workbench", desc: "A long colonnade for shade and talk." },
  { out: "Temple", qty: 1, needs: [["Stone", 80], ["Wood", 30], ["Clay", 20], ["Marble", 8]], at: "workbench", desc: "A god's house of dressed stone and marble." },
  { out: "Altar", qty: 1, needs: [["Stone", 24], ["Clay", 4]], at: "workbench", desc: "A stone altar for the farm: offerings under the open sky. With a god at +4 favor, a priestess may come to keep it." },
  { out: "Cheese", qty: 1, needs: [["Milk", 3], ["Figs", 1]], desc: "Warm the milk, stir in a little fig sap to curdle it, and press the curds: a cheese." },
  { out: "Hut", qty: 1, needs: [["Wood", 30], ["Fiber", 16], ["Clay", 8], ["Stone", 6]], at: "workbench", desc: "Wattle, daub and thatch: a hut for one household on the farm. An empty hut draws someone to live in it." },
  { out: "HorseBarn", qty: 1, needs: [["Wood", 40], ["Stone", 16], ["Fiber", 8]], at: "workbench", desc: "A barn for a horse, nearly the size of a hovel: its home on the farm, and where it comes back to." },
  { out: "HermesHerm", qty: 1, needs: [["Marble", 16], ["NativeSilver", 2]], at: "workbench", favor: ["Hermes", 6], hard: 4, desc: "Carve the god's head and his pillar from white marble: exacting work, easily spoiled. Only for one Hermes favors (+6). Built, it opens his road on your map." },
  { out: "Sundial", qty: 1, needs: [["Stone", 30], ["Obsidian", 12]], at: "workbench", desc: "A dressed stone dial with an obsidian pointer: read the hour by its shadow, and by it let days and months pass in routine (Chronos, Aion)." },
  { out: "Campfire", qty: 1, needs: [["Fiber", 12], ["Stone", 4]], desc: "Kindling and a ring of stones: sleep out wherever you are (half the rest of a bed)." },
  { out: "Workbench", qty: 1, needs: [["Wood", 8], ["Stone", 2]], desc: "The first station: place it on your homestead to make larger things." },
  { out: "WineAmphora", qty: 1, needs: [["Amphora", 1], ["Wine", 3]], desc: "Seal three measures of wine in an amphora with pitch." },
  // At the workbench.
  { out: "Chest", qty: 1, needs: [["Wood", 10], ["Fiber", 2]], desc: "Somewhere to keep what your pack can't carry (20 places).", at: "workbench" },
  { out: "Strongbox", qty: 1, needs: [["Wood", 8], ["Copper", 3]], desc: "A fine bronze-bound chest for your silver: what's in it stays home, safe from the road.", at: "workbench" },
  { out: "Shelves", qty: 1, needs: [["Wood", 6]], desc: "Plain shelves: less room than a chest (12 places), but only wood.", at: "workbench" },
  { out: "Fence", qty: 4, needs: [["Wood", 2]], desc: "Wattle fencing, for fields and pens.", at: "workbench" },
  { out: "Boat", qty: 1, needs: [["Wood", 20], ["Fiber", 8], ["Hide", 3], ["Wax", 1]], desc: "Planks, pitch and hide: for the shallows and the deep.", at: "workbench" },
  { out: "SailBoat", qty: 1, needs: [["Wood", 60], ["Cloth", 4], ["Fiber", 14], ["Hide", 4], ["Wax", 3]], desc: "A ship with a mast and a linen sail: carries everyone, and flies on the open sea.", at: "workbench" },
  { out: "Kiln", qty: 1, needs: [["Clay", 14], ["Stone", 8]], desc: "For firing clay: amphorae, lamps, figurines.", at: "workbench" },
  { out: "Loom", qty: 1, needs: [["Wood", 12], ["Fiber", 6], ["Stone", 2]], desc: "For weaving linen and wool.", at: "workbench" },
  { out: "Press", qty: 1, needs: [["Wood", 14], ["Stone", 10], ["Fiber", 2]], desc: "For olive oil, and must without treading.", at: "workbench" },
  { out: "Forge", qty: 1, needs: [["Stone", 12], ["Clay", 8], ["Hide", 2]], desc: "For bronze: arrowheads, pins, and your own tool work.", at: "workbench" },
  { out: "HolyForge", qty: 1, needs: [["Forge", 1], ["Stone", 8], ["Copper", 3], ["GoldDust", 1]], desc: "Your forge rebuilt as Hephaestus' altar. Consecrate it, and work wonders at home.", at: "workbench" },
  // Furniture, for the house (see home.ts).
  { out: "Table", qty: 1, needs: [["Wood", 8]], desc: "A low table, for meals.", at: "workbench" },
  { out: "Stool", qty: 1, needs: [["Wood", 3]], desc: "A stool to sit and rest on.", at: "workbench" },
  { out: "Chair", qty: 1, needs: [["Wood", 6], ["Hide", 1], ["Fiber", 1]], desc: "A curved-backed chair: a better rest.", at: "workbench" },
  { out: "Couch", qty: 1, needs: [["Wood", 10], ["Cloth", 3], ["Hide", 1]], desc: "A couch to recline on: the best rest short of sleep.", at: "workbench" },
  { out: "LampStand", qty: 1, needs: [["Wood", 4], ["Lamp", 1]], desc: "A clay lamp on a tall stand, to light the house at night.", at: "workbench" },
  { out: "Pelt", qty: 1, needs: [["Hide", 4]], desc: "A fleece rug for the floor." },
  { out: "Basket", qty: 1, needs: [["Fiber", 4]], desc: "A wool basket for the corner." },
  { out: "SwarmBasket", qty: 1, needs: [["Fiber", 6], ["Clay", 1]], desc: "A lidded straw basket for catching a swarm of bees in spring." },
  { out: "Sandals", qty: 1, needs: [["Hide", 1], ["Fiber", 2]], desc: "Leather sandals." },
  { out: "Petasos", qty: 1, needs: [["Fiber", 6]], desc: "A broad straw hat against the sun." },
  { out: "Club", qty: 1, needs: [["Wood", 3]], desc: "A knotted club: crushes bone." },
  { out: "Sling", qty: 1, needs: [["Fiber", 4], ["Hide", 1]], desc: "A sling: stones for shot." },
  { out: "Cestus", qty: 1, needs: [["Hide", 2], ["Fiber", 1]], desc: "Boxer's hand-wraps: punches land harder." },
  { out: "FireArrow", qty: 3, needs: [["Arrow", 3], ["OliveOil", 1]], desc: "Arrows wrapped in oiled fiber, to be lit as they fly." },
  { out: "FireArrow", qty: 3, needs: [["Arrow", 3], ["Wax", 1]], desc: "Arrows wrapped in waxed fiber." },
  { out: "HealerKit", qty: 1, needs: [["Cloth", 2], ["Honey", 1], ["Thyme", 2]], desc: "Bandages, honey and thyme: bind your wounds once a day." },
  { out: "Waterskin", qty: 1, needs: [["Hide", 3], ["Fiber", 1]], desc: "A skin for water." },
  { out: "Knife", qty: 1, needs: [["Obsidian", 1], ["Wood", 1]], desc: "An obsidian blade in a wooden haft: skins cleanly." },
  // Armor at the workbench.
  { out: "Kynee", qty: 1, needs: [["Hide", 3], ["Fiber", 1]], desc: "A leather cap: head armor 1.", at: "workbench" },
  { out: "Javelin", qty: 3, needs: [["Wood", 4], ["Stone", 2], ["Fiber", 1]], desc: "Three stone-tipped javelins.", at: "workbench" },
  { out: "Tent", qty: 1, needs: [["Hide", 5], ["Wood", 4], ["Fiber", 3]], desc: "A tent and bedroll: sleep anywhere, nearly as well as at home.", at: "workbench" },
  { out: "Pack", qty: 1, needs: [["Hide", 5], ["Fiber", 4], ["Wood", 2]], desc: "A traveler's pack: ten more places to carry things.", at: "workbench" },
  { out: "LeatherShirt", qty: 1, needs: [["Hide", 4], ["Fiber", 2]], desc: "A leather jerkin: torso armor 1.", at: "workbench" },
  { out: "Boots", qty: 1, needs: [["Hide", 4], ["Fiber", 1]], desc: "High boots, for long roads.", at: "workbench" },
  { out: "TuskHelm", qty: 1, needs: [["Tusk", 4], ["Hide", 3], ["Fiber", 1]], desc: "A boar's-tusk helmet: head armor 2.", at: "workbench" },
  { out: "Pelte", qty: 1, needs: [["Wood", 5], ["Hide", 3]], desc: "A light shield.", at: "workbench" },
  { out: "Aspis", qty: 1, needs: [["Wood", 10], ["Hide", 3], ["Copper", 3]], desc: "A great round shield, bronze-faced.", at: "workbench" },
  // At the press.
  { out: "OliveOil", qty: 1, needs: [["Olives", 4]], desc: "Crush and press the olives, and let the oil settle.", at: "press", quality: true },
  { out: "Must", qty: 2, needs: [["Grapes", 5]], desc: "Press grapes to must, for the vat to ferment.", at: "press" },
  { out: "Must", qty: 1, needs: [["WildGrapes", 4]], desc: "Wild grapes give a thinner must.", at: "press" },
  // At the forge.
  { out: "Arrow", qty: 8, needs: [["Copper", 1], ["Wood", 2]], desc: "Cast bronze arrowheads, a whole quiver's worth.", at: "forge" },
  { out: "Greaves", qty: 1, needs: [["Copper", 4], ["Hide", 1]], desc: "Bronze greaves: leg armor 2.", at: "forge" },
  { out: "Kopis", qty: 1, needs: [["Copper", 5], ["Wood", 1], ["Hide", 1]], desc: "A heavy curved blade.", at: "forge" },
  { out: "SilverDagger", qty: 1, needs: [["OldCoin", 3], ["Copper", 1], ["Wood", 1]], desc: "Melt old silver coins into a blade that wounds the dead.", at: "forge" },
  { out: "Javelin", qty: 4, needs: [["Copper", 1], ["Wood", 3]], desc: "Four bronze-tipped javelins.", at: "forge" },
  { out: "Knife", qty: 1, needs: [["Copper", 1], ["Wood", 1]], desc: "A bronze knife: skins cleanly.", at: "forge" },
  { out: "Tackle", qty: 1, needs: [["Copper", 1], ["Fiber", 2]], desc: "Bronze hooks and lines: fish bite sooner.", at: "forge" },
  { out: "Mirror", qty: 1, needs: [["Copper", 3], ["Stone", 1]], desc: "A polished bronze mirror.", at: "forge" },
  { out: "Scale", qty: 1, needs: [["Copper", 2], ["Wood", 2]], desc: "A merchant's beam scale.", at: "forge" },
  { out: "Corinthian", qty: 1, needs: [["Copper", 6], ["Hide", 1]], desc: "A Corinthian helmet: head armor 3.", at: "forge" },
  { out: "ScaleCuirass", qty: 1, needs: [["Copper", 5], ["Hide", 3]], desc: "A scale cuirass: torso armor 3.", at: "forge" },
  { out: "Cuirass", qty: 1, needs: [["Copper", 10], ["Hide", 1]], desc: "A bronze cuirass: torso armor 4.", at: "forge" },
  { out: "Fibula", qty: 1, needs: [["Copper", 1]], desc: "A bronze cloak pin: a fine gift, or an offering to Athena.", at: "forge", quality: true },
  // The tools you started with, made again if lost (a plain one: any reworking went with the old).
  { out: "hoe", qty: 1, needs: [["Copper", 1], ["Wood", 3]], desc: "A new hoe: a bronze blade on an ash handle.", at: "forge", label: "Hoe (a new one)" },
  { out: "sickle", qty: 1, needs: [["Copper", 1], ["Wood", 1]], desc: "A new sickle: a curved bronze blade.", at: "forge", label: "Sickle (a new one)" },
  { out: "axe", qty: 1, needs: [["Copper", 2], ["Wood", 3]], desc: "A new bronze axe, plain.", at: "forge", label: "Bronze axe (a new one)" },
  { out: "mattock", qty: 1, needs: [["Copper", 2], ["Wood", 3]], desc: "A new mattock, plain.", at: "forge", label: "Mattock (a new one)" },
  { out: "spear", qty: 1, needs: [["Copper", 1], ["Wood", 4]], desc: "A new spear: an ash shaft and a bronze point.", at: "forge", label: "Spear (a new one)" },
  { out: "axe", qty: 1, needs: [["Copper", 4], ["Wood", 4]], desc: "Rework your axe with a finer bronze edge (fells oaks in two blows).", at: "forge", upgrade: 2 },
  { out: "mattock", qty: 1, needs: [["Copper", 5], ["Wood", 5]], desc: "Shoe your mattock with bronze (it splits boulders).", at: "forge", upgrade: 2 },
  // At the kiln.
  { out: "Amphora", qty: 1, needs: [["Clay", 3]], desc: "A two-handled jar for wine.", at: "kiln", quality: true },
  { out: "jar", qty: 1, needs: [["Clay", 3]], desc: "A new water jar, to carry water to the fields.", at: "kiln", label: "Water jar (a new one)" },
  { out: "jar", qty: 1, needs: [["Clay", 6], ["Fiber", 2]], desc: "A great three-handled jar, broad-shouldered: it holds twice the water (40 waterings) before you go back to the well.", at: "kiln", upgrade: 2, label: "Great water jar" },
  { out: "Lamp", qty: 1, needs: [["Clay", 1], ["Wax", 1]], desc: "A wax lamp: lights caves wide, and never burns out.", at: "kiln", quality: true },
  { out: "Vase", qty: 1, needs: [["Clay", 3], ["Flowers", 2]], desc: "A painted jug, filled with wildflowers.", at: "kiln" },
  { out: "Figurine", qty: 1, needs: [["Clay", 3], ["Ochre", 1]], desc: "A votive, painted with ochre: an excellent offering.", at: "kiln", quality: true },
  // At the loom.
  { out: "Cloth", qty: 1, needs: [["Fiber", 7]], desc: "A bolt of linen.", at: "loom", quality: true },
  { out: "Crook", qty: 1, needs: [["Wood", 3]], desc: "A shepherd's crook: lead the flock out to graze, and turn a butting ram aside.", at: "workbench" },
  { out: "Cloth", qty: 1, needs: [["Wool", 3]], desc: "A bolt of woolen cloth: wool spins quicker than flax.", at: "loom", quality: true },
  { out: "Cloak", qty: 1, needs: [["Cloth", 3], ["Hide", 1]], desc: "A traveler's cloak: keeps off the weather, and a blanket at night.", at: "loom" },
  { out: "Chiton", qty: 1, needs: [["Cloth", 2], ["Fiber", 1]], desc: "A plain tunic.", at: "loom" },
  { out: "Exomis", qty: 1, needs: [["Cloth", 1]], desc: "A working tunic: labor tires you less.", at: "loom" },
  { out: "Peplos", qty: 1, needs: [["Cloth", 4]], desc: "A woolen dress, sacred to Athena.", at: "loom" },
  { out: "Himation", qty: 1, needs: [["Cloth", 4]], desc: "A mantle against the weather.", at: "loom" },
  { out: "Robes", qty: 1, needs: [["Cloth", 4], ["Flowers", 2]], desc: "Robes for the rites, dyed with flowers.", at: "loom" },
  { out: "Linothorax", qty: 1, needs: [["Cloth", 8], ["Fiber", 2]], desc: "Linen armor: torso 2, shoulders 1.", at: "loom" },
  { out: "Rug", qty: 1, needs: [["Cloth", 3], ["Ochre", 1]], desc: "A woolen rug, dyed with ochre.", at: "loom" },
  { out: "Tapestry", qty: 1, needs: [["Cloth", 4], ["Ochre", 2]], desc: "A woven hanging for the wall.", at: "loom" },
];

// ---- danger ----
export const START_LIFE_THREAD = 8; // a Young Adult's thread
/** Food a creature will take as a peace offering when you try to calm it. */
export const PEACE_FOOD: Record<string, string[]> = {
  boar: ["Millet", "Chickpeas", "Melon"], deer: ["Millet", "Chickpeas", "Melon"], wolf: ["Meat"], fox: ["Meat"],
  myrmex: ["Honey"], eidolon: ["dish_melikraton", "Wine", "Milk", "Honey", "Mint", "Asphodel"], skiophos: ["Honey", "Milk", "Asphodel"], melankyos: ["dish_hecate", "Meat"], lampad: ["Honey", "Milk", "Mint"],
  centaur: ["Wine"], // Terata: "wine offered with respect, not mockery"
  jackal: ["Meat"], bear: ["Honey", "Meat"], crab: [], scorpion: [], bull: ["Oats", "Barley", "Wheat"], snake: ["Milk"], // the snake: a saucer of milk, as at a house-snake's shrine // the bear: "an offering of food left and abandoned"
};
/** Melee damage by what's in hand (hits needed: boar 3, wolf 2). */
export const MELEE: Record<string, number> = { Crook: 1, axe: 2, mattock: 2, sickle: 1, spear: 2, sword: 3, Kopis: 4, Club: 2, Labrys: 4, SilverDagger: 2, Javelin: 1 };
/** How far a blow reaches, in pixels from you to the creature (26 for anything not listed). */
export const MELEE_REACH: Record<string, number> = { Crook: 34, spear: 42, sword: 24, Kopis: 24, SilverDagger: 20, Javelin: 34 };
/** Weapons are made for fighting: +1 to land a blow. */
export const WEAPONS = ["spear", "sword", "Kopis", "Club", "Labrys", "SilverDagger", "Javelin"];
/** The thrown spear: shorter range than the bow, a heavier blow, and only the one. */
export const SPEAR_THROW = { range: 120, speed: 210, damage: 3, holdMs: 220 };
/** The smith forges a sword to order. */
export const SWORD_ORDER = { silver: 80, copper: 2 };

// ---- the vineyard and the vat ----
export const VAT_REPAIR: [string, number][] = [["Stone", 6], ["Wood", 4]];
export const GRAPES_PER_MUST = 3; // grapes trodden for each measure of must
export const FERMENT_DAYS = 6; // days the must works in the vat before it is wine
export const VINE_BEARS_AFTER = 330; // days a planted cutting needs to root before its first vintage (about a year: it bears at the next Metageitnion after that)
export const YOUNG_VINE_YIELD = 6;

// ---- caves ----
export type CaveType = "common" | "sacred" | "chthonic";
/** What waits at the bottom of each kind of cave (World & Wilderness: the Core Rules' three kinds). */
export const CAVE_KINDS: Record<CaveType, { boss: "myrmex" | "lampad" | "eidolon"; signs: string; hoard: string }> = {
  common: { boss: "myrmex", signs: "Old fire-scars and gnawed bones: beasts and bandits have sheltered here.", hoard: "a heap of earth the ants have sifted, glinting with gold" },
  sacred: { boss: "lampad", signs: "Dripping water, a worn stone ledge, little clay offerings: a holy place.", hoard: "a niche of old votive offerings, coins among them" },
  chthonic: { boss: "eidolon", signs: "A cold that is not the cold of stone, and something like whispering.", hoard: "grave goods, laid with someone long dead" },
};
export const CAVE_LEVELS = 2;

/** Your own village, just below the farm: Hesiod's Askra, under Helicon ("bad in winter, hard in summer, good at no time", he says). */
export const HOME_VILLAGE = "Askra";

// The grieving dead's errands: a shade's ring for the priestess to see home, and bones to lay in the earth.
ITEMS.ShadeRing = { id: "ShadeRing", name: "Shade's ring", greek: "daktylios", value: 0, kind: "find", desc: "A dead soul's ring, cold to the touch. Take it to Myrrhine, the priestess at Askra, and she will see it given to the dead one's kin." };
ITEMS.ShadeBones = { id: "ShadeBones", name: "Unburied bones", greek: "ostea", value: 0, kind: "find", desc: "Bones the beasts left in the open, wrapped in a cloth. Lay them in the earth where their shade walks." };

// Teeth from the slain drakon of Ares' grove: sown in a furrow and watered, armed men rise (main.ts FarmScene.riseSpartos).
// The keepsakes of the month's threads (godthreads.ts): carried, they keep the god's gift with you.
ITEMS.Kestos = { id: "Kestos", name: "Thread of Aphrodite's girdle", greek: "kestos", value: 0, kind: "find", desc: "A red thread from Aphrodite's embroidered girdle, given for mending a quarrel between lovers. Carried, every gift you give lands warmer (+1)." };
ITEMS.HindHair = { id: "HindHair", name: "Golden hind's hair", greek: "thrix chryse", value: 0, kind: "find", desc: "A hair of the golden-horned hind, Artemis' own, that you held and did not harm. Carried, the wild notices you less (beasts startle 15% nearer)." };
ITEMS.EleusisEar = { id: "EleusisEar", name: "Ear of grain from Eleusis", greek: "stachys", value: 0, kind: "find", desc: "A single ear of grain, shown in silence at the Mysteries. Carried, your crops now and then grow two nights in one (15%)." };
ITEMS.SmithTongs = { id: "SmithTongs", name: "Smith's tongs", greek: "pyragra", value: 0, kind: "find", desc: "Little bronze tongs, given at the Chalkeia for the tripod you forged with Lykos. Carried, they steady your hands: excellent work comes a little more often." };
ITEMS.TritonShell = { id: "TritonShell", name: "Triton's shell", greek: "kochlos", value: 0, kind: "find", desc: "A spiral shell that sounds the sea, given by a fisherman you pulled out of the surf. Carried, it gives you a longer breath when you swim." };
ITEMS.Pomegranate = { id: "Pomegranate", name: "Hera's pomegranate", greek: "rhoa", value: 0, kind: "find", desc: "A pomegranate that never spoils, left by the hearth where you sheltered the cuckoo. Carried, it makes your home a warmer place (+2 comfort)." };
ITEMS.BronzeOwl = { id: "BronzeOwl", name: "Little bronze owl", greek: "glaux", value: 0, kind: "find", desc: "A bronze owl no bigger than your thumb, from the old woman at the shrine. Carried, it makes study lighter work (less Air)." };
ITEMS.Plectrum = { id: "Plectrum", name: "Apollo's plectrum", greek: "plektron", value: 0, kind: "find", desc: "A horn plectrum found on the shrine step the morning the fever broke. Carried, your songs come truer (+1)." };
ITEMS.Kantharos = { id: "Kantharos", name: "Dionysus' wine cup", greek: "kantharos", value: 0, kind: "find", desc: "A deep two-handled wine cup, left on the theater's altar stone after the goat-song. Carried, your talk is merrier: chats go warmly more often." };
ITEMS.SandalStrap = { id: "SandalStrap", name: "Winged sandal-strap", greek: "pedilon", value: 0, kind: "find", desc: "A strap from a child's sandal, with a tiny wing stitched on it. Carried, the stadia go by more lightly (less Energy)." };
ITEMS.AresSpearhead = { id: "AresSpearhead", name: "Bronze spearhead of Ares", greek: "aichme", value: 0, kind: "find", desc: "A spearhead from the raiders' camp, blessed at the shrine. Carried, your blows land a little more surely (+1)." };
ITEMS.ZeusFeather = { id: "ZeusFeather", name: "Feather of Zeus' eagle", greek: "pteron aetou", value: 0, kind: "find", desc: "A feather from Zeus' eagle, which came down on the hall's roof the day the usurper fell. Carried, kings and merchants treat you as a guest-friend (better prices)." };
ITEMS.Tripod = { id: "Tripod", name: "Bronze tripod", greek: "tripous", value: 0, kind: "find", desc: "The tripod you forged with Lykos, for the shrine at the Chalkeia." };
ITEMS.TortoiseShell = { id: "TortoiseShell", name: "Tortoise shell", greek: "chelys", value: 8, kind: "find", desc: "The domed shell of a tortoise. Hermes, the day he was born, made the first lyre from one: with horns (antler), a hide and gut strings, so can you, at a workbench." };
ITEMS.PeacockFeather = { id: "PeacockFeather", name: "Peacock feather", greek: "pteron taō", value: 12, kind: "find", desc: "Green and bronze, with an eye at the end of it: Hera set the hundred eyes of Argos in her bird's tail." };
// The second and third years' keepsakes (threadkit.ts): each, carried, counts as a level more of an Expertise.
for (const k of KIT) ITEMS[k.keepsake.id] = { id: k.keepsake.id, name: k.keepsake.name, greek: k.keepsake.greek, value: 0, kind: "find", desc: `${k.keepsake.desc} Carried, it lends you a level of ${KIT_EX_NAMES[k.ex] ?? k.ex} (no further than its Arete allows).` };
ITEMS.DrakonTeeth = { id: "DrakonTeeth", name: "Drakon's teeth", greek: "odontes drakontos", value: 0, kind: "find", desc: "Long curved fangs from the drakon of Ares. Sow one in a tilled furrow at home and water it, and an armed man will rise from the earth: most will serve you; some will not." };
