/**
 * The month's thread (Dec 15): each month one of the Twelve, in the wheel's order from Hekatombaion, has a story
 * running in the world: optional, found rather than announced, unhurried, and gone with the month. Find a hook (a
 * villager troubled, golden hairs on a thorn, a grim miller) and it opens; ignore it and it costs nothing. A thread
 * begun and left unfinished resolves without you when the month turns, and you hear of it (a few days' grace if
 * you're at its last step). Finishing earns the god's keepsake. What you did, and let pass, is kept for the year's
 * reckoning (Skirophorion, Zeus: unseating a king, still to come).
 *
 * This file is the record and the turning of the months; the scenes (main.ts, threadTalk and friends) run the stories.
 * It imports nothing that imports the state (no folk.ts): the lovers are chosen on the scene side (loversFor).
 */
import type { GameState } from "./state";
import { SOUND } from "./audio";
import { KIT, kitFill, kitHint } from "./threadkit";

export interface ThreadRec {
  id: string; year: number; month: number;
  /** 0: not yet found; then each step of its story, in order. */
  stage: number;
  /** The day (dayNumber) before which the next step won't come: the story takes its time. */
  gate: number;
  done?: boolean;
  /** A thread at its last step when the month turned: the day it's still open until. */
  grace?: number;
  /** Failed tries at the step you're on (they make the next try a little easier). */
  tries?: number;
  vars: Record<string, string | number>;
}
export interface ThreadLog { id: string; god: string; year: number; outcome: "done" | "unfinished" | "passed" }

export interface ThreadDef {
  id: string; month: number; god: string; title: string;
  /** Which year of the three it's told in (1, the first, if not said): the months' stories turn with the years. */
  cycle?: number;
  /** The last step: a thread there when the month turns gets a few days' grace. */
  last: number;
  /** What the journal says at each step (from 1). */
  step: (r: ThreadRec, G: GameState) => string;
  /** What you hear at dawn, when the month turned on it unfinished. */
  offstage: (r: ThreadRec) => string;
  /** The keepsake: an item, given when the thread is done. */
  keepsake: string;
}

const v = (r: ThreadRec, k: string) => String(r.vars[k] ?? "");
export const THREADS: ThreadDef[] = [
  { id: "aphrodite_well", month: 0, god: "Aphrodite", title: "The quarrel at the well", last: 4, keepsake: "Kestos",
    step: (r, G) => [
      "",
      `Find out whether ${v(r, "bName")} still thinks of ${v(r, "aName")}.`,
      `Bring ${v(r, "aName")} a sprig of myrtle (you have ${G.count("Myrtle")}). Myrrhine keeps it for brides' crowns, and it grows in garden shrines and wedding groves.`,
      `Take ${poss(v(r, "aName"))} myrtle crown, and the message, to ${v(r, "bName")}.`,
      `Be at the village well at dusk, when ${v(r, "aName")} and ${v(r, "bName")} come to it.`,
    ][r.stage] ?? "",
    offstage: (r) => `Word in the village: ${v(r, "aName")} and ${v(r, "bName")} made it up in the end, at the well one evening, with no help from anyone. Or so they say.` },
  { id: "artemis_hind", month: 1, god: "Artemis", title: "The golden hind", last: 2,  keepsake: "HindHair",
    step: (r) => [
      "",
      `Follow the golden hind's trail: she ranges ${r.vars.dir ? `${v(r, "dir")} of where you found her hairs` : "the wild country"}. Look for golden-edged hoofprints; they lead toward her.`,
      `Lay hands on the golden hind without harming her: creep close (sneak) where she grazes. If she bolts, find her trail again.`,
    ][r.stage] ?? "",
    offstage: () => "Hunters at the inn say the golden hind has gone from the hills: back to Artemis, wherever the goddess keeps her. Nobody laid a hand on her." },
  { id: "demeter_mysteries", month: 2, god: "Demeter", title: "The Mysteries", last: 2, keepsake: "EleusisEar",
    step: (r, G) => [
      "",
      `Theron's seed-corn is blighted. Bring him 5 grain (millet, wheat or barley) of fine quality or better (you have ${fineGrain(G)}).`,
      `Make a kykeon (barley-groats, mint and milk), and from Boedromion 19 speak to Theron in the village, to walk with the procession to Eleusis (you have ${G.count("dish_kykeon")} kykeon).`,
    ][r.stage] ?? "",
    offstage: () => "The procession went down to Eleusis without you, torches in the dark and the jests at the bridge. Theron's field came up green again in the end: some say Demeter heard him anyway." },  { id: "hephaestus_tripod", month: 3, god: "Hephaestus", title: "Lykos' tripod", last: 3, keepsake: "SmithTongs",
    step: (r, G) => [
      "",
      `Bring Lykos 4 copper ore, and 6 wood to burn for charcoal (you have ${G.count("Copper")} copper, ${G.count("Wood")} wood).`,
      "Work the bellows and the hammer at Lykos' side, at the smithy (Techne).",
      "Carry the tripod to Myrrhine at the shrine for the Chalkeia, the smiths' feast on the last day of Pyanepsion.",
    ][r.stage] ?? "",
    offstage: () => "The Chalkeia came and went. Lykos finished the tripod one-handed, they say, cursing at every stroke, and it stands in the shrine now, a little crooked." },
  { id: "poseidon_wreck", month: 4, god: "Poseidon", title: "The storm-wrecked boat", last: 3, keepsake: "TritonShell",
    step: (r, G) => [
      "",
      `Search the shores, three stadia or more from home, for the wreck of ${v(r, "name")}'s boat.${r.vars.wx !== undefined ? ` (You found it ${v(r, "where")}.)` : ""}`,
      `Pour wine into the sea at the wreck, for Poseidon who let ${v(r, "name")} live (you have ${G.count("Wine")} wine).`,
      `Take ${poss(v(r, "name"))} word, and his bronze hook, back to Eudora at the inn.`,
    ][r.stage] ?? "",
    offstage: (r) => `A carter brings word to the inn: ${v(r, "name")} came ashore after the storm, half dead, and some shore-folk took him in. Eudora weeps, and laughs, and stands everyone a cup.` },
  { id: "hera_cuckoo", month: 5, god: "Hera", title: "The cuckoo in the storm", last: 2, keepsake: "Pomegranate",
    step: (r) => [
      "",
      `Feed the cuckoo by your hearth with seed or grain, once a day (${Number(r.vars.feeds ?? 0)} of 3).`,
      "See to the cuckoo by your hearth in the morning.",
    ][r.stage] ?? "",
    offstage: () => "One morning the cuckoo is gone from your hearth, though the door was barred all night. The cold seems to have gone with it." },
  { id: "athena_peplos", month: 6, god: "Athena", title: "A robe for the goddess", last: 2, keepsake: "BronzeOwl",
    step: (r, G) => [
      "",
      `Bring Myrrhine 3 linen cloth, and 1 dyed cloth for the border (you have ${G.count("Cloth")} cloth, ${dyedCloth(G)} dyed).`,
      "An old woman has been asking for you at the shrine. Speak with her there.",
    ][r.stage] ?? "",
    offstage: () => "The new robe went onto Athena's image at the month's end, Myrrhine says: plain, with no border. An old woman watched them dress the goddess, and shook her head, and was gone." },
  { id: "apollo_paean", month: 7, god: "Apollo", title: "The arrows of sickness", last: 2, keepsake: "Plectrum",
    step: (r, G) => [
      "",
      `Bring ${v(r, "pName")} something for ${poss(v(r, "cName"))} fever: a healing remedy of the herb-Art, or 2 garlic and 2 mint (you have ${G.count("pharm_healing")} remedy; ${G.count("Garlic")} garlic, ${G.count("Mint")} mint).`,
      "Sing a paean to Apollo at the village shrine at dawn, in the first two hours of the day (Pneuma; an instrument helps).",
    ][r.stage] ?? "",
    offstage: (r) => `${poss(v(r, "cName"))} fever broke on its own in the end, ${v(r, "pName")} says, thin and pale but on the mend. "The god was kind. Or he forgot us."` },
  { id: "dionysus_goatsong", month: 8, god: "Dionysus", title: "The goat-song", last: 2, keepsake: "Kantharos",
    step: (r, G) => [
      "",
      `Bring Eudora 3 ivy for the chorus' crowns and 2 wine for the god (you have ${G.count("Ivy")} ivy, ${G.count("Wine")} wine). Ivy grows in the woods and the hills.`,
      "At the City Dionysia (Elaphebolion 10 to 14), lead the goat-song in the theater at the gymnasion, by day, with people on the benches (Pneuma).",
    ][r.stage] ?? "",
    offstage: () => "Nobody put on a play for the Dionysia, and Eudora's wine stayed sour till the spring. Then one morning it was sweet again, every jar, and a stranger with ivy in his hair had drunk the first cup and gone without paying." },
  { id: "hermes_goats", month: 9, god: "Hermes", title: "The stolen goats", last: 2, keepsake: "SandalStrap",
    step: (r) => [
      "",
      `Follow the stolen goats' tracks ${v(r, "dir")}, ${v(r, "dist")} stadia out. They point the wrong way: whoever took them made them walk backward.`,
      "Get Theron's goats back from the boy with the lyre.",
    ][r.stage] ?? "",
    offstage: () => "Theron's goats came home on their own at the month's end, fat and pleased with themselves, and walking backward. Theron has stopped telling people about it." },
  { id: "ares_raiders", month: 10, god: "Ares", title: "The raiders' camp", last: 2, keepsake: "AresSpearhead",
    step: (r) => [
      "",
      `Break the raiders' camp, ${v(r, "dist")} stadia ${v(r, "dir")} of home.`,
      "Dedicate a weapon to Ares at the village shrine (Myrrhine will take it).",
    ][r.stage] ?? "",
    offstage: () => "Soldiers from a citadel came through at the month's end and broke the raiders' camp. They took the spoils, and the thanks." },
  { id: "zeus_usurper", month: 11, god: "Zeus", title: "The usurper", last: 2, keepsake: "ZeusFeather",
    step: (r) => [
      "",
      `Go to ${v(r, "city")}, ${v(r, "dist")} stadia ${v(r, "dir")}, and find who there still loves the old king (talk with the townsfolk: ${Number(r.vars.sup ?? 0)} of 3 won over).`,
      `Stand against ${v(r, "usurper")} in the hall of ${v(r, "city")}, for ${v(r, "heir")}.`,
    ][r.stage] ?? "",
    offstage: (r) => `News from ${v(r, "city")}: ${v(r, "usurper")} still sits in the hall, and ${v(r, "heir")} has gone east, over the sea, to find friends. Zeus is patient, they say.` },
  /* (the second and third years' threads, told in data: threadkit.ts) */
  ...KIT.map((k): ThreadDef => ({ id: k.id, month: k.month, god: k.god, title: k.title, cycle: k.cycle, last: k.steps.length - 1, keepsake: k.keepsake.id,
    step: (r, G) => kitHint(k, r.stage, r.vars, G), offstage: (r) => kitFill(k.offstage, r.vars) })),
];
/** Which of the three years' stories this year tells: 1, 2, 3, 1, 2... */
export const threadCycle = (year: number) => ((Math.max(1, year) - 1) % 3) + 1;
/** Dyed cloth in the pack (Athena's thread). */
export const DYED_CLOTH = ["RedCloth", "YellowCloth", "SaffronCloth", "BlueCloth", "GreenCloth", "PurpleCloth"];
export const dyedCloth = (G: GameState) => DYED_CLOTH.reduce((n, id) => n + G.count(id), 0);
/** The month each god's thread falls in, by name, for the reckoning. */
const MONTH_NAMES = ["Hekatombaion", "Metageitnion", "Boedromion", "Pyanepsion", "Maimakterion", "Poseideon", "Gamelion", "Anthesterion", "Elaphebolion", "Mounichion", "Thargelion", "Skirophorion"];
/**
 * The year's reckoning (Zeus, at the end of Skirophorion): each month's thread, taken up and finished, begun and left,
 * or let pass. Returns the words, and how many were finished (the scene gives the rewards).
 */
export function reckoning(G: GameState, year: number): { text: string; done: number; begun: number } {
  const log = (G.data.threadLog ?? []).filter((l) => l.year === year), lines: string[] = [];
  let done = 0, begun = 0;
  for (const t of THREADS) {
    if ((t.cycle ?? 1) !== threadCycle(year)) continue;
    const l = log.filter((x) => x.id === t.id).pop(), o = l?.outcome ?? (G.data.godThread?.id === t.id && G.data.godThread.done ? "done" : "passed");
    if (o === "done") done++; if (o !== "passed") begun++;
    lines.push(`${MONTH_NAMES[t.month]}, ${t.god}: ${o === "done" ? `${t.title.replace(/^The /, "the ")}, seen through` : o === "unfinished" ? "begun, and left" : "let pass"}.`);
  }
  return { text: lines.join("\n"), done, begun };
}
export const GRAINS_FINE = ["Millet", "Wheat", "Barley"];
/** Grain of fine quality or better in the pack (Demeter's thread). */
export const fineGrain = (G: GameState) => G.data.slots.reduce((n, s) => n + (s && GRAINS_FINE.includes(s.id) && (s.q ?? 1) >= 2 ? s.qty : 0), 0);
const poss = (n: string) => (n.endsWith("s") ? `${n}'` : `${n}'s`);

export const threadDef = (id: string) => THREADS.find((t) => t.id === id);
/** The thread that's open now: this month's, or last month's in its days of grace. */
export function threadNow(G: GameState): { r: ThreadRec; d: ThreadDef } | null {
  const r = G.data.godThread; if (!r) return null;
  const d = threadDef(r.id); if (!d || r.done) return null;
  return { r, d };
}
/** Has the story moved on far enough for its next step? */
export const threadReady = (G: GameState) => !!G.data.godThread && G.dayNumber >= G.data.godThread.gate;
/** On to a step of the story, the next after waiting a few days (or none). */
export function threadStep(G: GameState, stage: number, wait = 0) { const r = G.data.godThread; if (!r) return; if (stage > r.stage) SOUND.flourish("quest", true); /* (Dec 29) a step of the month's thread done */ r.stage = stage; r.gate = G.dayNumber + wait; r.tries = 0; }
/** The story done: the god's keepsake is given by the scene; this keeps the record. */
export function threadDone(G: GameState) {
  const r = G.data.godThread; if (!r) return;
  r.done = true; r.grace = undefined; SOUND.flourish("quest", true);
  (G.data.threadLog ??= []).push({ id: r.id, god: threadDef(r.id)?.god ?? "", year: r.year, outcome: "done" });
}

/**
 * At dawn: a thread whose month has turned is let go (a word of how it ended without you, if you'd begun it; a few
 * days' grace if you were at its last step); then this month's thread, if it has one, is quietly waiting to be found.
 */
export function threadDawn(G: GameState): string[] {
  const notes: string[] = [], d = G.data, today = G.dayNumber;
  let r = d.godThread;
  if (r && (r.month !== d.month || r.year !== d.year)) {
    const def = threadDef(r.id);
    if (r.done) r = d.godThread = null;
    else if (r.stage >= 1 && def && r.stage >= def.last && r.grace === undefined) { r.grace = today + 5; notes.push(`The month has turned, but ${def.title.replace(/^The /, "the ")} is nearly done: ${def.god} will wait a few more days for you to finish it.`); }
    else if (r.grace !== undefined && today <= r.grace) { /* still in its grace */ }
    else {
      if (def) (d.threadLog ??= []).push({ id: r.id, god: def.god, year: r.year, outcome: r.stage >= 1 ? "unfinished" : "passed" });
      if (def && r.stage >= 1) notes.push(def.offstage(r));
      if (def?.month === 11) { const rk = reckoning(G, r.year); if (rk.begun) notes.push(`The year turns. Looking back, you see it laid out like country from a hill: ${rk.text.split("\n").join(" ")}`); }
      r = d.godThread = null;
    }
  }
  threadEnsure(G);
  return notes;
}
/** This month's thread, waiting to be found, if it has one and there's none open (and you're past early childhood). */
export function threadEnsure(G: GameState) {
  const d = G.data; if (d.godThread || (d.lifeStage ?? 3) === 0) return;
  const def = THREADS.find((t) => t.month === d.month && (t.cycle ?? 1) === threadCycle(d.year));
  const had = (d.threadLog ?? []).some((l) => l.id === def?.id && l.year === d.year);
  if (def && !had) d.godThread = { id: def.id, year: d.year, month: d.month, stage: 0, gate: 0, vars: {} };
}
