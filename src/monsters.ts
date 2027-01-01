/**
 * Wandering monsters: rare meetings far out in the wilderness, drawn from AEGIS Terata.
 * Each is tied to a terrain and a time of day. They come only to screens at least
 * WANDER_MIN_DEPTH screens from home, and only on a high d12 when you arrive.
 */
import type { Species } from "./animals";

export type MonsterKind = "centaur" | "skeleton" | "empousa" | "siren" | "sphinx" | "lion" | "stymphalian" | "strix" | "melankyos"
  | "basilisk" | "osteoborax" | "harpy" | "gryphon" | "lamia" | "panoplite" | "cyclops";

export interface MonsterDef {
  kind: MonsterKind;
  terrains: number[]; // the lands it wanders (TERRAINS n)
  when: "any" | "night" | "dusk" | "day"; // dusk = from the last daylight hour on
  count?: number; // flocks come several at once
  /** Rarer than the d12 alone: of the meetings the roll allows, only this share happen (sirens: the coast is long). */
  rare?: number;
  patron: string; // Terata divine domain, mapped into the game's gods
  first: string; // Terata "First Encounter": said the first time you meet one
  again: string; // said on later meetings
  calm: string; // the E prompt while it is coming at you ("" = it cannot be talked down)
}

/** How far from home (in screens, the larger of |x| and |y|) before monsters wander. */
export const WANDER_MIN_DEPTH = 3;

/**
 * The d12 a wandering monster needs on arrival: 12 at depth 3-4, 11+ at 5-6, 10+ beyond.
 * Roughly one deep screen in twelve, a little more the further out you go.
 */
export function wanderTarget(depth: number) {
  return 12 - Math.min(2, Math.floor(Math.max(0, depth - WANDER_MIN_DEPTH) / 2));
}

export const MONSTERS = {
  centaur: {
    kind: "centaur", terrains: [2, 10], when: "any", patron: "Poseidon",
    first: "It comes down the slope at a canter, a man's torso rising from a horse's body. It looks you over with sharp, half-amused eyes, deciding whether this is a conversation or a fight.",
    again: "Hoofbeats among the trees: a centaur, looking you over.",
    calm: "Calm the centaur",
  },
  skeleton: {
    kind: "skeleton", terrains: [4], when: "night", patron: "Hades",
    first: "The bones among the stones are standing now, sorting themselves with dry clicks into the shape of a man, and the empty sockets turn toward you with a purpose.",
    again: "Dry clicks in the dark: the bones are standing again.",
    calm: "",
  },
  empousa: {
    kind: "empousa", terrains: [1], when: "dusk", patron: "Hecate", rare: 0.4, /* (Dec 31, George: Rare) */
    first: "A beautiful stranger meets you in the meadow at dusk, all warmth and invitation.",
    again: "Someone lovely is walking toward you through the flowers in the failing light.",
    calm: "Mock her",
  },
  siren: {
    kind: "siren", terrains: [7], when: "day", patron: "Apollo", rare: 0.08, /* (Dec 31, George: Very rare) */
    first: "A song comes over the rocks, so sweet it hurts: a voice that knows your name, and everything you ever wanted to hear.",
    again: "That song again, over the rocks.",
    calm: "",
  },
  sphinx: {
    kind: "sphinx", terrains: [8, 12], when: "any", patron: "Hera",
    first: "On the high rock above the way sits a lion with eagle's wings and a woman's face, and she has been waiting for you.",
    again: "The winged one on the rock, waiting.",
    calm: "",
  },
  lion: {
    kind: "lion", terrains: [11, 12], when: "any", patron: "Zeus",
    first: "A deep cough from the rocks, and then the lion: tawny, maned, unhurried, the king of this country.",
    again: "A lion, watching you from the rocks.",
    calm: "",
  },
  stymphalian: {
    kind: "stymphalian", terrains: [5], when: "any", patron: "Hephaestus", count: 3,
    first: "A clatter like hail on bronze: birds rise from the reeds, and their feathers are metal.",
    again: "The bronze birds, rising from the reeds.",
    calm: "",
  },
  strix: {
    kind: "strix", terrains: [3], when: "night", patron: "Hecate", rare: 0.4, /* (Dec 31, George: Rare) */
    first: "A shriek out of the dark overhead, and something with wide wings and a hungry face drops toward you.",
    again: "The night-bird's shriek, overhead.",
    calm: "",
  },
  melankyos: {
    kind: "melankyos", terrains: [9, 12], when: "night", patron: "Hecate", count: 2,
    first: "Baying, far off and then not far: black hounds with eyes like cold stars come loping down the night road. Hecate's dogs are hunting, and they have your scent.",
    again: "Hecate's hounds, baying on the night road.",
    calm: "Hold out a supper for Hecate's hounds",
  },
} as Record<MonsterKind, MonsterDef>;

// (Dec 30, George) More of the Terata. Their ways are in main.ts (teraSpawn / teraTick).
Object.assign(MONSTERS, {
  basilisk: {
    kind: "basilisk", terrains: [8, 11], when: "any", patron: "Hades", rare: 0.5,
    first: "The ground ahead is dead: grey grass, a lizard lying stiff, a bird fallen out of the air. And in the middle of the dead ground, small, crowned with pale scales, something lifts its head to look for you. Don't meet its eyes.",
    again: "Dead ground, and the king of serpents in the middle of it. Don't look.",
    calm: "",
  },
  osteoborax: {
    kind: "osteoborax", terrains: [11, 12], when: "night", patron: "Hades",
    first: "Old bones lie about this ground, and something is among them, cracking them: a heavy-jawed beast, a hyena grown huge, with bone-ridges along its back. It looks up at you, chewing. The more it eats, the bolder it grows. Bury what it hasn't reached.",
    again: "Bones cracking in the dark: the bone-eater is feeding.",
    calm: "",
  },
  harpy: {
    kind: "harpy", terrains: [9, 8], when: "day", patron: "Zeus", count: 2,
    first: "A scream on the wind, and they come down out of the sky: birds as big as a child, with women's faces, filthy, laughing. Snatchers. They want what you carry.",
    again: "The snatchers, screaming down the wind.",
    calm: "",
  },
  gryphon: {
    kind: "gryphon", terrains: [12, 8], when: "day", patron: "Zeus", rare: 0.5,
    first: "On a rock above a nest of sticks and glinting gold sits a beast with an eagle's head and wings and a lion's body, watching you. It watched you a long way off. Leave its gold alone, and it may let you pass.",
    again: "The gryphon on its gold, watching.",
    calm: "",
  },
  lamia: {
    kind: "lamia", terrains: [11, 9, 4], when: "dusk", patron: "Hecate", rare: 0.25, /* (Dec 31, George: Very rare) */
    first: "A woman is sitting on a fallen stone by the way, in a long dark gown, alone out here at dusk. She looks up as you come, and smiles, and her eyes are very sad.",
    again: "A woman alone by the way, at dusk, in a long dark gown.",
    calm: "",
  },
  panoplite: {
    kind: "panoplite", terrains: [4, 12], when: "any", patron: "Ares", rare: 0.6,
    first: "A heap of old armor lies on the ground with a spear stuck upright beside it: helmet, corselet, greaves, a round shield, as if its owner set them down a moment ago. No one is anywhere near.",
    again: "A heap of old armor at its post, a spear upright beside it.",
    calm: "",
  },
  // (Dec 31, George) The wild Cyclopes, beyond Polyphemus: Rare and solitary, each with a cave and now and then a few sheep.
  cyclops: {
    kind: "cyclops", terrains: [7, 4, 11], when: "any", patron: "Poseidon", rare: 0.3,
    first: "A cave mouth in the rock, with a great stone beside it that no man could move, and the smell of sheep and old smoke. Then something stoops out of it and straightens, and keeps straightening: a giant, with one round eye in the middle of his brow, and it is turning to find you.",
    again: "A cave in the rock, a great stone by it, and the smell of sheep. A Cyclops lives here.",
    calm: "",
  },
} as Partial<Record<MonsterKind, MonsterDef>>);
export const monsterFor = (terrain: number) => { const ms = Object.values(MONSTERS).filter((m) => m.terrains.includes(terrain) && m.kind !== "sphinx"); /* (the Sphinx keeps her own rock now) */ return ms.length ? ms[Math.floor(Math.random() * ms.length)] : undefined; };
/** The Sphinx's riddles, with the true answer first. */
export const RIDDLES: { q: string; answers: string[]; lore?: string }[] = [
  { q: "What walks on four feet in the morning, on two at noon, and on three in the evening?", answers: ["A man: he crawls as a babe, walks grown, and leans on a staff when old", "A horse", "The sun", "A tortoise"] },
  { q: "There are two sisters. One gives birth to the other, and she in turn gives birth to the first. Who are they?", answers: ["Day and night", "Earth and sea", "The moon and the stars", "Summer and winter"] },
  { q: "What is the wisest of all things?", answers: ["Time, for it finds out everything", "Athena", "An old man", "The owl"] },
  { q: "What is the strongest of all things?", answers: ["Necessity, for it rules all", "Zeus", "Bronze", "Love"] },
  { q: "I am the dark child of a bright father; a wingless bird, I fly up to the clouds; I am born, and at once I am gone into the air. What am I?", answers: ["Smoke", "A cloud", "A shadow", "A soul"] },
  { q: "I have a voice but no mouth. I answer every call, but I never speak first. Once I was a nymph who talked too much.", answers: ["Echo", "The wind", "A conch shell", "Narcissus"] },
  { q: "Grey-leaved and gnarled, I outlive the men who plant me; Athena gave me to her city; my fruit is bitter on the branch, and gives light in the lamp.", answers: ["The olive", "The oak", "The vine", "The fig"], lore: "olive" },
  { q: "We build a city of wax, and fill it with gold no one mined; we die when we strike.", answers: ["The bees", "The ants", "The wasps", "The spiders"], lore: "bees" },
  { q: "I have no legs, yet I go; I have no hands, yet I strike; each spring I step out of my own skin.", answers: ["The snake", "The river", "The eel", "The lizard"], lore: "snake" },
  { q: "I go in red and come out black, I go in soft and come out hard, and the god who works me is lame.", answers: ["Iron in the forge", "Clay in the kiln", "Bread in the oven", "A sword in battle"] },
  { q: "Leto came to Delos as one of us to bear her twins; we hunt with our brothers under the moon, and the shepherd hates us.", answers: ["The wolf", "The dog", "The owl", "The jackal"], lore: "wolf" },
];
export const isMonster = (k: Species | string): k is MonsterKind => k in MONSTERS;
/** Libations the dead accept at a burial rite. */
export const GRAVE_OFFERINGS = ["Wine", "Milk", "Honey"];
