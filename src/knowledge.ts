/**
 * Knowledge, a piece at a time. Every lore subject is a list of facts: first its name; then where it is found, the god
 * it belongs to, its season and each of its everyday uses; then each of its sacred and magical uses, each thing about
 * its habits, and what the game knows of it (what it yields, what it's made into, its place in the herb-Art); last, the
 * whole truth of it and the mastery that comes with it. Each thing you learn, by study, talk or chance, is one fact.
 *
 * The old three tiers stay, worked out from what you know: Basics once you know its name, Deep once you know every
 * first fact and half the second, Full when you know it all.
 */
import { LORE, type LoreDef } from "./lore";

export interface Fact { key: string; group: 1 | 2 | 3; label: string; text: string }
const real = (s: string | undefined) => !!s && s.trim() !== "" && s !== "—" && s !== "-";
const parts = (s: string) => s.split(/;\s*/).map((p) => p.trim()).filter(Boolean);
const sentences = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-Z0-9"])/).map((p) => p.trim()).filter(Boolean);
const lc = (s: string) => (/^[A-Z][a-z]/.test(s) && !/^(Zeus|Hera|Poseidon|Demeter|Athena|Apollo|Artemis|Ares|Aphrodite|Hephaestus|Hermes|Dionysus|Hades|Hecate|Pan)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** Facts the rest of the game adds (what a beast yields, what an herb is made into): set by main.ts. */
let extraFacts: (id: string) => Fact[] = () => [];
export function registerFacts(fn: (id: string) => Fact[]) { extraFacts = fn; cache.clear(); }

const cache = new Map<string, Fact[]>();
/** Every fact there is to know about a subject, in the order they open up (groups 1, 2, 3). */
export function factsOf(id: string): Fact[] {
  const hit = cache.get(id); if (hit) return hit;
  const d: LoreDef | undefined = LORE[id]; if (!d) return [];
  const out: Fact[] = [{ key: "name", group: 1, label: "Name", text: `${d.name}: ${d.category.toLowerCase()}, ${d.rarity.toLowerCase()}.` }];
  if (real(d.found)) out.push({ key: "found", group: 1, label: "Found", text: `Found in: ${d.found}.`.replace(/\.\.$/, ".") });
  if (real(d.patron)) out.push({ key: "patron", group: 1, label: "Divine", text: `Sacred to ${d.patron}.` });
  if (real(d.season)) out.push({ key: "season", group: 1, label: "Season", text: `Season: ${d.season}.`.replace(/\.\.$/, ".") });
  if (real(d.mundane)) parts(d.mundane).forEach((p, i) => out.push({ key: `use${i}`, group: 1, label: "Use", text: `Good for ${lc(p)}.`.replace(/\.\.$/, ".") }));
  if (real(d.magical)) parts(d.magical).forEach((p, i) => out.push({ key: `magic${i}`, group: 2, label: "Sacred use", text: `In sacred use: ${lc(p)}.`.replace(/\.\.$/, ".") }));
  if (real(d.habits)) sentences(d.habits).forEach((p, i) => out.push({ key: `habit${i}`, group: 2, label: "Ways", text: p }));
  for (const f of extraFacts(id)) out.push(f);
  if (real(d.full)) sentences(d.full).forEach((p, i) => out.push({ key: `full${i}`, group: 3, label: "Whole truth", text: p }));
  if (real(d.perk)) out.push({ key: "perk", group: 3, label: "Mastery", text: `Mastery: ${d.perk}` });
  cache.set(id, out);
  return out;
}

/** The tier your facts add up to: 0 unknown, 1 Basics (its name), 2 Deep (all the first, half the second), 3 Full (all). */
export function tierOf(id: string, known: string[] | undefined): number {
  if (!known?.length || !known.includes("name")) return 0;
  const all = factsOf(id), has = new Set(known);
  if (all.every((f) => has.has(f.key))) return 3;
  const g1 = all.filter((f) => f.group === 1), g2 = all.filter((f) => f.group === 2);
  if (g1.every((f) => has.has(f.key)) && g2.filter((f) => has.has(f.key)).length >= Math.ceil(g2.length / 2)) return 2;
  return 1;
}

/** The next fact to learn: the name first, then any of the first group, the second, the third (up to maxGroup). */
export function nextFact(id: string, known: string[] | undefined, maxGroup = 3): Fact | null {
  const has = new Set(known ?? []), all = factsOf(id).filter((f) => !has.has(f.key) && f.group <= maxGroup);
  if (!all.length) return null;
  const name = all.find((f) => f.key === "name"); if (name) return name;
  const g = Math.min(...all.map((f) => f.group));
  const pool = all.filter((f) => f.group === g);
  return pool[Math.floor(Math.random() * pool.length)];
}

/** The facts that make up a tier (so an old "raise to Deep" can still be given, a fact at a time). */
export function factsForTier(id: string, tier: number): string[] {
  const all = factsOf(id); if (tier <= 0) return [];
  if (tier >= 3) return all.map((f) => f.key);
  const g1 = all.filter((f) => f.group === 1).map((f) => f.key);
  if (tier === 1) return ["name"];
  const g2 = all.filter((f) => f.group === 2).map((f) => f.key);
  return [...g1, ...g2.slice(0, Math.ceil(g2.length / 2))];
}
