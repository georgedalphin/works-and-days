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
    offstage: () => "The procession went down to Eleusis without you, torches in the dark and the jests at the bridge. Theron's field came up green again in the end: some say Demeter heard him anyway." },
];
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
export function threadStep(G: GameState, stage: number, wait = 0) { const r = G.data.godThread; if (!r) return; r.stage = stage; r.gate = G.dayNumber + wait; r.tries = 0; }
/** The story done: the god's keepsake is given by the scene; this keeps the record. */
export function threadDone(G: GameState) {
  const r = G.data.godThread; if (!r) return;
  r.done = true; r.grace = undefined;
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
    else if (r.stage >= 1 && def && r.stage >= def.last && r.grace === undefined) { r.grace = today + 5; notes.push(`The month has turned, but ${def.title} is nearly done: ${def.god} will wait a few more days for you to finish it.`); }
    else if (r.grace !== undefined && today <= r.grace) { /* still in its grace */ }
    else {
      if (def) (d.threadLog ??= []).push({ id: r.id, god: def.god, year: r.year, outcome: r.stage >= 1 ? "unfinished" : "passed" });
      if (def && r.stage >= 1) notes.push(def.offstage(r));
      r = d.godThread = null;
    }
  }
  threadEnsure(G);
  return notes;
}
/** This month's thread, waiting to be found, if it has one and there's none open (and you're past early childhood). */
export function threadEnsure(G: GameState) {
  const d = G.data; if (d.godThread || (d.lifeStage ?? 3) === 0) return;
  const def = THREADS.find((t) => t.month === d.month);
  const had = (d.threadLog ?? []).some((l) => l.id === def?.id && l.year === d.year);
  if (def && !had) d.godThread = { id: def.id, year: d.year, month: d.month, stage: 0, gate: 0, vars: {} };
}
