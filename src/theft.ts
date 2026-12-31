/**
 * The thief's trade (Dec 15, George): picking pockets, lifting from stalls, breaking in by night, rustling a farm's
 * flock, robbing travelers on the road, robbing graves and temples, and the fence who buys what can't be explained.
 *
 * Stolen things carry `from` (the place they were taken: "village", "wild:x,y"): sold back in that place they may be
 * known. Every theft raises suspicion in its place (it fades a point every two days); suspicion makes folk watchful.
 * Caught, you pay back twice the worth (as Athenian law had it), or take a flogging for what you can't pay, and the
 * place shuts its doors to you for a few days. A thief caught by night is beaten too: the law let a householder kill
 * one. Hermes, god of thieves, smiles on a clean theft no one saw, and frowns on a clumsy one; Zeus guards guests,
 * hosts and the poor.
 *
 * Pure rules here; the scenes (main.ts) do the doing. Must not import main or folk.
 */
import type { GameState } from "./state";
import { ITEMS, RECIPES } from "./data";
import { WEAR } from "./gear";
import { WEAR_IDS } from "./wear";
import { BUYERS } from "./trade";

export interface TheftRec {
  /** Suspicion by place: its level and the day it was last brought up to date. */
  sus: Record<string, { v: number; day: number }>;
  /** Places whose doors are shut to you, until this day. */
  banned: Record<string, number>;
  /** Houses broken into (key → day), so one house isn't robbed twice in a week. */
  broke: Record<string, number>;
  /** Thefts done, and times caught. */
  done: number; caught: number;
  /** The day Hermes' cap last hid you. */
  capDay?: number;
  /** Flocks driven off: farm key → { day, n, tracks (how plain the trail) }. */
  rustled: Record<string, { day: number; n: number; plain: number; settled?: boolean }>;
  /** (Dec 31) Homes in the wild where you were caught stealing: they come at you whenever you show your face (place → day). */
  hostile?: Record<string, number>;
}
export const newTheft = (): TheftRec => ({ sus: {}, banned: {}, broke: {}, done: 0, caught: 0, rustled: {} });
export const theftOf = (G: GameState): TheftRec => (G.data.theft ??= newTheft());

/** Suspicion fades a point every this many days. */
export const SUS_FADE = 2;
/** At this suspicion a house keeps its dog loose at night; at this, the village sets a watchman. */
export const SUS_DOG = 5, SUS_WATCH = 8;
/** Days a place shuts you out when you're caught there. */
export const BAN_DAYS = { village: 3, other: 5 };
/** A house isn't worth breaking into again for this many days. */
export const BREAK_AGAIN = 7;

export function suspicion(G: GameState, place: string) {
  const t = theftOf(G), s = t.sus[place]; if (!s) return 0;
  const days = G.dayNumber - s.day; if (days >= SUS_FADE) { s.v = Math.max(0, s.v - Math.floor(days / SUS_FADE)); s.day += Math.floor(days / SUS_FADE) * SUS_FADE; }
  return s.v;
}
export function raiseSus(G: GameState, place: string, n: number) {
  const v = suspicion(G, place), t = theftOf(G);
  t.sus[place] = { v: Math.min(12, v + n), day: t.sus[place]?.day ?? G.dayNumber };
}
/** Are this place's doors shut to you? */
export const shunned = (G: GameState, place: string) => (theftOf(G).banned[place] ?? -1) > G.dayNumber;
export function shunWords(G: GameState, place: string) {
  const d = (theftOf(G).banned[place] ?? 0) - G.dayNumber;
  return pick([`"Thief! You've got a nerve, showing your face here."`, `"Get away from my door. We know what you are."`, `"Not you. Not after what you did."`]) + ` (They won't deal with you for ${d === 1 ? "another day" : `${d} more days`}.)`;
}

/** Your hand at a theft: Metis, Hermes' boon, Sleight of Hand, less the place's watchfulness. */
export function thiefSkill(G: GameState, place: string, ex = "sleight") {
  return (G.data.aretai.Metis ?? 3) + G.boon("Hermes") + G.ex(ex) - Math.floor(suspicion(G, place) / 3) + (G.grace("Hermes") >= 4 ? 1 : 0);
}

/** A clean theft no one saw: Hermes is pleased, a little. */
export function cleanTheft(G: GameState, place: string, sus = 1): string {
  const t = theftOf(G); t.done++; raiseSus(G, place, sus);
  G.note("steal"); G.practice("sleight", 2);
  const before = G.favor("Hermes"); G.addFavor("Hermes", 1, 10);
  return G.favor("Hermes") > before ? " Somewhere, Hermes laughs." : "";
}

/** Robbing a host who fed you, a guest, or the poor: Zeus, who guards them, takes note. */
export function wrongedXenia(G: GameState, why: string): string {
  G.addFavor("Zeus", -1); G.earn("Hubris", 1, why);
  return ` Zeus, who guards guests and the poor, saw it. (Zeus −1, Hubris +1)`;
}

/**
 * Caught at it. Pay back double what it was worth (a flogging for what you can't), the place shuts you out, friendships
 * break, Hermes frowns at the clumsiness. Returns what happened, in words.
 */
export function caught(G: GameState, o: { place: string; worth: number; who: string; relId?: string; night?: boolean; village?: boolean; quiet?: boolean }): string {
  const t = theftOf(G); t.caught++;
  const owe = Math.max(2, Math.round(o.worth * 2)), paid = Math.min(G.data.silver, owe), short = owe - paid;
  G.data.silver -= paid;
  const out: string[] = [];
  out.push(paid ? `You pay back twice its worth, ${paid} silver${short ? `, all you have` : ""}.` : "You have nothing to pay it back with.");
  if (short > 0) { const lash = Math.min(2, 1 + Math.floor(short / 16)); G.data.vitality = Math.max(1, G.data.vitality - lash); G.addFatigue(15); out.push(`For the rest, they flog you in front of everyone. (Vitality −${lash})`); }
  if (o.night) { G.data.vitality = Math.max(1, G.data.vitality - 2); out.push("A thief caught in a house by night may lawfully be killed. They beat you instead, and throw you out into the dark. (Vitality −3)"); }
  const days = o.village || o.place === "village" ? BAN_DAYS.village : BAN_DAYS.other;
  t.banned[o.place] = G.dayNumber + days;
  raiseSus(G, o.place, 4);
  if (o.relId) { G.addRel(o.relId, -3); }
  if (o.place === "village") for (const v of ["theron", "eudora", "lykos", "myrrhine"]) if (v !== o.relId) G.addRel(v, -1);
  G.addFavor("Hermes", -1); G.earn("Hubris", 1, "theft");
  G.note("caught");
  out.push(`Word goes round: no one here will deal with you for ${days} days. (Hermes −1: he has no love for a clumsy thief.)`);
  return out.join(" ");
}

/** Hermes' cap (grace 10): once a day, the first time you'd be seen at a theft, you aren't. */
export function hermesCap(G: GameState): boolean {
  const t = theftOf(G);
  if (G.grace("Hermes") < 10 || t.capDay === G.dayNumber) return false;
  t.capDay = G.dayNumber; return true;
}

// ---- What there is to take.
/** A purse lifted: by who carries it. */
export function purseOf(kind: "poor" | "common" | "trader" | "rich", r = Math.random) {
  const [lo, hi] = { poor: [0, 3], common: [2, 7], trader: [5, 14], rich: [10, 30] }[kind];
  return lo + Math.floor(r() * (hi - lo + 1));
}
/** What a house holds, by kind: a few things lie about, the strongbox holds the rest. */
export const HOUSE_GOODS: Record<string, { lying: [string, number][]; box: [string, number][]; silver: [number, number] }> = {
  village: { lying: [["Cheese", 2], ["Bread", 2], ["OliveOil", 1], ["Wine", 1], ["Honey", 1], ["Cloth", 1], ["Wool", 2]], box: [["Fibula", 1], ["OldCoin", 1], ["Amber", 1], ["Cloth", 2]], silver: [4, 14] },
  farm: { lying: [["Cheese", 2], ["Milk", 1], ["Wool", 2], ["Honey", 1], ["OliveOil", 1], ["Barley", 4], ["Wine", 1]], box: [["Fibula", 1], ["OldCoin", 1], ["Cloth", 1]], silver: [3, 10] },
  hut: { lying: [["Cheese", 1], ["Meat", 1], ["Hide", 1], ["Fiber", 3], ["Salt", 1]], box: [["OldCoin", 1]], silver: [0, 5] },
  treasury: { lying: [["WineAmphora", 1], ["PurpleCloth", 1], ["Fibula", 2]], box: [["GoldDust", 2], ["Electrum", 1], ["OldCoin", 3], ["Amber", 2]], silver: [30, 70] },
};
/** Grave goods, and a temple's offerings. */
export const GRAVE_GOODS: [string, number][] = [["OldCoin", 2], ["Fibula", 1], ["Amber", 1], ["GoldDust", 1], ["Amphora", 1]];
export const TEMPLE_GOODS: [string, number][] = [["OldCoin", 2], ["Fibula", 1], ["Figurine", 1], ["Garland", 2], ["Wine", 1]];

/** Worth of a stack of things (for restitution). */
export const worthOf = (got: [string, number][], silver = 0) => silver + got.reduce((n, [id, k]) => n + (ITEMS[id]?.value ?? 1) * k, 0);

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

// ---- The fence: buys anything, cheaply, and asks nothing. Stolen goods only fetch this much of their worth.
BUYERS.fence = { wants: { gem: 0.6, ore: 0.5, cloth: 0.5, clothes: 0.5, weapon: 0.45, armor: 0.45, tool: 0.45, pottery: 0.45, drink: 0.45, dairy: 0.4, honey: 0.4, wool: 0.45 }, rest: 0.35 };
/** What the fence pays for a stolen thing, against what he'd pay for a clean one: more, since no one else will take it. */
export const FENCE_STOLEN = 1.25;
/** The chance someone in the place it was taken from knows a stolen thing when you try to sell it there. */
export const KNOWN_CHANCE = 0.5;

// ---- The thief's things.
ITEMS.HookKey = { id: "HookKey", name: "Hook-key", greek: "balanagra", kind: "tool", value: 8, desc: "A bent bronze hook, the kind a householder uses to lift his own bolt through the hole in the door. A thief's tool, too: with it a bolt can be lifted quietly (Metis, Lockcraft)." };
ITEMS.DarkCloak = { id: "DarkCloak", name: "Dark cloak", greek: "chlaina melaina", kind: "wear", value: 14, desc: "A cloak of undyed black wool. By night it makes you hard to see: folk notice you creeping much later." };
ITEMS.FeltShoes = { id: "FeltShoes", name: "Felt shoes", greek: "piloi", kind: "wear", value: 6, desc: "Soft shoes of pressed wool. Quiet on any floor, and kind to the feet; they wear out fast on rough ground." };
ITEMS.Rope = { id: "Rope", name: "Rope", greek: "schoinos", kind: "material", value: 3, desc: "A coil of twisted fiber rope. Good for climbing a wall where there is no door." };
WEAR.DarkCloak = { slot: "back", cover: [["shoulders", 1]], weather: 1, wildStealth: 1, stealth: 1, blanket: true, look: { kind: "cloak", col: "#2c2a30" }, does: "+1 Stealth; by night folk see you creeping much later; a blanket when you sleep out." };
WEAR.FeltShoes = { slot: "feet", feet: 1, stealth: 1, look: { kind: "sandals", col: "#7a7266" }, does: "+1 Stealth: quiet steps. No stones stop you short. They wear out quickly." };
RECIPES.push(
  { out: "Rope", qty: 1, needs: [["Fiber", 4]], desc: "Twist fiber into a coil of rope." },
  { out: "HookKey", qty: 1, needs: [["Copper", 1]], desc: "A bent bronze hook for lifting a bolt through a door.", at: "forge" },
  { out: "DarkCloak", qty: 1, needs: [["Wool", 5]], desc: "The wool of black sheep, undyed and woven thick: a cloak for the night.", at: "loom" },
  { out: "FeltShoes", qty: 1, needs: [["Wool", 2]], desc: "Wool pressed into felt, shaped into soft shoes.", at: "loom" },
);
export const THEFT_ICON_IDS = ["HookKey", "DarkCloak", "FeltShoes", "Rope"];
WEAR_IDS.push("DarkCloak", "FeltShoes"); // (they wear, and show it)
/** Felt shoes wear this many times faster than other footwear. */
export const FELT_WEAR = 3;

// ---- Rustling: the morning after, the owners may follow the trail to your door.
/** The chance they follow the trail, by how plain it was (0: walked backward over stone, as Hermes did; 3: straight home). */
export const TRAIL_FOLLOWED = [0.05, 0.25, 0.5, 0.75];
/** A rustled flock is made up again after this many days. */
export const FLOCK_REPLACED = 30;
/** How many beasts a farm is still short (its flock is smaller until they've bought more). */
export const rustledLost = (G: GameState, screen: string) => { const r = theftOf(G).rustled[screen]; return r && G.dayNumber - r.day < FLOCK_REPLACED ? r.n : 0; };
export function rustleDawn(G: GameState): string[] {
  const out: string[] = [];
  for (const [screen, r] of Object.entries(theftOf(G).rustled)) {
    if (r.settled || G.dayNumber - r.day < 1) continue;
    r.settled = true;
    // (Dec 31) Cattle too ("cattle:x,y"): those home in your herd, or waiting at the farm for room. One still on the road with you isn't at your door yet.
    const mine = G.data.goats.filter((g) => g.stolen === screen), led = G.data.beasts.filter((b) => b.stolen === screen && !b.follow && !b.wait);
    if ((!mine.length && !led.length) || Math.random() >= TRAIL_FOLLOWED[Math.min(3, r.plain)]) continue;
    G.data.goats = G.data.goats.filter((g) => g.stolen !== screen); G.data.beasts = G.data.beasts.filter((b) => !led.includes(b));
    const n = mine.length + led.length, cattle = screen.startsWith("cattle:");
    const t = caught(G, { place: `wild:${screen.replace(/^cattle:/, "")}`, worth: (cattle ? 60 : 20) * n, who: "the farmer" });
    out.push(`At first light the farmer and his sons come up your track, following the trail of hooves from their fold to yours. They take back their ${cattle ? (n > 1 ? `${n} cattle` : "cow") : n > 1 ? `${n} beasts` : "beast"}. ${t}`);
  }
  return out;
}
