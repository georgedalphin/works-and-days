/**
 * The farm village (George, Dec 28): huts you build on the farm, and the households who come to live in them.
 * Milestone 1, the hamlet. The chests at home are the storehouse: each dawn every household takes its basket from
 * them (food and firewood), and each one's work puts something back. A household is content as its needs and its
 * own wish are met and as its ground is made pleasant; shortages bring a plain warning first, and only after days of
 * real want does the least content household go, one at a time. You alone build; how many households will settle
 * grows with your name. (See the doc "Works & Days: the farm village".)
 */
import { daimonPoured, daimonLeft } from "./daimon";
import { ITEMS, CROPS, FLEECE_WOOL, milkNow, shearNow } from "./data";
import { INGREDIENTS } from "./cooking";
import { makeFolk, type Folk } from "./folk";
import { STORAGE, type GameState, type Placed } from "./state";
import { renownTier, RENOWN } from "./renown";
import { mendOf, ROUGH } from "./wear";
import { TWELVE } from "./gods";
import { VILLAGERS } from "./village";
import { MONTHS } from "./data";

export type ResKind = "laborer" | "shepherd" | "potter" | "weaver" | "smith" | "priestess" | "trader";
export interface Resident {
  id: string; name: string; female: boolean; kind: ResKind;
  /** Their hut: "x,y" of the placed Hut on the farm. */
  hut: string;
  /** The day they came. */
  came: number;
  /** 0 (unhappy) to 10 (thriving). */
  content: number;
  /** Mornings in a row their basket wasn't met. */
  short: number;
  /** What they wish for, beyond the basket (an item id); whether you've learned it; the day it was last met. */
  wish: string; wishKnown?: boolean; wishDay?: number;
  /** The last day you asked them for something. */
  asked?: number;
  /** Others in the household who eat (a child, an old parent). */
  kin: number;
  look: Folk["look"]; extras: Folk["extras"];
  /** Where they came from, in words ("off the road", "a younger son of Theron's household", "a suppliant"). */
  from?: string;
  /** A priestess: the god whose altar she keeps, and the last day she made the offering. */
  god?: string; riteDay?: number;
  /** (Dec 29) Their own lives: when born (a dayNumber), ill, married (the partner lives and works with them), children at home. */
  bornDay?: number; sick?: Sickness; partner?: Person; young?: Young[];
  /** A request: what they asked you to build (REQS id), since when; when they may ask again; the last request you met. */
  req?: { id: string; since: number }; reqNext?: number; reqDone?: number;
}
export interface Sickness { since: number; sev: number; what: string; tended?: number }
/** A resident's husband or wife: lives in the household and works at their own trade. */
export interface Person { name: string; female: boolean; kind: ResKind; look: Folk["look"]; extras: Folk["extras"]; bornDay?: number; sick?: Sickness; god?: string; riteDay?: number }
/** A resident's child at home: grows up, and at eighteen wants a hut of their own. */
export interface Young { name: string; female: boolean; bornDay: number; look: Folk["look"]; extras: Folk["extras"] }
/** (Milestone 4) A trade route your trader runs: out with a good from the stores, back with another; every so many days. */
export interface Route { to: string; name: string; kind: "citadel" | "village"; out: string; back: string; every: number; next: number; trips: number; lost: number }
/** Someone at your door asking for shelter, this morning (taken in, turned away, or sent on). */
export interface Suppliant { day: number; seed: number; kind: ResKind; done?: "taken" | "turned" | "sent" }
export interface HamletRec { res: Resident[]; gone: { name: string; kind: ResKind; day: number; why: string }[]; next: number; supp?: Suppliant; /** The tier last told of; your spouse's kin has come; the last market run. */ tier?: number; kinCame?: boolean; marketDay?: number; /** Wild screens claimed for the village ("w:x,y"). */ claimed?: string[]; /** (Dec 29) The last drill at arms; whether the farm is walled in (set by the farm screen from its grid). */ drillDay?: number; walled?: boolean; routes?: Route[]; /** (Milestone 5) The polis, once named: its name, patron, founding day (month, day) and year. */ polis?: { name: string; god: string; month: number; day: number; year: number; lastFest?: number } }

export const hamlet = (g: GameState): HamletRec => (g.data.hamlet ??= { res: [], gone: [], next: 1 });

export const RES: Record<ResKind, { title: string; greek: string; does: string; works: string; wishes: string[] }> = {
  laborer: { title: "laborer", greek: "thes", does: "waters the planted beds each morning", works: "watered", wishes: ["Figs", "Olives", "Wine", "Grapes"] },
  shepherd: { title: "shepherd", greek: "poimen", does: "keeps the flock: the manger, the trough, the milking and the shearing", works: "kept the flock", wishes: ["Honey", "Wine", "Figs", "Dates"] },
  potter: { title: "potter", greek: "kerameus", does: "throws an amphora from the clay in the stores", works: "threw", wishes: ["OliveOil", "Wine", "Honey", "Figs"] },
  weaver: { title: "weaver", greek: "hyphantes", does: "weaves a bolt of woolen cloth from the wool in the stores", works: "wove", wishes: ["Honey", "Figs", "Wine", "Flowers"] },
  smith: { title: "smith", greek: "chalkeus", does: "mends the worn bronze in your pack, with copper from the stores", works: "mended", wishes: ["Wine", "Meat", "Honey"] },
  trader: { title: "trader", greek: "emporos", does: "runs your trade routes with a donkey, out with a surplus and back with something better", works: "came back", wishes: ["Wine", "Honey", "Figs"] },
  priestess: { title: "priestess", greek: "hiereia", does: "keeps the altar on the farm, with an offering every third day", works: "kept the altar", wishes: ["Honey", "OliveOil", "Frankincense", "Flowers"] },
};
export const RES_KINDS: ResKind[] = ["laborer", "shepherd", "potter", "weaver", "smith", "priestess", "trader"];
/** A suppliant at the door: the chance on a morning (once you have a hut). */
export const SUPPLIANT_CHANCE = 0.05;

/** How many households will settle, by your renown tier (George: available from the start, but only gradually functional). */
export const HAMLET_CAP = [1, 2, 3, 4, 6, 8];
/** Clear tiles between one hut and the next (George: well more than a few, room to grow and to decorate). */
export const HUT_GAP = 5;
/** Beds a laborer waters in a morning. */
export const LABOR_BEDS = 12;
/** Mornings of want, and how low a household's spirits, before it goes. */
export const LEAVE_SHORT = 3, LEAVE_CONTENT = 2;
/** Days between one ask and the next. */
export const ASK_DAYS = 5;
/** The chance a household comes to an empty hut on a morning, when one would. */
export const ARRIVE_CHANCE = 0.5;

// ---------------------------------------------------------------- the storehouse: the chests at home
/** Your home grounds: the farm, the house, and any land claimed for the village (Dec 28, milestone 4). */
export const homeGround = (g: GameState, where: string) => where === "farm" || where === "house" || !!g.data.hamlet?.claimed?.includes(where);
/** Out of doors on your grounds (the farm and claimed land). */
export const outGround = (g: GameState, where: string) => where === "farm" || !!g.data.hamlet?.claimed?.includes(where);
const chests = (g: GameState) => g.data.placed.filter((p) => STORAGE.has(p.id) && homeGround(g, p.where) && p.store);
export function storeCount(g: GameState, id: string) { return chests(g).reduce((n, p) => n + p.store!.reduce((m, s) => m + (s && s.id === id ? s.qty : 0), 0), 0); }
export function storeTake(g: GameState, id: string, n: number): number {
  let got = 0;
  for (const p of chests(g)) p.store!.forEach((s, i) => { if (got < n && s && s.id === id) { const k = Math.min(n - got, s.qty); s.qty -= k; got += k; if (!s.qty) p.store![i] = null; } });
  return got;
}
/** Into the chests; what won't fit is left by the hut door (or yours). Returns true if any had to be left out. */
export function storePut(g: GameState, id: string, n: number, at?: [number, number]): boolean {
  let left = n;
  for (const p of chests(g)) {
    const st = p.store!;
    for (let i = 0; i < st.length && left; i++) { const s = st[i]; if (s && s.id === id && (s.q ?? 1) === 1) { s.qty += left; left = 0; } }
    for (let i = 0; i < st.length && left; i++) if (!st[i]) { st[i] = { id, qty: left }; left = 0; }
    if (!left) return false;
  }
  const [x, y] = at ?? [23 * 16 + 8, 12 * 16];
  ((g.data.dropped ??= {}).farm ??= []).push({ id, qty: left, q: 1, x: x + Math.floor(Math.random() * 20) - 10, y: y + Math.floor(Math.random() * 8) });
  return true;
}
const poss = (n: string) => (n.endsWith("s") ? `${n}'` : `${n}'s`);
const FOOD_KINDS = new Set(["meat", "grain", "veg", "fruit", "dairy"]);
/** Something a household eats: a crop, a dish, or plain fare (not herbs, not seed). */
export function isFood(id: string) { const d = ITEMS[id]; if (!d) return false; if (d.kind === "meal" || d.kind === "crop") return true; const ing = INGREDIENTS[id]; return !!ing && FOOD_KINDS.has(ing.kind); }
export function storeFood(g: GameState) { const m = new Map<string, number>(); for (const p of chests(g)) for (const s of p.store!) if (s && isFood(s.id)) m.set(s.id, (m.get(s.id) ?? 0) + s.qty); return m; }
const foodTotal = (g: GameState) => [...storeFood(g).values()].reduce((a, b) => a + b, 0);
/** Take n food, the plainest first. */
function takeFood(g: GameState, n: number): number {
  const have = [...storeFood(g).entries()].sort((a, b) => (ITEMS[a[0]].value ?? 1) - (ITEMS[b[0]].value ?? 1));
  let got = 0; for (const [id] of have) { if (got >= n) break; got += storeTake(g, id, n - got); }
  return got;
}

// ---------------------------------------------------------------- huts and households
export const huts = (g: GameState) => g.data.placed.filter((p) => p.id === "Hut" && outGround(g, p.where));
export const hutKey = (p: Placed) => `${p.x},${p.y}`;
export const residentOf = (g: GameState, p: Placed) => hamlet(g).res.find((r) => r.hut === hutKey(p));
export const hutOf = (g: GameState, r: Resident) => huts(g).find((p) => hutKey(p) === r.hut);
export const emptyHuts = (g: GameState) => huts(g).filter((p) => !residentOf(g, p));
/** The hut's door, in pixels (just below its middle). */
export const hutDoor = (p: Placed): [number, number] => [(p.x - 1 + 2) * 16, (p.y + 1) * 16 + 6];
export const hamletCap = (g: GameState) => HAMLET_CAP[renownTier(g)] ?? 8;
/** Food a household eats in a day; firewood it burns. */
export const foodNeed = (r: Resident) => 1 + r.kin + (r.partner ? 1 : 0) + (r.young?.length ?? 0);
/** Those of a household at work today: the resident, and a husband or wife, if not ill. */
export const workersOf = (r: Resident): (Resident | Person)[] => [r, ...(r.partner ? [r.partner] : [])].filter((w) => !w.sick);
export const woodNeed = (g: GameState, r: Resident) => (r.kind === "potter" || r.kind === "smith" ? 2 : 1) + (g.month.season === "Winter" ? 1 : 0);

const growing = (g: GameState) => Object.values(g.data.crops).filter((c) => !c.withered).length;
export const atHome = (g: GameState, ...ids: string[]) => g.data.placed.some((p) => ids.includes(p.id) && homeGround(g, p.where));
const kilnAtHome = (g: GameState) => atHome(g, "Kiln");
/** The god you stand best with (for a new priestess). */
export const bestGod = (g: GameState) => [...TWELVE].sort((a, b) => g.favor(b) - g.favor(a))[0];
/** Whether this kind of household would come now, and what it waits for. */
export function wouldCome(g: GameState, k: ResKind): { ok: boolean; want: string } {
  if (k === "laborer") { const n = growing(g); return { ok: n >= 8, want: `8 or more plantings in the ground (${n} now)` }; }
  if (k === "shepherd") { const n = (g.data.goats ?? []).length; return { ok: n >= 4, want: `a flock of 4 or more goats or sheep (${n} now)` }; }
  if (k === "weaver") { const l = atHome(g, "Loom"), w = storeCount(g, "Wool"); return { ok: l && w >= 3, want: `a loom at home and 3 or more wool in the chests (${l ? "loom built" : "no loom yet"}, ${w} wool)` }; }
  if (k === "smith") { const f = atHome(g, "Forge", "HolyForge"), c = storeCount(g, "Copper"); return { ok: f && c >= 2, want: `a forge at home and 2 or more copper in the chests (${f ? "forge built" : "no forge yet"}, ${c} copper)` }; }
  if (k === "trader") { const a = agora(g); return { ok: a.ok, want: `a working agora (${a.paving} of ${AGORA_PAVING} paving stones laid in one place, ${a.stalls ? "a stall" : "no stall yet"})` }; }
  if (k === "priestess") { const a = atHome(g, "Altar", "Temple"), best = bestGod(g), f = g.favor(best); return { ok: a && f >= 4, want: `an altar on the farm and a god at +4 favor (${a ? "altar built" : "no altar yet"}; best now ${best} ${f >= 0 ? "+" : ""}${f})` }; }
  const k2 = kilnAtHome(g), c = storeCount(g, "Clay");
  return { ok: k2 && c >= 6, want: `a kiln at home and 6 or more clay in the chests (${k2 ? "kiln built" : "no kiln yet"}, ${c} clay)` };
}

export function contentWord(n: number) { return n <= 2 ? "unhappy" : n <= 4 ? "making do" : n <= 6 ? "content" : n <= 8 ? "glad" : "thriving"; }
const wishMet = (g: GameState, r: Resident) => r.wishDay !== undefined && g.dayNumber - r.wishDay <= 5;
/** Placed things that make a hut's ground pleasant (within six tiles of it). */
const BEAUTY = new Set(["HermesHerm", "Beehive", "Sundial", "MarbleHerm", "Campfire", "Altar", "Bench", "FlowerBed", "Herm"]);
export function beautyNear(g: GameState, r: Resident): number {
  const h = hutOf(g, r); if (!h) return 0;
  const near = (p: Placed) => p.where === h.where && Math.abs(p.x - h.x) <= 7 && Math.abs(p.y - h.y) <= 6;
  const paved = g.data.placed.filter((p) => p.id === "Paving" && near(p)).length;
  return g.data.placed.filter((p) => BEAUTY.has(p.id) && near(p)).length + (paved >= 6 ? 1 : 0); // (a paved yard of six or more counts once)
}
/** What a household's spirits move toward. */
export function contentAim(g: GameState, r: Resident): number {
  const days = daysOfStores(g);
  return Math.max(0, Math.min(10, 4 + (wishMet(g, r) ? 2 : 0) + Math.min(2, beautyNear(g, r)) + (hutOf(g, r)?.form === "house" ? 1 : 0) + (atHome(g, "FountainHouse") ? 1 : 0) + (atHome(g, "Stoa") ? 1 : 0) + (r.reqDone !== undefined && g.dayNumber - r.reqDone <= 20 ? 1 : 0) - (r.req && g.dayNumber - r.req.since > 10 ? 1 : 0) - (r.sick || r.partner?.sick ? 1 : 0) + (renownTier(g) >= 2 ? 1 : 0) + (days.food >= 7 && days.wood >= 7 ? 1 : 0) - 3 * Math.min(2, r.short) + (daimonPoured(g) ? 1 : 0) - (daimonLeft(g) ? 1 : 0)));
}
/** How many days the stores would keep everyone, food and wood. */
export function daysOfStores(g: GameState) {
  const rs = hamlet(g).res, f = rs.reduce((n, r) => n + foodNeed(r), 0), w = rs.reduce((n, r) => n + woodNeed(g, r), 0);
  return { food: f ? Math.floor(foodTotal(g) / f) : 99, wood: w ? Math.floor(storeCount(g, "Wood") / w) : 99 };
}

/** A household you invited (someone met on the road): their own name and looks. */
export function settle(g: GameState, kind: ResKind, hut: Placed, who: { name: string; female: boolean; look: Folk["look"]; extras: Folk["extras"] }, from: string): Resident {
  const r = { ...newResident(g, kind, hut), name: who.name, female: who.female, look: who.look, extras: { ...who.extras, pack: undefined } as Folk["extras"], from };
  if (kind === "priestess") r.god = bestGod(g);
  hamlet(g).res.push(r); return r;
}
function newResident(g: GameState, kind: ResKind, hut: Placed): Resident {
  const h = hamlet(g), seed = (g.data.seed ^ (h.next * 7919) ^ (g.dayNumber * 31)) >>> 0;
  let s = seed || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const female = r() < (kind === "potter" ? 0.4 : kind === "shepherd" ? 0.35 : 0.3);
  const used = new Set([...h.res.map((x) => x.name), ...(g.data.friends ?? []).map((f) => f.name)]);
  const f = makeFolk(r, `res${h.next}`, "adult", female, used), wishes = RES[kind].wishes;
  const extras = { ...f.extras, ...(kind === "shepherd" ? { pole: "staff" } : {}) } as Folk["extras"];
  if (kind === "priestess") return { bornDay: g.dayNumber - (20 + Math.floor(r() * 26)) * YEAR_D, id: `res${h.next++}`, name: makeFolk(r, `res${h.next}`, "adult", true, used).name, female: true, kind, hut: hutKey(hut), came: g.dayNumber, content: 6, short: 0, wish: wishes[Math.floor(r() * wishes.length)], kin: 0, look: { ...f.look }, extras: { ...f.extras, veil: "#ece8de" } as Folk["extras"], god: bestGod(g) };
  const age = 18 + Math.floor(r() * 33);
  return { bornDay: g.dayNumber - age * YEAR_D - Math.floor(r() * YEAR_D), id: `res${h.next++}`, name: f.name, female, kind, hut: hutKey(hut), came: g.dayNumber, content: 6, short: 0, wish: wishes[Math.floor(r() * wishes.length)], kin: Math.floor(r() * 3), look: f.look, extras };
}

/**
 * (Dec 31, George) Perses, brought home, is the first to have a hut of his own: into the first empty one (past the renown
 * limit: he's family). Then, a week or so on and content, he asks after an old friend from the road, who comes to the
 * next empty hut. So the farm village begins.
 */
export function persesSettle(g: GameState): Resident | null {
  const P = g.data.perses; if (P?.home !== "waiting") return null;
  const hut = emptyHuts(g)[0]; if (!hut) return null;
  const r = settle(g, "laborer", hut, { name: "Perses", female: false, look: { tunic: "#8a7a5a", hair: g.data.look.hair, skin: g.data.look.skin }, extras: { beard: true } as Folk["extras"] }, "your brother");
  r.content = 7; r.kin = 0;
  g.data.friends = (g.data.friends ?? []).filter((f) => f.id !== "perses");
  P.home = "settled"; P.settledDay = g.dayNumber;
  return r;
}
const PERSES_FRIEND_KINDS: ResKind[] = ["potter", "shepherd", "weaver"];
/** Someone leaves (gone for good from this hut; they may come back to another later as someone new). */
export function leave(g: GameState, r: Resident, why: string) {
  const h = hamlet(g); h.res = h.res.filter((x) => x !== r);
  h.gone.push({ name: r.name, kind: r.kind, day: g.dayNumber, why }); if (h.gone.length > 20) h.gone.shift();
}

// ---------------------------------------------------------------- the morning
/** The households' morning: newcomers, the baskets, the day's work, spirits, and anyone who has had enough. */
export function hamletDawn(g: GameState): string[] {
  const h = g.data.hamlet; const notes: string[] = [];
  if (!h && !huts(g).length) return notes;
  const H = hamlet(g), today = g.dayNumber;
  // Anyone whose hut was taken down has gone.
  for (const r of [...H.res]) if (!hutOf(g, r)) leave(g, r, "their hut was gone");
  // The baskets, household by household in the order they came.
  const short: string[] = [];
  for (const r of H.res) {
    const fn = foodNeed(r), wn = woodNeed(g, r);
    const food = takeFood(g, fn), wood = storeTake(g, "Wood", wn);
    if (food < fn || wood < wn) {
      r.short++;
      short.push(`${poss(r.name)} household went without ${food < fn && wood < wn ? "enough food or firewood" : food < fn ? "enough food" : "enough firewood"}`);
    } else r.short = 0;
    // Their own wish: a little of it every few days, if it's in the stores.
    if ((r.wishDay === undefined || today - r.wishDay >= 3) && storeCount(g, r.wish) > 0) { storeTake(g, r.wish, 1); r.wishDay = today; }
  }
  if (short.length) notes.push(`The storehouse ran short this morning: ${short.join("; ")}. (Fill the chests at home with food and wood. Talk to your people, or look in at a hut, to see the stores.)`);
  // Spirits move a step toward what their life warrants.
  for (const r of H.res) { const aim = contentAim(g, r); r.content = Math.max(0, Math.min(10, r.content + Math.sign(aim - r.content) * Math.min(1, Math.abs(aim - r.content)))); }
  // Anyone who has had enough goes: one household a morning, the least content.
  const fed_up = H.res.filter((r) => r.short >= LEAVE_SHORT && r.content <= LEAVE_CONTENT).sort((a, b) => a.content - b.content)[0];
  if (fed_up) { leave(g, fed_up, "days of want"); notes.push(`${fed_up.name} the ${RES[fed_up.kind].title} has gone, ${fed_up.female ? "her" : "his"} household with ${fed_up.female ? "her" : "him"}: too many mornings with too little in the storehouse. The hut stands empty. (Someone may come to it again, when the chests are full.)`); }
  // Their own lives: illness, age, weddings, children; and what they ask of you.
  notes.push(...livesDawn(g));
  notes.push(...requestsDawn(g));
  // The day's work, from those who ate.
  const did: string[] = [];
  for (const r of H.res) {
    if (r.short) continue;
    for (const w of workersOf(r)) { // (Dec 29: a married household has two at work)
      const hard = r.content >= 4 ? 1 : 0.5, hut = hutOf(g, r)!, at = hutDoor(hut), shop = hut.form === "workshop" ? 2 : 1; // (a workshop doubles the day's work)
      if (w.kind === "laborer") {
        let n = 0; const cap = Math.round(LABOR_BEDS * hard * shop);
        for (const [k, c] of Object.entries(g.data.crops)) {
          if (n >= cap) break;
          if (c.withered || g.data.ground[k] !== "tilled") continue;
          const d = CROPS[c.id], ripeAt = c.picks > 0 && d.regrow ? d.regrow : d.days; if (c.growth >= ripeAt) continue;
          g.data.ground[k] = "wet"; n++;
        }
        if (n) did.push(`${w.name} watered ${n} bed${n > 1 ? "s" : ""}`);
      } else if (w.kind === "shepherd") {
        const flock = g.data.goats ?? []; if (!flock.length) continue;
        if (g.data.manger < g.mangerMax) { const k = storeTake(g, "Fiber", g.mangerMax - g.data.manger); g.data.manger += k; }
        g.data.trough = g.troughMax;
        let milk = 0, wool = 0;
        for (const a of flock) {
          const mk = milkNow(a, today, g.month.season); if (mk === "young") continue;
          if (a.sheep && shearNow(a, today, g.data.month) === "ready") { a.shornDay = today; wool += FLEECE_WOOL; }
          else if (mk !== "dry" && a.fed && a.milkedDay !== today) { a.milkedDay = today; milk += 1; }
        }
        milk = Math.round(milk * hard);
        if (milk) storePut(g, "Milk", milk, at); if (wool) storePut(g, "Wool", wool, at);
        // A content shepherd makes cheese: three measures of milk from the stores, curdled with rennet, pressed (Dec 28, George).
        const cheese = r.content >= 6 && storeCount(g, "Milk") >= 3 && (shop > 1 || today % 2 === 0) ? (storeTake(g, "Milk", 3), storePut(g, "Cheese", 1, at), 1) : 0;
        did.push(`${w.name} kept the flock${milk || wool || cheese ? ` (${[milk ? `${milk} milk` : "", wool ? `${wool} wool` : "", cheese ? "a cheese pressed" : ""].filter(Boolean).join(", ")} into the chests)` : ""}`);
      } else if (w.kind === "potter") {
        if (hard < 1 && today % 2) continue; // (half-hearted: every other day)
        let k = 0; for (let i = 0; i < shop; i++) if (storeCount(g, "Clay") >= 2 && storeTake(g, "Wood", 1)) { storeTake(g, "Clay", 2); storePut(g, "Amphora", 1, at); k++; }
        if (k) did.push(`${w.name} threw ${k > 1 ? `${k} amphorae` : "an amphora"}`);
      } else if (w.kind === "weaver") {
        if (hard < 1 && today % 2) continue;
        let k = 0; for (let i = 0; i < shop; i++) if (storeCount(g, "Wool") >= 3) { storeTake(g, "Wool", 3); storePut(g, "Cloth", 1, at); k++; }
        if (k) did.push(`${w.name} wove ${k > 1 ? `${k} bolts` : "a bolt"} of cloth`);
      } else if (w.kind === "smith") {
        if (hard < 1 && today % 2) continue;
        for (let i = 0; i < shop; i++) {
          const worn = g.data.slots.filter((s) => s && s.w !== undefined && s.w < ROUGH && mendOf(s.id).at === "forge").sort((a, b) => a!.w! - b!.w!)[0];
          if (worn && storeTake(g, "Copper", 1)) { delete worn.w; did.push(`${w.name} mended your ${ITEMS[worn.id].name.toLowerCase()} (1 copper from the chests)`); }
        }
      } else if (w.kind === "priestess") {
        const god = (w.god ??= bestGod(g));
        if (!atHome(g, "Altar", "Temple")) continue;
        const temple = g.data.placed.some((p) => p.id === "Temple" && homeGround(g, p.where) && (p.god ?? god) === god);
        if (w.riteDay === undefined || today - w.riteDay >= (temple ? 1 : shop > 1 ? 2 : 3)) { w.riteDay = today; const v = g.addFavor(god, 1, temple ? 10 : 8); did.push(`${w.name} made the offering to ${god} at the altar${v > 0 ? ` (${god} +${v})` : ""}`); }
      }
    }
  }
  // Perses first (he's family), then the friend he sends for; while he waits for his hut, it's his.
  const P = g.data.perses;
  if (P && P.end === "home" && !P.home && (g.data.friends ?? []).some((f) => f.id === "perses")) P.home = "waiting"; // (brought home before huts were his)
  if (P?.home === "waiting") {
    const pr = persesSettle(g);
    if (pr) notes.push("Perses has moved into the empty hut, with his one bag and a jar of something he won't say where he got. \"My own roof,\" he says, and sits under it a long time. He'll work your fields.");
    else if (today % 4 === 0) notes.push("Perses is still sleeping by your hearth. He could use a hut of his own (build one at the workbench, and set it on the farm).");
  }
  const persesFirst = P?.home === "escort" || P?.home === "waiting";
  if (P?.home === "settled" && !P.friend && today - (P.settledDay ?? today) >= 7) {
    const me = H.res.find((r) => r.name === "Perses" && r.from === "your brother");
    if (me && me.content >= 5) {
      let s2 = ((g.data.seed ^ 0x9e75e5) >>> 0) || 1; const rr = () => { s2 = (s2 * 1664525 + 1013904223) >>> 0; return s2 / 4294967296; };
      const female = rr() < 0.4, kind = PERSES_FRIEND_KINDS[Math.floor(rr() * PERSES_FRIEND_KINDS.length)];
      const used = new Set([...H.res.map((x) => x.name), ...(g.data.friends ?? []).map((f) => f.name)]), f = makeFolk(rr, "persesfriend", "adult", female, used);
      P.friend = { name: f.name, female, kind, asked: today };
      notes.push(`Perses has been talking about an old friend from the road: ${f.name}, a ${RES[kind].title}, who stood by him when nobody else would. "If there were another hut here, I'd send for ${female ? "her" : "him"}." (Build another hut.)`);
    }
  }
  if (P?.friend && !P.friend.came && !persesFirst) {
    const hut = emptyHuts(g)[0];
    if (hut) {
      const kind = P.friend.kind as ResKind, f = makeFolk(() => 0.37, "persesfriend2", "adult", P.friend.female, new Set());
      const r = settle(g, kind, hut, { name: P.friend.name, female: P.friend.female, look: f.look, extras: f.extras }, "Perses' friend from the road");
      P.friend.came = true;
      notes.push(`${r.name} has come, as Perses sent word, and moved into the empty hut: a ${RES[kind].title}. ${r.female ? "She" : "He"} ${RES[kind].does}. Perses walks ${r.female ? "her" : "him"} round the fields as if he owned them.`);
    }
  }
  // Newcomers: to an empty hut, if your name would draw another household, and one of the kinds would come.
  const empty = persesFirst || (P?.friend && !P.friend.came) ? [] : emptyHuts(g);
  if (empty.length && H.res.length < hamletCap(g)) {
    const sure = (globalThis as { HAMLET_SURE?: string }).HAMLET_SURE as ResKind | undefined;
    const kinds = RES_KINDS.filter((k) => wouldCome(g, k).ok), fresh = kinds.filter((k) => !H.res.some((r) => r.kind === k));
    const kind = sure && wouldCome(g, sure).ok ? sure : (fresh.length ? fresh : kinds)[Math.floor(Math.random() * (fresh.length || kinds.length))];
    if (kind && (sure || Math.random() < ARRIVE_CHANCE)) {
      const r = newResident(g, kind, empty[0]); H.res.push(r);
      // A friend in the village may send a younger son or daughter, with no land of their own.
      const friend = Object.keys(VILLAGERS).filter((id) => g.rel(id) >= 4)[0];
      if (friend && kind !== "priestess" && Math.random() < 0.6) r.from = `a younger ${r.female ? "daughter" : "son"} of ${VILLAGERS[friend].name}${VILLAGERS[friend].name.endsWith("s") ? "'" : "'s"} household, with no land of ${r.female ? "her" : "his"} own`;
      notes.push(`Someone has moved into your empty hut: ${r.name}, a ${RES[kind].title} (${RES[kind].greek})${r.from ? `, ${r.from}` : ""}, ${r.kin ? `with ${r.kin === 1 ? "one other" : "two others"} to feed` : "alone"}. ${r.female ? "She" : "He"} ${RES[kind].does}, and eats from the chests at home. Go and say good morning.`);
    }
  }
  // A suppliant at the door, now and then: someone asking for shelter, under Zeus Xenios.
  if (huts(g).length && H.supp?.day !== today) {
    const sure = (globalThis as { HAMLET_SUPP?: boolean }).HAMLET_SUPP;
    if (sure || Math.random() < SUPPLIANT_CHANCE) { H.supp = { day: today, seed: (today * 104729 + g.data.seed) >>> 0, kind: (["laborer", "laborer", "weaver", "potter", "shepherd"] as ResKind[])[today % 5] }; notes.push("Someone is sitting by your door with a branch wound in wool, the suppliant's bough: a stranger asking for shelter."); }
  }
  // Your spouse's kin, once: a brother or sister glad of a roof near family (past the renown limit).
  const sp = g.spouse, empty2 = emptyHuts(g);
  if (sp && !H.kinCame && empty2.length && ((globalThis as { HAMLET_KIN?: boolean }).HAMLET_KIN || Math.random() < 0.15)) {
    const kinds = RES_KINDS.filter((k) => k !== "priestess" && wouldCome(g, k).ok), kind = kinds[0] ?? "laborer";
    const r = newResident(g, kind, empty2[0]); r.from = `${sp.female ? "your wife" : "your husband"} ${sp.name}${sp.name.endsWith("s") ? "'" : "'s"} ${r.female ? "sister" : "brother"}`; H.res.push(r); H.kinCame = true;
    notes.push(`Family has come: ${r.name}, ${r.from}, has moved into your empty hut, ${r.kin ? `with ${r.kin === 1 ? "one other" : "two others"}` : "alone"}. ${r.female ? "She" : "He"} ${RES[kind].does}.`);
  }
  // Trade routes: the trader goes when a route is due (one at a time).
  const trader = H.res.find((r) => r.kind === "trader" && !r.short);
  for (const rt of H.routes ?? []) {
    if (!trader || today < rt.next) continue;
    rt.next = today + rt.every;
    const n = storeTake(g, rt.out, 4);
    if (!n) { notes.push(`${trader.name} had nothing to carry to ${rt.name}: no ${ITEMS[rt.out].name.toLowerCase()} in the stores.`); continue; }
    const risk = Math.max(0.03, 0.14 - 0.02 * Math.max(0, g.favor("Hermes")) + (rt.kind === "citadel" ? 0.03 : 0));
    if (((globalThis as { ROUTE_RAID?: boolean }).ROUTE_RAID ?? Math.random() < risk)) { rt.lost++; notes.push(`${trader.name} came back from the road to ${rt.name} bruised and empty-handed: raiders took the ${n} ${ITEMS[rt.out].name.toLowerCase()}. Ares' men are out. (Hermes' favor keeps the roads safer.)`); continue; }
    const back = Math.max(1, Math.round((n * (ITEMS[rt.out].value ?? 2) * 1.25) / (ITEMS[rt.back].value ?? 2)));
    storePut(g, rt.back, back, hutDoor(hutOf(g, trader)!)); rt.trips++;
    notes.push(`${trader.name} is back from ${rt.name}: ${n} ${ITEMS[rt.out].name.toLowerCase()} out, ${back} ${ITEMS[rt.back].name.toLowerCase()} home, into the chests.${rt.trips === 3 ? ` (They know your village's name in ${rt.name} now.)` : ""}`);
  }
  // Claimed land: your people work it (woods for timber, hills for stone, reeds, the shore).
  if (H.res.length) {
    const got: string[] = [];
    for (const key of H.claimed ?? []) {
      const sc = g.data.screens[key.slice(2)], t = sc?.terrain ?? 3, y = CLAIM_YIELD[t]; if (!y) continue;
      storePut(g, y[0], y[1]); got.push(`${y[1]} ${ITEMS[y[0]].name.toLowerCase()}`);
    }
    if (got.length) did.push(`from the claimed land, ${got.join(", ")}`);
  }
  if (did.length) notes.push(`Your people: ${did.join("; ")}.`);
  { const f = foundingFest(g); if (f) notes.push(f); }
  const t = polisTier(g);
  if (t.tier > (H.tier ?? 0) && t.tier === 3) { notes.push(`Your village is a town now: an agora, a fountain house, a sanctuary, and ${H.res.length} households. Heralds will carry your name, your trader can open routes to other places, and you can claim more of the land around. One day, with a route to a citadel, it could be named a polis.`); H.tier = 3; }
  if (t.tier > (H.tier ?? 0)) { if (t.tier >= 2) notes.push(`Your farm is a village now: a kome, with ${H.res.length} households. Hosts on the road will greet you as the head of one, and your people can take the stores' surplus to market.`); H.tier = t.tier; }
  else if (t.tier < (H.tier ?? 0)) H.tier = t.tier;
  return notes;
}

// ---------------------------------------------------------------- tiers
export const TIERS = ["a homestead", "a hamlet", "a village (kome)", "a town (the makings of a polis)", "a polis"];
/** Paving stones laid on one ground for an agora (with a market stall on it). */
export const AGORA_PAVING = 24;
/** A working agora: on some ground of yours, enough paving and a market stall. */
export function agora(g: GameState): { ok: boolean; paving: number; stalls: number; where?: string } {
  let best = { ok: false, paving: 0, stalls: 0 } as { ok: boolean; paving: number; stalls: number; where?: string };
  for (const where of ["farm", ...(g.data.hamlet?.claimed ?? [])]) {
    const paving = g.data.placed.filter((p) => p.id === "Paving" && p.where === where).length, stalls = g.data.placed.filter((p) => p.id === "MarketStall" && p.where === where).length;
    const ok = paving >= AGORA_PAVING && stalls > 0;
    if (ok || paving + stalls * 10 > best.paving + best.stalls * 10) best = { ok, paving, stalls, where };
    if (ok) break;
  }
  return best;
}
/** What claimed land gives each morning, by its terrain. */
export const CLAIM_YIELD: Record<number, [string, number]> = { 1: ["Flowers", 3], 2: ["Wood", 4], 4: ["Stone", 3], 5: ["Fiber", 4], 7: ["Sardine", 2], 8: ["Stone", 1], 9: ["Stone", 2], 10: ["Fiber", 3], 11: ["Stone", 2], 12: ["Stone", 2] };
/** How many neighboring stadia the village may claim, by tier. */
export const CLAIM_MAX = [0, 0, 1, 3, 6];
/** Whether the wild screen (wx, wy) can be claimed now (and why not). */
export function claimable(g: GameState, wx: number, wy: number): string | null {
  const H = hamlet(g), key = `w:${wx},${wy}`, t = polisTier(g).tier, claimed = H.claimed ?? [];
  if (claimed.includes(key)) return "already yours";
  if (t < 2) return "the farm must be a village first";
  if ((wx === 0 && wy === 1) || (wx === 1 && wy === 1) || (wx === 0 && wy === 0)) return "not this land";
  if (g.data.screens[`${wx},${wy}`]?.terrain === 6) return "not the open sea";
  const next = [[0, 0], ...claimed.map((k) => k.slice(2).split(",").map(Number))].some(([x, y]) => Math.abs(x - wx) + Math.abs(y - wy) === 1);
  if (!next) return "it doesn't border your land";
  if (claimed.length >= (CLAIM_MAX[t] ?? 6)) return `${t >= 3 ? "a town" : "a village"} can hold ${CLAIM_MAX[t]} stadi${CLAIM_MAX[t] === 1 ? "on" : "a"} beyond the farm`;
  return null;
}
export function claim(g: GameState, wx: number, wy: number) { (hamlet(g).claimed ??= []).push(`w:${wx},${wy}`); }
/** How far the farm has grown: 0 a homestead, 1 a hamlet (a household), 2 a village (4 households, 2 built-up huts, a granary). */
export function polisTier(g: GameState): { tier: number; name: string; need: string[] } {
  const n = hamlet(g).res.length, up = huts(g).filter((p) => (p.lvl ?? 1) >= 2).length, granary = atHome(g, "Granary");
  const need = [n >= 4 ? "" : `4 households (${n} now)`, up >= 2 ? "" : `2 huts built up into houses or workshops (${up} now)`, granary ? "" : "a granary on the farm"].filter(Boolean);
  let tier = n < 1 ? 0 : need.length ? 1 : 2;
  if (hamlet(g).polis && n >= 1) return { tier: 4, name: `the polis of ${hamlet(g).polis!.name}`, need: [] }; // (once named, always a polis)
  if (tier === 2) {
    const a = agora(g), sanct = atHome(g, "Altar", "Temple"), fount = atHome(g, "FountainHouse");
    const need3 = [n >= 6 ? "" : `6 households (${n} now)`, a.ok ? "" : `a working agora (${a.paving} of ${AGORA_PAVING} paving stones in one place${a.stalls ? "" : ", and a market stall"})`, fount ? "" : "a fountain house", sanct ? "" : "an altar or a temple"].filter(Boolean);
    if (!need3.length) tier = 3; else return { tier, name: TIERS[tier], need: need3 };
  }
  return { tier, name: TIERS[tier], need };
}
// ---------------------------------------------------------------- the naming ceremony (milestone 5)
/** The feast the ceremony needs, from the stores: food for everyone, and wine for the libations. */
export const FEAST_FOOD = 30, FEAST_WINE = 6, CEREMONY_RENOWN = 10;
/** What the naming ceremony still waits for (empty: it can be held). George: an agora, a fountain house, a shrine or temple, a route to a citadel. */
export function ceremonyNeeds(g: GameState): string[] {
  const H = hamlet(g), t = polisTier(g);
  if (H.polis) return ["already named"];
  const route = (H.routes ?? []).find((r) => r.kind === "citadel" && r.trips > 0);
  const ren = g.data.renown ?? 0, food = foodTotal(g), wine = storeCount(g, "Wine");
  return [
    t.tier >= 3 ? "" : `to be a town first (${t.need.join(", ")})`,
    route ? "" : "a trade route to a citadel, with at least one trip made",
    ren >= CEREMONY_RENOWN ? "" : `a name known in the country (renown ${ren} of ${CEREMONY_RENOWN})`,
    food >= FEAST_FOOD ? "" : `${FEAST_FOOD} food in the stores for the feast (${food} now)`,
    wine >= FEAST_WINE ? "" : `${FEAST_WINE} wine in the stores for the libations (${wine} now)`,
  ].filter(Boolean);
}
/** Names a patron suggests (and a few that suit any town). */
export const PATRON_NAMES: Record<string, string> = { Zeus: "Diopolis", Hera: "Heraia", Athena: "Athenaia", Apollo: "Apollonia", Artemis: "Artemisia", Aphrodite: "Aphrodisias", Ares: "Areia", Demeter: "Demetrias", Dionysus: "Dionysias", Hephaestus: "Hephaistia", Hermes: "Hermione", Poseidon: "Poseidonia", Hestia: "Hestiaia", Hades: "Ploutonia", Persephone: "Koreia", Hecate: "Hekateia" };
export function nameIdeas(g: GameState, god: string): string[] {
  const me = (g.data.name || "").trim(), mine = me ? `${me.replace(/[aeiouy]+$/i, "")}eia` : "";
  return [PATRON_NAMES[god] ?? `${god}ia`, ...(mine ? [mine] : []), "Kalliste", "Eunomia", "Oinoe"];
}
/** Hold it: the feast taken from the stores, the polis named, its patron and founding day set. */
export function foundPolis(g: GameState, name: string, god: string) {
  const H = hamlet(g);
  takeFood(g, FEAST_FOOD); storeTake(g, "Wine", FEAST_WINE);
  H.polis = { name, god, month: g.data.month, day: g.data.day, year: g.data.year, lastFest: g.data.year };
  for (const r of H.res) r.content = Math.min(10, r.content + 2);
  H.tier = 4;
}
/** The founding festival, each year on the founding day: your people feast, the patron is honored. */
function foundingFest(g: GameState): string | null {
  const P = hamlet(g).polis; if (!P || P.month !== g.data.month || P.day !== g.data.day || P.lastFest === g.data.year) return null;
  P.lastFest = g.data.year;
  for (const r of hamlet(g).res) r.content = Math.min(10, r.content + 2);
  const v = g.addFavor(P.god, 1);
  return `Today is the founding festival of ${P.name}, ${g.data.year - P.year} year${g.data.year - P.year === 1 ? "" : "s"} old: garlands on every door, a procession to ${P.god}, and a feast in the agora. Your people are glad. (${P.god} ${v >= 0 ? "+" : ""}${v})`;
}

/** What a hut costs to build up, into a house or the household's workshop. */
export const BUILD_UP: Record<"house" | "workshop", [string, number][]> = { house: [["Wood", 40], ["Stone", 30], ["Clay", 12]], workshop: [["Wood", 30], ["Stone", 24], ["Clay", 10], ["Copper", 2]] };
/** Goods your people take to market for you (a village's): everything past two of each, into the miller's cart. */
export const MARKET_GOODS = ["Amphora", "Cloth", "Cheese", "Wool", "Milk", "Honey", "Wax", "OliveOil", "Wine"];
export const MARKET_DAYS = 7;
export function marketRun(g: GameState): string[] {
  const out: string[] = [], H = hamlet(g);
  for (const id of MARKET_GOODS) {
    const n = storeCount(g, id) - 2; if (n <= 0) continue;
    storeTake(g, id, n); const ob = g.data.outbox.find((s) => s.id === id && (s.q ?? 1) === 1); if (ob) ob.qty += n; else g.data.outbox.push({ id, qty: n });
    out.push(`${n} ${id === "Amphora" && n > 1 ? "amphorae" : ITEMS[id].name.toLowerCase()}`);
  }
  if (out.length) H.marketDay = g.dayNumber;
  return out;
}

// ---------------------------------------------------------------- the ledger
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
/** Who might come next, and what each kind waits for. */
export function mightCome(g: GameState): string[] {
  return RES_KINDS.map((k) => { const w = wouldCome(g, k); return `${w.ok ? "• ready:" : "•"} a ${RES[k].title}, once there's ${w.want}`; });
}
/** "Your people": the households, the stores, and who might come. */
export function peopleLedger(g: GameState): string {
  const H = hamlet(g), cap = hamletCap(g), hs = huts(g), d = daysOfStores(g), lines: string[] = [];
  const next = RENOWN[renownTier(g) + 1];
  const t = polisTier(g);
  const cn = t.tier === 3 ? ceremonyNeeds(g) : [];
  lines.push(t.tier === 4 ? `${H.polis!.name}, a polis, under ${H.polis!.god}: founded ${H.polis!.year === g.data.year ? "this year" : `in year ${H.polis!.year}`}, its festival on the founding day.` : `Your farm is ${t.name}.${t.tier === 1 ? ` To be a village: ${t.need.join(", ")}.` : t.tier === 2 ? ` To be a town: ${t.need.join(", ")}.` : cn.length ? ` To hold the naming ceremony and found a polis: ${cn.join(", ")}.` : " Everything is ready for the naming ceremony."}`);
  if (H.claimed?.length) lines.push(`Claimed land: ${H.claimed.map((k) => { const sc = g.data.screens[k.slice(2)]; return `${k.slice(2)} (${sc ? ["", "valley", "forest", "farmland", "hills", "marsh", "sea", "coast", "desert", "mountain", "plain", "badlands", "heights"][sc.terrain] : "land"})`; }).join(", ")}.`);
  if (H.routes?.length) lines.push(`Trade routes: ${H.routes.map((r) => `${r.name} (${ITEMS[r.out].name.toLowerCase()} for ${ITEMS[r.back].name.toLowerCase()}, every ${r.every} days; ${r.trips} trip${r.trips === 1 ? "" : "s"}${r.lost ? `, ${r.lost} lost` : ""})`).join("; ")}.`);
  lines.push(`${plural(H.res.length, "household")}, ${plural(hs.length, "hut")}${hs.some((p) => (p.lvl ?? 1) >= 2) ? ` (${hs.filter((p) => p.form === "house").length} built up into houses, ${hs.filter((p) => p.form === "workshop").length} into workshops)` : ""}. Your name draws up to ${cap}${next ? ` (more once you're ${next.name})` : ""}.`);
  if (H.res.length) {
    lines.push("");
    for (const r of H.res) lines.push(`${r.name}, ${RES[r.kind].title}${r.kind === "priestess" && r.god ? ` of ${r.god}` : ""}${r.kin ? ` (+${r.kin})` : ""}: ${contentWord(r.content)} (${Math.round(r.content)}/10). Wishes for ${r.wishKnown ? `${ITEMS[r.wish].name.toLowerCase()}${wishMet(g, r) ? " (had some lately)" : ""}` : "something: ask"}.${r.short ? ` Short ${plural(r.short, "morning")}!` : ""}${householdWords(g, r)}`);
    const food = H.res.reduce((n, r) => n + foodNeed(r), 0), wood = H.res.reduce((n, r) => n + woodNeed(g, r), 0);
    lines.push("", `The storehouse (the chests at home), each day: ${food} food, ${wood} wood.`);
    lines.push(`Food ${foodTotal(g)} (${d.food >= 99 ? "plenty" : `${plural(d.food, "day")}`}), wood ${storeCount(g, "Wood")} (${d.wood >= 99 ? "plenty" : `${plural(d.wood, "day")}`})${H.res.some((r) => r.kind === "potter") ? `, clay ${storeCount(g, "Clay")}` : ""}${H.res.some((r) => r.kind === "shepherd") ? `, fiber ${storeCount(g, "Fiber")}` : ""}.`);
    if (d.food < 3 || d.wood < 3) lines.push("Running low: fill the chests soon.");
  }
  if (H.res.length) lines.push("", DEFENSE_WORDS.fn ? DEFENSE_WORDS.fn(g) : "");
  if (H.res.length < cap) {
    lines.push("", emptyHuts(g).length ? "Who might come to an empty hut:" : "Build a hut at the workbench to make room. Who might come:", ...mightCome(g));
  }
  const gone = H.gone.filter((x) => g.dayNumber - x.day <= 30);
  if (gone.length) lines.push("", `Gone lately: ${gone.map((x) => `${x.name} (${x.why})`).join(", ")}.`);
  return lines.join("\n");
}

// ---------------------------------------------------------------- their own lives (Dec 29, George: over fitting spans of time)
export const YEAR_D = MONTHS.reduce((n, m) => n + m.days, 0);
export const ageYears = (g: GameState, p: { bornDay?: number }) => Math.floor((g.dayNumber - (p.bornDay ?? g.dayNumber - 30 * YEAR_D)) / YEAR_D);
const hook = (k: string) => !!(globalThis as Record<string, unknown>)[k];
const pron = (p: { female: boolean }) => (p.female ? { he: "she", him: "her", his: "her" } : { he: "he", him: "him", his: "his" });
/** A day ill: the chances of mending and of worsening (George: season by season; tended, they nearly always mend). */
export const RES_SICK_CHANCE = 1 / 300, RES_MEND = 0.25, RES_WORSEN = 0.08;
/** A wedding between households, a child to a married household (each a day's chance). */
export const WED_CHANCE = 1 / 600, BABY_CHANCE = 1 / 700;
const SICKNESS = ["a fever", "a bad cough", "the flux", "a fall from a ladder", "a festering cut"];

function makePerson(g: GameState, seed: number, female: boolean, age: "adult" | "child") {
  let s = seed >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const used = new Set(hamlet(g).res.flatMap((x) => [x.name, x.partner?.name ?? "", ...(x.young ?? []).map((y) => y.name)]));
  return makeFolk(r, `hp${seed % 100000}`, age, female, used);
}
/** Someone of a household dies: a partner mourned, or the household goes on under the partner or the eldest, or ends. */
export function dies(g: GameState, r: Resident, p: Resident | Person, why: string, notes: string[]) {
  const H = hamlet(g), { his } = pron(p), P = { name: p.name, title: RES[p.kind].title, ...pron(p) }; // (captured: r may take another's name below)
  g.data.currencies.Pathos = (g.data.currencies.Pathos ?? 0) + 1;
  if (p !== r) { r.partner = undefined; r.content = Math.max(0, r.content - 3); notes.push(`${p.name}, ${poss(r.name)} ${p.female ? "wife" : "husband"}, died in the night: ${why}. ${r.name} sits by the door and won't eat. (+1 Pathos)`); return; }
  const mate = r.partner, eldest = [...(r.young ?? [])].sort((a, b) => a.bornDay - b.bornDay)[0];
  if (mate) {
    Object.assign(r, { name: mate.name, female: mate.female, kind: mate.kind, look: mate.look, extras: mate.extras, bornDay: mate.bornDay, sick: mate.sick, god: mate.god, riteDay: mate.riteDay, partner: undefined, req: undefined });
    r.content = Math.max(0, r.content - 3);
    notes.push(`${P.name} the ${P.title} died in the night: ${why}. The household goes on under ${mate.name}, ${his} ${mate.female ? "wife" : "husband"}. (+1 Pathos)`);
  } else if (eldest && ageYears(g, eldest) >= 14) {
    r.young = r.young!.filter((y) => y !== eldest);
    Object.assign(r, { name: eldest.name, female: eldest.female, look: eldest.look, extras: eldest.extras, bornDay: eldest.bornDay, sick: undefined, req: undefined });
    r.content = Math.max(0, r.content - 3);
    notes.push(`${P.name} the ${P.title} died in the night: ${why}. ${eldest.name}, ${his} ${eldest.female ? "daughter" : "son"}, ${ageYears(g, eldest)}, takes up the household and the trade. (+1 Pathos)`);
  } else if (r.kin > 0) {
    const f = makePerson(g, g.dayNumber * 7 + H.next, Math.random() < 0.5, "adult");
    Object.assign(r, { name: f.name, female: f.female, look: f.look, extras: f.extras, bornDay: g.dayNumber - 40 * YEAR_D, sick: undefined, req: undefined, kin: r.kin - 1 });
    r.content = Math.max(0, r.content - 3);
    notes.push(`${P.name} the ${P.title} died in the night: ${why}. ${f.name}, of the same household, carries on. (+1 Pathos)`);
  } else {
    leave(g, r, "died");
    notes.push(`${P.name} the ${P.title} died in the night: ${why}. ${P.he[0].toUpperCase() + P.he.slice(1)} lived alone, and the hut stands empty. Your people bury ${P.him} by the road. (+1 Pathos)`);
  }
}
/** The households' lives each morning. */
export function livesDawn(g: GameState): string[] {
  const H = hamlet(g), notes: string[] = [], today = g.dayNumber, aion = !!(g as unknown as { slightCap?: unknown }).slightCap;
  const healer = H.res.some((r) => r.kind === "priestess" || r.partner?.kind === "priestess");
  for (const r of [...H.res]) {
    r.bornDay ??= today - (20 + Math.floor(Math.random() * 25)) * YEAR_D; // (households from before Dec 29)
    for (const p of [r, ...(r.partner ? [r.partner] : [])]) {
      if (!H.res.includes(r)) break;
      const age = ageYears(g, p), old = age >= 55 ? 1.5 : 1;
      if (!p.sick) {
        if (hook("RES_SICK") || Math.random() < RES_SICK_CHANCE * (g.month.season === "Winter" ? 2 : 1) * old * (atHome(g, "FountainHouse") ? 0.8 : 1)) {
          p.sick = { since: today, sev: 1, what: SICKNESS[Math.floor(Math.random() * SICKNESS.length)] };
          notes.push(`${p.name}${p === r ? "" : ` (${poss(r.name)} ${p.female ? "wife" : "husband"})`} is laid up with ${p.sick.what}, and can't work. Sitting with ${pron(p).him}, or a healing salve, helps.`);
        }
      } else {
        const sk = p.sick, tended = aion || (sk.tended !== undefined && today - sk.tended <= 1);
        if (Math.random() < RES_MEND + (tended ? 0.2 : 0) + (healer ? 0.1 : 0)) { p.sick = undefined; notes.push(`${p.name} is up and about again.`); }
        else if (hook("RES_WORSE") || Math.random() < RES_WORSEN * (age >= 55 ? 2 : 1) * (tended ? 0.4 : 1)) {
          sk.sev++;
          if (sk.sev >= 4) { dies(g, r, p, sk.what.replace(/^a |^the /, "the "), notes); continue; }
          notes.push(`${p.name} is worse: ${sk.sev >= 3 ? "very ill now. Go and see them." : "the illness has a hold."}`);
        }
      }
      // Old age: from sixty, a little more likely each year to go in the night.
      if (age >= 60 && H.res.includes(r) && (hook("RES_OLD") || Math.random() < (age - 59) * 0.0001)) dies(g, r, p, "of old age, peacefully", notes);
    }
  }
  // A wedding, now and then: two households become one, and a hut stands empty.
  const free = H.res.filter((r) => !r.partner && !r.sick && r.content >= 6 && ageYears(g, r) >= 18 && ageYears(g, r) <= 45);
  if (free.length >= 2 && (hook("RES_WED") || Math.random() < WED_CHANCE * free.length * (free.length - 1) / 2)) {
    const [a, b] = free.sort(() => Math.random() - 0.5);
    const host = (hutOf(g, b)?.form && !hutOf(g, a)?.form) || b.content > a.content ? b : a, guest = host === a ? b : a;
    host.partner = { name: guest.name, female: guest.female, kind: guest.kind, look: guest.look, extras: guest.extras, bornDay: guest.bornDay, god: guest.god, riteDay: guest.riteDay };
    host.kin += guest.kin; host.young = [...(host.young ?? []), ...(guest.young ?? [])]; host.content = Math.min(10, host.content + 2);
    H.res = H.res.filter((x) => x !== guest);
    notes.push(`A wedding: ${guest.name} the ${RES[guest.kind].title} and ${host.name} the ${RES[host.kind].title} were married yesterday, with a torchlit procession to ${poss(host.name)} door, flutes, and too much wine. ${guest.name} has moved in there and keeps ${pron(guest).his} trade; ${pron(guest).his} old hut stands empty.`);
  }
  // Children, to a married household; and the grown ones, wanting huts of their own.
  for (const r of H.res) {
    const ys = (r.young ??= []);
    const youngest = Math.min(...ys.map((y) => ageYears(g, y)), 99);
    if (r.partner && ys.length < 4 && youngest >= 2 && Math.min(ageYears(g, r), ageYears(g, r.partner)) <= 42 && (hook("RES_BABY") || Math.random() < BABY_CHANCE)) {
      const female = Math.random() < 0.5, f = makePerson(g, today * 31 + ys.length + r.came, female, "child");
      ys.push({ name: f.name, female, bornDay: today, look: f.look, extras: f.extras });
      r.content = Math.min(10, r.content + 1);
      notes.push(`A ${female ? "daughter" : "son"}, ${f.name}, has been born to ${r.name} and ${r.partner.name}. The whole village comes by with something.`);
    }
    for (const y of [...ys]) {
      if (ageYears(g, y) < 18) continue;
      const hut = emptyHuts(g)[0]; if (!hut) continue;
      const kind: ResKind = Math.random() < 0.5 ? r.kind : "laborer";
      const nr = settle(g, kind, hut, { name: y.name, female: y.female, look: y.look, extras: y.extras }, `${poss(r.name)} ${y.female ? "daughter" : "son"}`);
      nr.bornDay = y.bornDay; r.young = ys.filter((x) => x !== y);
      notes.push(`${y.name}, ${poss(r.name)} ${y.female ? "daughter" : "son"}, is grown, and has moved into the empty hut: a household of ${y.female ? "her" : "his"} own, and a ${RES[kind].title}.`);
      break;
    }
  }
  return notes;
}

// ---------------------------------------------------------------- what they ask you to build (Dec 29, George: only you build; they ask)
interface Req { id: string; kinds?: ResKind[]; ask: (g: GameState, r: Resident) => string; done: (g: GameState, r: Resident) => boolean; when?: (g: GameState, r: Resident) => boolean }
const nearHut = (g: GameState, r: Resident, ids: string[], n = 1) => { const h = hutOf(g, r); return !!h && g.data.placed.filter((p) => ids.includes(p.id) && p.where === h.where && Math.abs(p.x - h.x) <= 7 && Math.abs(p.y - h.y) <= 6).length >= n; };
export const REQS: Req[] = [
  { id: "bench", ask: () => "a bench by our door, to sit out in the evenings", done: (g, r) => nearHut(g, r, ["Bench"]) },
  { id: "flowers", ask: () => "a flower bed by the hut: something bright to look at", done: (g, r) => nearHut(g, r, ["FlowerBed"]) },
  { id: "herm", ask: () => "a herm at our corner of the farm, for luck", done: (g, r) => nearHut(g, r, ["Herm", "HermesHerm", "MarbleHerm"]) },
  { id: "yard", ask: () => "a paved yard in front of the hut, six squares at least, so the mud stays out", done: (g, r) => nearHut(g, r, ["Paving"], 6) },
  { id: "hive", ask: () => "a beehive near us: honey, and the humming", done: (g, r) => nearHut(g, r, ["Beehive"]) },
  { id: "house", ask: () => "our hut built up into a house: stone walls, and a proper roof", done: (g, r) => hutOf(g, r)?.form === "house", when: (g, r) => !hutOf(g, r)?.form && r.content >= 5 && (!!r.partner || (r.young?.length ?? 0) > 0 || r.kin > 0) },
  { id: "shop", kinds: ["potter", "weaver", "smith"], ask: () => "our hut built up into a workshop, so I can work properly", done: (g, r) => hutOf(g, r)?.form === "workshop", when: (g, r) => !hutOf(g, r)?.form },
  { id: "altar", ask: () => "an altar on the farm, so we can make our offerings", done: (g) => atHome(g, "Altar", "Temple") },
  { id: "fountain", ask: () => "a fountain house: hauling water up from the stream is breaking my back", done: (g) => atHome(g, "FountainHouse"), when: (g) => polisTier(g).tier >= 2 },
  { id: "granary", kinds: ["laborer"], ask: () => "a granary, before the mice get the harvest", done: (g) => atHome(g, "Granary") },
  { id: "trough", kinds: ["shepherd"], ask: () => "a water trough by the pen", done: (g) => atHome(g, "WaterTrough") },
  { id: "stall", kinds: ["trader", "potter", "weaver"], ask: () => "a market stall, to sell what we make", done: (g) => atHome(g, "MarketStall"), when: (g) => polisTier(g).tier >= 2 },
  { id: "temple", kinds: ["priestess"], ask: (_g, r) => `a temple for ${r.god ?? "the god"}: the altar is too small for what's owed`, done: (g) => atHome(g, "Temple"), when: (g) => polisTier(g).tier >= 2 },
  { id: "stoa", ask: () => "a stoa: somewhere in the shade to sit and talk in the heat of the day", done: (g) => atHome(g, "Stoa"), when: (g) => polisTier(g).tier >= 3 },
];
export const reqOf = (r: Resident) => (r.req ? REQS.find((q) => q.id === r.req!.id) : undefined);
/** A request is let go of after this many days unmet. */
export const REQ_DAYS = 24;
export function requestsDawn(g: GameState): string[] {
  const H = hamlet(g), notes: string[] = [], today = g.dayNumber;
  for (const r of H.res) {
    const q = reqOf(r);
    if (q && r.req) {
      if (q.done(g, r)) { r.req = undefined; r.reqDone = today; r.reqNext = today + 12 + Math.floor(Math.random() * 12); r.content = Math.min(10, r.content + 2); notes.push(`${r.name} is delighted: ${q.ask(g, r).replace(/^our |^a |^an /, "the ").split(":")[0].split(",")[0]} is just what ${r.female ? "she" : "he"} wanted.`); }
      else if (today - r.req.since > REQ_DAYS) { r.req = undefined; r.reqNext = today + 10; r.content = Math.max(0, r.content - 1); }
      continue;
    }
    if (r.sick || r.content < 3 || today < (r.reqNext ?? r.came + 4)) continue;
    const open = REQS.filter((x) => (!x.kinds || x.kinds.includes(r.kind)) && (!x.when || x.when(g, r)) && !x.done(g, r));
    if (!open.length) { r.reqNext = today + 15; continue; }
    const pick = (globalThis as { RES_REQ?: string }).RES_REQ ? open.find((x) => x.id === (globalThis as { RES_REQ?: string }).RES_REQ) ?? open[0] : open[Math.floor(Math.random() * open.length)];
    r.req = { id: pick.id, since: today };
    notes.push(`${r.name} has something to ask of you: ${pick.ask(g, r)}. (Only you can build it. Talk to ${r.female ? "her" : "him"}.)`);
  }
  return notes;
}
/** The household in words (the ledger): age, a husband or wife, children, illness, a request. */
export function householdWords(g: GameState, r: Resident): string {
  const bits: string[] = [];
  bits.push(`${ageYears(g, r)}`);
  if (r.partner) bits.push(`married to ${r.partner.name} (${RES[r.partner.kind].title})`);
  if (r.young?.length) bits.push(`${r.young.length === 1 ? "a child" : `${r.young.length} children`} (${r.young.map((y) => `${y.name} ${ageYears(g, y)}`).join(", ")})`);
  const ill = [r, r.partner].filter((p) => p?.sick).map((p) => `${p!.name} ill`); if (ill.length) bits.push(ill.join(", "));
  const q = reqOf(r); if (q) bits.push(`asks for ${q.ask(g, r).split(":")[0].split(",")[0]}`);
  return ` [${bits.join("; ")}]`;
}
/** (Dec 29) The defense line in the ledger, set by threats.ts (it imports this module, so it registers itself). */
export const DEFENSE_WORDS: { fn?: (g: GameState) => string } = {};
