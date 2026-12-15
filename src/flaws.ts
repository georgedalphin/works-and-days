/**
 * Hamartia (the fatal flaw) and Astheneia (the weakness the body never outgrows), made to bite.
 *
 * Weakened: the Core Rules don't number it, so here it is −1 to every check and Essence refilling a quarter slower,
 * shown on the HUD with why, until the flaw's need is met (or, for the day's flaws, the next dawn).
 * The eight bodily Astheneiai add 1 Vitality to a blow that meets their condition ("+2 damage" on the rules' scale).
 */
import type { GameState } from "./state";
import { WEAR } from "./gear";

let G!: GameState;
export const bindFlaws = (g: GameState) => { G = g; };

export interface FlawData {
  /** The last day each kind of thing happened (love, pray, kleos, fight, far, mind). */
  day: Record<string, number>;
  /** Labor today: [day, how much]. */
  labor: [number, number];
  /** Weakened: why, and what would mend it. */
  weak: { why: string; mend: string } | null;
  /** What hurt you last (Vengeful Persistence). */
  foe?: string;
  /** The day the flaw last took hold. */
  since?: number;
}
export const newFlaws = (day: number): FlawData => ({ day: { love: day, pray: day, kleos: day, fight: day, far: day, mind: day }, labor: [day, 0], weak: null });
const F = () => (G.data.flaw ??= newFlaws(G.dayNumber));
const ham = () => G.data.birth?.hamartia[0] ?? "";

interface Rule {
  /** Note events that weaken you, with why. */
  hurt?: Record<string, string>;
  /** Note events (or prefixes ending ":") that mend it. */
  mend: string[];
  mendWords: string;
  /** Mended by the dawn as well. */
  dawn?: boolean;
  /** Checked each second: why you are weakened now, or null. */
  check?: (f: FlawData, today: number) => string | null;
}
const afterNoon = () => G.data.clock >= G.daylight * 0.5;

export const RULES: Record<string, Rule> = {
  "Love Thirst": { mend: ["love", "warm"], mendWords: "a warm word: a talk with a friend, a gift gladly taken, a talk that goes warmly, or someone dear speaking their love", dawn: true,
    check: (f, t) => (afterNoon() && f.day.love !== t ? "no one has shown you any warmth today" : null) },
  "Unyielding Honor": { hurt: { dishonor: "your honor has been injured" }, mend: ["honor", "kill:"], mendWords: "standing your ground, or a fight won", dawn: true },
  "Ancestral Burden": { hurt: { dead: "the dead remind you of the ancestor whose crimes you carry" }, mend: ["ancestors", "graveOffer", "offer"], mendWords: "an offering at any shrine or grave, a rite for the ancestors, or the dawn", dawn: true },
  "Fatal Curiosity": { hurt: { unexplored: "you left something unexplored behind you" }, mend: ["landmark", "cave"], mendWords: "searching a place of note", dawn: true },
  "Vengeful Persistence": { hurt: { escaped: "something that hurt you got away" }, mend: [], mendWords: "killing one of its kind (or three days, for the grudge to dull)" },
  "Intellectual Pride": { hurt: { studyFail: "you were shown wrong about what you thought you knew" }, mend: ["study"], mendWords: "getting the next study right" },
  "Legal Rigidity": { hurt: { crime: "you have seen the law flouted" }, mend: ["justice", "kill:brigand"], mendWords: "seeing it put right: robbers driven off, a thief caught", dawn: true },
  "Far-Sightedness": { mend: ["study", "explore", "omen", "landmark"], mendWords: "lifting your eyes: a study, new country, an omen", dawn: true,
    check: (f, t) => (f.labor[0] === t && f.labor[1] >= 40 && f.day.mind !== t ? "a whole day bent over the work in front of you" : null) },
  "Oracular Dependence": { mend: ["pray", "offer", "omen"], mendWords: "a prayer, an offering, or an omen read", dawn: true,
    check: (f, t) => (afterNoon() && f.day.pray !== t ? "no word from the gods today" : null) },
  "Wanderlust": { mend: ["far"], mendWords: "going two stadia out or more",
    check: (f, t) => (t - f.day.far >= 4 ? "too many days in the same few fields" : null) },
  "Battle Ecstasy": { mend: ["fight", "kill:"], mendWords: "a fight",
    check: (f, t) => (t - f.day.fight >= 4 ? "too long without a fight" : null) },
  "Glory Hunger": { mend: ["kleos", "praise", "errand"], mendWords: "praise: Kleos earned, your deeds told, a job done for someone, a race won, or being known on sight", dawn: true,
    check: (f, t) => (afterNoon() && f.day.kleos !== t ? "no one has sung your praise today" : null) },
};

const DAYS: Record<string, string> = { warm: "love", praise: "kleos", errand: "kleos", love: "love", pray: "pray", offer: "pray", omen: "pray", kleos: "kleos", fight: "fight", far: "far", study: "mind", explore: "mind", landmark: "mind" };

function weaken(why: string, mend: string) {
  const f = F(); if (f.weak?.why === why) return;
  const was = !!f.weak; f.weak = { why, mend }; if (!was) f.since = G.dayNumber;
  if (!was) G.say(`Your flaw takes hold: ${why}. You are weakened (−1 to every check, Essence slower) until ${mend}. (${ham()})`);
}
function mend(words = "") {
  const f = F(); if (!f.weak) return; f.weak = null;
  G.say(`The weight lifts${words ? `: ${words}` : ""}. You are yourself again.`);
}

/** Every G.note: record the day, weaken or mend by the flaw's rule. */
export function flawNote(ev0: string) {
  // A talk with a friend (Friend, 4, or warmer) is warmth (Love Thirst).
  const ev = ev0.startsWith("chat:") && G.rel(ev0.slice(5)) >= 4 ? "warm" : ev0;
  const f = F(), t = G.dayNumber, d = DAYS[ev] ?? (ev.startsWith("kill:") ? "fight" : undefined);
  if (d) f.day[d] = t;
  if (ev === "omen") f.day.mind = t;
  if (ev.startsWith("kill:") && f.foe && ev === `kill:${f.foe}`) { const was = f.weak && ham() === "Vengeful Persistence"; f.foe = undefined; if (was) mend("vengeance is yours"); }
  const r = RULES[ham()]; if (!r) return;
  if (r.hurt?.[ev]) { weaken(r.hurt[ev], r.mendWords); return; }
  if (f.weak && r.mend.some((m) => (m.endsWith(":") ? ev.startsWith(m) : ev === m))) mend();
}
/** Each second: the day's flaws. */
export function flawTick() {
  const r = RULES[ham()]; if (!r?.check) return;
  const why = r.check(F(), G.dayNumber);
  if (why) weaken(why, r.mendWords);
}
/** At dawn: the day's flaws lift. */
export function flawDawn(): string | null {
  const f = F(), r = RULES[ham()];
  f.labor = [G.dayNumber, 0];
  if (f.weak && r?.dawn) { f.weak = null; return "Your flaw lies quiet with the new day."; }
  if (f.weak && ham() === "Vengeful Persistence" && G.dayNumber - (f.since ?? G.dayNumber) >= 3) { f.weak = null; f.foe = undefined; return "Three days on, the grudge has dulled. You let it go, for now."; }
  return null;
}
/** A piece of labor (Far-Sightedness counts them). */
export function flawLabor(n = 1) { const f = F(); if (f.labor[0] !== G.dayNumber) f.labor = [G.dayNumber, 0]; f.labor[1] += n; }
export const weakNow = () => !!G.data.flaw?.weak;
/** Something hurt you (Vengeful Persistence remembers what). */
export function flawHurtBy(kind: string) { const f = F(); if (f.weak && ham() === "Vengeful Persistence" && f.foe) return; f.foe = kind; }

// ---------------------------------------------------------------- Astheneia: the body's weakness
export type BlowKind = "blade" | "arrow" | "spear" | "fire" | "sky";
export const BLOW_WEAK: Record<string, { kind: BlowKind; when: () => boolean; words: string }> = {
  "Wine and blades": { kind: "blade", when: () => G.count("Wine") > 0 || FLAW_TALK.feast, words: "wine is near, and blades find you" },
  "Rain and arrows": { kind: "arrow", when: () => G.data.weather === "rain", words: "rain, and arrows find you" },
  "Meals and blades": { kind: "blade", when: () => G.absHour - (G.data.ateAt ?? -99) < 1.5, words: "you have just eaten, and blades find you" },
  "Fire in armor": { kind: "fire", when: () => Object.values(G.data.worn).some((id) => !!WEAR[id ?? ""]?.cover?.length), words: "fire, and your armor holds the heat" },
  "Coin and blades": { kind: "blade", when: () => G.data.silver >= 10, words: "coin weighs at your belt, and blades find you" },
  "Speech and arrows": { kind: "arrow", when: () => performance.now() - FLAW_TALK.at < 8000, words: "the words still in your mouth, and arrows find you" },
  "Silence and spears": { kind: "spear", when: () => performance.now() - FLAW_TALK.at > 120000, words: "after a long silence, and spears find you" },
  "The open sky": { kind: "sky", when: () => G.data.weather === "clear", words: "under the open sky, and sickness finds you" },
};
/** When you last spoke (the talk panel). */
export const FLAW_TALK = { at: 0, said: 0, feast: false };
/** Extra Vitality a blow costs you through your Astheneia (0 or 1), and says so now and then. */
export function astheneiaExtra(kind: BlowKind): number {
  const a = G.data.birth?.astheneia[0]; const w = a ? BLOW_WEAK[a] : undefined;
  if (!w || w.kind !== kind || !w.when()) return 0;
  if (performance.now() - FLAW_TALK.said > 8000) { FLAW_TALK.said = performance.now(); G.say(`Your old weakness: ${w.words}. (${a}: +1 to the wound)`); }
  return 1;
}
