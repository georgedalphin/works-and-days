/**
 * The wild folk of the far country (AEGIS Terata): nymphs of trees, mountains and streams, satyrs on their own,
 * merfolk of the coasts, centaurs in their moods, and, now and then, the places they live: a nymphs' grotto,
 * a centaur camp, a satyrs' den, a sea-cave of the Nereids. The Naiad's spring and the satyrs' revel (mythborn.ts)
 * are the near ones; these are met farther out, by chance, and each lair is rolled once for its screen and stays.
 */
import { LORE } from "./lore";

/** A chance meeting with one of the wild folk on arrival. */
export interface Meeting {
  id: string;
  kind: "nymph" | "satyr" | "merfolk";
  title: string; // what they're called once known (lore Basics)
  vague: string; // before
  god: string;
  terrains: number[]; // lands it's met in (merfolk: any sea coast)
  when: "day" | "night" | "any";
  coast?: boolean; // on a sea shore, in the water
  fresh?: boolean; // needs a stream or pool on the screen
  weight: number;
  lore: string; // lore id
  seen: string; // the line on arrival
  greet: string; // the talk panel's opening
}

export const MEETINGS: Meeting[] = [
  { id: "dryad", kind: "nymph", title: "A dryad", vague: "A woman stepping out of a tree", god: "Artemis", terrains: [1, 2], when: "day", weight: 3, lore: "dryad",
    seen: "Among the trees, one old oak seems to be watching you.",
    greet: "Bark becomes skin, leaves become hair, and a woman steps out of the oak. \"Mortal. My tree is choking. The ivy has it by the throat, and I cannot pull it off myself.\"" },
  { id: "oread", kind: "nymph", title: "An oread", vague: "A woman on the crags", god: "Artemis", terrains: [4, 9], when: "day", weight: 3, lore: "oread",
    seen: "Someone calls from the crags above, and the rocks call it back.",
    greet: "A woman sits on a crag that no one could have climbed, pale as the stone. \"Call to me,\" she says, \"and I'll call back. Say something worth hearing, and I'll show you something worth finding.\"" },
  { id: "bathers", kind: "nymph", title: "Nymphs bathing", vague: "Women in the water", god: "Artemis", terrains: [1, 2, 5, 9, 3, 10], when: "day", fresh: true, weight: 2, lore: "naiad",
    seen: "Laughter and splashing from the water: someone is bathing.",
    greet: "Three nymphs are bathing in the water, their clothes on the bank. They have not seen you yet. You remember what happened to Actaeon." },
  { id: "piper", kind: "satyr", title: "A satyr piper", vague: "A goat-legged piper", god: "Dionysus", terrains: [1, 2, 4, 9], when: "any", weight: 3, lore: "satyr",
    seen: "Pipes, very well played, somewhere close.",
    greet: "A satyr sits on a stone playing double pipes, and stops when he sees you. \"A listener! Or a rival? Marsyas played against Apollo himself. I'll settle for you. Play me a tune, and if yours is better, the wine is yours.\"" },
  { id: "thief", kind: "satyr", title: "A satyr thief", vague: "A goat-legged thief", god: "Dionysus", terrains: [1, 2, 3, 4, 9, 10], when: "any", weight: 2, lore: "satyr",
    seen: "Hooves behind you, a tug at your pack, and a snort of laughter.",
    greet: "" },
  { id: "sleeper", kind: "satyr", title: "A sleeping satyr", vague: "Someone asleep in the grass", god: "Dionysus", terrains: [1, 2, 9, 3], when: "any", weight: 2, lore: "satyr",
    seen: "Snoring, loud and contented, from the long grass.",
    greet: "A satyr lies on his back in the grass, snoring, one arm round a fat wineskin. Ivy is coming loose from his horns." },
  { id: "nereid", kind: "merfolk", title: "A Nereid", vague: "A woman on a rock in the sea", god: "Poseidon", terrains: [], coast: true, when: "day", weight: 3, lore: "nereid",
    seen: "Singing from the sea: a woman sits on a rock among the waves.",
    greet: "A Nereid, one of the fifty daughters of the Old Man of the Sea, sits in the shallows combing her hair with a shell. \"Land-walker. You smell of smoke and bread. Do you bring anything for the sea, or only footprints?\"" },
  { id: "triton", kind: "merfolk", title: "A triton", vague: "A fish-tailed man with a horn", god: "Poseidon", terrains: [], coast: true, when: "any", weight: 2, lore: "triton",
    seen: "A long, low note from the sea, like a horn: something rises out of the waves.",
    greet: "A triton rises from the swell, green-bearded and fish-tailed, a great conch on his shoulder. \"You're far from your fields, dry one. Race me along the shore, if you have the legs for it, and I'll tell you what the sea is planning.\"" },
  { id: "netted", kind: "merfolk", title: "A netted triton", vague: "Something thrashing in a net", god: "Poseidon", terrains: [], coast: true, when: "day", weight: 2, lore: "triton",
    seen: "Something is thrashing in a fisher's net at the water's edge.",
    greet: "A young triton lies tangled in a fisher's net at the edge of the water, half out of the sea and drying in the sun. He stops struggling when he sees you, and stares." },
];
/** One screen in about twenty, a stadion or more from home, may hold a meeting (not where a lair or a monster is). */
export const MEET_CHANCE = 0.05;

/** What a centaur is about when you meet him. "curious" is the old meeting; a band comes three together. */
export type CentaurMood = "curious" | "wounded" | "hunter" | "sage" | "band";
export const CENTAUR_MOODS: { id: CentaurMood; w: number; night?: number }[] = [
  { id: "curious", w: 4 }, { id: "wounded", w: 1.5 }, { id: "hunter", w: 2, night: 0.3 }, { id: "sage", w: 1, night: 3 }, { id: "band", w: 1.5, night: 2 },
];
export const CENTAUR_SUB: Record<CentaurMood, string> = {
  curious: "Half man, half stallion, sharp-eyed and half-amused",
  wounded: "Lying in the bracken, an arrow in his flank",
  hunter: "On the track of a deer, bow in hand",
  sage: "Old and grey-muzzled, watching the sky",
  band: "Three of them, loud, and already drunk",
};
export const CENTAUR_SEEN: Record<CentaurMood, string> = {
  curious: "", // (the monster's own lines)
  wounded: "A groan from the bracken, and a horse's tail lashing: something big is down and hurt.",
  hunter: "Hoofbeats, soft and careful: a centaur is hunting here.",
  sage: "A centaur stands alone and still on the rise, looking at the sky.",
  band: "Whoops and hoofbeats and a smashed jar: centaurs, several, and drunk.",
};

/** The places they live. Rolled once for a screen, far out. */
export type LairId = "grotto" | "camp" | "den" | "seacave";
export interface LairDef {
  id: LairId; title: string; folk: string; god: string; terrains: number[]; coast?: boolean; tex: string; w: number; h: number;
  first: string; // the arrival line, first time
  again: string;
  greet: string[]; // by rung (0..4)
}
export const LAIRS: Record<LairId, LairDef> = {
  grotto: { id: "grotto", title: "The nymphs' grotto", folk: "nymphs", god: "Artemis", terrains: [1, 2, 9, 5], tex: "lair_grotto", w: 40, h: 32,
    first: "Ivy hangs over the mouth of a grotto, and water drips into a pool inside. Someone has hung garlands at the entrance. Nymphs live here.",
    again: "The nymphs' grotto, dripping and green.",
    greet: [
      "Three nymphs look out of the green dark of the grotto. None of them speaks. The water goes on dripping.",
      "\"The mortal who brings gifts. Come to the edge of the pool, no farther.\"",
      "\"Sit, if you like. The water is cold and sweet. Drink.\"",
      "\"Friend of the grotto. We've told the springs about you.\"",
      "\"You are one of ours now, near enough. The woods will know you.\"",
    ] },
  camp: { id: "camp", title: "A centaur camp", folk: "centaurs", god: "Poseidon", terrains: [2, 9, 10], tex: "lair_camp", w: 48, h: 32,
    first: "Hides stretched over poles, a fire, bows and spears racked against a tree, and the smell of roasting meat: a centaur camp.",
    again: "The centaur camp: smoke, hides and hoofprints.",
    greet: [
      "The centaurs stop what they're doing and look at you, hands near their bows. \"Two-legs. What do you want here?\"",
      "\"The two-legs who brought wine. Sit by the fire, then.\"",
      "\"Come, eat. Bring your bow; we'll see if you've learned anything.\"",
      "\"Friend! The fire's yours as much as ours.\"",
      "\"You ride with the herd now, in all but legs. Old Pholos says so, and he's never wrong.\"",
    ] },
  den: { id: "den", title: "A satyrs' den", folk: "satyrs", god: "Dionysus", terrains: [1, 2, 4], tex: "lair_den", w: 40, h: 32,
    first: "A cave mouth littered with broken jars and wilted garlands, and inside, snoring, giggling and a heap of things that clearly belong to other people: a satyrs' den.",
    again: "The satyrs' den, as loud as ever.",
    greet: [
      "Satyrs pour out of the cave and surround you, sniffing at your pack. \"What've you brought? What've you brought?\"",
      "\"It's the one with the wine! Come in, come in, mind the jars.\"",
      "\"Sit! Drink! Somebody find a cup that isn't broken!\"",
      "\"Our friend! You can look through the heap, if you like. Some of it might even be yours.\"",
      "\"Brother of the revel! When the god comes through, you'll dance at the front.\"",
    ] },
  seacave: { id: "seacave", title: "The Nereids' sea-cave", folk: "Nereids", god: "Poseidon", terrains: [], coast: true, tex: "lair_sea", w: 48, h: 32,
    first: "The sea runs in under an arch of rock into a cave, and voices are singing inside it: the Nereids keep a cave here.",
    again: "The Nereids' sea-cave, the waves booming inside.",
    greet: [
      "Heads rise out of the water inside the arch, watching you. Then they sink again.",
      "\"The land-walker who brings gifts to the sea. Come down to the water.\"",
      "\"Sit on the rock, dry one. We'll sing, and you can listen.\"",
      "\"Friend of the Nereids. Old Nereus has heard of you.\"",
      "\"You are kin of the sea now. Wherever you swim, we'll know.\"",
    ] },
};
export const LAIR_CHANCE = 0.05;
/** One of a lair's or revel's folk, known one by one (George, Dec 9): their own name and their own feeling for you. */
export interface FolkRec { name: string; rel: number; met?: boolean; talkDay: number; giftDay: number; favorDay: number; kickAt?: number }
/** A satyr this sore at you dances at you and kicks out wildly; a nymph this hurt turns her back. */
export const WILD_REL = -3, FOLK_FRIEND = 3;
export const folkWord = (rel: number) => rel <= WILD_REL ? "furious with you" : rel < 0 ? "cool toward you" : rel >= 6 ? "fond of you" : rel >= FOLK_FRIEND ? "friendly" : rel >= 1 ? "warming to you" : "a stranger";
/** Names for a group of n, all different, by seed. */
export function folkNames(pool: string[], n: number, seed: number, first?: string): FolkRec[] {
  let s = seed >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const left = pool.filter((x) => x !== first), out: FolkRec[] = [];
  for (let i = 0; i < n; i++) out.push({ name: i === 0 && first ? first : left.splice(Math.floor(r() * left.length), 1)[0] ?? `the ${i + 1}th`, rel: 0, talkDay: -1, giftDay: -1, favorDay: -1 });
  return out;
}
export const LAIR_RUNGS = ["Strangers", "Tolerated", "Welcome", "Friends", "Kin"];
export const LAIR_DAYS = [0, 1, 3, 6, 10]; // separate days of gifts or help to reach each rung
export const lairRung = (rel: number) => LAIR_DAYS.reduce((r, d, i) => (rel >= d ? i : r), 0);
/** What pleases each: offerings at the lair or to a meeting. */
export const LIKES: Record<string, string[]> = {
  nymph: ["Honey", "Milk", "Flowers", "Garland", "Thyme", "Pearl"],
  satyr: ["Wine", "Grapes", "WildGrapes", "Honey"],
  merfolk: ["Wine", "Honey", "Bread", "Garland", "Pearl"],
  centaur: ["Wine", "Meat", "Bread", "Honey"],
};
/** What the sea-folk give in trade or thanks. */
export const SEA_GIFTS: [string, number][] = [["Coral", 1], ["Murex", 3], ["Pearl", 1], ["Salt", 3]];
export const NYMPH_GIFTS: [string, number][] = [["Flowers", 3], ["Honey", 1], ["Ivy", 3], ["Thyme", 2], ["Garland", 1]];
export const SATYR_GIFTS: [string, number][] = [["Wine", 1], ["WildGrapes", 4], ["Honey", 1], ["Ivy", 3]];
export const NAMES: Record<string, string[]> = {
  dryad: ["Hamadryas", "Balanos", "Karya", "Morea", "Ptelea"],
  oread: ["Echo", "Oreias", "Kyllene", "Ide", "Pitys"],
  satyr: ["Lenaios", "Phlegraios", "Hybris", "Pherespondos", "Simos", "Kissos"],
  nereid: ["Galene", "Thetis", "Kymo", "Glauke", "Speio", "Halie"],
  triton: ["Palaimon", "Glaukos", "Kymopoleos", "Phorkys"],
  centaur: ["Pholos", "Rhoikos", "Hylaios", "Asbolos", "Eurytion"],
};

// The lore for the new folk (Basics from meeting them; Deep from friendship or hearsay).
const L = (id: string, name: string, vague: string, found: string, patron: string, season: string, magical: string, habits: string, full: string) =>
  (LORE[id] = { id, name, vague, category: "Mythic creature", rarity: "Rare", found, patron, season, mundane: "—", magical, habits, full, perk: "—" });
L("dryad", "Dryad", "a woman stepping out of a tree", "Wild Forests, Flowering Valleys", "Artemis", "Always, by day",
  "A tree-nymph lives as long as her tree; a grove of them is a holy place",
  "Her tree is her life: tend it (clear the ivy, Oikos) and she is grateful; she likes honey, milk and flowers. Cutting her tree is murder.",
  "Tending her tree: Oikos d12 ≤ Oikos + 2. A grateful dryad gives flowers or honey and Artemis +1.");
L("oread", "Oread", "a woman on the crags", "Mineral Hills, Sacred Mountains", "Artemis", "Always, by day",
  "Mountain-nymphs know where every stone and herb on the mountain lies; Echo was one",
  "She answers what is called to her. Say something clever (Logos) and she'll show you where something good is hidden on the mountain.",
  "Her game: Logos d12 ≤ Logos + 2. A win: rock crystal, marble or mountain tea, or her herbs' lore.");
L("nereid", "Nereid", "a woman on a rock in the sea", "Coastal Waters", "Poseidon", "Always, by day",
  "The fifty daughters of Nereus; they calm the sea for sailors they love",
  "Gifts from the land please them: wine, honey, bread, garlands. In thanks they give the sea's things: coral, murex, pearls.",
  "Her song (+20 Energy) once a meeting; gifts bring a sea-gift and Poseidon +1 (to 6).");
L("triton", "Triton", "a fish-tailed man with a horn", "Coastal Waters", "Poseidon", "Always",
  "Poseidon's son's kin; the conch blown calms or raises the waves",
  "Proud and boisterous: they race and wrestle in the surf. One caught in a net will remember who freed him.",
  "His race: Aiolos d12 ≤ Aiolos + 1. Freeing one from a net (a knife, or Kratos) earns Poseidon +2 and Kleos.");
