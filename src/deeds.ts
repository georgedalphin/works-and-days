/**
 * Great deeds: a ladder of asks from the four villagers, from a walk past the hills to the Minotaur.
 * Each one sends you a little further out, into the parts of the world that take finding:
 * the far lands, the citadels, the monsters, Delphi, the giant, the Gorgon, the Hydra, Knossos.
 * One is open at a time; the next is offered (by its own giver) the day after the last is done.
 */
import { fortressAt, type SiteRec } from "./sites";
import { directions, type From } from "./quests";
import { MONSTERS } from "./monsters";
import { ITEMS } from "./data";
import type { GameState } from "./state";

export interface DeedData {
  /** The deed now asked (or next to be asked): an index into DEEDS. */
  step: number;
  /** step when it has been asked; -1 before. */
  said: number;
  /** Event counts when it was asked. */
  base: Record<string, number>;
  /** The day the last deed was done (the next waits a day). */
  doneDay: number;
  /** Where it sends you, if a place was fixed when it was asked: a screen key. */
  where?: string;
}
export const newDeeds = (): DeedData => ({ step: 0, said: -1, base: {}, doneDay: -1 });

export interface DeedCtx {
  G: GameState;
  /** How often a thing has happened since the deed was asked. */
  got: (ev: string) => number;
  sites: SiteRec[];
}

export type Giver = "theron" | "eudora" | "myrrhine" | "lykos";
export interface Deed {
  tier: 1 | 2 | 3 | 4;
  from: Giver;
  title: string;
  /** What they say when they ask. {where} becomes the directions. */
  ask: string;
  /** Plainly, what it takes. */
  how: string;
  /** The youngest Life Stage they'll send (0 Child … 4 Young Adult). */
  stage: number;
  /** Fix a place when asked: a screen key, or undefined if it isn't known yet. */
  place?: (G: GameState) => string | undefined;
  /** If no place is known: where folk say it is. */
  rumor?: string;
  check: (c: DeedCtx) => [boolean, string];
  thanks: string;
  reward: (G: GameState) => string;
}

export const TIER_NAME = ["", "an errand of the valley", "a deed of the near lands", "a hero's errand", "a labor fit for the songs"];

const far = (k: string) => { const [x, y] = k.split(",").map(Number); return Math.max(Math.abs(x), Math.abs(y)); };
const silver = (G: GameState, n: number) => { G.data.silver += n; return `${n} silver`; };
const favor = (G: GameState, god: string, n: number) => { G.addFavor(god, n); return `${god} ${n >= 0 ? "+" : "−"}${Math.abs(n)}`; };
// The giver hears it and the village with them: told, not untold, wherever the deed was done.
const kleos = (G: GameState, n: number, why: string) => { const w = G.witnessed; G.witnessed = () => true; G.earn("Kleos", n, why); G.witnessed = w; return `${n} Kleos`; };
const items = (G: GameState, list: [string, number][]) => list.map(([id, n]) => { G.addOrDrop(id, n); return `${n} ${(ITEMS[id]?.name ?? id).toLowerCase()}`; }).join(", ");

/** The citadel nearest home that you haven't found yet (or the nearest at all): its middle screen. */
/** What has become of a citadel: as found (its record keeps the named citadels' fates), else as the world rolled it. */
export function citadelFate(G: GameState, si: { x0: number; y0: number; fate?: string }): string | undefined {
  const rec = Object.values(G.data.sites).find((s) => s.kind === "fortress" && s.x0 === si.x0 && s.y0 === si.y0) as { fate?: string } | undefined;
  return rec?.fate ?? si.fate;
}
/** The nearest citadel (unfound first); held = only one held by brigands, a beast or the dead (one that can be cleared). */
export function nearestCitadel(G: GameState, held = false): string | undefined {
  const found = new Set(Object.values(G.data.sites).filter((s) => s.kind === "fortress").map((s) => `${s.x0},${s.y0}`));
  let best: [number, string] | null = null, any: [number, string] | null = null;
  for (let r = 3; r <= 30 && !best; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue;
    const si = fortressAt(G.data.seed, x, y); if (!si) continue;
    if (held && citadelFate(G, si) === "thriving") continue;
    const mid = `${si.x0 + 1},${si.y0 + 1}`, d = Math.hypot(si.x0 + 1, si.y0 + 1);
    if (!any || d < any[0]) any = [d, mid];
    if (!found.has(`${si.x0},${si.y0}`) && (!best || d < best[0])) best = [d, mid];
  }
  return (best ?? any)?.[1];
}

const MONSTER_KINDS = Object.keys(MONSTERS);

export const DEEDS: Deed[] = [
  // ---------------------------------------------------------------- I: errands of the valley
  {
    tier: 1, from: "theron", stage: 0, title: "Past the hills",
    ask: `"When I was young my father drove the mule out past the hills with flour, and came back with stories. No one goes now. Go and look for me: four stadia out at least, any way you like, and tell me what's there."`,
    how: "Walk out until you are four stadia (screens) or more from your farm in some direction, then come back to Theron.",
    check: ({ G }) => { const d = Math.max(0, ...Object.keys(G.data.screens).map(far)); return [d >= 4, `farthest out: ${d} of 4 stadia`]; },
    thanks: `He listens to every word, nodding. "Still there, then. The old road and all." He presses something into your hand. "For the stories. My father always paid in flour; I'll pay in silver."`,
    reward: (G) => [silver(G, 15), favor(G, "Hermes", 1), items(G, [["Bread", 2]])].join(", "),
  },
  {
    tier: 1, from: "lykos", stage: 0, title: "Copper from the dark",
    ask: `"I've a job that wants copper and no copper to do it. There's ore in the caves, green-streaked: break it out with a mattock and bring me three. Mind the dark. Take a torch."`,
    how: "Find a cave in the wild (Q tells you of a cave mouth), carry a lit torch (T), and break copper veins with the mattock. Bring Lykos 3 copper ore.",
    check: ({ G }) => [G.count("Copper") >= 3, `you carry ${Math.min(3, G.count("Copper"))} of 3 copper ore`],
    thanks: `He weighs the ore in his palm and grunts, pleased. "Good stone. Here: I made this from the last lot someone brought me, and they never came back for it."`,
    reward: (G) => { G.removeItem("Copper", 3); return [silver(G, 20), favor(G, "Hephaestus", 1), items(G, [["Arrow", 10]])].join(", "); },
  },
  {
    tier: 1, from: "myrrhine", stage: 0, title: "What grows far off",
    ask: `"The god's altar wants something no one here has seen growing: a plant of the far country, uncommon or rare. Find one where it grows, and learn the place. I'll know it from your telling."`,
    how: "Out in the wild, find an uncommon or rare plant you know at least by name growing on some screen (the journal lists them under WHERE THINGS GROW). Then come back to Myrrhine.",
    check: ({ G, got }) => { const n = Object.keys(G.data.grows).length; return [n > got("grows:base"), `scarce plants found growing: ${n}`]; },
    thanks: `She has you describe it twice: the leaf, the ground, the light. "Yes. Yes, that's it. The god likes to be told where his gifts grow." She burns a pinch of something sweet for you.`,
    reward: (G) => [silver(G, 15), favor(G, "Apollo", 1), favor(G, "Artemis", 1)].join(", "),
  },
  // ---------------------------------------------------------------- II: deeds of the near lands
  {
    tier: 2, from: "eudora", stage: 2, title: "Walls the Cyclopes built",
    ask: `"A carter at the inn swore he'd seen walls out there, stones as big as a house, piled up by giants. Everyone laughed. I didn't. Go and see. He said {where}, near enough."`,
    how: "Find the citadel. Its great walls fill three stadia by three: walk into any part of it.",
    place: (G) => nearestCitadel(G),
    check: ({ sites }) => [sites.some((s) => s.kind === "fortress"), sites.some((s) => s.kind === "fortress") ? "you have found a citadel" : "no citadel found yet"],
    thanks: `"I knew it!" She bangs the counter so the cups jump. "Wait till that carter's back. Drinks are on the house for you, tonight and for a good while."`,
    reward: (G) => [silver(G, 30), kleos(G, 1, "you found the giants' walls"), favor(G, "Hera", 1)].join(", "),
  },
  {
    tier: 2, from: "lykos", stage: 2, title: "A king's bronze",
    ask: `"Those old citadels: the kings who built them were buried with their bronze. Whatever holds the place now (thieves, a beast, the dead) will have to be dealt with first. Bring the treasury out and I'll pay you for the story, never mind the metal."`,
    how: "Rid a citadel of what holds it (drive out the brigands, kill the beast, or pour for the restless dead at the hearth), then search its treasury.",
    place: (G) => { const s = Object.values(G.data.sites).find((s) => s.kind === "fortress" && !s.treasury && (s as { fate?: string }).fate !== "thriving"); return s ? `${s.x0 + 1},${s.y0 + 1}` : nearestCitadel(G, true); }, // (never a living city: there's nothing to clear there)
    check: ({ sites }) => { const t = sites.some((s) => s.kind === "fortress" && s.treasury), c = sites.some((s) => s.kind === "fortress" && s.cleared); return [t, t ? "a citadel's treasury taken" : c ? "a citadel cleared; its treasury still to search" : "no citadel cleared yet"]; },
    thanks: `He turns your story over like a blade, looking for the flaw, and finds none. "You did it properly. Few do." He takes down a bundle wrapped in oiled cloth.`,
    reward: (G) => [silver(G, 45), kleos(G, 1, "you took a king's treasury"), favor(G, "Hephaestus", 1), items(G, [["Javelin", 3]])].join(", "),
  },
  {
    tier: 2, from: "theron", stage: 2, title: "The beast on the far road",
    ask: `"The carters won't take the far roads any more. Something out there: a lion, a sphinx, worse, depending who tells it. If you've the stomach, kill one of them, and I'll see the word gets round that the roads are safer."`,
    how: "Out in the far lands, kill one of the monsters (a lion, a centaur, a sphinx, a Stymphalian bird, an empousa, a siren, a strix, the walking dead).",
    check: ({ got }) => { const n = MONSTER_KINDS.reduce((t, k) => t + got(`kill:${k}`), 0); return [n >= 1, n ? "a monster slain" : "no monster slain yet"]; },
    thanks: `"Is that right." He sits down heavily on a sack. "Is that right. My cousin's boy drives that road." He doesn't say anything else for a while, then counts silver into your hand without looking at it.`,
    reward: (G) => [silver(G, 40), kleos(G, 1, "you made the far roads safer"), favor(G, "Zeus", 1)].join(", "),
  },
  // ---------------------------------------------------------------- III: heroes' errands
  {
    tier: 3, from: "myrrhine", stage: 3, title: "The navel of the world",
    ask: `"I have a question I cannot answer, and I am not fit to ask it myself. Take it to Delphi for me: put a question to the Pythia. They say the sanctuary lies {where}. Wash in the spring before you ask. Bring silver for the god."`,
    how: "Travel to Delphi, purify yourself at the Castalian spring, and consult the oracle (10 silver). Then come back to Myrrhine.",
    place: (G) => G.data.anchors.delphi,
    rumor: "far out, ten stadia and more, where the mountains are",
    check: ({ sites }) => { const d = sites.find((s) => s.kind === "delphi"); return [!!d?.marks?.oracle, d ? (d.marks?.oracle ? "the oracle has answered you" : "you have found Delphi; the oracle is still to ask") : "Delphi not yet found"]; },
    thanks: `She listens to the Pythia's answer with her eyes closed, then laughs softly. "Of course. Of course that's what he'd say." She will not tell you the question. She takes both your hands instead.`,
    reward: (G) => [silver(G, 60), kleos(G, 1, "you carried a question to Delphi"), favor(G, "Apollo", 2)].join(", "),
  },
  {
    tier: 3, from: "eudora", stage: 3, title: "The one-eyed shepherd",
    ask: `"There's a shepherd in the far mountains who eats sheep raw, and the men who come looking for them. A giant, with one eye. The rhapsodes sing about him and I always thought it was just a song. Travelers say {where}. Deal with him as you see fit: kill him, blind him, make a friend of him, but come back and tell me how."`,
    how: "Find the Cyclops' cave in the far hills, mountains or badlands, and blind him, kill him, or win him over (wine, music and courtesy). Then tell Eudora.",
    place: (G) => G.data.anchors.cyclops,
    rumor: "out in the mountains, the hills or the badlands, ten stadia and more from here",
    check: ({ G }) => { const c = G.data.cyclops; const done = !!c && (c.state !== "whole" || !!c.friend); return [done, !c?.met ? "the giant not yet found" : done ? (c!.state === "slain" ? "the Cyclops is dead" : c!.state === "blind" ? "the Cyclops is blind" : "the Cyclops counts you a friend") : "you have met the giant; nothing settled yet"]; },
    thanks: `She makes you tell it three times: once for her, once for the room, and once more for the rhapsode, who had come in halfway. "That's going into a song," he says. "That's going into a song tonight."`,
    reward: (G) => [silver(G, 80), kleos(G, 2, "you faced the Cyclops"), favor(G, "Poseidon", G.data.cyclops?.friend ? 1 : -1)].join(", "),
  },
  {
    tier: 3, from: "lykos", stage: 3, title: "The ruin of stone men",
    ask: `"There's a ruin in the far country full of statues, they say, every one of them a man who was there when he shouldn't have been. If there's a Gorgon, I want to know it from someone who saw her and lived. Don't look at her. I mean it. Folk say {where}."`,
    how: "Find the Gorgon's ruin in the far badlands, heights or desert, and live to tell of it. Don't meet her gaze: a mirror or a polished shield helps.",
    place: (G) => G.data.anchors.gorgon,
    rumor: "far out in the badlands, the high places or the desert, ten stadia and more",
    check: ({ G }) => { const g = G.data.gorgon; return [!!g?.met, g?.met ? "you have seen the Gorgon's ruin and lived" : "the ruin not yet found"]; },
    thanks: `He is quiet a long time. "Stone," he says at last. "Men into stone." Then he goes to the back of the smithy and comes back with something he'd been keeping.`,
    reward: (G) => [silver(G, 70), kleos(G, 1, "you saw the Gorgon's ruin and lived"), favor(G, "Athena", 1), items(G, [["Mirror", 1]])].join(", "),
  },
  // ---------------------------------------------------------------- IV: labors fit for the songs
  {
    tier: 4, from: "theron", stage: 3, title: "The many-headed",
    ask: `"The marsh folk sent word, two of them, half-starved. A serpent in the far fens with more heads than they could count, and the water round it poisoned. Cut a head off and two come back, they said. I don't know who else to ask. They said {where}."`,
    how: "Find the Hydra in a far marsh and kill her. Each head regrows unless the stump is seared with a lit torch.",
    place: (G) => G.data.anchors.hydra,
    rumor: "in the far marshes, nine stadia and more from home",
    check: ({ G }) => [G.data.hydra?.state === "slain", G.data.hydra?.state === "slain" ? "the Hydra is dead" : G.data.hydra?.met ? "you have found the Hydra; she lives" : "the Hydra not yet found"],
    thanks: `When you tell him, he goes out to the yard and shouts it to the sky, to anyone, to the whole valley. Then he comes back in, a little embarrassed, and gives you everything in the strongbox.`,
    reward: (G) => [silver(G, 150), kleos(G, 2, "you killed the Hydra"), favor(G, "Zeus", 2)].join(", "),
  },
  {
    tier: 4, from: "lykos", stage: 3, title: "The Gorgon's head",
    ask: `"You've seen her ruin and lived. Now finish it. Perseus did, with a goddess helping him. You've a mirror, and maybe Athena's ear. I'll be at the anvil, waiting to hear."`,
    how: "Kill the Gorgon in her ruin. Never face her: walk with the mirror held, or a shield and Athena's favor.",
    place: (G) => G.data.anchors.gorgon,
    rumor: "far out in the badlands, the high places or the desert",
    check: ({ G }) => [G.data.gorgon?.state === "slain", G.data.gorgon?.state === "slain" ? "the Gorgon is dead" : "the Gorgon lives"],
    thanks: `Lykos sets down his hammer, which you have never seen him do for anyone. "Perseus," he says, and shakes your hand like a man trying to pull it off. "In my smithy."`,
    reward: (G) => [silver(G, 150), kleos(G, 2, "you killed the Gorgon"), favor(G, "Athena", 2), favor(G, "Hephaestus", 1)].join(", "),
  },
  {
    tier: 4, from: "myrrhine", stage: 3, title: "Minos' bull",
    ask: `"Every nine years, they say, Minos of Crete takes seven youths and seven maidens, and feeds them to the bull-man in his maze. Crete lies across the sea, {where}. If anyone could end it... I would not ask. But you have done everything else."`,
    how: "Take a boat across the sea to Crete, find Knossos, go down into the Labyrinth and kill the Minotaur. (Ariadne's thread helps you find the way out again.)",
    place: (G) => G.data.anchors.knossos ?? G.data.anchors.knossosAt ?? G.data.anchors.crete,
    rumor: "far across the sea, sixteen stadia and more",
    check: ({ sites }) => { const k = sites.find((s) => s.minotaur === "slain"); const found = sites.some((s) => s.kind === "knossos" || s.isle === "crete"); return [!!k, k ? "the Minotaur is dead" : found ? "you have reached Crete; the Minotaur lives" : "Crete not yet reached"]; },
    thanks: `The whole village is at the shrine when you come back; someone ran ahead. Myrrhine pours wine for every god she can name, and some she has to make up. Children who weren't born when you came here hang on your arms. You are, it seems, in the songs now.`,
    reward: (G) => { for (const v of ["theron", "eudora", "lykos", "myrrhine"]) G.addRel(v, 2); return [silver(G, 200), kleos(G, 3, "you killed the Minotaur"), favor(G, "Zeus", 2), favor(G, "Athena", 1), "+2 with everyone in the village"].join(", "); },
  },
];

/** Set up what a deed counts from, when it is asked. */
export function deedBase(G: GameState, i: number): Record<string, number> {
  const base: Record<string, number> = { ...G.data.tir.ev };
  if (i === 2) base["grows:base"] = Object.keys(G.data.grows).length;
  return base;
}

export function deedCtx(G: GameState): DeedCtx {
  const d = G.data.deeds!;
  return { G, sites: Object.values(G.data.sites), got: (ev) => (ev === "grows:base" ? d.base[ev] ?? 0 : (G.data.tir.ev[ev] ?? 0) - (d.base[ev] ?? 0)) };
}

/** Where the deed sends you, in words. */
/** The square a deed points at: where you were told, or where it is now. (The journal, the quests and the map all use this.) */
export function deedKey(G: GameState, deed: Deed): string | undefined {
  // (A place told before Dec 25 may be a living city for Lykos' deed: the live place wins when they differ.)
  return (deed.from === "lykos" && deed.title === "A king's bronze" ? deed.place?.(G) : undefined) ?? G.data.deeds?.where ?? deed.place?.(G);
}
export function deedWhere(G: GameState, deed: Deed, from?: From): string {
  const k = deedKey(G, deed);
  if (k) { const [x, y] = k.split(",").map(Number); return directions(x, y, from); }
  return deed.rumor ?? "somewhere far off";
}
