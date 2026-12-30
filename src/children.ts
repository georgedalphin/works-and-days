/**
 * Children (George, Dec 29). Born to you and your spouse, or a foundling taken in from the hillside. They grow in real
 * years (a game year is twelve months: the sundial's month at a time is how most players will see them grow), with the
 * rites of the first days (the Amphidromia round the hearth on the fifth day, the naming on the tenth), a training
 * chosen at seven, and at eighteen a house of their own in your village if there's an empty hut. They fall ill now and
 * then; tended, they nearly always mend, and a child dies only after days of worsening without care (not easily).
 * When your Life Thread is cut for good, your eldest living child takes up the life: the farm, the village and the
 * name pass on (inherit).
 */
import { MONTHS, ITEMS } from "./data";
import { makeFolk, type Folk } from "./folk";
import { LIFE_STAGES, TRAININGS } from "./creation";
import { START_CURRENCIES } from "./gods";
import { newFamily, type Parent } from "./family";
import { newEx } from "./expertise";
import type { GameState } from "./state";
import { emptyHuts, settle, type ResKind } from "./hamlet";

export interface ChildRec {
  id: string; name: string; female: boolean;
  /** The day (dayNumber) they were born or found as a baby; how old they were when found (years). */
  born: number; foundAge?: number;
  look: Folk["look"]; extras: Folk["extras"];
  /** The other parent's name, if any; how they came: born to you, a nymph's or a satyr's or a centaur's child, or a foundling. */
  other?: string; kind: "born" | "nymph" | "satyr" | "centaur" | "merfolk" | "found";
  /** The first days' rites: the Amphidromia (round the hearth) and the naming. */
  amphi?: boolean; named?: boolean;
  /** Ill: since (day), how bad (1 mild, 2 bad, 3 grave, 4 at death's door), what, and the last day you tended them. */
  sick?: { since: number; sev: number; what: string; tended?: number };
  /** Chosen at seven (one of TRAININGS). */
  training?: string;
  /** The day they died. */
  dead?: number;
  /** Grown and moved into a hut of their own in your village (its resident id). */
  moved?: string;
  /** After a succession, your brothers and sisters (the old life's other children). */
  sib?: boolean;
  /** Days you've talked, played or told a story (one each a day). */
  talked?: number; story?: number;
}
export interface ExpectRec { since: number; due: number; other: string; kind: ChildRec["kind"] }

export const YEAR_DAYS = MONTHS.reduce((n, m) => n + m.days, 0);
export const PREGNANCY_DAYS = Math.round(YEAR_DAYS * 0.75); // nine months
/** The chance a night at home with your spouse begins a child (George: realistic): about once in a year and a half. */
export const CONCEIVE_CHANCE = 1 / 500;
export const ADULT_AGE = 18, TRAIN_AGE = 7;
/** A day ill: the chances of mending and of worsening, tended or not, by how bad. */
export const MEND = { tended: 0.35, left: 0.12 }, WORSEN = { tended: 0.03, left: 0.2 };

export const kids = (g: GameState) => (g.data.kids ??= []);
export const living = (g: GameState) => kids(g).filter((k) => k.dead === undefined && !k.moved);
export const ageOf = (g: GameState, k: ChildRec) => (k.foundAge ?? 0) + Math.floor((g.dayNumber - k.born) / YEAR_DAYS);
export const daysOld = (g: GameState, k: ChildRec) => g.dayNumber - k.born;
/** baby, child, youth, adolescent, adult. */
export function stageOf(g: GameState, k: ChildRec): 0 | 1 | 2 | 3 | 4 { const a = ageOf(g, k); return a < 2 ? 0 : a < TRAIN_AGE ? 1 : a < 13 ? 2 : a < ADULT_AGE ? 3 : 4; }
export const STAGE_WORD = ["baby", "child", "youth", "adolescent", "grown"];
export const sonOr = (k: ChildRec) => (k.sib ? (k.female ? "sister" : "brother") : (k.female ? "daughter" : "son"));
export const kidName = (k: ChildRec) => (k.named ? k.name : "the baby");

function newChild(g: GameState, kind: ChildRec["kind"], other?: string, foundAge = 0): ChildRec {
  const n = kids(g).length + 1, seed = (g.data.seed ^ (n * 9973) ^ (g.dayNumber * 131)) >>> 0;
  let s = seed || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const female = r() < 0.5, f = makeFolk(r, `kid${n}`, "child", female, new Set(kids(g).map((k) => k.name)));
  // Your looks, more or less: your hair or the other parent's; a nymph's child a little strange.
  const look = { ...f.look, hair: r() < 0.5 ? g.data.look.hair : f.look.hair, skin: r() < 0.6 ? g.data.look.skin : f.look.skin };
  const extras = { ...f.extras, ...(kind === "satyr" ? { horns: true } : {}) } as Folk["extras"];
  return { id: `kid${n}_${g.dayNumber}`, name: f.name, female, born: g.dayNumber, ...(foundAge ? { foundAge } : {}), look, extras, other, kind };
}

/** A foundling taken in: a baby left on the hillside (named by you later). */
export function takeFoundling(g: GameState): ChildRec { const k = newChild(g, "found"); kids(g).push(k); return k; }

/** Choose a training at seven: their Aretai lean that way when they grow, and it decides their trade. */
export const TRAINING_TRADE: Record<string, ResKind> = { Farming: "laborer", Hunting: "shepherd", Crafting: "smith", Marketplace: "trader", Temple: "priestess", Nature: "shepherd", Acting: "weaver", Scrolls: "laborer", Politics: "trader", Athletics: "laborer", Warfare: "laborer", Rulership: "trader" };

/** The family's morning: a child begun, a child born, illness, birthdays and growing up. */
export function childDawn(g: GameState, atHome: boolean): string[] {
  const notes: string[] = [], d = g.data, today = g.dayNumber, sp = g.spouse;
  // A child begun: a night at home, married, and no baby under a year.
  if (sp && atHome && !d.expecting && d.lifeStage >= 4 && d.lifeStage <= 7 && !living(g).some((k) => daysOld(g, k) < YEAR_DAYS && k.kind !== "found")) {
    const hera = g.favor("Hera"), mult = hera >= 4 ? 1.5 : hera <= -4 ? 0.3 : 1, sure = (globalThis as { CHILD_SURE?: boolean }).CHILD_SURE;
    if (sure || Math.random() < CONCEIVE_CHANCE * mult) {
      const kind: ChildRec["kind"] = sp.nymph ? "nymph" : sp.wildkin ?? "born";
      d.expecting = { since: today, due: today + PREGNANCY_DAYS, other: sp.name, kind };
      const m = MONTHS[(d.month + 9) % 12].name;
      notes.push(`A child is on the way: you and ${sp.name} will be parents, the gods willing, about the month of ${m}. (Hera keeps marriages; her daughter Eileithyia eases births.)`);
    }
  }
  // A child born.
  const ex = d.expecting;
  if (ex && today >= ex.due) {
    d.expecting = undefined;
    const k = newChild(g, ex.kind, ex.other); kids(g).push(k);
    notes.push(`In the night your child was born: a ${k.female ? "daughter" : "son"}${ex.kind === "nymph" ? `, with ${ex.other}'s green-gold eyes` : ex.kind === "satyr" ? ", with two tiny bumps on the brow where horns will be" : ex.kind === "centaur" ? ", strong-legged and kicking" : ex.kind === "merfolk" ? ", with a faint pattern like scales on the backs of the hands, and the sea in the eyes" : ""}, small and red and loud. The midwife says all is well. On the fifth day carry the baby round the hearth (the Amphidromia); on the tenth, give the child a name. (Talk to ${ex.other}, or look in the cradle.)`);
  }
  for (const k of living(g)) {
    const age = ageOf(g, k), st = stageOf(g, k);
    // Birthdays, and the stages.
    if (daysOld(g, k) > 0 && daysOld(g, k) % YEAR_DAYS === 0) {
      notes.push(`${kidName(k)} is ${age} today.${age === 2 ? ` Walking and talking now, into everything.` : age === TRAIN_AGE ? ` Old enough to be trained: choose ${k.female ? "her" : "his"} training (talk to ${k.female ? "her" : "him"}).` : age === 13 ? " Taller every month, and full of opinions." : age === ADULT_AGE ? " Grown." : ""}`);
    }
    // Illness: now and then, more in winter and for the little ones.
    if (!k.sick) {
      const base = [1 / 120, 1 / 220, 1 / 320, 1 / 420, 1 / 600][st], winter = g.month.season === "Winter" ? 2 : 1;
      if ((globalThis as { KID_SICK?: boolean }).KID_SICK || Math.random() < base * winter) {
        const what = (st === 0 ? ["a fever", "a cough that won't let up", "the flux"] : ["a fever", "a cough that won't let up", "a sore throat and a burning brow", "the flux"])[Math.floor(Math.random() * (st === 0 ? 3 : 4))];
        k.sick = { since: today, sev: 1, what };
        notes.push(`${kidName(k)} woke with ${what}. Tend ${k.female ? "her" : "him"} today (talk to ${k.female ? "her" : "him"}); a healing salve or a prayer to Apollo helps.`);
      }
    } else {
      const aion = !!(g as unknown as { slightCap?: unknown }).slightCap; // (a month at home by the sundial: you're there to tend them)
      const sk = k.sick, tended = aion || sk.tended === today - 1 || sk.tended === today;
      if (!(globalThis as { KID_WORSE?: boolean }).KID_WORSE && Math.random() < (tended ? MEND.tended : MEND.left)) { notes.push(`${kidName(k)} is well again: the ${sk.what.replace(/^a |^the /, "")} has passed.`); k.sick = undefined; continue; }
      if (Math.random() < (tended ? WORSEN.tended : WORSEN.left) || (globalThis as { KID_WORSE?: boolean }).KID_WORSE) {
        sk.sev++;
        if (sk.sev >= 5 || (sk.sev >= 4 && !tended)) {
          k.dead = today; k.sick = undefined;
          d.currencies.Pathos = (d.currencies.Pathos ?? 0) + 2;
          notes.push(`In the night ${kidName(k)} died. The ${sk.what.replace(/^a |^the /, "")} took ${k.female ? "her" : "him"}, ${age ? `at ${age}` : `only ${daysOld(g, k)} days old`}. The house is very quiet. (+2 Pathos)`);
          continue;
        }
        notes.push(`${kidName(k)} is worse: ${["", "", "the fever climbs", "very ill now, hardly waking", "at death's door"][sk.sev]}. ${sk.sev >= 3 ? "Stay with them today." : "Keep tending."}`);
      } else notes.push(`${kidName(k)} is still ill with ${sk.what}${tended ? ", but resting easier for your care" : ""}.`);
    }
    // Grown: a house of their own in your village, if there's an empty hut.
    if (st === 4 && !k.moved && !k.sib) {
      const hut = emptyHuts(g)[0];
      if (hut) {
        const r = settle(g, TRAINING_TRADE[k.training ?? "Farming"] ?? "laborer", hut, { name: k.name, female: k.female, look: k.look, extras: k.extras }, `your ${sonOr(k)}`);
        k.moved = r.id;
        notes.push(`${k.name}, your ${sonOr(k)}, has moved into the empty hut with ${k.female ? "her" : "his"} things: a household of ${k.female ? "her" : "his"} own now, and a ${r.kind} in your village.`);
      }
    }
  }
  return notes;
}

// ---------------------------------------------------------------- care
/** Tend a sick child today (Kardia; a salve cures outright). Returns words. */
export function tendChild(g: GameState, k: ChildRec, salve: boolean): string {
  const sk = k.sick; if (!sk) return "";
  if (salve) { k.sick = undefined; return `You rub the salve into ${kidName(k)}'s chest and give a little in warm water. By evening the ${sk.what.replace(/^a |^the /, "")} has broken.`; }
  sk.tended = g.dayNumber;
  return ["", `You sit with ${kidName(k)}, cool water and a cloth, broth by the spoonful.`, `You sit up with ${kidName(k)}, cooling the burning brow, singing low.`, `You don't leave ${kidName(k)}'s side all day.`, `You hold ${kidName(k)} all day and pray under your breath.`][Math.min(4, sk.sev)];
}

// ---------------------------------------------------------------- succession
/** Your heir, if your thread is cut: the eldest living child (not one who has died; grown or not, moved out or not). */
export function heir(g: GameState): ChildRec | undefined {
  return kids(g).filter((k) => k.dead === undefined && !k.sib).sort((a, b) => ageOf(g, b) - ageOf(g, a))[0];
}
/** The youngest age a life can be taken up at: younger, the years pass in a parent's or a guardian's care. */
export const HEIR_MIN_AGE = 6;
/**
 * Take up the heir's life: the farm, the house, the village, the chests and the pack, the silver, the name. What was
 * the old life's alone goes with it: its Aretai and Expertise, its Kleos and Hubris, its arts and songs; favor with
 * the gods and goodwill in the village, and renown, pass on halved. The surviving spouse becomes the heir's parent.
 */
export function inherit(g: GameState, k: ChildRec, oldName: string): string[] {
  const d = g.data, notes: string[] = [];
  let age = ageOf(g, k);
  if (age < HEIR_MIN_AGE) {
    const yrs = HEIR_MIN_AGE - age; d.year += yrs; age = HEIR_MIN_AGE;
    d.crops = {}; for (const key of Object.keys(d.ground)) if (d.ground[key] === "wet") d.ground[key] = "tilled";
    notes.push(`${yrs === 1 ? "A year passes" : `${yrs} years pass`} while ${k.other ?? "kind neighbors"} raise${k.other ? "s" : ""} ${k.name}.`);
  }
  if (k.moved) { const h = d.hamlet; if (h) h.res = h.res.filter((r) => r.id !== k.moved); }
  const sp = g.spouse;
  // The old life's own.
  const blend = (a: number) => Math.max(1, Math.min(12, Math.round((a + 3) / 2)));
  for (const a of Object.keys(d.aretai)) d.aretai[a] = blend(d.aretai[a] ?? 3);
  const tr = TRAININGS.find((t) => t.name === (k.training ?? d.birth?.training));
  for (const [a, n] of Object.entries(tr?.aretai ?? {})) d.aretai[a] = Math.min(12, (d.aretai[a] ?? 3) + Math.ceil(n / 2));
  if (k.kind === "nymph") d.aretai.Pneuma = Math.min(12, (d.aretai.Pneuma ?? 3) + 1);
  d.name = k.name; d.look = { ...k.look };
  d.startAge = age - (d.year - 1);
  d.lifeStage = Math.min(11, Math.max(0, Math.floor((age - 1) / 6)));
  d.lifeThread = d.threadMax = LIFE_STAGES[d.lifeStage].thread;
  d.growth = 0; d.ex = newEx(); d.arts = []; d.songs = []; d.songBuff = {}; d.blessing = null; d.untold = [];
  d.currencies = { ...START_CURRENCIES, Pathos: (d.currencies.Pathos ?? 0) + 1 };
  d.renown = Math.floor((d.renown ?? 0) / 2);
  for (const god of Object.keys(d.favor)) d.favor[god] = Math.trunc(d.favor[god] / 2);
  d.favorPts = {}; d.devotion = {}; d.offended = {};
  for (const id of Object.keys(d.npc)) { const r = d.npc[id]; if (r && typeof r.rel === "number") r.rel = Math.trunc(r.rel / 2); }
  if (d.birth) d.birth = { ...d.birth, training: tr?.name ?? d.birth.training };
  d.fatigue = 0; d.knockedOut = false; d.expecting = undefined;
  // The family: the surviving spouse is the heir's parent now; brothers and sisters stay.
  if (sp) d.friends = (d.friends ?? []).filter((f) => f !== sp);
  const parents: Parent[] = sp ? [{ id: sp.female ? "mother" : "father", name: sp.name, female: sp.female, look: sp.look, extras: { beard: !sp.female, long: sp.female } }] : [];
  d.family = d.lifeStage <= 3 && parents.length ? newFamily(parents) : null;
  if (d.family && d.lifeStage >= 4) d.family.elder = true;
  for (const o of kids(g)) if (o !== k && o.dead === undefined) o.sib = true;
  d.kids = kids(g).filter((o) => o !== k && o.dead === undefined);
  d.scene = "House"; d.px = -1; d.py = -1; d.clock = 0;
  notes.push(`You are ${k.name} now, ${oldName}'s ${k.female ? "daughter" : "son"}, ${age} years old.${sp ? ` ${sp.name} is your ${sp.female ? "mother" : "father"}.` : ""} The farm is yours${d.hamlet?.polis ? `, and so is ${d.hamlet.polis.name}` : d.hamlet?.res.length ? ", and the village with it" : ""}: the chests, the silver (${d.silver}), the flock and the name. The gods remember your family, a little.`);
  return notes;
}
export const itemName = (id: string) => ITEMS[id]?.name.toLowerCase() ?? id;
