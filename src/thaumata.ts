/**
 * Natural Thaumatai (Core Rules, Step 8): the remarkable qualities of heroic souls. Not quite supernatural, but the
 * stuff legends are made of. Four under each Arete here (the rules have twelve; these are the ones that stay human
 * and have something to do in the game). Every one is called on (Z): each use costs 1 Hubris, and it must rest
 * until two dawns or dusks have passed. Most hold for some hours; some are a single feat; some wait for their moment.
 *
 * You begin with one, from one of your two highest Aretai. Another costs 12 Ambrosia, at most one per Element.
 */
import type { GameState } from "./state";

let G!: GameState;
export const bindThaum = (g: GameState) => { G = g; };

export type ThaumKind = "hours" | "feat" | "charge";
export interface ThaumDef {
  id: string; name: string; arete: string;
  does: string;
  kind: ThaumKind;
  /** For "hours": how long it holds. For "charge": how many times (a charge also ends at its hours, if given). */
  hours?: number; charges?: number;
}
const T = (id: string, name: string, arete: string, kind: ThaumKind, does: string, hours?: number, charges?: number): ThaumDef => ({ id, name, arete, kind, does, hours, charges });

export const THAUMATA: ThaumDef[] = [
  // Phoenix
  T("smile", "Irresistible Smile", "Phoenix", "feat", "A hostile band of people near you lowers its weapons and lets you be: brigands go their way, a wary household forgets it was wary."),
  T("presence", "Unforgettable Presence", "Phoenix", "hours", "For some hours, every deed counts as witnessed, and every chat and gift warms.", 6),
  T("empathy", "Empathic Precision", "Phoenix", "hours", "For some hours you read people: what each villager likes, what a buyer will truly pay (a tenth more), whether a band are robbers or cutthroats.", 6),
  T("performance", "Captivating Performance", "Phoenix", "feat", "In the village (or on a festival day), a song or tale draws a crowd: silver, Kleos, and every villager warms to you."),
  // Kardia
  T("endurance", "Inexhaustible Endurance", "Kardia", "hours", "For most of a day, walking country and swimming cost you nothing: no Energy for the stadia, no breath for the strokes.", 8),
  T("iron", "Iron Constitution", "Kardia", "hours", "You throw off venom and sickness: your Vitality comes back by a quarter, and for some hours bites and stings don't poison you.", 8),
  T("recovery", "Legendary Recovery", "Kardia", "charge", "Your next sleep, however rough, restores all your Vitality and Energy.", undefined, 1),
  T("leap", "Mighty Leap", "Kardia", "feat", "A leap across deep water ahead of you (up to five strides); with none ahead, for a minute any drop you jump down won't hurt you."),
  // Oikos
  T("kinship", "Universal Kinship", "Oikos", "hours", "For some hours strangers treat you as kin: huts and farms host and feed you again, travelers share their food.", 6),
  T("nourish", "Nourishing Presence", "Oikos", "hours", "For some hours what you cook makes twice as much, and every dish you eat refills your Essences a little.", 6),
  T("haven", "Healing Haven", "Oikos", "hours", "For three nights your home heals: you wake with more Vitality, and the flock is content.", 72),
  T("peace", "Peacemaker's Touch", "Oikos", "feat", "Feuds end: any wariness folk hold against you is forgiven, a quarrel on the road settles, rutting rams part."),
  // Techne
  T("rapid", "Rapid Fabrication", "Techne", "hours", "For some hours crafting costs you no Essence or Energy, and a day's work on a wonder counts as two.", 6),
  T("waste", "Waste Nothing", "Techne", "hours", "For some hours every recipe takes half its materials.", 6),
  T("legacy", "Master's Legacy", "Techne", "charge", "The next thing you make is an excellent piece.", undefined, 1),
  T("structural", "Structural Intuition", "Techne", "hours", "For some hours you see where to strike: stone, ore, crags and trees give way to a single blow.", 6),
  // Metis
  T("invisible", "Invisible Presence", "Metis", "hours", "For some hours, creeping, you go unseen by folk and beasts unless right beside them.", 4),
  T("opportunity", "Opportunity Sense", "Metis", "feat", "Everything hidden here shows itself: creatures in cover, lost things, a glint of something worth having."),
  T("mercantile", "Mercantile Instinct", "Metis", "hours", "For some hours you trade at the best price anyone would give: a third more for what you sell, a sixth off what you buy.", 6),
  T("escape", "Escape Artist", "Metis", "feat", "Everything after you loses you at once: beasts break off, brigands give up the chase."),
  // Gnosis
  T("deduction", "Deductive Cascade", "Gnosis", "hours", "For some hours every study succeeds.", 6),
  T("diagnosis", "Diagnostic Touch", "Gnosis", "hours", "For some hours your healer's kit heals twice as much, and bites don't poison you.", 8),
  T("analysis", "Analytical Sight", "Gnosis", "hours", "You read three days of weather, and for some hours tracks and trails show themselves to you.", 6),
  T("scholar", "Universal Scholar", "Gnosis", "hours", "For some hours anyone who could teach you something does, as if you were an old friend: no need to earn it first.", 6),
  // Logos
  T("rhetoric", "Perfect Rhetoric", "Logos", "hours", "For some hours every Logos check succeeds: talking past brigands (even cutthroats), telling tales, listening.", 6),
  T("question", "Question Mastery", "Logos", "charge", "The next person you talk with tells you what they know: something learned, and a recipe if they have one.", 24, 1),
  T("contract", "Living Contract", "Logos", "charge", "The next buyer you trade with is bound to you: they pay a third more for your goods for a month.", 24, 1),
  T("memorable", "Memorable Words", "Logos", "charge", "Your next telling at the inn is remembered: twice the Kleos, and the whole village warms to you.", undefined, 1),
  // Ourania
  T("genius", "Battlefield Genius", "Ourania", "feat", "For a few breaths the world slows to half its pace around you: every wind-up and lunge comes slow."),
  T("farsight", "Far-Sighted", "Ourania", "hours", "For some hours nothing hides from you in cover, and your arrows don't spread with distance.", 6),
  T("prophet", "Weather Prophet", "Ourania", "feat", "You read the sky and the wind and know the week's weather."),
  T("navigation", "Celestial Navigation", "Ourania", "hours", "For some hours your map shows the way to every place anyone has told of: Delphi, the giant, the Gorgon, the Hydra, Crete, the nearest citadel.", 6),
  // Pneuma
  T("receptivity", "Divine Receptivity", "Pneuma", "feat", "Today's omen is read for you, its meaning plain, and you know what the gods are asking of you."),
  T("tongue", "Sacred Tongue", "Pneuma", "charge", "Your next rite is spoken without a fault: every check of it succeeds.", undefined, 1),
  T("spirits", "Spirit Speech", "Pneuma", "hours", "Until dawn, the restless dead don't attack you, and shades will speak with you.", 10),
  T("resonance", "Divine Resonance", "Pneuma", "hours", "For some hours your prayers and offerings, and all favor won, count double.", 6),
  // Aiolos
  T("phantom", "Phantom Speed", "Aiolos", "feat", "For a little while you run faster than anything can follow, and running costs no Air."),
  T("balance", "Perfect Balance", "Aiolos", "hours", "For some hours mud, marsh, shallows, brush and slopes don't slow you, and drops don't hurt you.", 6),
  T("reflex", "Instantaneous Reflex", "Aiolos", "charge", "The next three blows or arrows aimed at you miss.", 8, 3),
  T("current", "Current Rider", "Aiolos", "hours", "For some hours you swim at a run, without spending breath.", 6),
  // Thymos
  T("fearless", "Fearless Heart", "Thymos", "hours", "For some hours fear has no hold on you: every stand-your-ground check succeeds, and the dead and the night-walkers can't unman you.", 6),
  T("slayer", "Monster Slayer", "Thymos", "hours", "For some hours your blows against monsters always land, and strike harder.", 6),
  T("laststand", "Last Stand", "Thymos", "charge", "The next time you would be struck down (before the day is out), you stay on your feet, furious.", 18, 1),
  T("momentum", "Momentum of Glory", "Thymos", "charge", "In your next fight each blow that lands makes the next surer, up to +5.", 6, 1),
  // Kratos
  T("thunder", "Voice of Thunder", "Kratos", "feat", "A war cry: every beast in earshot bolts, and brigands may break and run."),
  T("command", "Commanding Presence", "Kratos", "feat", "An order: brigands near you throw down their purse and go; your hound and beasts come to heel."),
  T("breaking", "Breaking Point", "Kratos", "hours", "For some hours any rock, crag, boulder or tree breaks to a single blow.", 6),
  T("burden", "Burden Bearer", "Kratos", "hours", "For some hours you carry double: ten more places in your pack (what won't fit when it ends is set down).", 6),
];
export const TH: Record<string, ThaumDef> = Object.fromEntries(THAUMATA.map((t) => [t.id, t]));
export const ELEMENT_ARETAI: Record<string, string[]> = {
  Earth: ["Kardia", "Oikos", "Techne"], Water: ["Metis", "Gnosis", "Logos"], Air: ["Ourania", "Pneuma", "Aiolos"], Fire: ["Thymos", "Kratos", "Phoenix"],
};
export const elementOf = (arete: string) => Object.keys(ELEMENT_ARETAI).find((e) => ELEMENT_ARETAI[e].includes(arete))!;
export const THAUM_COST = 12;

export interface ThaumData {
  known: string[];
  /** When each may be called on again (absolute hours). */
  ready: Record<string, number>;
  /** What is running: until (absolute hours), charges left. */
  on: Record<string, { until: number; n?: number }>;
  /** A Living Contract: the buyer and the last day it binds. */
  contract?: { buyer: string; until: number };
  /** Burden Bearer: the extra places added. */
  burden?: number;
  /** Momentum: blows landed in the fight. */
  streak?: number;
}
export const newThaum = (): ThaumData => ({ known: [], ready: {}, on: {} });
const D = () => (G.data.thaum ??= newThaum());

/** Is it running now (hours not past, charges left)? */
export function th(id: string): boolean {
  const o = G.data.thaum?.on[id]; if (!o) return false;
  if (o.until < G.absHour || (o.n !== undefined && o.n <= 0)) { delete G.data.thaum!.on[id]; return false; }
  return true;
}
/** Spend one charge of a waiting Thaumata; true if it was there to spend. */
export function thUse(id: string): boolean {
  if (!th(id)) return false;
  const o = D().on[id]; if (o.n !== undefined) { o.n--; if (o.n <= 0) delete D().on[id]; } else delete D().on[id];
  return true;
}
/** The second dawn or dusk after now: when a Thaumata called on now is ready again. */
export function restUntil(): number {
  const day = G.dayNumber, c = G.data.clock, dusk = G.daylight;
  return c < dusk ? (day + 1) * 24 : (day + 1) * 24 + dusk;
}
export const isReady = (id: string) => (D().ready[id] ?? -1) <= G.absHour;
/** Start one: Hubris and the rest are the caller's (callThaum in main). */
export function startThaum(id: string) {
  const d = TH[id], x = D();
  x.ready[id] = restUntil();
  if (d.kind === "hours") x.on[id] = { until: G.absHour + (d.hours ?? 6) };
  if (d.kind === "charge") x.on[id] = { until: d.hours ? G.absHour + d.hours : G.absHour + 24 * 30, n: d.charges ?? 1 };
}
/** Hours (game) left on a running one, for the words. */
export const hoursLeft = (id: string) => Math.max(0, (G.data.thaum?.on[id]?.until ?? 0) - G.absHour);
