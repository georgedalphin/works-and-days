/**
 * Farmsteads in the Cultivated Farmlands: now and then a screen of that land holds a small or middling farm, with a
 * family (and on a bigger one, hired hands) and its own business: a flock in a fenced fold, herb beds, grain and
 * vegetable fields, an orchard of olives and vines, or a row of beehives. A middling farm has a second, smaller
 * business beside the first. You can call at the house, buy at the farm gate (cheaper than the market), lend a hand
 * for pay, and in time they teach you something of their work.
 */
export type FarmKind = "flock" | "herbs" | "grain" | "orchard" | "bees";
type Season = "Spring" | "Summer" | "Autumn" | "Winter";

export interface FarmKindDef {
  id: FarmKind;
  title: string; // "a shepherd's farm"
  patron: string;
  greeting: string[];
  /** What the farm gate has today, by season: [item id, how many on a small farm]. */
  produce: (s: Season) => [string, number][];
  /** Lending a hand: what you do, and what they give you besides coin. */
  help: string[];
  share: [string, number][];
  /** What they teach a friend (friendship 3), told in main.ts's farmTeach. */
  teaches: string;
}

export const FARM_KINDS: Record<FarmKind, FarmKindDef> = {
  flock: {
    id: "flock", title: "a shepherd's farm", patron: "Hermes",
    greeting: ["\"Mind the dogs, they're all bark. Come in, come in.\"", "\"You've the look of someone who's walked a long way. There's milk.\""],
    produce: (s) => [["Milk", s === "Winter" ? 1 : 3], ["Wool", s === "Spring" ? 6 : 2], ["Hide", 1], ...(s === "Spring" ? [["Meat", 1]] as [string, number][] : [])],
    help: ["You help drive the flock down to water and back, and spend an hour holding struggling goats while they're milked.", "You mend a gap in the fold where a wolf got in last month, weaving thorn between the stakes.", "You walk the hill with the shepherd boy, counting heads, and carry a lame lamb home across your shoulders.", "You hold the ewes while the shepherd shears them, one warm fleece after another, until your arms are greasy with lanolin."],
    share: [["Milk", 1], ["Wool", 1]], teaches: "flock",
  },
  herbs: {
    id: "herbs", title: "an herb-grower's farm", patron: "Hecate",
    greeting: ["\"Don't tread on the beds. Mint there, poppy there; that row will kill a horse.\"", "\"Smell that? Thyme in the sun. Come in out of the heat.\""],
    produce: (s) => [["Mint", 3], ["Thyme", 3], ["Fennel", 2], ...(s !== "Winter" ? [["Poppy", 2], ["Garlic", 2]] as [string, number][] : []), ...(s === "Spring" || s === "Summer" ? [["Capers", 2]] as [string, number][] : [])],
    help: ["You weed the herb beds on your knees, learning which green thing is a weed and which is worth a silver piece.", "You cut and bundle thyme and hang it to dry under the eaves, until your hands smell of it for a day.", "You carry water from the spring to the beds, jar after jar, while the grower tells you what each plant is for."],
    share: [["Thyme", 1], ["Mint", 1]], teaches: "herbs",
  },
  grain: {
    id: "grain", title: "a grain farm", patron: "Demeter",
    greeting: ["\"Demeter's been kind this year. Come and see the fields.\"", "\"Another pair of hands? The gods are good. Sit first; eat.\""],
    produce: (s) => s === "Summer" ? [["Wheat", 4], ["Barley", 4], ["Millet", 3], ["Chickpeas", 2], ["Melon", 1]] : s === "Autumn" ? [["Barley", 2], ["Wheat", 2], ["Chickpeas", 2]] : s === "Winter" ? [["Barley", 2], ["Millet", 1]] : [["Chickpeas", 2], ["Millet", 2]],
    help: ["You work down a row with a sickle beside the hired men, binding sheaves, and stagger home with your back aching.", "You drive the oxen round the threshing floor while the women toss the grain in the wind and the chaff blows away.", "You follow the plough breaking clods with a mattock, and scatter seed from a basket while the farmer sings to Demeter."],
    share: [["Barley", 2]], teaches: "grain",
  },
  orchard: {
    id: "orchard", title: "an orchard farm", patron: "Dionysus",
    greeting: ["\"Olives on the hill, vines by the house. Taste the wine, and tell me it isn't the best you've had.\"", "\"Mind the vine frames. Come up to the house.\""],
    produce: (s) => [["Olives", s === "Autumn" || s === "Winter" ? 4 : 1], ["OliveOil", 1], ["Wine", 2], ...(s === "Autumn" ? [["WildGrapes", 3], ["Must", 2]] as [string, number][] : []), ...(s === "Summer" ? [["Plum", 3]] as [string, number][] : [])],
    help: ["You beat the olive branches with a long pole while the children gather the fruit from the cloths beneath.", "You tread grapes in the press with the farmer's sons, singing to Dionysus, purple to the knee.", "You prune the vines back hard, the way the farmer shows you: two buds to a spur, no more."],
    share: [["Olives", 2]], teaches: "orchard",
  },
  bees: {
    id: "bees", title: "a beekeeper's farm", patron: "Demeter",
    greeting: ["\"Slowly, slowly. Bees don't like a hurry, or a stranger who smells of fear.\"", "\"Honey with your bread? There's always honey here.\""],
    produce: (s) => [["Honey", s === "Winter" ? 1 : s === "Summer" ? 3 : 2], ["Wax", 2], ...(s !== "Winter" ? [["Thyme", 2]] as [string, number][] : [])],
    help: ["You hold the smoking dung-torch while the beekeeper lifts the combs, and only get stung twice.", "You carry the hives one by one up the hill to where the thyme is flowering, sweating under the weight.", "You strain honey through a cloth into jars, and press the wax into cakes, sticky to the elbows."],
    share: [["Honey", 1]], teaches: "bees",
  },
};
/** A middling farm's second business, as said in passing. */
export const SIDELINE: Record<FarmKind, string> = { flock: "a few sheep and goats in a fold", herbs: "an herb garden", grain: "a field of grain", orchard: "a few olives and vines", bees: "a row of beehives" };
export const FARM_KIND_IDS = Object.keys(FARM_KINDS) as FarmKind[];
/** Which smaller business a middling farm keeps beside its main one. */
export const SECONDS: Record<FarmKind, FarmKind[]> = { flock: ["herbs", "grain", "bees"], herbs: ["bees", "flock"], grain: ["flock", "bees", "herbs"], orchard: ["bees", "flock", "herbs"], bees: ["herbs", "orchard"] };
/** How often a Cultivated Farmlands screen holds a farm, and how often it is a middling one. */
export const FARM_CHANCE = 0.35, MEDIUM_CHANCE = 0.35;
export const FARMLANDS = 3;

export interface FarmRec {
  tx: number; ty: number; w: number; h: number;
  kind: FarmKind; second?: FarmKind; size: "small" | "medium"; seed: number;
  rel: number; relPts?: number; hosted?: number; helped?: number; night?: number; nightNo?: number; taught?: boolean; met?: boolean;
  stockDay?: number; stock?: Record<string, number>;
}
