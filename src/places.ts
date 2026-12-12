/**
 * The Terrain Zones of the AEGIS Core Rules, as places in the wild: each land's eleven mundane locations, and its
 * twelve special ones. A new screen rolls a d12 on its land's mundane list; a 12 (or a screen "set apart" when the
 * terrain itself was rolled on a 12) rolls on the special list instead. Older landmarks (landmarks.ts) stand in for
 * the book's entries where they were already the same place. Each place is a LandmarkDef: a layout, things to
 * find, sometimes a cache, a danger, an action (look out, dig, offer, rest, drink, scry), or folk who live there.
 * (The Deep Seas' list waits for the open sea to have places of its own.)
 */
import { LANDMARKS, type LandmarkDef, type Layout, type Danger } from "./landmarks";

type Extra = Partial<Omit<LandmarkDef, "r" | "layout" | "density" | "props" | "finds" | "nFinds" | "sight">>;
const P = (name: string, layout: Layout, r: number, density: number, props: LandmarkDef["props"], finds: LandmarkDef["finds"], nFinds: number, sight: string, x: Extra = {}) => {
  LANDMARKS[name] = { r, layout, density, props, finds, nFinds, dangers: [], sight, ...x };
  return name;
};
const beast = (species: string, chance: number, text: string, n?: number, when?: "night" | "day", on?: "enter" | "search"): Danger => ({ kind: "beast", species, chance, text, ...(n ? { n } : {}), ...(when ? { when } : {}), ...(on ? { on } : {}) });
const hazard = (on: "enter" | "search" | "gather", chance: number, dmg: number, text: string, cause: string, rain?: boolean): Danger => ({ kind: "hazard", on, chance, dmg, text, cause, ...(rain ? { rain } : {}) });
const monster = (m: string, chance: number, text: string, when?: "night" | "day", on?: "enter" | "search"): Danger => ({ kind: "monster", monster: m as never, chance, text, ...(when ? { when } : {}), ...(on ? { on } : {}) });

export interface PlaceList { mundane: string[]; special: string[] }
export const PLACES: Record<number, PlaceList> = {
  // 1. Phoenix: Flowering Valleys
  1: {
    mundane: [
      "Flower meadow",
      P("Berry thicket", "thicket", 5, 0.4, [], [["Plum", 2], ["Cornel", 2], ["WildGrapes", 2]], 6, "Bushes so heavy with fruit the branches bow. The birds got here first, but not to all of it.", { dangers: [hazard("gather", 0.12, 6, "Wasps in the fruit! You swat your way out.", "wasps")] }),
      P("Shaded grove", "grove", 5, 0.3, [], [["Mushrooms", 2], ["Violets", 2], ["Wood", 2]], 5, "A ring of trees with cool shade under them, the grass soft as a bed.", { action: "rest", god: "Artemis" }),
      P("Gentle stream", "pool", 5, 0.3, [], [["Mint", 2], ["Iris", 1], ["Fiber", 2]], 5, "A slow, clear stream winding through the valley, trout hanging in the shadows.", { action: "drink" }),
      P("Sunny slope", "meadow", 6, 0.35, [], [["Thyme", 2], ["Saffron", 1], ["Flowers", 2]], 5, "A hillside facing south, warm as a hearthstone, buzzing with insects."),
      "Herb patch",
      P("Butterfly bush", "meadow", 4, 0.5, [], [["Flowers", 2], ["Narcissus", 1]], 4, "A stand of shrubs in bloom, every twig alive with butterflies."),
      P("Open pasture", "field", 7, 0.05, [], [["Oats", 2], ["Wool", 1], ["Flowers", 1]], 4, "Flat grassland, close-cropped. Flocks graze here, though there's no shepherd in sight."),
      P("Flower-lined path", "meadow", 6, 0.25, [["herm", 0, 0, true]], [["Anemone", 2], ["Hyacinth", 1], ["Flowers", 2]], 5, "A footpath bordered with wild blooms, and a little herm of Hermes where it bends.", { action: "offer", god: "Hermes" }),
      P("Small pond", "pool", 4, 0.35, [], [["Fiber", 2], ["Lily", 1], ["Feather", 1]], 4, "A little pond holding the sky. Frogs plop in as you come.", { action: "drink" }),
      "Bee tree",
    ],
    special: [
      P("Mirror pool", "pool", 5, 0.15, [], [["Narcissus", 2], ["Flowers", 1]], 3, "A pool so still it doesn't seem to be water at all, but another sky. Narcissus bloom at its edge.", { action: "scry", god: "Apollo" }),
      P("Butterfly grove", "grove", 6, 0.2, [], [["Flowers", 3], ["Violets", 2]], 5, "Trees where butterflies gather in their thousands: the bark is hidden under their wings.", { lair: "grotto" }),
      P("Rose garden", "meadow", 6, 0.6, [], [["WildRose", 3], ["Flowers", 2]], 6, "Wild roses growing in a profusion no gardener planned. Aphrodite's, surely.", { action: "offer", god: "Aphrodite", dangers: [hazard("gather", 0.2, 4, "The thorns take their price.", "thorns")] }),
      P("Vineyard valley", "grove", 7, 0.2, [["vine", -2, 0], ["vine", 2, 1], ["vine", 0, -2]], [["Grapes", 3], ["WildGrapes", 2]], 6, "Terraced slopes planted with vines, long untended and grown wild. The grapes are sweet.", { god: "Dionysus", action: "offer" }),
      P("Lover's leap", "rocks", 5, 0.2, [["stele", 1, 0]], [["Flowers", 2], ["Feather", 1]], 3, "A high cliff over a beautiful valley. A worn stone tells of two who leapt together.", { action: "lookout", dangers: [hazard("enter", 0.15, 10, "The edge crumbles under your foot!", "a fall")] }),
      P("Perfumed spring", "pool", 5, 0.4, [], [["WildRose", 1], ["Mint", 2], ["Flowers", 2]], 5, "A spring whose water smells faintly of roses and honey.", { action: "drink", god: "Aphrodite" }),
      P("Asphodel meadow", "meadow", 7, 0.5, [], [["Asphodel", 3]], 6, "A field carpeted with pale asphodel, the flower of the dead. It is very quiet.", { god: "Hades", action: "offer", dangers: [beast("eidolon", 0.5, "A shade wanders among the asphodel, and turns its face to you.", 1, "night")] }),
      P("Garden shrine", "meadow", 5, 0.4, [["wshrine", 0, 0, true]], [["Flowers", 3], ["Myrtle", 1]], 4, "A little shrine among cultivated beds, roses and myrtle tended by unseen hands.", { action: "offer", god: "Aphrodite", build: [{ k: "floor", w: 1 }, { k: "garden", dy: 4, w: 9, h: 5, gate: "N" }] }),
      P("Wedding grove", "grove", 6, 0.15, [], [["Myrtle", 2], ["Flowers", 2]], 4, "Ancient trees arching into a natural colonnade. Ribbons hang from the branches.", { action: "offer", god: "Hera" }),
      P("Scenic overlook", "clearing", 5, 0.05, [], [["Flowers", 2]], 2, "A vista point where the whole valley opens below you.", { action: "lookout" }),
      P("Musicians' glen", "clearing", 6, 0.1, [], [["Feather", 2], ["Flowers", 1]], 3, "A natural bowl in the hills where every sound carries. Someone has been playing pipes here.", { lair: "den", god: "Apollo", action: "offer" }),
      P("Transformation pool", "pool", 5, 0.3, [], [["Fiber", 1], ["Flowers", 1]], 2, "A spring where strange changes sometimes happen. Your reflection doesn't quite match you.", { action: "scry", god: "Hecate", dangers: [hazard("enter", 0.25, 6, "You glimpse your reflection with a stag's head, and stumble back, dizzy.", "a strange vision")] }),
    ],
  },
  // 2. Kardia: Wild Forests
  2: {
    mundane: [
      P("Game trail", "grove", 6, 0.22, [], [["Antler", 1], ["Feather", 2], ["Hide", 1]], 4, "A well-worn path through the trees, trodden by deer and boar. The tracks are fresh.", { dangers: [beast("boar", 0.3, "A boar comes trotting down the trail toward you.")] }),
      P("Thick underbrush", "thicket", 6, 0.55, [], [["Fiber", 3], ["Cornel", 2]], 5, "Dense green undergrowth, alive with small rustlings."),
      P("Forest clearing", "clearing", 6, 0.04, [], [["Mushrooms", 2], ["Flowers", 2], ["Wood", 1]], 5, "A sunny opening in the canopy. The grass is full of flowers.", { action: "rest" }),
      P("Rushing stream", "pool", 5, 0.2, [], [["Fiber", 2], ["Mint", 1]], 4, "A fast stream tumbling over stones, loud enough to cover your footsteps.", { action: "drink" }),
      P("Dense pine stand", "grove", 6, 0.45, [], [["PineBoughs", 2], ["Wood", 2], ["Mushrooms", 1]], 5, "Close-set pines, the floor deep in needles. Snow doesn't reach here.", { action: "rest" }),
      P("Berry patch", "thicket", 5, 0.35, [], [["Plum", 2], ["Cornel", 2]], 5, "Bushes heavy with berries. A bear has been eating here too.", { dangers: [beast("bear", 0.2, "A bear rises from the far side of the bushes, mouth stained purple.")] }),
      "Animal den",
      P("Mossy boulder", "rocks", 4, 0.15, [["cyboulder", 0, 0, true]], [["Mushrooms", 2], ["Ivy", 1]], 3, "A great boulder deep in moss, as if the forest had grown over it."),
      "Fallen giant",
      P("Canopy road", "grove", 7, 0.3, [], [["Wood", 2], ["Feather", 2], ["OakLeaves", 1]], 5, "An old track under trees whose branches meet overhead, green and dim."),
      "Mossy hollow",
    ],
    special: [
      P("Bear den", "rocks", 5, 0.25, [["den", 0, 0, true], ["lmbones", 2, 1]], [["Hide", 1], ["Honey", 1]], 3, "A large cave mouth, the earth worn smooth, a smell of musk.", { dangers: [beast("bear", 0.75, "A bear comes roaring out of the den!")], cache: { label: "Search the back of the den", items: [["Hide", 2], ["Amber", 1], ["Arrowhead", 2]], text: "Bones of the bear's meals, and what some hunter dropped." } }),
      P("Eagle's nest peak", "rocks", 6, 0.3, [["nest", 0, -1]], [["Feather", 3], ["OwlFeather", 1]], 4, "A high cliff above the treeline where eagles nest.", { action: "lookout", god: "Zeus", cache: { label: "Climb to the nest", items: [["Feather", 4], ["Amber", 1]], text: "Feathers, bones, and something bright." }, dangers: [hazard("search", 0.5, 12, "The eagle stoops on you, talons first!", "an eagle")] }),
      P("Narrow gorge", "rocks", 7, 0.4, [], [["Ochre", 1], ["Fiber", 2], ["Stone", 2]], 4, "A deep ravine, its walls steep and wooded, a stream far below.", { dangers: [hazard("enter", 0.25, 10, "Stones rattle down the gorge wall onto you!", "falling stones")] }),
      P("Hunting ground", "grove", 8, 0.15, [], [["Antler", 2], ["Hide", 1], ["Feather", 2]], 5, "Dense forest unusually rich with game: tracks everywhere, and the smell of deer.", { god: "Artemis", action: "offer" }),
      P("Wolf territory", "thicket", 7, 0.3, [["lmbones", 0, 0], ["lmbones", 3, 2]], [["Hide", 1], ["Antler", 1]], 3, "Rugged woodland marked by wolves: scratched trees, gnawed bones, and the sense of being watched.", { dangers: [beast("wolf", 0.7, "The pack comes out of the trees together.", 3)] }),
      P("Boar wallow", "pool", 5, 0.3, [], [["Tusk", 1], ["Mushrooms", 1]], 3, "A muddy hollow churned up by wild pigs.", { dangers: [beast("boar", 0.85, "A boar heaves up out of the mud and charges!")] }),
      P("Hermit's cave", "rocks", 5, 0.2, [["cavemouth", 0, 0, true]], [["Fiber", 1], ["MountainTea", 1]], 2, "An isolated grotto where someone has lived a long time alone.", { hut: "hermit" }),
      P("Monster lair", "thicket", 6, 0.35, [["lmbones", -1, 1], ["lmbones", 2, -1], ["spears", 2, 2]], [["Arrowhead", 2], ["OldCoin", 1]], 3, "A deep den with ominous signs at its threshold: broken spears, and too many bones.", { dangers: [monster("centaur", 0.6, "Something comes out of the lair to see who's calling.")], cache: { label: "Search the lair", items: [["OldCoin", 3], ["Fibula", 1], ["Amber", 1]], text: "What the beast's victims carried." } }),
      "Old oak",
      P("Rockslide path", "scree", 6, 0.45, [], [["Stone", 3], ["Fossil", 1]], 4, "A treacherous slope of tumbled stone breaking through the wood.", { dangers: [hazard("enter", 0.4, 12, "The rocks shift under you and you go down with them!", "a rockslide")] }),
      P("Hunter's shrine", "clearing", 5, 0.08, [["cairn", 0, 0, true], ["lmbones", 2, 1]], [["Antler", 2], ["Feather", 1]], 3, "A rough altar to Artemis, heaped with offerings of bone and antler.", { action: "offer", god: "Artemis", hut: "hunter" }),
      P("Wilderness crossing", "clearing", 6, 0.1, [], [["Feather", 2], ["Antler", 1]], 3, "Two game trails meet here, and the forest feels watchful.", { god: "Hecate", action: "offer", dangers: [beast("wolf", 0.3, "A wolf is waiting where the trails cross.", 1, "night")] }),
    ],
  },
  // 3. Oikos: Cultivated Farmlands
  3: {
    mundane: [
      P("Plowed field", "field", 7, 0.04, [], [["Stone", 2], ["seed_Barley", 1]], 3, "A field freshly plowed, the soil dark and ready. The farmer must be nearby."),
      P("Pasture", "field", 7, 0.05, [["trough", 2, 1]], [["Wool", 1], ["Milk", 1]], 3, "A fenced pasture where somebody's sheep graze, unconcerned with you."),
      P("Farm path", "clearing", 6, 0.03, [["herm", 0, 0, true]], [["Wood", 1], ["Stone", 1]], 2, "A dirt road between the fields, with a herm at the turning.", { action: "offer", god: "Hermes" }),
      P("Irrigation ditch", "reeds", 6, 0.25, [], [["Fiber", 2], ["Mint", 1], ["Feather", 1]], 4, "A channel leading water out to the crops, rushes along its banks.", { action: "drink" }),
      P("Vegetable garden", "field", 5, 0.08, [], [["Garlic", 1], ["Chickpeas", 2], ["Celery", 1]], 4, "A small plot of vegetables in neat rows. Someone's dinner.", { build: [{ k: "garden", w: 9, h: 7 }] }),
      P("Hayfield", "field", 7, 0.1, [], [["Fiber", 3], ["Oats", 2]], 5, "Grass cut and drying in rows for the winter's fodder.", { action: "rest" }),
      P("Orchard", "grove", 7, 0.3, [], [["Plum", 2], ["Olives", 2], ["Wood", 1]], 5, "Rows of fruit trees, young and old together."),
      P("Barn", "clearing", 5, 0.05, [], [["Fiber", 2], ["Oats", 1]], 3, "A storehouse for harvest and tools, its door on a latch.", { cache: { label: "Look in the barn", items: [["Barley", 3], ["Fiber", 3]], text: "Spare sacks and a corner of loose grain." }, build: [{ k: "barn", dy: -1 }] }),
      P("Farmyard", "clearing", 6, 0.05, [["v_pithos", -2, 0, true], ["well", 2, -1, true]], [["Milk", 1], ["Wood", 1]], 3, "An open yard among outbuildings, chickens scratching, a well.", { action: "drink" }),
      "Boundary stones",
      P("Compost heap", "clearing", 4, 0.05, [], [["Mushrooms", 2], ["Fiber", 1]], 3, "A great heap of rotting stalks and dung, steaming gently. Good for the soil."),
      "Abandoned field",
      "Olive grove",
    ],
    special: [
      P("Hamlet square", "clearing", 6, 0.03, [["well", 0, 0, true], ["hearth", 2, 2, true]], [["Bread", 1], ["Cheese", 1]], 2, "A little gathering place of a few houses, with a common hearth that never goes out.", { action: "offer", god: "Hera", build: [{ k: "houses", n: 3 }] }),
      P("Grain field", "field", 8, 0.03, [], [["Wheat", 3], ["Barley", 3]], 6, "A great field of wheat and barley, gold to the edge of sight.", { god: "Demeter", action: "offer" }),
      P("Family tomb", "mound", 5, 0.25, [["graves", 0, 0, true], ["v_cypress", 2, -1]], [["Flowers", 1], ["OldCoin", 1]], 2, "A burial plot marked by cypresses and old stones: a family's dead, still tended.", { god: "Hades", action: "offer", dangers: [beast("eidolon", 0.4, "A shade rises from among the stones.", 1, "night")] }),
      P("Herb garden", "meadow", 5, 0.4, [], [["Sage", 2], ["Mint", 2], ["Parsley", 2], ["Fennel", 1]], 7, "A cultivated plot of healing and cooking herbs, someone's careful work.", { build: [{ k: "garden", w: 9, h: 7, gate: "E" }] }),
      P("Feast hall", "clearing", 6, 0.03, [], [["Bread", 1], ["Wine", 1]], 2, "A long roofed hall on posts where the countryside gathers to feast.", { action: "rest", build: [{ k: "hall", dy: -1 }] }),
      P("Granary", "clearing", 5, 0.03, [["v_pithos", -2, 0, true], ["v_pithos", 0, -1, true], ["v_pithos", 2, 0, true], ["v_sacks", 0, 1, true], ["v_dog", 3, 2]], [["Barley", 2]], 2, "Storage pits and jars of harvested grain, guarded by a sleepy dog.", { cache: { label: "Ask for a share of the grain", items: [["Barley", 4], ["Wheat", 2]], text: "The granary-keeper lets you have a little, for Demeter's sake." }, build: [{ k: "palisade", w: 11, h: 7 }] }),
      P("Shepherd's hut", "field", 6, 0.05, [], [["Wool", 2], ["Milk", 1]], 3, "A small shelter out in the grazing lands, a flock nearby.", { hut: "shepherd" }),
      P("Village well", "clearing", 4, 0.03, [["well", 0, 0, true]], [["Fiber", 1]], 1, "A deep well with a worn stone lip, the water sweet.", { action: "drink" }),
      P("Vineyard", "grove", 7, 0.2, [["vine", -2, 0], ["vine", 0, 1], ["vine", 2, -1]], [["Grapes", 3]], 6, "A hillside planted with vines in good order.", { god: "Dionysus", action: "offer" }),
      P("Farmhouse", "clearing", 6, 0.03, [], [["Milk", 1], ["Wood", 1]], 2, "A family's farmhouse among its outbuildings.", { farm: true }),
      P("Festival ground", "clearing", 7, 0.02, [["altar", 0, -3, true]], [["Flowers", 2], ["Garland", 1]], 3, "An open field trampled by dancing, an altar at one end. The festival leaves its garlands.", { action: "offer", god: "Demeter", build: [{ k: "floor", w: 3, round: true, dy: 2 }] }),
      P("Fish pond", "pool", 5, 0.3, [], [["Chub", 1], ["Fiber", 1]], 3, "A small pond stocked with fish, a net drying on a frame beside it."),
    ],
  },
  // 4. Techne: Mineral Hills
  4: {
    mundane: [
      "Stone outcrop",
      P("Mine tailings", "scree", 6, 0.35, [], [["Stone", 2], ["Copper", 1], ["Ochre", 1]], 5, "Heaps of excavated rubble, picked over, though not well."),
      P("Prospector's camp", "clearing", 5, 0.1, [["pl_Tent", 0, 0, true], ["pl_Campfire", 2, 1]], [["Stone", 2], ["Copper", 1]], 3, "A cold campfire and a tent near the likely-looking rock. No sign of the prospector.", { cache: { label: "Search the tent", items: [["Torch", 2], ["Copper", 2], ["Bread", 1]], text: "Supplies, and a little bag of green ore." } }),
      P("Volcanic field", "rocks", 7, 0.3, [], [["Obsidian", 2], ["Sulphur", 1], ["Stone", 2]], 5, "Hardened lava broken into black plates, minerals crusted at the surface.", { dangers: [hazard("enter", 0.2, 8, "The black rock is razor-sharp: you cut your feet.", "sharp rock")] }),
      P("Tool shed", "clearing", 4, 0.1, [["wildhut", 0, 0, true]], [["Stone", 1]], 2, "A little shed of mining tools, left unlocked.", { cache: { label: "Look in the shed", items: [["Torch", 2], ["Wood", 2], ["Copper", 1]], text: "Picks, wedges, and a few things worth taking." } }),
      P("Sluice", "reeds", 6, 0.15, [], [["GoldDust", 1], ["Clay", 2], ["Stone", 1]], 3, "A wooden channel where water washes gravel to sort the heavy stones from the light.", { action: "drink" }),
      P("Digging site", "scree", 5, 0.3, [["hole", 0, 0]], [["Copper", 1], ["Clay", 2], ["Fossil", 1]], 4, "An active dig, tools left in the trench, the earth turned fresh."),
      P("Stone pile", "rocks", 4, 0.5, [], [["Stone", 3]], 4, "Collected rocks heaped up, waiting to be carted away."),
      P("Worker's hut", "clearing", 5, 0.1, [], [["Bread", 1], ["Wood", 1]], 2, "A rough hut where the miners sleep.", { hut: "charcoal" }),
      P("Access road", "clearing", 7, 0.06, [], [["Stone", 2], ["Copper", 1]], 3, "A track cut through the hills for carts of ore, the ruts deep."),
      P("Sulfur deposit", "rocks", 5, 0.25, [], [["Sulphur", 2], ["Stone", 1]], 4, "Yellow crusts on the rock and a sharp, rotten smell.", { dangers: [hazard("gather", 0.25, 6, "The fumes catch in your throat and make your head swim.", "fumes")] }),
      "Ore seam",
      "Scree slope",
    ],
    special: [
      P("Hidden forge", "rocks", 5, 0.2, [["pl_Forge", 0, 0, true]], [["Copper", 1], ["Arrowhead", 2]], 3, "A secluded workshop, its hearth still warm. Whoever works here is away.", { god: "Hephaestus", action: "offer", cache: { label: "Search the smith's bench", items: [["Arrowhead", 3], ["Copper", 2], ["Knife", 1]], text: "Half-finished work and a good knife." } }),
      P("Copper mine", "rocks", 6, 0.35, [["cavemouth", 0, 0, true]], [["Copper", 2], ["Ochre", 1]], 5, "A working excavation, green ore visible in the walls.", { cache: { label: "Work the open seam", items: [["Copper", 4]], text: "You hack out the richest ore." }, dangers: [hazard("search", 0.25, 12, "The roof of the cutting gives way!", "a rockfall")] }),
      P("Mine entrance", "rocks", 5, 0.3, [["cavemouth", 0, 0, true]], [["Torch", 1], ["Copper", 1]], 2, "A large shaft descending into the hillside, timbered and dark."),
      P("Bronze workshop", "clearing", 6, 0.08, [["pl_Forge", -2, 0, true], ["pl_Kiln", 2, 0, true], ["wildhut", 0, -3, true]], [["Copper", 1], ["Arrowhead", 2]], 3, "A foundry with several forges, the ground littered with slag.", { god: "Hephaestus", action: "offer", build: [{ k: "floor", w: 3 }] }),
      P("Gem pocket", "rocks", 4, 0.3, [], [["RockCrystal", 1], ["Amber", 1]], 3, "A small cave lined with glittering stones.", { cache: { label: "Pry out the crystals", items: [["RockCrystal", 2]], text: "Clear crystal, sharp as ice." } }),
      P("Deep shaft", "rocks", 5, 0.3, [["hole", 0, 0]], [["NativeSilver", 1], ["Copper", 1]], 2, "An ancient mine sunk deep, its best ores never reached.", { cache: { label: "Climb down to the old face", items: [["NativeSilver", 1], ["Electrum", 1], ["Copper", 2]], text: "At the bottom, a seam no one finished." }, dangers: [hazard("search", 0.4, 14, "A rung gives way and you fall!", "a fall")] }),
      P("Clay beds", "pool", 6, 0.2, [], [["Clay", 4]], 6, "Deposits of fine potter's clay, grey and smooth as cream.", { god: "Hephaestus" }),
      P("Marble quarry", "rocks", 7, 0.35, [["columns", 0, 0, true]], [["Marble", 1], ["Stone", 3]], 5, "A man-carved cliff of white stone, a half-cut column still in it.", { cache: { label: "Take a cut block", items: [["Marble", 2]], text: "A good block, already squared." } }),
      P("Charcoal burners", "grove", 7, 0.25, [], [["Wood", 3], ["Torch", 1]], 4, "Coppiced woodland kept for the smiths' fuel, smoke rising from a clamp.", { hut: "charcoal" }),
      P("Volcanic vent", "rocks", 5, 0.25, [], [["Sulphur", 2], ["Obsidian", 1]], 4, "A fissure breathing hot, mineral-laden vapor. Smiths prize what grows on its lips.", { god: "Hephaestus", action: "offer", dangers: [hazard("enter", 0.25, 10, "A gust of scalding vapor bursts from the vent!", "scalding vapor")] }),
      P("Abandoned mine", "rocks", 6, 0.3, [["cavemouth", 0, 0, true], ["lmbones", 2, 1]], [["Copper", 1], ["Torch", 1]], 3, "An old working site, long left, with things still in it.", { cache: { label: "Search the old galleries", items: [["Copper", 2], ["OldCoin", 2], ["Lead", 1]], text: "Forgotten ore, and the purse of a miner who never came up." }, dangers: [beast("bat", 0.6, "A cloud of bats bursts out of the dark at you!", 3, undefined, "search")] }),
      P("Crystal caves", "rocks", 6, 0.3, [["cavemouth", 0, 0, true]], [["RockCrystal", 1], ["Stone", 1]], 3, "Natural formations of crystal that ring faintly when the wind blows.", { action: "scry", god: "Apollo" }),
    ],
  },
  // 5. Metis: Marshy Swamps
  5: {
    mundane: [
      "Reed bed",
      P("Mudflat", "beach", 6, 0.05, [], [["Eel", 1], ["Feather", 2]], 4, "Exposed wet mud at the water's edge, printed with birds' feet.", { dangers: [hazard("gather", 0.2, 6, "You sink to the knee, and lose a sandal for a while.", "the mud")] }),
      "Still pool",
      "Willow stand",
      P("Bog path", "reeds", 7, 0.3, [], [["Fiber", 2], ["Feather", 1]], 3, "A narrow, uncertain track through soft ground. Someone has laid branches across the worst of it.", { dangers: [hazard("enter", 0.2, 8, "The path gives way and you go in to the waist.", "the bog")] }),
      P("Frog pond", "pool", 5, 0.4, [], [["Fiber", 2], ["Lily", 1]], 4, "Shallow water deafening with frogs."),
      P("Peat cutting", "field", 5, 0.1, [], [["Wood", 2], ["Fiber", 1]], 4, "Dark earth cut out in blocks for fuel and stacked to dry.", { action: "dig" }),
      P("Mist hollow", "pool", 6, 0.3, [], [["Mushrooms", 2], ["WillowBark", 1]], 3, "Low ground where the fog collects at dawn and dusk. Sound dies here.", { god: "Hecate", dangers: [beast("eidolon", 0.4, "A figure stands in the mist, and then it doesn't.", 1, "night")] }),
      P("Heron stand", "reeds", 6, 0.35, [], [["Feather", 3]], 4, "Shallows where the herons stand like grey priests."),
      P("Floating island", "reeds", 6, 0.4, [], [["Fiber", 2], ["Nest", 1]], 4, "A tussock of reeds drifting on open water, a nest on top."),
      P("Eel run", "reeds", 6, 0.3, [], [["Eel", 2], ["Fiber", 1]], 4, "A dark channel between deep pools where eels slide by."),
    ],
    special: [
      P("Will-o'-wisp marsh", "reeds", 8, 0.35, [], [["Fiber", 2], ["Feather", 1]], 3, "A wetland where strange lights move at night and lead travelers astray.", { god: "Hecate", dangers: [hazard("enter", 0.4, 10, "You follow a light, and wade into deep water before you know it.", "the marsh lights")] }),
      P("Hidden channel", "reeds", 7, 0.5, [["boat", 2, 1, true]], [["Fiber", 2]], 3, "A waterway concealed by reeds, navigable only to those who know it.", { cache: { label: "Search the hidden boat", items: [["Wine", 1], ["OldCoin", 2]], text: "Someone's private stores." } }),
      P("Sunken ruin", "ruin", 7, 0.5, [["columns", 0, 0, true]], [["OldCoin", 1], ["Fibula", 1], ["Stone", 2]], 4, "An ancient building half-swallowed by the swamp, columns leaning in the water.", { cache: { label: "Search the drowned room", items: [["OldCoin", 3], ["Figurine", 1]], text: "Under the black water, an offering no one collected." }, dangers: [hazard("search", 0.3, 8, "Leeches, everywhere.", "leeches")], build: [{ k: "ruins", n: 3, w: 5, ruin: 0.4, water: true }] }),
      P("Witch's hut", "thicket", 6, 0.3, [], [["Henbane", 1], ["Hemlock", 1], ["Mandrake", 1]], 3, "An isolated dwelling of someone who prefers not to be found. Herbs hang from the eaves.", { hut: "rootcutter", god: "Hecate" }),
      P("Quicksand flat", "beach", 6, 0.03, [], [["Fiber", 1]], 2, "Ground that looks firm, and isn't.", { dangers: [hazard("enter", 0.5, 14, "The ground swallows you to the chest! You claw your way out.", "quicksand")] }),
      P("Crocodile pool", "pool", 6, 0.3, [["lmbones", 3, 1]], [["Hide", 1]], 2, "Deep dark water. Something long lies just beneath the surface.", { dangers: [hazard("gather", 0.5, 16, "Jaws close on your leg from the water!", "something in the water")] }),
      P("Fog maze", "reeds", 8, 0.4, [], [["Fiber", 2], ["Feather", 1]], 3, "Wetland where the mist makes every direction the same.", { dangers: [hazard("enter", 0.3, 6, "You walk in circles for an hour before you find your own tracks.", "the fog")] }),
      P("Oracle spring", "pool", 5, 0.3, [], [["Fiber", 1], ["Narcissus", 1]], 2, "Dark water that reflects something other than the sky.", { action: "scry", god: "Hecate" }),
      P("Smuggler's cache", "reeds", 6, 0.4, [], [["Fiber", 2]], 2, "A hidden patch of dry ground among the reeds, used to store goods away from scrutiny.", { cache: { label: "Dig up the cache", items: [["WineAmphora", 1], ["Salt", 2], ["OldCoin", 3]], text: "Wine, salt and silver, wrapped in oiled hides." } }),
      P("Serpent fen", "reeds", 7, 0.4, [], [["Fiber", 2], ["Squill", 1]], 3, "A dense marsh thick with water snakes.", { dangers: [hazard("gather", 0.35, 10, "A snake strikes from the reeds!", "a snakebite")] }),
      P("Poison garden", "meadow", 5, 0.4, [], [["Hemlock", 2], ["Hellebore", 1], ["Henbane", 1]], 5, "A dry patch in the marsh where poisonous plants grow in profusion.", { god: "Hecate", dangers: [hazard("gather", 0.2, 6, "Your hands go numb from the sap.", "poison sap")] }),
      P("Crossroads pool", "pool", 5, 0.3, [], [["Fiber", 1], ["WillowBark", 1]], 2, "Where two channels meet, and the water runs both ways at once.", { god: "Hecate", action: "offer" }),
    ],
  },
  // 7. Logos: Coastal Waters
  7: {
    mundane: [
      P("Natural harbor", "beach", 7, 0.05, [["boat", 2, 2, true]], [["SeaFennel", 2], ["Fiber", 2]], 4, "A sheltered cove where a boat could lie safe from any wind."),
      P("River mouth", "reeds", 7, 0.3, [], [["Mullet", 1], ["Fiber", 2], ["Feather", 1]], 4, "Where a river meets the sea, fresh water and salt mixing brown and blue.", { action: "drink" }),
      P("Coastal road", "beach", 7, 0.05, [["herm", 0, 0, true]], [["Saltbush", 2], ["SeaFennel", 1]], 3, "A path along the shore, a herm at the turning.", { action: "offer", god: "Hermes" }),
      P("Fishing village", "beach", 7, 0.05, [["boat", -2, 2, true]], [["Sardine", 2], ["Fiber", 2]], 4, "A few huts above the beach, nets drying, boats drawn up.", { hut: "fisher" }),
      P("Pier", "beach", 5, 0.05, [["boat", 2, 1, true]], [["Fiber", 2], ["Sardine", 1]], 3, "A wooden pier running out into the water, weathered grey.", { build: [{ k: "pier", w: 8 }] }),
      P("Breakwater", "rocks", 6, 0.35, [], [["Stone", 2], ["Murex", 1]], 4, "A barrier of heaped rocks keeping off the waves.", { dangers: [hazard("enter", 0.15, 8, "A wave breaks over the rocks and knocks you down.", "the sea")] }),
      P("Cargo beach", "beach", 6, 0.05, [], [["Amphora", 1], ["Fiber", 2]], 3, "A shore used for loading goods, littered with broken jars.", { cache: { label: "Search the broken cargo", items: [["OliveOil", 1], ["Wine", 1]], text: "A few jars survived the unloading." } }),
      P("Ship mooring", "beach", 6, 0.05, [["boat", 0, 2, true]], [["Fiber", 2]], 2, "Stones set for mooring lines, worn by ropes."),
      P("Coastal watch", "rocks", 5, 0.2, [["tower", 0, 0, true]], [["Arrow", 2], ["Feather", 1]], 3, "A lookout post over the sea, its fire-basket cold.", { action: "lookout" }),
      P("Trade route", "beach", 7, 0.05, [], [["Amphora", 1], ["OldCoin", 1]], 3, "A stretch of coast where merchant ships pass close; things wash up.", { action: "lookout" }),
      P("Port approach", "beach", 7, 0.05, [["stele", 0, 0, true]], [["SeaFennel", 1], ["Fiber", 1]], 2, "The channel into a harbor, marked with a stone for ships."),
      "Tide pools",
      "Driftwood beach",
      "Headland",
    ],
    special: [
      P("Harbor", "beach", 8, 0.04, [["boat", -2, 2, true], ["boat", 2, 3, true]], [["Sardine", 2], ["Amphora", 1]], 4, "A protected anchorage, ships drawn up on the shingle.", { hut: "fisher" }),
      P("Fishing pier", "beach", 6, 0.05, [["boat", 2, 2, true]], [["Sardine", 2], ["Bream", 1]], 4, "A long dock for catching fish, the boards silver with scales.", { build: [{ k: "pier", w: 7 }] }),
      P("Sea wall", "rocks", 7, 0.4, [], [["Stone", 3]], 4, "A fortified stone barrier against the waves, ancient and massive.", { build: [{ k: "wall", w: 15, ruin: 0.08 }] }),
      P("Lighthouse point", "rocks", 6, 0.2, [["tower", 0, -1, true]], [["Wood", 2], ["OliveOil", 1]], 3, "A coastal beacon tower, its fire laid ready.", { action: "lookout", god: "Poseidon" }),
      P("Naval docks", "beach", 7, 0.04, [["boat", -3, 2, true], ["spears", 2, 0]], [["Arrow", 2], ["Fiber", 2]], 4, "Moorings and sheds made for warships, a few spears in a rack.", { cache: { label: "Search the ship-sheds", items: [["Arrow", 6], ["Fibula", 1]], text: "Stores the navy forgot." }, build: [{ k: "pier", w: 7 }] }),
      P("Trading wharf", "beach", 7, 0.04, [["v_amphorae", 0, 0, true]], [["Amphora", 1], ["OliveOil", 1]], 3, "A commercial wharf, jars stacked waiting for a ship.", { cache: { label: "Take a broken-sealed jar", items: [["WineAmphora", 1]], text: "Its seal is cracked: no merchant will sell it now." }, build: [{ k: "pier", w: 6 }] }),
      P("Ferry crossing", "beach", 6, 0.04, [["boat", 0, 2, true]], [["Fiber", 1]], 2, "A regular boat passage point, the ferryman's bell on a post.", { god: "Hermes", action: "offer" }),
      P("Customs station", "clearing", 5, 0.04, [["cottage2", 0, -2, true], ["stele", 2, 1, true]], [["OldCoin", 1], ["Fiber", 1]], 2, "An inspection post for incoming ships, a stone listing the dues.", { cache: { label: "Search the customs house", items: [["OldCoin", 3], ["Salt", 2]], text: "Confiscated goods and a little silver." }, build: [{ k: "floor", w: 2 }] }),
      P("Shipyard", "beach", 7, 0.05, [["wreck", 0, 0, true], ["v_woodpile", 3, 1]], [["Wood", 4], ["Fiber", 2]], 5, "A place where ships are built and mended, a hull on the stocks.", { god: "Athena", action: "offer" }),
      P("Salt works", "beach", 7, 0.03, [], [["Salt", 3]], 6, "Shallow pans where seawater dries to white crusts of salt.", { build: [{ k: "pans" }] }),
      P("Coastal fort", "ruin", 7, 0.55, [], [["Arrow", 3], ["Arrowhead", 1]], 4, "A defensive position overlooking the sea, its walls half-manned.", { action: "lookout", cache: { label: "Search the fort's stores", items: [["Arrow", 8], ["Bread", 2]], text: "The garrison's rations and arrows." }, build: [{ k: "fort", w: 11, h: 9, ruin: 0.2, tower: true }] }),
      P("Message station", "rocks", 5, 0.2, [["tower", 0, 0, true]], [["Wood", 2]], 2, "A signal post for talking to ships with fire and smoke.", { action: "lookout", god: "Hermes" }),
    ],
  },
  // 8. Ourania: Desolate Desert
  8: {
    mundane: [
      P("Sand dune", "beach", 7, 0.02, [], [["Fossil", 1]], 2, "A great hill of shifting sand, rippled by the wind.", { dangers: [hazard("enter", 0.15, 8, "A sandstorm sweeps over the dune and scours you.", "a sandstorm")] }),
      P("Rocky outcrop", "rocks", 5, 0.3, [], [["Stone", 2], ["Ochre", 1]], 3, "Exposed stone rising from the desert floor, the only shade for miles.", { action: "rest" }),
      "Dry wadi",
      P("Salt flat", "beach", 7, 0.02, [], [["Salt", 2]], 4, "A white hardpan where water once was. The glare hurts your eyes."),
      P("Scrub patch", "thicket", 6, 0.3, [], [["Thistle", 2], ["Capers", 2]], 4, "Sparse, tough plants holding on in the sand."),
      P("Wind-carved rock", "rocks", 5, 0.25, [["statue", 0, 0, true]], [["Stone", 2]], 2, "Stone shaped by the sand into a figure that is almost a woman, almost a god."),
      P("Camel track", "beach", 7, 0.02, [["lmbones", 2, 1]], [["Hide", 1], ["OldCoin", 1]], 3, "A path worn by travelers and their beasts, marked with dung and old bones."),
      P("Sand bowl", "beach", 6, 0.02, [], [["Fossil", 1], ["Stone", 1]], 2, "A hollow scooped out by the wind, sheltered and silent.", { action: "rest" }),
      P("Thorny thicket", "thicket", 5, 0.5, [], [["Thistle", 2], ["Capers", 1]], 3, "A dense cluster of spined desert plants.", { dangers: [hazard("gather", 0.3, 6, "Spines in your hands, your arms, your everything.", "thorns")] }),
      P("Gravel plain", "scree", 7, 0.2, [], [["Stone", 2], ["Arrowhead", 1]], 3, "Flat ground covered in small stones, hot underfoot."),
      P("Desert pavement", "clearing", 7, 0.05, [], [["Stone", 2], ["Fossil", 1]], 3, "A hard surface of rocks fitted tight together by the wind, like a floor no one laid."),
      "Sun-bleached bones",
    ],
    special: [
      P("Star mesa", "rocks", 6, 0.2, [], [["Stone", 1]], 2, "A flat-topped height, good for reading the stars at night.", { action: "lookout", god: "Apollo" }),
      "Oasis",
      P("Mirage point", "beach", 7, 0.02, [], [["Fossil", 1]], 2, "The heat here makes a lake shimmer that is never there.", { dangers: [hazard("enter", 0.3, 8, "You walk toward water that isn't, and the sun takes its due.", "the heat")] }),
      P("Navigation stone", "clearing", 5, 0.03, [["stele", 0, 0, true]], [["OldCoin", 1]], 2, "A great carved marker for travelers, pointing the ways.", { action: "lookout", god: "Hermes" }),
      P("Sand oracle", "beach", 6, 0.03, [["tripod", 0, 0, true]], [["Fossil", 1]], 2, "A place where the wind writes patterns in the sand, and some read prophecy in them.", { action: "scry", god: "Apollo" }),
      "Hermit's cave",
      P("Desert spring", "pool", 5, 0.1, [["palm", 2, -1, true]], [["Salt", 1], ["Fiber", 1]], 2, "A rare permanent spring in the waste, rich with minerals.", { action: "drink" }),
      P("Riddle rock", "rocks", 6, 0.25, [["statue", 0, 0, true], ["lmbones", 2, 1]], [["OldCoin", 1], ["Arrowhead", 1]], 3, "A rock formation known for testing travelers, and sometimes worse.", { dangers: [monster("sphinx", 0.5, "On the rock, something with a woman's face and a lion's body opens its eyes.")] }),
      P("Buried city", "ruin", 8, 0.45, [["columns", -2, -1, true], ["columns", 2, -2, true]], [["OldCoin", 2], ["Figurine", 1]], 4, "An abandoned city half-buried in sand, its streets full of dunes.", { cache: { label: "Dig in the buried house", items: [["GoldDust", 1], ["Figurine", 1], ["OldCoin", 3]], text: "Beneath the sand, a household's treasures." }, dangers: [beast("scorpion", 0.6, "Scorpions in the rubble!", 3, undefined, "search")], build: [{ k: "ruins", n: 5, w: 7, ruin: 0.45 }] }),
      "Crystal caves",
      P("Wind canyon", "rocks", 7, 0.35, [], [["Feather", 2], ["Stone", 1]], 3, "A narrow gorge with a constant howling wind.", { dangers: [monster("stymphalian", 0.4, "Bronze-feathered birds ride the wind down the canyon at you.")] }),
      P("Cairn trail", "clearing", 7, 0.05, [["cairn", -2, 0, true], ["cairn", 2, -1, true]], [["OldCoin", 1], ["Stone", 1]], 2, "An ancient path marked with piles of stones.", { action: "offer", god: "Hermes" }),
    ],
  },
  // 9. Pneuma: Sacred Mountains
  9: {
    mundane: [
      P("High meadow", "meadow", 7, 0.3, [], [["Flowers", 2], ["MountainTea", 1]], 4, "Open ground above the trees, where silence carries far.", { action: "rest" }),
      P("Rocky ledge", "rocks", 5, 0.2, [], [["Stone", 2], ["Feather", 1]], 3, "An exposed shelf of stone with a wide view below.", { action: "lookout" }),
      "Mountain spring",
      P("Hermit's path", "clearing", 7, 0.05, [], [["MountainTea", 1], ["Sage", 1]], 2, "A narrow trail worn by solitary feet over many years."),
      P("Cave mouth", "rocks", 5, 0.25, [["cavemouth", 0, 0, true]], [["Mushrooms", 1], ["Torch", 1]], 2, "An opening in the rock face. Cold air breathes out of it.", { dangers: [beast("bat", 0.4, "Bats pour out of the cave mouth.", 3, "night")] }),
      P("Summit approach", "scree", 7, 0.3, [], [["Stone", 2], ["Feather", 1]], 3, "The last stretch of the climb before open sky.", { action: "lookout" }),
      P("Cloud hollow", "pool", 6, 0.2, [], [["MountainTea", 1], ["Mushrooms", 1]], 3, "A dip between peaks where the clouds settle and lie.", { god: "Hecate" }),
      P("Standing stone", "clearing", 5, 0.05, [["stele", 0, 0, true]], [["Stone", 1]], 1, "An upright stone of no known age, marking a threshold.", { god: "Hermes", action: "offer" }),
      P("Dry watercourse", "scree", 7, 0.2, [], [["Stone", 2], ["Fossil", 1]], 3, "An old channel cut when the mountain ran with snowmelt.", { action: "dig" }),
      "Eagle crag",
      "Shrine stones",
    ],
    special: [
      P("Oracle cave", "rocks", 6, 0.25, [["cavemouth", 0, 0, true], ["tripod", 2, 1, true]], [["Laurel", 1]], 2, "A deep fissure where vapors rise, and visions come.", { action: "scry", god: "Apollo" }),
      P("Sky shrine", "clearing", 5, 0.05, [["altar", 0, 0, true]], [["Feather", 2]], 2, "An open-air altar at a dizzying height, far above any village.", { action: "offer", god: "Zeus", build: [{ k: "floor", w: 2, round: true }] }),
      P("Thin place", "rocks", 6, 0.2, [], [["Asphodel", 1], ["Feather", 1]], 2, "An exposed ridge where the boundary between worlds is gossamer.", { action: "scry", god: "Hermes", dangers: [beast("eidolon", 0.5, "A shade steps through, as if through a door.", 1, "night")] }),
      P("Hermit's dwelling", "clearing", 5, 0.08, [], [["MountainTea", 1]], 2, "A remote shelter of someone who has withdrawn from mortal life.", { hut: "hermit" }),
      P("Ancestor rock", "rocks", 6, 0.25, [["cairn", 0, 0, true]], [["OldCoin", 1], ["Figurine", 1]], 3, "A cliff face covered in offerings to the long dead.", { action: "offer", god: "Hades" }),
      P("Storm seat", "rocks", 6, 0.3, [], [["Thunderstone", 1], ["Stone", 2]], 2, "A high formation where weather arrives first and hardest.", { god: "Zeus", action: "lookout", dangers: [hazard("enter", 0.5, 16, "Lightning strikes the seat of the storm, and you beside it!", "lightning", true)] }),
      P("Sacred spring", "pool", 5, 0.3, [], [["Laurel", 1], ["MountainTea", 1]], 3, "Water rising high on the mountain, said to carry prophecy.", { action: "drink", god: "Apollo" }),
      P("Ghost road", "clearing", 7, 0.05, [["stele", -2, 0], ["stele", 2, 0]], [["Asphodel", 1]], 2, "A high path used only by the dead, they say.", { god: "Hades", dangers: [beast("eidolon", 0.7, "The dead are walking their road tonight, and you are on it.", 2, "night")] }),
      P("Meditation circle", "clearing", 5, 0.05, [["cairn", -2, 0, true], ["cairn", 2, 0, true], ["cairn", 0, -2, true]], [["Sage", 1]], 2, "A ring of stones worn smooth by generations of ritual.", { action: "rest", god: "Apollo" }),
      P("Whispering peak", "rocks", 6, 0.25, [], [["Feather", 2]], 2, "A summit where the wind through the rocks sounds almost like speech.", { action: "scry", god: "Hermes" }),
      P("Abandoned sanctuary", "ruin", 7, 0.5, [["statue", 0, -1, true]], [["OldCoin", 2], ["Figurine", 1]], 4, "A ruined temple whose god has not forgotten it.", { action: "offer", god: "Athena", cache: { label: "Search the cella", items: [["Figurine", 1], ["GoldDust", 1], ["OldCoin", 2]], text: "Votives left on a broken altar." }, build: [{ k: "temple", w: 11, h: 7, ruin: 0.35 }] }),
      P("Spirit crossing", "clearing", 6, 0.05, [], [["Asphodel", 2]], 2, "A high pass where the scent of asphodel sometimes reaches the living.", { god: "Hades", action: "offer" }),
    ],
  },
  // 10. Aiolos: Windswept Plains
  10: {
    mundane: [
      P("Grass sea", "field", 8, 0.06, [], [["Fiber", 3], ["Oats", 1]], 4, "Endless grass bending under the wind like the sea."),
      P("Rolling hill", "meadow", 7, 0.15, [], [["Flowers", 2], ["Feather", 1]], 3, "A gentle rise in the flat land. From the top you can see a long way.", { action: "lookout" }),
      P("Prairie path", "clearing", 7, 0.04, [], [["Feather", 1], ["Fiber", 1]], 2, "A track worn through the grass by travelers and herds."),
      "Lone oak",
      "Wild herd grounds",
      P("Wildflower field", "meadow", 7, 0.5, [], [["Flowers", 3], ["Poppy", 1]], 5, "A sea of wildflowers rippling in the wind."),
      P("Stream crossing", "pool", 5, 0.2, [], [["Fiber", 2], ["Chub", 1]], 3, "A shallow ford over a plains stream.", { action: "drink" }),
      P("Rock pile", "rocks", 4, 0.4, [], [["Stone", 2], ["Arrowhead", 1]], 2, "Marker stones left by those who came before.", { god: "Hermes", action: "offer" }),
      P("Waymark crossroads", "clearing", 5, 0.03, [["herm", 0, 0, true]], [["OldCoin", 1]], 1, "Two tracks crossing in the open, a herm between them. The air feels charged.", { action: "offer", god: "Hecate" }),
      P("Tall grass", "field", 7, 0.15, [], [["Fiber", 3]], 4, "Grass higher than your head. Anything could be in it.", { dangers: [monster("lion", 0.2, "The grass parts: a lion was lying in it.")] }),
      P("Wind shadow", "clearing", 5, 0.05, [["cyboulder", 0, 0, true]], [["Fiber", 1]], 2, "A sheltered spot behind a great rock, out of the endless wind.", { action: "rest" }),
      "Burial mound",
    ],
    special: [
      P("Signal hill", "rocks", 6, 0.15, [["pl_Campfire", 0, 0]], [["Wood", 2]], 2, "A height prepared for signal fires, wood stacked ready.", { action: "lookout" }),
      P("Relay station", "clearing", 5, 0.04, [["wildhut", 0, 0, true]], [["Bread", 1]], 2, "A messengers' rest point on a long road.", { action: "rest", god: "Hermes" }),
      P("Wind gap", "rocks", 6, 0.3, [], [["Feather", 2]], 2, "A natural pass where the wind never stops.", { action: "lookout" }),
      P("Racing track", "field", 8, 0.02, [["stele", -10, 0, true], ["stele", 10, 0, true]], [["Garland", 1]], 1, "A long straight course worn into the plain, turning posts at either end.", { god: "Hermes", action: "offer", build: [{ k: "track", w: 24, h: 8 }] }),
      P("Horse meadow", "field", 8, 0.04, [], [["Oats", 2], ["Hide", 1]], 3, "Grazing land where horse herds run.", { hut: "horsebreeder", god: "Poseidon" }),
      P("Falcon mound", "mound", 5, 0.25, [["nest", 0, -1]], [["Feather", 3]], 3, "Raised ground where hawks hunt the grass below.", { action: "lookout" }),
      P("Nomad camp", "clearing", 6, 0.04, [["pl_Tent", -2, 0, true], ["pl_Tent", 2, 1, true], ["pl_Campfire", 0, 2]], [["Milk", 1], ["Hide", 1]], 3, "A seasonal camp of a wandering people, tents struck and gone for now, the fire still warm.", { action: "rest" }),
      P("Winnowing ground", "clearing", 6, 0.03, [["v_threshing", -4, 0], ["v_threshing", 4, 0]], [["Barley", 2], ["Fiber", 2]], 4, "Threshing floors set where the wind never fails, chaff blowing like snow.", { god: "Demeter", build: [{ k: "floor", w: 2, round: true, dx: -4 }, { k: "floor", w: 2, round: true, dx: 4 }] }),
      P("Migration path", "field", 8, 0.04, [], [["Hide", 1], ["Antler", 1]], 3, "A route the herds follow season after season, the ground trodden hard.", { dangers: [hazard("enter", 0.3, 12, "The herd comes through, and you are in the way!", "a stampede")] }),
      P("Open steppe", "field", 8, 0.03, [], [["Fiber", 2]], 2, "Grassland in every direction to the edge of the world.", { action: "lookout" }),
      P("Caravan route", "clearing", 8, 0.03, [["lmbones", 3, 1]], [["OldCoin", 1], ["Salt", 1]], 3, "A trade path worn deep into the earth by many feet.", { cache: { label: "Search a lost bale", items: [["Salt", 2], ["Cloth", 1]], text: "A bale fallen from some long-gone caravan." } }),
      P("Messenger shrine", "clearing", 5, 0.03, [["herm", 0, 0, true]], [["OldCoin", 1]], 2, "A small roadside altar where travelers leave offerings to Hermes.", { action: "offer", god: "Hermes" }),
    ],
  },
  // 11. Thymos: Rugged Badlands
  11: {
    mundane: [
      "Gully",
      "Scree slope",
      P("Cracked flat", "clearing", 7, 0.05, [], [["Stone", 1], ["Clay", 1]], 2, "Sun-baked ground split into jagged plates."),
      P("Lava field", "rocks", 7, 0.35, [], [["Obsidian", 2], ["Stone", 2]], 4, "Cooled lava, broken and treacherous.", { dangers: [hazard("enter", 0.2, 8, "You slip on the glassy rock and cut yourself.", "sharp rock")] }),
      "Thorn thicket",
      P("Dry wash", "scree", 7, 0.2, [], [["Stone", 2], ["Clay", 1]], 3, "A stone-floored channel that runs with water only in storms.", { action: "dig", dangers: [hazard("enter", 0.5, 16, "A flash flood comes roaring down the wash!", "a flash flood", true)] }),
      P("Dust bowl", "clearing", 6, 0.03, [], [["Stone", 1]], 2, "A hollow where the wind has stripped away all the soil."),
      P("Broken ridge", "rocks", 7, 0.4, [], [["Stone", 2], ["Ochre", 1]], 3, "Jagged high ground with no clear way across.", { action: "lookout" }),
      P("Ash plain", "clearing", 7, 0.04, [], [["Sulphur", 1], ["Stone", 1]], 3, "Grey ground blanketed in old volcanic ash. Your footprints are the only marks."),
      P("Ambush gully", "rocks", 6, 0.35, [["spears", 2, 0]], [["Arrowhead", 2], ["Arrow", 1]], 3, "A narrow defile between high walls. Someone has fought here before.", { dangers: [beast("jackal", 0.4, "Jackals were lying up in the gully.", 3)] }),
      P("Carrion ground", "clearing", 7, 0.05, [["lmbones", 0, 0], ["lmbones", 3, 2], ["lmbones", -2, 1]], [["Tusk", 1], ["Horn", 1], ["Hide", 1]], 4, "Open ground where the predators bring their kills.", { dangers: [monster("lion", 0.3, "The lion that eats here comes back for its supper.")] }),
    ],
    special: [
      "Old battlefield",
      P("Bandit stronghold", "ruin", 7, 0.55, [["pl_Campfire", 0, 1], ["pl_Tent", -3, -1, true], ["spears", 2, -1]], [["Arrow", 3], ["OldCoin", 1]], 4, "A fortified position in broken ground, built for raiding.", { cache: { label: "Search the bandits' hoard", items: [["OldCoin", 5], ["Fibula", 1], ["WineAmphora", 1]], text: "Everything they took from everyone." }, dangers: [monster("skeleton", 0.5, "The last bandit here never left. His bones get up.", undefined, "search")], build: [{ k: "palisade", w: 13, h: 9, ruin: 0.1 }] }),
      P("War shrine", "clearing", 5, 0.05, [["altar", 0, 0, true], ["spears", 2, 1]], [["Arrowhead", 2]], 3, "A rough altar to Ares raised after some great fight.", { action: "offer", god: "Ares" }),
      P("Bone yard", "clearing", 7, 0.05, [["lmbones", 0, 0], ["lmbones", -3, 2], ["lmbones", 3, -1], ["lmbones", 1, 3]], [["Horn", 1], ["Tusk", 1], ["Arrowhead", 1]], 5, "Open ground thick with bones, of beasts and perhaps of men.", { dangers: [beast("eidolon", 0.5, "Among the bones, a shade sits up.", 2, "night")] }),
      P("Ambush pass", "rocks", 7, 0.4, [], [["Arrowhead", 2], ["Stone", 2]], 3, "A narrow pass with high ground on both sides. A good place to die.", { dangers: [hazard("enter", 0.3, 10, "Rocks come down from the heights: whoever set them is long gone, but the trap still works.", "a rockfall")] }),
      P("Smoking crater", "rocks", 6, 0.3, [], [["Sulphur", 2], ["Obsidian", 1]], 4, "A crater still warm underfoot, smoke rising from cracks.", { god: "Hephaestus", action: "offer", dangers: [hazard("enter", 0.3, 10, "The ground gives under you into a hot pocket!", "the crater's heat")] }),
      P("Mercenary camp", "clearing", 6, 0.05, [["pl_Tent", -2, 0, true], ["pl_Campfire", 1, 1], ["spears", 3, -1]], [["Arrow", 3], ["Bread", 1]], 3, "A semi-permanent camp of fighters between wars. Empty today.", { cache: { label: "Search the tents", items: [["Arrow", 6], ["Knife", 1], ["OldCoin", 2]], text: "Soldiers leave things behind." } }),
      P("Trophy tree", "clearing", 5, 0.05, [["bigoak", 0, 0, true], ["spears", 2, 1]], [["Arrowhead", 2], ["Fibula", 1]], 3, "An old tree hung with weapons, armor and the remnants of enemies.", { action: "offer", god: "Ares" }),
      P("Obsidian field", "rocks", 7, 0.35, [], [["Obsidian", 3]], 5, "Sharp black volcanic glass covering the ground.", { dangers: [hazard("enter", 0.4, 10, "The black glass cuts through your sandals.", "black glass")] }),
      P("Predator territory", "rocks", 7, 0.3, [["lmbones", 0, 0], ["den", 3, 1, true]], [["Tusk", 1], ["Hide", 1]], 3, "Broken ground claimed by lions, or something worse.", { dangers: [monster("lion", 0.7, "The lion whose ground this is comes to see you off it.")] }),
      P("Contested ground", "clearing", 7, 0.08, [["stele", -2, 0], ["spears", 2, 1]], [["Arrowhead", 2], ["OldCoin", 1]], 3, "Land claimed by many and held by none, boundary stones knocked down and set up again."),
      P("Giant's scatter", "rocks", 8, 0.45, [["cyboulder", -2, 0, true], ["cyboulder", 3, 2, true]], [["Stone", 3], ["Fossil", 1]], 4, "A landscape of enormous tumbled boulders, as if thrown in anger."),
    ],
  },
  // 12. Kratos: Dominating Heights
  12: {
    mundane: [
      P("Citadel gate", "ruin", 6, 0.55, [], [["Arrowhead", 1], ["Stone", 2]], 3, "A fortified gate guarding the way up, its doors long gone.", { build: [{ k: "wall", w: 15, gate: "S", tower: true }] }),
      "Ruined watchtower",
      P("Rampart walk", "ruin", 7, 0.5, [], [["Stone", 2], ["Arrow", 1]], 3, "A defensive wall along the height's edge, walkable still.", { action: "lookout", build: [{ k: "wall", w: 17, ruin: 0.1 }] }),
      P("Command overlook", "rocks", 6, 0.25, [], [["Feather", 1]], 2, "A position from which a leader once surveyed the land below.", { action: "lookout" }),
      P("Steep approach", "scree", 7, 0.35, [], [["Stone", 2]], 2, "The only way up, easily held from above.", { dangers: [hazard("enter", 0.2, 10, "You slip on the steep path and fall.", "a fall")] }),
      P("Garrison yard", "clearing", 6, 0.05, [["spears", 2, 0]], [["Arrow", 2], ["Arrowhead", 1]], 3, "Open ground within walls for drill and muster.", { god: "Ares", build: [{ k: "fort", w: 13, h: 9, tower: true }] }),
      P("Signal platform", "rocks", 5, 0.2, [["pl_Campfire", 0, 0]], [["Wood", 2]], 2, "A raised point made ready for fire and mirror signals.", { action: "lookout", build: [{ k: "floor", w: 2 }] }),
      P("Storage vault", "rocks", 5, 0.25, [["cavemouth", 0, 0, true]], [["Barley", 1], ["Amphora", 1]], 2, "A store cut into the rock for a long siege.", { cache: { label: "Search the vault", items: [["Barley", 3], ["OliveOil", 1], ["Amphora", 1]], text: "Supplies laid down for a siege that never came." } }),
      "War shrine",
      P("Outer ditch", "scree", 7, 0.15, [], [["Stone", 2], ["Arrowhead", 1]], 2, "A great ditch cut at the foot of the walls.", { action: "dig" }),
      P("Trophy wall", "ruin", 6, 0.5, [["spears", -3, 1], ["spears", 0, 1], ["spears", 3, 1]], [["Arrowhead", 2], ["Fibula", 1]], 3, "A parapet hung with the arms of defeated enemies.", { build: [{ k: "wall", w: 13 }] }),
    ],
    special: [
      "Acropolis ruins",
      P("Unbreached gate", "ruin", 7, 0.6, [["columns", -2, 1, true], ["columns", 2, 1, true]], [["Stone", 2]], 2, "A gate that has never fallen, as its holders say.", { god: "Athena", action: "offer", build: [{ k: "wall", w: 15, gate: "S" }] }),
      P("Siege mound", "mound", 6, 0.3, [["mound", 0, 0, true]], [["Arrowhead", 3], ["Arrow", 2]], 4, "An earthwork raised by besiegers, still standing long after the siege.", { action: "lookout" }),
      P("Tyrant's tower", "ruin", 6, 0.6, [["tower", 0, -1, true]], [["OldCoin", 2], ["Fibula", 1]], 3, "The personal stronghold of one who ruled alone.", { action: "lookout", cache: { label: "Search the tyrant's chamber", items: [["GoldDust", 1], ["OldCoin", 4], ["Figurine", 1]], text: "A tyrant's hoard, never spent." }, dangers: [beast("eidolon", 0.5, "The tyrant's shade does not like visitors.", 1, "night")], build: [{ k: "fort", w: 9, h: 7, ruin: 0.15 }] }),
      P("Sacred summit", "clearing", 6, 0.05, [["altar", 0, 0, true]], [["Feather", 2]], 2, "A height once forbidden to all but priests and kings.", { action: "offer", god: "Zeus", build: [{ k: "floor", w: 2 }] }),
      P("Execution cliff", "rocks", 5, 0.25, [["lmbones", 1, 2]], [["Fibula", 1]], 2, "A cliff from which the condemned were thrown.", { action: "lookout", dangers: [beast("eidolon", 0.5, "A shade stands at the edge, and falls, and stands again.", 1, "night")] }),
      P("Throne rock", "rocks", 6, 0.2, [["throne", 0, 0, true]], [["OldCoin", 1]], 2, "A massive formation used as a seat of judgment.", { action: "offer", god: "Zeus" }),
      P("Lightning scar", "rocks", 6, 0.3, [], [["Thunderstone", 1], ["Stone", 2]], 2, "A summit struck again and again: where Zeus shows his displeasure.", { god: "Zeus", action: "offer", dangers: [hazard("enter", 0.6, 18, "The sky splits and lightning strikes the scar beside you!", "lightning", true)] }),
      P("Commanding plateau", "field", 8, 0.04, [], [["Arrowhead", 1], ["Feather", 1]], 2, "High flat ground from which an army could rule the land around.", { action: "lookout" }),
      P("Sky prison", "ruin", 6, 0.6, [], [["Fibula", 1]], 2, "An enclosure at altitude, built to be escaped from by no one.", { cache: { label: "Search the cells", items: [["Fibula", 1], ["OldCoin", 2]], text: "What prisoners hid, hoping to need it." }, build: [{ k: "fort", w: 9, h: 7, gate: "none", tower: true }] }),
      P("Eagle's standard", "rocks", 6, 0.25, [["spears", 0, 0], ["nest", 2, -1]], [["Feather", 2]], 2, "A height where a conqueror planted his claim, and it has held.", { action: "lookout", god: "Zeus" }),
      P("Titan's remnant", "ruin", 8, 0.6, [["cyboulder", -2, 0, true], ["cyboulder", 2, -1, true], ["columns", 0, 2, true]], [["Stone", 3], ["Fossil", 1]], 4, "An ancient fortification of inhuman scale, built before memory.", { cache: { label: "Search the giant stones", items: [["GoldDust", 1], ["Fossil", 2], ["Amber", 1]], text: "Things older than any city." }, build: [{ k: "ring", w: 6, ruin: 0.3 }] }),
    ],
  },
};

/** The feature a new screen of this land gets: a d12 on the mundane list, a 12 rolling on the special list (and a
 *  screen set apart always rolls special). Lands without a list (the sea) keep their own. */
export function rollPlace(terrain: number, setApart: boolean, r: () => number): string | null {
  const L = PLACES[terrain]; if (!L) return null;
  const d12 = 1 + Math.floor(r() * 12);
  if (setApart || d12 === 12) return L.special[Math.floor(r() * L.special.length)];
  return L.mundane[Math.floor(r() * L.mundane.length)];
}
export const isSpecialPlace = (name: string) => Object.values(PLACES).some((L) => L.special.includes(name));
