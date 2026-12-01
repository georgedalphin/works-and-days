/**
 * Errands: simple quests that send you somewhere. People in the village, on the road and on the farms ask for help:
 * find a thing they lost out in a certain stretch of country, bring home an animal that strayed, or go into the cave
 * after someone who went in and didn't come out. One at a time; forgiving about time; some of them end in a fight.
 */
import { ITEMS } from "./data";
import type { Folk } from "./folk";

export type ErrandKind = "lost" | "stray" | "rescue" | "message" | "fetch" | "escort";
/** Who asked, and where you go back to them: a villager or a village household (the village), a traveler (they wait at the inn), a farm (its screen). */
export interface Giver { type: "villager" | "house" | "road" | "farm" | "hut"; id: string; name: string; female: boolean; farmKey?: string; hutKey?: string }
export interface Errand {
  kind: ErrandKind; from: Giver; where: string; // the screen key (for a rescue: the cave's screen)
  level?: number; // a rescue: the cave level they're on
  item?: string; // a lost thing's item id
  beast?: "goat" | "sheep"; young?: boolean; // a stray
  person?: { name: string; female: boolean; why: string; rel: string; look?: string }; // a rescue, or the one you walk with
  dest?: { key: string; kind: "farm" | "hut" }; // a message: where it goes
  need?: number; got?: number; terrain?: number; forage?: string; // a fetch: how many, how many gathered fresh, from which land, what (forage id)
  msg?: number; // a message: which (MESSAGES)
  ambushed?: string[]; // an escort: screens where trouble has already come
  folk?: Folk; // an escort: how the one you walk with looks
  fight: boolean; // something waits there
  spot?: [number, number]; // where it lies (chosen on first arrival)
  posted: number; due: number;
  state: "out" | "found" | "leading" | "rescued" | "done" | "failed";
  reward: { silver: number; gift?: string; rel: number; kleos: number; favor?: string };
  story: string;
}

/** The lost things: their items, and how they were lost. */
export const LOST: { item: string; name: string; greek: string; how: string[] }[] = [
  { item: "LostRing", name: "Bronze ring", greek: "daktylios", how: ["my father's ring. It slipped off my finger while I was cutting brush out there, and I couldn't find it in the grass", "a ring I was given on my wedding day. The cord broke, out there, and I didn't notice till I stopped to rest"] },
  { item: "LostSatchel", name: "Leather satchel", greek: "pera", how: ["my satchel, with my good tools in it. I set it down to drink at dusk and walked off without it", "a satchel of things I was carrying for my brother. I put it down to chase off a fox, and then I couldn't find it"] },
  { item: "LostFigurine", name: "Clay goddess", greek: "koroplathos", how: ["a little clay goddess, my mother's mother's. It fell out of my pack somewhere out there", "the household goddess, painted. I took her to show a friend, and she fell from my basket on the way"] },
  { item: "LostKnife", name: "Bone-handled knife", greek: "machaira", how: ["my good knife, the bone-handled one. I dropped it chasing a hare and never found it again", "my father's knife. I lost it out there when a boar chased me up a tree"] },
];
for (const l of LOST) ITEMS[l.item] = { id: l.item, name: l.name, greek: l.greek, value: 0, kind: "find", desc: "Someone lost this out in the wild. Bring it back to them (your journal, J, says who)." };

/** Why someone went into the cave, and who they are to the one asking. */
export const RESCUE_WHY = [
  "went into the cave after cave moss for remedies two days ago, and hasn't come back",
  "went in after a kid that strayed into the dark, and the kid came out alone",
  "went treasure-hunting: the old men say there's silver down there. That was days ago",
  "went in on a dare, with one lamp, and the lamp would be out by now",
  "was gathering bat dung for the fields at the cave mouth, and went too far in",
];
export const RESCUE_REL = { m: ["my brother", "my son", "my husband", "the young shepherd who works for us", "my cousin"], f: ["my sister", "my daughter", "my wife", "the herbwoman who lives by us", "my cousin"] };

/** How a beast strayed. */
export const STRAY_HOW = {
  goat: ["My best nanny goat broke through the fence and went off", "A goat of mine slipped her tether and ran"],
  sheep: ["A ewe of mine wandered off from the flock", "One of my ewes took fright at a wolf and ran"],
  goatYoung: ["My kid wandered off after the flock came home", "A kid got through the hedge and was gone"],
  sheepYoung: ["A lamb of mine wandered off from its mother", "A lamb got through the hedge and was gone"],
};

/** What people give besides silver, by who they are. */
export const GIFTS: Record<string, string[]> = {
  theron: ["Millet", "Barley", "Chickpeas"], eudora: ["Bread", "Wine", "Cheese"], myrrhine: ["Wine", "Honey", "Laurel"], lykos: ["Knife", "Copper", "Arrow"],
  road: ["Amber", "OldCoin", "Fibula", "Figurine"], farm: ["Cheese", "Honey", "OliveOil", "Wool"], house: ["Bread", "Cheese", "Honey", "Wine"],
};

/** A beast that keeps a place where a lost thing lies, by land. */
export const LAIR: Record<number, string> = { 1: "wolf", 2: "boar", 3: "wolf", 4: "wolf", 5: "boar", 7: "boar", 8: "jackal", 9: "wolf", 10: "jackal", 11: "jackal", 12: "wolf" };
/** What waits in the cave by the one you've come for, by kind of cave. */
export const CAVE_FOES: Record<string, [string, number]> = { common: ["wolf", 2], sacred: ["bear", 1], chthonic: ["skeleton", 2] };

/** Days allowed (forgiving, to begin with). */
export const DUE: Record<ErrandKind, number> = { lost: 14, stray: 7, rescue: 6, message: 8, fetch: 8, escort: 3 };

/** What a message is about, and the answer that comes back. */
export const MESSAGES: [string, string][] = [
  ["an invitation to my daughter's wedding, at the next new moon", "\"Tell them we'll come, and bring a goat for the feast.\""],
  ["word that my brother is sick, and asks for them", "\"Tell him we'll come as soon as the work allows. Tell him to keep warm.\""],
  ["an offer for their spare ox, and what I'll pay", "\"Too little. Tell him half again, and it's his.\""],
  ["a reckoning of what they still owe me for the seed", "They read it and grimace. \"Tell him he'll have it at harvest. All of it.\""],
  ["a warning: wolves have been at the folds near us", "\"We've seen them too. Tell them we'll keep the dogs out.\""],
];
export const MESSAGE_ITEM = "Tablet";
ITEMS[MESSAGE_ITEM] = { id: MESSAGE_ITEM, name: "Sealed tablet", greek: "deltos", value: 0, kind: "find", desc: "A folded wax tablet, tied and sealed: a message you've promised to carry. The journal (J) says where." };

/** Why a traveler wants company on the road to the village. */
export const ESCORT_WHY = [
  "I've walked alone for three days, and the last stretch is the worst, they say. Would you walk with me to the village?",
  "There are wolves on this road; I heard them last night. Walk me to the village and I'll pay you for it.",
  "I'm carrying my whole year's earnings. If you'd see me safe to the village, I'd sleep easier.",
  "My feet are blistered and my eyes aren't what they were. Would you show me the way to the village?",
];
/** Fetch: the turn of phrase for what it's wanted for. */
export const FETCH_WHY = ["for a remedy my mother swears by", "for the festival", "for my wife, who's craving it", "for the household shrine", "to dye with", "for a poultice", "because mine failed this year"];
