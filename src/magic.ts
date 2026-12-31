/**
 * The shape of magic (Thaumas, "Magical Quality Modifiers"): what kinds of working an art is, how the sky's hours,
 * moons and seasons favor or hinder each kind, which places are places of power for which kinds, and how strongly
 * each component resonates with each kind. main.ts adds these up in a rite's plan (UIScene.ritualParts).
 *
 * Every number here is a bonus: + makes the working likelier (lowers its CRs), − harder.
 */
import { HERBS } from "./pharmakeia";

export type Kind =
  | "creation" | "curse" | "travel" | "enhancement" | "healing" | "binding" | "transformation" | "divination" | "protection"
  | "beginnings" | "death" | "power" | "communication" | "spirits" | "sleep" | "vision" | "growth"
  | "fire" | "water" | "air" | "earth" | "love" | "beasts" | "concealment" | "purification" | "blessing";

export const KIND_NAME: Record<Kind, string> = {
  creation: "creation", curse: "curses", travel: "travel", enhancement: "enhancement", healing: "healing", binding: "binding", transformation: "transformation",
  divination: "divination", protection: "protection", beginnings: "beginnings", death: "death", power: "power", communication: "communication", spirits: "spirits",
  sleep: "sleep", vision: "vision", growth: "growth", fire: "fire", water: "water", air: "air", earth: "earth", love: "love", beasts: "beasts",
  concealment: "concealment", purification: "purification", blessing: "blessing",
};

/** The sky's hours (Thaumas' Timeframe Modifiers), with an eclipse added: when each holds is main.ts skyNow's business. */
export interface SkySource { id: string; label: string; god: string; mods: Partial<Record<Kind, number>> }
export const SKY: SkySource[] = [
  { id: "New moon", label: "the new moon", god: "Hecate", mods: { creation: -2, curse: 2, travel: -1, concealment: 2 } },
  { id: "Waxing moon", label: "the waxing moon", god: "Hera", mods: { enhancement: 1, healing: 2, binding: -1, growth: 1 } },
  { id: "Full moon", label: "the full moon", god: "Artemis", mods: { transformation: 2, divination: 3, travel: 1, beasts: 1, concealment: -2 } },
  { id: "Waning moon", label: "the waning moon", god: "Aphrodite", mods: { binding: 1, protection: 2, healing: -1, love: 1 } },
  { id: "dawn", label: "dawn", god: "Hephaestus", mods: { travel: 1, beginnings: 1, creation: 2, death: -2, purification: 1 } },
  { id: "midday", label: "midday", god: "Apollo", mods: { power: 1, divination: 2, communication: 2, spirits: -3, concealment: -2 } },
  { id: "dusk", label: "dusk", god: "Dionysus", mods: { enhancement: 1, death: 2, transformation: 2, growth: -2, love: 1 } },
  { id: "midnight", label: "midnight", god: "Hades", mods: { sleep: 1, binding: 1, spirits: 3, vision: -2, concealment: 2 } },
  { id: "Spring", label: "spring", god: "Persephone", mods: { water: 1, air: 2, growth: 2, divination: -1, beasts: 1 } },
  { id: "Summer", label: "summer", god: "Zeus", mods: { air: 1, fire: 2, transformation: 2, binding: -1, power: 1 } },
  { id: "Autumn", label: "autumn", god: "Demeter", mods: { fire: 1, earth: 2, binding: 2, growth: -1 } },
  { id: "Winter", label: "winter", god: "Poseidon", mods: { earth: 1, water: 2, death: 2, transformation: -1 } },
  { id: "sunEclipse", label: "the sun eaten (an eclipse)", god: "Hecate", mods: { transformation: 3, travel: 3, divination: 2, spirits: 3, curse: 2, concealment: 3 } },
  { id: "moonEclipse", label: "the moon bloodied (an eclipse)", god: "Hecate", mods: { transformation: 3, divination: 3, spirits: 2, binding: 2, death: 2 } },
];
/** What one sky source gives a working of these kinds: the sum, held to ±4. */
export function skyFor(src: SkySource, kinds: Kind[]): number {
  const n = kinds.reduce((s, k) => s + (src.mods[k] ?? 0), 0);
  return Math.max(-4, Math.min(4, n));
}

/** Places of power: what each is good for (any art gets the best that fits it, unless it names the place itself). */
export const PLACE_POWER: Record<string, { label: string; mods: Partial<Record<Kind, number>> }> = {
  crossroads: { label: "a crossroads, Hecate's ground", mods: { spirits: 3, travel: 2, curse: 2, binding: 2, transformation: 1, concealment: 1 } },
  deadGround: { label: "the ground of the dead", mods: { death: 3, spirits: 2 } },
  peak: { label: "a sacred peak, near the gods", mods: { divination: 3, air: 3, power: 1, communication: 2, purification: 1 } },
  sacredSpring: { label: "a sacred spring", mods: { healing: 3, water: 3, purification: 3, beginnings: 1 } },
  cave: { label: "a cave, where the boundary is thin", mods: { spirits: 2, divination: 2, earth: 2, concealment: 2 } },
  sea: { label: "the sea's edge, Poseidon's", mods: { water: 3, travel: 1, purification: 2 } },
  wildwood: { label: "the wild forest", mods: { beasts: 3, transformation: 3, growth: 2, concealment: 2 } },
  delphi: { label: "Delphi, the navel of the world", mods: { divination: 5, purification: 3, communication: 3, blessing: 2 } },
  temple: { label: "a god's shrine", mods: { blessing: 2, protection: 2, communication: 2, purification: 1 } },
  lair: { label: "a monster's lair, where the old powers linger", mods: { transformation: 2, power: 2, curse: 1 } },
  home: { label: "your own home", mods: { protection: 2, blessing: 1, healing: 1, sleep: 1 } },
};
export function placeFor(id: string, kinds: Kind[]): number {
  const p = PLACE_POWER[id]; if (!p) return 0;
  return Math.max(0, ...kinds.map((k) => p.mods[k] ?? 0));
}

/**
 * How strongly things resonate with each kind of working (Thaumas' Component Reference, as far as the game has
 * the things). The herb-Art's aspects count too: healing → healing, warding → protection, and so on.
 */
const RES: Record<string, Partial<Record<Kind, number>>> = {
  OliveOil: { blessing: 2, protection: 1, healing: 1 }, Wine: { transformation: 1, blessing: 1, communication: 1, love: 1 }, Honey: { healing: 2, blessing: 1, beasts: 1 },
  Salt: { protection: 2, purification: 2 }, Frankincense: { divination: 3, blessing: 2, communication: 2, purification: 2 }, Myrrh: { love: 2, death: 2, blessing: 2 },
  Lead: { curse: 2, binding: 1 }, GoldDust: { blessing: 2, power: 1, divination: 1 }, NativeSilver: { purification: 2, protection: 1, vision: 1 },
  Copper: { enhancement: 1, power: 1 }, Obsidian: { vision: 1, curse: 1, binding: 1 }, Marble: { creation: 1, blessing: 1 }, Lodestone: { binding: 3, travel: 1 },
  Laurel: { divination: 2, protection: 1, purification: 1 }, Asphodel: { death: 3, spirits: 2 }, Mandrake: { love: 3, growth: 2, sleep: 1 },
  Hellebore: { transformation: 2, purification: 2 }, OakLeaves: { power: 1, protection: 1 }, WildRose: { love: 3 }, Saffron: { fire: 2, blessing: 1 },
  Milk: { healing: 1, growth: 1, beasts: 1 }, Wool: { protection: 1 }, Horn: { power: 2, beasts: 1 }, Tusk: { protection: 2, power: 1 }, Hide: { beasts: 1, transformation: 1 },
  Feather: { air: 1, travel: 1 }, EagleFeather: { air: 3, divination: 2, travel: 1, communication: 1 }, PegasusFeather: { air: 4, travel: 4, blessing: 2 },
  FoxFur: { concealment: 3, transformation: 1 }, SnakeSkin: { transformation: 2, healing: 1, beasts: 1 }, Venom: { curse: 3 },
  LionPelt: { power: 3, transformation: 2, beasts: 1 }, StymphalianFeather: { power: 3, enhancement: 2, air: 1 }, GryphonFeather: { air: 3, power: 2, protection: 1 }, PhoenixFeather: { fire: 4, beginnings: 3, healing: 1 }, PhoenixAsh: { healing: 4, beginnings: 2 }, BasiliskCrest: { death: 3, binding: 2, curse: 1 }, ChimaeraGland: { fire: 4, transformation: 3, power: 2 },
  HydraBlood: { healing: 5, transformation: 2, curse: 2 }, GraiaiEye: { vision: 4, divination: 4 }, Amber: { protection: 2, blessing: 1 }, Coral: { protection: 2, water: 2 },
  Sulphur: { purification: 3 }, Pearl: { water: 2, love: 1, blessing: 1 }, Antler: { beasts: 2, growth: 1 }, Cypress: { death: 2, protection: 1 },
};
const ASPECT_KIND: Record<string, Kind> = { healing: "healing", cleansing: "purification", sleep: "sleep", sight: "divination", warding: "protection", love: "love", courage: "power", venom: "curse" };
/** A thing's resonance with each kind. */
export function resonance(id: string): Partial<Record<Kind, number>> {
  const out: Partial<Record<Kind, number>> = { ...(RES[id] ?? {}) };
  for (const [a, n] of Object.entries(HERBS[id]?.aspects ?? {})) { const k = ASPECT_KIND[a]; if (k && (out[k] ?? 0) < (n ?? 0)) out[k] = n; }
  return out;
}
/** How much a thing gives a working of these kinds (its best fit). */
export function resonanceFor(id: string, kinds: Kind[]): number {
  const r = resonance(id); return Math.max(0, ...kinds.map((k) => r[k] ?? 0));
}
/** Things given freely by a living creature (+2), or from a famous monster or hero (+3). */
export const GRADE: Record<string, { label: string; n: number }> = {
  PegasusFeather: { label: "given willingly", n: 2 },
  ChimaeraGland: { label: "from a legend", n: 3 }, HydraBlood: { label: "from a legend", n: 3 }, GraiaiEye: { label: "from a legend", n: 3 }, StymphalianFeather: { label: "from a legend", n: 1 }, GryphonFeather: { label: "from a legend", n: 1 }, PhoenixFeather: { label: "from a legend", n: 1 }, PhoenixAsh: { label: "from a legend", n: 1 }, BasiliskCrest: { label: "from a legend", n: 1 },
};

/** An art's own condition that stands for one of the sky's hours (then the sky table doesn't count that hour twice). */
export const SKY_COVERS: Record<string, string[]> = {
  newmoon: ["New moon"], fullMoon: ["Full moon"], fullmoon: ["Full moon"], deepnight: ["midnight"], midnight: ["midnight"], dawn: ["dawn"], morning: ["dawn"],
  noon: ["midday"], noonWild: ["midday"], dusk: ["dusk", "dawn"], twilight: ["dusk"], edges: ["dusk", "dawn"], spring: ["Spring"], beastSeason: ["Spring", "Autumn", "Winter"],
};
/** An art's own condition that stands for a place of power (likewise). */
export const PLACE_COVERS: Record<string, string[]> = {
  crossroads: ["crossroads"], deadGround: ["deadGround", "crossroads"], cave: ["cave"], high: ["peak"], peak: ["peak"], heights: ["peak"], seaDawn: ["sea"], sea: ["sea"],
  wildwood: ["wildwood"], shadowed: ["wildwood", "cave"], delphi: ["delphi", "temple"], temple: ["temple"], sacredSpring: ["sacredSpring"], lair: ["lair"], home: ["home"], familiar: ["home"], waterNear: ["sacredSpring"],
};
/** Which of an art's conditions are places (shown under the place in a rite's plan). */
export const PLACE_IDS = new Set([...Object.keys(PLACE_COVERS), "meadow", "deep", "sameSpot"]);
/** When an eclipse falls: about three a year, at noon of a new-moon day (the sun) or at midnight of a full moon (the moon). */
export function eclipseOn(seed: number, dayNumber: number, dayOfMonth: number): "sun" | "moon" | null {
  if (dayOfMonth !== 1 && dayOfMonth !== 15) return null;
  let h = (seed ^ Math.imul(dayNumber, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
  if (h % 100 >= 14) return null;
  return dayOfMonth === 1 ? "sun" : "moon";
}
