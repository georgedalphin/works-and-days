/**
 * Chronos: passing days in routine. Each Chronos turn is a day; at its start your four Elemental Essences are full
 * (Earth = Kardia + Oikos + Techne, Water = Metis + Gnosis + Logos, Air = Ourania + Pneuma + Aiolos, Fire = Thymos +
 * Kratos + Phoenix), and each routine you've chosen spends from them. What you can't afford, you can't choose.
 *
 * Routines are learned by doing the thing yourself a few times (counted by G.note). They follow the same rules as
 * the live work, at about four fifths of the yield of a careful hand. They keep things going; they don't make new
 * discoveries, and friendships grown in routine go only so deep.
 */
import { STORAGE, type GameState } from "./state";
import { tend, tendSkill, harvestQuality, retend } from "./tending";
import { ITEMS, CROPS, seedId, MANGER_MAX, QUALITY, HONEY_YIELD, HIVE_SETTLE, FLEECE_WOOL, honeyNow, milkNow, shearNow } from "./data";
import { NEAR_FORAGE } from "./friends";
import { VILLAGERS } from "./village";
import { LORE } from "./lore";
import { TWELVE, DEVOTION_STEP } from "./gods";

/** The life being played (main.ts binds it when a life begins). */
let G!: GameState;
export function bindChronos(g: GameState) { G = g; }

export type Elem = "Earth" | "Water" | "Air" | "Fire";
export const ELEMS: Elem[] = ["Earth", "Water", "Air", "Fire"];
export const ELEM_ARETAI: Record<Elem, string> = { Earth: "Kardia, Oikos, Techne", Water: "Metis, Gnosis, Logos", Air: "Ourania, Pneuma, Aiolos", Fire: "Thymos, Kratos, Phoenix" };

/** What the routines need from the game that lives in main.ts. */
export interface ChronosHelpers { mastery: (id: string, n?: number) => number; homeCap: (god?: string) => number }

export interface Routine {
  id: string; name: string; does: string;
  /** How to learn it (shown while it isn't known yet). */
  learn: string;
  known: () => boolean;
  /** The Essence it takes today (it may depend on how much there is to do). */
  cost: () => Partial<Record<Elem, number>>;
  /** Why it can't be done today, or null. */
  idle: () => string | null;
  /** Do it: a line for the day's account. */
  run: (h: ChronosHelpers) => string;
}

export interface ChronosData { on: string[]; days: number; god: string }
export const chronosData = (g: GameState = G): ChronosData => (g.data.chronos ??= { on: [], days: 1, god: [...TWELVE].sort((a, b) => g.favor(b) - g.favor(a))[0] ?? "Demeter" });

const ev = (k: string) => G.data.tir.ev[k] ?? 0;
const d12 = () => 1 + Math.floor(Math.random() * 12);
const ar = (k: string) => G.data.aretai[k] ?? 3;
/** Routine work is a little less than a careful hand's: n × 0.8, the fraction by chance, at least 1. */
const share = (n: number) => Math.max(1, Math.floor(n * 0.8 + Math.random()));

/** Every chest at home, in the house or out on the farm. */
const homeChests = () => G.data.placed.filter((p) => STORAGE.has(p.id) && (p.where === "house" || p.where === "farm") && p.store);
export function homeStock(id: string) { return G.count(id) + homeChests().reduce((n, p) => n + p.store!.reduce((m, sl) => m + (sl && sl.id === id ? sl.qty : 0), 0), 0); }
export function takeHome(id: string, n: number) {
  const fromPack = Math.min(n, G.count(id)); if (fromPack) G.removeItem(id, fromPack); n -= fromPack;
  for (const p of homeChests()) p.store!.forEach((sl, i) => { if (n > 0 && sl && sl.id === id) { const k = Math.min(n, sl.qty); sl.qty -= k; n -= k; if (!sl.qty) p.store![i] = null; } });
}
/**
 * What the day's work brings in: into your pack, then into the chests at home, and whatever's left by the door of
 * the hut. Returns words for where it went, if not all in the pack.
 */
export function stash(id: string, n: number, q?: number): string {
  let left = G.addItem(id, n, q);
  if (!left) return "";
  for (const p of homeChests()) {
    const st = p.store!;
    for (let i = 0; i < st.length && left; i++) { const sl = st[i]; if (sl && sl.id === id && (sl.q ?? 1) === (q ?? 1)) { sl.qty += left; left = 0; } }
    for (let i = 0; i < st.length && left; i++) if (!st[i]) { st[i] = { id, qty: left, ...(q && q > 1 ? { q } : {}) }; left = 0; }
    if (!left) return " (into a chest)";
  }
  const dr = (G.data.dropped ??= {}), list = (dr.farm ??= []);
  list.push({ id, qty: left, q: q ?? 1, x: 23 * 16 + 8 + Math.floor(Math.random() * 40) - 20, y: 12 * 16 + Math.floor(Math.random() * 16) });
  return " (left by the door: your pack and chests were full)";
}
const got = (id: string, n: number, q?: number) => `${n} ${ITEMS[id].name.toLowerCase()}${q !== undefined && q !== 1 ? ` (${QUALITY[q].toLowerCase()})` : ""}${stash(id, n, q)}`;

const plots = () => Object.values(G.data.crops);
const flock = () => G.data.goats ?? [];

/** The routines: the farm's, the house's, the village's, and the mind's. */
export function routines(): Routine[] {
  const out: Routine[] = [
    { id: "fields", name: "Tend the fields", does: "Water every planted plot, pull up what withered, and bring in whatever is ripe.",
      learn: "Harvest your crops yourself a few times.", known: () => ev("harvest") >= 2,
      cost: () => ({ Earth: Math.max(3, 2 + Math.ceil(plots().length / 8)) }),
      idle: () => plots().length ? null : "Nothing is planted.",
      run: (h) => {
        let watered = 0, pulled = 0; const brought: string[] = [];
        for (const [k, v] of Object.entries(G.data.ground)) if (v === "tilled") { G.data.ground[k] = "wet"; watered++; }
        for (const [k, c] of Object.entries(G.data.crops)) {
          if (c.withered) { delete G.data.crops[k]; pulled++; continue; }
          const d = CROPS[c.id], at = c.picks > 0 && d.regrow ? d.regrow : d.days;
          if (c.growth < at) { tend(c, tendSkill(G.data.aretai.Oikos ?? 3, G.boon("Demeter"), G.ex("farming")), G.dayNumber); continue; } // your hand's tending (tending.ts)
          const q = Math.min(2, harvestQuality(c)); // a hurried harvest is never excellent
          brought.push(got(d.id, share(d.yield + h.mastery(d.id)), q));
          G.markFresh(d.id);
          if (d.regrow) { c.picks++; c.growth = 0; c.dryNights = 0; c.dryStreak = 0; retend(c); } else delete G.data.crops[k];
        }
        return `You tended the fields${watered ? ` and watered ${watered} plot${watered > 1 ? "s" : ""}` : ""}${pulled ? `, pulling up ${pulled} withered` : ""}.${brought.length ? ` In from the fields: ${brought.join(", ")}.` : " Nothing was ripe yet."}`;
      } },
    { id: "flock", name: "Keep the flock", does: "Fill the manger and trough, see to each animal, milk them, and shear the ewes when their fleece is grown.",
      learn: "Milk or shear your own animals a few times.", known: () => flock().length > 0 && ev("milk") >= 2,
      cost: () => ({ Earth: Math.max(2, 1 + Math.ceil(flock().length / 2)) }),
      idle: () => flock().length ? null : "You have no flock.",
      run: () => {
        const today = G.dayNumber; let milk = 0, wool = 0, fodder = "";
        if (G.data.manger < G.mangerMax) {
          const need = G.mangerMax - G.data.manger, have = Math.min(need, homeStock("Fiber"));
          if (have) { takeHome("Fiber", have); G.data.manger += have; fodder = ` (${have} fiber into the manger)`; }
          else fodder = " The manger is low and you have no fiber for it.";
        }
        G.data.trough = 10;
        const blade = homeStock("Knife") > 0 || homeStock("sickle") > 0;
        for (const g of flock()) {
          if (g.pettedDay !== today) { g.pettedDay = today; g.affection = Math.min(10, g.affection + 1); }
          const mk = milkNow(g, today, G.month.season);
          if (mk === "young") continue; // the young
          if (g.sheep && blade && shearNow(g, today, G.data.month) === "ready") { g.shornDay = today; wool += share(FLEECE_WOOL + (g.affection >= 6 ? 1 : 0)); }
          else if (mk !== "dry" && g.fed && g.milkedDay !== today && !((G.data.divine.day[`sick_${g.name}`] ?? 0) > today)) { g.milkedDay = today; milk += (g.sheep ? 1 : g.affection >= 6 ? 2 : 1) + (mk === "fresh" ? 1 : 0); }
        }
        const parts = [milk ? got("Milk", share(milk)) : "", wool ? got("Wool", wool) : ""].filter(Boolean);
        return `You saw to the flock${fodder.startsWith(" (") ? fodder : ""}.${parts.length ? ` ${parts.join(", ")}.` : ""}${fodder.startsWith(" The") ? fodder : ""}`;
      } },
    { id: "hive", name: "Tend the hives", does: "Look in on the bees, and lift out the comb when it's ready (every hive with bees in it).",
      learn: "Take comb from your hive yourself once.", known: () => ev("hive") >= 1,
      cost: () => ({ Earth: 1 + G.hives() }),
      idle: () => honeyNow(G.data.hiveDay, G.dayNumber) === "ready" || readyHives().length ? null : G.month.season === "Summer" || G.month.season === "Autumn" ? `This ${G.month.season.toLowerCase()}'s comb is taken.` : "No comb to take till summer.",
      run: (h) => {
        let n = 0; const extra = readyHives();
        if (honeyNow(G.data.hiveDay, G.dayNumber) === "ready") { G.data.hiveDay = G.dayNumber; n++; }
        for (const p of extra) { p.combDay = G.dayNumber; n++; }
        return `You lifted out the comb from ${n === 1 ? "the hive" : `${n} hives`}: ${got("Honey", share(n * ((HONEY_YIELD[G.month.season] ?? 2) + h.mastery("bees"))))}, ${got("Wax", n * (G.month.season === "Summer" ? 2 : 1))}.`;
      } },
    { id: "forage", name: "Forage near home", does: "Walk the hedges and the edges of the fields for whatever the season gives.",
      learn: "Gather wild plants yourself, five or so times.", known: () => ev("gather") >= 5,
      cost: () => ({ Earth: 3 }), idle: () => null,
      run: () => {
        const opts = NEAR_FORAGE[G.month.season] ?? NEAR_FORAGE.Summer, a = opts[Math.floor(Math.random() * opts.length)];
        const k = d12() <= ar("Kardia") + 3 ? 1 : 0; // a sharp eye for it (Kardia)
        G.markFresh(a);
        return `You foraged near home: ${got(a, 2 + k)}.`;
      } },
    { id: "wood", name: "Cut wood", does: "Take the axe to the deadfall and the scrub at the edge of your land.",
      learn: "Fell a few trees yourself.", known: () => ev("chop") >= 3,
      cost: () => ({ Fire: 3 }), idle: () => homeStock("axe") ? null : "You need an axe.",
      run: () => `You cut wood all morning: ${got("Wood", share(4 + (d12() <= ar("Kratos") + 3 ? 1 : 0)))}.` },
    { id: "stone", name: "Break stone", does: "Work the outcrops at the edge of your land with the mattock.",
      learn: "Break up a few stones yourself.", known: () => ev("quarry") >= 3,
      cost: () => ({ Fire: 4 }), idle: () => homeStock("mattock") ? null : "You need a mattock.",
      run: () => `You broke stone: ${got("Stone", share(3 + (d12() <= ar("Kratos") + 3 ? 1 : 0)))}.` },
    { id: "pray", name: "Pray at the household altar", does: "The morning prayer and the first portion, to the god you choose.",
      learn: "Pray at your household altar a few days.", known: () => ev("pray") >= 3,
      cost: () => ({ Air: 2 }), idle: () => G.data.prayedDay === G.dayNumber ? "You've already prayed today." : null,
      run: (h) => {
        const god = chronosData().god, n = (G.data.devotion[god] = (G.data.devotion[god] ?? 0) + 1);
        G.data.prayedDay = G.dayNumber; G.note("pray");
        let more = "";
        const step = G.hasFine("GoldPhiale") ? DEVOTION_STEP - 1 : DEVOTION_STEP;
        if (n % step === 0 && G.favor(god) < h.homeCap(god)) { G.addFavor(god, 1, h.homeCap(god)); more = ` ${god} has noticed your devotion: favor +1.`; }
        return `You prayed to ${god} at the household altar.${more}`;
      } },
    { id: "study", name: "Study what you've seen", does: "Turn over in your mind something you've come across, and work out one more thing about it.",
      learn: "Study things yourself (Q) a few times.", known: () => ev("study") >= 3,
      cost: () => ({ Water: 4 }),
      idle: () => studyPick() ? null : "Nothing you've seen has more to learn from memory.",
      run: () => {
        const id = studyPick(); if (!id) return "You tried to think it through, but got nowhere.";
        if (d12() > ar("Gnosis") + 4) return `You turned over what you know of the ${LORE[id].name.toLowerCase()}, but nothing new came of it. (Gnosis)`;
        const f = G.learnFact(id, 2);
        return f ? `Thinking over the ${LORE[id].name.toLowerCase()}, you work something out: ${f.text}` : `You know all you can of the ${LORE[id].name.toLowerCase()} without seeing it again.`;
      } },
  ];
  // Visiting friends in the village: one card for each of the four you know well enough to drop in on.
  for (const [id, v] of Object.entries(VILLAGERS)) out.push({
    id: `friend:${id}`, name: `Visit ${v.name}`, does: `Walk down to the village and pass time with ${v.name}. In routine, a friendship grows only so far (to 6); beyond that it needs you there in person.`,
    learn: `Become friends with ${v.name} first (friendship 2).`, known: () => G.rel(id) >= 2,
    cost: () => ({ Fire: 2, Air: 1 }), idle: () => G.npcRec(id).talked === G.dayNumber ? "You've already seen them today." : null,
    run: () => {
      const r = G.npcRec(id); r.talked = G.dayNumber;
      const ok = d12() <= ar("Phoenix") + 2; // warmth (Phoenix), a little less than a real visit
      if (ok && G.rel(id) < 6) { G.addRel(id, 1); return `You spent time with ${v.name}. A good visit: you're a little closer. (Phoenix)`; }
      return `You spent time with ${v.name}${G.rel(id) >= 6 ? ". You're as close as visits like this can make you; to grow closer, spend real time with them" : ", pleasantly enough"}.`;
    } });
  return out;
}
/** The subject seen (named, at least) with the most left to learn from memory (facts of the first two groups). */
function studyPick(): string | null {
  let best: string | null = null, room = 0;
  for (const id of Object.keys(LORE)) {
    if (G.lore(id) < 1 || G.lore(id) >= 2) continue;
    const known = (G.data.lore.facts?.[id] ?? []).length, n = 6 - known;
    if (n > room) { room = n; best = id; }
  }
  return best;
}

/** What the chosen routines cost together, and whether today's Essence covers it. */
export function planCost(ids: string[]): Record<Elem, number> {
  const t: Record<Elem, number> = { Earth: 0, Water: 0, Air: 0, Fire: 0 };
  const all = routines();
  for (const id of ids) { const r = all.find((x) => x.id === id); if (!r) continue; for (const [k, v] of Object.entries(r.cost())) t[k as Elem] += v ?? 0; }
  return t;
}
export const fits = (cost: Record<Elem, number>, pools: Record<Elem, number>) => ELEMS.every((e) => cost[e] <= pools[e]);

/** Your own beehives with comb ready (a month after hiving; then in summer and autumn, once each). */
const readyHives = () => G.data.placed.filter((p) => p.id === "Beehive" && p.hived !== undefined && G.dayNumber - p.hived >= HIVE_SETTLE && honeyNow(p.combDay, G.dayNumber) === "ready");
/** Chronos is opened by living a week in your home (and is never yours in the wild). */
export const chronosOpen = () => G.dayNumber >= 8;
export { TWELVE, seedId };
