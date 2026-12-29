/**
 * Expertises (Core Rules, Step 7): specialized training under one Arete. In the rules each point adds a die to the
 * pool; here, where most checks are one d12 against a target, each point adds 1 to the target (and on the smooth
 * scales, such as the bow's spread or a price, it counts for a fraction of an Arete point). An Expertise can never
 * reach its Arete: Kardia 4 holds Hunting at 3 at most.
 *
 * They are learned by doing: the things that count as practice add to them, a little each day at most, so a level
 * takes about a month of steady work (the rules: a month of dedicated training, a year of now-and-then). Teachers
 * give practice beyond the day's limit; Ambrosia buys a level outright (twice the new level).
 *
 * Only the Expertises the game has a real use for are here: 43 of the rules' 144.
 */
export interface ExpDef {
  id: string; name: string; arete: string;
  /** What it does, in the game. */
  does: string;
  /** What practices it. */
  how: string;
  /** Practice a day at most from doing (teachers aside). Default EX_DAY. */
  day?: number;
}

export const EX_DAY = 4;
/** Practice to go from level n−1 to n. */
export const exNeed = (n: number) => 25 * n;

const E = (id: string, name: string, arete: string, does: string, how: string, day?: number): ExpDef => ({ id, name, arete, does, how, day });

export const EXPERTISES: ExpDef[] = [
  // Phoenix
  E("flattery", "Flattery", "Phoenix", "Chats warm people more surely; gifts land better.", "chatting with people"),
  E("networking", "Networking", "Phoenix", "Folk ask you for help more often (errands and requests).", "doing errands and requests"),
  // Kardia
  E("hunting", "Hunting", "Kardia", "Dressing a kill, and following tracks and scent.", "killing beasts"),
  E("swimming", "Swimming", "Kardia", "Each stroke in deep water costs less breath.", "swimming in deep water"),
  E("survival", "Wilderness Survival", "Kardia", "Foraging in the wild: a sharper eye and a fuller hand.", "gathering in the wild"),
  E("running", "Distance Running", "Kardia", "Each stadion walked tires you less.", "walking new country"),
  // Oikos
  E("farming", "Farming", "Oikos", "A chance of a measure more at each harvest; tilling and watering cost less.", "tilling, sowing and harvesting", 6),
  E("husbandry", "Animal Husbandry", "Oikos", "A way with the flock: they take to you sooner, and give more milk and wool.", "tending, milking and shearing the flock", 6),
  E("cooking", "Cooking", "Oikos", "Dishes come out finer.", "cooking"),
  E("weaving", "Weaving", "Oikos", "Crowns and wreaths, and work at the loom.", "weaving circlets and cloth"),
  E("healing", "Healing Care", "Oikos", "Your healer's kit binds more wounds.", "binding wounds"),
  E("fishing", "Fishing", "Oikos", "Fish take the hook more readily and fight less.", "landing fish"),
  // Techne
  E("woodworking", "Woodworking", "Techne", "Workbench craft in wood: fewer failures, more fine pieces.", "making things of wood"),
  E("stonemasonry", "Stonemasonry", "Techne", "Workbench craft in stone: fewer failures, more fine pieces.", "making things of stone"),
  E("pottery", "Pottery", "Techne", "Work at the kiln: fewer failures, more fine pieces.", "firing pots at the kiln"),
  E("weaponsmith", "Weapon Smithing", "Techne", "Forging weapons, and working wonders into them.", "forging weapons"),
  E("armorsmith", "Armor Crafting", "Techne", "Forging armor, and working wonders into it.", "forging armor"),
  // Metis
  E("hiding", "Hiding", "Metis", "Folk notice you less while you creep.", "creeping"),
  E("silent", "Silent Movement", "Metis", "Beasts notice you later while you creep, and it costs less.", "creeping"),
  E("mercantile", "Mercantile", "Metis", "Better prices, buying and selling.", "trading"),
  E("ambush", "Ambush", "Metis", "A blow at something that hasn't seen you strikes truer and harder.", "striking the unaware"),
  E("sleight", "Sleight of Hand", "Metis", "Lifting a purse or a ware unseen comes easier.", "stealing"),
  E("locks", "Lockcraft", "Metis", "Bolts lift and strongboxes open quietly for you.", "breaking in"),
  // Gnosis
  E("herbalism", "Herbalism", "Gnosis", "Studying plants; brewing remedies at the mortar.", "studying plants and brewing"),
  E("zoology", "Zoology", "Gnosis", "Studying beasts, birds and fish.", "studying creatures"),
  E("legends", "Legends", "Gnosis", "Studying monsters and the beings of myth; old stories come back to you.", "studying mythic creatures"),
  // Logos
  E("oratory", "Oratory", "Logos", "Telling of your deeds at the inn; talking your way past brigands.", "telling tales and talking your way through"),
  E("research", "Research", "Logos", "Learning from what people tell you; studying finds, stones and lands.", "listening and studying"),
  // Ourania
  E("archery", "Archery", "Ourania", "Your arrows fly truer (a fifth of an Ourania point a level).", "shooting, and hitting", 12),
  E("perception", "Perception", "Ourania", "Spotting creatures hidden in brush and behind trees.", "spotting hidden creatures"),
  E("meteorology", "Meteorology", "Ourania", "Reading tomorrow's weather in the dawn sky.", "reading the sky at dawn"),
  // Pneuma
  E("music", "Music", "Pneuma", "Songs come together more surely; you catch a heard tune more easily.", "playing and singing songs"),
  E("ritual", "Ritual", "Pneuma", "The Arts: every check of a rite.", "performing rites"),
  E("divination", "Divination", "Ourania", "Scrying, reading signs and omens, gazing into sacred places.", "scrying and studying signs"),
  E("soulsense", "Soul Sense", "Pneuma", "Facing the dead and the night-walkers; speaking with shades.", "meeting the dead"),
  // Aiolos
  E("seafaring", "Seafaring", "Aiolos", "Reading the sea: the currents pull your boat about less, and a sail runs faster for you.", "rowing and sailing on the open sea"),
  E("sprint", "Sprint", "Aiolos", "Dashing is faster and cheaper; races.", "dashing"),
  E("throw", "Throw", "Ourania", "Spears and javelins fly truer.", "throwing spears and javelins"),
  E("dance", "Dance", "Aiolos", "Revels, carouses and festival dances.", "dancing"),
  // Thymos
  E("spear", "Spear Combat", "Thymos", "Your thrusts land more often.", "fighting with the spear"),
  E("sword", "Sword Combat", "Thymos", "Sword and kopis blows land more often.", "fighting with a blade"),
  E("fist", "Fist Fight", "Thymos", "Bare-handed blows land more often.", "fighting with your fists"),
  E("bravery", "Bravery", "Thymos", "Facing down brigands and the fearful.", "standing your ground"),
  // Kratos
  E("mining", "Mining", "Kratos", "Stone and ore break with fewer blows.", "breaking stone and ore", 8),
  E("heavy", "Heavy Weapons", "Kratos", "Club, axe and labrys blows land more often.", "fighting with heavy weapons"),
  E("horse", "Horsemanship", "Kratos", "Riding faster; a rearing mount kept in hand.", "riding"),
];
export const EX: Record<string, ExpDef> = Object.fromEntries(EXPERTISES.map((e) => [e.id, e]));

/** What G.note events count as practice. Prefixes end with ":". */
export const EX_EVENTS: Record<string, string[]> = {
  "chat:": ["flattery"], gift: ["flattery"],
  errand: ["networking"], request: ["networking"],
  explore: ["running"], gather: ["survival"],
  till: ["farming"], sow: ["farming"], harvest: ["farming"], plough: ["farming"],
  milk: ["husbandry"], pet: ["husbandry"], manger: ["husbandry"],
  cook: ["cooking"], weave: ["weaving"], fish: ["fishing"], brew: ["herbalism"],
  song: ["music"], learnSong: ["music"], festRite: ["ritual"],
  quarry: ["mining"],
};

/** Which Expertise a recipe's making practices and draws on. */
export function craftEx(r: { at?: string; out: string; needs: [string, number][] }, isArmor: (id: string) => boolean, isWeapon: (id: string) => boolean): string | null {
  const at = r.at ?? "hand";
  if (at === "kiln") return "pottery";
  if (at === "loom") return "weaving";
  if (at === "forge") return isArmor(r.out) ? "armorsmith" : isWeapon(r.out) ? "weaponsmith" : "weaponsmith";
  if (at === "workbench" || at === "hand") {
    const stone = r.needs.filter(([i]) => i === "Stone" || i === "Clay").reduce((n, [, q]) => n + q, 0);
    const wood = r.needs.filter(([i]) => i === "Wood").reduce((n, [, q]) => n + q, 0);
    return stone > wood ? "stonemasonry" : wood ? "woodworking" : null;
  }
  return null;
}

/** Which Expertise studying a subject draws on, by its category. */
export function studyEx(category: string): string {
  if (["Wild animal", "Livestock", "Sea life"].includes(category)) return "zoology";
  if (category === "Mythic creature") return "legends";
  if (category === "Sign") return "divination";
  if (["Find", "Mineral", "Terrain"].includes(category)) return "research";
  return "herbalism";
}

/** The training table's +1 for lives past Young Adult (Core Rules), as near as the game's Expertises come. */
export const TRAIN_EX: Record<string, string> = {
  Acting: "music", Hunting: "hunting", Farming: "farming", Crafting: "woodworking", Marketplace: "mercantile", Scrolls: "research",
  Politics: "oratory", Nature: "meteorology", Temple: "ritual", Athletics: "sprint", Warfare: "spear", Rulership: "horse",
};
export interface ExData { lv: Record<string, number>; pts: Record<string, number>; day: Record<string, [number, number]>; capSaid: Record<string, number> }
export const newEx = (): ExData => ({ lv: {}, pts: {}, day: {}, capSaid: {} });
