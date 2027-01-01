import Phaser from "phaser";

/** How far a chaser follows before giving up, as a share of its own giveUp: set by the scene from your Aiolos. */
export const PURSUIT = { mult: 1 };
export type Species = "cyclops" | "goat" | "hare" | "fox" | "bird" | "deer" | "boar" | "wolf" | "madhound" | "talos" | "ketos" | "porphyrion" | "python" | "hoplite" | "lykaon" | "bat" | "myrmex" | "eidolon" | "lampad" | "skiophos" | "melankyos" | "centaur" | "skeleton" | "empousa"
  | "heron" | "duck" | "gull" | "crab" | "jackal" | "scorpion" | "ibex" | "sheep" | "ram" | "bear" | "horse" | "bustard" | "eagle" | "pigeon"
  | "siren" | "sphinx" | "lion" | "stymphalian" | "strix" | "brigand" | "minotaur" | "bull" | "snake" | "pegasus" | "hydrahead" | "gorgon" | "nemean" | "chimaera" | "drakon" | "ladon" | "gcrab" | "gscorpion" | "gboar" | "gsnake" | "mormolyke" | "spartos" | "erinys"
  | "cerberus" | "kampe" | "poine" | "hind" | "swan" | "owl" | "dolphin" | "crow" | "tortoise" | "frog" | "grasssnake" | "peacock"
  | "basilisk" | "osteoborax" | "harpy" | "gryphon" | "lamia" | "panoplite" | "phoenix"
  | "cow" | "suncow" | "geryon" | "orthros";

/**
 * How well each creature hides in cover (brush, reeds, thorn, trees, rocks), against your Ourania. Big beasts hide
 * badly or not at all (−3 or less: never). Fliers and the tame are always seen.
 */
export const STEALTH: Partial<Record<Species, number>> = {
  cerberus: -6, kampe: -6, poine: 2, hare: 4, fox: 5, wolf: 4, madhound: 3, talos: 0, ketos: -4, porphyrion: -6, python: -6, hoplite: -2, lykaon: 2, jackal: 4, lion: 5, deer: 3, boar: 2, bear: 1, ibex: 3, ram: 2, horse: 0, bull: -1, bustard: 3, heron: 1, duck: 2,
  snake: 7, hind: 3, tortoise: 5, frog: 5, grasssnake: 6, peacock: 1, scorpion: 6, crab: 4, myrmex: 2, brigand: 3, centaur: 2, empousa: 6, strix: 6, skeleton: 1, eidolon: 7, lampad: 3, skiophos: 6, melankyos: 5,
  basilisk: 6, osteoborax: 3, harpy: 0, gryphon: 0, lamia: 4, panoplite: 1,
  sphinx: 3, siren: 2, minotaur: -3, cyclops: -6, pegasus: 0, hydrahead: -9, gorgon: 2, nemean: 3, chimaera: -2, drakon: -4, ladon: -4, gcrab: 0, gscorpion: 2, gsnake: 3, gboar: -2,
};
export const stealthOf = (k: Species) => STEALTH[k] ?? 2;

interface SpeciesDef {
  name: string;
  walk: number; // wandering speed, px/s
  flee: number; // fleeing speed
  scare: number; // how close the player can come before it bolts, px
  idle: [number, number]; // seconds spent idling between wanders
  body: [number, number, number, number]; // physics body w, h, offset x, y
  frameRate: number;
  aggression: number; // a d12 at or under this when it notices you means it comes at you
  charge: number; // charging speed, px/s
  damage: number; // Vitality a blow takes (scaled)
  notice?: number; // how far off it notices you (default: its scare distance, at least 40)
  giveUp?: number; // how far you must get before a charge is abandoned (default 230)
  flies?: boolean; // hops in place, flies up and away when scared
  hides?: boolean; // a small thing underfoot: scared, it hops or slithers off and is gone (into the water, the grass), and turns up again later
  /**
   * How it fights. A defender attacks only until you back off, then breaks off and goes its way;
   * a hunter means to kill, and keeps after you until you are far out of its reach. (Unset: brigands and the
   * Minotaur, whose chases their scenes run.)
   */
  temper?: "defender" | "hunter";
}

export const SPECIES: Record<Species, SpeciesDef> = {
  goat: { name: "goat", walk: 14, flee: 0, scare: 0, idle: [1.5, 5], body: [10, 5, 3, 10], frameRate: 4, aggression: 0, charge: 0, damage: 0 },
  hare: { name: "hare", walk: 22, flee: 100, scare: 44, idle: [1, 4], body: [8, 4, 4, 10], frameRate: 7, aggression: 0, charge: 0, damage: 0 },
  fox: { name: "fox", walk: 28, flee: 95, scare: 64, idle: [0.6, 2.5], body: [10, 4, 3, 10], frameRate: 6, aggression: 2, charge: 85, damage: 5, temper: "defender" },
  wolf: { name: "wolf", walk: 30, flee: 100, scare: 80, idle: [0.6, 2], body: [11, 4, 2, 10], frameRate: 7, aggression: 6, charge: 108, damage: 10, temper: "hunter" },
  madhound: { name: "hound", walk: 30, flee: 100, scare: 80, idle: [0.6, 2], body: [11, 4, 2, 10], frameRate: 7, aggression: 10, charge: 108, damage: 10, temper: "hunter" },
  deer: { name: "deer", walk: 20, flee: 110, scare: 72, idle: [1.5, 4], body: [10, 4, 3, 11], frameRate: 7, aggression: 1, charge: 95, damage: 8, temper: "defender" },
  gboar: { name: "giant boar", walk: 18, flee: 0, scare: 0, idle: [1, 3.5], body: [24, 10, 8, 20], frameRate: 6, aggression: 7, charge: 112, damage: 36, notice: 150, giveUp: 420, temper: "hunter" }, // (Dec 31, George) the Erymanthian and the Calydonian kind
  boar: { name: "boar", walk: 16, flee: 80, scare: 48, idle: [1, 3.5], body: [11, 5, 2, 10], frameRate: 6, aggression: 5, charge: 100, damage: 15, temper: "defender" },
  bat: { name: "bat", walk: 40, flee: 90, scare: 30, idle: [0.2, 0.8], body: [6, 4, 5, 6], frameRate: 14, aggression: 0, charge: 0, damage: 0 },
  myrmex: { name: "myrmex", walk: 16, flee: 0, scare: 0, idle: [1, 3], body: [14, 6, 1, 9], frameRate: 8, aggression: 8, charge: 92, damage: 12, notice: 84, temper: "defender" },
  eidolon: { name: "eidolon", walk: 8, flee: 0, scare: 0, idle: [1.5, 4], body: [8, 6, 4, 9], frameRate: 3, aggression: 2, charge: 42, damage: 5, notice: 72, temper: "hunter" }, // slow, drifting; a chill touch (2 Vitality)
  lampad: { name: "lampad", walk: 6, flee: 0, scare: 0, idle: [2, 5], body: [8, 6, 4, 9], frameRate: 3, aggression: 1, charge: 50, damage: 5, notice: 70, temper: "defender" },
  // Wandering monsters (AEGIS Terata). The centaur gallops; the dead march and never tire.
  centaur: { name: "centaur", walk: 26, flee: 0, scare: 0, idle: [1, 3], body: [14, 6, 5, 16], frameRate: 8, aggression: 5, charge: 118, damage: 13, notice: 120, giveUp: 320, temper: "hunter" },
  // The bogey of the dark (main.ts mormoTick): comes wearing a trusted face, then fills you with a terror that roots you.
  mormolyke: { name: "mormolyke", walk: 14, flee: 0, scare: 0, idle: [1.5, 4], body: [8, 5, 4, 11], frameRate: 5, aggression: 9, charge: 70, damage: 9, notice: 110, giveUp: 600, temper: "hunter" },
  // A sown man risen hostile from a drakon's tooth: a soldier's skill and a newborn's frenzy.
  spartos: { name: "sown man", walk: 22, flee: 0, scare: 0, idle: [1, 3], body: [8, 5, 4, 11], frameRate: 6, aggression: 12, charge: 82, damage: 9, notice: 200, giveUp: 900, temper: "hunter" },
  // The Erinyes (main.ts furyTick): three winged hunters of the proud, relentless.
  erinys: { name: "Erinys", walk: 30, flee: 0, scare: 0, idle: [0.6, 2], body: [8, 5, 4, 10], frameRate: 8, aggression: 12, charge: 112, damage: 8, notice: 400, giveUp: 5000, temper: "hunter" },
  skeleton: { name: "skeleton", walk: 12, flee: 0, scare: 0, idle: [1.5, 4], body: [8, 5, 4, 11], frameRate: 5, aggression: 6, charge: 36, damage: 10, notice: 96, giveUp: 600, temper: "hunter" },
  empousa: { name: "empousa", walk: 18, flee: 0, scare: 0, idle: [1, 3], body: [8, 5, 4, 11], frameRate: 4, aggression: 6, charge: 74, damage: 12, notice: 110, giveUp: 300, temper: "hunter" },
  // The beasts of the myths, now and then (main.ts spawnMythAnimals, wildlifeTick).
  hind: { name: "golden hind", walk: 18, flee: 135, scare: 0, idle: [2, 5], body: [10, 4, 3, 11], frameRate: 7, aggression: 0, charge: 0, damage: 0 }, // Artemis' (godthreads): wildlifeTick decides when she bolts
  swan: { name: "swan", walk: 0, flee: 70, scare: 54, idle: [2, 5], body: [8, 4, 4, 10], frameRate: 6, aggression: 0, charge: 0, damage: 0, flies: true }, // Apollo's: rare, on still water
  owl: { name: "owl", walk: 0, flee: 70, scare: 24, idle: [3, 8], body: [5, 4, 5, 8], frameRate: 8, aggression: 0, charge: 0, damage: 0, flies: true }, // Athena's, on a branch at dusk
  dolphin: { name: "dolphin", walk: 0, flee: 0, scare: 0, idle: [9, 9], body: [10, 4, 3, 10], frameRate: 4, aggression: 0, charge: 0, damage: 0 }, // runs beside a boat (wildlifeTick moves it)
  crow: { name: "crow", walk: 0, flee: 85, scare: 46, idle: [0.6, 2], body: [5, 3, 5, 10], frameRate: 12, aggression: 0, charge: 0, damage: 0, flies: true }, // where they fly, an omen
  tortoise: { name: "tortoise", walk: 5, flee: 13, scare: 30, idle: [3, 9], body: [8, 4, 4, 11], frameRate: 3, aggression: 0, charge: 0, damage: 0 },
  frog: { name: "frog", walk: 0, flee: 70, scare: 30, idle: [1, 4], body: [5, 3, 5, 12], frameRate: 10, aggression: 0, charge: 0, damage: 0, hides: true },
  grasssnake: { name: "grass snake", walk: 5, flee: 55, scare: 36, idle: [2, 6], body: [9, 3, 3, 12], frameRate: 6, aggression: 0, charge: 0, damage: 0, hides: true },
  peacock: { name: "peacock", walk: 10, flee: 60, scare: 40, idle: [1.5, 4], body: [8, 4, 4, 11], frameRate: 6, aggression: 0, charge: 0, damage: 0 }, // Hera's, very rare
  bird: { name: "bird", walk: 0, flee: 85, scare: 40, idle: [0.6, 2], body: [4, 3, 6, 10], frameRate: 12, aggression: 0, charge: 0, damage: 0, flies: true },
  // The far lands (Flora & Fauna).
  duck: { name: "duck", walk: 0, flee: 80, scare: 46, idle: [0.8, 2.5], body: [6, 3, 5, 10], frameRate: 10, aggression: 0, charge: 0, damage: 0, flies: true },
  gull: { name: "gull", walk: 0, flee: 90, scare: 50, idle: [0.6, 2], body: [6, 3, 5, 10], frameRate: 10, aggression: 0, charge: 0, damage: 0, flies: true },
  pigeon: { name: "pigeon", walk: 0, flee: 85, scare: 40, idle: [0.6, 2], body: [5, 3, 5, 10], frameRate: 12, aggression: 0, charge: 0, damage: 0, flies: true },
  heron: { name: "heron", walk: 0, flee: 75, scare: 60, idle: [2, 5], body: [5, 3, 6, 12], frameRate: 6, aggression: 0, charge: 0, damage: 0, flies: true },
  eagle: { name: "eagle", walk: 0, flee: 100, scare: 70, idle: [1.5, 4], body: [6, 3, 5, 3], frameRate: 6, aggression: 0, charge: 0, damage: 0, flies: true },
  crab: { name: "crab", walk: 10, flee: 34, scare: 26, idle: [1, 3], body: [8, 4, 4, 11], frameRate: 8, aggression: 1, charge: 30, damage: 3, temper: "defender" },
  jackal: { name: "jackal", walk: 28, flee: 95, scare: 60, idle: [0.6, 2.5], body: [10, 4, 3, 10], frameRate: 7, aggression: 4, charge: 92, damage: 6, temper: "hunter" },
  scorpion: { name: "scorpion", walk: 9, flee: 22, scare: 22, idle: [1.5, 4], body: [8, 4, 4, 11], frameRate: 8, aggression: 7, charge: 62, damage: 8, notice: 34, temper: "defender" },
  sheep: { name: "sheep", walk: 12, flee: 0, scare: 0, idle: [2, 6], body: [10, 5, 3, 10], frameRate: 4, aggression: 0, charge: 0, damage: 0 },
  // The wild ram of the hills (the mouflon): shy, but in the autumn rut it stands its ground and butts what comes near.
  ram: { name: "wild ram", walk: 18, flee: 105, scare: 62, notice: 70, idle: [1.2, 4], body: [10, 5, 3, 10], frameRate: 7, aggression: 2, charge: 100, damage: 9, temper: "defender" },
  ibex: { name: "wild goat", walk: 20, flee: 112, scare: 70, idle: [1.2, 3.5], body: [10, 4, 3, 11], frameRate: 7, aggression: 1, charge: 90, damage: 7, temper: "defender" },
  bear: { name: "bear", walk: 16, flee: 60, scare: 56, idle: [1.5, 4], body: [12, 5, 2, 10], frameRate: 5, aggression: 6, charge: 102, damage: 18, notice: 90, temper: "defender" },
  horse: { name: "wild horse", walk: 26, flee: 140, scare: 84, idle: [1.2, 3.5], body: [12, 4, 2, 11], frameRate: 8, aggression: 0, charge: 0, damage: 0 },
  // The wild bull of the plains and valleys: grazes in peace, but come too close and he lowers his horns. Poseidon's beast.
  bull: { name: "wild bull", walk: 12, flee: 70, scare: 58, notice: 84, idle: [2, 5], body: [13, 5, 2, 10], frameRate: 5, aggression: 4, charge: 116, damage: 17, temper: "defender" },
  lykaon: { name: "wolf-king", walk: 32, flee: 40, scare: 999, notice: 150, idle: [0.6, 2], body: [11, 4, 2, 10], frameRate: 7, aggression: 12, charge: 112, damage: 14, temper: "hunter" },
  hoplite: { name: "champion", walk: 22, flee: 40, scare: 999, notice: 160, idle: [2, 4], body: [12, 5, 7, 33], frameRate: 4, aggression: 12, charge: 86, damage: 16, temper: "hunter" },
  python: { name: "dead serpent", walk: 14, flee: 40, scare: 999, notice: 170, idle: [2, 5], body: [44, 8, 6, 27], frameRate: 3, aggression: 12, charge: 78, damage: 22, temper: "hunter" },
  porphyrion: { name: "giant", walk: 18, flee: 40, scare: 999, notice: 150, idle: [2, 5], body: [16, 6, 9, 52], frameRate: 3, aggression: 12, charge: 70, damage: 22, temper: "hunter" },
  ketos: { name: "sea-beast", walk: 14, flee: 0, scare: 999, notice: 160, idle: [2, 5], body: [36, 8, 5, 21], frameRate: 3, aggression: 12, charge: 84, damage: 20, temper: "hunter" },
  // (Dec 21) the hound at the gate of the dead, and the jailer of the Titans (who cannot be killed: her hp is beyond any blow).
  poine: { name: "Poine", walk: 26, flee: 60, scare: 0, notice: 90, idle: [1, 3], body: [8, 6, 4, 10], frameRate: 6, aggression: 10, charge: 104, damage: 9, giveUp: 600, temper: "hunter" },
  cerberus: { name: "Cerberus", walk: 10, flee: 40, scare: 999, notice: 46, idle: [2, 5], body: [30, 10, 11, 26], frameRate: 3, aggression: 12, charge: 92, damage: 24, giveUp: 260, temper: "defender" },
  kampe: { name: "Kampe", walk: 8, flee: 40, scare: 999, notice: 64, idle: [2, 5], body: [26, 10, 11, 34], frameRate: 2, aggression: 12, charge: 80, damage: 36, giveUp: 120, temper: "defender" },
  talos: { name: "bronze man", walk: 16, flee: 40, scare: 999, notice: 150, idle: [2, 5], body: [14, 6, 8, 42], frameRate: 4, aggression: 12, charge: 66, damage: 21, temper: "hunter" },
  // The viper: lies still in the warm grass and rocks, and strikes at the foot that comes too close. Gone below in winter.
  snake: { name: "viper", walk: 6, flee: 26, scare: 18, notice: 32, idle: [3, 8], body: [9, 3, 3, 12], frameRate: 5, aggression: 8, charge: 90, damage: 9, temper: "defender" },
  // Pegasus, the winged horse sprung from Medusa's blood: wild and shy past anything on earth. Only the gods' favored come near.
  pegasus: { name: "pegasus", walk: 22, flee: 170, scare: 150, notice: 160, idle: [1.5, 4], body: [12, 4, 2, 11], frameRate: 8, aggression: 0, charge: 0, damage: 0 },
  // One of the Hydra's heads (main.ts setupHydra/hydraTick): it never leaves the body, and the scene does its biting.
  hydrahead: { name: "hydra's head", walk: 0, flee: 0, scare: 0, notice: 0, idle: [99, 99], body: [10, 8, 2, 4], frameRate: 0, aggression: 0, charge: 0, damage: 15 },
  // The Gorgon (main.ts setupGorgon/gorgonTick): her serpent hair bites, but her face is the danger: the scene does the stone.
  nemean: { name: "Nemean lion", walk: 20, flee: 0, scare: 0, idle: [1.5, 4], body: [16, 6, 4, 13], frameRate: 6, aggression: 10, charge: 124, damage: 22, notice: 130, giveUp: 360, temper: "hunter" },
  chimaera: { name: "Chimaera", walk: 16, flee: 0, scare: 0, idle: [1.5, 4], body: [18, 6, 5, 15], frameRate: 5, aggression: 10, charge: 104, damage: 18, notice: 150, giveUp: 360, temper: "hunter" },
  // The giants of the lesser kinds: very rare, far from home, bigger, angrier and much harder to kill (main.ts GIANT_OF).
  gcrab: { name: "giant crab", walk: 12, flee: 0, scare: 0, idle: [1, 3], body: [16, 8, 8, 19], frameRate: 4, aggression: 8, charge: 54, damage: 15, notice: 72, giveUp: 200, temper: "defender" },
  gscorpion: { name: "giant scorpion", walk: 14, flee: 0, scare: 0, idle: [1.5, 4], body: [16, 6, 11, 20], frameRate: 4, aggression: 9, charge: 72, damage: 16, notice: 96, giveUp: 280, temper: "hunter" },
  gsnake: { name: "giant viper", walk: 10, flee: 0, scare: 0, idle: [2, 6], body: [20, 6, 2, 23], frameRate: 3, aggression: 10, charge: 98, damage: 18, notice: 84, giveUp: 260, temper: "hunter" },
  // The great serpents that guard the Golden Fleece and the golden apples: coiled at the foot of their trees, they strike at whoever comes near, and let go of whoever backs away.
  drakon: { name: "sleepless serpent", walk: 4, flee: 0, scare: 0, idle: [3, 8], body: [22, 6, 8, 19], frameRate: 4, aggression: 12, charge: 96, damage: 20, notice: 64, temper: "defender" },
  ladon: { name: "Ladon", walk: 4, flee: 0, scare: 0, idle: [3, 8], body: [22, 6, 8, 19], frameRate: 4, aggression: 12, charge: 100, damage: 22, notice: 64, temper: "defender" },
  gorgon: { name: "gorgon", walk: 12, flee: 0, scare: 0, notice: 120, giveUp: 240, idle: [2, 5], body: [10, 6, 3, 15], frameRate: 4, aggression: 9, charge: 66, damage: 18, temper: "hunter" },
  bustard: { name: "bustard", walk: 14, flee: 92, scare: 52, idle: [1, 3], body: [8, 4, 4, 11], frameRate: 8, aggression: 0, charge: 0, damage: 0 },
  // More wandering monsters (AEGIS Terata).
  siren: { name: "siren", walk: 0, flee: 0, scare: 0, idle: [2, 5], body: [8, 5, 4, 11], frameRate: 4, aggression: 5, charge: 60, damage: 12, notice: 150, giveUp: 260, temper: "hunter" },
  // (Dec 31, George) Cattle: wild kine that keep near the bulls, a farmstead's, your own; the Sun's on Thrinacia; Geryon and his hound.
  cow: { name: "cow", walk: 10, flee: 64, scare: 44, idle: [2, 6], body: [13, 5, 2, 10], frameRate: 4, aggression: 0, charge: 0, damage: 0, notice: 60 },
  suncow: { name: "cow of the Sun", walk: 9, flee: 40, scare: 28, idle: [2, 6], body: [13, 5, 2, 10], frameRate: 4, aggression: 0, charge: 0, damage: 0, notice: 50 },
  geryon: { name: "Geryon", walk: 14, flee: 0, scare: 0, idle: [2, 5], body: [18, 8, 7, 22], frameRate: 4, aggression: 0, charge: 96, damage: 26, notice: 200, giveUp: 520, temper: "defender" },
  orthros: { name: "two-headed hound", walk: 30, flee: 0, scare: 0, idle: [1, 3], body: [12, 5, 2, 10], frameRate: 8, aggression: 0, charge: 150, damage: 14, notice: 150, giveUp: 420, temper: "defender" },
  // (Dec 30, George: more of the Terata) The basilisk: small, slow, and you mustn't look at it (main.ts teraTick).
  basilisk: { name: "basilisk", walk: 8, flee: 0, scare: 0, idle: [2, 5], body: [8, 3, 4, 12], frameRate: 5, aggression: 7, charge: 70, damage: 12, notice: 60, giveUp: 200, temper: "defender" },
  // The bone-eater of the battlefields: it goes from bone-heap to bone-heap, and grows bolder with each.
  osteoborax: { name: "bone-eater", walk: 22, flee: 0, scare: 0, idle: [1, 3], body: [12, 5, 2, 10], frameRate: 7, aggression: 8, charge: 108, damage: 12, notice: 110, giveUp: 400, temper: "hunter" },
  // The harpies: down out of the storm-wind, snatch, and away.
  harpy: { name: "harpy", walk: 26, flee: 0, scare: 0, idle: [0.6, 2], body: [8, 4, 4, 10], frameRate: 10, aggression: 7, charge: 124, damage: 7, notice: 170, giveUp: 300, temper: "hunter" },
  // The gryphon on its gold: it sees you a long way off, and lets you be unless you go for the hoard.
  phoenix: { name: "Phoenix", walk: 10, flee: 0, scare: 0, idle: [3, 7], body: [12, 6, 10, 20], frameRate: 4, aggression: 0, charge: 0, damage: 0, flies: true }, // (Dec 31) it never flees and never charges: its fire does the fighting
  gryphon: { name: "gryphon", walk: 14, flee: 0, scare: 0, idle: [2, 5], body: [14, 6, 5, 16], frameRate: 5, aggression: 0, charge: 132, damage: 22, notice: 260, giveUp: 420, temper: "defender" },
  // The lamia: a lovely woman on a lonely road, until she isn't.
  lamia: { name: "lamia", walk: 16, flee: 0, scare: 0, idle: [1, 3], body: [10, 6, 7, 16], frameRate: 4, aggression: 7, charge: 86, damage: 14, notice: 110, giveUp: 300, temper: "hunter" },
  // The panoplite: a suit of armor with no one in it, keeping its post.
  panoplite: { name: "panoply", walk: 14, flee: 0, scare: 0, idle: [2, 5], body: [8, 4, 4, 11], frameRate: 5, aggression: 0, charge: 84, damage: 13, notice: 80, giveUp: 260, temper: "hunter" },
  sphinx: { name: "sphinx", walk: 10, flee: 0, scare: 0, idle: [2, 5], body: [14, 6, 5, 16], frameRate: 4, aggression: 6, charge: 96, damage: 16, notice: 120, giveUp: 320, temper: "hunter" },
  lion: { name: "lion", walk: 18, flee: 0, scare: 0, idle: [1.5, 4], body: [12, 5, 2, 10], frameRate: 6, aggression: 8, charge: 118, damage: 20, notice: 110, giveUp: 300, temper: "hunter" },
  stymphalian: { name: "stymphalian bird", walk: 14, flee: 0, scare: 0, idle: [0.6, 2], body: [8, 4, 4, 10], frameRate: 10, aggression: 7, charge: 80, damage: 9, notice: 130, giveUp: 300, temper: "hunter" },
  // Mortal trouble on the lonely roads: a man with a club, who wants your purse more than your life.
  // The bull-headed son of Pasiphae, in the dark of the Labyrinth. Its hunting is done by the Labyrinth itself.
  minotaur: { name: "minotaur", walk: 24, flee: 0, scare: 0, idle: [1, 3], body: [10, 6, 5, 14], frameRate: 6, aggression: 0, charge: 60, damage: 18, notice: 0, giveUp: 9999 },
  // Polyphemus (cyclops.ts): slow and enormous; a blow from him is a falling tree.
  cyclops: { name: "cyclops", walk: 16, flee: 0, scare: 0, idle: [2, 5], body: [14, 6, 9, 24], frameRate: 3, aggression: 3, charge: 54, damage: 24, notice: 130, giveUp: 360, temper: "hunter" },
  brigand: { name: "brigand", walk: 20, flee: 100, scare: 0, idle: [1.5, 4], body: [8, 5, 4, 10], frameRate: 7, aggression: 0, charge: 84, damage: 7, notice: 110, giveUp: 280 }, // a club, swung to cow you: robbers want your purse, not your life
  // The drowned dead's light (Terata, Skiophos): it never fights; it beckons and drifts, and the water does the rest.
  skiophos: { name: "skiophos", walk: 10, flee: 0, scare: 0, idle: [1, 3], body: [6, 6, 5, 5], frameRate: 6, aggression: 0, charge: 0, damage: 0, notice: 0 },
  // Hecate's death-hounds (Terata, Melankyos): black, cold-eyed, hunting in packs at night on the roads near the Thin Places.
  melankyos: { name: "melankyos", walk: 24, flee: 0, scare: 0, idle: [1, 3], body: [12, 5, 2, 10], frameRate: 8, aggression: 6, charge: 112, damage: 10, notice: 140, giveUp: 420, temper: "hunter" },
  strix: { name: "strix", walk: 20, flee: 0, scare: 0, idle: [0.6, 2], body: [8, 4, 4, 10], frameRate: 10, aggression: 5, charge: 100, damage: 10, notice: 120, giveUp: 260, temper: "hunter" },
};

/**
 * Who hunts whom, when it is hungry: the beasts it runs down, and whether (and when) it will go after people.
 * Hunting folk (hunters, soldiers) fend a beast off; anyone else runs, or is dragged down.
 */
export const PREY: Partial<Record<Species, { beasts: Species[]; people?: "day" | "night" | "any" }>> = {
  // (Dec 29, George: animals should sometimes hunt each other) more of the wild's small dramas
  wolf: { beasts: ["deer", "hare", "ibex", "ram", "sheep", "bustard"], people: "night" },
  jackal: { beasts: ["hare", "bustard", "duck", "pigeon"] },
  fox: { beasts: ["hare", "bustard", "duck", "pigeon", "bird", "frog"] },
  lion: { beasts: ["deer", "boar", "ibex", "ram", "sheep", "horse", "bull"], people: "any" },
  bear: { beasts: ["deer", "boar", "ram", "sheep"] },
  eagle: { beasts: ["hare", "tortoise", "grasssnake", "pigeon", "duck"] },
  heron: { beasts: ["frog"] },
  snake: { beasts: ["frog"] },
  owl: { beasts: ["hare", "bird"] },
  centaur: { beasts: ["deer"], people: "any" },
  sphinx: { beasts: ["ibex", "deer"], people: "any" },
  empousa: { beasts: [], people: "any" },
  strix: { beasts: ["hare"], people: "night" },
  melankyos: { beasts: ["deer"], people: "night" },
  stymphalian: { beasts: [], people: "any" },
  skeleton: { beasts: [], people: "any" },
  eidolon: { beasts: [], people: "night" },
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * A creature with simple habits: it idles, wanders to a spot within its home,
 * and (if wild) bolts when the player comes too close. Birds take flight together
 * and settle somewhere else a little later.
 */
/** Creatures that fly, float or belong to the water: the ground does not slow them, and they do not drown. */
export const SURE_FOOTED = new Set<string>(["poine", "swan", "dolphin", "frog", "erinys", "eidolon", "lampad", "skiophos", "bat", "strix", "stymphalian", "siren", "crab", "gcrab", "hydrahead", "harpy", "gryphon"]);
/** Things that do not breathe: slowed by the water, but it cannot drown them. */
export const BREATHLESS = new Set<string>(["skeleton", "minotaur", "panoplite", "geryon"]);

/**
 * How a creature fights: it closes to its ring, makes a few feints (circling you, darting in and out, or a display:
 * pawing, rearing, swaying), then winds up (it stops and flashes: the warning) and lunges once, straight, at where you
 * were. Step aside and it misses; then it backs off and begins again. feints: how many, at least and at most;
 * windup: seconds of warning; lunge: its lunge speed as a multiple of its charge; ring: how far off it feints.
 */
export interface FightStyle { feints: [number, number]; moves: ("circle" | "dart" | "display")[]; windup: number; lunge: number; ring: number; flurry?: [number, number] }
const STYLE = (feints: [number, number], moves: FightStyle["moves"], windup: number, lunge: number, ring: number, flurry?: [number, number]): FightStyle => ({ feints, moves, windup, lunge, ring, flurry });
/**
 * The vicious ones: once they commit they go all in, two or three attacks in quick succession (a short wind-up between
 * each, still a flash to read), before they hang back and feint again; and they come in sooner (VICIOUS_IN / _BREAK).
 * A dodge, a block or a parry throws one off balance and ends the flurry there.
 */
const FLURRY: Record<string, [number, number]> = {
  wolf: [2, 3], madhound: [2, 3], melankyos: [2, 3], jackal: [2, 3], lion: [2, 3], bear: [2, 2], boar: [2, 2], nemean: [2, 3], chimaera: [2, 3],
  snake: [2, 3], scorpion: [2, 3], // (Dec 25: quick, repeated strikes)
  geryon: [1, 2], orthros: [2, 3], osteoborax: [2, 3], harpy: [2, 2], gryphon: [2, 2], lamia: [2, 2], basilisk: [2, 3],
  erinys: [2, 3], spartos: [2, 2], mormolyke: [2, 2], strix: [2, 3], stymphalian: [2, 3], empousa: [2, 3], gscorpion: [2, 3], gcrab: [2, 2], gboar: [2, 2], sphinx: [2, 2], drakon: [2, 2], ladon: [2, 2],
};
const VICIOUS_IN = 0.5, VICIOUS_BREAK = 0.55;
/** A quick follow-up's wind-up: this much of the first's, never under a fifth of a second. */
const FLURRY_WINDUP = 0.45, FLURRY_RECOIL = 0.28;
export const FIGHT_DEFAULT = STYLE([1, 2], ["circle", "dart"], 0.45, 1.3, 40);
export const FIGHT: Record<string, FightStyle> = {
  wolf: STYLE([2, 3], ["circle", "dart", "circle"], 0.35, 1.35, 38), madhound: STYLE([2, 3], ["circle", "dart", "circle"], 0.35, 1.35, 38), melankyos: STYLE([2, 3], ["circle", "dart", "circle"], 0.35, 1.35, 38), // circles and snaps
  jackal: STYLE([2, 4], ["dart", "circle", "dart"], 0.3, 1.3, 34), fox: STYLE([2, 3], ["dart", "circle"], 0.3, 1.3, 32), // dart in and out
  gboar: STYLE([1, 2], ["display", "dart"], 0.5, 1.6, 56),
  boar: STYLE([1, 2], ["display", "dart"], 0.55, 1.5, 48), // paws the ground, false rushes, then a long charge
  bear: STYLE([1, 2], ["display", "circle"], 0.6, 1.25, 40), // rears up, swipes the air
  lion: STYLE([1, 2], ["circle", "display"], 0.45, 1.5, 46), // low and circling, then the pounce
  deer: STYLE([1, 2], ["display", "dart"], 0.5, 1.4, 40), ibex: STYLE([1, 2], ["display", "dart"], 0.5, 1.4, 40), ram: STYLE([1, 2], ["display", "dart"], 0.5, 1.45, 44), // head down, stamping
  mormolyke: STYLE([1, 2], ["circle", "display"], 0.5, 1.3, 40), spartos: STYLE([1, 1], ["circle", "dart"], 0.45, 1.3, 36), erinys: STYLE([1, 2], ["circle", "dart"], 0.35, 1.5, 46),
  skeleton: STYLE([1, 2], ["circle", "display"], 0.5, 1.2, 34), eidolon: STYLE([2, 3], ["circle", "dart"], 0.4, 1.3, 36), // lurching; drifting in and out
  brigand: STYLE([1, 2], ["circle", "dart"], 0.4, 1.3, 30), centaur: STYLE([1, 2], ["circle", "dart"], 0.45, 1.4, 46),
  nemean: STYLE([1, 2], ["circle", "display"], 0.45, 1.55, 48), gcrab: STYLE([1, 2], ["circle", "display"], 0.6, 1.3, 40), gscorpion: STYLE([1, 2], ["circle", "display"], 0.55, 1.4, 42), gsnake: STYLE([0, 1], ["display", "circle"], 0.3, 1.9, 40), drakon: STYLE([1, 2], ["display", "circle"], 0.55, 1.6, 40), ladon: STYLE([1, 2], ["display", "circle"], 0.5, 1.6, 40), chimaera: STYLE([1, 2], ["display", "circle"], 0.6, 1.4, 52),
  gorgon: STYLE([1, 2], ["circle", "display"], 0.6, 1.35, 40), // she circles slowly, hair writhing, then strikes
  bull: STYLE([1, 3], ["display", "circle"], 0.7, 1.55, 54), talos: STYLE([0, 1], ["display"], 0.9, 1.3, 34), cerberus: STYLE([0, 1], ["display", "dart"], 0.55, 1.5, 44), kampe: STYLE([0, 1], ["display"], 0.7, 1.4, 50), ketos: STYLE([0, 1], ["display", "circle"], 0.6, 1.5, 48), porphyrion: STYLE([1, 2], ["display", "circle"], 0.85, 1.35, 40), python: STYLE([1, 2], ["display", "circle"], 0.7, 1.5, 50), hoplite: STYLE([1, 2], ["circle", "display"], 1.0, 1.2, 30), // the bull paws and snorts; the viper coils, then strikes fast
  crab: STYLE([1, 2], ["circle"], 0.4, 1.2, 28), scorpion: STYLE([0, 1], ["display", "dart"], 0.2, 1.9, 28), snake: STYLE([0, 1], ["display"], 0.16, 2.3, 26), // (vipers and scorpions: barely a warning, then fast) myrmex: STYLE([1, 2], ["circle"], 0.4, 1.2, 30),
  strix: STYLE([2, 3], ["circle", "dart"], 0.35, 1.4, 44), stymphalian: STYLE([2, 3], ["circle", "dart"], 0.35, 1.4, 44),
  harpy: STYLE([2, 3], ["circle", "dart"], 0.3, 1.5, 48), gryphon: STYLE([1, 2], ["circle", "display"], 0.5, 1.6, 54), osteoborax: STYLE([1, 3], ["circle", "dart"], 0.4, 1.4, 40),
  basilisk: STYLE([0, 1], ["display"], 0.25, 2, 26), lamia: STYLE([1, 2], ["display", "circle"], 0.5, 1.4, 38), panoplite: STYLE([1, 1], ["display"], 0.6, 1.3, 32), // (the panoply: drilled; a long, plain wind-up)
  cyclops: STYLE([1, 1], ["display"], 0.85, 1.35, 56), // raises the club high, and brings it down: slow to come, easy to see
  sphinx: STYLE([1, 2], ["display", "circle"], 0.55, 1.45, 46), empousa: STYLE([1, 2], ["circle", "dart"], 0.4, 1.4, 36), lampad: STYLE([1, 2], ["circle", "display"], 0.45, 1.3, 38),
};
/** The chance a round opens with no feints at all, and the chance after each feint that it breaks off feinting and attacks. */
const STRAIGHT_IN = 0.3, FEINT_BREAK = 0.3;
for (const [k, f] of Object.entries(FLURRY)) if (FIGHT[k]) FIGHT[k].flurry = f;
/**
 * The quick ones (hare, fox, deer, wild goat, bustard): startled, they run longer and faster at first, and jink this way
 * and that away from you, so running one down is hard; creep up, or shoot from afar.
 */
export const DASHERS = new Set(["hare", "fox", "deer", "ibex", "bustard"]);
const DASH_BURST = 1.3, DASH_RUN = 1.18, DASH_TIME: [number, number] = [2.2, 3.2], JINK: [number, number] = [0.4, 0.75], DASH_WARY = 1.25;
const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export class Animal {
  sprite: Phaser.Physics.Arcade.Sprite;
  /** "stalk": the scene is moving it, on the hunt for something other than you (or at its kill). */
  state: "idle" | "walk" | "flee" | "gone" | "dead" | "charge" | "recoil" | "stalk" = "idle";
  /** Seconds until it is hungry enough to look about for something to hunt. */
  hungerT = 8 + Math.random() * 50;
  /** Has it rolled its Aggression this encounter? It may roll again after a while apart. */
  rolled = false;
  rerollT = 0;
  appeased = false;
  /** One of the three sirens of Anthemoessa (main.ts): their song pulls harder and farther, and only wax holds against it. */
  trio = false;
  /** Asleep (lulled by a song or a draught): it lies still, notices nothing, and wakes when struck or when the time runs out. */
  sleepT = 0;
  /** Seconds of fury: it went for someone else in the heat of a charge, and won't shy from you till it cools. */
  angry = 0;
  /** Unseen in cover (sightTick in main.ts): drawn invisible until you spot it; seen until seenUntil (scene time); next look at sightT. */
  hidden = false; seenUntil = 0; sightT = 0; spotSaid = false; spotX = 0; spotY = 0;
  /** Seconds to its next small sound (creatureCall). */
  callT?: number;
  /** Frightened by a swung torch until fearUntil (scene ms). */
  feared?: boolean; fearUntil?: number;
  /** One of the dead with a name of its own (a shade remembered at its place), or a dead thing bound to serve you. */
  shade?: string;
  /** Bound to you (a shade you bound, a corpse you raised): it follows and serves, and is nobody's quarry. */
  bound?: boolean;
  /** A shade that has already shrunk from the light once (so it is said only once). */
  shunned = false;
  /** A ghost circling a crossroads or graveyard on the night of Noumenia: the center, radius and its place in the ring. */
  orbit?: { cx: number; cy: number; r: number; phase: number };
  /** The scene decides what happens when it notices you (the Aggression roll) and when it lands a blow. */
  decide?: (a: Animal) => void;
  strikes?: (a: Animal) => void;
  /** The scene's word that a blow is coming (a growl, a snort): called as it winds up. */
  telegraph?: (a: Animal) => void;
  /** Where it is in a bout (see FightStyle): closing in, feinting, winding up, lunging or backing off. */
  fightPhase: "close" | "feint" | "windup" | "lunge" | "back" | "reel" = "close";
  /** Knocked back by a blow: seconds left in which it slides and doesn't steer. */
  knockT = 0;
  /** Blows taken during this wind-up (enough of them, by its poise, break it off). */
  poiseHits = 0;
  /** The scene's word that it is off balance (a lunge that missed, a parry, a blow that staggered it). */
  offBalanced?: (a: Animal, why: "missed" | "staggered" | "parried") => void;
  /** Off balance: it reels, open to a strong blow. */
  get reeling() { return this.state === "charge" && this.fightPhase === "reel"; }
  /** Stagger it for `sec`: it stops whatever it was about, reels, and is open to a strong blow. */
  stagger(sec: number, why: "missed" | "staggered" | "parried" = "staggered") {
    if (this.state === "dead" || this.state === "gone") return;
    this.flurryLeft = 0; // off balance: the run of attacks is broken
    if (this.state === "recoil") this.state = "charge";
    if (this.state !== "charge") return; // only a creature fighting you reels; a fleeing one just runs on
    this.restoreTint(); this.fightPhase = "reel"; this.fightT = sec; this.poiseHits = 0; this.sprite.setVelocity(0, 0);
    this.offBalanced?.(this, why);
  }
  fleeFrom?: { x: number; y: number };
  fightT = 0; feintLen = 0; feintsLeft = 0; flurryLeft = 0; jinkT = 0; feintMove: FightStyle["moves"][number] = "circle"; lungeAng = 0; circleSign = 1;
  private tintWas: number | null | undefined = undefined;
  hp = -1; // set from the quarry table on the first hit
  /** Footing: the pace it means to go (before mud, brush or water slows it), what was last applied, and its breath in deep water. */
  /** Held at bay by a hound (seconds left), and how long before it can be held again. */
  held = 0; heldCool = 0;
  gBase = { x: 0, y: 0 }; gApplied = { x: 0, y: 0 }; breath = 0; drownT = 0; wet = 0; steerSide = 0; steerT = 0;
  /** Going round things in the way (main.ts avoid): which side it chose and for how long; how long it has made no headway, and a way out it is taking. */
  avoidSide = 0; avoidT = 0; stuckT = 0; lastX = 0; lastY = 0; unstickT = 0; unstickAng = 0;
  timer: number;
  tx = 0; ty = 0;
  animT = 0;
  flock: Animal[] = [];
  /** Sent away for good: a bird or a small thing that won't come back (an owl at sunrise). */
  stayGone?: boolean;
  /** Called as it bolts (crows: the omen of where they fly). */
  bolted?: (a: Animal) => void;
  /** Wolves and jackals that hunt together: they share a quarry, fan out round it, and come at you together. */
  pack?: Animal[];

  constructor(
    public scene: Phaser.Scene,
    public kind: Species,
    x: number, y: number,
    public home: Phaser.Geom.Rectangle,
    public isFree: (x: number, y: number) => boolean = () => true,
  ) {
    const d = SPECIES[kind];
    this.sprite = scene.physics.add.sprite(x, y, kind, 0);
    this.sprite.setSize(d.body[0], d.body[1]).setOffset(d.body[2], d.body[3]);
    this.sprite.setFlipX(Math.random() < 0.5);
    this.timer = rand(0, 2);
  }

  get def() { return SPECIES[this.kind]; }

  update(dt: number, player: { x: number; y: number }, scareMult: number) {
    const s = this.sprite, d = this.def;
    if (this.state === "dead") return;
    if (this.state === "gone") { // (a bird flown off settles again somewhere in its range; anything else sent away stays away)
      this.timer -= dt;
      if (this.timer <= 0 && (SPECIES[this.kind].flies || SPECIES[this.kind].hides) && !this.stayGone) this.settle();
      return;
    }
    if (this.sleepT > 0) { this.sleepT -= dt; s.setVelocity(0, 0); this.state = "idle"; this.timer = 1; if (this.sleepT <= 0) { this.rolled = false; s.clearTint(); } return; }
    if (this.heldCool > 0) this.heldCool -= dt;
    if (this.knockT > 0) { // sliding back from a blow
      this.knockT -= dt; const v = (s.body as Phaser.Physics.Arcade.Body).velocity; s.setVelocity(v.x * Math.pow(0.02, dt), v.y * Math.pow(0.02, dt));
      this.animate(dt); return;
    }
    if (this.held > 0 && this.state !== "charge" && this.state !== "recoil") {
      // At bay: it stands and faces the hound, too beset to run.
      this.held -= dt; this.state = "idle"; this.timer = 0.5; s.setVelocity(0, 0); this.animate(dt); return;
    }
    const dist = Phaser.Math.Distance.Between(s.x, s.y, player.x, player.y);
    if (this.rolled && this.state !== "charge" && this.state !== "recoil" && (this.rerollT -= dt) <= 0 && dist > d.scare * 2) this.rolled = false;
    // Noticing you: the creature rolls its Aggression (the scene decides: charge, or flee as usual).
    if (d.aggression > 0 && !this.rolled && !this.appeased && this.state !== "flee" && dist < (d.notice ?? Math.max(d.scare, 40)) * scareMult && this.decide) {
      this.rolled = true; this.rerollT = 25;
      this.decide(this);
    }
    if (this.state === "charge" || this.state === "recoil") { this.hunt(dt, player, dist); this.animate(dt); return; }
    if (this.angry > 0) this.angry -= dt;
    if (d.scare && this.state !== "flee" && !this.appeased && this.angry <= 0) { // (a beast in a fury, gone for someone else, doesn't shy from you)
      if (dist < d.scare * scareMult * (DASHERS.has(this.kind) ? DASH_WARY : 1)) { // (the quick ones are warier: off sooner)
        for (const a of this.flock.length ? this.flock : [this]) if (a.state !== "flee" && a.state !== "gone") a.bolt(player);
      }
    }
    if (this.state === "stalk") { this.animate(dt); return; }
    this.timer -= dt;
    const body = s.body as Phaser.Physics.Arcade.Body;
    switch (this.state) {
      case "idle":
        s.setVelocity(0, 0);
        if (this.timer <= 0) {
          if (SPECIES[this.kind].flies || d.walk === 0) { // birds hop and peck in place (and a frog sits, and turns)
            s.setFlipX(!s.flipX);
            this.timer = rand(...d.idle);
          } else {
            this.tx = rand(this.home.left, this.home.right);
            this.ty = rand(this.home.top, this.home.bottom);
            this.state = "walk"; this.timer = 4;
          }
        }
        break;
      case "walk": {
        const dx = this.tx - s.x, dy = this.ty - s.y, len = Math.hypot(dx, dy);
        if (len < 3 || this.timer <= 0 || (body.blocked.left || body.blocked.right || body.blocked.up || body.blocked.down)) {
          this.state = "idle"; this.timer = rand(...d.idle); s.setVelocity(0, 0);
        } else s.setVelocity((dx / len) * d.walk, (dy / len) * d.walk);
        break;
      }
      case "flee":
        if (SPECIES[this.kind].flies) {
          s.setAlpha(Math.max(0, s.alpha - dt * 0.8));
          if (this.timer <= 0) { this.state = "gone"; this.timer = rand(18, 40); s.setVisible(false); s.setVelocity(0, 0); }
        } else if (d.hides) { // into the water, into the grass: a moment, and gone
          if (this.timer < 0.3) s.setAlpha(Math.max(0, this.timer / 0.3));
          if (this.timer <= 0) { this.state = "gone"; this.timer = rand(20, 45); s.setVisible(false).setAlpha(1); s.setVelocity(0, 0); }
        } else if (this.timer <= 0) { this.state = "idle"; this.timer = rand(...d.idle); }
        else if (DASHERS.has(this.kind) && (this.jinkT -= dt) <= 0) { // a jink: off at a new slant, still away from you
          this.jinkT = rand(...JINK);
          const away = Math.atan2(s.y - player.y, s.x - player.x) + (Math.random() < 0.5 ? -1 : 1) * rand(0.2, 0.55);
          const sp = d.flee * (this.timer > 1 ? DASH_RUN : 1);
          s.setVelocity(Math.cos(away) * sp, Math.sin(away) * sp);
        }
        break;
    }
    this.animate(dt);
  }

  /** Charging the player, falling back after a blow; a defender breaking off once you back away, a hunter keeping on. */
  chaseT = 0;
  /** How long you have been backing away from it, and where you were last frame. */
  awayT = 0; plx?: number; ply?: number;
  /** The scene's word when a defender breaks off. */
  retreats?: (a: Animal) => void;
  hunt(dt: number, player: { x: number; y: number }, dist: number) {
    const s = this.sprite, d = this.def;
    this.timer -= dt; this.chaseT -= dt;
    // Which way are you going: toward it, or away?
    if (this.plx !== undefined && this.ply !== undefined) {
      const mx = player.x - this.plx, my = player.y - this.ply;
      const away = (mx * (player.x - s.x) + my * (player.y - s.y)) / (dist || 1);
      if (away > 15 * dt) this.awayT += dt; else this.awayT = Math.max(0, this.awayT - dt * 2);
    }
    this.plx = player.x; this.ply = player.y;
    if (d.temper === "defender") {
      // It wanted you gone, not dead: once you're plainly going, it lets you go.
      const threat = Math.max(d.notice ?? d.scare, 48);
      if (this.awayT > 0.8 || (this.awayT > 0.3 && dist > threat) || dist > threat * 3) { this.retreat(player); return; }
    }
    if (this.state === "recoil") {
      if (this.timer <= 0) {
        this.state = "charge"; this.restoreTint();
        const st0 = FIGHT[this.kind] ?? FIGHT_DEFAULT;
        if (this.flurryLeft > 0) { this.flurryLeft--; this.fightPhase = "windup"; this.fightT = Math.max(0.2, st0.windup * FLURRY_WINDUP); this.poiseHits = 0; this.telegraph?.(this); } // straight in again
        else { this.fightPhase = "back"; this.fightT = 0.3; }
      }
      return;
    }
    const gu = (d.giveUp ?? 230) * PURSUIT.mult; // a fleet-footed quarry (Aiolos) is given up sooner
    const lost = d.temper === "hunter" ? dist > gu * 1.5 // a hunter keeps on until you're far out of reach
      : d.temper === "defender" ? false
      : this.chaseT <= 0 || dist > gu;
    if (lost) { this.state = "idle"; this.timer = 2; s.setVelocity(0, 0); this.restoreTint(); this.fightPhase = "close"; return; } // it gives up
    const ang = Math.atan2(player.y + 3 - s.y, player.x - s.x), st = FIGHT[this.kind] ?? FIGHT_DEFAULT;
    // A viper strikes from where it lies and doesn't follow: once you're out of its reach (and it isn't mid-strike), it lets you go.
    if (this.kind === "snake" && dist > st.ring * 2 && this.fightPhase !== "lunge" && this.fightPhase !== "windup") { this.retreat(player); return; }
    const go = (a: number, sp: number) => s.setVelocity(Math.cos(a) * sp, Math.sin(a) * sp);
    this.fightT -= dt;
    switch (this.fightPhase) {
      case "close": // run in to its ring
        if (dist > st.ring) { go(ang, d.charge); break; }
        this.beginBout(st);
        break;
      case "feint": {
        if (dist > st.ring * 2.4) { this.fightPhase = "close"; this.restoreTint(); break; } // you got clear: it closes again
        if (this.feintMove === "circle") { // sideways round you, holding its distance
          const t = ang + this.circleSign * Math.PI / 2, radial = Math.max(-60, Math.min(60, (dist - st.ring) * 2.5)), sp = d.charge * 0.45;
          s.setVelocity(Math.cos(t) * sp + Math.cos(ang) * radial, Math.sin(t) * sp + Math.sin(ang) * radial);
        } else if (this.feintMove === "dart") { // in, then out again: a snap that doesn't land
          const inward = this.fightT > this.feintLen / 2;
          if (inward && dist < 16) go(ang + Math.PI, d.charge * 0.6); else go(inward ? ang : ang + Math.PI, d.charge * (inward ? 0.8 : 0.6));
        } else { s.setVelocity(0, 0); this.flicker(0xffe6c4, 7); } // a display: pawing, rearing, swaying
        if (this.fightT <= 0) { this.restoreTint(); if (--this.feintsLeft > 0 && Math.random() > (st.flurry ? VICIOUS_BREAK : FEINT_BREAK)) this.nextFeint(st); else this.startWindup(st); }
        break;
      }
      case "windup": // the warning: still, and flashing
        s.setVelocity(0, 0); this.flicker(0xff8a6a, 12, 0xffc4a8); // never quite its own color while it winds up
        if (this.fightT <= 0) {
          this.restoreTint(); this.fightPhase = "lunge"; this.lungeAng = ang; // it commits to where you are now
          this.fightT = Math.max(0.18, Math.min(0.6, (dist + 16) / (d.charge * st.lunge)));
        }
        break;
      case "lunge":
        go(this.lungeAng, d.charge * st.lunge);
        if (dist < 11 + d.charge * st.lunge * dt * 0.6) { // (a fast lunge can't skip past you between frames)
          this.strikes?.(this);
          // (unless the blow ended the fight: you're down, and it has been called off or sent on its way)
          if (this.state === "charge" && this.fightPhase === "lunge") { this.state = "recoil"; this.timer = this.flurryLeft > 0 ? FLURRY_RECOIL : 0.6; s.setVelocity(-Math.cos(ang) * 60, -Math.sin(ang) * 60); }
        } else if (this.fightT <= 0) { this.flurryLeft = 0; this.stagger(st.windup + 0.6, "missed"); } // missed: its own weight carries it on, and it's off balance a moment
        break;
      case "reel": // off balance: it stands swaying, open to a blow, then gathers itself
        s.setVelocity(0, 0); this.flicker(0xfff2c0, 5);
        if (this.fightT <= 0) { this.restoreTint(); this.fightPhase = "back"; this.fightT = 0.25; }
        break;
      case "back": // gives ground, then begins again
        if (dist < st.ring) go(ang + Math.PI, d.charge * 0.4); else s.setVelocity(0, 0);
        if (this.fightT <= 0) this.beginBout(st);
        break;
    }
  }

  /** A new round of feints, fewer than its style's most, and sometimes none at all: it comes straight on (after its wind-up). */
  private beginBout(st: FightStyle) {
    this.flurryLeft = st.flurry ? randInt(st.flurry[0], st.flurry[1]) - 1 : 0;
    this.feintsLeft = Math.random() < (st.flurry ? VICIOUS_IN : STRAIGHT_IN) ? 0 : randInt(Math.max(1, st.feints[0] - 1), st.feints[1]);
    if (this.feintsLeft <= 0) this.startWindup(st); else this.nextFeint(st);
  }
  private nextFeint(st: FightStyle) {
    this.fightPhase = "feint";
    this.feintMove = st.moves[Math.floor(Math.random() * st.moves.length)];
    this.feintLen = this.fightT = this.feintMove === "display" ? 0.6 + Math.random() * 0.3 : 0.5 + Math.random() * 0.4;
    if (Math.random() < 0.4) this.circleSign = -this.circleSign;
  }
  private startWindup(st: FightStyle) { this.fightPhase = "windup"; this.fightT = st.windup; this.poiseHits = 0; this.telegraph?.(this); }
  /** Flash a tint on and off (n times a second), remembering any tint it already had. */
  private flicker(col: number, n: number, off?: number) {
    const s = this.sprite;
    if (this.tintWas === undefined) this.tintWas = s.isTinted ? s.tintTopLeft : null;
    if (Math.floor(this.fightT * n) % 2 === 0) s.setTint(col); else if (off !== undefined) s.setTint(off); else if (this.tintWas === null) s.clearTint(); else s.setTint(this.tintWas);
  }
  private restoreTint() {
    if (this.tintWas === undefined) return;
    if (this.tintWas === null) this.sprite.clearTint(); else this.sprite.setTint(this.tintWas);
    this.tintWas = undefined;
  }

  /** A defender breaks off: it turns and goes off a little way, and won't come at you again for a while. */
  retreat(from: { x: number; y: number }) {
    const s = this.sprite, d = this.def;
    const ang = Math.atan2(s.y - from.y, s.x - from.x) + rand(-0.4, 0.4);
    const sp = Math.max(d.walk * 2, d.flee ? Math.min(d.flee, d.charge) * 0.6 : d.charge * 0.4);
    s.setVelocity(Math.cos(ang) * sp, Math.sin(ang) * sp);
    this.state = "flee"; this.timer = rand(1.2, 2); this.restoreTint(); this.fightPhase = "close";
    this.rolled = true; this.rerollT = 30; this.awayT = 0; this.plx = undefined;
    this.retreats?.(this);
  }

  /** A viper's strike from hiding: the briefest coil, then the lunge. */
  ambushT = 0;
  ambush(seconds = 4) { this.state = "charge"; this.chaseT = seconds; this.awayT = 0; this.plx = undefined; this.fightPhase = "windup"; this.fightT = 0.13; this.ambushT = 8; this.telegraph?.(this); }

  charge(seconds = 5) { this.state = "charge"; this.chaseT = seconds; this.awayT = 0; this.plx = undefined; if (this.fightPhase !== "feint" && this.fightPhase !== "windup") this.fightPhase = "close"; }

  animate(dt: number) {
    const s = this.sprite, d = this.def;
    const body = s.body as Phaser.Physics.Arcade.Body;
    // Animation: two frames while moving, the first at rest.
    const moving = Math.abs(body.velocity.x) + Math.abs(body.velocity.y) > 1;
    if (moving) {
      this.animT += dt * d.frameRate;
      s.setFrame(SPECIES[this.kind].flies ? 1 : Math.floor(this.animT) % 2);
      if (Math.abs(body.velocity.x) > 0.5) s.setFlipX(body.velocity.x < 0);
    } else s.setFrame(0);
    s.setDepth(this.state === "flee" && SPECIES[this.kind].flies ? 9999 : s.y);
    void d;
  }

  /** Run (or fly) away from the player. */
  bolt(from: { x: number; y: number }) {
    const s = this.sprite, d = this.def;
    let ang = Math.atan2(s.y - from.y, s.x - from.x) + rand(-0.5, 0.5);
    if (SPECIES[this.kind].flies) ang = Math.atan2(-1, Math.sign(s.x - from.x) || 1) + rand(-0.4, 0.4); // up and away
    const dash = DASHERS.has(this.kind) && !SPECIES[this.kind].flies;
    s.setVelocity(Math.cos(ang) * d.flee * (dash ? DASH_BURST : 1), Math.sin(ang) * d.flee * (dash ? DASH_BURST : 1));
    this.state = "flee"; this.fleeFrom = { x: from.x, y: from.y }; this.jinkT = rand(...JINK);
    this.timer = SPECIES[this.kind].flies ? 1.4 : d.hides ? rand(0.45, 0.8) : dash ? rand(...DASH_TIME) : rand(0.9, 1.4);
    this.bolted?.(this);
  }

  /** A bird comes down again somewhere in its home range. */
  settle() {
    for (let tries = 0; tries < 20; tries++) {
      const x = rand(this.home.left, this.home.right), y = rand(this.home.top, this.home.bottom);
      if (!this.isFree(x, y)) continue;
      this.sprite.setPosition(x, y).setVisible(true).setAlpha(0);
      this.scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 600 });
      this.state = "idle"; this.timer = rand(...this.def.idle);
      return;
    }
    this.timer = 5;
  }
}
