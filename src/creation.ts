/**
 * Character creation: the Core Rules' twelve steps, laid out on the Cosmic Wheel (Character Systems doc).
 * Tables are the Core Rules' own.
 */
export interface TableEntry { name: string; text: string; aretai?: Record<string, number>; wealth?: number; health?: number; stealth?: number; favor?: Record<string, number>; favorPoints?: number; rel?: number; relWith?: string }

export const STEPS = ["Cosmic Sign", "Birthright", "Life Stage", "Training", "Hamartia", "Aretai", "Expertises", "Thaumatai", "Divine Favor", "Resources", "Astheneia", "Moros"];
export const STEP_HELP: string[] = [
  "Your birth sign: the first flash of divine attention, and an affinity with one position on the Wheel.",
  "The circumstances into which you were born: your family, your class, your first connections.",
  "Your age and stage of life: twelve stages of about six years each. The younger you are, the more Life Thread you have and the fewer Aretai points; each stage has its own god watching over you.",
  "Your education and trade, which shapes the Aretai you begin with.",
  "Your fatal flaw, the dark mirror of your heroism, drawing you toward your doom. It stays visible, so you can plan around it.",
  "Your twelve excellences. Spend your Life Stage's points; 3 is basic competence, 10 the human peak. Birthright and Training add to these.",
  "Specialized skills that add dice to particular actions. (Expertises come in a later build.)",
  "The supernatural quality that makes a mortal heroic. (Natural Thaumatai come in a later build.)",
  "Spread +4 and -2 favor among the gods, on top of your sign's gift.",
  "Twelve points across Wealth (starting coin), Health (6 Vitality per point: how many blows you can take) and Stealth (creatures let you closer). At least 1 in each.",
  "Your personal weakness, which no effort will ever quite cure.",
  "Your fated doom. The Fates keep it hidden: it will come out over a lifetime, in omens, dreams and oracles.",
];

export const SIGNS: TableEntry[] = [
  ["The Lover", "Aphrodite"], ["The Hunter", "Artemis"], ["The Farmer", "Demeter"], ["The Smith", "Hephaestus"], ["The Merchant", "Poseidon"], ["The Sage", "Hera"],
  ["The Judge", "Athena"], ["The Visionary", "Apollo"], ["The Priestess", "Hecate"], ["The Messenger", "Hermes"], ["The Warrior", "Ares"], ["The Lord", "Zeus"],
].map(([name, god]) => ({ name, text: `+1 favor with ${god}${god === "Hecate" ? " (a hidden, chthonic track)" : ""}.`, favor: { [god]: 1 } }));

export const BIRTHRIGHTS: TableEntry[] = [
  { name: "The Gutter", text: "+1 Phoenix, -3 Wealth, +3 Stealth.", aretai: { Phoenix: 1 }, wealth: -3, stealth: 3 },
  { name: "Wild Shepherd/Hunter", text: "+1 Kardia, -1 Wealth, +1 Health.", aretai: { Kardia: 1 }, wealth: -1, health: 1 },
  { name: "Farmstead", text: "+1 Oikos, +1 Wealth.", aretai: { Oikos: 1 }, wealth: 1 },
  { name: "Craftsman's Workshop", text: "+1 Techne.", aretai: { Techne: 1 } },
  { name: "Sailing Merchants", text: "+1 Metis, +2 Wealth.", aretai: { Metis: 1 }, wealth: 2 },
  { name: "Library", text: "+1 Gnosis.", aretai: { Gnosis: 1 } },
  { name: "City Streets", text: "+1 Logos, +1 Wealth.", aretai: { Logos: 1 }, wealth: 1 },
  { name: "Poets", text: "+1 Ourania.", aretai: { Ourania: 1 } },
  { name: "Temple Sanctuary", text: "+1 Pneuma, +2 Divine Favor to spread.", aretai: { Pneuma: 1 }, favorPoints: 2 },
  { name: "Travelers", text: "+1 Aiolos, +1 Stealth.", aretai: { Aiolos: 1 }, stealth: 1 },
  { name: "Barracks", text: "+1 Thymos, +1 Health.", aretai: { Thymos: 1 }, health: 1 },
  { name: "Noble House", text: "+1 Kratos, +3 Wealth, -3 Stealth.", aretai: { Kratos: 1 }, wealth: 3, stealth: -3 },
];

export const TRAININGS: TableEntry[] = [
  ["Acting", "Phoenix", "Metis", "Pneuma"], ["Hunting", "Kardia", "Aiolos", "Thymos"], ["Farming", "Oikos", "Techne", "Gnosis"],
  ["Crafting", "Techne", "Kardia", "Ourania"], ["Marketplace", "Metis", "Oikos", "Kratos"], ["Scrolls", "Gnosis", "Logos", "Techne"],
  ["Politics", "Logos", "Phoenix", "Oikos"], ["Nature", "Ourania", "Gnosis", "Aiolos"], ["Temple", "Pneuma", "Ourania", "Logos"],
  ["Athletics", "Aiolos", "Thymos", "Kardia"], ["Warfare", "Thymos", "Kratos", "Metis"], ["Rulership", "Kratos", "Pneuma", "Phoenix"],
].map(([name, a, b, c]) => ({ name, text: `+3 ${a}, +2 ${b}, +1 ${c}.`, aretai: { [a]: 3, [b]: 2, [c]: 1 } }));

export const HAMARTIAI: TableEntry[] = [
  ["Love Thirst", "You are weakened on any day when no one has shown you love: by afternoon, without a talk with a friend, a gift gladly taken, or a warm word."],
  ["Unyielding Honor", "You are weakened on any day when you feel your honor has been injured."],
  ["Ancestral Burden", "You are weakened by reminders of a family ancestor who committed heinous crimes."],
  ["Fatal Curiosity", "You are weakened when tempted by an intrigue which you cannot explore."],
  ["Vengeful Persistence", "You are weakened when you have any opportunity for righteous vengeance which you are not taking."],
  ["Intellectual Pride", "You are weakened whenever it is shown that you were wrong about some knowledge."],
  ["Legal Rigidity", "You are weakened when you feel the letter of the law is not being followed."],
  ["Far-Sightedness", "You are weakened when forced to focus on the present moment for too long."],
  ["Oracular Dependence", "You are weakened when you feel your actions are outside of any guidance from the gods."],
  ["Wanderlust", "You are weakened if four days pass without going two stadia out or more."],
  ["Battle Ecstasy", "You are weakened by going too long without fighting."],
  ["Glory Hunger", "You are weakened on any day that you have not been glorified by another: by afternoon, without Kleos earned, your deeds told, a job done for someone, or being known on sight."],
].map(([name, text]) => ({ name, text }));

export const ASTHENEIAI: TableEntry[] = [
  { name: "Wine and blades", text: "+2 damage from blades near poured wine." },
  { name: "Rain and arrows", text: "+2 damage from arrows while it is raining." },
  { name: "Meals and blades", text: "+2 damage from blades while anyone is eating nearby." },
  { name: "Fire in armor", text: "+2 damage from fire while wearing any armor." },
  { name: "Coin and blades", text: "+2 damage from blades while you are holding money." },
  { name: "Speech and arrows", text: "+2 damage from arrows when you have just spoken." },
  { name: "Silence and spears", text: "+2 damage from spears when no one has spoken for a while." },
  { name: "The open sky", text: "+2 damage from thirst and disease under a clear sky." },
  { name: "Priest", text: "Vowed to the gods: +3 standing with the priestess and her cult, but the gods hold their own to a harder law: every loss of favor falls twice as hard.", rel: 3, relWith: "myrrhine" },
  { name: "Foreigner", text: "-2 standing with locals.", rel: -2 },
  { name: "Hero", text: "Known for a deed of arms: +1 Health, and veterans honor you, but your name draws the wrong men: brigands find you far more often, and more of them are cutthroats.", health: 1 },
  { name: "Royalty", text: "+6 Wealth; -1 standing with those not of noble birth.", wealth: 6, rel: -1 },
];

export const MOROI: TableEntry[] = [
  ["Broken Heart", "You are fated to lose a great love, and when you do it could kill you."],
  ["Betrayal", "You are fated to be betrayed in a time of great danger."],
  ["Exile", "You are fated to be exiled from your homeland."],
  ["Slain by Your Creation", "You are fated to be killed by something you have created."],
  ["Web of Lies", "You are fated to be brought down by your own lie."],
  ["Forbidden Knowledge", "You are fated to be destroyed by learning something you were not supposed to know."],
  ["Unfair Prosecution", "You are fated to be brought down by unjust legal action."],
  ["Lost Way", "You are fated to get terminally lost during a dangerous journey."],
  ["Divine Jealousy", "You are fated to become the enemy of one god due to your work for another."],
  ["High Fall", "You are fated to die in a fall from a precipitous height."],
  ["Heroic Stand", "You are fated to die in a courageous battle."],
  ["Heavy Crown", "You are fated to be crushed by the weight of your own power."],
].map(([name, text]) => ({ name, text }));

/** How a Life Stage looks: four builds for twelve stages. */
export type StageLook = "child" | "youth" | "adult" | "elder";
export interface LifeStage { name: string; gift: string; giftText: string; live?: boolean; thread: number; vit: number; aretaiPoints: number; expertise: number; heal: string; look: StageLook; age: number }
/** The Core Rules' twelve Life Stages (about six years each). age: how old you are when a life begins in it. live: the gift works in this build. */
export const LIFE_STAGES: LifeStage[] = [
  { name: "Child", gift: "Aphrodite's Guard", giftText: "No mortal may harm a child without the gods' swift wrath: brigands will not strike you.", live: true, thread: 12, vit: 4, aretaiPoints: 20, expertise: 1, heal: "1 damage every day", look: "child", age: 5 },
  { name: "Youth", gift: "Artemis' Oversight", giftText: "Artemis leaves subtle signs in the wild to guide you, and warnings for those who would harm you.", thread: 11, vit: 3, aretaiPoints: 24, expertise: 2, heal: "1 damage every 4 days", look: "youth", age: 7 },
  { name: "Adolescent", gift: "Apollo's Feet", giftText: "Apollo gives your feet little wings: you walk and run a little faster.", live: true, thread: 10, vit: 2, aretaiPoints: 28, expertise: 2, heal: "1 damage every 6 days", look: "youth", age: 13 },
  { name: "Apprentice", gift: "Athena's Counsel", giftText: "Athena whispers to anyone who studies: learning and improving come easier.", thread: 9, vit: 1, aretaiPoints: 32, expertise: 3, heal: "1 damage every 12 days", look: "youth", age: 19 },
  { name: "Young Adult", gift: "Poseidon's Wanderlust", giftText: "Poseidon favors those who explore the sea: Water actions come easier on a day you've been out on it.", thread: 8, vit: 0, aretaiPoints: 36, expertise: 4, heal: "2 damage every month", look: "adult", age: 25 },
  { name: "Adult", gift: "Ares' Avarice", giftText: "Ares whispers of Hubris: more of it for every deed that earns it, and such deeds come easier.", thread: 7, vit: 0, aretaiPoints: 40, expertise: 4, heal: "1 damage every month", look: "adult", age: 31 },
  { name: "Householder", gift: "Hera's Homemaking", giftText: "Hera's guidance: Earth actions for your own family come easier.", thread: 6, vit: 0, aretaiPoints: 40, expertise: 5, heal: "1 damage every 2 months", look: "adult", age: 37 },
  { name: "Sage", gift: "Demeter's Bounty", giftText: "The late summer of life: work you've given years to comes easier, and yields 10% more.", thread: 5, vit: -1, aretaiPoints: 40, expertise: 6, heal: "1 damage every 3 months", look: "adult", age: 43 },
  { name: "Elder", gift: "Zeus' Voice", giftText: "Your community hears Zeus in your voice: anything done by speaking comes easier.", thread: 4, vit: -2, aretaiPoints: 38, expertise: 7, heal: "1 damage every 4 months", look: "elder", age: 49 },
  { name: "Silenus", gift: "Hephaestus' Hand", giftText: "Though your hands may shake, Hephaestus steadies them in anything you have Expertise in.", thread: 3, vit: -3, aretaiPoints: 36, expertise: 8, heal: "1 damage every 6 months", look: "elder", age: 55 },
  { name: "Grey-One", gift: "Hermes' Tongue", giftText: "Among the eldest alive, you stand near the gods: prayer and magic come much easier.", thread: 2, vit: -4, aretaiPoints: 34, expertise: 10, heal: "1 damage every year", look: "elder", age: 61 },
  { name: "Ancient", gift: "Hades' Xenia", giftText: "With a foot in the grave, you see and speak with ghosts, and find what is hidden.", thread: 1, vit: -4, aretaiPoints: 32, expertise: 12, heal: "no natural healing", look: "elder", age: 67 },
];
/** The stage a life begins in unless you choose another. */
export const DEFAULT_STAGE = 4;
/** "a Youth", "an Elder". */
export const aStage = (n: string) => `${/^[AEIOU]/.test(n) ? "an" : "a"} ${n}`;
/** Training before you are grown: none for children; an Apprentice is still 3 points short (one off each). */
export const trainingShare = (stage: number, n: number) => stage < 3 ? 0 : stage === 3 ? Math.max(0, n - 1) : n;
export const ARETAI_MAX_AT_CREATION = 7; // before Birthright and Training bonuses
export const FAVOR_PLUS = 4, FAVOR_MINUS = 2;
export const RESOURCE_POINTS = 12, RESOURCE_MAX = { Wealth: 10, Health: 10, Stealth: 6 };
export const SILVER_PER_WEALTH = 5;

export const NAMES = ["Lykaon", "Ianthe", "Damon", "Kleio", "Phaedra", "Thrasyllos", "Aglaia", "Nikias", "Myrto", "Agathon", "Eirene", "Philon", "Theano", "Dorion", "Kallisto", "Menon"];
export const TUNICS = ["#e9e1cf", "#b0412f", "#3a6a7a", "#6f8a3a", "#7a3a6a", "#c9a35a", "#5a4a3a"];
export const HAIRS = ["#4a3324", "#2a1d14", "#8a4a2a", "#c9a35a", "#d8d8d0"];
export const SKINS = ["#c98e62", "#e0b08a", "#a8744a", "#7a5034"];

// ---- the guided creation: plain words for a new player ----
/** What each Aretai does in play, in plain words, and the Essence it feeds. */
export const ARETAI_PLAIN: Record<string, string> = {
  Phoenix: "Charm: chats warm people (or fall flat), gifts land better, prices are kinder, strangers share. (Fire)",
  Kardia: "The hunter's heart: foraging, tracking, dressing a kill, a way with animals, holding your breath. (Earth)",
  Oikos: "The household: farming, clearing land, cooking, the farm's daily work. (Earth)",
  Techne: "Skilled hands: making things at the workbench, kiln and forge, and how much stuff it takes (twice as much at 2 as at 6). (Earth)",
  Metis: "Cunning: fishing and the sea, creeping unseen, slipping out of trouble; struck from the crouch, a blow or shot may kill outright or leave a foe rigid. (Water)",
  Gnosis: "Knowing: studying the plants, beasts and signs of the world, and binding wounds. (Water)",
  Logos: "Reason and speech: persuading, bargaining, learning from what people say. (Water)",
  Ourania: "The heavens and the far-seeing eye: the aim of everything you shoot or throw, reading tomorrow's sky and noticing omens, scrying at sacred places, spotting creatures hidden in brush and behind trees, and the eye for what's worth taking from a cache. (Air)",
  Pneuma: "Spirit: wine, music and song, rites and festivals, the dead, and binding wonders into things. (Air)",
  Aiolos: "The wind: how fast you walk and run (slow at 1, quick at 6 and up), walking the wild lighter, outrunning pursuit, sailing. (Air)",
  Thymos: "Courage: landing your blows in a fight, facing down beasts and brigands, and standing your ground. (Fire)",
  Kratos: "Strength: heavy labor, chopping, digging, quarrying; the weight behind your blows (high, a crushing or hurling blow now and then; low, a soft one). (Fire)",
};
export const ESSENCE_PLAIN = "Every kind of work spends one of four Essences, which refill as you rest: Earth (farm and craft), Water (mind and cunning), Air (spirit and the road) and Fire (strength and fighting). Your Aretai set how deep each one runs.";
/** A few words on each upbringing and training, for the guide. */
export const BIRTH_FLAVOR: Record<string, string> = {
  "The Gutter": "Born with nothing, on the streets. You learned to charm, and to go unseen.",
  "Wild Shepherd/Hunter": "Raised in the hills with the flocks, far from any town.",
  "Farmstead": "Born to a farming family, to the plough and the seasons.",
  "Craftsman's Workshop": "Raised among tools, kilns and wood shavings.",
  "Sailing Merchants": "Born to traders who sailed from port to port.",
  "Library": "Raised among scrolls and learned talk.",
  "City Streets": "A child of the agora, quick of tongue.",
  "Poets": "Raised among singers and makers of verse.",
  "Temple Sanctuary": "Raised in a temple's service, close to the gods.",
  "Travelers": "Born on the road, never long in one place.",
  "Barracks": "Raised among soldiers and their arms.",
  "Noble House": "Born to a great house: rich, and noticed wherever you go.",
};
export const TRAIN_FLAVOR: Record<string, string> = {
  Acting: "the stage and the chorus", Hunting: "the bow and the trail", Farming: "the land and its seasons", Crafting: "a trade with your hands",
  Marketplace: "buying and selling", Scrolls: "letters and learning", Politics: "the assembly and the courts", Nature: "herbs, stars and wild places",
  Temple: "rites and prayers", Athletics: "the gymnasion and the race", Warfare: "arms and the battle line", Rulership: "command",
};
/** The god each Cosmic Sign belongs to (the sign gives +1 favor with them). */
export const SIGN_GOD = ["Aphrodite", "Artemis", "Demeter", "Hephaestus", "Poseidon", "Hera", "Athena", "Apollo", "Hecate", "Hermes", "Ares", "Zeus"];

// ------------------------------------------------------------------ the epithet
/** A word for each Arete at its best: what folk would call you for it. */
export const ARETE_WORD: Record<string, string> = {
  Kardia: "hardy", Oikos: "steady", Techne: "deft", Metis: "cunning", Gnosis: "wise", Logos: "silver-tongued",
  Ourania: "far-seeing", Pneuma: "devout", Aiolos: "swift", Thymos: "bold", Kratos: "strong", Phoenix: "charming",
};
/** What your training makes you, in a word. */
export const TRAIN_WORD: Record<string, string> = {
  Acting: "player", Hunting: "hunter", Farming: "farmer", Crafting: "maker", Marketplace: "trader", Scrolls: "scholar",
  Politics: "speaker", Nature: "wanderer", Temple: "votary", Athletics: "athlete", Warfare: "warrior", Rulership: "leader",
};
/**
 * The few words that sum a life up: the two best Aretai, what training made you (young or old by Life Stage),
 * and the one or two gods who love you more than all the rest, and any who stand out against you. "Wise, swift farmer, beloved of Demeter."
 */
export function epithet(totals: Record<string, number>, order: string[], training: string, stage: number, favor: Record<string, number>): string {
  const best = [...order].sort((a, b) => totals[b] - totals[a]).slice(0, 2);
  const age = stage <= 2 ? "young " : stage >= 8 ? "old " : "";
  let s = `${best.map((a) => ARETE_WORD[a]).join(", ")} ${age}${TRAIN_WORD[training] ?? "soul"}`;
  s = s[0].toUpperCase() + s.slice(1);
  const f = Object.entries(favor).filter(([, v]) => v);
  const top = Math.max(0, ...f.map(([, v]) => v)), low = Math.min(0, ...f.map(([, v]) => v));
  // Only gods who stand out: one or two above all the rest. Three or more tied at the top say nothing about you.
  const atTop = f.filter(([, v]) => v === top && top > 0).map(([g]) => g), loved = atTop.length <= 2 ? atTop : [];
  if (loved.length) s += `, ${top >= 4 ? "beloved of" : "favored by"} ${loved.join(" and ")}`;
  const atLow = f.filter(([, v]) => v === low && low <= -2).map(([g]) => g), shun = atLow.length <= 2 ? atLow : [];
  if (shun.length) s += `${loved.length ? "; " : ", "}shunned by ${shun.join(" and ")}`;
  return s;
}
