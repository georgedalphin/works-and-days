/**
 * The Cyclops (AEGIS Terata; Odyssey 9; Theocritus 11). One in the world: a one-eyed giant shepherd, a son of
 * Poseidon, who keeps his flock in a great cave far out in the high, rough country. By day he grazes them on the
 * slopes and the boulder stands aside; at dusk he drives them in and rolls it across the mouth, a stone that
 * twenty-two wagons couldn't shift. Anyone inside is shut in with him.
 *
 * The old ways out: wine until he sleeps, a stake of his own olive club hardened in his fire, his one eye, and out
 * at dawn under the bellies of his sheep. Give him a false name ("Nobody") and his neighbors won't come; shout your
 * true one as you leave and Poseidon will hear it. Or the gentler way, from the later poets: he is lovesick for the
 * Nereid Galatea, and a song for her can soften him.
 */
import { ITEMS } from "./data";
import { LORE } from "./lore";

export interface CyclopsRec {
  state: "whole" | "blind" | "slain";
  named?: "nobody" | "true"; // what you told him
  drunk: number; // cups tonight (or today, outside): three and he sleeps
  drunkDay: number;
  asleep?: boolean; // dead drunk, now
  trapped?: boolean; // shut in with him tonight
  calmDay: number; // a song for Galatea softened him today
  friend: number; // days he was softened
  hoard?: boolean;
  cheeseDay: number;
  met?: boolean;
  tries?: number; // grabs at you under the ram
  shouted?: boolean;
  sealed?: boolean; // he died with the boulder shut: the smoke-hole is the only way in or out
  fleeceDay?: number; milkDay?: number;
}
export const newCyclops = (): CyclopsRec => ({ state: "whole", drunk: 0, drunkDay: -1, calmDay: -1, friend: 0, cheeseDay: -1 });

/** Where his cave can be: the first screen of these lands ten or more stadia from home, counted as the journal counts them (or forced in tests). */
export const CYCLOPS_LANDS = [9, 4, 11];
export const CYCLOPS_DEPTH = 16;
export const CYCLOPS_NAME = "Polyphemus";

ITEMS.OliveStake = { id: "OliveStake", value: 1, name: "Olive stake", greek: "mochlos", kind: "material", desc: "A fathom of green olive wood cut from a giant's club, sharpened to a point. Green wood won't pierce much: harden the point in a fire." };
ITEMS.HardStake = { id: "HardStake", value: 2, name: "Fire-hardened stake", greek: "mochlos", kind: "material", desc: "An olive stake, its point charred hard in the fire. Odysseus put one just like it to a use you know." };
export const CYCLOPS_ICON_IDS = ["OliveStake", "HardStake"];

LORE.cyclops = {
  id: "cyclops", name: "Cyclops", vague: "a one-eyed giant shepherd", category: "Mythic creature", rarity: "Very rare",
  found: "A great cave in the far mountains, hills or badlands, ten stadia or more from home", patron: "Poseidon", season: "Always; home at dusk",
  mundane: "Giant cheeses, giant flocks", magical: "A son of Poseidon: harm him, and the sea remembers",
  habits: "He scorns Zeus and guest-right, and shuts his cave at night with a boulder no mortal can move. Unwatered wine undoes him in three cups. He pines for the Nereid Galatea; a song for her (Ourania) can soften him for a day.",
  full: "Twenty blows to fell, and his own blows cost 8 Vitality. If he dies with the boulder shut, the only way out is the smoke-hole (Kratos). Blinded, he lets the flock out at dawn, feeling their backs: cling under the great ram (Kratos) or slip among them (Metis). Tell him your name is Nobody and his neighbors won't come; shout your true name as you go and Poseidon's favor falls hard.",
  perk: "—",
};

export const CYC_LINES = {
  seen: "Sheep the size of oxen graze the slope, and among them walks a shepherd as tall as a tree, with one great eye in the middle of his forehead.",
  seenNight: "A great cave in the mountainside, its mouth stopped with a boulder the size of a house. From inside: bleating, and a giant's snoring.",
  seenBlind: "The giant sits in the mouth of his cave, his blinded face turned to the sky, listening.",
  seenSlain: "The giant's cave stands open, and his flock wanders untended on the slopes.",
  greet: "\"Strangers! Who are you? Where do you sail from? Are you traders, or pirates, roaming the sea at the risk of your lives?\"",
  greetIn: "\"Who is this, in my cave, by my fire? A little thief, come for my cheeses? Speak, before I decide what you are for.\"",
  greetCalm: "\"You again, the one who sang of her. Sit. Have a cheese. Tell me again how her shoulders shine like the foam.\"",
  zeus: "\"You are a fool, stranger, or from very far away, to tell me to fear the gods. We Cyclopes care nothing for Zeus and his aegis; we are stronger by far.\"",
  askName: "He drains it, and holds out the bowl again. \"Give me more, and tell me your name, so I can give you a guest-gift that will make you glad.\"",
  nobody: "\"Nobody is my name. Nobody, my mother and father call me, and all my friends.\"",
  nobodyGift: "\"Then Nobody I'll eat last of all, and the others first. That is my gift to you.\"",
  sleeps: "He topples backwards and lies with his thick neck twisted to one side, and sleep takes him, the sleep that conquers all.",
  blinded: "You drive the hot point into his eye and lean on it, and twist it, as a shipwright bores a beam. The eye hisses like hot iron in water. He screams, and the rock rings with it.",
  neighbors: "Voices outside, far off, from the other caves: \"Polyphemus, what's the matter, shouting in the night? Is somebody killing you, by force or trickery?\"",
  neighborsNobody: "\"Nobody is killing me! Nobody, by trickery!\" \"Well, if nobody is hurting you, it must be sickness from Zeus. Pray to your father Poseidon.\" And they go.",
  neighborsTrue: "He bellows your true name, and the voices come closer, and closer, and then go away, muttering. But the name has been said aloud, and the sea heard it.",
  dawn: "Dawn. Groaning, he feels his way to the door and heaves the boulder aside, then sits in the mouth with his arms spread, feeling the back of every sheep that goes out.",
  ram: "You hang under the belly of the great ram, your fingers twisted in its fleece. He strokes its back. \"My ram, why are you last today? Are you grieving for your master's eye?\" And he lets it go.",
};
