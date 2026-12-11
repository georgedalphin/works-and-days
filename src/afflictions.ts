/**
 * What too much Kleos and too much Pathos do to a life (beside the dawn reckonings in state.ts).
 *
 * Notoriety (Kleos past your Erudition): admirers come to find you and trail after you; friendships sour faster
 * (state.ts addRel); and now and then someone who would have talked with you challenges you instead.
 * Madness (Pathos past your Will): what you say comes out strange and frightening, and people recoil; your steps wander;
 * and now and then a fit takes you: you dance like a satyr, or find yourself crawling and can't stop.
 * The farther past the limit, the more of all of it.
 */
import type { GameState } from "./state";

/** How far past the limit (0 when within it). */
export const notoX = (G: GameState) => Math.max(0, G.data.currencies.Kleos - G.erudition);
export const madX = (G: GameState) => Math.max(0, G.data.currencies.Pathos - G.will);

/** Admirers: how often one comes (a roll every FAN_EVERY seconds), how many at once, how long they stay. */
export const FAN_EVERY = 20, FAN_MAX = 3;
export const fanChance = (x: number) => Math.min(0.55, 0.12 + 0.08 * x);
export const FAN_GREET = [
  "Is it you? It is! I knew it was you!", "They sing about you at the well, you know.", "May I walk with you a little? Only a little.",
  "My cousin swears he saw you once. Now I have!", "Tell me it's true, what they say you did!",
];
export const FAN_LINES = [
  "Is it true what they say?", "Wait for me!", "Everyone will want to hear about this.", "Can I touch your cloak? For luck.",
  "I'm going to tell my children about today.", "Where are we going?", "Do you remember me? From before?", "Show us how you did it!",
];
export const FAN_GIFTS: [string, number][] = [["Figs", 2], ["Bread", 1], ["Honey", 1], ["Olives", 3], ["Wine", 1]];

/** A challenge instead of a talk: how likely (once a day for each person), and the contests. */
export const challengeChance = (x: number) => Math.min(0.4, 0.1 + 0.06 * x);
export interface Challenge { arete: string; dare: string; win: string; lose: string }
export const CHALLENGES: Challenge[] = [
  { arete: "Kratos", dare: "wrestle them, here and now", win: "You put them on their back in the dust. They get up laughing, and a little in awe.", lose: "They throw you, and stand over you grinning. People saw." },
  { arete: "Logos", dare: "answer the riddle they've been saving for someone like you", win: "You answer it before they've finished asking. They go quiet, then laugh, and bow.", lose: "You stumble over it, and they tell you the answer slowly, as if to a child." },
  { arete: "Aiolos", dare: "race them to the next tree and back", win: "You're back before they've touched the tree. They come in puffing, shaking their head.", lose: "They beat you by three strides, and turn to make sure you saw it." },
  { arete: "Thymos", dare: "hold their stare and not look away", win: "Their eyes water first. They look away, and mutter that you'll do.", lose: "You blink first. They snort and turn their back on you." },
  { arete: "Kardia", dare: "drink with them, cup for cup", win: "They are under the table, and you are still upright and singing.", lose: "You wake on the ground with a sore head and the story already going round." },
];

/** Madness in talk: how likely a word comes out wrong, and what you hear yourself say, and what they do. */
export const madChance = (x: number) => Math.min(0.65, 0.12 + 0.1 * x);
export const MAD_SAY = [
  "You hear yourself tell them that the birds have been counting their children.",
  "You explain, very calmly, that you've been dead for some days now.",
  "You ask them whose teeth those are, in their mouth.",
  "You tell them the river told you their name, and what they did.",
  "You laugh, and keep laughing, and can't remember what was funny.",
  "You whisper that the gods are hungry, and that you know what they eat.",
  "You tell them you can hear the bees inside their head.",
  "You tell them, tenderly, that their shadow has been following someone else.",
];
export const MAD_REACT = [
  "backs away from you, white-faced.", "makes the sign against the evil eye and won't meet your look.", "stares at you, and then quietly moves so the table is between you.",
  "says nothing at all, and you can see them deciding to forget you were here.", "goes very still, the way people do near a dog that might bite.",
];

/** Madness in the body: how the steps wander (radians at most), and how often a fit takes you (per second). */
export const madWobble = (x: number) => Math.min(0.7, 0.12 + 0.08 * x);
export const madFitChance = (x: number) => Math.min(0.02, 0.003 + 0.002 * x);
export const FIT_START = {
  dance: "Your feet start to move by themselves: you're dancing, kicking up your heels like a satyr, and you can't stop.",
  crawl: "You find yourself on your hands and knees, crawling, desperate to be somewhere, and you can't make yourself stand.",
};
