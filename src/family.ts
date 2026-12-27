/**
 * Growing up at home: a life begun as a child or a youth lives with its mother and father, who set the
 * day's chore (the game's basics, a little at a time: a tutorial that is also a childhood), keep a curfew,
 * and trust you more or less for how you keep to both. An Apprentice works for a master of their training.
 * Years pass, and you grow into the next Life Stage: more Aretai to place, your training coming in, the
 * tools of a bigger child. By the time you are a Young Adult your parents are old, and keep the house.
 */
import { ITEMS, CROPS, seedId } from "./data";
import { LIFE_STAGES, TRAININGS, trainingShare } from "./creation";
import type { GameState } from "./state";

export type ParentId = "mother" | "father";
export interface Parent { id: ParentId; name: string; female: boolean; look: { tunic: string; hair: string; skin: string }; extras: { beard?: boolean; long?: boolean; veil?: string } }
export interface ChoreRec { id: string; from: string; day: number; base: number; arg?: string; told?: boolean }
export interface FamilyRec {
  parents: Parent[];
  /** How far they trust you, 0–10. */
  trust: number;
  chore: ChoreRec | null;
  done: number; missed: number;
  /** Days: when you were last out past curfew, and when you were scolded for it. */
  late: number; scolded: number;
  /** The day you're kept on the farm, and whether you went off anyway. */
  grounded: number; defied: number;
  storyDay: number; helpDay: number; allowanceDay: number;
  /** Your parents have grown old, and keep the house (you are a Young Adult or older). */
  elder: boolean;
  /** Villagers' one-time kindnesses to a child, by villager id → the season's number. */
  kind: Record<string, number>;
}
export const newFamily = (parents: Parent[]): FamilyRec => ({ parents, trust: 5, chore: null, done: 0, missed: 0, late: -1, scolded: -1, grounded: -99, defied: -99, storyDay: -1, helpDay: -1, allowanceDay: -1, elder: false, kind: {} });

/** Is this life still under its parents' roof and rules? (Child to Apprentice.) */
export const underRoof = (G: GameState) => !!G.data.family && !G.data.family.elder && G.data.lifeStage <= 3;
/** How late you may stay out, in hours past nightfall (Infinity: no curfew). */
export const curfewAfterDark = (stage: number) => stage === 0 ? 0 : stage === 1 ? 1.5 : stage === 2 ? 3 : Infinity;

/** Who sets an Apprentice's work, by training: a villager's id, or "father"/"mother". */
export const MASTER: Record<string, string> = {
  Acting: "eudora", Hunting: "father", Farming: "mother", Crafting: "lykos", Marketplace: "theron", Scrolls: "myrrhine",
  Politics: "theron", Nature: "myrrhine", Temple: "myrrhine", Athletics: "father", Warfare: "father", Rulership: "theron",
};

export interface ChoreDef {
  id: string; title: string;
  /** Which Life Stages are given it (0 Child, 1 Youth, 2 Adolescent, 3 Apprentice). */
  stages: number[];
  /** Who asks: a parent, either, or (Apprentice) the master, for these trainings. */
  from: ParentId | "either" | "master"; train?: string[];
  /** In the asker's voice. {v} is a villager's name, filled in when asked. */
  ask: string;
  /** Plainly, how it's done: the tutorial. */
  how: string;
  deed?: { note: string; n: number; what: string };
  bring?: [string, number][];
  /** Can it be asked today? */
  when?: (G: GameState) => boolean;
  /** Given to you along with the asking (seeds to sow). */
  hand?: (G: GameState) => [string, number][];
}
const VILL = ["theron", "eudora", "lykos", "myrrhine"];
const VNAME: Record<string, string> = { theron: "Theron the miller", eudora: "Eudora at the inn", lykos: "Lykos the smith", myrrhine: "Myrrhine the priestess" };
const inSeason = (G: GameState) => Object.values(CROPS).filter((c) => c.seasons.includes(G.month.season));

export const CHORES: ChoreDef[] = [
  // A child's work: small, close to home, and each of them one of the farm's basics.
  { id: "water", title: "Water the rows", stages: [0, 1], from: "mother", ask: "Fetch water from the well and give the rows a drink, there's a dear.",
    how: "Hold the water jar (its number key) and press Space at the well to fill it, then Space on tilled soil to water it.", deed: { note: "water", n: 3, what: "squares watered" } },
  { id: "fodder", title: "Feed the goats", stages: [0, 1], from: "father", ask: "The goats are bawling. Cut them some fodder and fork it into the manger.",
    how: "Hold the sickle and press Space on brush or long grass for fiber, then E at the manger by the pen.", deed: { note: "manger", n: 1, what: "manger filled" } },
  { id: "trough", title: "Fill the trough", stages: [0], from: "father", ask: "And the trough wants water. Carry it from the well.",
    how: "Fill the water jar at the well (Space), then E at the trough by the pen.", deed: { note: "trough", n: 1, what: "trough filled" } },
  { id: "pet", title: "Good morning to the goats", stages: [0], from: "mother", ask: "Go and say good morning to the goats. They give more milk when they're loved.",
    how: "Walk up to a goat and press E to pet it.", deed: { note: "pet", n: 2, what: "goats petted" } },
  { id: "flowers", title: "Flowers for the shrine", stages: [0], from: "mother", ask: "Pick me some flowers for the household shrine, would you?",
    how: "Wildflowers grow in the rough ground round the farm: walk up to them and press E, or cut them with the sickle.", bring: [["Flowers", 2]] },
  { id: "offer", title: "Something for the gods", stages: [0, 1], from: "mother", ask: "Leave a little something on the altar for the gods today. Not much: they know you're small.",
    how: "Hold food or flowers, walk up to the altar and press E to offer it.", deed: { note: "offer", n: 1, what: "offerings made" } },
  { id: "look", title: "Learn a plant", stages: [0], from: "father", ask: "A farmer knows every weed by name. Go and look closely at something growing, and tell me what it is.",
    how: "Point at a plant or creature with the mouse and press Q to study it. What you learn goes in the lore book (K).", deed: { note: "study", n: 1, what: "things studied" } },
  { id: "till", title: "Break the ground", stages: [0, 1], from: "father", ask: "Take the hoe and break some ground for me. Three squares, straight as you can.",
    how: "Hold the hoe and press Space on bare earth to till it.", deed: { note: "till", n: 3, what: "squares tilled" } },
  { id: "sow", title: "Sow the seed", stages: [0, 1], from: "father", ask: "Here's seed. Put it in the ground, one to a square, and water it after.",
    how: "Hold the seed packet and press Space on tilled soil to sow, then water it with the jar.", deed: { note: "sow", n: 2, what: "seeds sown" },
    when: (G) => inSeason(G).length > 0, hand: (G) => { const c = inSeason(G)[0]; return [[seedId(c.id), 2]]; } },
  { id: "message", title: "A message for the village", stages: [0, 1, 2], from: "either", ask: "Run down to the village and give {v} my greetings. And come straight back!",
    how: "The village is south of the farm, down the road. Find {v} and press E to talk, then chat a while.", deed: { note: "chat:{arg}", n: 1, what: "message given" } },
  { id: "honey", title: "Rob the bees", stages: [0, 1], from: "mother", ask: "The bees have filled their comb. Bring me honey, and mind they don't sting.",
    how: "Press E at the hive (east of the house) by day. In Demeter's hour the bees stay calm.", bring: [["Honey", 1]] },
  // A youth's: real work, farther afield.
  { id: "milk", title: "Milk a goat", stages: [1, 2], from: "mother", ask: "We'll want milk for the table. Milk one of the goats for me.",
    how: "A goat that ate and drank last night can be milked: press E on her after petting.", bring: [["Milk", 1]] },
  { id: "wood", title: "Firewood", stages: [1, 2], from: "father", ask: "The woodpile's low. Take the axe and bring me wood.",
    how: "Hold the axe and press Space on a sapling or tree until it falls; the wood comes to your pack.", bring: [["Wood", 4]] },
  { id: "stone", title: "Stones from the field", stages: [1, 2], from: "father", ask: "There are stones in the far field that'll break a plough. Break them up and bring them.",
    how: "Hold the mattock and press Space on a stone or rock.", bring: [["Stone", 4]] },
  { id: "cook", title: "Supper", stages: [1, 2], from: "mother", ask: "My hands are full: you make supper tonight. Anything hot.",
    how: "At the hearth in the house, press E to cook: put food in the pot, or make plain fare.", deed: { note: "cook", n: 1, what: "meals cooked" } },
  { id: "fish", title: "Fish for supper", stages: [2], from: "father", ask: "Take the rod down to the water and see if anything's biting.",
    how: "Hold the rod at the water's edge and press Space to cast; Space again when the float dips.", deed: { note: "fish", n: 1, what: "fish caught" }, when: (G) => G.count("rod") > 0 },
  { id: "hare", title: "A hare for the pot", stages: [2], from: "father", ask: "You're old enough for the bow now. Bring a hare home for the pot.",
    how: "Hold the bow, hold Space to aim and click where to shoot. Hares are quick: lead them.", deed: { note: "kill:hare", n: 1, what: "hares taken" }, when: (G) => G.count("bow") > 0 },
  { id: "pray", title: "Prayers", stages: [1, 2], from: "mother", ask: "Say your prayers at the altar today. The gods like to hear from the young.",
    how: "Press E at the altar and choose to pray.", deed: { note: "pray", n: 1, what: "prayers said" } },
  { id: "roam", title: "See the country", stages: [2], from: "father", ask: "You should know the land around us. Go and see a stretch of it you haven't, and come home by dark.",
    how: "Leave the farm by any gate and walk into a stretch of country you've never seen.", deed: { note: "explore", n: 1, what: "new places seen" } },
  { id: "make", title: "Something made", stages: [2], from: "father", ask: "Make something useful with your hands today. Anything at all.",
    how: "Press C to see what you can make, and click a recipe you have the things for.", deed: { note: "craft", n: 1, what: "things made" } },
  // An apprentice's: the master's work, in the trade they are learning.
  { id: "m_craft", title: "Work at the bench", stages: [3], from: "master", train: ["Crafting"], ask: "Make me two things at the bench, and make them well.",
    how: "Press C to craft.", deed: { note: "craft", n: 2, what: "things made" } },
  { id: "m_ore", title: "Stone for the forge", stages: [3], from: "master", train: ["Crafting"], ask: "The forge eats stone for its walls. Bring me six.",
    how: "Break stones and rocks with the mattock.", bring: [["Stone", 6]] },
  { id: "m_field", title: "The master's field", stages: [3], from: "master", train: ["Farming"], ask: "Six squares broken, and sown if the season allows.",
    how: "Hoe (Space on bare earth), then seed (Space on tilled soil).", deed: { note: "till", n: 6, what: "squares tilled" } },
  { id: "m_water", title: "Watering", stages: [3], from: "master", train: ["Farming"], ask: "Water eight squares today. A field is mostly carrying water.",
    how: "The jar at the well, then Space on tilled soil.", deed: { note: "water", n: 8, what: "squares watered" } },
  { id: "m_hunt", title: "The hunt", stages: [3], from: "master", train: ["Hunting", "Warfare"], ask: "Bring down two hares. A hunter who can't feed his house is no hunter.",
    how: "The bow: hold Space to aim, click to shoot.", deed: { note: "kill:hare", n: 2, what: "hares taken" } },
  { id: "m_hide", title: "A hide", stages: [3], from: "master", train: ["Hunting"], ask: "Bring me a hide. Deer if you can.",
    how: "Hunt a deer or boar and skin it where it falls.", bring: [["Hide", 1]] },
  { id: "m_wolf", title: "Blooded", stages: [3], from: "master", train: ["Warfare"], ask: "A wolf has been at the flocks. Kill it, or any wolf, and you'll have earned your spear.",
    how: "Wolves hunt the hills and woods. Close in with the spear (Space) and step aside when they wind up.", deed: { note: "kill:wolf", n: 1, what: "wolves killed" } },
  { id: "m_run", title: "Roadwork", stages: [3], from: "master", train: ["Athletics"], ask: "Run the country: two stretches you've not seen, there and back before dark.",
    how: "Tap Shift to run. Leave by any gate.", deed: { note: "explore", n: 2, what: "new places seen" } },
  { id: "m_goods", title: "Goods to sell", stages: [3], from: "master", train: ["Marketplace", "Politics", "Rulership"], ask: "Bring me goods to sell on: eight bundles of fiber.",
    how: "Cut brush and grass with the sickle.", bring: [["Fiber", 8]] },
  { id: "m_neighbor", title: "A neighbor's need", stages: [3], from: "master", train: ["Politics", "Rulership", "Marketplace"], ask: "Someone in the village needs something. Find out who, and see to it.",
    how: "Villagers sometimes ask a favor when you chat: do what they ask (your journal, J, keeps their requests).", deed: { note: "request", n: 1, what: "favors done" } },
  { id: "m_study", title: "Learning", stages: [3], from: "master", train: ["Scrolls", "Nature"], ask: "Go and learn three things you didn't know: plants, beasts, the signs.",
    how: "Point at anything and press Q to study it.", deed: { note: "study", n: 3, what: "things studied" } },
  { id: "m_omen", title: "The signs", stages: [3], from: "master", train: ["Nature", "Temple"], ask: "Watch the birds and the sky, and bring me an omen.",
    how: "Omens show themselves outdoors now and then: a bird, a sound, a flash. Your Ourania notices them.", deed: { note: "omen", n: 1, what: "omens seen" } },
  { id: "m_offer", title: "The god's due", stages: [3], from: "master", train: ["Temple"], ask: "Two offerings today, at any altar, and a prayer.",
    how: "Hold food or flowers and press E at an altar.", deed: { note: "offer", n: 2, what: "offerings made" } },
  { id: "m_song", title: "Practice", stages: [3], from: "master", train: ["Acting"], ask: "Sing something for the guests tonight. Practice first.",
    how: "Hold V to sing, and play the number keys.", deed: { note: "song", n: 1, what: "songs sung" } },
  { id: "m_guests", title: "The guests", stages: [3], from: "master", train: ["Acting"], ask: "Talk with the folk in the village today. Learn what makes them laugh.",
    how: "Press E on villagers and chat.", deed: { note: "chat:theron", n: 1, what: "Theron talked with" } },
];
export const choreDef = (id: string) => CHORES.find((c) => c.id === id);

/** A parent, or the master, by id. */
export function giverName(G: GameState, from: string): string {
  const p = G.data.family?.parents.find((x) => x.id === from);
  return p ? (p.female ? "your mother" : "your father") : VNAME[from] ? VNAME[from].split(" ")[0] : from;
}
const fill = (s: string, arg?: string) => s.replace(/\{v\}/g, arg ? VNAME[arg] ?? arg : "").replace(/\{arg\}/g, arg ?? "");
export const choreAsk = (c: ChoreRec) => fill(choreDef(c.id)?.ask ?? "", c.arg);
export const choreHow = (c: ChoreRec) => fill(choreDef(c.id)?.how ?? "", c.arg);
export const choreNote = (c: ChoreRec) => fill(choreDef(c.id)?.deed?.note ?? "", c.arg);

/** Done yet, and how far along. */
export function choreProgress(G: GameState, c: ChoreRec): [boolean, string] {
  const d = choreDef(c.id); if (!d) return [true, ""];
  if (d.bring) return [d.bring.every(([id, n]) => G.count(id) >= n), d.bring.map(([id, n]) => `${Math.min(G.count(id), n)} of ${n} ${ITEMS[id]?.name.toLowerCase() ?? id}`).join(", ")];
  const got = (G.data.tir.ev[choreNote(c)] ?? 0) - c.base, n = d.deed!.n;
  return [got >= n, `${d.deed!.what}: ${Math.min(got, n)} of ${n}`];
}

/** The day's chore, set at dawn (market day is a holiday; an adolescent's and an apprentice's work comes every other day). */
export function setChore(G: GameState): string {
  const f = G.data.family!; const st = G.data.lifeStage, day = G.dayNumber;
  if (day % 7 === 3) return `It's market day: your parents are off to the agora, and there are no chores today.`;
  if (st >= 2 && day % 2) return st === 3 ? "No work from your master today: the day is yours." : "No chores today: the day is yours.";
  const train = G.data.birth?.training ?? "";
  const pool = CHORES.filter((c) => c.stages.includes(st) && (c.from !== "master" || c.train?.includes(train)) && (!c.when || c.when(G)) && c.id !== f.chore?.id);
  if (!pool.length) return "";
  const d = pool[(day * 7 + f.done * 3) % pool.length];
  const from = d.from === "master" ? MASTER[train] ?? "father" : d.from === "either" ? (day % 2 ? "mother" : "father") : d.from;
  const arg = d.id === "message" ? VILL[day % VILL.length] : undefined;
  const rec: ChoreRec = { id: d.id, from, day, base: 0, arg };
  rec.base = G.data.tir.ev[choreNote(rec)] ?? 0;
  f.chore = rec;
  const hand = d.hand?.(G) ?? []; for (const [id, n] of hand) G.addOrDrop(id, n);
  const who = giverName(G, from), Who = who[0].toUpperCase() + who.slice(1);
  return `${Who} has a chore for you: ${d.title.toLowerCase()}.${hand.length ? ` (${hand.map(([id, n]) => `${n} ${ITEMS[id]?.name.toLowerCase()}`).join(", ")} given you.)` : ""} Talk to ${from === "mother" || from === "father" ? (from === "mother" ? "her" : "him") : who} for how.`;
}

/** Report a chore done: what it takes, the thanks, the reward. */
export function finishChore(G: GameState): string {
  const f = G.data.family!, c = f.chore!, d = choreDef(c.id)!;
  if (d.bring) for (const [id, n] of d.bring) G.removeItem(id, n);
  f.chore = null; f.done++; f.trust = Math.min(10, f.trust + 1);
  const st = G.data.lifeStage, gifts: string[] = [];
  const silver = st === 0 ? (f.done % 3 === 0 ? 1 : 0) : st <= 2 ? 1 + (f.done % 2) : 3;
  if (silver) { G.data.silver += silver; gifts.push(`${silver} silver`); }
  if (st <= 1 && f.done % 4 === 0) { G.addOrDrop("Figs", 2); gifts.push("2 figs"); }
  if (f.done % 10 === 0) { G.data.silver += 5; gifts.push(`5 silver more: ten chores done`); }
  return `${gifts.length ? `(${gifts.join(", ")}; ` : "("}trust ${f.trust}/10)`;
}

/**
 * At dawn: a chore left undone, a night spent away, the day's chore, a weekly allowance for a trusted child,
 * a day kept home for a mistrusted one. Returns the morning's notes.
 */
export function familyDawn(G: GameState, sleptAt: string): string[] {
  const f = G.data.family; if (!f) return [];
  const notes: string[] = [];
  const mum = f.parents.find((p) => p.female), dad = f.parents.find((p) => !p.female);
  if (f.elder) {
    if (mum) notes.push(`${mum.name} has barley porridge warm on the hearth for you. (Energy +10)`);
    G.addFatigue(-10);
    return notes;
  }
  if (G.data.lifeStage > 3) return notes;
  if (f.chore && f.chore.day < G.dayNumber) {
    const who = giverName(G, f.chore.from), title = choreDef(f.chore.id)?.title.toLowerCase() ?? "a chore";
    f.trust = Math.max(0, f.trust - 1); f.missed++;
    notes.push(`${who[0].toUpperCase() + who.slice(1)} is cross: yesterday's chore (${title}) went undone. (Trust ${f.trust}/10)`);
    f.chore = null;
  }
  if (sleptAt !== "House" && sleptAt !== "Farm" && curfewAfterDark(G.data.lifeStage) < Infinity) {
    f.trust = Math.max(0, f.trust - (G.data.lifeStage === 2 ? 1 : 2)); f.scolded = G.dayNumber;
    notes.push(`You didn't come home last night. ${mum?.name ?? "Your mother"} didn't sleep for worry, and ${dad?.name ?? "your father"} was out with a torch till dawn. (Trust ${f.trust}/10)`);
  }
  if (f.trust <= 2 && f.grounded !== G.dayNumber) { f.grounded = G.dayNumber; notes.push(`You're to stay on the farm today: your parents don't trust you off it. (You can go anyway, but they'll know.)`); }
  if (f.trust >= 7 && G.dayNumber % 7 === 3 && f.allowanceDay !== G.dayNumber) {
    f.allowanceDay = G.dayNumber; const n = G.data.lifeStage === 0 ? 2 : 5; G.data.silver += n;
    notes.push(`For being so good this week, your father presses ${n} silver into your hand for the market.`);
  }
  const c = setChore(G); if (c) notes.push(c);
  return notes;
}

/**
 * The years go by: at each new year, are you old enough for the next Life Stage? Growing up gives the
 * difference in Aretai points to place (G.data.growth), brings in more of your training, puts bigger
 * tools in your hands, and makes Young Adults of children whose parents are now old.
 */
export function growUp(G: GameState): string[] {
  const d = G.data, notes: string[] = [];
  const target = Math.min(11, Math.max(0, Math.floor((G.age - 1) / 6)));
  while (d.lifeStage < target) {
    const from = d.lifeStage, to = from + 1, a = LIFE_STAGES[from], b = LIFE_STAGES[to];
    d.lifeStage = to;
    const more = Math.max(0, b.aretaiPoints - a.aretaiPoints);
    d.growth = (d.growth ?? 0) + more;
    const tr = TRAININGS.find((t) => t.name === d.birth?.training), gained: string[] = [];
    for (const [k, n] of Object.entries(tr?.aretai ?? {})) {
      const add = trainingShare(to, n) - trainingShare(from, n);
      if (add > 0) { d.aretai[k] = Math.min(12, (d.aretai[k] ?? 3) + add); gained.push(`+${add} ${k}`); }
    }
    notes.push(`You are ${G.age} now, and no longer ${aOrAn(a.name)}: you are ${aOrAn(b.name)}. ${b.gift} watches over you.${more ? ` (${more} Aretai points to place: you'll be asked when you're next at home.)` : ""}${gained.length ? ` Your training comes in: ${gained.join(", ")}.` : ""}`);
    const fam = d.family;
    const give = (list: [string, number][], why: string) => { const got = list.filter(([id]) => !G.count(id)); for (const [id, n] of got) G.addOrDrop(id, n); if (got.length) notes.push(`${why} ${got.map(([id, n]) => `${n > 1 ? `${n} ` : "a "}${ITEMS[id]?.name.toLowerCase() ?? id}`).join(", ")}.`); };
    if (to === 1) give([["axe", 1], ["mattock", 1]], fam ? "Your father decides you're big enough for real tools:" : "You're big enough for real tools now:");
    if (to === 2) give([["bow", 1], ["Arrow", 12], ["spear", 1]], fam ? "Your father gives you his old bow and a spear of your own:" : "You take up the bow and the spear:");
    if (fam && !fam.elder && to >= 4) {
      fam.elder = true; fam.chore = null;
      const [p, q] = fam.parents;
      G.moved(2, "your parents grown old", true);
      notes.push(`${p?.name ?? "Your mother"} and ${q?.name ?? "your father"} are old now. The work of the farm is yours, and they keep the house: they'll stay at home from now on.`);
    }
  }
  return notes;
}
const aOrAn = (n: string) => `${/^[AEIOU]/.test(n) ? "an" : "a"} ${n}`;
