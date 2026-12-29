/**
 * Threats to the village (George, Dec 29): wild beasts (a wolf pack, boars, a lion) and brigands. Now and then, more
 * as the village grows rich, something comes for the flock, the fields or the stores, at an hour set at dawn.
 * Sometimes there's word at dawn; always, a couple of hours before, there are noises from the direction of home (or a
 * runner finds you), and time to get back. Home, you fight it on the farm with your people beside you, armed from the
 * weapon rack and steadier for drilling, behind whatever palisade, wall and gates you've built, with archers on your
 * watchtowers (main.ts: raid*). Away, or too late, it's decided by your defenses (resolveAway). People can be wounded,
 * and (rarely) killed, children too. Brigands can sometimes be paid to go; not always.
 */
import { ITEMS, MELEE } from "./data";
import type { GameState } from "./state";
import { hamlet, ageYears, dies, storeCount, storeTake, storeFood, atHome, polisTier, RES, type Resident, type Person, type Young } from "./hamlet";

export type ThreatKind = "wolves" | "boars" | "lion" | "brigands";
export interface ThreatRec {
  kind: ThreatKind; n: number; day: number; at: number;
  /** coming (not yet struck), here (on the farm now), done. */
  state: "coming" | "here" | "done";
  warned?: boolean; told?: boolean;
  /** What happened, said when you're next home (resolved while you were away). */
  report?: string; seen?: boolean;
  /** Brigands: whether they'd take silver to go (rolled when they come), and the price. */
  treat?: boolean; price?: number;
}
export const THREAT_WORD: Record<ThreatKind, { one: string; many: string; animal: string; noise: string }> = {
  wolves: { one: "wolf", many: "a wolf pack", animal: "wolf", noise: "wolves howling, close, and the dogs going mad" },
  boars: { one: "boar", many: "wild boars", animal: "boar", noise: "squealing and crashing in the brush, and someone shouting" },
  lion: { one: "lion", many: "a lion", animal: "lion", noise: "a roar that stops the birds, and screaming" },
  brigands: { one: "brigand", many: "a band of brigands", animal: "brigand", noise: "shouting, and the clash of bronze, and smoke" },
};
export const threat = (g: GameState) => g.data.threat;

/** The day's chance something comes, by how big and rich the village is and the season (beasts in winter, brigands in summer and autumn). */
export function threatChance(g: GameState): number {
  const t = polisTier(g).tier; if (t < 1) return 0;
  const base = [0, 0.006, 0.01, 0.013, 0.015][t] ?? 0.015;
  const rich = 1 + Math.min(1, (storeFood(g).size ? [...storeFood(g).values()].reduce((a, b) => a + b, 0) : 0) / 300 + (g.data.silver ?? 0) / 2000);
  return base * rich;
}
/** Each dawn: perhaps something will come today. */
export function scheduleThreat(g: GameState): string[] {
  const d = g.data, today = g.dayNumber, notes: string[] = [];
  if (d.threat && d.threat.state !== "done") return notes;
  const sure = (globalThis as { THREAT_SURE?: ThreatKind }).THREAT_SURE;
  if (!sure && Math.random() >= threatChance(g)) return notes;
  const season = g.month.season, beastsMore = season === "Winter" ? 0.75 : season === "Summer" || season === "Autumn" ? 0.3 : 0.5;
  const beastCut = beastsMore * (g.favor("Artemis") >= 4 ? 0.5 : 1), brig = 1 - beastsMore * (g.favor("Ares") >= 4 ? 1.4 : 1);
  let kind: ThreatKind = sure ?? (Math.random() < beastCut / (beastCut + Math.max(0.1, brig)) ? (Math.random() < 0.55 ? "wolves" : Math.random() < 0.7 ? "boars" : "lion") : "brigands");
  if (!sure && kind === "lion" && Math.random() < 0.5) kind = "wolves";
  const t = polisTier(g).tier, n = kind === "lion" ? 1 : kind === "boars" ? 2 + Math.floor(Math.random() * 2) : kind === "wolves" ? 3 + Math.floor(Math.random() * 3) : Math.min(8, 3 + t + Math.floor(Math.random() * 2));
  const night = kind !== "brigands" && kind !== "boars";
  const at = night ? g.daylight - 0.5 + Math.random() * 1.5 : 2 + Math.random() * Math.max(1, g.daylight - 4);
  d.threat = { kind, n, day: today, at: Math.round(at * 4) / 4, state: "coming" };
  const tower = atHome(g, "Watchtower"), W = THREAT_WORD[kind];
  if (tower || Math.random() < 0.5) {
    notes.push(kind === "brigands" ? `${tower ? "From the watchtower at first light" : "A shepherd came by at dawn"}: smoke from a camp in the hills, and men moving. Brigands may come to the farm today. (Arm your people at the weapon rack; get the flock in.)`
      : kind === "wolves" ? `${tower ? "The watch on the tower heard" : "In the night you heard"} wolves, closer than they should be. A pack may come for the flock tonight.` : kind === "boars" ? "Tracks along the field edge at dawn, and torn-up ground: wild boars, after the crops. They may come back today." : "Something has been killing in the hills: a lion, the herdsmen say. It may come down to the farm at dusk.");
    d.threat.told = true;
  }
  return notes;
}

// ---------------------------------------------------------------- arms and defenders
export const ARMS_ARMOR: Record<string, number> = { Aspis: 1.5, Pelte: 1, Helmet: 0.75, Linothorax: 1, Greaves: 0.5, Corselet: 1.5, Cuirass: 1.5, Leather: 0.5 };
/** What the weapon racks hold (they arm your people when the alarm goes up). */
export function rackItems(g: GameState): { id: string; qty: number }[] {
  const out: { id: string; qty: number }[] = [];
  for (const p of g.data.placed) if (p.id === "WeaponRack" && p.store) for (const s of p.store) if (s) out.push({ id: s.id, qty: s.qty });
  return out;
}
export interface Defender { name: string; dmg: number; def: number; weapon?: string; bow: boolean; child: boolean; who: Resident | Person | Young; r: Resident }
/** Everyone of fighting age (16+, not ill) and what each takes from the rack: the best weapon, a bow, armor. */
export function defenders(g: GameState): Defender[] {
  const H = hamlet(g), out: Defender[] = [];
  const stock = rackItems(g).flatMap((s) => Array(s.qty).fill(s.id) as string[]);
  const weapons = stock.filter((id) => MELEE[id] !== undefined).sort((a, b) => MELEE[b] - MELEE[a]);
  const bows = stock.filter((id) => id === "bow" || id === "Bow").length, armor = stock.filter((id) => ARMS_ARMOR[id] !== undefined).sort((a, b) => ARMS_ARMOR[b] - ARMS_ARMOR[a]);
  let bowsLeft = Math.min(bows, storeCount(g, "Arrow") + rackItems(g).filter((s) => s.id === "Arrow").reduce((n, s) => n + s.qty, 0) > 0 ? bows : 0);
  const drilled = H.drillDay !== undefined && g.dayNumber - H.drillDay <= 14 ? 1.3 : 1;
  const people: { who: Resident | Person | Young; r: Resident }[] = [];
  for (const r of H.res) { people.push({ who: r, r }); if (r.partner) people.push({ who: r.partner, r }); for (const y of r.young ?? []) if (ageYears(g, y) >= 16) people.push({ who: y, r }); }
  for (const { who, r } of people) {
    if ((who as { sick?: unknown }).sick) continue;
    const w = weapons.shift(), useBow = !w && bowsLeft > 0; if (useBow) bowsLeft--;
    let def = 0; for (let i = 0; i < 2 && armor.length; i++) def += ARMS_ARMOR[armor.shift()!];
    out.push({ name: who.name, dmg: (w ? 0.5 + MELEE[w] * 0.5 : useBow ? 1 : 0.5) * drilled, def, weapon: w, bow: useBow, child: false, who, r });
  }
  return out;
}
/** How strong your defense is, against how strong the threat (for the reckoning while you're away). */
export function defenseScore(g: GameState): number {
  const ds = defenders(g), towers = g.data.placed.filter((p) => p.id === "Watchtower" && p.where === "farm").length;
  let D = ds.reduce((n, d) => n + 1 + d.dmg + d.def * 0.6, 0);
  D += Math.min(ds.filter((d) => d.bow).length, towers * 2) * 2; // archers on the towers
  D += (g.data.friends ?? []).filter((f) => f.from === "hire").length * 3; /* (your hired men) */
  const walls = g.data.placed.filter((p) => p.where === "farm" && (p.id === "Palisade" || p.id === "StoneWall" || p.id === "TownGate"));
  const stone = walls.filter((p) => p.id === "StoneWall").length;
  D *= 1 + Math.min(0.8, walls.length / 120 + stone / 150);
  return D;
}
export const threatScore = (t: ThreatRec) => t.n * ({ wolves: 1.6, boars: 2.2, lion: 7, brigands: 2.8 }[t.kind]);

// ---------------------------------------------------------------- what's lost
const pron = (p: { female: boolean }) => (p.female ? "her" : "him");
/** Someone hurt in the fight: laid up a while. */
export function wound(g: GameState, who: Resident | Person, kind: ThreatKind) {
  who.sick = { since: g.dayNumber, sev: 2, what: kind === "brigands" ? "a spear wound" : kind === "wolves" ? "wolf bites" : kind === "boars" ? "a boar's gash" : "a lion's claws" };
}
/** Someone killed: a resident or partner (the household goes on, or ends), or a child. Returns words. */
export function killOne(g: GameState, pool: { who: Resident | Person | Young; r: Resident }[], kind: ThreatKind): string {
  if (!pool.length) return "";
  const { who, r } = pool[Math.floor(Math.random() * pool.length)];
  const notes: string[] = [], by = kind === "brigands" ? "cut down defending the farm" : `killed by ${kind === "lion" ? "the lion" : `the ${kind}`}`;
  if ("bornDay" in who && !("kind" in who)) {
    r.young = (r.young ?? []).filter((y) => y !== who); r.content = Math.max(0, r.content - 4);
    g.data.currencies.Pathos = (g.data.currencies.Pathos ?? 0) + 2;
    return `${who.name}, ${r.name}'s ${who.female ? "daughter" : "son"}, only ${ageYears(g, who)}, was ${kind === "brigands" ? "killed in the raid" : `caught by the ${THREAT_WORD[kind].animal}`}. The whole village is grieving. (+2 Pathos)`;
  }
  dies(g, r, who as Resident | Person, by, notes);
  return notes.join(" ").replace("died in the night: ", "died: ");
}
/** All the village's people who could be hurt: adults, and children (rarely: they're kept indoors). */
function everyone(g: GameState) {
  const H = hamlet(g), out: { who: Resident | Person | Young; r: Resident; w: number }[] = [];
  for (const r of H.res) { out.push({ who: r, r, w: 3 }); if (r.partner) out.push({ who: r.partner, r, w: 3 }); for (const y of r.young ?? []) out.push({ who: y, r, w: ageYears(g, y) >= 16 ? 3 : 1 }); }
  return out;
}
function weighted<T extends { w: number }>(xs: T[]): T[] { return xs.flatMap((x) => Array(x.w).fill(x) as T[]); }
/** The losses of a raid that got through: stores, the flock, the crops; wounds; perhaps a death. severity 0 (driven off) .. 3 (overrun). */
export function losses(g: GameState, t: ThreatRec, severity: number, onScreen = false): string[] {
  const out: string[] = [], d = g.data;
  if (severity >= 2 || (severity === 1 && Math.random() < 0.15)) {
    if (t.kind === "brigands") {
      const frac = severity >= 3 ? 0.5 : 0.3; let took = 0;
      for (const [id, n] of storeFood(g)) took += storeTake(g, id, Math.ceil(n * frac));
      const wine = storeTake(g, "Wine", Math.ceil(storeCount(g, "Wine") * frac)), silver = Math.floor((d.silver ?? 0) * (severity >= 3 ? 0.25 : 0.1)); d.silver -= silver;
      out.push(`They carried off ${took} measures of food from the stores${wine ? `, ${wine} wine` : ""}${silver ? `, and ${silver} silver` : ""}.`);
    } else if (t.kind === "boars") {
      const ks = Object.keys(d.crops).slice(0, severity >= 3 ? 14 : 7); for (const k of ks) delete d.crops[k];
      out.push(ks.length ? `They tore up ${ks.length} planting${ks.length > 1 ? "s" : ""} before they were gone.` : "They rooted up the field edges.");
    } else {
      const n = Math.min(d.goats.length, severity >= 3 ? 3 : t.kind === "lion" ? 1 : 2);
      const gone = d.goats.splice(0, n).map((x) => x.name);
      if (gone.length) out.push(`${gone.join(" and ")} ${gone.length > 1 ? "were" : "was"} killed in the pen.`);
    }
  }
  const pool = everyone(g), H = hamlet(g);
  const nWounded = onScreen ? 0 : severity === 0 ? (Math.random() < 0.3 ? 1 : 0) : severity === 1 ? 1 + (Math.random() < 0.5 ? 1 : 0) : severity === 2 ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 2);
  const hurtable = pool.filter((p) => "kind" in p.who && !(p.who as Person).sick);
  for (let i = 0; i < nWounded && hurtable.length; i++) { const k = hurtable.splice(Math.floor(Math.random() * hurtable.length), 1)[0]; wound(g, k.who as Resident | Person, t.kind); out.push(`${k.who.name} was hurt (${(k.who as Person).sick!.what}).`); }
  const deathChance = onScreen ? [0, 0, 0.06, 0.2][severity] ?? 0.2 : [0.01, 0.04, 0.12, 0.35][severity] ?? 0.35; // (on the farm, the fallen are already counted)
  if (H.res.length && ((globalThis as { RAID_DEATH?: boolean }).RAID_DEATH || Math.random() < deathChance)) { const s = killOne(g, weighted(pool), t.kind); if (s) out.push(s); }
  if (severity >= 2) for (const r of H.res) r.content = Math.max(0, r.content - 2);
  else for (const r of H.res) r.content = Math.min(10, r.content + 1);
  return out;
}
/** Decided while you were away (or arrived too late): your defenses against the threat. */
export function resolveAway(g: GameState): string {
  const t = g.data.threat; if (!t || t.state === "done") return "";
  t.state = "done";
  const W = THREAT_WORD[t.kind];
  if (t.kind !== "brigands" && enclosed(g)) { t.report = `While you were away, ${W.many} came to the farm in the dark, and prowled along your walls, and found no way in, and went off again. Your people slept behind the gates.`; for (const r of hamlet(g).res) r.content = Math.min(10, r.content + 1); return t.report; }
  const r = (defenseScore(g) / threatScore(t)) * (0.75 + Math.random() * 0.5);
  const sev = r >= 1.5 ? 0 : r >= 1 ? 1 : r >= 0.6 ? 2 : 3;
  const head = sev <= 1 ? `While you were away, ${W.many} came to the farm, and your people ${t.kind === "brigands" ? "stood together at the gate with spears and drove them off" : "drove them off with spears and torches"}.` : sev === 2 ? `While you were away, ${W.many} got in among the farm before your people could stop ${t.kind === "brigands" ? "them" : "it"}.` : `While you were away, ${W.many} overran the farm. Your people couldn't hold ${t.kind === "brigands" ? "them" : "it"} off.`;
  t.report = [head, ...losses(g, t, sev)].join(" ");
  return t.report;
}
/** Is the farm walled in (no way from the map's edge to the pen and the huts but through a gate)? main.ts sets this from its grid. */
export function enclosed(g: GameState): boolean { return !!g.data.hamlet?.walled; }
export const RES_TITLE = (r: Resident) => RES[r.kind].title;
export const itemName = (id: string) => ITEMS[id]?.name ?? id;

/** Each dawn: yesterday's threat, if nobody was there for it, is reckoned now; then perhaps another is on its way. */
export function threatDawn(g: GameState): string[] {
  const notes: string[] = [], t = g.data.threat;
  if (t && t.state !== "done" && t.day < g.dayNumber) { const s = resolveAway(g).replace(/^While you were away, /, "Yesterday, while you were busy, "); t.seen = true; notes.push(s); }
  notes.push(...scheduleThreat(g));
  return notes;
}
/** The village's defense in words (the ledger). */
export function defenseWords(g: GameState): string {
  const ds = defenders(g), armed = ds.filter((d) => d.weapon).length, bows = ds.filter((d) => d.bow).length, towers = g.data.placed.filter((p) => p.id === "Watchtower" && p.where === "farm").length;
  const walls = g.data.placed.filter((p) => p.where === "farm" && (p.id === "Palisade" || p.id === "StoneWall")).length, gates = g.data.placed.filter((p) => p.where === "farm" && p.id === "TownGate").length;
  const drilled = hamlet(g).drillDay !== undefined && g.dayNumber - hamlet(g).drillDay! <= 14;
  return `Defense: ${ds.length} can fight (${armed} with weapons from the rack${bows ? `, ${bows} with bows` : ""}${drilled ? ", drilled" : ""}); ${walls ? `${walls} squares of wall` : "no walls"}${gates ? `, ${gates} gate${gates > 1 ? "s" : ""}` : ""}${towers ? `, ${towers} watchtower${towers > 1 ? "s" : ""}` : ""}${hamlet(g).walled ? ": the farm is walled in" : ""}.`;
}
import { DEFENSE_WORDS } from "./hamlet";
DEFENSE_WORDS.fn = defenseWords;
