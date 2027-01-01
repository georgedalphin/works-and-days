import { TIR_OMEN_STEP } from "./tiresias";
import { SOUND } from "./audio";
import { placeCrete, placeIsles, placeFarShore, fitSeaPlan, type SeaPlan } from "./seaplan";
import { LAND_SKILL, tend, witherChance, settle, standing, SICKLY, BAR_FINE } from "./tending";
import { type TheftRec, rustleDawn } from "./theft";
import { type ChampRec, champDawn } from "./champions";
import { FINE, fineBase, fineDef, fineLook } from "./finethings";
import { renownTier, RENOWN } from "./renown";
import { retinue, RETAINERS, LOYAL_MAX, LOYAL_START } from "./retainers";
import { th, thUse, newThaum } from "./thaumata";
import { threadDawn, type ThreadRec, type ThreadLog } from "./godthreads";
import { KEEP_EX } from "./threadkit";
import { dreamFor } from "./dreams";
import { kataWants, makeSeek, dreamText, FATHER_NAMES, type KataRec } from "./katabasis";
import { SATYR_GIFTS, SEA_GIFTS } from "./wildfolk";
import { WEARS, wears, RECIPES_MADE } from "./wear";
import { flawNote, flawDawn, weakNow, astheneiaExtra, type FlawData } from "./flaws";
import { EX, EX_EVENTS, EX_DAY, exNeed, newEx } from "./expertise";
import { LIFE_STAGES, DEFAULT_STAGE, ASTHENEIAI } from "./creation";
import { familyDawn, growUp, type FamilyRec } from "./family";
import { advance, toNextWords } from "./steps";
import { tierOf, nextFact, factsForTier, type Fact } from "./knowledge";
import { LORE } from "./lore";
import type { FarmRec } from "./farmsteads";
import { newMarket, isMarketDay, type MarketData } from "./market";
import { offer, CART_CUT } from "./trade";
import { BEASTS, type Beast } from "./herd";
import { WONDERS, DISTORTIONS, type WonderData } from "./wonders";
import { COMFORT_KIND } from "./home";
import { MATERIALS } from "./circlets";
const CROWN_GOD: Record<string, string> = Object.fromEntries(MATERIALS.map((m) => [m.id, m.god]));
const WREATH_COMFORT: Record<string, number> = Object.fromEntries(MATERIALS.map((m) => [m.id, m.wreath.comfort]));
import { WEAR, gearMods, type Worn, type WearSlot } from "./gear";
import { GRACES } from "./graces";
import { TRADE_WORK, NEAR_FORAGE, CHORE_NAME, type Friend } from "./friends";
import type { SiteRec } from "./sites";
import { VILLAGERS } from "./village";
import type { Request, Rumor } from "./quests";
import { ALL_GODS, DIVINE, boonOf, giftChance, DRIFT_DAYS, jealousOf, RIVAL_MULT } from "./divine";
import { hamletDawn, type HamletRec } from "./hamlet";
import { daimonDawn } from "./daimon";
import { childDawn } from "./children";
import { threatDawn } from "./threats";
import { START_CURRENCIES, type Currency, favorLabel } from "./gods";
import { SIGNS, SIGN_DAYS, MAGIC_FINDS, type SignEffect, DREAMS, MOROS_DREAMS, OMEN_MEANING } from "./omens";
import {
  MONTHS, WHEEL, START_ARETAI, essencePools, ESSENCE, DAYLIGHT_REAL_SECONDS, rollWeather, WEATHER_WORD, type Weather,
  NIGHT_WATCHES_PLAYABLE, SLEEP_RECOVERY_PER_HOUR, moonPhase,
  ITEMS, money, STACK_MAX, JAR_CAPACITY, INVENTORY_SIZE, MANGER_MAX, TROUGH_MAX,
  START_GOATS, type Goat, terrain, HOME_TERRAIN, GROW_DAYS, FLOCK_MAX, SHEEP_NAMES, KID_NAMES,
  CROPS, seedId, START_SEEDS, START_SILVER, STARTING_ARROWS, ARCHERY, START_LIFE_THREAD, DRY_LIMIT, MOIST_NIGHTS, QUALITY_MULT, HOME_VILLAGE } from "./data";

/** Perses' thread (main.ts persesTick and the rest). */
export interface PersesLeg { kind: "king" | "delphi" | "hamlet" | "lair" | "chiron" | "captive"; name: string; x?: number; y?: number; lair?: string }
export interface PersesRec {
  /** 0 no stranger yet; 1 the first letter read; 2 the second letter (he's held); 3 found and freed; 4 settled. */
  step: number;
  strangerDay: number; welcomed?: boolean; revealed?: boolean; letterDay?: number;
  /** The living citadel (site id, name, centre screen), the lair (kind) and the brigands' citadel. */
  a?: { id: string; name: string; x: number; y: number }; lair?: string; b?: { id: string; name: string; x: number; y: number };
  letters: string[]; kingTold?: boolean; lairSeen?: boolean;
  /**
   * The search, place by place (lives begun after Dec 12; older ones keep the three places of the old letters): the
   * king's citadel his letter names, then Delphi, then a road different in each world (a village's wine-shop, a lair,
   * Chiron), and at the end the brigands' citadel where he's held. `at` is the place you're looking for now; each one
   * tells you of the next.
   */
  trail?: PersesLeg[]; at?: number;
  /** How it ended: brought home, given up to the king's judgment, or sent off on his own. */
  end?: "home" | "judged" | "gone";
  /** (Dec 31, George) His captors paid off or beaten (wherever he was held). */
  captorsDone?: boolean;
  /** Brought home: on the road with you (escort), at your house waiting for a hut, or settled in his own hut. */
  home?: "escort" | "waiting" | "settled"; settledDay?: number;
  /** On the way home: his Vitality, and where he lies if struck down (his Friend record kept here meanwhile). */
  escort?: { hp: number; down?: { key: string; x: number; y: number }; held?: import("./friends").Friend };
  /** The friend he wants to send for, once he's settled: asked on day `asked`, come or not. */
  friend?: { name: string; female: boolean; kind: string; asked: number; came?: boolean };
}
export interface Slot { id: string; qty: number; q?: number; /** wear left, 0–100 (wear.ts); none is new */ w?: number; /** stolen, and from where (theft.ts) */ from?: string } // q: quality 1-3 for produce
export interface CropRec { id: string; growth: number; dryNights: number; dryStreak: number; hourBonus: boolean; withered: boolean; picks: number; nymph?: boolean; sign?: boolean; /** tending (tending.ts): the sum and count of its rolls, and the day it was last tended */ tend?: number; tends?: number; tendDay?: number; /** (Dec 27) today's tending, not yet shown: it settles into tend/tends overnight */ pend?: number; pends?: number; /** the day it withered (sickness or drought), for the Linos song */ diedDay?: number }
/** What a young farmer already knows on the first day. */
/** What the gods notice, and how much (state.ts merit): [points, why, god, once-a-day key]. 30 points make a gift of Ambrosia. */
const MERIT: Record<string, [number, string, string?, string?]> = {
  offer: [1, "your daily devotion", undefined, "devotion"], pray: [1, "your daily devotion", undefined, "devotion"], graveOffer: [1, "your care for the dead", "Hades", "devotion"],
  festRite: [6, "keeping the festival", undefined], festFeast: [2, "keeping the festival"], festAgon: [3, "your striving at the games", "Hermes"],
  host: [5, "your hospitality to strangers", "Zeus"], rescue: [6, "the life you saved", "Artemis"], savedFlock: [4, "the flock you saved", "Hermes"],
  guide: [4, "the shade you laid to rest", "Hades"], request: [4, "your kindness to your neighbors", "Hera"], errand: [4, "the errand you ran", "Hermes"],
  marbleAltar: [4, "the altar you dressed", undefined], omen: [2, "heeding the signs", "Apollo"], learnSong: [2, "the song you learned", "Apollo"],
  wonder: [4, "the wonder you made", "Hephaestus"], shrineKeeper: [2, "honoring the god's keeper"],
};
const MERIT_KILL: Record<string, [number, string, string?]> = {
  sphinx: [8, "the monster you overcame", "Apollo"], minotaur: [10, "the monster you slew", "Poseidon"], cyclops: [6, "the giant you overcame", "Zeus"], hydra: [10, "the Hydra you slew", "Hera"],
  gorgon: [10, "the Gorgon you slew", "Athena"], empousa: [5, "the monster you slew", "Hecate"], strix: [3, "the night-bird you slew", "Artemis"], stymphalian: [4, "the bronze bird you slew", "Ares"],
  siren: [5, "the siren you overcame", "Poseidon"], lion: [4, "the lion you slew", "Zeus"], skeleton: [2, "the restless dead you laid down", "Hades"],
  basilisk: [6, "the king of serpents you overcame", "Apollo"], osteoborax: [3, "the bone-eater you slew", "Hades"], harpy: [2, "the snatcher you brought down", "Zeus"],
  gryphon: [8, "the gryphon you slew", "Zeus"], geryon: [10, "three-bodied Geryon you slew", "Zeus"], orthros: [4, "the two-headed hound you slew", "Zeus"], lamia: [5, "the lamia you slew", "Hera"], panoplite: [3, "the empty armor you laid down", "Ares"],
};
const MERIT_MEET: [number, string, string?] = [2, "your reverence among the divine folk", "Dionysus"];
/**
 * Kharis fills toward a gift of Ambrosia at KHARIS_GIFT points, and each gift already given this week (7 days) raises
 * the next by KHARIS_MORE: no limit, but more takes more. It holds no more than KHARIS_BANK past what the next gift needs,
 * so one great day brings one gift, not three. Tuned so a good, dutiful player sees one to three a week (about 8 merit a
 * day brings one or two; 25 a day, three or so).
 */
/** How much the small everyday stirrings of Pathos count (moved with n under 1). */
const PATHOS_SMALL = 0.1;
const KHARIS_GIFT = 110, KHARIS_MORE = 55, KHARIS_BANK = 30; // (Dec 21, George: slower: about one a week at full tilt, one a fortnight with ordinary good play)
/** What one kill adds to the tale of your hunting, in Kleos once told (four boars make one; a lion one by itself). */
/**
 * (Dec 27, George: the rarer the tale, the harder it is to believe) How hard a kill is to believe: by its lore's
 * rarity (Common 0, Uncommon 1, Rare 2), and more for a great beast (worth a whole Kleos or two).
 */
export function huntRarity(kind: string): number {
  const r = LORE[kind]?.rarity, v = HUNT_KLEOS[kind] ?? 0;
  return Math.min(5, (r === "Very rare" ? 3 : r === "Rare" ? 2 : r === "Uncommon" ? 1 : 0) + (v >= 2 ? 2 : v >= 1 ? 1 : 0));
}
/** How hard a deed no one saw is to believe, by how much Kleos it is worth in all. */
export function deedRarity(n: number) { return n >= 8 ? 5 : n >= 5 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : 1; }
/** In a month passed by the gnomon, the most favor small wrongs can cost one god. */
export const SLIGHT_MONTH = 1;
/** In a month passed by the gnomon, how fast favor eases back toward nothing (the libations at home every day): half. */
export const AION_DRIFT = 0.5;
export const HUNT_KLEOS: Record<string, number> = { gboar: 3, wolf: 0.25, boar: 0.25, jackal: 0.1, bull: 0.25, ram: 0.15, bear: 0.5, centaur: 0.5, siren: 0.5, stymphalian: 0.5, lion: 1, sphinx: 2, geryon: 4, orthros: 1, basilisk: 2, osteoborax: 1, harpy: 0.5, gryphon: 3, lamia: 2, gcrab: 1, gscorpion: 1, gsnake: 1, ketos: 2, porphyrion: 3, python: 3, hoplite: 3, lykaon: 3 };

const START_LORE: Record<string, number> = { goat: 1, bees: 1, Millet: 1, Chickpeas: 1, Melon: 1, Mint: 1, vine: 1, olive: 1, t3: 1 };
export interface ScreenRec { terrain: number; special: boolean; feature: string; cleared: string[];
  /** Places a champion's deed has changed for good (champions.ts ChampStep.after): drawn on every visit. */ champProps?: { tex: string; x: number; y: number }[];
  /** A bee tree's swarm taken (or lost) this year. */
  swarmTaken?: string;
  /** Regrowth: the screen's first count of plants, the day growth was last reckoned, the part-plant carried over, and felled trees grown back as saplings (day). */
  plants0?: number; grewDay?: number; growAcc?: number; young?: Record<string, number>; /** the day you last rested at, or looked into, this screen's place (places.ts) */ lmRest?: number; lmScry?: number; picked?: Record<string, number>; barrow?: [number, number]; laid?: boolean; glint?: number;
  /** A lonely hut on this screen: who lives there, and what you have done there today. */
  hut?: { tx: number; ty: number; kind: string; seed: number; god: string; hosted?: number; /** days you have sat at their fire (Dec 21: hut teaching needs a few) */ fires?: number; special?: number; sensed?: boolean; met?: boolean; night?: number; nightNo?: number } | null;
  /** A farmstead on this screen (farmsteads.ts), rolled on the first visit; null if none. */
  farm?: FarmRec | null;
  /** A lair of the wild folk (wildfolk.ts), rolled once. */
  /** A nymph who lives here (rolled once: null means none). */
  nymph?: import("./nymphs").NymphRec | null;
  lair?: { id: import("./wildfolk").LairId; tx: number; ty: number; seed: number; rel: number; last: number; gift: number; taught?: boolean; met?: boolean; name?: string; folk?: import("./wildfolk").FolkRec[]; /** the day the satyrs had wine, or the centaurs did (wildfolk.ts KIN) */ wineDay?: number } | null;
  /** Roads through this screen (the sides whose gaps carry a track), a crossroads where three or more meet, a graveyard, a shrine. */
  /** The landmark: what has been taken from it this season, and whether its cache has been searched. */
  lmTook?: Record<number, string>; lmCache?: string; lmSeen?: boolean; boatRolled?: boolean; /** (Dec 29) the day you last read the sea here for land (Ourania) */ isleSense?: number; /** (Dec 29) a wreck on this shore: where, searched, rebuilt */ wreck?: { x: number; y: number; searched?: boolean; gone?: boolean }; wreckRolled?: boolean; /** the day Proteus was last looked for here */ proteusDay?: number;
  river?: boolean; ford?: [number, number] | null;
  /** Part of a citadel or an isle (its id in G.data.sites); for a coast reached from the sea, the corner the sea fills. */
  site?: string; corner?: [number, number];
  /** A coast's sea along each side, tile by tile ("0" land, "1" sea; one character for a whole side), so neighbours join up. */
  shore?: Record<"N" | "S" | "E" | "W", string>;
  roads?: string[]; crossroads?: boolean; hecateNight?: number; hecateHome?: boolean; met?: boolean; graveyard?: [number, number] | null; shrine?: { tx: number; ty: number; god: string; seed: number } | null }

const SAVE_KEY = "worksanddays.save.v1";
/** Three lives can be kept at once; the last one played is remembered. */
/** Things other modules reckon at dawn (the village's festivals, kept or missed): each returns notes for the morning. */
export const dawnHooks: (() => string[])[] = [];
export const SLOTS = 3;
const LAST_KEY = "worksanddays.lastSlot";
const slotKey = (i: number) => i === 0 ? SAVE_KEY : `${SAVE_KEY}.${i + 1}`;

export interface Essence { Earth: number; Water: number; Air: number; Fire: number }

/** Something you made and set down: a station, a chest, a fence, a snare. */
export interface Placed { id: string; where: string; x: number; y: number; /** (Dec 29) a boat: its hull, 100 sound down to 0 (sunk) */ hull?: number; /** a strongbox: the silver kept in it */ silver?: number; /** a beehive: the day a swarm was hived in it, and its last comb */ hived?: number; combDay?: number; /** its quality (3: excellent furniture, +1 comfort) */ q?: number; store?: (Slot | null)[]; set?: number; caught?: string; /** A campfire burns until this hour (absolute clock hours). */ fuel?: number; /** A consecrated forge, once consecrated to Hephaestus. */ holy?: boolean; /** (Dec 27) A boat a whale turned over: right it before you can get in. */ capsized?: boolean; /** (Dec 28) A hut built up (the farm village): level 2, as a house or the household's workshop. */ lvl?: number; form?: "house" | "workshop"; /** A temple: the god it is raised to. */ god?: string; /** (Dec 29) A wall's blows left before it breaks (unset: whole). */ hp?: number }
export const CHEST_SIZE = 20;
/** Plain wooden shelves hold less than a chest. */
export const SHELF_SIZE = 12;
/** Placed things you keep goods in (each has a `store`). */
export const STORAGE = new Set(["Chest", "Shelves", "Granary", "WeaponRack"]);
/** (Dec 28) A granary holds twice a chest. */
export const GRANARY_SIZE = 40;

/** Something you set down and left lying (PlayScene.dropFromPack). */
export interface DroppedThing { id: string; qty: number; q?: number; x: number; y: number; w?: number }

/** A shade's plea: where it walks (screen key) and its name, what it asked, by when (day number), and how it stands. */
export interface GhostPlea { key: string; name: string; kind: "pour" | "bones" | "ring"; item?: string; bones?: [number, number]; due: number; state: "asked" | "atrest" | "failed" | "slain"; /** Where the shade stood when it asked (it waits about there). */ at?: [number, number] }
export interface SaveData {
  /** The farm village: huts and the households in them (hamlet.ts). */
  hamlet?: HamletRec;
  /** Your children (children.ts), and a child on the way. */
  kids?: import("./children").ChildRec[]; expecting?: import("./children").ExpectRec;
  /** (Dec 29) Something coming for the village today, or what came while you were away (threats.ts). */
  threat?: import("./threats").ThreatRec;
  /** The thief's trade (theft.ts). */
  theft?: TheftRec;
  /** The gods' champions (champions.ts), by god. */
  champ?: Record<string, ChampRec>;
  /** Rites done well, by art id: the day (a champion's trial may ask for one). */
  riteDone?: Record<string, number>;
  seed: number;
  year: number;
  month: number; // index into MONTHS
  day: number; // 1-based
  clock: number; // clock hours since dawn (0 = dawn, 24 = next dawn)
  fatigue: number; // 0..100
  aretai: Record<string, number>;
  slots: (Slot | null)[]; // INVENTORY_SIZE slots; 0-9 are the hotbar
  selected: number; // hotbar index 0-9
  jarWater: number;
  /** The waterskin's drinks (0-4); when you last drank from it (absolute hour); the day you last used the healer's kit. */
  skin?: number; drankAt?: number; kitDay?: number;
  /** Taming (Artemis' grace): days you've fed each kind of creature from your hand, and the last day you did. */
  tame?: Record<string, { n: number; day: number }>;
  /** Your animal companion, if you have one: what it is, its name, and where you told it to wait. */
  /** People who have joined you (friends.ts), and each village household's big quest: when you took it on, the deed count then, done. */
  friends?: Friend[];
  folkQuest?: Record<string, { day: number; base?: number; done?: boolean }>;
  /** Pharmakeia: whether you've been taught the Art, the herbs whose aspects you've found by trying them, the remedies you've made,
   *  the day you last gathered each herb (fresh herbs work better), your poisoned shots left, and a draught's Aretai while it lasts. */
  pharm?: { taught: boolean; tried: string[]; made: string[] };
  fresh?: Record<string, number>;
  venom?: { n: number; tier: number };
  draught?: { gains: [string, number][]; until: number };
  /** The Rural Arts' blessings running (art id: the last day it holds); where you last greeted the dawn, and how many mornings running. */
  blessings?: Record<string, number>;
  dawnSpot?: string; dawnStreak?: { n: number; last: number };
  /** Wreaths and Crowns: the crown on your head and the wreath over your door (materials, and when they wilt, in absolute hours);
   *  whether a weaver taught you; the day each tree last gave a sprig. */
  crown?: { mats: string[]; until: number; gains: [string, number][] } | null;
  wreath?: { mats: string[]; until: number } | null;
  weaveTaught?: boolean;
  sprigs?: Record<string, number>;
  companion?: { kind: string; name: string; since: number; riding?: boolean; aboard?: boolean; stay?: { scene: string; wx: number; wy: number; x: number; y: number } } | null;
  cleared: string[]; // "x,y" tiles cleared on the homestead
  ground: Record<string, "tilled" | "wet">; // worked soil on the homestead ("wet": watered or rained on since dawn)
  /** Nights each bed stays moist (MOIST_NIGHTS from its last watering or rain): a crop grows on every one. */
  moist?: Record<string, number>;
  /** The month's thread: one god's story running in the world, found or not (godthreads.ts). */
  godThread?: ThreadRec | null;
  /** Each month's thread, and how it went: done, left unfinished, or let pass (for the year's reckoning). */
  threadLog?: ThreadLog[];
  treeHits: Record<string, number>;
  scene: "Farm" | "House" | "Wild" | "Village" | "Cave" | "Gym" | "Labyrinth" | "Cyclops" | "Underworld" | "Tower";
  /** A festival footrace waiting to be run at the gymnasion (the festival's id). */
  raceFor?: string;
  /** Contests (contests.ts): the day you last prayed before each kind; and the people you have beaten, or lost to. */
  contestPray?: Record<string, number>;
  rivals?: Record<string, { w: number; l: number }>;
  /** A fight's leavings on each stretch of ground (main.ts aftermath): bodies and blood (until, real ms), what was dropped (until, absHour). */
  aftermath?: Record<string, { bodies: { tex: string; frame: number; x: number; y: number; flipX: boolean; until: number }[]; blood: { pool: boolean; frame: number; x: number; y: number; flipX: boolean; scale: number; until: number }[]; loot: { id: string; qty: number; q?: number; x: number; y: number; until: number }[] }>;
  /** Barefoot's first stumble, told once. */
  stumbleSaid?: boolean;
  /** ...and the first on broken rock (the badlands, the heights). */
  stonySaid?: boolean;
  /** Last night's dream, as told at dawn (dreams.ts). */
  lastDream?: string;
  wx: number; wy: number; // the wilderness screen, in screens from home (0,0)
  /** Where along the side you walk in (tile x for N/S, tile y for E/W), so you arrive at the gap you left by. */
  entryAt?: number | null;
  entry: "" | "N" | "S" | "E" | "W" | "C" | "U" | "D" | "Y" | "G" | "F"; // G: back up through the gate of the dead (katabasis); F: fallen through a tower floor
   // Y: out of (or into) the Cyclops' cave // D: down into the Labyrinth // C: out of a cave mouth; U: up from a deeper cave level // the side of the next map the player walks in from
  lastTerrain: number; // terrain of the screen the player just left
  screens: Record<string, ScreenRec>;
  px: number; py: number;
  tendedHearthDay: string;
  /** The last day the hearth was seen tended at dawn (and the tending it was), for Hera's cold-hearth reckoning. */
  hearthLast?: number; hearthKey?: string;
  /** Advice in passing (talkHint): the last day one was given, and which were said lately. */
  hintDay?: number; hintsSaid?: string[];
  /** Venom working on after a bite or sting (ENVENOM): wounds left to come, seconds to the next, how much the legs are slowed. */
  envenom?: { left: number; t: number; numb: number; name: string; every?: number };
  goats: Goat[];
  manger: number; // fodder in the goats' manger
  /** Working animals: hound, ox, donkey, horse (herd.ts). */
  beasts: Beast[];
  /** Thaumatapoiia: the workings you know, those bound into your things (by item id), and a work in progress. */
  wonders: WonderData;
  trough: number; // water in the goats' trough
  hiveDay: number; // day number of the last honey harvest
  crops: Record<string, CropRec>; // "x,y" on the homestead
  silver: number; // your purse, counted in silver coins (20 silver = 1 gold)
  outbox: Slot[]; // goods left in the pithos for the miller's cart
  orders: Slot[]; // seeds ordered, delivered at dawn
  vineYear: number; // year the old vine was last picked
  /** The village market: today's stock at each stall and how much each has bought from you (market.ts). */
  market: MarketData;
  /** The message history (L): the last 200 things said, with the day and hour, repeats counted. */
  history?: { text: string; day: number; when: string; n: number }[];
  /** The errand in hand (errands.ts), and when each person last asked one of you. */
  errand?: import("./errands").Errand | null;
  errandAsked?: Record<string, number>;
  /** The Cyclops (cyclops.ts). */
  cyclops?: import("./cyclops").CyclopsRec;
  /** What's left in the traveler's pack's ten places while it's off your back. */
  packStore?: (Slot | null)[];
  /** Pegasus at his far spring: wild (there to be won), tamed (your companion) or slain. */
  pegasus?: { state: "wild" | "tamed" | "slain"; met?: boolean; hint?: number };
  /** The Hydra in its far marsh: alive or slain, which of its five stumps have been seared (those heads are gone for good). */
  hydra?: { state: "alive" | "slain"; seared: boolean[]; met?: boolean; told?: boolean };
  /** The Gorgon's ruin: alive or slain; the shield taken from the stone hoplite; statues searched; her hoard; the day her head was last raised. */
  gorgon?: { state: "alive" | "slain"; met?: boolean; shield?: boolean; searched?: number[]; hoard?: boolean; used?: number };
  /** What satyr thieves got away with (found again in a satyrs' den). */
  satyrHeap?: string[];
  /** The quality of what you wear, by slot (3: excellent, +1 armor where it covers). */
  wornQ?: Partial<Record<import("./gear").WearSlot, number>>;
  /** Wear left on what you wear (wear.ts). */
  wornW?: Partial<Record<import("./gear").WearSlot, number>>;
  /** Things set down from your pack, by place (a screen key or a scene), till you pick them up. */
  dropped?: Record<string, DroppedThing[]>;
  /** The day each scrying glass (BlackMirror, SeerCrystal) was last used. */
  scried?: Record<string, number>;
  /** The household altar is faced with marble: home prayer earns one more step of favor. */
  marbleAltar?: boolean;
  /** Where you have found the scarcer plants: lore id → screen keys ("x,y"). */
  grows: Record<string, string[]>;
  /** Clothes you have dyed (item id → color). */
  dyed: Record<string, string>;
  seedsGiven?: boolean;
  archeryXp: number;
  name: string;
  /** Chronos: the routines chosen, how many days to pass, the god of the morning prayer (chronos.ts). */
  chronos?: { on: string[]; days: number; god: string };
  /** Aion: the month's long work, and who or what it's given to (aion.ts). */
  /** Renown: every Kleos ever earned and told (renown.ts). It never goes down. */
  renown?: number;
  /** Fine things: the day the singing bird was last wound, the last symposium, what each trader has sold of their pieces (finethings.ts). */
  birdDay?: number; symposiumDay?: number; fineSold?: Record<string, string[]>;
  /** Someone come to your door asking to serve you (retainers.ts), on that day. */
  seekerRoll?: number;
  seeker?: { day: number; kind: import("./retainers").RetainerKind; seed: number; turned?: boolean };
  /** The year a king last lent you a man, by city. */
  kingLent?: Record<string, number>;
  aion?: { work: "" | "apprentice" | "shrine" | "study" | "market" | "wonder"; arg: string };
  /** Your home: 0 the hovel you start in, 1 the cottage, 2 the house (home.ts HOMES). */
  homeLevel?: number;
  /** When this life was last saved (ms since 1970), for the list of lives. */
  savedAt?: number;
  look: { tunic: string; hair: string; skin: string; build?: "a" | "b" };
  /** The ready-made life begun as (HEROES id), if one was. */
  hero?: string;
  birth: { sign: string; birthright: string; training: string; hamartia: [string, string]; astheneia: [string, string]; moros: [string, string] } | null;
  health: number; // Resources: each point of Health is a point of Vitality (Vitality = Kardia + Aiolos + Kratos + Health + Life Stage)
  /** Vitality: hit points. Blows and hazards take it; at 0 you fall, and your Life Thread frays. Food and sleep heal it. */
  vitality: number;
  stealth: number; // Resources: creatures let you closer (4 is the baseline)
  /** What you're wearing, by slot (gear.ts). */
  worn: Worn;
  lifeThread: number;
  /** The most Life Thread this life can hold: what its starting Life Stage began with (aging never takes it away). */
  threadMax: number;
  /** The one Phoenix in the world: the day it rises again if struck down (the next full moon) and where its ash lies, and the day it last shed you a feather. */
  phoenix?: { back?: number; shed?: number; slain?: number; ashKey?: string; ashX?: number; ashY?: number };
  /** The Life Stage (index into LIFE_STAGES) and the age a life began at. */
  lifeStage: number; startAge: number;
  /** A life begun young lives with its parents (family.ts); null for one begun grown. */
  family: FamilyRec | null;
  /** Aretai points from growing up, still to be placed. */
  growth: number;
  farmPicked: Record<string, number>;
  npc: Record<string, { rel: number; talked: number; gifted: number; wary?: number; hugged?: number; played?: number; treat?: number; secret?: boolean; relPts?: number; close?: boolean; named?: number; opened?: number; visited?: number; visits?: number }>;
  /** Today's plan of who in the village means to come up to the farm, and when (built the first time you're on the farm each day). */
  /** What the grieving dead asked of you: pour for them, bury their bones, take their ring to the priestess; and whether you did. */
  ghostPleas?: GhostPlea[];
  /** (Dec 26) Where you were last struck down, newest first, at most three: the ground key, the spot, the day and by what. */
  falls?: { key: string; x: number; y: number; day: number; by: string }[];
  /** The night (day number) a vengeful shade was last rolled for, so it comes at most once a night. */
  vengeNight?: number;
  /** The nights the Mormolyke and the Furies were last rolled for (once a night each). */
  mormoNight?: number; furyNight?: number;
  /** The night the Furies are out after you (they follow from place to place until driven off or dawn). */
  furyHunt?: number;
  /** Drakon's teeth sown in the farm's furrows, waiting for water. */
  sownTeeth?: [number, number][];
  visitPlan?: { day: number; due: { id: string; hour: number; state: "due" | "came" | "missed" }[] };
  stranger: { kind: number; god: string; arrived: number; hosted: boolean; sensed: boolean } | null;
  tools: Record<string, number>; // tool levels from the smith (1 = as you started)
  smithJob: { tool: string; level: number; ready: number } | null;
  favor: Record<string, number>; // divine favor, -12 to +12
  /** The moments of favor behind each god's level (steps.ts: level n takes n more moments than n − 1). */
  favorPts: Record<string, number>;
  /** Kharis: grace building toward the next gift of Ambrosia (state.ts merit). best: each god's highest favor yet. */
  /** Kleos for deeds no one saw, waiting to be told at the inn; whose order your Hubris offended; humble acts toward Indignity; sights that moved you (Pathos, once each). */
  untold: { why: string; n: number; hunt?: Record<string, number>; /** (Dec 27) How hard the tale is to believe: its rarest part, 0–5 (taleRarity). */ rare?: number }[]; offended: Record<string, number>; humble: number; awe: Record<string, number>; toldDay: number; confessed?: number;
  kharis: { pts: number; month: number; gifts: number; days: Record<string, number>; why: string; god?: string; bestN: number; best: Record<string, number>; week?: number; wgifts?: number; last?: number };
  /** Pathos part-way: fractions of a point from small things, and whole points given this week (G.moved). */
  /** Notoriety's challenges: the day each person last had the chance to challenge you. */
  challenged?: Record<string, number>;
  pathosPart?: number; pathosDays?: Record<string, number>; kleosPart?: number;
  currencies: Record<Currency, number>;
  devotion: Record<string, number>; // days of household prayer per god
  prayedDay: number;
  offered: Record<string, number>; // god -> day of the last offering they noticed
  knownByName: Record<string, boolean>; // gods who have reached +4 (each gives Ambrosia once)
  deerDebt: number; // deer taken today without Artemis' share
  wildOaks: number; // oaks felled in the wild (Artemis keeps count)
  arts: string[];
  blessing: { id: string; until: number } | null;
  hostedDay: number;
  /** Citadels and isles found: id → what is known of them. */
  sites: Record<string, SiteRec>;
  /** What the Pythia has foretold: places not yet found ("x,y" of a screen in them, and her words). */
  foretold?: { key: string; text: string }[];
  /** Rowing on from the open sea: the next new screen is sea too. */
  fromSea?: boolean;
  /** The day your own bees swarmed (a cluster hangs by the hive until caught or the day ends); the season you bought a swarm from a farm. */
  farmSwarm?: number; swarmBought?: string;
  /** Screens a coast's open sea has claimed before they were walked: key → the side facing that sea. */
  seaReserved?: Record<string, "N" | "S" | "E" | "W">;
  /** Your nymph wife's record, carried home from her old place (nymphs.ts). */
  nymphWife?: import("./nymphs").NymphRec;
  /** Chiron on Pelion: the days he last healed you, taught you, told you of a lair; who he has taught (friendship is npcRec("chiron")). */
  chiron?: { met?: boolean; healDay: number; teachDay: number; tellDay: number; giftDay: number };
  /** The Sphinx on her rock: still there, or gone (answered or slain). */
  sphinxRock?: { state: "alive" | "answered" | "slain" };
  /** The Graiai: their eye still theirs, bargained back for a secret, or kept; the day they last drove you off. */
  graiai?: { state: "whole" | "told" | "robbed"; day: number };
  nemea?: { state: "alive" | "slain"; met?: boolean };
  /** The Stymphalian marsh: how many of the bronze birds are left, and whether Athena's rattles are yours. */
  stym?: { left: number; krotala?: boolean; met?: boolean };
  chimaera?: { state: "alive" | "slain"; met?: boolean };
  /**
   * Perses, your older brother, who took the better half of your father's land and went: his letters, the places they
   * name (a living citadel he wronged, a lair he fled, the brigands' citadel that holds him), and how it ends.
   */
  perses?: PersesRec;
  /** The road down to the dead (katabasis.ts). */
  kata?: KataRec;
  /** Strayed beasts you brought home to their people: they stay about that person's place now (main.ts spawnKept). */
  kept?: { where: string; at: string; beast: "goat" | "sheep"; young?: boolean; owner: string; day: number }[];
  /** The Golden Fleece in Ares' grove: still hanging, or yours; the sleepless serpent under it, alive or slain. */
  fleece?: { state: "hanging" | "taken"; drakon: "alive" | "slain"; met?: boolean };
  /** (Jan 1) The Clashing Rocks: the day a ship first came through (they stand still ever after), and whether you have seen them. */
  symplegades?: { passed?: number; seen?: boolean };
  /** (Jan 1) The Muses of Helikon: the day they last heard you sing, or sang to you, and whether they gave you the laurel staff. */
  muses?: { sung?: number; told?: number; staff?: boolean; met?: boolean };
  /** (Jan 1) Colchis: Aeetes' task (asked, the bulls yoked, the teeth sown, done), Medea's gifts, whether the palace is shut to you, and the Hephaestus springs drawn today. */
  /** (Jan 1) King Pelias' errand: the fleece from Colchis. offered (the herald came), taken up, the herald back for it, and how it ended. */
  /** (Jan 1) The wandering heroes (wanderers.ts): where each is, their road so far, and how things stand with you; and the last word you had of each (where, and when they were there). */
  /** (Jan 1) All the Ambrosia ever spent: at HERO_AMBROSIA you stand as tall as a hero. */
  ambUsed?: number;
  heroes?: Record<string, import("./wanderers").HeroRec>; heroAsked?: Record<string, number>; heroSeen?: Record<string, { x: number; y: number; day: number }>;
  fleeceQuest?: { state: "offered" | "accepted" | "refused" | "given" | "kept"; day: number; ship?: boolean; back?: number };
  colchis?: { /** (Jan 1) Medea: a day's mood handled, her jealousy (the day, and of whom), whether you cast her off, her ointment as a wife (the month) */ medeaDay?: number; jealous?: { day: number; name: string }; scorned?: boolean; wifeSalve?: number; task?: "set" | "yoked" | "sown" | "done"; salve?: boolean; draught?: number; shut?: boolean; drawn?: Record<string, number>; metKing?: boolean; metMedea?: boolean; prom?: { met?: boolean; water?: number; eagle?: number; told?: number } };
  /** The garden of the Hesperides: Ladon alive or slain; Atlas's bargain (the apples fetched, and who holds the sky); the month the sisters last gave an apple. */
  /** What you know pleases each god (godlore.ts), and what you found does not. */
  godLikes?: Record<string, string[]>; godNot?: Record<string, string[]>;
  /** (Dec 17) Birds in flight you've seen (ornis.ts id → times). */
  flights?: Record<string, number>;
  /** (Dec 17) The room your enclosures add for the flock (pens.ts), and the day you left fiber at the horse barn. */
  penRoom?: number; barnCall?: number;
  /** The citadel where Athena's olive grew again from your cuttings (her champion's trial; drawn on its rock). */
  athenaOlive?: string;
  hesperides?: { ladon: "alive" | "slain"; atlas: "waiting" | "tricked" | "lost"; picked: number; giftMonth: number; atlasDay?: number; met?: boolean };
  /** Things consecrated on an altar for the rites (magic.ts): how many of each, and the day the newest are ready. */
  consecrated?: Record<string, { n: number; ready: number }>;
  /** The great arts working on you now: flight, invisibility, a beast's shape (until the absolute hour). */
  spell?: { id: "flight" | "invisibility" | "shapeshift"; until: number; form?: "wolf" | "deer" | "bear" } | null;
  /** The day you last had a lesson from Hecate's wise woman. */
  wiseDay?: number;
  /** The day Pegasus last gave you a feather. */
  pegFeatherDay?: number;
  /** Lairs someone has told you of (Chiron, the Graiai, their eye): shown on the map before you've found them. */
  told?: Record<string, boolean>;
  /** (Dec 27) Islands someone has told you of, by site id: where, and what it's called. Marked on your map until you land. */
  isleTold?: Record<string, { x: number; y: number; name: string }>;
  /** The Graiai's eye: the day it last showed you a lair. */
  eyeDay?: number;
  /** Screens promised to a far dweller before they were walked: key → the terrain they must be (hints.ts). */
  forceTerrain?: Record<string, number>;
  /** Signs of what lies a screen or two on: a stone man, a strayed ewe, a signpost (hints.ts). Keyed by "cyclops" etc., or a fortress's id. */
  hints?: Record<string, HintRec>;
  /** Names promised to citadels by a signpost before you found them: fortress id → name. */
  siteNames?: Record<string, string>;
  /** Hamartia and Astheneia at work (flaws.ts). */
  flaw?: FlawData;
  /** When you last ate (absolute hours): Meals and blades. */
  ateAt?: number;
  /** (Dec 31) Each good meal's bump to your Health (and greatest Vitality), until absHour `until`; they add up. */
  fed?: { n: number; until: number }[];
  /** Natural Thaumatai (thaumata.ts): known, resting, running. */
  thaum?: import("./thaumata").ThaumData;
  /** Days of weather already read ahead (Weather Prophet, Analytical Sight): tomorrow's comes first. */
  forecast?: Weather[];
  /** Expertises (expertise.ts): levels, practice toward the next, practice today. */
  ex?: import("./expertise").ExData;
  /** The ladder of great deeds the village asks (deeds.ts). */
  deeds?: import("./deeds").DeedData;
  anchors: { /** (Dec 29) Scylla and Charybdis' strait */ strait?: string; delphi?: string; knossos?: string; knossos3?: string; crete?: string; knossosAt?: string; spring?: string; satyrs?: string; cave?: string; cyclops?: string; pegasus?: string; deep?: string; bough?: string; hydra?: string; gorgon?: string; chiron?: string; sphinx?: string; graiai?: string; nemea?: string; stymphalos?: string; chimaera?: string; fleece?: string; hesperides?: string; /** (Jan 1) */ symplegades?: string; dodona?: string; olympia?: string; helikon?: string; colchis?: string; prometheus?: string; tirShrine?: string; tirGrave?: string };
  caves: Record<string, { type: "common" | "sacred" | "chthonic"; boss: "alive" | "appeased" | "slain"; hoard: boolean; mined: Record<string, string[]>; small?: HollowRec; deep?: { out: [number, number] } }>;
  cave: { key: string; level: number }; // where you are underground
  /** Where you are inside a ruined tower (TowerScene), and what has been done in each tower: urns searched, traps sprung or spotted. */
  tower?: { key: string; level: number; floors: number; haunted: boolean; out: [number, number]; name: string };
  towers?: Record<string, { looted: string[]; sprung: string[]; seen: string[]; top?: boolean }>;
  torchLit: boolean; // some light is burning (your torch or lamp, a fire-bound weapon, Hecate's torch): set each frame
  /** Your torch or lamp: lit or not; seconds left on the torch you're burning, and oil in the lamp. */
  light: { on: boolean; torch: number; oil: number; which?: "Torch" | "Lamp" };
  /** Struck down: the next waking is a hard one (half Vitality and Energy). */
  knockedOut?: boolean;
  /** Just come to where you fell: the next screen clears away whatever was hunting you. */
  koWake?: boolean;
  /** (Dec 30) Every nymph and satyr met, as people (wildlings.ts). */
  wild?: Record<string, import("./wildlings").WildOne>;
  myth: Record<string, { days: number; last: number; gone: number; name: string; stolen?: string; gift: number; folk?: import("./wildfolk").FolkRec[] }>;
  /** How many times you have met each kind of wandering monster. */
  met: Record<string, number>;
  /** Things you have made and set down (where: "farm" or "w:<screen>"). */
  placed: Placed[];
  /** Where your thrown spear lies, until you pick it up. */
  spearAt: { k: string; x: number; y: number } | null;
  spearGiven?: boolean;
  spearHotbar?: boolean;
  /** Rowing from one screen to the next: the boat comes too. */
  boatCarry?: boolean;
  /** Which boat came with you (Boat or SailBoat). */
  boatKind?: string;
  /** (Dec 31, George) The ship's hold: what you carry in her (one ship, one hold; it goes where she goes). */
  shipHold?: (Slot | null)[];
  /** (Dec 31, George) A god's luck riding with you a while, from one of their rarer creatures met near (until absHour). */
  godLuck?: { god: string; until: number };
  /** And her hull (Placed.hull). */
  boatHull?: number;
  /** Villagers' requests you have taken on, and rumors of lands you've been told of. */
  requests: Request[];
  rumors: Rumor[];
  reqSeq: number;
  /** Day you last asked each villager for work, and for rumors. */
  askedReq: Record<string, number>;
  askedRumor: Record<string, number>;
  /** Year each olive tree on the homestead was last picked. */
  olives: Record<string, number>;
  /** Places whose people caught you creeping about, and the day they did ("wx,wy:hut"): their doors stay shut that day. */
  wary?: Record<string, number>;
  /** Tiresias: which of his tasks you are on, what has happened since it began, where he sits. */
  /** A meal's effects while they last: one Aretai, one god's favor. `until` is in absolute clock hours (day × 24 + clock). */
  meal: { aretai?: { ar: string; n: number; until: number; dish: string }; favor?: { god: string; n: number; until: number; dish: string } };
  /** Music: the melodies you know, the day each last worked its magic, and song effects running (until, in absolute clock hours). */
  songs: string[]; songUsed: Record<string, number>; songBuff: Record<string, number>;
  /** Festivals you have joined, by "year:id": the rite walked, the feast given to, the agon entered. */
  fest: Record<string, { rite?: number; feast?: number; agon?: number; place?: number }>;
  /** Festivals already reckoned at dawn as kept or missed (key: day of the festival and its id). */
  festJudged?: Record<string, number>;
  /** The dishes you have cooked, so you know them when you see them in the pot. */
  dishes: string[];
  /** Recipes you've heard part of: recipe key → which of its needs you were told. */
  heard?: Record<string, number[]>;
  /** The dead of each place: their names, how well each knows you, and when they were last laid to rest there. */
  shades?: Record<string, { names: string[]; friend: Record<string, number>; laid?: number; gifted?: Record<string, number>; rest?: string[] }>;
  /** A shade bound to you (it follows you by night) or to your homestead (it guards it by night); willing or enthralled. */
  boundShade?: { name: string; willing: boolean; to: "self" | "farm"; since: number } | null;
  /** A carcass raised by the forbidden art: it serves until the hour it falls to dust. */
  risen?: { kind: string; until: number } | null;
  tir: { step: number; ev: Record<string, number>; base: Record<string, number>; doneDay: number; spot: number; met: boolean; said: number };
  /** Aesop (Jan 1): the day he turns up on the farm (set the first time the farm is seen), whether you've welcomed him, and his fables. */
  aesop?: { at: number; met: boolean; storyDay: number; storyN: number; satDay: number; slain?: number };
  /** The gods at work: gifts and troubles waiting in their domains, powers used, Chosen marks, charges, and days. */
  divine: {
    gifts: { god: string; item: string; qty: number; q?: number }[];
    troubles: string[];
    powerUsed: Record<string, number>;
    chosen: Record<string, number>; // +1 while Chosen (+10), -1 while Accursed (-10)
    charges: Record<string, number>;
    wrathDay: Record<string, number>;
    day: Record<string, number>; // calm, fury, hecateLight, wellDry, goatSick...
    quests: Record<string, { item: string; qty: number; posted: number } | undefined>;
    /** The small wrongs the gods have marked lately, newest first (slight()). */
    slights?: { god: string; why: string; day: number }[];
  };
  /** Today's weather, rolled at dawn, and tomorrow's (which a chance word may tell you). */
  weather: Weather;
  nextWeather?: Weather;
  /** Signs seen: the day number each was last seen. */
  signs: Record<string, number>;
  /** Today's omen: whose, whether it was truly good, and what you made of it. */
  omen?: { day: number; god: string; good: boolean; noticed: boolean; read?: boolean };
  /** The day a dream came, if one did. */
  dreamDay?: number;
  jarSpring: boolean; // the jar holds the Naiad's water
  rivers?: Record<string, { sides: Partial<Record<"N" | "S" | "E" | "W", number>>; end?: "spring" | "sea" | "pool"; river: number }>; // this world's rivers, screen by screen (rivers.ts)
  oldRivers?: boolean;
  /** Circe on Aiaia: Hermes met on the path, the day you were made a swine, the day she swore, her swine still in the sty, your days with her, what she has told. */
  circe?: { hermes?: boolean; pigDay?: number; sworn?: number; swine: number; rel: number; talkDay?: number; restDay?: number; gift?: boolean; dead?: boolean; /** (Jan 1) */ lover?: number; wed?: boolean; changing?: boolean };
  /** Calypso on Ogygia: nights stayed, days lost in the last stay, her offer (taken or refused), let go (Hermes), the raft built, star-steering, wed. */
  calypso?: { stays: number; restDay?: number; lost?: number; lostMonths?: number; offered?: "stayed" | "refused"; let?: boolean; raft?: boolean; stars?: boolean; wed?: boolean };
  /** Lemnos: your days with its queen, the truth told, Aphrodite's altar woken, her gift, and what she asked of you. */
  lemnos?: { rel: number; talkDay?: number; asked?: number; truth?: boolean; altar?: boolean; gift?: boolean; feastDay?: number; asked2?: boolean };
  /** Herms you've seen (screen key → where it stands, and in which scene), the day Hermes last carried you to one, and a herm to arrive beside. */
  herms?: Record<string, { x: number; y: number; scene?: string }>; hermDay?: number; hermArrive?: boolean;
  creteSeen?: boolean; // Crete (the island) has been come to
  riverGen?: number; // 2: rivers planned with the regions (more of them, from the heights) // a world explored before rivers were planned: its old rivers run on as well
  seaPlan?: SeaPlan; // where this world's sea lies (seaplan.ts)
  vat: { repaired: boolean; must: number; q: number; sealed: number }; // sealed: day the must was sealed to work, or -1
  vines: Record<string, { planted: number; picked: number }>; // young vines on the homestead: picked = year last picked
  cuttings: Record<string, number>; // wild vines you have taken a cutting from ("screen:x,y" -> day) // forage gathered on the homestead: "x,y" -> day number
  bowGiven?: boolean;
  /** What you know: each subject's facts (knowledge.ts), and its tier worked out from them (kept for listing). */
  lore: { tier: Record<string, number>; fails: Record<string, number>; studied: Record<string, number>; facts: Record<string, string[]> };
}

/** What the miller's cart pays for what's in the pithos: the miller's offer less the carter's cut, the price falling as the pile grows. */
export function cartValue(goods: { id: string; qty: number; q?: number }[], hermes: number, scale = 1) {
  const n: Record<string, number> = {}; let total = 0;
  for (const s of goods) for (let k = 0; k < s.qty; k++) { total += Math.round(offer("miller", s.id, s.q ?? 1, n[s.id] ?? 0, { hermes, scale }) * CART_CUT); n[s.id] = (n[s.id] ?? 0) + 1; }
  return total;
}

/** A little cave off a landmark (a beast's den, a hollow, an old working): who lies up in it, and where you came in. */
export interface HollowRec { kind: "den" | "hollow" | "mine" | "satyrs"; beasts?: [string, number]; out: [number, number]; empty?: number; name: string; /** the satyrs' den: its wild screen (the lair's record) */ lair?: string }

/** (Dec 29) Notes that mean a quest or task finished: the quest flourish. */
const QUEST_DONE = new Set(["errand", "deed", "request", "rescue", "savedFlock", "polis"]);
export class GameState {
  data: SaveData;
  essence: Essence;
  essenceMax: Essence;
  /** The element you last ran dry of, for the HUD to blink (not saved). */
  spentFlash?: { el: string; at: number };
  /** The crown wilted: the player's look must be redrawn. */
  crownChanged?: boolean;
  messages: { text: string; t: number }[] = [];
  /** The last 200 things said, for the message history (L); kept in the save. */
  get history() { return (this.data.history ??= []); }

  constructor(data?: SaveData) {
    this.data = GameState.migrate(data ?? GameState.fresh());
    this.essenceMax = essencePools(this.data.aretai);
    this.essence = { ...this.essenceMax };
  }

  static startingSlots(): (Slot | null)[] {
    const s: (Slot | null)[] = Array(INVENTORY_SIZE).fill(null);
    ["sickle", "hoe", "jar", "axe", "mattock"].forEach((id, i) => (s[i] = { id, qty: 1 }));
    // No bow to start (George): a spear, and the bow and arrows are bought or made.
    return s;
  }

  /** Bring saves from earlier builds up to date. */
  /** Your full Vitality: 6 for each point of Health. */
  /** Where this world's sea lies: its seed's, or (an older world) fitted to the sea already found. */
  get seaPlan(): SeaPlan {
    const p = (this.data.seaPlan ??= fitSeaPlan(this.data.seed, this.data.screens as Record<string, { terrain: number; shore?: Record<string, string> }>));
    const walked = (x: number, y: number) => !!this.data.screens[`${x},${y}`];
    if (p.crete === undefined) p.crete = this.data.sites.Crete ? null : placeCrete(this.data.seed, p, walked); // a plan from before Crete was an island of its own (an old Crete already found stays as it was)
    p.isles ??= placeIsles(this.data.seed, p, walked); // a plan from before islands: islands where nothing's been walked
    if (p.far === undefined) p.far = placeFarShore(this.data.seed, p, walked); // (Jan 1) a plan from before the far shore
    return p;
  }
  /** (Dec 17) How much fodder and water the farm keeps: the pen's manger and trough, and each trough you've built. */
  get mangerMax() { return MANGER_MAX + 10 * this.data.placed.filter((p) => p.id === "FeedTrough").length; }
  get troughMax() { return TROUGH_MAX + 6 * this.data.placed.filter((p) => p.id === "WaterTrough").length; }
  /** How many goats and sheep the farm can hold: the old pen's six, and what your enclosures add (worked out on the farm). */
  get flockMax() { return FLOCK_MAX + (this.data.penRoom ?? 0); }
  /** (Dec 31) The room your flock and herd take: a goat or a sheep one head, one of the cattle two. */
  get flockUsed() { return this.data.goats.reduce((n, g) => n + (g.cow ? 2 : 1), 0); }
  /** (Dec 31, George: the core rules) Kardia + Aiolos + Kratos + Health, and your Life Stage's share. */
  get vitalityMax() { const A = this.data.aretai; return Math.max(6, (A.Kardia ?? 3) + (A.Aiolos ?? 3) + (A.Kratos ?? 3) + this.data.health + this.fedHealth + this.stage.vit) + (this.data.champ?.Ares?.home ? 3 : 0); }
  /** A good meal's Health, while it lasts. */
  get fedHealth() { const f = this.data.fed; if (!Array.isArray(f)) return 0; const now = this.absHour; return f.reduce((t, b) => t + (now < b.until ? b.n : 0), 0); } /* (meals' bumps add up) */ // (Ares' helmet on your altar)
  /** Your Life Stage, and how old you are now (a year older every new year). */
  get stage() { return LIFE_STAGES[this.data.lifeStage] ?? LIFE_STAGES[DEFAULT_STAGE]; }
  get age() { return this.data.startAge + this.data.year - 1; }
  /** Heal (or, with a negative n, hurt) Vitality, within 0 and the maximum. */
  heal(n: number) { this.data.vitality = Math.max(0, Math.min(this.vitalityMax, this.data.vitality + n)); }
  /** Is a song's effect still running? */
  songOn(k: string) { return (this.data.songBuff[k] ?? -1) > this.absHour; }
  /** Now, in clock hours since the world began. */
  get absHour() { return this.dayNumber * 24 + this.data.clock; }
  /** A god's dish you ate brings their favor closer for a while. */
  mealFavor(god: string) { const f = this.data.meal.favor; return f && f.god === god && f.until > this.absHour ? f.n : 0; }
  /** Eat a dish: its Aretai or its god's favor for a while. A new meal of the same sort replaces the old one. */
  eatMeal(dish: string, effect: { ar?: string; god?: string; n: number; hours: number }) {
    this.endMeal("aretai", effect.ar ? undefined : "keep");
    if (effect.ar) {
      this.data.aretai[effect.ar] = (this.data.aretai[effect.ar] ?? 3) + effect.n;
      this.data.meal.aretai = { ar: effect.ar, n: effect.n, until: this.absHour + effect.hours * (this.crownHas("barley") ? 1.5 : 1), dish };
    } else if (effect.god) this.data.meal.favor = { god: effect.god, n: effect.n, until: this.absHour + effect.hours * (this.crownHas("barley") ? 1.5 : 1), dish };
  }
  /** Take a meal's Aretai back off when it ends (or is replaced). */
  endMeal(which: "aretai", keep?: string) {
    const m = this.data.meal.aretai;
    if (!m || keep) return;
    this.data.aretai[m.ar] = (this.data.aretai[m.ar] ?? 3) - m.n;
    this.data.meal.aretai = undefined;
  }
  /** Meals wear off. Returns what ended, to say so. */
  mealTick(): string[] {
    const now = this.absHour, out: string[] = [], m = this.data.meal;
    if (m.aretai && m.aretai.until <= now) { out.push(`The ${m.aretai.ar} from your meal wears off.`); this.endMeal("aretai"); }
    if (m.favor && m.favor.until <= now) { out.push(`The nearness of ${m.favor.god} that came with your meal fades.`); m.favor = undefined; }
    if (this.data.draught && this.data.draught.until <= now) { out.push("The heat of the hero's draught goes out of you."); this.endDraught(); }
    if (this.data.crown && this.data.crown.until <= now) { out.push("Your crown has wilted. Burn it with thanks, or give it back to the earth."); this.takeOffCrown(); this.crownChanged = true; }
    if (this.data.wreath && this.data.wreath.until <= now) { out.push("The wreath over your door has withered."); this.data.wreath = null; }
    return out;
  }

  /** A draught that strengthens Aretai for a while (a new one replaces the old). */
  drinkDraught(gains: [string, number][], hours: number) {
    this.endDraught();
    for (const [ar, n] of gains) this.data.aretai[ar] = (this.data.aretai[ar] ?? 3) + n;
    this.data.draught = { gains, until: this.absHour + hours };
  }
  endDraught() {
    const d = this.data.draught; if (!d) return;
    for (const [ar, n] of d.gains) this.data.aretai[ar] = (this.data.aretai[ar] ?? 3) - n;
    this.data.draught = undefined;
  }
  /** Pharmakeia's record, made on first use. */
  get pharm() { return (this.data.pharm ??= { taught: false, tried: [], made: [] }); }
  /** Was this herb gathered today? */
  isFresh(id: string) { return (this.data.fresh ?? {})[id] === this.dayNumber; }
  markFresh(id: string) { (this.data.fresh ??= {})[id] = this.dayNumber; }

  /** Something happened that Tiresias may ask after: count it. */
  note(ev: string, n = 1) {
    this.data.tir.ev[ev] = (this.data.tir.ev[ev] ?? 0) + n;
    if (QUEST_DONE.has(ev)) SOUND.flourish("quest", true); else if (ev === "scorn" || ev === "dishonor") SOUND.flourish("talk", false);
    const ci = ev.indexOf(":"), exs = EX_EVENTS[ev] ?? (ci > 0 ? EX_EVENTS[ev.slice(0, ci + 1)] : undefined);
    if (exs) for (const id of exs) this.practice(id, n);
    flawNote(ev);
    if (ev.startsWith("kill:") && ev !== "kill:brigand") this.practice("hunting", 2);
    const m = MERIT[ev] ?? (ev.startsWith("kill:") ? MERIT_KILL[ev.slice(5)] : ev.startsWith("myth:") || ev.startsWith("lair:") ? MERIT_MEET : undefined);
    if (m) this.merit(m[0], m[1], m[2], m[3]);
    if (ev === "learnSong") this.moved(0.5, "a song learned by heart");
    if (ev === "festFeast") this.humble("You serve at the feast");
  }
  /** Gifts of Ambrosia waiting to be shown (UIScene.ambrosiaFx takes them one at a time). */
  pendingGifts: { god: string; why: string; kind?: "Kleos" | "Pathos" | "Hubris"; n?: number }[] = [];
  /** A whole-screen moment for a gain of Kleos, Pathos or Hubris (UIScene.ambrosiaFx shows it), merged with one still waiting. */
  marked(kind: "Kleos" | "Pathos" | "Hubris", n: number, why: string) {
    if (n <= 0) return;
    if (kind === "Kleos") { const was = renownTier(this); this.data.renown = (this.data.renown ?? 0) + n; const now = renownTier(this); if (now > was) this.say(`Your renown grows: you are ${RENOWN[now].name} now. ${RENOWN[now].doors}`); }
    const w = this.pendingGifts.find((p) => p.kind === kind);
    if (w) { w.n = (w.n ?? 0) + n; w.why = why; } else this.pendingGifts.push({ god: "", why, kind, n });
  }
  /**
   * Kharis, the gods' grace: dutiful and glorious things you do add to it (MERIT), and each time it fills (KHARIS_GIFT)
   * a god sends you a drop of Ambrosia. Devotion counts once a day; at most KHARIS_MONTH gifts a month come this way.
   * Tuned so that playing well and dutifully brings one to three a month.
   */
  merit(n: number, why: string, god?: string, daily?: string) {
    const k = this.data.kharis, today = this.dayNumber, month = this.data.year * 12 + this.data.month;
    if (daily) { if (k.days[daily] === today) return; k.days[daily] = today; }
    if (k.month !== month) { k.month = month; k.gifts = 0; }
    const week = Math.floor(today / 7); if (k.week !== week) { k.week = week; k.wgifts = 0; }
    const need = KHARIS_GIFT + KHARIS_MORE * (k.wgifts ?? 0);
    k.pts = Math.min(need + KHARIS_BANK, k.pts + n);
    if (k.pts < need) return;
    k.pts -= need; k.gifts++; k.wgifts = (k.wgifts ?? 0) + 1; k.last = today;
    // (Dec 21, George) The gift is for what you just did: the deed that tipped it over, and its own god if it has one.
    const who = god ?? this.dearestGod();
    this.giftAmbrosia(who, why || "the way you live");
    k.why = ""; k.god = undefined; k.bestN = 0;
  }
  /** The god who loves you best (favor), for a gift no one god earned. */
  dearestGod() {
    const gods = ["Zeus", "Hera", "Poseidon", "Demeter", "Athena", "Apollo", "Artemis", "Ares", "Aphrodite", "Hephaestus", "Hermes", "Dionysus"];
    let best = gods[0], bv = -99;
    for (const g of gods) { const v = this.favor(g) + Math.random() * 0.5; if (v > bv) { bv = v; best = g; } }
    return best;
  }
  /** A drop of Ambrosia, the food of the gods: always a moment (UIScene shows it, with light and a chime). */
  giftAmbrosia(god: string, why: string) {
    this.data.currencies.Ambrosia++;
    this.pendingGifts.push({ god, why });
    this.say(`${god} sends you Ambrosia, for ${why}. (+1 Ambrosia: you have ${this.data.currencies.Ambrosia})`);
  }

  static migrate(d: SaveData & { inventory?: Record<string, number> }): SaveData {
    // Dec 25: quest places told as "3 stadia north" when they lay 3 north and 1 east: tell them exactly.
    for (const r of [...Object.values(d.champ ?? {}), d.godThread].filter(Boolean) as { vars?: Record<string, string | number> }[]) {
      const V = r.vars; if (!V || V.hx === undefined || V.dir === undefined || V.chases !== undefined) continue; // (the hind's dir is from where she last ran)
      const x = Number(V.hx), y = Number(V.hy), ax = Math.abs(x), ay = Math.abs(y), ns = y < 0 ? "north" : "south", ew = x > 0 ? "east" : "west";
      if (!ax && !ay) continue;
      V.dist = Math.max(ax, ay);
      V.dir = ax === ay ? `${ns}-${ew}` : ay > ax ? (ax ? `${ns} and ${ax} ${ew}` : ns) : (ay ? `${ew} and ${ay} ${ns}` : ew);
    }
    if (!d.slots) {
      d.slots = GameState.startingSlots();
      const old = d.inventory ?? {};
      d.selected = 0; d.jarWater = JAR_CAPACITY; d.ground = {}; d.treeHits = {};
      const g = new GameState(d as SaveData);
      for (const [k, v] of Object.entries(old)) if (v > 0) g.addItem(k, v);
      delete d.inventory;
    }
    d.ground ??= {}; d.treeHits ??= {};
    d.goats ??= START_GOATS.map((g) => ({ ...g }));
    d.manger ??= 2; d.beasts ??= []; d.wonders ??= { known: [], on: {} }; d.trough ??= 2; d.hiveDay ??= -1;
    d.homeLevel ??= 1; /* (an older life already has the cottage) */ d.crops ??= {}; d.silver ??= (d as SaveData & { tally?: number }).tally ?? START_SILVER; d.outbox ??= []; d.orders ??= []; d.vineYear ??= 0; d.market ??= newMarket(); for (const p of d.placed ?? []) if ((p as { id: string }).id === "KronosGnomon") (p as { id: string }).id = "Sundial"; // (Dec 17: the tall gnomon folded into the sundial) for (const sl of d.slots ?? []) if (sl && sl.id === "KronosGnomon") sl.id = "Sundial"; if (d.birth) { const at = ASTHENEIAI.find((a) => a.name === d.birth!.astheneia[0]); if (at) d.birth.astheneia[1] = at.text; } // the Astheneia's words as they now stand if (!d.ex) { d.ex = newEx(); let pts = d.archeryXp ?? 0, lv = 0; const cap = (d.aretai?.Ourania ?? 3) - 1; while (lv < cap && pts >= exNeed(lv + 1)) { pts -= exNeed(lv + 1); lv++; } if (lv) d.ex.lv.archery = lv; d.ex.pts.archery = pts; } /* old archery practice becomes the Archery Expertise */ d.history ??= []; d.grows ??= {}; d.dyed ??= {};
    if (!d.seedsGiven) { d.seedsGiven = true; const g = Object.create(GameState.prototype) as GameState; g.data = d; for (const [c, n] of START_SEEDS) g.addItem(seedId(c), n); }
    d.renown ??= Math.max(0, d.currencies?.Kleos ?? 0) + (d.untold ?? []).length * 0; // (fame so far: what you hold of Kleos)
    if (d.dropped) for (const k of ["Tower", "Cave", "Underworld"]) delete d.dropped[k]; // (Dec 31: these were one ground shared by every tower, cave and field below; each has its own now)
    d.archeryXp ??= 0; d.name ??= ""; d.look ??= { tunic: "#e9e1cf", hair: "#4a3324", skin: "#c98e62" }; d.birth ??= null; d.health ??= 4; d.stealth ??= 4; d.lifeThread ??= START_LIFE_THREAD; d.threadMax ??= START_LIFE_THREAD; d.lifeStage ??= DEFAULT_STAGE; d.startAge ??= LIFE_STAGES[DEFAULT_STAGE].age; d.family ??= null; d.growth ??= 0; if (d.lore) d.lore.facts ??= {}; d.untold ??= []; d.offended ??= {}; d.humble ??= 0; d.awe ??= {}; d.toldDay ??= -1; d.kharis ??= { pts: 0, month: -1, gifts: 0, days: {}, why: "", bestN: 0, best: { ...(d.favor ?? {}) } }; d.favorPts ??= {}; d.light ??= { on: false, torch: 120, oil: 480 }; d.farmPicked ??= {}; d.npc ??= {}; d.stranger ??= null; d.tools ??= {}; d.smithJob ??= null; d.favor ??= {}; d.currencies ??= { ...START_CURRENCIES }; d.devotion ??= {}; d.prayedDay ??= -1; d.offered ??= {}; d.knownByName ??= {}; d.deerDebt ??= 0; d.wildOaks ??= 0; d.arts ??= []; d.blessing ??= null; d.hostedDay ??= -99; d.anchors ??= {}; d.sites ??= {}; d.caves ??= {}; d.cave ??= { key: "", level: 1 }; d.torchLit ??= false; d.myth ??= {}; d.jarSpring ??= false; d.vat ??= { repaired: false, must: 0, q: 1, sealed: -1 }; d.vines ??= {}; d.cuttings ??= {}; d.met ??= {}; d.placed ??= []; d.worn ??= { body: "Chiton" }; d.spearAt ??= null; d.requests ??= []; d.rumors ??= []; d.reqSeq ??= 0; d.askedReq ??= {}; d.askedRumor ??= {}; d.olives ??= {}; d.vitality ??= 6 * Math.max(2, d.health ?? 4); d.meal ??= {}; d.dishes ??= []; d.songs ??= []; d.fest ??= {}; d.songUsed ??= {}; d.songBuff ??= {}; d.tir ??= { step: 0, ev: {}, base: {}, doneDay: -1, spot: 0, met: false, said: -1 };
    { const dl = d.sites?.Delphi; if (dl && dl.w === 2) { dl.w = 3; dl.h = 3; } } // (Dec 29) Delphi is three screens by three now
    { const kn = d.sites?.Knossos; if (kn && kn.w === 2) { kn.w = 3; kn.h = 3; if (d.anchors) d.anchors.knossos3 = "1"; } } // (Dec 29) and Knossos
    if (!d.tir.ev.noOmen) { /* Dec 27: the omen task (step 10) was taken out. Past it: one step back. On it: the next task, not yet asked. */
      const t = d.tir; t.ev.noOmen = 1;
      if (t.step > TIR_OMEN_STEP) { t.step--; if (t.said > TIR_OMEN_STEP) t.said--; }
      else if (t.step === TIR_OMEN_STEP && t.said === TIR_OMEN_STEP) { t.said = -1; t.base = {}; }
    } d.divine ??= { gifts: [], troubles: [], powerUsed: {}, chosen: {}, charges: {}, wrathDay: {}, day: {}, quests: {} }; d.divine.quests ??= {};
    if (!d.spearGiven) { d.spearGiven = true; if (!d.slots.some((s) => s?.id === "spear")) { const g = Object.create(GameState.prototype) as GameState; g.data = d; g.addItem("spear", 1); } }
    // The spear belongs on the hotbar: an empty hotbar slot, or the last seed set there (which moves to the pack).
    if (!d.spearHotbar) {
      d.spearHotbar = true;
      const i = d.slots.findIndex((s) => s?.id === "spear");
      if (i >= 10) {
        let h = d.slots.slice(0, 10).findIndex((s) => !s);
        if (h < 0) for (let k = 9; k >= 0; k--) if (d.slots[k]?.id.startsWith("seed_")) { h = k; break; }
        if (h >= 0) [d.slots[h], d.slots[i]] = [d.slots[i], d.slots[h]];
      }
    }
    d.weather ??= "clear"; d.signs ??= {};
    if (!d.bowGiven) { d.bowGiven = true; if (!d.slots.some((s) => s?.id === "bow")) { const g = Object.create(GameState.prototype) as GameState; g.data = d; g.addItem("bow", 1); g.addItem("Arrow", STARTING_ARROWS); } }
    d.lore ??= { tier: { ...START_LORE }, fails: {}, studied: {}, facts: {} };
    // The cloak's place became "back", shared with the traveler's pack; a pack slung on in the old way is worn there now.
    { const w = d.worn as Record<string, string | null | undefined>, wq = (d.wornQ ??= {}) as Record<string, number | undefined>;
      if (w.cloak !== undefined) { if (!w.back) w.back = w.cloak; delete w.cloak; }
      if (wq.cloak !== undefined) { wq.back ??= wq.cloak; delete wq.cloak; }
      if (d.slots.length > INVENTORY_SIZE && w.back !== "Pack") {
        const cloak = w.back, free = d.slots.findIndex((x, i) => !x && i < INVENTORY_SIZE + 10);
        if (!cloak) w.back = "Pack";
        else if (free >= 0) { d.slots[free] = { id: cloak, qty: 1 }; w.back = "Pack"; delete wq.back; }
      } }
    // The common flowers were once studied as "wild poppy": that knowledge is of wildflowers now, and the poppy is its own, scarcer flower.
    if (d.lore.tier.poppy !== undefined && d.lore.tier.wildflowers === undefined) { d.lore.tier.wildflowers = d.lore.tier.poppy; delete d.lore.tier.poppy; }
    d.wx ??= 0; d.wy ??= 0; d.entry ??= ""; d.lastTerrain ??= HOME_TERRAIN; d.screens ??= {};
    return d;
  }

  // ---- inventory ----
  /** Your gear, added up (Aiolos, Stealth, Intimidation, weather...). */
  get gear() { return gearMods(this.data.worn); }
  /** Stealth now: your Resources' Stealth, less heavy bronze, more under a cloak in the wild. */
  stealthNow(wild: boolean) { const g = this.gear; return Math.max(0, this.data.stealth + g.stealth + (wild ? g.wildStealth : 0)); }
  /** Put on something from your pack (what was there before goes back in the pack). Returns why not, or null. */
  wear(id: string): string | null {
    const d = WEAR[id]; if (!d) return "You can't wear that.";
    if (this.count(id) <= 0) return "You don't have that.";
    const old = this.data.worn[d.slot], wq = (this.data.wornQ ??= {});
    // take it from the slot in hand if that's it (keeping its quality), else the first
    const i = this.data.slots[this.data.selected]?.id === id ? this.data.selected : this.data.slots.findIndex((s) => s?.id === id);
    const sl = this.data.slots[i]!, q = sl.q, oldQ = wq[d.slot], ww = (this.data.wornW ??= {}), w = sl.w, oldW = ww[d.slot];
    sl.qty -= 1; if (sl.qty <= 0) this.data.slots[i] = null;
    if (old === "Pack") { const why = this.packOff(); if (why) { this.addItem(id, 1, q, w); return why; } }
    if (old && this.addItem(old, 1, oldQ, oldW) > 0) { this.addItem(id, 1, q, w); if (old === "Pack") this.packOn(); return "Your pack is too full to take off what you're wearing."; }
    this.data.worn[d.slot] = id; if (q) wq[d.slot] = q; else delete wq[d.slot];
    if (w !== undefined) ww[d.slot] = w; else delete ww[d.slot];
    if (id === "Pack") this.packOn();
    return null;
  }
  /** Take something off, into your pack. */
  unwear(slot: WearSlot): string | null {
    const id = this.data.worn[slot]; if (!id) return null;
    const wq = (this.data.wornQ ??= {});
    if (id === "Pack") { const why = this.packOff(); if (why) return why; }
    const ww = (this.data.wornW ??= {});
    if (this.addItem(id, 1, wq[slot], ww[slot]) > 0) { if (id === "Pack") this.packOn(); return "Your pack is full."; }
    this.data.worn[slot] = null; delete wq[slot]; delete ww[slot];
    return null;
  }
  /** The traveler's pack on your back: its ten places join yours, with whatever was left in them. */
  packOn() {
    const extra = this.data.packStore ?? Array(10).fill(null);
    this.data.slots.length = INVENTORY_SIZE; this.data.slots.push(...extra); this.data.packStore = undefined;
  }
  /** Taking it off: what's in its ten places stays in it. (Something you hold in hand from there is moved into your own places if it can be.) */
  packOff(): string | null {
    const extra = this.data.slots.slice(INVENTORY_SIZE);
    this.data.packStore = extra.concat(Array(Math.max(0, 10 - extra.length)).fill(null)).slice(0, 10);
    this.data.slots.length = INVENTORY_SIZE;
    if (this.data.selected >= INVENTORY_SIZE) this.data.selected = 0;
    return null;
  }
  get selectedItem(): Slot | null { return this.data.slots[this.data.selected]; }

  count(id: string) { return this.data.slots.reduce((n, s) => n + (s && s.id === id ? s.qty : 0), 0); }

  /** Add items, stacking where possible. Returns how many did not fit. */
  /** Where whatever the pack can't hold goes: the game sets this to lay it on the ground at your feet (remembered there). */
  spill?: (id: string, n: number, q?: number) => void;
  /** Into the pack, and whatever won't fit onto the ground at your feet, so nothing is ever lost. Returns how many went on the ground. */
  addOrDrop(id: string, qty: number, q?: number): number {
    const left = this.addItem(id, qty, q);
    if (left > 0) this.spill?.(id, left, q);
    return left;
  }
  /** Stolen things into the pack, marked with the place they came from (theft.ts); they stack only with their own kind. What won't fit is dropped. */
  addStolen(id: string, qty: number, from: string, q?: number): number {
    for (const s of this.data.slots) { if (qty <= 0) break; if (s && s.id === id && s.q === q && s.from === from && s.qty < STACK_MAX) { const add = Math.min(qty, STACK_MAX - s.qty); s.qty += add; qty -= add; } }
    for (let i = 0; i < this.data.slots.length && qty > 0; i++) if (!this.data.slots[i]) { const add = Math.min(qty, STACK_MAX); this.data.slots[i] = { id, qty: add, from, ...(q !== undefined ? { q } : {}) }; qty -= add; }
    if (qty > 0) this.spill?.(id, qty, q);
    return qty;
  }
  addItem(id: string, qty: number, q?: number, w?: number): number {
    const def = ITEMS[id];
    const stacks = def && def.kind !== "tool" && !wears(id); /* (what wears is carried one by one, each with its own wear) */
    if (stacks) {
      for (const s of this.data.slots) {
        if (qty <= 0) break;
        if (s && s.id === id && s.q === q && !s.from && s.qty < STACK_MAX) { const add = Math.min(qty, STACK_MAX - s.qty); s.qty += add; qty -= add; }
      }
    }
    for (let i = 0; i < this.data.slots.length && qty > 0; i++) {
      if (!this.data.slots[i]) { const add = stacks ? Math.min(qty, STACK_MAX) : 1; this.data.slots[i] = q !== undefined ? { id, qty: add, q } : { id, qty: add }; /* (0 is poor: tending.ts) */ if (w !== undefined && w < 100) this.data.slots[i]!.w = w; qty -= add; }
    }
    // What the pack can't hold goes into the panniers of a donkey walking with you.
    const donkey = qty > 0 ? this.data.beasts?.find((b) => b.kind === "donkey" && b.follow && b.pack) : undefined;
    if (donkey) {
      const pk = donkey.pack!;
      if (stacks) for (const s of pk) { if (qty <= 0) break; if (s && s.id === id && s.q === q && !s.from && s.qty < STACK_MAX) { const add = Math.min(qty, STACK_MAX - s.qty); s.qty += add; qty -= add; } }
      for (let i = 0; i < pk.length && qty > 0; i++) if (!pk[i]) { const add = stacks ? Math.min(qty, STACK_MAX) : 1; pk[i] = q !== undefined ? { id, qty: add, q } : { id, qty: add }; qty -= add; }
      if (qty <= 0) this.toPanniers = donkey.name;
    }
    return qty;
  }

  /** Take up to qty of an item. Returns how many were taken. */
  /** Use wears the thing in hand (a swing, a stroke, a shot): a little, more or less (wear.ts). It may break. */
  wearHeld(mult = 1) { const i = this.data.selected, s = this.data.slots[i]; if (s && WEARS[s.id]) this.wearSlot(i, WEARS[s.id] * mult); }
  /** Wear on the thing in a pack slot. Excellent work, and a reworked tool, last longer. */
  wearSlot(i: number, amt: number) {
    const s = this.data.slots[i]; if (!s || !wears(s.id)) return;
    s.w = Math.max(0, (s.w ?? 100) - amt * (0.5 + Math.random()) * (s.q === 3 ? 0.7 : 1) * (this.toolLevel(s.id) >= 2 ? 0.7 : 1));
    if (s.w <= 0) { s.qty -= 1; if (s.qty <= 0) this.data.slots[i] = null; else delete s.w; this.broke(s.id); }
  }
  /** Wear on something you wear (a blow taken, a stadion walked). */
  wearWorn(slot: import("./gear").WearSlot, amt: number) {
    const id = this.data.worn[slot]; if (!id || !wears(id)) return;
    const ww = (this.data.wornW ??= {}), wq = (this.data.wornQ ??= {});
    const w = Math.max(0, (ww[slot] ?? 100) - amt * (0.5 + Math.random()) * (wq[slot] === 3 ? 0.7 : 1));
    if (w > 0) { ww[slot] = w; return; }
    this.data.worn[slot] = null; delete ww[slot]; delete wq[slot]; this.broke(id, true);
  }
  /** It's gone: a tool's reworking with it. */
  broke(id: string, worn = false) {
    if (this.count(id) <= 0 && this.data.tools[id]) delete this.data.tools[id];
    const n = ITEMS[id]?.name.toLowerCase() ?? id, remake = RECIPES_MADE.has(id) ? " It can be made anew." : "";
    this.slight("Hephaestus", "broke", `letting your ${n} wear clean through, unmended, until it broke`); // (worn things are mended at the forge, bench or loom)
    this.say(worn ? (id === "Sandals" || id === "Boots" ? `Your ${n} wear through and fall apart.${remake}` : `Your ${n} gives way at last, and falls apart.${remake}`)
      : ["bow", "Sling", "rod", "Crook", "Club"].includes(id) ? `Your ${n} snaps. It's done for.${remake}` : `Your ${n} breaks: the blade comes off the haft, and it's done for.${remake}`);
  }
  removeItem(id: string, qty: number): number {
    let taken = 0;
    const s = this.data.slots;
    for (let i = s.length - 1; i >= 0 && taken < qty; i--) {
      const sl = s[i];
      if (sl && sl.id === id) { const n = Math.min(sl.qty, qty - taken); sl.qty -= n; taken += n; if (sl.qty <= 0) s[i] = null; }
    }
    return taken;
  }

  swapSlots(a: number, b: number) {
    const s = this.data.slots; [s[a], s[b]] = [s[b], s[a]];
  }

  static fresh(): SaveData {
    return {
      seed: Math.floor(Math.random() * 1e9),
      year: 1, month: 0, day: 1, clock: 0.5,
      fatigue: 0,
      aretai: { ...START_ARETAI },
      slots: GameState.startingSlots(),
      selected: 0,
      jarWater: JAR_CAPACITY,
      cleared: [],
      ground: {},
      treeHits: {},
      scene: "House", px: 9 * 16 + 8, py: 7 * 16 + 8,
      tendedHearthDay: "",
      goats: START_GOATS.map((g) => ({ ...g })),
      manger: 2, trough: 2, beasts: [], wonders: { known: [], on: {} }, hiveDay: -1,
      wx: 0, wy: 0, entry: "", lastTerrain: HOME_TERRAIN, screens: {},
      archeryXp: 0, name: "", look: { tunic: "#e9e1cf", hair: "#4a3324", skin: "#c98e62" }, birth: null, health: 4, stealth: 4, bowGiven: true, lifeThread: START_LIFE_THREAD, threadMax: START_LIFE_THREAD, lifeStage: DEFAULT_STAGE, startAge: LIFE_STAGES[DEFAULT_STAGE].age, family: null, growth: 0, favorPts: {}, untold: [], offended: {}, humble: 0, awe: {}, toldDay: -1, kharis: { pts: 0, month: -1, gifts: 0, days: {}, why: "", bestN: 0, best: {} }, light: { on: false, torch: 120, oil: 480 }, farmPicked: {}, npc: {}, stranger: null, tools: {}, smithJob: null, favor: {}, currencies: { ...START_CURRENCIES }, devotion: {}, prayedDay: -1, offered: {}, knownByName: {}, deerDebt: 0, wildOaks: 0, arts: [], blessing: null, hostedDay: -99, anchors: {}, sites: {}, caves: {}, cave: { key: "", level: 1 }, torchLit: false, myth: {}, jarSpring: false, vat: { repaired: false, must: 0, q: 1, sealed: -1 }, vines: {}, cuttings: {}, met: {}, placed: [], worn: { body: "Chiton" }, spearAt: null, requests: [], rumors: [], reqSeq: 0, askedReq: {}, askedRumor: {}, olives: {}, vitality: 24, meal: {}, dishes: [], fest: {}, songs: [], songUsed: {}, songBuff: {}, tir: { step: 0, ev: {}, base: {}, doneDay: -1, spot: 0, met: false, said: -1 }, divine: { gifts: [], troubles: [], powerUsed: {}, chosen: {}, charges: {}, wrathDay: {}, day: {}, quests: {} }, weather: "clear", signs: {},
      lore: { tier: { ...START_LORE }, fails: {}, studied: {}, facts: {} },
      homeLevel: 0, crops: {}, silver: START_SILVER, outbox: [], orders: [], vineYear: 0, market: newMarket(), grows: {}, dyed: {},
    };
  }

  // ---- calendar and clock ----
  get month() { return MONTHS[this.data.month]; }
  get daylight() { return this.month.daylight; }
  get night() { return 24 - this.daylight; }
  /** Days since the start of year 1 (1 = Hekatombaion 1, Year 1). */
  get dayNumber() {
    const yearDays = MONTHS.reduce((n, m) => n + m.days, 0);
    return (this.data.year - 1) * yearDays + MONTHS.slice(0, this.data.month).reduce((n, m) => n + m.days, 0) + this.data.day;
  }
  locationLabel(): string {
    if (this.data.scene === "House") return "Your hut";
    if (this.data.scene === "Farm") return this.data.hamlet?.polis ? `${this.data.hamlet.polis.name}, your polis · Cultivated Farmlands` : "Your homestead · Cultivated Farmlands";
    if (this.data.scene === "Village") return `${HOME_VILLAGE}, the village · a stadion from home`;
    if (this.data.scene === "Gym") return "The gymnasion · east of the village";
    if (this.data.scene === "Cyclops") return "The Cyclops' cave";
    if (this.data.scene === "Underworld") { const n = this.data.kata?.uname ?? "the realm below"; return `Below · ${n[0].toUpperCase()}${n.slice(1)}`; }
    if (this.data.scene === "Labyrinth") return `The Labyrinth beneath Knossos${this.data.torchLit ? " · torchlit" : " · in darkness"}`;
    if (this.data.scene === "Cave") { const c = this.data.caves[this.data.cave.key]; if (c?.small) return `${c.small.name}${this.data.torchLit ? " · torchlit" : ""}`; if (c?.deep) return `The cave of the dead · level ${this.data.cave.level} of 3${this.data.torchLit ? " · torchlit" : " · in darkness"}`; return `A ${c?.type ?? ""} cave · level ${this.data.cave.level}${this.data.torchLit ? " · torchlit" : " · in darkness"}`; }
    const rec = this.data.screens[`${this.data.wx},${this.data.wy}`];
    const dist = Math.abs(this.data.wx) + Math.abs(this.data.wy);
    const site = rec?.site ? this.data.sites[rec.site] : undefined;
    const where = site ? `${site.name[0].toUpperCase()}${site.name.slice(1)}${site.kind === "isle" ? "" : `, ${terrain(rec!.terrain).name.toLowerCase()}`}` : rec?.terrain === 6 ? "The open sea" : rec ? terrain(rec.terrain).name : "The wild";
    return `${where} · ${dist === 1 ? "a stadion" : `${dist} stadia`} from home`;
  }
  /** Your understanding of a kind of thing: 0 Unknown, 1 Basics, 2 Deep, 3 Full. */
  get archery() { return this.ex("archery"); }
  /** An Expertise's level as it counts now: never at or above its Arete. */
  ex(id: string): number {
    const k = KEEP_EX[id], d = EX[id], lv = (this.data.ex?.lv[id] ?? 0) + (k && this.count(k) ? 1 : 0) + (id === "farming" && this.count("FatherSickle") ? 1 : 0); if (!d || !lv) return 0; /* (a month's keepsake, carried: a level more) */
    return Math.max(0, Math.min(lv, (this.data.aretai[d.arete] ?? 3) - 1));
  }
  /**
   * Practice at an Expertise: from doing (a little a day at most), or from a teacher (teach: no daily limit).
   * Enough practice raises it a level, unless its Arete holds it back.
   */
  practice(id: string, n = 1, teach = false): void {
    const d = EX[id]; if (!d || n <= 0) return;
    const x = (this.data.ex ??= newEx()), today = this.dayNumber;
    if (!teach) {
      const [day, got] = x.day[id] ?? [-1, 0], left = (d.day ?? EX_DAY) - (day === today ? got : 0);
      n = Math.min(n, left); if (n <= 0) return;
      x.day[id] = [today, (day === today ? got : 0) + n];
    }
    x.pts[id] = (x.pts[id] ?? 0) + n;
    for (;;) {
      const lv = x.lv[id] ?? 0, need = exNeed(lv + 1);
      if (x.pts[id] < need) break;
      if (lv + 1 >= (this.data.aretai[d.arete] ?? 3)) { x.pts[id] = need; if (x.capSaid[id] !== lv) { x.capSaid[id] = lv; this.say(`Your ${d.name} can grow no further than your ${d.arete} allows (${lv}).`); } break; }
      x.pts[id] -= need; x.lv[id] = lv + 1; this.say(`Your ${d.name} grows to ${lv + 1}. (${d.does})`);
    }
  }
  /** How well a villager knows you, -12 to +12. */
  rel(id: string) { return this.data.npc[id]?.rel ?? 0; }
  /** Change a relationship by d moments (each level takes as many moments as its number), within −12…+12. */
  addRel(id: string, d: number) {
    if (d > 0 && this.data.champ?.Aphrodite?.home) d = Math.ceil(d * 1.5); // Aphrodite's dove on your altar: friendships grow faster
    if (d < 0 && this.notorious) d = Math.round(d * Math.min(4, 2 + 0.25 * (this.data.currencies.Kleos - this.erudition))); // Notoriety: goodwill drains away fast
    const r = this.npcRec(id); [r.rel, r.relPts] = advance(r.rel, r.relPts, d, -12, 12);
    if (d && !this.slightCap) SOUND.flourish("talk", d > 0); /* (Dec 29) a talk gone well, or badly */
    if (r.rel >= 8 && !r.close) { r.close = true; this.moved(1, "a friendship grown deep"); }
    return r.rel;
  }
  npcRec(id: string) { return (this.data.npc[id] ??= { rel: 0, talked: -1, gifted: -1 }); }
  favor(god: string) { return this.data.favor[god] ?? 0; }
  /**
   * Change a god's favor by d moments, up to an optional cap. Each level takes as many moments as its number
   * (+1 one, +2 two more, +3 three more...; disfavor the same way down). Reaching +4 ("known by name") the first
   * time gives Ambrosia.
   */
  /**
   * A small wrong that a god notices: one moment of favor lost (n), at most once a day for each kind of wrong (key), so
   * a habit wears favor down slowly rather than all at once. Returns the line (said unless quiet), or "" if already counted.
   */
  /** (Dec 28) While a month passes by the gnomon: favor each god has lost to small wrongs so far (at most SLIGHT_MONTH each). */
  slightCap?: Record<string, number>;
  slight(god: string, key: string, why: string, n = 1, quiet = false): string {
    const dv = this.data.divine, k = `sl:${key}`;
    if (dv.day[k] === this.dayNumber) return "";
    dv.day[k] = this.dayNumber;
    if (this.slightCap) { const had = this.slightCap[god] ?? 0; n = Math.max(0, Math.min(n, SLIGHT_MONTH - had)); this.slightCap[god] = had + n; if (!n) return ""; }
    const log = (dv.slights ??= []); log.unshift({ god, why, day: this.dayNumber }); if (log.length > 24) log.length = 24;
    const first = !dv.day[`sl1:${god}`]; dv.day[`sl1:${god}`] = this.dayNumber;
    const line = `${why[0].toUpperCase()}${why.slice(1)}. ${god} marks it, and thinks a little less of you.${first ? ` (Small wrongs cost a god's favor a little at a time; the gods panel, F, says what angers each.)` : ""}`;
    if (!quiet) this.say(line);
    this.addFavor(god, -n);
    return line;
  }
  addFavor(god: string, d: number, cap = 12): number {
    if (d > 0 && th("resonance")) d *= 2; // Divine Resonance
    if (d < 0 && this.data.birth?.astheneia[0] === "Priest") d *= 2; // Priest: the gods hold their own to a harder law
    const jealous = d < 0 ? jealousOf(god, (g) => this.favor(g)) : [];
    if (jealous.length) { d *= RIVAL_MULT; const k = `rival:${god}`; if (this.data.divine.day[k] !== this.dayNumber) { this.data.divine.day[k] = this.dayNumber; this.say(`${god} has not forgotten that you stand high with ${jealous.join(" and ")}: ${god}${/s$/.test(god) ? "'" : "'s"} favor falls twice as fast while you do.`); } }
    const before = this.favor(god);
    const [after, pts] = advance(before, this.data.favorPts[god], d, -12, d > 0 ? Math.max(before, Math.min(12, cap)) : 12);
    this.data.favor[god] = after; this.data.favorPts[god] = pts;
    if (d && !this.slightCap) SOUND.flourish("favor", d > 0); /* (Dec 29) a god pleased, or displeased */
    if (after !== before && favorLabel(after) === favorLabel(before)) this.say(`${god}${/s$/.test(god) ? "'" : "'s"} favor ${after > before ? "rises" : "falls"} to ${after >= 0 ? "+" : ""}${after}. (${toNextWords(after, pts)})`);
    if (after >= 4 && !this.data.knownByName[god]) { this.data.knownByName[god] = true; this.say(`${god} knows you by name now.`); this.merit(8, "being known to them by name", god); }
    if (after > (this.data.kharis.best[god] ?? 0)) { this.data.kharis.best[god] = after; this.merit(2, "your faithfulness", god); }
    if (favorLabel(after) !== favorLabel(before)) this.say(`${god}: ${favorLabel(after).toLowerCase()} (favor ${after >= 0 ? "+" : ""}${after}).`);
    const gr = GRACES[god];
    if (gr) for (const [t, g] of [[4, gr.at4], [7, gr.at7]] as [number, { name: string; desc: string }][]) if (before < t && after >= t) this.say(`${god} grants you a grace: ${g.name}. ${g.desc}`);
    this.checkChosen(god);
    return after;
  }
  /** At +10 a god's own Aretai rises by one while you stay Chosen; at -10 it falls by one while you stay Accursed. */
  checkChosen(god: string) {
    const def = DIVINE[god]; if (!def) return;
    const f = this.favor(god), want = f >= 10 ? 1 : f <= -10 ? -1 : 0, had = this.data.divine.chosen[god] ?? 0;
    if (want === had) return;
    const a = def.aretai;
    this.data.aretai[a] = Math.max(0, Math.min(12, (this.data.aretai[a] ?? 0) - had + want));
    if (want) this.data.divine.chosen[god] = want; else delete this.data.divine.chosen[god];
    this.essenceMax = essencePools(this.data.aretai);
    if (want > 0) this.say(`${god} has chosen you. Your ${a} rises to ${this.data.aretai[a]} while you keep their favor.`);
    else if (want < 0) this.say(`${god} has cursed you. Your ${a} falls to ${this.data.aretai[a]} until you make amends.`);
    else this.say(`${god}'s ${had > 0 ? "choice" : "curse"} has passed. Your ${a} is ${this.data.aretai[a]} again.`);
  }
  /**
   * The gods at dawn: favor drifts back toward nothing; gifts and troubles are laid in the gods' domains for you
   * to find; and the protections and dangers of +12 and -12 that work at home do their work.
   */
  divineDawn(): string[] {
    const notes: string[] = [], dv = this.data.divine, today = this.dayNumber;
    for (const god of ALL_GODS) {
      const f = this.favor(god);
      // Drift: every DRIFT_DAYS days (on average) a step back toward 0, either way.
      if (f !== 0 && !(f > 0 && this.data.champ?.Zeus?.home) && Math.random() < (this.slightCap ? AION_DRIFT : 1) / DRIFT_DAYS) { /* (a month by the gnomon: the household's own libations, every day, slow the fading: AION_DRIFT) */ /* (Zeus' bolt on your altar: no favor fades) */ const [l, p] = advance(f, this.data.favorPts[god], -Math.sign(f) * (f > 0 && jealousOf(god, (g) => this.favor(g)).length ? RIVAL_MULT : 1), -12, 12); this.data.favor[god] = l; this.data.favorPts[god] = p; this.checkChosen(god); } // a moment's drift back toward nothing
      const p = giftChance(f);
      if (p && Math.random() < p) {
        if (f > 0 && !dv.gifts.some((g) => g.god === god)) {
          const def = DIVINE[god], treasure = f >= 10 && Math.random() < 0.25;
          const [item, qty] = treasure ? def.treasure : def.gifts[Math.floor(Math.random() * def.gifts.length)];
          dv.gifts.push({ god, item, qty, q: f >= 10 ? 3 : f >= 8 ? 2 : 1 });
        }
        if (f < 0 && !dv.troubles.includes(god)) dv.troubles.push(god);
      }
    }
    // Small wrongs of neglect, noticed in the night (slight()). A child's parents keep the house.
    const note = (l: string) => { if (l) notes.push(l); };
    const keeper = !(this.data.lifeStage <= 2 && !!this.data.family?.parents?.length);
    if (this.data.tendedHearthDay !== this.data.hearthKey) { this.data.hearthKey = this.data.tendedHearthDay; if (this.data.tendedHearthDay) this.data.hearthLast = today - 1; }
    this.data.hearthLast ??= today;
    const cold = today - this.data.hearthLast;
    if (keeper && cold > 3) note(this.slight("Hera", "hearth", `your hearth has stood cold ${cold} days: a house without a fire is no house`, 1, true));
    if (Object.values(this.data.crops).some((c) => c.withered && c.diedDay !== undefined && today - 1 - c.diedDay >= 3)) note(this.slight("Demeter", "deadfield", "dead plantings left standing in your field", 1, true));
    for (const h of dawnHooks) for (const l of h()) note(l);
    // -8 and worse: a god's anger does not stay in their own lands. Now and then it finds you at home in the night.
    for (const god of ALL_GODS) {
      const f = this.favor(god);
      if (f > -8 || Math.random() >= (f <= -10 ? 0.3 : 0.15)) continue;
      note(this.angerAtHome(god));
    }
    if (this.doomed("Demeter")) {
      const live = Object.entries(this.data.crops).filter(([, c]) => !c.withered);
      if (live.length) { live[Math.floor(Math.random() * live.length)][1].withered = true; notes.push("Famine: Demeter takes another of your crops in the night."); }
    }
    if (this.doomed("Athena")) {
      const known = Object.entries(this.data.lore.tier).filter(([, t]) => t > 0);
      if (known.length) { const [id] = known[Math.floor(Math.random() * known.length)]; this.forgetFact(id); notes.push("You wake having forgotten something you knew. Athena's owl hoots once, far off."); }
    }
    if (this.doomed("Aphrodite")) { for (const id of Object.keys(VILLAGERS)) this.addRel(id, -1); notes.push("The village thinks less of you again today (-1 with everyone)."); }
    void today;
    // The market (market.ts): word of market day.
    if (isMarketDay(this.dayNumber)) notes.push("It is market day in the village: a fishmonger up from the coast, a merchant from over the sea, and the agora full of folk.");
    else if (isMarketDay(this.dayNumber + 1)) notes.push("Tomorrow is market day in the village.");
    return notes;
  }

  /** -8 and worse: the god's anger reaching you at home, in the night (one of these now and then, at dawn). */
  angerAtHome(god: string): string {
    const d = this.data, dv = d.divine, today = this.dayNumber, at = `${god} is angry with you.`;
    switch (god) {
      case "Aphrodite": { const ids = Object.keys(VILLAGERS), id = ids[Math.floor(Math.random() * ids.length)]; this.addRel(id, -2); return `${VILLAGERS[id].name} has heard something about you in the night, and believes it (-2). ${at}`; }
      case "Artemis": { const g = d.goats.filter((x) => x.born === undefined || today - x.born > 3); if (g.length && !this.blessed("flock")) { const v = g[Math.floor(Math.random() * g.length)]; v.affection = Math.max(0, v.affection - 3); dv.day[`sick_${v.name}`] = today + 2; return `Wolves came to the fold in the night. ${v.name} is torn and trembling, and gives no milk for two days. ${at}`; } this.addFatigue(10); return `Wolves howled around the house all night, and you slept badly (−10 Energy). ${at}`; }
      case "Demeter": { const live = Object.values(d.crops).filter((c) => !c.withered); if (live.length) { const c = live[Math.floor(Math.random() * live.length)]; c.withered = true; c.diedDay = today - 1; return `A planting of yours has rotted where it stood in the night. ${at}`; } d.manger = Math.max(0, d.manger - 3); return `Mice have been at the fodder in the manger. ${at}`; }
      case "Hephaestus": { const t = Object.entries(d.tools).filter(([, l]) => l >= 2); if (t.length && Math.random() < 0.5) { const [id] = t[Math.floor(Math.random() * t.length)]; d.tools[id]--; return `The edge of your ${(ITEMS[id]?.name ?? id).toLowerCase()} is found cracked this morning: a lesser tool now. ${at}`; } dv.charges.botch = 1; return `Your hands are stiff and clumsy this morning: the next thing you make will be poor. ${at}`; }
      case "Poseidon": dv.day.wellDry = today + 2; d.jarWater = 0; return `The earth shook in the night. Your well is dry for two days, and the jar spilled. ${at}`;
      case "Hera": d.manger = 0; d.trough = 0; return `The manger and the trough were overturned in the night, every scrap of fodder fouled. ${at}`;
      case "Athena": { const k = Object.entries(d.lore.tier).filter(([, t]) => t > 0); if (k.length) { const [id] = k[Math.floor(Math.random() * k.length)]; this.forgetFact(id); return `You wake with something you knew gone out of your head. ${at}`; } dv.charges.dull = 1; return `Your thoughts are slow and muddled this morning. ${at}`; }
      case "Apollo": this.addFatigue(20); return `A fever came on you in the night; it breaks at dawn, and leaves you weak (−20 Energy). ${at}`;
      case "Dionysus": if (d.vat.must > 0) { d.vat.q = Math.max(1, d.vat.q - 1); return `The must in your vat smells wrong this morning: the wine will be poorer. ${at}`; } this.addFatigue(15); return `You dreamed of a feast that would not end, and wake as if after one (−15 Energy). ${at}`;
      case "Hermes": { const n = Math.max(3, Math.round(d.silver * 0.12)); d.silver = Math.max(0, d.silver - n); return `Someone was in the house in the night: your purse is lighter (-${n} silver). ${at}`; }
      case "Ares": d.currencies.Kleos = Math.max(0, d.currencies.Kleos - 1); this.addFatigue(10); return `Men in the village were laughing at your name last night, and someone cut your door-post with a blade (-1 Kleos). ${at}`;
      case "Zeus": { d.weather = "rain"; const live = Object.values(d.crops).filter((c) => !c.withered && c.growth > 0); for (const c of live.slice(0, 2)) c.growth = Math.max(0, c.growth - 2); return `Hail in the night: ${live.length ? "your crops are beaten down" : "the yard is strewn with broken branches"}, and the rain has not stopped. ${at}`; }
      case "Hades": d.vitality = Math.max(1, d.vitality - 1); return `You dreamed you were laid out on a bier, and wake cold to the bone (-1 Vitality). ${at}`;
      case "Hecate": this.addFatigue(15); return `Dogs howled at your door all night where no dogs were, and something scratched at the threshold (−15 Energy). ${at}`;
    }
    return "";
  }
  /** +12: thorough protection in the god's domain. */
  warded(god: string) { return this.favor(god) >= 12; }
  /** -12: genuine danger there. */
  doomed(god: string) { return this.favor(god) <= -12; }
  /** Favor tier, -4 to +4: what boons and penalties scale by. */
  boon(god: string) {
    const f = this.favor(god) + this.mealFavor(god) + (this.songOn(`favor:${god}`) ? 2 : 0) + (this.crownGods.includes(god) ? 1 : 0); // a crown carries its god's blessing
    let b = boonOf(f);
    const o = this.data.omen;
    if (o && o.day === this.dayNumber && o.god === god) b += o.good ? 1 : -1; // today's omen, whether you read it or not
    for (const [id, g] of Object.entries(MAGIC_FINDS)) if (g === god && this.count(id) > 0) b += 1; // a thunderstone, a Heliad's tear
    return Math.max(-4, Math.min(4, b));
  }
  /** Is a sign's help running? (Seen in the last few days, and known well enough to read.) */
  signActive(effect: SignEffect) {
    return Object.values(SIGNS).some((s) => s.effect === effect && this.lore(s.id) >= 1 && this.data.signs[s.id] !== undefined && this.dayNumber - this.data.signs[s.id] < SIGN_DAYS);
  }
  /** Was a sign seen (and understood) this year? */
  signThisYear(id: string) { const d = this.data.signs[id]; return d !== undefined && this.yearOf(d) === this.data.year && this.lore(id) >= 1; }
  yearOf(day: number) { const yd = MONTHS.reduce((n, m) => n + m.days, 0); return Math.floor((day - 1) / yd) + 1; }
  /**
   * Gain a currency. Kleos wants witnesses: a deed no one saw counts half now, and the rest waits in G.data.untold till
   * you tell it at the inn. Hubris remembers whose order you offended (god), for Nemesis.
   */
  earn(c: Currency, n = 1, why = "", god?: string) {
    if (c === "Kleos" && n > 0) this.note("kleos");
    if (c === "Kleos" && n > 0 && !this.witnessed() && !th("presence")) {
      const now = Math.floor(n / 2), later = n - now;
      this.data.currencies.Kleos += now; this.data.untold.push({ why, n: later, rare: deedRarity(n) }); if (now) this.marked("Kleos", now, why);
      this.say(`${now ? `+${now} Kleos: ${why}, though no one saw it.` : `No one saw it: ${why}.`} (Tell of it at the inn, to Eudora, for the rest.)`);
      return;
    }
    if (c === "Hubris" && god && n > 0) this.data.offended[god] = (this.data.offended[god] ?? 0) + n;
    this.data.currencies[c] += n; this.say(`+${n} ${c}${why ? `: ${why}` : ""}.`);
    if (c !== "Ambrosia" && n > 0) this.marked(c, n, why);
  }
  /**
   * Something moves you: n of a Pathos. Fractions add up till they make a whole one (quietly, for the smallest);
   * `great` moments of a life count whole at once; `daily` keys count once a day. Tuned so a player who seeks Pathos
   * finds one to three a week: sights at dawn and dusk, the dead fed and laid to rest, songs, talk gone very well or badly.
   */
  /** (Dec 21, George: the road down should be heavy with Pathos) Its moments count as they are, not a tenth: halves gather into wholes. */
  deeply(n: number, why: string) {
    const t = (this.data.pathosPart ?? 0) + n, whole = Math.floor(t + 1e-9); this.data.pathosPart = t - whole;
    if (whole) this.earn("Pathos", whole, why); else this.say(`Something in you is moved: ${why}. (Toward a Pathos: ${Math.round(t * 100)}%)`);
  }
  moved(n: number, why: string, great = false, daily?: string, exact = false) {
    if (great) { this.earn("Pathos", n, why); return; }
    if (daily) { const d = (this.data.pathosDays ??= {}); if (d[daily] === this.dayNumber) return; d[daily] = this.dayNumber; }
    // (Dec 21, George: Pathos came in a day or two of good talk and songs; it should take a week or two at full speed.)
    // The small everyday stirrings count a tenth of what they say; whole moments (n of 1 or more) count as they are.
    const m = exact || n >= 1 ? n : n * PATHOS_SMALL; // (exact: the fraction of a Pathos as given, not an everyday stirring)
    const t = (this.data.pathosPart ?? 0) + m, whole = Math.floor(t + 1e-9);
    this.data.pathosPart = t - whole;
    if (whole) this.earn("Pathos", whole, why); // (named for what just moved you: this)
    else if (n >= 0.25) this.say(`Something in you is moved: ${why}. (Toward a Pathos: ${Math.round(t * 100)}%)`);
  }
  /**
   * A kill for the tale of your hunting (HUNT_KLEOS): it isn't Kleos till it's told, and then only whole points of it,
   * the rest waiting for more to tell.
   */
  huntTale(kind: string, name: string) {
    const v = HUNT_KLEOS[kind]; if (!v) return;
    if (this.witnessed() || th("presence")) { // seen, it needs no telling: the word goes round by itself
      const t = (this.data.kleosPart ?? 0) + v, whole = Math.floor(t + 1e-9); this.data.kleosPart = t - whole;
      if (whole) this.earn("Kleos", whole, `people saw you bring down the ${name}`);
      else this.say(`People saw you bring down the ${name}. (Toward a Kleos: ${Math.round(t * 100)}%)`);
      return;
    }
    let e = this.data.untold.find((u) => u.hunt);
    if (!e) this.data.untold.push(e = { why: "", n: 0, hunt: {} });
    e.hunt![name] = (e.hunt![name] ?? 0) + 1; e.n += v; e.rare = Math.max(e.rare ?? 0, huntRarity(kind));
    const many = (k: string) => (/f$/.test(k) ? k.slice(0, -1) + "ves" : /(s|x|ch)$/.test(k) ? k + "es" : k + "s");
    e.why = `your hunting (${Object.entries(e.hunt!).map(([k, c]) => (c > 1 ? `${c} ${many(k)}` : `${/^[aeiou]/.test(k) ? "an" : "a"} ${k}`)).join(", ")})`;
    this.say(v >= 1 ? `A tale worth telling. (+${v} Kleos, once told)` : `Another tale for your hunting, if you tell it with others. (${Math.floor(e.n)}${e.n % 1 ? ` and ${Math.round((e.n % 1) * 4)}/4` : ""} Kleos, once told)`);
  }
  /** How hard the tale of the untold deeds is to believe: the rarest thing in it (0 everyday to 5 past belief). */
  get taleRarity() { return this.data.untold.reduce((m, u) => Math.max(m, u.rare ?? (u.hunt ? 0 : deedRarity(u.n * 2))), 0); }
  /** How much Kleos telling would bring now: whole points only. */
  get untoldWhole() { return Math.floor(this.data.untold.reduce((a, u) => a + u.n, 0) + 1e-9); }
  /** After a telling: the untold whole points are spent; a part-point of hunting waits for more. */
  toldUntold() {
    const t = this.data.untold.reduce((a, u) => a + u.n, 0), rest = t - Math.floor(t + 1e-9);
    this.data.untold = rest > 1e-6 ? [{ why: "your hunting", n: rest, hunt: {} }] : [];
  }
  /** Is anyone about to see what you do? (Set by the scene: people near, a companion at your side, the village.) */
  witnessed: () => boolean = () => true;
  /** The limits of a mortal: Kleos past your Erudition brings Notoriety, Pathos past your Will Madness, Hubris past your Drive Nemesis. */
  get erudition() { const a = this.data.aretai; return (a.Techne ?? 3) + (a.Logos ?? 3) + (a.Ourania ?? 3); }
  get will() { const a = this.data.aretai; return (a.Oikos ?? 3) + (a.Gnosis ?? 3) + (a.Pneuma ?? 3); }
  get drive() { const a = this.data.aretai; return (a.Phoenix ?? 3) + (a.Metis ?? 3) + (a.Thymos ?? 3); }
  get notorious() { return this.data.currencies.Kleos > this.erudition; }
  get maddened() { return this.data.currencies.Pathos > this.will; }
  get jealousGods() { return this.data.currencies.Hubris > this.drive; }
  /** A humble act: three of them turn a Hubris into a Pathos (Indignity). */
  humble(what: string) {
    this.data.humble++;
    if (this.data.humble >= 3 && this.data.currencies.Hubris > 0) {
      this.data.humble = 0; this.data.currencies.Hubris--; this.data.currencies.Pathos++; this.marked("Pathos", 1, "pride bent into humility");
      const top = Object.entries(this.data.offended).sort((a, b) => b[1] - a[1])[0]; if (top) this.data.offended[top[0]] = Math.max(0, top[1] - 1);
      this.say(`${what}: the third humble thing. Something proud in you bends. (−1 Hubris, +1 Pathos)`);
    } else if (this.data.currencies.Hubris > 0) this.say(`${what}: a humble thing (${this.data.humble} of 3 toward laying down a Hubris).`);
  }
  /** At dawn: what too much Kleos, Pathos or Hubris brings (Notoriety, Madness, Nemesis). Returns the morning's notes. */
  reckonings(): string[] {
    const notes: string[] = [], r = Math.random;
    if (this.notorious && r() < 0.2) {
      const ids = Object.keys(VILLAGERS), id = ids[Math.floor(r() * ids.length)];
      this.addRel(id, -1);
      notes.push(`Your fame has gone ahead of you, and not everyone likes it: someone has been talking you down to ${VILLAGERS[id].name}. (Notoriety: Kleos ${this.data.currencies.Kleos} past your Erudition ${this.erudition}; ${VILLAGERS[id].name} −1)`);
    }
    if (this.maddened && r() < 0.18) {
      if (r() < 0.5) { this.addFatigue(20); notes.push(`A grey mood sits on you this morning, heavy as wet wool. (Madness: Pathos ${this.data.currencies.Pathos} past your Will ${this.will}; Energy −20)`); }
      else notes.push(`You dreamed in colors that have no names, and woke with music in you. (Genius: rites and art come easier while your Pathos runs past your Will.)`);
    }
    if (this.jealousGods) {
      const excess = this.data.currencies.Hubris - this.drive;
      if (r() < Math.min(0.5, 0.08 * excess)) {
        const top = Object.entries(this.data.offended).sort((a, b) => b[1] - a[1])[0];
        const god = top && top[1] > 0 ? top[0] : "Zeus", kind = Math.floor(r() * 4);
        let what: string;
        if (kind === 0) { const v = this.addFavor(god, -2); what = `${god} turns from you. (favor now ${v >= 0 ? "+" : ""}${v})`; }
        else if (kind === 1) { this.addFatigue(40); this.data.vitality = Math.max(1, Math.round(this.data.vitality * 0.75) - astheneiaExtra("sky")); what = `You wake sick and sweating: ${god} has sent a fever. (Energy −40, Vitality −25%)`; }
        else if (kind === 2) { const n = Math.ceil(this.data.silver * 0.25); this.data.silver -= n; what = `A thief came in the night, as if led to the place: ${n} silver gone. ${god} let it happen.`; }
        else { this.data.nextWeather = "rain"; this.addFatigue(15); what = `The sky turns heavy and strange, and your bones ache with it: ${god} is gathering rain for tomorrow. (Energy −15)`; }
        const burn = 2; this.data.currencies.Hubris = Math.max(0, this.data.currencies.Hubris - burn);
        if (top) this.data.offended[god] = Math.max(0, (this.data.offended[god] ?? 0) - burn);
        notes.push(`Nemesis: the gods are jealous of you (Hubris past your Drive ${this.drive}). ${what} (−${burn} Hubris: the debt is partly paid.)`);
      }
    }
    return notes;
  }
  blessed(id: string) {
    if (id === "dawn" && !this.isDay) return false; // the dawn's blessing lasts until sunset
    return (this.data.blessings?.[id] ?? -1) >= this.dayNumber || (!!this.data.blessing && this.data.blessing.id === id && this.dayNumber <= this.data.blessing.until);
  }
  bless(id: string, days: number) { (this.data.blessings ??= {})[id] = this.dayNumber + days - 1; }
  /** Is a crown of this material on your head (and not yet wilted)? A wreath of it over your door? */
  crownHas(m: string) { const c = this.data.crown; return !!c && c.until > this.absHour && c.mats.includes(m); }
  wreathHas(m: string) { const w = this.data.wreath; return !!w && w.until > this.absHour && w.mats.includes(m); }
  /** Put on a crown (a new one replaces the old, whose Aretai go with it). */
  wearCrown(mats: string[], gains: [string, number][], hours: number) {
    this.takeOffCrown();
    for (const [ar, n] of gains) this.data.aretai[ar] = (this.data.aretai[ar] ?? 3) + n;
    this.data.crown = { mats, gains, until: this.absHour + hours };
  }
  takeOffCrown() {
    const c = this.data.crown; if (!c) return;
    for (const [ar, n] of c.gains) this.data.aretai[ar] = (this.data.aretai[ar] ?? 3) - n;
    this.data.crown = null;
  }
  toolLevel(id: string) { return this.data.tools[id] ?? 1; }
  /** How well you know a subject (0–3), from its facts (an older save's tier becomes the facts of that tier). */
  lore(id: string) {
    const L = this.data.lore;
    if (L.facts[id] === undefined) { if (!(L.tier[id] > 0)) return 0; L.facts[id] = factsForTier(id, L.tier[id]); }
    return tierOf(id, L.facts[id]);
  }
  /** The facts you know of a subject. */
  knownFacts(id: string) { this.lore(id); return this.data.lore.facts[id] ?? []; }
  /** Learn the next thing about a subject (up to a group: 1 what anyone knows, 2 what a knower knows, 3 all); the fact, or null. */
  learnFact(id: string, maxGroup = 3): Fact | null {
    this.lore(id);
    const L = this.data.lore, f = nextFact(id, L.facts[id], maxGroup); if (!f) return null;
    (L.facts[id] ??= []).push(f.key); const was = L.tier[id] ?? 0; L.tier[id] = tierOf(id, L.facts[id]);
    if (L.tier[id] === 3 && was < 3) this.merit(3, "what you have come to understand", LORE[id]?.patron.split(/[ ,]/)[0] || undefined);
    return f;
  }
  /** Know a subject to at least this tier (the facts it takes); true if you learned anything. */
  learnTo(id: string, tier: number) {
    if (this.lore(id) >= tier) return false;
    const L = this.data.lore, has = new Set(L.facts[id] ?? []);
    for (const k of factsForTier(id, tier)) has.add(k);
    L.facts[id] = [...has]; L.tier[id] = tierOf(id, L.facts[id]);
    return true;
  }
  /** Forget one thing you knew of a subject (never its name while you know anything else). */
  forgetFact(id: string) {
    const L = this.data.lore, k = this.knownFacts(id); if (!k.length) return;
    const pool = k.length > 1 ? k.filter((x) => x !== "name") : k;
    const gone = pool[Math.floor(Math.random() * pool.length)];
    L.facts[id] = k.filter((x) => x !== gone); L.tier[id] = tierOf(id, L.facts[id]);
  }
  get dateKey() { return `${this.data.year}-${this.data.month}-${this.data.day}`; }

  /** Real seconds per clock hour, so daylight always lasts DAYLIGHT_REAL_SECONDS. */
  get secondsPerClockHour() { return DAYLIGHT_REAL_SECONDS / this.daylight; }

  get isDay() { return this.data.clock < this.daylight; }

  /** 1..12 during daylight (Greek hours), or null at night. */
  get greekHour(): number | null {
    if (!this.isDay) return null;
    return Math.min(12, Math.floor(this.data.clock / (this.daylight / 12)) + 1);
  }

  get patron() { const h = this.greekHour; return h ? WHEEL[h - 1] : null; }

  /** 1..3 at night. */
  get watch(): number {
    const into = this.data.clock - this.daylight;
    return Math.min(3, Math.floor(into / (this.night / 3)) + 1);
  }

  get collapseClock() { return this.daylight + (this.night / 3) * NIGHT_WATCHES_PLAYABLE; }

  get moon() { return moonPhase(this.data.day); }

  timeLabel(): string {
    const h = this.greekHour;
    if (h) {
      const tag = h === 1 ? " · dawn" : h === 6 ? " · midday" : h === 12 ? " · dusk" : "";
      return `Hour ${h} of 12${tag}`;
    }
    return ["First", "Second", "Third"][this.watch - 1] + " watch of the night";
  }

  dateLabel(): string {
    return `${this.month.name} ${this.data.day} · ${this.month.season} · Year ${this.data.year}`;
  }

  /** Advance the clock by real seconds. Returns true if the player has collapsed. */
  tick(realSeconds: number): boolean {
    const hours = realSeconds / this.secondsPerClockHour;
    this.data.clock += hours;
    this.addFatigue(hours * 1.0); // being awake wears on you slowly
    // Essence refills from empty in ESSENCE.refillSeconds, slower the wearier you are.
    const rate = (1 - ESSENCE.tiredSlowdown * (this.data.fatigue / 100)) / ESSENCE.refillSeconds / (weakNow() ? 1.25 : 1); // weakened by your flaw: slower
    for (const k of Object.keys(this.essence) as (keyof Essence)[]) {
      this.essence[k] = Math.min(this.essenceMax[k], this.essence[k] + this.essenceMax[k] * rate * realSeconds);
    }
    return this.data.clock >= this.collapseClock;
  }

  addFatigue(n: number) { this.data.fatigue = Math.max(0, Math.min(100, this.data.fatigue + n)); }
  get exhausted() { return this.data.fatigue >= 100; }

  spend(cost: Partial<Essence>): boolean {
    for (const k of Object.keys(cost) as (keyof Essence)[]) {
      if ((this.essence[k] ?? 0) < (cost[k] ?? 0)) return false;
    }
    for (const k of Object.keys(cost) as (keyof Essence)[]) this.essence[k] -= cost[k] ?? 0;
    return true;
  }

  /** Discount when the work belongs to the current hour's Aretai. */
  hourDiscount(aretai: string): number {
    return this.patron?.aretai === aretai ? 0.75 : 1;
  }

  /** Restful hours from now to dawn: only from about two hours before dusk. */
  get sleepHours() { return Math.max(0, 24 - Math.max(this.data.clock, this.daylight - 2)); }

  /** Sleep until dawn. Returns hours slept and fatigue recovered. */

  /** Apollo's prophetic dreams: tomorrow's weather, and sometimes the way to a place you haven't found. */
  apolloDream(): string {
    const w = this.data.nextWeather, sky: Record<string, string> = { clear: "a clear sky, and larks", rain: "rain on the thatch", cloudy: "a sky like grey wool", wind: "wind in the olives", mist: "mist in the hollows", storm: "thunder" };
    let s = `You dreamed of ${sky[w ?? "clear"] ?? "tomorrow"}: tomorrow's weather, Apollo tells you.`;
    const way = (k?: string) => { if (!k) return ""; const [x, y] = k.split(",").map(Number), ew = x > 0 ? "east" : x < 0 ? "west" : "", ns = y > 0 ? "south" : y < 0 ? "north" : ""; return [ns, ew].filter(Boolean).join("-") || "near"; };
    const a = this.data.anchors, found = (name: string) => !!this.data.sites[name];
    const unfound: string[] = [];
    if (a.delphi && !found("Delphi")) unfound.push(`a laurel tree and a voice from a cleft in the rock, far to the ${way(a.delphi)}`);
    if (a.crete && !found("Crete")) unfound.push(`a bull in a palace on an island, far over the sea to the ${way(a.crete)}`);
    if (a.cave && !this.data.screens[a.cave]) unfound.push(`a mouth in the hillside breathing cold air, to the ${way(a.cave)}`);
    if (unfound.length && Math.random() < 0.35) s += ` And you dreamed of ${unfound[Math.floor(Math.random() * unfound.length)]}.`;
    return s;
  }
  /** How comfortable the house is: one for each kind of furnishing in it (a table, a seat, a couch, a rug, a lamp...). */
  /** Fine things set out at home (house or yard): each piece counts once, and every look of one, all set out, counts 1 more (finethings.ts). */
  get splendour(): number {
    const looks = new Map<string, Set<number>>();
    for (const p of this.data.placed) if ((p.where === "house" || p.where === "farm") && fineDef(p.id)) { const b = fineBase(p.id); if (!looks.has(b)) looks.set(b, new Set()); looks.get(b)!.add(fineLook(p.id)); }
    let n = 0; for (const [b, v] of looks) n += FINE[b].splendour + (v.size >= FINE[b].looks ? 1 : 0); // (every look of a thing: quietly, a little more)
    return n;
  }
  /** A fine thing of this kind (any look) set out at home. */
  hasFine(base: string) { return this.data.placed.some((p) => (p.where === "house" || p.where === "farm") && fineBase(p.id) === base); }
  get homeComfort() {
    const kinds = new Set<string>();
    for (const p of this.data.placed) if (p.where === "house" && COMFORT_KIND[p.id]) kinds.add(COMFORT_KIND[p.id]);
    const fr = this.data.friends ?? [];
    const w = this.data.wreath, wreath = w && w.until > this.absHour ? w.mats.reduce((n, m) => n + (WREATH_COMFORT[m] ?? 0), 0) : 0; // a wreath over the door
    const fine = Math.min(3, this.data.placed.filter((p) => p.where === "house" && p.q === 3 && COMFORT_KIND[p.id]).length); // excellent furniture
    return kinds.size + fine + (this.data.homeLevel ?? 1) + (this.grace("Hera") >= 4 ? 2 : 0) + (this.count("Pomegranate") ? 2 : 0) + Math.min(4, Math.floor(this.splendour / 4)) + (this.spouse ? 2 : 0) + (fr.some((f) => f.role !== "follow" && f.chore === "hearth") ? 1 : 0) + wreath + (this.blessed("hearth") ? 3 : 0) + (this.data.champ?.Hera?.home ? 3 : 0); // Hera keeps the house (and her peacock on your altar); a spouse makes it a home; Hestia's blessing
  }
  /** How many people will throw in their lot with you: your Phoenix, less 2. */
  get friendCap() { return Math.max(0, (this.data.aretai.Phoenix ?? 3) - 2); }
  /** Hives with bees in them: the old one by the hut and any you have filled. */
  hives() { return 1 + this.data.placed.filter((p) => p.id === "Beehive" && p.hived !== undefined).length; }
  get spouse() { return (this.data.friends ?? []).find((f) => f.role === "spouse"); }
  /** The household's work, done before you wake: by the people who live with you. */
  chores(notes: string[]) {
    // Retainers: wages at each month's turn, and loyalty (retainers.ts).
    if (this.data.day === 1) for (const f of retinue(this)) {
      const d = RETAINERS[f.kind!], w = f.wage ?? d.wage;
      if ((f.prepaid ?? 0) > 0) { f.prepaid = (f.prepaid ?? 0) - 1; f.loyalty = Math.min(LOYAL_MAX, (f.loyalty ?? LOYAL_START) + 1); }
      else if (this.data.silver >= w) { this.data.silver -= w; f.loyalty = Math.min(LOYAL_MAX, (f.loyalty ?? LOYAL_START) + 1); notes.push(`You paid ${f.name} the month's wage: ${money(w)}.`); }
      else { f.loyalty = (f.loyalty ?? LOYAL_START) - 3; notes.push(`You hadn't the ${money(w)} to pay ${f.name} this month. ${f.female ? "She" : "He"} says nothing, but looks at you differently.`); }
      if (renownTier(this) < d.tier) { f.loyalty = (f.loyalty ?? LOYAL_START) - 1; notes.push(`${f.name} hears less of you in the village than before.`); }
      if ((f.loyalty ?? LOYAL_START) <= 0) { this.data.friends = (this.data.friends ?? []).filter((x) => x !== f); notes.push(`${f.name} was gone at first light, ${f.female ? "her" : "his"} things with ${f.female ? "her" : "him"}. You can't blame ${f.female ? "her" : "him"}.`); }
    }
    // People of the road walk with you only a while, then the road calls them back.
    for (const f of [...(this.data.friends ?? [])]) if (f.from === "road" && f.role === "follow" && f.until !== undefined && this.dayNumber >= f.until) {
      this.data.friends = (this.data.friends ?? []).filter((x) => x !== f);
      notes.push(`${f.name} was gone at first light, back to the road, as wanderers go. ${f.female ? "She" : "He"} left a word for you with the morning: luck on your road.`);
    }
    if (this.data.champ?.Apollo?.home) { this.heal(this.vitalityMax); this.addFatigue(-20); notes.push("Apollo's lyre plays itself softly on the altar as the sun comes up, and you wake whole."); }
    for (const f of this.data.friends ?? []) {
      if (f.role === "follow") continue;
      if (this.data.champ?.Hera?.home) this.addRel(f.id, 1); /* Hera's peacock on your altar: those under your roof grow fonder each morning */
      if (f.nymph) { // a nymph wife: her own morning gift, from her place by your door
        this.heal(1);
        const away = f.nymph === "nereid" && this.dayNumber % 7 >= 5;
        const g: Record<string, [string, number, string]> = { dryad: ["Honey", 1, "left honey from her tree's bees on the doorstep"], naiad: ["Milk", 1, "drew you the coldest water of the well, and a cup of milk beside it"], nereid: ["Salt", 1, "came up from the shore with sea salt in a shell"], oread: ["Thyme", 2, "brought wild thyme down from the hills at dawn"] };
        if (away) notes.push(`${f.name} is with her sisters in the sea today. The house smells faintly of salt.`);
        else { const [id, n, what] = g[f.nymph]; const left = this.addOrDrop(id, n); notes.push(`${f.name} ${what}: +${n} ${ITEMS[id].name.toLowerCase()}${left ? " (by your feet)" : ""}.`); }
        continue;
      }
      if (f.wildkin) { // a satyr or centaur spouse: their own mornings, generous and not always tidy
        this.heal(1);
        const he = f.female ? "she" : "he", He = f.female ? "She" : "He";
        if (f.wildkin === "merfolk") {
          // (Dec 30) A spouse of the sea-folk: two days a week back in the sea, and always something from it.
          if (this.dayNumber % 7 >= 5) notes.push(`${f.name} is out in the sea today, as ${he} must be two days in the seven. ${He}'ll be back.`);
          else if (Math.random() < 0.6) { const [id, n] = SEA_GIFTS[Math.floor(Math.random() * SEA_GIFTS.length)]; const left = this.addOrDrop(id, n); notes.push(`${f.name} came up from the shore at dawn, wet-haired, with something for you: +${n} ${ITEMS[id].name.toLowerCase()}${left ? " (by your feet)" : ""}.`); }
          else notes.push(`${f.name} sang at the well before dawn. The water in it tastes faintly of the sea now.`);
        } else if (f.wildkin === "satyr") {
          if (Math.random() < 0.15 && this.count("Wine") > 0) { this.removeItem("Wine", 1); notes.push(`${f.name} found the wine you were keeping. ${He}'s asleep in the vines, smiling. (−1 wine)`); }
          else if (Math.random() < 0.5) { const [id, n] = SATYR_GIFTS[Math.floor(Math.random() * SATYR_GIFTS.length)]; const left = this.addOrDrop(id, n); notes.push(`${f.name} came home at dawn with something for you, and wouldn't say where from: +${n} ${ITEMS[id].name.toLowerCase()}${left ? " (by your feet)" : ""}.`); }
          else notes.push(`${f.name} danced the sun up in the yard. The goats watched.`);
        } else {
          if (this.dayNumber % 2 === 0) { const left = this.addOrDrop("Meat", 1); notes.push(`${f.name} hunted the hills at first light and brought back meat: +1 meat${left ? " (by your feet)" : ""}.`); }
          else notes.push(`${f.name} walked the bounds of the farm before dawn. Nothing came near that ${he} didn't know about.`);
        }
        continue;
      }
      const c = f.chore ?? (f.role === "spouse" ? "hearth" : "trade");
      const deliver = (id: string, n: number, what: string) => { const left = this.addOrDrop(id, n); notes.push(`${f.name} ${what}: +${n} ${ITEMS[id].name.toLowerCase()}${left ? ` (your pack was full: ${left} by your feet)` : ""}.`); };
      if (c === "fields") { let n = 0; for (const [k, v] of Object.entries(this.data.ground)) if (v === "tilled") { this.data.ground[k] = "wet"; n++; } notes.push(n ? `${f.name} watered the fields at first light (${n} plot${n > 1 ? "s" : ""}).` : `${f.name} looked over the fields: nothing needed water.`); }
      else if (c === "goats") { this.data.manger = this.mangerMax; this.data.trough = this.troughMax; for (const g of this.data.goats) g.affection = Math.min(10, g.affection + 1); notes.push(`${f.name} filled the manger and the trough, and saw to the goats.`); }
      else if (c === "forage") { const opts = NEAR_FORAGE[this.month.season] ?? NEAR_FORAGE.Summer; deliver(opts[Math.floor(Math.random() * opts.length)], 2, "went out early and came back with something"); }
      else if (c === "hunt") { if (this.dayNumber % 2 === 0) { deliver("Meat", 1 + (Math.random() < 0.3 ? 1 : 0), "came back from the hills with game"); if (this.dayNumber % 6 === 0) deliver("Hide", 1, "brought in a hide, scraped and pegged"); } }
      else if (c === "bard") { if (this.dayNumber % 7 === 0) { const got = this.untoldWhole; if (got) { this.toldUntold(); this.data.currencies.Kleos += got; this.marked("Kleos", got, `${f.name} sang your deeds at the inns`); notes.push(`${f.name} came back from a week of singing at the inns and the halls: your untold deeds are told now. (+${got} Kleos)`); } else notes.push(`${f.name} came back from the inns. "Do something worth singing, and I'll sing it."`); } }
      else if (c === "hearth") { if (f.from === "hire") this.addFatigue(-10); this.data.tendedHearthDay = this.dateKey; notes.push(`${f.name} swept the house and tended the hearth, with the first portion for Hestia.`); }
      else { const w = TRADE_WORK[f.trade]; if (w?.give) deliver(w.give[0], w.give[1], w.say); else if (w?.fatigue) { this.addFatigue(-w.fatigue); notes.push(`${f.name} ${w.say}.`); } }
      if (f.role === "spouse") { this.heal(1); this.addFatigue(-15); notes.push(`${f.name} brings you warm bread and a cup of milk before the day begins.`); }
      if (this.blessed("hearth") || this.wreathHas("myrtle")) this.addRel(f.id, 1); // a blessed hearth, a myrtle wreath: the household grows fonder
    }
  }
  /** The gods whose plants are on your head. */
  get crownGods(): string[] { const c = this.data.crown; return c && c.until > this.absHour ? c.mats.map((m) => CROWN_GOD[m]).filter(Boolean) : []; }
  /** A god's grace (graces.ts): 0, 4 or 7 (10 at the top, for taming). */
  grace(god: string): number { const f = this.favor(god); return f >= 10 ? 10 : f >= 7 ? 7 : f >= 4 ? 4 : 0; }
  sleep(collapsed = false, rough: boolean | "tent" = false) {
    const hoursSlept = this.sleepHours;
    const credit = collapsed ? 0.5 : rough === "tent" ? (this.gear.blanket ? 0.95 : 0.85) : rough ? (this.gear.blanket ? 0.75 : 0.5) : 1; // a collapse, or the hard ground by a campfire: half the rest (wrapped in a cloak, three quarters)
    // Hera keeps the house: at +12 sleep there restores you wholly; at -12 it gives you half the rest.
    const hera = !collapsed && !rough && this.data.scene === "House" ? (this.warded("Hera") ? 100 : this.doomed("Hera") ? 0.5 : 1) : 1;
    // A comfortable home (each kind of furnishing you've made for it) rests you a little better.
    const comfort = !collapsed && !rough && this.data.scene === "House" ? this.homeComfort : 0;
    // A sleeping draught (Pharmakeia) taken tonight: you sleep like the dead, and wake wholly rested.
    const drugged = !collapsed && this.songOn("hypnos"), drugHeal = drugged && this.songOn("hypnos3");
    if (drugged) { this.data.songBuff.hypnos = -1; this.data.songBuff.hypnos3 = -1; }
    const recovered = hera === 100 || drugged ? this.data.fatigue : Math.min(this.data.fatigue, hoursSlept * SLEEP_RECOVERY_PER_HOUR * credit * hera * (this.signActive("rest") ? 1.25 : 1) * (1 + 0.03 * comfort));
    this.data.fatigue -= recovered;
    /* Venom still in you runs its course while you sleep: what's left of it bites, but never to the death. */
    const ven = this.data.envenom; let venNote = "";
    if (ven?.left) { const hurt = Math.min(ven.left, Math.max(0, this.data.vitality - 1)); this.data.vitality -= hurt; this.data.envenom = undefined; venNote = `The ${ven.name} burned through you in the night${hurt ? ` (−${hurt} Vitality)` : ""}; by morning it has run its course.`; }
    const v0 = this.data.vitality;
    if (this.data.scene === "House" && !collapsed && !rough && this.grace("Hera") >= 7) this.heal(this.vitalityMax); // Hera's own bed
    /* A night's sleep closes your wounds only a little (1 Vitality; twice that in Apollo's light, or in a bed Hera keeps): healing is the work of remedies, the healer's kit, and dishes that mend. */
    if (hoursSlept >= 4 && credit >= 0.5) this.heal((this.grace("Apollo") >= 7 ? 2 : 1) * (hera === 100 ? 2 : 1));
    if (drugHeal) this.heal(this.vitalityMax);
    if (this.crownHas("wheat") || (this.data.scene === "House" && this.wreathHas("wheat"))) this.heal(1); // Demeter's wheat: health
    const haven = this.data.scene === "House" && th("haven"); if (haven) this.heal(this.vitalityMax * 0.25); // Healing Haven
    const legend = thUse("recovery"); if (legend) { this.heal(this.vitalityMax); this.data.fatigue = 0; } // Legendary Recovery
    const healed = this.data.vitality - v0;
    this.data.clock = 0;
    this.data.day += 1;
    if (this.data.day > this.month.days) {
      this.data.day = 1;
      this.data.month = (this.data.month + 1) % 12;
      if (this.data.month === 0) this.data.year += 1;
    }
    this.essence = { ...this.essenceMax };
    const notes: string[] = []; if (venNote) notes.push(venNote);
    // A year older? Then perhaps a Life Stage older; and at home, the parents' morning.
    const grew = growUp(this); notes.push(...grew); if (grew.length) { this.essenceMax = essencePools(this.data.aretai); this.essence = { ...this.essenceMax }; }
    notes.push(...familyDawn(this, this.data.scene));
    notes.push(...this.reckonings());
    notes.push(...threadDawn(this));
    { const fd = flawDawn(); if (fd) notes.push(fd); }
    // A swarm left in a basket overnight is gone; in spring your own bees may swarm.
    if (this.count("BeeSwarm") > 0) { this.removeItem("BeeSwarm", this.count("BeeSwarm")); notes.push("The swarm you carried left your basket in the night, looking for a home of its own."); }
    if (this.month.season === "Spring" && this.hives() > 0 && Math.random() < 0.12 + 0.03 * this.hives()) { this.data.farmSwarm = this.dayNumber; notes.push("Your bees are swarming! A dark cluster hangs in the olive by the hive. Catch it today with a basket (and smoke, if you're wise), or it will fly."); }
    if (legend) notes.push("You sleep as heroes sleep, and wake whole and rested. (Legendary Recovery)");
    if (haven) notes.push("Your home holds you close: you wake mended. (Healing Haven)");
    if (drugged) notes.push(drugHeal ? "The poppy's sleep held you all night, deep and dreamless. You wake wholly rested, and whole." : "The poppy's sleep held you all night, deep and dreamless. You wake wholly rested.");
    if (comfort >= 3) notes.push(comfort >= 8 ? "Your home is warm and full of good things, and you wake deeply rested." : comfort >= 5 ? "Your home is snug, and you wake well rested." : "Your home is getting cozy, and you sleep a little better for it.");
    // Requests not met in time lapse, and the asker is a little let down.
    for (const q of [...this.data.requests]) if (this.dayNumber > q.due) {
      this.data.requests.splice(this.data.requests.indexOf(q), 1);
      const kind = this.warded("Aphrodite") || this.grace("Aphrodite") >= 7;
      if (!kind) this.addRel(q.from, -1);
      notes.push(`${VILLAGERS[q.from].name}'s request lapsed${kind ? "" : ` (-1 with ${VILLAGERS[q.from].name})`}.`);
      if (q.kind === "deliver") this.removeItem("Parcel", 1);
    }
    // Crops grow on nights their soil is moist (watered or rained on in the last few days), and wither after too many
    // dry ones, or out of season.
    const moist = (this.data.moist ??= {});
    for (const [k, v] of Object.entries(this.data.ground)) if (v === "wet") moist[k] = MOIST_NIGHTS;
    for (const k of Object.keys(moist)) if (!(k in this.data.ground)) delete moist[k]; // (no longer worked soil)
    let withered = 0, blighted = 0, dried = 0, yellowed = 0, perked = 0;
    const tday = this.dayNumber - 1 /* (the day just ended) */, landSkill = LAND_SKILL + this.boon("Demeter"), dgrace = this.grace("Demeter"), dward = this.warded("Demeter");
    for (const [k, c] of Object.entries(this.data.crops)) {
      if (c.withered) continue;
      const def = CROPS[c.id];
      if (!def.seasons.includes(this.month.season)) { c.withered = true; withered++; continue; }
      const ripeAt = c.picks > 0 && def.regrow ? def.regrow : def.days;
      if (c.growth >= ripeAt) continue; // ripe: it waits for you
      if (this.data.ground[k] === "wet") tend(c, landSkill, tday); // rain, a friend, a song: the land's own tending (if your hand didn't today)
      const before = standing(c), had = c.tends ?? 0; settle(c); // (yesterday's watering shows only now, in the morning)
      if (had >= 1 && (c.tends ?? 0) >= 2) { if (before >= SICKLY && standing(c) < SICKLY) yellowed++; else if (before < BAR_FINE && standing(c) >= BAR_FINE) perked++; }
      if (Math.random() < witherChance(c, dgrace, dward || !!this.data.champ?.Demeter?.home)) { /* (Demeter's golden ear on your altar: no crop of yours sickens) */ c.withered = true; c.diedDay = tday; blighted++; continue; } // a sickly crop may die on any night
      if ((moist[k] ?? 0) > 0 || this.warded("Demeter")) { c.growth += (this.grace("Demeter") >= 7 && Math.random() < 0.5) || (this.count("EleusisEar") && Math.random() < 0.15) ? 2 : 1; c.growth = Math.min(c.growth, ripeAt); c.dryStreak = 0; } // Demeter's protection waters them; her blessing hastens them
      else { c.dryNights++; c.dryStreak++; if (c.dryStreak >= DRY_LIMIT + (this.blessed("crop") ? 2 : 0)) { c.withered = true; c.diedDay = tday; withered++; dried++; } }
    }
    if (withered) notes.push(`${withered} planting${withered > 1 ? "s" : ""} withered.`);
    if (dried) notes.push(this.slight("Demeter", "dried", "crops left to wither for want of water", 1, true)); // (out of season is no one's fault)
    if (blighted) notes.push(`${blighted === 1 ? "A planting" : `${blighted} plantings`} sickened and died in the night.`);
    if (yellowed) notes.push(`${yellowed === 1 ? "One of your plantings has" : `${yellowed} of your plantings have`} yellowed overnight: the watering didn't take.`);
    if (perked) notes.push(`${perked === 1 ? "One of your plantings stands" : `${perked} of your plantings stand`} greener this morning for yesterday's care.`);
    for (const k of Object.keys(moist)) if (--moist[k] <= 0) delete moist[k]; // a night's drying
    notes.push(...rustleDawn(this)); // owners following a stolen flock's trail
    notes.push(...champDawn(this)); // the gods' callings, and their gifts
    notes.push(...this.divineDawn());
    // The miller's cart calls at dawn: it takes what you left in the pithos and brings what you ordered.
    if (this.data.outbox.length) {
      let earned = 0;
      const hermes = Math.max(0.5, 1 + 0.05 * this.boon("Hermes") + (this.hasFine("MarbleHerm") ? 0.05 : 0)); // Hermes' favor in the market (and his herm at your gate)
      earned = cartValue(this.data.outbox, hermes);
      this.data.silver += earned; this.data.outbox = [];
      notes.push(`The miller's cart took your goods and left ${money(earned)} in the pithos.`);
    }
    if (this.data.orders.length) {
      let waiting = false;
      for (const o of this.data.orders) { const left = this.addItem(o.id, o.qty); if (left) { this.data.outbox.push({ id: o.id, qty: left }); waiting = true; } }
      notes.push(`Seeds arrived: ${this.data.orders.map((o) => `${o.qty} ${ITEMS[o.id].name}`).join(", ")}.${waiting ? " Your pack was full: the rest wait in the miller's cart." : ""}`);
      this.data.orders = [];
    }
    for (const k of Object.keys(this.data.ground)) if (this.data.ground[k] === "wet") this.data.ground[k] = "tilled";
    if (this.data.champ?.Hephaestus?.home) { let n = 0; for (const k of Object.keys(this.data.ground)) if (this.data.ground[k] === "tilled") { this.data.ground[k] = "wet"; n++; } if (n) notes.push("Before you were up, your golden handmaid went down the furrows with the jar: every bed is watered."); }
    // The new day's weather. Rain waters every tilled bed for you.
    this.data.weather = this.data.nextWeather ?? rollWeather(this.month.season, 1 + Math.floor(Math.random() * 12));
    this.data.nextWeather = this.data.forecast?.shift() ?? rollWeather(this.month.season, 1 + Math.floor(Math.random() * 12));
    // An enthralled shade is always testing its binding.
    const bs = this.data.boundShade;
    if (bs && !bs.willing && Math.random() < 0.06) { this.data.boundShade = null; notes.push(`In the night, ${bs.name} slipped its binding and is gone. The vessel is cold and empty.`); }
    if (this.grace("Apollo") >= 4) notes.push(this.apolloDream());
    else if (!collapsed) { // Ourania: reading the dawn sky for tomorrow's weather
      const our = this.data.aretai.Ourania ?? 3, roll = 1 + Math.floor(Math.random() * 12), need = Math.min(12, our + 1 + this.ex("meteorology")); this.practice("meteorology", 1);
      const sky: Record<string, string> = { clear: "fair weather", rain: "rain", cloudy: "a grey, overcast day", wind: "wind", mist: "morning mist", storm: "a storm" };
      if (roll <= need) notes.push(`You read the dawn sky: tomorrow will bring ${sky[this.data.nextWeather ?? "clear"] ?? "weather"}. (Ourania d12 ${roll}, needed 1–${need})`);
    }
    if (this.data.weather === "rain") {
      for (const k of Object.keys(this.data.ground)) if (this.data.ground[k] === "tilled") this.data.ground[k] = "wet";
      notes.push("Rain is falling: the fields are watered.");
    } else if (this.data.weather !== "clear") notes.push(`${WEATHER_WORD[this.data.weather]} today.`);
    notes.push(...childDawn(this, this.data.scene === "House" && !collapsed && !rough));
    notes.push(...daimonDawn(this));
    notes.push(...hamletDawn(this));
    notes.push(...threatDawn(this)); // (the households' morning: after the rain, so a laborer waters only what it didn't)
    // (Dec 21) The dead man who cannot speak: the first dream of the road down (katabasis.ts), once, when the time is right.
    if (!collapsed && kataWants(this.data, this.dayNumber) && Math.random() < 0.5) {
      const young = !!this.data.family?.parents.some((p) => !p.female);
      const k: KataRec = this.data.kata = { stage: 1, seek: makeSeek(this.data.seed ^ 0x6a7a, young, FATHER_NAMES), dreamDay: this.dayNumber };
      notes.push(dreamText(k.seek!)); this.data.lastDream = notes[notes.length - 1]; this.data.dreamDay = this.dayNumber;
      this.data.currencies.Pathos += 1; notes.push(`+1 Pathos: ${young ? "your grandfather" : "your father"}, who could not speak.`);
    } else
    // Dreams, about one night in five. Some circle your hidden doom; a god who knows you well may stand by your bed.
    if (!collapsed && Math.random() < 0.4) {
      this.data.dreamDay = this.dayNumber;
      const told = notes.length;
      const b = this.data.birth;
      const best = Object.entries(this.data.favor).filter(([g]) => OMEN_MEANING[g]).sort((x, y) => y[1] - x[1])[0];
      if (b && Math.random() < 0.2) notes.push(MOROS_DREAMS[b.moros[0]] ?? DREAMS[0]);
      else if (best && best[1] >= 4 && Math.random() < 0.25) {
        this.data.omen = { day: this.dayNumber, god: best[0], good: true, noticed: true, read: true };
        notes.push(`You dream of ${best[0]} standing at the foot of your bed, saying nothing, smiling.`, OMEN_MEANING[best[0]][0]);
      } else notes.push(dreamFor(this));
      this.data.lastDream = notes[told]; /* (the dawn screen sets the dream apart) */
    }
    // Artemis wants her share of every deer.
    if (this.data.deerDebt > 0) {
      const n = this.data.deerDebt; this.data.deerDebt = 0;
      this.data.favor.Artemis = Math.max(-12, (this.data.favor.Artemis ?? 0) - n); this.data.currencies.Hubris += n;
      notes.push(`Artemis is angered: you took her deer and gave her no share. (Artemis -${n}, +${n} Hubris)`);
    }
    if (this.data.smithJob && this.dayNumber === this.data.smithJob.ready) notes.push("Lykos the smith has finished your tool. Collect it at the smithy.");
    this.chores(notes);
    // Wonders settling: a Pneuma check each night, or the working distorts a little. A flame that has gone a season without blood dies.
    for (const [item, list] of Object.entries(this.data.wonders.on)) for (const e of [...list]) {
      const nm = `${ITEMS[item]?.name.toLowerCase() ?? item}`;
      if (e.settleUntil !== undefined) {
        const roll = 1 + Math.floor(Math.random() * 12), a = this.data.aretai.Pneuma ?? 3;
        if (roll + a < 7) {
          if (e.tier > 1 && Math.random() < 0.5) { e.tier = (e.tier - 1) as 1 | 2; notes.push(`The ${WONDERS[e.id].name} settling in your ${nm} drifted in the night and came out weaker. (Pneuma d12 ${roll} + ${a} vs 7)`); }
          else { e.quirk = DISTORTIONS[Math.floor(Math.random() * DISTORTIONS.length)]; notes.push(`The ${WONDERS[e.id].name} in your ${nm} settled a little wrong: ${e.quirk.toLowerCase()} (Pneuma d12 ${roll} + ${a} vs 7)`); }
        }
        if (e.settleUntil <= this.dayNumber) { delete e.settleUntil; notes.push(`The ${WONDERS[e.id].name} in your ${nm} has settled. It is fully yours now.`); }
      }
      if (e.id === "flame" && e.fed !== undefined) {
        const hungry = this.dayNumber - e.fed;
        if (hungry > 90) { list.splice(list.indexOf(e), 1); notes.push(`The fire in your ${nm} has gone out: a season without blood, and the binding failed.`); }
        else if (hungry === 60) notes.push(`The fire in your ${nm} burns low. It wants blood.`);
      }
    }
    let hungryN = 0;
    // The working animals at home eat from the manger too (those out with you graze where you sleep).
    for (const b of this.data.beasts) {
      if (!BEASTS[b.kind].grazes || (b.follow && rough)) continue;
      if (this.data.manger >= 1) this.data.manger--;
      else if (this.warded("Hera")) { /* Hera keeps the household fed */ }
      else { b.hungry = this.dayNumber; hungryN++; notes.push(`${b.name} the ${BEASTS[b.kind].name} went hungry in the night: the manger was empty.`); }
    }
    // The goats eat and drink in the night; a goat that goes without gives no milk. One that grazed her fill
    // out on the farm today needs only water.
    const today = this.dayNumber;
    for (const g of this.data.goats) {
      const grazed = g.grazedDay !== undefined && today - g.grazedDay <= 1, k = g.cow ? 2 : 1; // (cattle eat and drink twice what a goat does)
      if (grazed && this.data.trough >= k) { this.data.trough -= k; g.fed = true; }
      else if (this.data.manger >= k && this.data.trough >= k) { this.data.manger -= k; this.data.trough -= k; g.fed = true; }
      else if (this.warded("Hera")) { g.fed = true; } // Hera keeps the household fed
      else { g.fed = false; g.affection = Math.max(0, g.affection - 1); hungryN++; notes.push(`${g.name} went hungry or thirsty in the night.`); }
    }
    // Hera keeps the household: beasts left hungry are a household neglected (a child's parents feed them).
    if (hungryN && !(this.data.lifeStage <= 2 && !!this.data.family?.parents?.length)) notes.push(this.slight("Hera", "unfed", `your animals left hungry in the night`, 1, true));
    // The horse barn: fiber left out last evening, and a horse left out in the world comes home in the night.
    if (this.data.barnCall !== undefined && this.data.barnCall < today && this.data.placed.some((p) => p.id === "HorseBarn")) {
      this.data.barnCall = undefined;
      const back: string[] = [];
      for (const b of this.data.beasts) if (b.kind === "steed" && b.wait) { b.wait = undefined; b.follow = false; b.inBoat = false; back.push(b.name); }
      const c = this.data.companion; const barn = this.data.placed.find((p) => p.id === "HorseBarn")!;
      if (c && /horse|pegasus/i.test(c.kind) && c.stay && c.stay.scene !== "Farm") { c.stay = { scene: "Farm", wx: 0, wy: 0, x: barn.x * 16 + 8, y: (barn.y + 1) * 16 + 6 }; back.push(c.name); }
      notes.push(back.length ? `${back.join(" and ")} came home in the night, and stand${back.length > 1 ? "" : "s"} in the barn with the fiber you left.` : "The fiber you left at the barn is untouched: no horse of yours was out to come home.");
    }
    // The young grow up; in spring a well-kept ewe or nanny bears a lamb or a kid, if there is room in the flock.
    for (const g of this.data.goats) if (g.born !== undefined && today - g.born === GROW_DAYS) notes.push(g.cow ? `${g.name} is grown now: ${g.male ? "a young bull" : "a young heifer"}, with a place of ${g.male ? "his" : "her"} own in the herd.` : `${g.name} is grown now: ${g.sheep ? "a young ewe" : "a young nanny"}, with a place of her own in the flock.`);
    const bull = this.data.goats.some((g) => g.cow && g.male && (g.born === undefined || today - g.born >= GROW_DAYS));
    if (this.month.season === "Spring") for (const g of [...this.data.goats]) {
      if (this.flockUsed >= this.flockMax - (g.cow ? 1 : 0)) continue;
      if (g.cow) {
        // A cow calves in spring if there's a grown bull in the herd: a heifer or a bull calf.
        if (g.male || !bull || (g.born !== undefined && today - g.born < GROW_DAYS * 3) || g.bredYear === this.data.year || !g.fed || g.affection < 3 || Math.random() > 0.06) continue;
        g.bredYear = this.data.year; g.kiddedDay = today;
        const male = Math.random() < 0.5, pool = (male ? ["Moschos", "Tauriskos", "Boukolion", "Keraon"] : ["Damalis", "Moschion", "Portis", "Boidion"]).filter((n) => !this.data.goats.some((o) => o.name === n));
        const name = pool[Math.floor(Math.random() * pool.length)] ?? (male ? "Moschos" : "Damalis");
        this.data.goats.push({ name, tint: g.tint, affection: Math.min(10, g.affection - 1), fed: true, pettedDay: -1, milkedDay: -1, cow: true, male, red: g.red, born: today, dam: g.name });
        notes.push(`In the night ${g.name} calved: a ${male ? "bull calf" : "heifer"}, up on her long legs by morning and nosing at her mother. You call ${male ? "him" : "her"} ${name}.`);
        continue;
      }
      if ((g.born !== undefined && today - g.born < GROW_DAYS * 3) || g.bredYear === this.data.year || !g.fed || g.affection < 3) continue;
      if (Math.random() > 0.07 + (this.blessed("flock") ? 0.05 : 0)) continue;
      g.bredYear = this.data.year; g.kiddedDay = today;
      const names = (g.sheep ? SHEEP_NAMES : KID_NAMES).filter((n) => !this.data.goats.some((o) => o.name === n));
      const name = names[Math.floor(Math.random() * names.length)] ?? (g.sheep ? "Arnion" : "Eriphos");
      const tint = g.sheep ? [0xffffff, 0xf2ead8, 0xd8cdb8][Math.floor(Math.random() * 3)] : g.tint;
      this.data.goats.push({ name, tint, affection: Math.min(10, g.affection - 1), fed: true, pettedDay: -1, milkedDay: -1, sheep: g.sheep, shornDay: today, born: today, dam: g.name });
      notes.push(`In the night ${g.name} gave birth: a ${g.sheep ? "lamb" : "kid"}, wobbling on her new legs by morning. You call her ${name}.`);
    }
    return { hoursSlept, recovered, healed, notes };
  }

  /** Set when something just went into a donkey's panniers (the scene says so once). */
  toPanniers = "";
  say(text: string) {
    this.messages.push({ text, t: 0 }); SOUND.checkFlourish(text); // (Dec 29) a check's result in the line: a small flourish
    // Everything said is kept a while, so it can be read again (L).
    let day = 0, when = "";
    try { day = this.dayNumber; when = this.timeLabel(); } catch { /* before a life has begun */ }
    const last = this.history[this.history.length - 1];
    if (last && last.text === text && last.day === day) last.n++;
    else { this.history.push({ text, day, when, n: 1 }); if (this.history.length > 200) this.history.splice(0, this.history.length - 200); }
  }

  // ---- saving ----
  /** Which of the three threads (save slots) this life is kept in. Slot 0 keeps the old key, so older saves carry on. */
  static slot = (() => { try { const n = Number(localStorage.getItem(LAST_KEY)); return n >= 0 && n < SLOTS ? n : 0; } catch { return 0; } })();
  save(): boolean {
    this.data.savedAt = Date.now();
    try { localStorage.setItem(slotKey(GameState.slot), JSON.stringify(this.data)); localStorage.setItem(LAST_KEY, String(GameState.slot)); return true; } catch { return false; }
  }
  static load(slot = GameState.slot): SaveData | null {
    try { const s = localStorage.getItem(slotKey(slot)); return s ? JSON.parse(s) as SaveData : null; } catch { return null; }
  }
  static clearSave(slot = GameState.slot) { try { localStorage.removeItem(slotKey(slot)); } catch { /* storage unavailable */ } }
  /** A line for the list of lives: who, how old, when in their life, and when last played. */
  static slotInfo(slot: number): { name: string; line: string; savedAt: number } | null {
    const d = GameState.load(slot); if (!d) return null;
    try {
      const g = new GameState(d), when = d.savedAt ? new Date(d.savedAt) : null;
      return { name: g.data.name || "Someone", savedAt: d.savedAt ?? 0,
        line: `${g.stage.name}, ${g.age}  ·  ${g.dateLabel().split(" · ").slice(0, 3).join(" · ")}${when ? `  ·  played ${when.toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : ""}` };
    } catch { return { name: d.name || "Someone", line: "(an older life)", savedAt: d.savedAt ?? 0 }; }
  }
}

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A sign on one screen of a far place one or two screens on. */
export interface HintRec { key: string; target: string; tx: number; ty: number; f?: number }

/** (Dec 29) No flourishes while a night passes (the dawn's drift and dealings are told on the dawn screen). */
{
  const sleep0 = GameState.prototype.sleep;
  GameState.prototype.sleep = function (this: GameState, ...a: Parameters<typeof sleep0>) { SOUND.hush++; try { return sleep0.apply(this, a); } finally { SOUND.hush--; } };
}
