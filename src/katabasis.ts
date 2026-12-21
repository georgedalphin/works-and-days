// The katabasis: the road down to the dead, Hades' and Hecate's questline (Dec 21, George).
// You go down for one dead man: your father (or, while your parents still live, your grandfather), who comes to you
// in a dream and cannot speak. The way is a deep cave of the dead far off, Cerberus at its bottom; then the Styx and
// Charon, the Asphodel meadows thick with shades, Tartarus and its sinners (and Kampe at the gate of the Titans, which
// no one passes), Elysium, and Dis, the house of Hades and Persephone. Eat nothing down there: food of the dead binds
// you to them, until Persephone or Hecate undoes it.
//
// This module is data and small pure helpers: no Phaser, and it imports nothing of the game's scenes.

export interface KataSeek {
  name: string;
  rel: "father" | "grandfather";
  /** Build and gait (what a shade keeps of its body), and the bearing of its life, as indexes into the pools below. */
  build: number; gait: number; bearing: number;
  /** Which part of the meadows he keeps to (0–3, ZONES). */
  zone: number;
  seed: number;
}
export interface KataRec {
  /** 0 nothing yet; 1 the dream; 2 Myrrhine has told you to go down; 3 the wise woman has shown you the way; 4 you have been down (the gate passed);
   *  5 across the Styx; 6 you found him and he spoke; 7 Hades gave you leave; 8 out again; 9 the jar dug up (done). */
  stage: number;
  seek?: KataSeek;
  dreamDay?: number;
  /** The wise woman's things: the poppy honey-cakes she made you, and whether the bough came away in your hand. */
  bough?: boolean; cakesMade?: number;
  /** How Cerberus was passed: "" not yet. Heads asleep today (sopping or song). */
  cerberus?: "" | "sopped" | "sung" | "wrestled" | "slain";
  heads?: number; headsDay?: number;
  /** Charon has taken you over (this time down). */
  across?: boolean;
  /** What you ate below, binding you there ("" free). */
  bound?: string;
  leave?: boolean;
  boughLaid?: boolean;
  /** What the shades have told you: the zone he keeps to (true when told rightly). */
  zoneTold?: number;
  /** Shades given drink in error, and the messages for the living they gave you (villager id → words), delivered or not. */
  wrong?: number;
  messages?: { to: string; from: string; words: string; given?: boolean }[];
  met?: string[];
  /** The figures' small doings: Sisyphus' stone held, a Danaid's jar mended, Tantalus' fruit picked. */
  did?: string[];
  dug?: boolean;
  /** Where you are below (underrealm.ts): the screen, its land and name; the screens you have seen; where a shade or Hecate told you he keeps. */
  /** The way down is the Isle of Cypresses off the coast (anchors.deep a sea screen), not the old inland cleft. */
  isle?: boolean;
  ux?: number; uy?: number; ut?: string; uname?: string; seen?: string[]; toldAt?: string;
  /** Which cave you came down by (its key in G.data.caves). */
  cave?: string;
  /** Spoke with him (the long talk), and what he asked. */
  spoke?: boolean;
}

export const KATA_DEPTH = 7; // the deep cave: seven stadia or more from home, in high rough country
export const KATA_LANDS = [4, 9, 11, 12];
export const BOUGH_DEPTH = 4; // the golden bough: a wood four stadia or more out
export const DEEP_LEVELS = 3;
export const CAKES_NEED = { Honey: 3, Barley: 3, Poppy: 1 } as Record<string, number>;
export const CAKES_MADE = 3;
/** Hecate's price for undoing the binding at the crossroads below: a thread of your life, and torches. */
export const HECATE_PRICE = { thread: 1, torches: 2 };

export const BUILDS = ["tall", "stooped", "broad-shouldered", "small and bent", "lean as a pole"];
export const GAITS = ["limping on the left foot", "walking very straight", "dragging one foot", "with a shoulder hunched high", "walking with a hand to the side"];
/** What a shade keeps of its life, told only once it has drunk. */
export const BEARINGS = ["earth ground into the hands", "the smell of goats", "hands stained purple from the press", "the smell of woodsmoke and charcoal", "the smell of the sea", "the dust of the threshing floor"];
export const ZONES = [
  { name: "by the pool of Lethe", short: "Lethe" },
  { name: "under the black poplars", short: "poplars" },
  { name: "near the crossroads of the judges", short: "crossroads" },
  { name: "at the far edge, where the asphodel thins out", short: "edge" },
];

/** Names for him (old country names, none of them the villagers'). */
export const FATHER_NAMES = ["Dios", "Anthemion", "Eumelos", "Thrasymedes", "Kleobulos", "Polyktor", "Amyntor", "Phylas", "Eurytos", "Alkandros"];
/** Whether tonight he comes, in a dream: once you are grown enough, a little way into your life, and known to the gods below (or long enough at it). */
export function kataWants(d: { kata?: KataRec; lifeStage: number; favor: Record<string, number> }, day: number) {
  return !(d.kata?.stage) && d.lifeStage >= 2 && day >= 24 && ((d.favor.Hades ?? 0) >= 1 || (d.favor.Hecate ?? 0) >= 1 || day >= 70);
}

let s0 = 1;
const R = (seed: number) => { s0 = seed >>> 0 || 1; return () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296; }; };

/** The one you go down for, made from the world's seed (his name, his body, his trade's mark, his place among the dead). */
export function makeSeek(seed: number, young: boolean, names: string[]): KataSeek {
  const r = R(seed ^ 0x6a7a1);
  return { name: names[Math.floor(r() * names.length)], rel: young ? "grandfather" : "father",
    build: Math.floor(r() * BUILDS.length), gait: Math.floor(r() * GAITS.length), bearing: [0, 1, 2, 5][Math.floor(r() * 4)], zone: Math.floor(r() * ZONES.length), seed };
}

export interface ShadeDef { i: number; name: string; female: boolean; build: number; gait: number; bearing: number; zone: number; him?: boolean; seed: number }
/** The crowd in the meadows: many, and too many of them like him. */
export const CROWD = 130;
export function crowd(seek: KataSeek, names: { men: string[]; women: string[] }): ShadeDef[] {
  const r = R(seek.seed ^ 0x5ade5), out: ShadeDef[] = [];
  for (let i = 0; i < CROWD; i++) {
    const female = r() < 0.4, pool = female ? names.women : names.men;
    let name = pool[Math.floor(r() * pool.length)]; if (!female && name === seek.name) name = pool[(pool.indexOf(name) + 1) % pool.length];
    out.push({ i, name, female, build: Math.floor(r() * BUILDS.length), gait: Math.floor(r() * GAITS.length), bearing: Math.floor(r() * BEARINGS.length), zone: Math.floor(r() * ZONES.length), seed: Math.floor(r() * 1e9) });
  }
  // A few more like him in build and gait, so looking is not enough.
  for (let k = 0; k < 3; k++) { const d = out[3 + k * 11]; d.female = false; d.build = seek.build; d.gait = seek.gait; if (d.bearing === seek.bearing) d.bearing = (d.bearing + 1) % BEARINGS.length; d.name = names.men[(names.men.indexOf(seek.name) + 2 + k) % names.men.length]; }
  out.push({ i: CROWD, name: seek.name, female: false, build: seek.build, gait: seek.gait, bearing: seek.bearing, zone: seek.zone, him: true, seed: seek.seed });
  return out;
}

/** How a shade looks, to the living: only the shape of the body it had, and the way it walked. */
export const looks = (d: ShadeDef) => `${d.female ? "A woman's shade" : "A man's shade"}, ${BUILDS[d.build]}, ${GAITS[d.gait]}.`;

/** The dream (the first night it comes). */
export function dreamText(s: KataSeek): string {
  const who = s.rel === "father" ? "your father" : "your grandfather";
  return `In the night ${who} ${s.name} stands at the foot of your bed, ${BUILDS[s.build]} as he always was, and comes toward you ${GAITS[s.gait]}, the way you would know anywhere. Grave-dust is on him. He opens his mouth to tell you something and no sound comes, and he tries again, and points: out of the door, toward the boundary stone between your land and what was Perses'. Then he is not there.\n\nYou are awake, and the room is cold.`;
}

/** Underworld food: eat any of it and you belong to the dead. */
export const DEAD_FOOD = new Set(["DeadSeeds", "TantalusPear", "ElysianApple", "DisBread"]);

/** The shades who drink and are not him: what they say (a hint of where he keeps, true three times in four; a word for the living; or grief). */
export const SAD = [
  "\"I had a fig tree. Does it still bear? No one tells us anything.\"",
  "\"I was going to be married in the spring.\" The shade turns away.",
  "\"Is it still summer up there? It was summer when I came.\"",
  "\"Who are you? You're warm. Go away, you're too warm.\"",
  "\"I don't remember my name. I remember the sea. Is that enough?\"",
];
export const HINT_LINE = (zone: number, whoWord: string) => `"A shade like that? ${whoWord === "father" ? "Somebody's father, I'd say, by the way he walks." : "An old man's shade."} I've seen him ${ZONES[zone].name}. Seen him, I said. Nobody knows anyone here."`;
export const MESSAGE_FROM: Record<string, { from: string; words: string }[]> = {
  eudora: [{ from: "a sailor's shade", words: "Tell the woman at the inn that her brother didn't suffer, when the ship went down. Tell her it was quick." }],
  theron: [{ from: "an old miller's shade", words: "Tell my boy at the mill to dress the stones more often. He never would. Tell him I said so." }],
  lykos: [{ from: "a smith's shade", words: "Tell the smith he quenches too soon. And that I'm proud of him. The quenching first." }],
  myrrhine: [{ from: "a priestess' shade", words: "Tell the priestess the god heard her, the winter she prayed for the child. He heard. It was not his to give." }],
};

/** The nameless damned of Tartarus, for the wrongs Hesiod names (Works and Days 327–334, and his crooked kings): what each one says. */
export const CRIMES: { id: string; words: string }[] = [
  { id: "stranger", words: "\"I turned a stranger from my door in the rain. He died on the road. I didn't know him. Does that matter? It doesn't matter.\"" },
  { id: "suppliant", words: "\"A man took hold of my knees in my own courtyard, a suppliant, and I shook him off and gave him up to the men who wanted him. Zeus was watching. I know that now.\"" },
  { id: "orphans", words: "\"I took the orphans' field when their father died. Who was going to stop me? Somebody, it turns out. Somebody.\"" },
  { id: "father", words: "\"I struck my father, when he was old and slow, and cursed him at his own door. They make me hear it. Every word, in his voice.\"" },
  { id: "brother", words: "\"I went in to my brother's wife while he was at sea. He never knew. Down here everyone knows.\"" },
  { id: "oath", words: "\"I swore by the gods to a lie, at the market, for twenty drachmas. Twenty. Orkos keeps the count, the child of Strife who punishes false oaths: twenty drachmas, forever.\"" },
  { id: "boundary", words: "\"I moved my neighbour's boundary stone, a handspan a year, for thirty years. A handspan. They make me carry it now, the stone, round and round the field I stole.\"" },
  { id: "judge", words: "\"I gave crooked judgments, and ate the gifts for them, the way kings do. Justice was dragged through the streets, and I didn't look. I look now. I can't stop looking.\"" },
  { id: "kin", words: "\"I killed a man of my own blood, and said it was a boar. The Erinyes knew. They always know.\"" },
  { id: "altar", words: "\"I took the meat off the god's altar for my own table, and laughed. I'm not laughing.\"" },
];
/** The three Erinyes, who rule the Poinai, and what they say to the living. */
export const ERINYES: Record<string, { sub: string; text: string }> = {
  Tisiphone: { sub: "the avenger of murder, who keeps the gate of Tartarus", text: "She sits at the head of the road where the bridge comes down, in a robe stiff with old blood, a torch in one hand and a scourge in the other, and she does not sleep. Snakes move in her hair.\n\n\"Living,\" she says. \"Not ours. Not yet. Look well, and remember, up there, when you are angry with your brother.\"" },
  Alecto: { sub: "the unresting", text: "On a black rock above the pits, she watches, and the Poinai come and go from her like hounds from a huntsman. When a soul lies still too long, she lifts a finger, and a Poine goes.\n\n\"We are not cruel,\" she says. \"We are exact.\"" },
  Megaera: { sub: "the grudging, who keeps the count", text: "Beside her sister on the rock, keeping the tally of every wrong on a tablet of lead that never fills. She looks you over, slowly, as a merchant looks over goods.\n\n\"Nothing written against you yet that the gods won't forgive. Yet. Keep it so.\"" },
};

/** Tartarus' sinners and their words. */
export const SINNERS: Record<string, { name: string; sub: string; text: string }> = {
  sisyphus: { name: "Sisyphus", sub: "king of Ephyra, who cheated Death twice", text: "A man with a great stone, shoulder to it, driving it up the slope with his whole weight. Near the top it turns under his hands, and rolls all the way down, and he walks down after it, wiping his face.\n\n\"A living one! Here, friend: hold it a moment. Just a moment, while I get my breath. You'd do that for a king, wouldn't you?\"" },
  tantalus: { name: "Tantalus", sub: "who served his own son to the gods", text: "He stands to his chin in a clear pool, and when he stoops to drink the water drains away to black mud at his feet. Over him a tree bends its branches, pears and pomegranates and figs, and when he reaches up the wind lifts them away.\n\n\"You. You can reach. Pick me one. Only one. Put it in my mouth, I won't ask again.\"" },
  ixion: { name: "Ixion", sub: "who reached for Hera", text: "A wheel of fire turns and turns in the air, and a man is bound to it by his wrists and ankles, and he does not stop screaming, except to talk.\n\n\"Don't look at her! If she ever looks at you, the queen of the gods, look at the ground. I looked. I reached. Zeus made a woman of cloud and I lay with the cloud and he laughed. Look at the ground!\"" },
  danaids: { name: "The Danaids", sub: "daughters of Danaus, who killed their husbands on their wedding night", text: "Women carrying water, endlessly, from a spring to a great jar, and the jar is cracked through, and the water runs out of it into the dry ground as fast as they pour.\n\n\"Have you a little clay?\" one of them asks, without stopping. \"Just a little. For the crack. Just this once.\"" },
  tityos: { name: "Tityos", sub: "the giant who laid hands on Leto", text: "A giant lies pinned to the ground across half an acre, and two vultures sit on him, one each side, and feed on his liver, which grows again as fast as they eat it. He does not speak. His eyes follow you." },
};
