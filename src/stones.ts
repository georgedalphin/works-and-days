/**
 * Rare stones and metals (Core Rules: Minerals, Stones & Metals; Thaumas: Metals & Minerals).
 * Rock crystal, sulphur, lead, native silver, electrum, marble, red coral and salt join the obsidian, copper,
 * gold dust, lodestone and pearls already in the world. They come from cave veins (by the kind of cave),
 * from outcrops in the far lands, and as finds. Each belongs to a god: laid into that god's rite, it lowers
 * every check, and some strengthen a wonder at the forge. Some are worked into things of their own.
 */
import { ITEMS, RECIPES } from "./data";
import { FORAGE } from "./forage";
import { LORE } from "./lore";
import { HERBS } from "./pharmakeia";
import { FIND_TABLES } from "./omens";

const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

interface StoneDef {
  item: string; name: string; greek: string; value: number; kind: "find" | "material"; desc: string;
  lore?: { id: string; vague: string; rarity: "Common" | "Uncommon" | "Rare"; found: string; patron: string; mundane: string; magical: string; habits: string };
}

const STONES: StoneDef[] = [
  { item: "RockCrystal", name: "Rock crystal", greek: "krystallos", value: 18, kind: "find",
    desc: "Clear as water and cold to the touch: the Hellenes think it ice frozen so hard it never thaws. Polished, it is a seer's lens. Apollo's and Artemis' stone.",
    lore: { id: "crystal", vague: "a clear, glassy stone", rarity: "Rare", found: "Sacred caves; high on the Sacred Mountains", patron: "Apollo", mundane: "A lens; a burning-glass; jewelry", magical: "Divination: a seer's crystal shows tomorrow", habits: "Grows in clusters of six-sided points in the walls of holy caves." } },
  { item: "Sulphur", name: "Sulphur", greek: "theion", value: 4, kind: "material",
    desc: "Yellow crust from the vents of the badlands and the deep caves. Burned, its choking fumes drive off miasma and the restless dead. Use it (Space) to purify yourself for a rite. It smells of Zeus' lightning.",
    lore: { id: "sulphur", vague: "a yellow crust that stinks", rarity: "Uncommon", found: "Rugged Badlands, Desolate Desert; chthonic caves", patron: "Zeus", mundane: "Fumigation; bleaching wool; medicine for the skin", magical: "Purification: the dead and miasma flee its smoke", habits: "Crusts round cracks where hot, foul air seeps out of the ground." } },
  { item: "Lead", name: "Lead", greek: "molybdos", value: 3, kind: "material",
    desc: "Soft, heavy grey metal from the cave veins. Cast into sling shot it hits harder than stone; scratched into a tablet and buried with the dead, it carries a curse. Hades' metal.",
    lore: { id: "lead", vague: "a grey, glinting vein in the rock", rarity: "Uncommon", found: "Common and chthonic caves", patron: "Hades", mundane: "Sling shot, net weights, clamps for stone", magical: "Curses (katadesmoi): +2 to binding a foe", habits: "Galena: heavy grey cubes that shine like dull mirrors when broken." } },
  { item: "NativeSilver", name: "Native silver", greek: "argyros", value: 20, kind: "find",
    desc: "Bright wires of silver threaded through the rock, deep down. Artemis' moon-metal: it wounds the dead and the moon-bound. Lykos can make a blade of it.",
    lore: { id: "silver", vague: "bright metal threads in the rock", rarity: "Rare", found: "The deeper levels of caves", patron: "Artemis", mundane: "Coin, cups, jewelry", magical: "+2 against the dead and lunar Terata; purification", habits: "Found only deep, in the second level of a cave." } },
  { item: "Electrum", name: "Electrum", greek: "elektron", value: 60, kind: "find",
    desc: "Pale gold, half silver: the metal of the first Lydian coins. It joins Apollo's gold to Artemis' silver, and seers prize it.",
    lore: { id: "electrum", vague: "a pale gold nugget", rarity: "Rare", found: "Deep in sacred caves", patron: "Hermes", mundane: "Coinage; the finest jewelry", magical: "+1 to divination; the twin gods' metal", habits: "A pale yellow seam deep in holy caves, where the water has worked a long time." } },
  { item: "Marble", name: "Marble", greek: "marmaros", value: 12, kind: "material",
    desc: "White stone with a sparkle in it, from outcrops on the holy mountains and the hills. Faced with marble, your household altar honors the gods better (+1 to what home prayer can earn). Zeus' stone.",
    lore: { id: "marble", vague: "a white, sparkling stone", rarity: "Uncommon", found: "Sacred Mountains, Mineral Hills", patron: "Zeus", mundane: "Temples, statues, altars", magical: "+1 architecture and beauty; Zeus' favor", habits: "Shows white through the turf where the mountain's bones come near the surface." } },
  { item: "Coral", name: "Red coral", greek: "korallion", value: 15, kind: "find",
    desc: "A branch of red coral from the sea floor. It sprang from the Gorgon's blood when Perseus laid her head on the seaweed. Worn, it turns aside the evil eye.",
    lore: { id: "coral", vague: "a red branch from the sea", rarity: "Uncommon", found: "Washed up on Coastal Waters' shores", patron: "Athena", mundane: "Beads, amulets; a styptic", magical: "Protection against the evil eye; children's amulets", habits: "Breaks loose in storms and washes up among the weed." } },
  { item: "Salt", name: "Salt", greek: "hals", value: 2, kind: "material",
    desc: "White salt scraped from the pans where the sea dries in the sun, or the crust of the desert. Sprinkled with barley at every sacrifice; it purifies and protects. Poseidon's and Demeter's.",
    lore: { id: "salt", vague: "a white crust on the ground", rarity: "Common", found: "Coastal Waters, Desolate Desert", patron: "Poseidon", mundane: "Seasoning; preserving fish and meat", magical: "+2 protection, +1 purification", habits: "Dries out in shallow pans by the sea in summer, and crusts the desert flats." } },
];

/** Things worked from the stones. */
const MADE: { item: string; name: string; greek: string; value: number; kind: "tool" | "material" | "find"; desc: string }[] = [
  { item: "BlackMirror", name: "Black mirror", greek: "katoptron", value: 40, kind: "tool",
    desc: "Obsidian ground flat and polished till it holds your face, darkly. Use it (Space) once a night to gaze for what the dead and the Fates know. Hecate's." },
  { item: "SeerCrystal", name: "Seer's crystal", greek: "krystallos", value: 50, kind: "tool",
    desc: "A lens of rock crystal in a copper ring. Use it (Space) once a day by daylight to read tomorrow's sky and a rumor of the land. Apollo's." },
  { item: "LeadShot", name: "Lead shot", greek: "molybdides", value: 1, kind: "material",
    desc: "Acorn-shaped sling bullets of cast lead. With a sling, they're loosed before stones and hit twice as hard." },
  { item: "CurseTablet", name: "Curse tablet", greek: "katadesmos", value: 2, kind: "find",
    desc: "A sheet of lead scratched with the names of the robbers of the roads, folded and pierced with a nail. Use it (Space) where the dead lie (a graveyard, a crossroads, a shade) to bind them: for ten days fewer brigands find you. Hubris, and the dead will remember." },
  { item: "CoralAmulet", name: "Coral amulet", greek: "periapton", value: 25, kind: "find",
    desc: "Red coral on a cord. Carried, it turns aside the evil eye: a god's trouble meant for you is turned away, half the time." },
];

for (const s of STONES) {
  ITEMS[s.item] = { id: s.item, name: s.name, greek: s.greek, value: s.value, kind: s.kind, desc: s.desc };
  if (s.lore) {
    const l = s.lore;
    LORE[l.id] = { id: l.id, name: s.name, vague: l.vague, category: "Mineral", rarity: l.rarity, found: l.found, patron: l.patron, season: "All year",
      mundane: l.mundane, magical: l.magical, habits: l.habits, full: "", perk: "—" }; // full: set below, from STONES_OF
  }
}
for (const m of MADE) ITEMS[m.item] = { id: m.item, name: m.name, greek: m.greek, value: m.value, kind: m.kind, desc: m.desc };

// The obsidian outcrops in the badlands and heights: the old find gets a home of its own.
LORE.obsidian = { ...LORE.obsidian, found: "Rugged Badlands, Dominating Heights; chthonic caves; broken stone", patron: "Hecate", magical: "+2 cutting and severing, +1 scrying (Hecate)",
  habits: "Black glass in the rock where the old fires of the earth cooled fast. Crafted with wood, it makes 6 arrows; ground flat, a black mirror." };

/** Outcrops and crusts in the wild: gathered like plants once you know them (study with Q). */
const DEPOSITS: { id: string; item: string; qty: number; regrow: number; terrains: number[]; weight: number }[] = [
  { id: "obsidian", item: "Obsidian", qty: 1, regrow: 8, terrains: [11, 12], weight: 1 },
  { id: "marble", item: "Marble", qty: 1, regrow: 10, terrains: [9, 4], weight: 1 },
  { id: "sulphur", item: "Sulphur", qty: 2, regrow: 6, terrains: [11, 8], weight: 1 },
  { id: "salt", item: "Salt", qty: 2, regrow: 4, terrains: [7, 8], weight: 2 },
  { id: "crystal", item: "RockCrystal", qty: 1, regrow: 20, terrains: [9], weight: 1 },
];
for (const d of DEPOSITS) FORAGE[d.id] = { id: d.id, item: d.item, qty: d.qty, regrow: d.regrow, months: ALL, terrains: d.terrains, bearsWhen: "any time", weight: d.weight };

// Finds: coral among the shore's wrack; a crystal now and then in broken stone.
FIND_TABLES.shore.push(["Coral", 2]);
FIND_TABLES.stone.push(["RockCrystal", 0.6]);

// In the mortar (Pharmakeia): what each stone lends a remedy.
Object.assign(HERBS, {
  RockCrystal: { aspects: { sight: 2, cleansing: 1 }, lore: "crystal" },
  Sulphur: { aspects: { cleansing: 3 }, lore: "sulphur", toxic: true },
  Lead: { aspects: { venom: 2 }, lore: "lead", toxic: true },
  NativeSilver: { aspects: { cleansing: 2, warding: 1 }, lore: "silver" },
  Electrum: { aspects: { sight: 2, warding: 1 }, lore: "electrum" },
  Coral: { aspects: { warding: 2, healing: 1 }, lore: "coral" },
  Salt: { aspects: { cleansing: 1, warding: 1 }, lore: "salt" },
});

RECIPES.push(
  { out: "BlackMirror", qty: 1, needs: [["Obsidian", 2], ["Wood", 1], ["Stone", 1]], desc: "Grind obsidian flat with sand and water, polish it, and set it in wood: a black mirror for scrying.", at: "workbench" },
  { out: "SeerCrystal", qty: 1, needs: [["RockCrystal", 1], ["Copper", 2]], desc: "A crystal ground to a lens and ringed in copper: a seer's glass.", at: "forge" },
  { out: "LeadShot", qty: 8, needs: [["Lead", 1]], desc: "Melt lead and pour it into clay moulds: a bag of sling bullets.", at: "kiln" },
  { out: "CurseTablet", qty: 1, needs: [["Lead", 1]], desc: "Beat a sheet of lead thin and scratch the names of your enemies into it." },
  { out: "SilverDagger", qty: 1, needs: [["NativeSilver", 2], ["Wood", 1], ["Hide", 1]], desc: "A blade of native silver that wounds the dead.", at: "forge" },
  { out: "CoralAmulet", qty: 1, needs: [["Coral", 1], ["Fiber", 1]], desc: "A branch of coral on a cord, against the evil eye." },
);

/**
 * Each god's stones. Laid into a rite whose patron is that god, a stone lowers every check by 2 (and is spent,
 * unless it is the kind you keep). Demeter takes the salt that goes with the barley at every sacrifice.
 */
export const STONES_OF: Record<string, string[]> = {
  Apollo: ["GoldDust", "RockCrystal", "Electrum"],
  Artemis: ["NativeSilver", "RockCrystal", "Electrum"],
  Hermes: ["Electrum", "Loadstone"],
  Hecate: ["Obsidian"],
  Hades: ["Lead", "Obsidian"],
  Zeus: ["Marble", "Sulphur"],
  Poseidon: ["Salt", "Coral"],
  Athena: ["Coral"],
  Hephaestus: ["Copper"],
  Aphrodite: ["Pearl"],
  Demeter: ["Salt"],
};
/** Stones you lay in but keep (they lend their power and stay yours). */
export const KEPT_STONES = new Set(["Loadstone"]);
function godsOf(item: string) { return Object.entries(STONES_OF).filter(([, l]) => l.includes(item)).map(([g]) => g); }
const STONE_GODS_TEXT: Record<string, string> = {};
for (const s of STONES) { const g = godsOf(s.item); if (g.length) STONE_GODS_TEXT[s.item] = g.length === 1 ? g[0] : `${g.slice(0, -1).join(", ")} or ${g[g.length - 1]}`; }
for (const s of STONES) if (s.lore) LORE[s.lore.id].full = `Laid into a rite of ${STONE_GODS_TEXT[s.item] ?? s.lore.patron}, it lowers every check by 2.`;

/** A stone a wonder can take at the forge (Thaumas: obsidian severs, lodestone draws back, silver and salt guard...): +2 to its checks. */
export const WONDER_STONE: Record<string, string> = {
  keen: "Obsidian", bane: "Obsidian", returning: "Loadstone", ghost: "NativeSilver", flame: "Sulphur",
  warding: "Salt", divine: "Electrum", living: "Coral", masterwork: "Marble",
};

/** Item ids that need icons (added to the icon sheet's order in textures.ts). */
export const STONE_ICON_IDS = [...STONES.map((s) => s.item), ...MADE.map((m) => m.item)];
/** The new things a cave vein can hold, by vein name. */
export const VEIN_ITEMS: Record<string, string> = { lead: "Lead", silver: "NativeSilver", crystal: "RockCrystal", sulphur: "Sulphur", electrum: "Electrum", obsidian: "Obsidian" };
