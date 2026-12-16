/**
 * The gods' champions (Dec 15, George): at favor 6 a god marks you as a possible champion of their domain and calls
 * you. Three trials follow, each harder and farther than the last, each waiting on a step of favor (6, 8, 10); each
 * done brings you nearer the next. At favor 12 the god comes to you and gives their gift, with a title the songs take
 * up. A gift is carried for a power once a day, or set on your household altar for a lasting boon. Championing one
 * god cools their rival toward you a little. Paths run side by side; each god has one open trial at a time.
 *
 * The steps are told as the month threads are (threadkit.ts KitStep: a talk, out in the country, the shore, the
 * shrine or well, the farm or the hearth, a king's hall), with one more: `slay`, a beast that must die out there.
 * The scenes (main.ts champ*) run them. The twelve go in the Wheel's order: Aphrodite first.
 *
 * Imports nothing at run time but data (state.ts reads it).
 */
import type { GameState } from "./state";
import type { KitStep, KitDef } from "./threadkit";
import { ITEMS } from "./data";

export interface ChampStep extends KitStep {
  /** Out in the country: a beast that must die (its kind, what it's called, its strength over the usual), with someone to save beside it. */
  slay?: { kind: string; name: string; hp: number; save?: string };
}
export interface ChampTrial { title: string; favor: number; steps: ChampStep[]; end: string }
export interface ChampGift { id: string; name: string; greek: string; desc: string; carry: string; home: string }
export interface ChampDef {
  god: string; rival: string; title: string;
  /** The calling, at dawn when favor reaches 6. */
  calling: string;
  trials: [ChampTrial, ChampTrial, ChampTrial];
  gift: ChampGift;
  /** At favor 12, after the third trial: the god comes. */
  epiphany: string;
  house?: KitDef["house"];
  /** A beloved from out in the country: a name drawn of the other sex from the household's grown-up ({bName}, bHe/bHim/bHis). */
  lover?: boolean;
  names?: Record<string, string[]>;
}
export interface ChampRec {
  /** 0–2 the trial under way, 3 all done (waiting for favor 12), 4 the gift given. */
  trial: number; stage: number; vars: Record<string, string | number>;
  /** Not before this day (a step's wait, a failed try's day). */
  gate?: number; tries?: number; called: number;
  /** The gift is on your household altar (its lasting boon), not in your pack. */
  home?: boolean;
  /** The day its carried power was last used. */
  used?: number;
}

export const CALL_FAVOR = 6, GIFT_FAVOR = 12;
/** Favor moments each trial brings: about a step of favor each. */
export const TRIAL_FAVOR = [7, 9, 11];
/** How much the rival cools at each trial. */
export const RIVAL_COOL = 3;
/** The Wheel's order, which the paths follow as they're written. */
export const CHAMP_ORDER = ["Aphrodite", "Artemis", "Demeter", "Hephaestus", "Poseidon", "Hera", "Athena", "Apollo", "Dionysus", "Hermes", "Ares", "Zeus"];

const MEN = ["Lykidas", "Daphnis", "Thyrsis", "Menalkas", "Amyntas", "Akontios", "Kleitos", "Erasippos"];
const WOMEN = ["Kydippe", "Chloe", "Nais", "Amaryllis", "Myrto", "Galateia", "Phyllis", "Thestylis"];

export const CHAMPIONS: Record<string, ChampDef> = {
  Aphrodite: {
    god: "Aphrodite", rival: "Artemis", title: "Champion of Aphrodite", house: "any", lover: true,
    names: { aName: ["Kinyras", "Adonis", "Myrrhos", "Kephalos", "Aithon"] },
    calling: `You dream of the sea at dawn, and foam, and something rising out of it that you can't look at straight. A voice like honey says your name. "They come to me with their hearts in their hands, and most of them drop them. Not you. I think you might be mine." You wake to the smell of roses, in a house with no roses in it. (Aphrodite has marked you as a possible champion. Her trials begin with the lovers of the village: see your quests, O.)`,
    trials: [
      { title: "The lovers", favor: 6, end: `That night, at the well, {hName} and {bName} stand together under the first stars, and the families stand with them, scowling and then not scowling. As they take hands, every lamp in the village flares, and a scent of roses comes down the lane from nowhere. A woman you didn't see arrive smiles at you over the crowd, and is gone. "That was well done, little one," says a voice in your ear. "Hearts are harder than bronze. You bent two."`,
        steps: [
          { at: "talk", who: "house", label: "Something's on your mind, {hName}", hint: "Aphrodite's first trial: ask {hName} in the village what troubles {hHim}.",
            text: `{hName} looks round before answering, and lowers {hHis} voice. "There's someone. {bName}. Out at a herder's steading in the hills, {dist} stadia {dir}. My family says a herder's child is beneath us, and {poss_bName} family says we're village soft and no good for the hills. We meet at the boundary stone when we can." {HHe} presses a ribbon into your hand. "Take this to {bHim}. Tell {bHim} I haven't given up."`,
            give: "LoveRibbon", far: [2, 4] },
          { at: "wild", label: "Give {bName} the ribbon", hint: "Carry {poss_hName} ribbon to {bName}, {dist} stadia {dir} of home.", sprite: "folk:adult:x",
            bring: [["LoveRibbon", 1]], arrive: "Someone sits by a stone at the edge of a pasture, watching the road the way people watch for one face.",
            text: `{bName} turns the ribbon over and over, and then laughs and cries at once. "{hName}... still? Even after my father said what he said?" {BHe} ties it round {bHis} wrist. "Tell {hHim} yes. Tell {hHim} I'd come down to the village tomorrow, if anyone there would have me. But {poss_hName} people would sooner see {hHim} wed to a goat."`,
            give: "LoveToken" },
          { at: "talk", who: "house", label: "Speak to {poss_hName} family for the lovers", hint: "Win {poss_hName} family over: bring honey and wine for the betrothal feast, and speak for the lovers (Phoenix).",
            bring: [["Honey", 1], ["Wine", 1]], check: { arete: "Phoenix", ex: "flattery", bouts: true, fail: "They hear you out, but the old faces stay shut. \"A herder's brat. No.\" You'll have to try again another day." },
            text: `You set the honey and the wine on their table, and you talk: about {bName}, who keeps a whole flock alive through the winters; about {hName}, who hasn't eaten properly in a month; about Aphrodite, who doesn't ask anyone's family first. At the end the eldest pours a cup of your wine and drinks it. "Bring them to the well at dusk, then. Both of them. We'll see."`,
            wait: 1 },
          { at: "well", label: "Bring the lovers together at the well", hint: "At dusk, at the village well: bring {hName} and {bName} together.", when: "dusk", sprite: "folk:adult:x",
            text: "" },
        ] },
      { title: "The contest of grace", favor: 8, end: `They crown you with myrtle, and the king himself pours your wine. The women of {city} throw roses, and one of them lands in your hand still dewy, though it's long past dawn. When you look up there's a dove on the hall's ridgepole, white as foam, watching you. It stays until you've seen it, and then it goes.`,
        steps: [
          { at: "shrine", label: "Pray to Aphrodite for her second trial", hint: "Aphrodite's second trial: pray at the village shrine at dusk.", when: "dusk",
            text: `As you pray, a dove comes down onto the altar and walks up and down, very sure of itself. Then you understand, the way you understand things in dreams: there are games in {city}, {dist} stadia {dir}, for the Lady of Kythera, and among them a contest of beauty and grace, of dancing and bearing, before King {old}. "Go and win it," says the dove, or the air, or your own heart. "In my name. Go crowned, with my myrtle."`,
            city: true },
          { at: "hall", label: "Enter the contest of grace", hint: "Win the contest of grace before King {old} in {city}, {dist} stadia {dir}: go wearing myrtle (bring 3 myrtle and a garland).",
            bring: [["Myrtle", 3], ["Garland", 1]], check: { arete: "Phoenix", ex: "flattery", bouts: true, base: -1, fail: "You dance well, but a girl from the coast dances like water running, and the crowd is hers. Come back on another festival day: the king holds the games again.", lose: true },
            text: `You dance the old crane dance with the young people of {city}, and then alone, and then you speak a few words to the king and the crowd, nothing much, a greeting. But you mean it, and something in your face makes a hall full of strangers go quiet and then cheer.` },
        ] },
      { title: "The boar of Adonis", favor: 10, end: `{aName} gets up out of the bracken, white as milk, and stares at the dead boar, and then at you. Where the boar's blood ran into the earth, red flowers are already opening, anemones, the wind-flowers, as they did for Adonis long ago. A woman is standing among them, weeping and laughing at once, and she is so beautiful the woods go silent. "Not this time," Aphrodite says, and puts a hand on {poss_aName} cheek, and then on yours. "Not this one. You don't know what you've given me back."`,
        steps: [
          { at: "shrine", label: "Pray to Aphrodite for her third trial", hint: "Aphrodite's third trial: pray at the village shrine.",
            text: `The altar's flame goes red, and for a moment you see a forest, and a young hunter, {aName}, too beautiful, too sure of himself, following fresh boar tracks deep into the trees, {dist} stadia {dir}. You see Ares' jealousy in the shape of a boar. You hear Aphrodite's voice, and there is fear in it: "It happened once. Don't let it happen again."`,
            far: [4, 6] },
          { at: "wild", label: "Stand between the boar and the hunter", hint: "Find the hunter {aName}, {dist} stadia {dir} of home, and kill the great boar before it kills him.",
            slay: { kind: "boar", name: "the great boar", hp: 3, save: "folk:adult:m" }, trail: "hoofprint", trailWords: "Boar tracks, enormous, the cloven prints deep as a man's fist.",
            arrive: "A young man in a hunter's cloak is backed against a tree, his spear broken. Something huge and bristling is pawing the earth in front of him.",
            text: "" },
        ] },
    ],
    gift: { id: "AphroditeDove", name: "Aphrodite's dove", greek: "peleia Aphrodites", desc: "A white dove that comes to your hand and never flies far. The Golden One's own bird.",
      carry: "Release it once a day: for the rest of the day every heart warms to you (talk and gifts land as if you were loved).",
      home: "Set at your altar, it nests there, and every friendship you have grows faster (half again)." },
    epiphany: `You wake before dawn to wings: the room is full of doves, on the rafters, the bed, the hearth. And she is sitting at the foot of your bed in the grey light, the Golden One, Aphrodite of Kythera, and she is laughing at your face. "My champion," she says. "You've earned a name: men will say it and blush." She opens her hands, and the doves are gone, all but one, which walks across the blanket to you and settles in your palm. "Keep her, or give her my altar. She'll know what to do."`,
  },
};

/** A champion's record, if the god has called you. */
export const champRec = (G: GameState, god: string): ChampRec | undefined => (G.data.champ ?? {})[god];
/** The open trial and step for a god, if any (and whether favor lets it go on). */
export function champStep(G: GameState, god: string) {
  const r = champRec(G, god), def = CHAMPIONS[god]; if (!r || !def || r.trial > 2) return null;
  const trial = def.trials[r.trial], st = trial?.steps[r.stage]; if (!st) return null;
  return { r, def, trial, st, open: G.favor(god) >= trial.favor };
}
/** Titles you hold. */
export const champTitles = (G: GameState) => Object.entries(G.data.champ ?? {}).filter(([, r]) => r.trial >= 4).map(([g]) => CHAMPIONS[g]?.title ?? `Champion of ${g}`);

/**
 * At dawn: the gods' callings, at favor 6; and the gift, once the third trial is done and favor stands at 12.
 * Returns the notes for the dawn screen.
 */
export function champDawn(G: GameState): string[] {
  const out: string[] = [], all = (G.data.champ ??= {});
  for (const god of CHAMP_ORDER) {
    const def = CHAMPIONS[god]; if (!def) continue;
    const r = all[god];
    if (!r) { if (G.favor(god) >= CALL_FAVOR && G.data.lifeStage >= 2) { all[god] = { trial: 0, stage: 0, vars: {}, called: G.dayNumber }; out.push(def.calling); return out; } continue; } // (one calling a night)
    if (r.trial === 3 && G.favor(god) >= GIFT_FAVOR) {
      r.trial = 4; G.addOrDrop(def.gift.id, 1); G.earn("Kleos", 3, `${def.title}`); G.moved(1, `${god}'s own gift`, true);
      out.push(`${def.epiphany}\n\n(${def.gift.name}: ${def.gift.carry} ${def.gift.home} You are now called ${def.title}. +3 Kleos.)`);
      return out;
    }
  }
  return out;
}

// The gifts and the things the trials hand you.
ITEMS.LoveRibbon = { id: "LoveRibbon", name: "Lover's ribbon", kind: "find", desc: "A red ribbon, a little frayed, given to carry to a beloved." };
ITEMS.LoveToken = { id: "LoveToken", name: "Love token", kind: "find", desc: "A sprig of thyme bound with a red ribbon: a beloved's answer." };
for (const def of Object.values(CHAMPIONS)) ITEMS[def.gift.id] = { id: def.gift.id, name: def.gift.name, greek: def.gift.greek, kind: "find", value: 0, desc: `${def.gift.desc} ${def.gift.carry} ${def.gift.home}` };
export const CHAMP_ICON_IDS = ["LoveRibbon", "LoveToken", ...Object.values(CHAMPIONS).map((d) => d.gift.id)];
