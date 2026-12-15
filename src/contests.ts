/**
 * Contests (Dec 15): wrestling, the footrace and debate, each a short game in its own panel (UIScene.contest). Your
 * hands decide them; your Aretai and Expertise shape them (how hard you push, how long your wind lasts, how early you
 * read a man's weight or an argument coming); they cost Energy; Kleos can bring the crowd to its feet once; a god you
 * stand well with can be prayed to first. They come at festivals and the gymnasion, from anyone who fancies a wager,
 * and at a king's table, for a boon.
 *
 * This file holds the rules and the words; nothing here draws.
 */
import type { GameState } from "./state";

export type ContestKind = "wrestle" | "race" | "debate";
/** Someone to beat: a name, and how good (1 a child at it, 5 a fair village hand, 8 a king's champion). */
export interface Foe { name: string; female?: boolean; lv: number }
export interface ContestSpec {
  kind: ContestKind;
  title: string; sub: string;
  /** One for a bout or a debate; up to three in a race. */
  foes: Foe[];
  /** How many are watching (Kleos for a win before a crowd, and the crowd's roar at all). */
  crowd: number;
  /** A debate's question. */
  topic?: string;
  /** The diaulos: down the track and back, with a turn at the post. */
  long?: boolean;
  /** What's riding on it, said before you start. */
  stakes?: string;
}
export interface ContestResult { place: number; of: number; win: boolean; skipped: boolean; words: string }

/** The Arete that leads, the god to pray to first, and the Energy it takes. */
export const CONTEST: Record<ContestKind, { arete: string; god: string; energy: number; name: string; ex: string }> = {
  wrestle: { arete: "Kratos", god: "Hermes", energy: 15, name: "a bout", ex: "fist" },
  race: { arete: "Aiolos", god: "Apollo", energy: 12, name: "a race", ex: "sprint" },
  debate: { arete: "Logos", god: "Athena", energy: 5, name: "a dispute", ex: "oratory" },
};
export const FALLS = 3;
export const DEBATE_ROUNDS = 5;

// ---------------------------------------------------------------- debate
/** The four kinds of argument, and what each answers best: the gods outweigh the heart, the heart outweighs bare facts, facts outweigh custom, and custom (the fathers who read the oracles) outweighs a man's own word for the gods. */
export type Claim = "gods" | "custom" | "fact" | "feeling";
export const CLAIMS: Claim[] = ["gods", "custom", "fact", "feeling"];
export const BEATS: Record<Claim, Claim> = { gods: "feeling", feeling: "fact", fact: "custom", custom: "gods" };
export const CLAIM_NAME: Record<Claim, string> = { gods: "the gods", custom: "custom", fact: "what is known", feeling: "the heart" };
export const CLAIM_COLOR: Record<Claim, number> = { gods: 0xe0b040, custom: 0x8a6a4a, fact: 0x6a9ac8, feeling: 0xc05060 };
export interface Card { kind: Claim; power: number; name: string }
/** What a reply of this kind does against a claim of that kind: +2 if it answers it, −1 if it's answered by it. */
export const answerBonus = (reply: Claim, claim: Claim) => (BEATS[reply] === claim ? 2 : BEATS[claim] === reply ? -1 : 0);

export const TOPICS = {
  village: ["whether the miller's dam steals the river from the farms below", "whether a stranger may graze the common in a dry year", "whether wine should be mixed with water or drunk neat", "whether a girl may run in the races", "whether the old well or the new spring gives the sweeter water", "whether owls are lucky or unlucky", "whether figs are better fresh or dried"],
  wager: ["that a man's word is worth more than his oath", "that the hare is faster than the hound, given a start", "that the sea is older than the mountains", "that rain on a feast-day is a blessing", "that a good cook is worth more than a good smith"],
  king: ["whether a king should forgive a thief who stole to feed his children", "whether guest-right covers an enemy at your door", "whether the gods love the rich or the poor", "whether it is better to be feared or loved", "whether a city's walls or its men keep it safe", "whether the dead can be wronged"],
};
const pickOf = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
/** What the other side says, by the kind of argument. */
export function claimLine(kind: Claim, foe: string): string {
  return pickOf({
    gods: [`${foe} lifts a hand to the sky. "The gods have shown us; I need say no more."`, `"Zeus himself decided this when the world was young," says ${foe}.`, `"The priestess at the shrine had a sign on it. Ask her."`],
    custom: [`"It has always been so. My father's father did it this way."`, `${foe} folds ${"their"} arms. "Every village in the land does it so. Are they all fools?"`, `"There's an old law, older than any of us."`],
    fact: [`"Look at it. Count it. Anyone can see," says ${foe}.`, `${foe} ticks it off on ${"their"} fingers: this, and this, and this.`, `"I've seen it with my own eyes, three times over."`],
    feeling: [`${foe}'s voice shakes. "Think of the children. Have you no heart?"`, `"How would you feel, if it were you?" ${foe} asks the crowd, and some of them nod.`, `"It's shameful. Shameful!" ${foe} nearly weeps.`],
  }[kind]);
}
/** Your arguments: a few plain ones of each kind, more for what you know (lore), the old stories (Legends), your heart (Pneuma) and the gods who know you. */
export function deckFor(G: GameState, loreNames: { id: string; name: string }[]): Card[] {
  const d: Card[] = [];
  for (const k of CLAIMS) for (let i = 0; i < 2; i++) d.push({ kind: k, power: 1, name: { gods: "An appeal to the gods", custom: "What the fathers did", fact: "What anyone can see", feeling: "An appeal to the heart" }[k] });
  const known = loreNames.filter((l) => G.lore(l.id) >= 1).sort(() => Math.random() - 0.5).slice(0, 6);
  for (const l of known) d.push({ kind: "fact", power: G.lore(l.id) >= 2 ? 3 : 2, name: `What you know of ${l.name.toLowerCase()}` });
  for (let i = 0; i < Math.min(3, G.ex("legends")); i++) d.push({ kind: "custom", power: 2, name: pickOf(["The old story of Deukalion's flood", "What Hesiod says of it", "The tale of the two brothers", "What the heroes did at Thebes"]) });
  if ((G.data.aretai.Pneuma ?? 3) >= 5) d.push({ kind: "feeling", power: 2, name: "A word from the heart" }, { kind: "feeling", power: 2, name: "A story of your own" });
  for (const [god, f] of Object.entries(G.data.favor)) if (f >= 4) d.push({ kind: "gods", power: 2, name: `As ${god} is my witness` });
  return d.sort(() => Math.random() - 0.5);
}

// ---------------------------------------------------------------- the people you meet
/** A foe's aretai, from how good they are. */
export const foeAreta = (f: Foe, kind: ContestKind) => Math.max(1, Math.min(12, f.lv + (kind === "race" ? 0 : 0)));
/** Their stake against yours: the better known you are, the less they'll give you. */
export function wagerOdds(tier: number): number { return [2, 1.5, 1, 0.75, 0.5, 0.5][Math.max(0, Math.min(5, tier))]; }
/** Will this person propose a contest today (about one in seven; more if you beat them before)? Same answer all day. */
export function offersToday(id: string, day: number, beatBefore: boolean, sure?: number): ContestKind | null {
  let h = day * 2654435761; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 2246822519) >>> 0;
  const roll = (h % 1000) / 1000, chance = sure ?? (beatBefore ? 0.3 : 0.14);
  if (roll >= chance) return null;
  return (["wrestle", "race", "debate"] as ContestKind[])[(h >>> 10) % 3];
}
/** How someone puts it, proposing a contest. */
export function proposal(kind: ContestKind, name: string, rematch: boolean, topic: string): string {
  if (rematch) return pickOf([`"You!" ${name} points at you. "I've been practising. Again: same stakes, doubled."`, `"Not so fast," says ${name}. "I want that back. Another go, double or nothing?"`]);
  return pickOf({
    wrestle: [`${name} looks you up and down. "You've got shoulders. Fancy a fall or two, for a few obols? Nobody's watching."`, `"I was the best wrestler in my year," ${name} says, cracking ${"their"} knuckles. "Still am. Want to find out, for a wager?"`],
    race: [`"See that tree?" ${name} points. "First one there and back. I'll put silver on it."`, `${name} stretches a leg. "I've been sitting all day. Race you, for a little silver?"`],
    debate: [`"Here's one for you," says ${name}. "I'll wager you can't argue me out of this: ${topic}."`, `${name} has been arguing with everybody about ${topic.replace(/^that /, "how ").replace(/^whether /, "whether ")}. "You, then. Take the other side, for a wager."`],
  }[kind]).replace(/\btheir\b/g, "their");
}
