/**
 * Sites: places bigger than one screen. A citadel is three screens by three: a ring of Cyclopean wall runs through
 * the eight outer screens, and the ninth, in the middle, is the heart of it, with the palace. Isles lie out on the
 * open sea, one to four screens of water with land in the middle.
 *
 * Where they are is fixed by the world's seed (so every screen of one agrees about it); what they are called is
 * given when you first find one. Finding any part of a site lays out all of it: every screen of it is known from
 * then on.
 */
import { rng } from "./state";
import { HOLY_KINDS, HOLY_SIZE, HOLY, type HolyKind } from "./holy";

export const SW = 40, SH = 30; // a screen, in tiles

export type SiteKind = "fortress" | "isle" | "delphi" | "knossos" | HolyKind;
/** What holds a citadel now: a living city under its king, brigands, a beast, or the restless dead. */
export type Fate = "thriving" | "brigands" | "beast" | "haunted";
export type IsleType = "nymph" | "sirens" | "goats" | "sacred" | "forge" | "reef" | "islet" | "crete" | "nekyia" | "erytheia" | "thrinacia" | "hesperides" | "colchis";
export type Side = "N" | "S" | "E" | "W";

/** What the seed says is at a place: pure, the same every time it is asked. */
export interface SiteInfo {
  id: string; kind: SiteKind; x0: number; y0: number; w: number; h: number; seed: number;
  /** Citadels: the side the main gate faces, and what holds the place now. */
  gate?: Side; fate?: Fate; beast?: string;
  /** Isles: what kind, and a named isle's own name (Aiaia, Delos...). */
  isle?: IsleType; name?: string;
}

/** What you know of a site once found: its name, and what has been done there. */
export interface SiteRec {
  kind: SiteKind; name: string; x0: number; y0: number; w: number; h: number; seed: number; found: number; terrain: number;
  gate?: Side; fate?: Fate; beast?: string; isle?: IsleType; god: string; line: string;
  /** A living citadel's king. */
  king?: string;
  /** The citadel's trouble ended (brigands driven out, the beast dead, the shades at rest). */
  cleared?: boolean;
  /** The treasury (or the wreck, the god's gift) taken. */
  treasury?: boolean;
  /** Storage jars and other one-time searches already made: "wx,wy,tx,ty". */
  looted?: string[];
  /** Knossos: the Minotaur, and Ariadne's thread given. */
  minotaur?: "alive" | "slain"; clew?: boolean;
  /** Things done once a season or once a day: key → season key or day. */
  marks?: Record<string, string | number>;
  /** A citadel's plan: 2 is the Mycenae-like one (Dec 16); a citadel found before that keeps its old plan (1). */
  layout?: number;
}

const hash = (seed: number, a: number, b: number, salt: number) => {
  let h = (seed ^ Math.imul(a, 0x27d4eb2d) ^ Math.imul(b, 0x165667b1) ^ salt) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};

// ------------------------------------------------------------------ citadels
/** Citadels: one in some of each 10×10 block of the world, never within three screens of home, never across the village road. */
const FR = 10;
/** The share of 10x10 blocks with a citadel (of the 0.55 that once had one): about half as many as before. */
const FORT_SHARE = 0.28;
const BEASTS = ["lion", "stymphalian"]; // (the Sphinx keeps her own rock)
/** How far apart two places are: the screens between their nearest edges, counted the long way (0 if they touch). */
export function rectGap(a: { x0: number; y0: number; w: number; h: number }, b: { x0: number; y0: number; w: number; h: number }) {
  return Math.max(Math.max(0, a.x0 - (b.x0 + b.w - 1), b.x0 - (a.x0 + a.w - 1)), Math.max(0, a.y0 - (b.y0 + b.h - 1), b.y0 - (a.y0 + a.h - 1)));
}
/** No two of the world's special places (citadels, sanctuaries, the lairs of the great beasts) nearer than this. */
export const SPECIAL_GAP = 4;
/** Citadels already found, or promised by a signpost, keep their places whatever the spacing rule says (main.ts sets this). */
let fortKept: (id: string) => boolean = () => false;
export function setFortKeeper(f: (id: string) => boolean) { fortKept = f; }
/** Is a screen well inland (no sea within it or near)? main.ts sets this from the world's sea plan. Citadels stand only there. */
let fortLand: (x: number, y: number) => boolean = () => true;
export function setFortLand(f: (x: number, y: number) => boolean) { fortLand = f; }
/** A block's citadel as first rolled, before the spacing rule: where it lies, and the rest of its dice. */
function fortRaw(seed: number, rx: number, ry: number) {
  const s = hash(seed, rx, ry, 0xf0e7), r = rng(s), roll = r();
  if (roll > 0.55) return null;
  const x0 = rx * FR + 1 + Math.floor(r() * (FR - 4)), y0 = ry * FR + 1 + Math.floor(r() * (FR - 4));
  // Far enough from home (six stadia), and clear of the village road (the column x = 0 running south).
  for (let y = y0; y <= y0 + 2; y++) for (let x = x0; x <= x0 + 2; x++) if (Math.abs(x) + Math.abs(y) < 6 || x === 0) return null; // six stadia out at the nearest
  const id = `F${x0},${y0}`;
  if (roll > FORT_SHARE && !fortKept(id)) return null; // (Dec 16: half as many as before; any already found or promised stands)
  if (!fortKept(id)) for (let y = y0; y <= y0 + 2; y++) for (let x = x0; x <= x0 + 2; x++) if (!fortLand(x, y)) return null; // never out at sea, nor on the shore
  return { x0, y0, w: 3, h: 3, s, r, id };
}
export function fortressAt(seed: number, wx: number, wy: number): SiteInfo | null {
  const rx = Math.floor(wx / FR), ry = Math.floor(wy / FR);
  const f = fortRaw(seed, rx, ry); if (!f) return null;
  const { x0, y0, s, r } = f;
  if (wx < x0 || wy < y0 || wx > x0 + 2 || wy > y0 + 2) return null;
  // Too near a neighbouring block's citadel: the one with the lower dice stands, unless this one is already known.
  if (!fortKept(f.id)) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const n = fortRaw(seed, rx + dx, ry + dy);
    if (n && rectGap(f, n) < SPECIAL_GAP && (fortKept(n.id) || n.s < s)) return null;
  }
  const gate = (["N", "S", "E", "W"] as Side[])[Math.floor(r() * 4)];
  const fr = r(), fate: Fate = fr < 0.35 ? "thriving" : fr < 0.6 ? "brigands" : fr < 0.82 ? "beast" : "haunted";
  return { id: `F${x0},${y0}`, kind: "fortress", x0, y0, w: 3, h: 3, seed: s, gate, fate, beast: BEASTS[Math.floor(r() * BEASTS.length)] };
}

/** The legendary citadels, named in the order you find them. */
export const CITADELS: { name: string; god: string; line: string; fate?: Fate; beast?: string; king?: string }[] = [
  { name: "Tiryns", god: "Hera", line: "Tiryns of the great walls, raised by the Cyclopes for King Proitos; Herakles set out on his labors from here.", fate: "thriving", king: "Eurystheus" },
  { name: "Mycenae", god: "Hera", line: "Mycenae, rich in gold, Agamemnon's citadel; the curse of the house of Atreus lies on it still.", fate: "haunted", king: "Atreus" },
  { name: "the Cadmeia", god: "Ares", line: "The Cadmeia, citadel of Thebes, founded by Cadmus where he sowed the dragon's teeth.", fate: "haunted", king: "Kreon" },
  { name: "Pylos", god: "Poseidon", line: "Sandy Pylos, the palace of old Nestor, where they sacrificed black bulls to Poseidon on the shore.", fate: "thriving", king: "Nestor" },
  { name: "Midea", god: "Hera", line: "Midea on its crag, Perseus' city, guarding the road over the hills.", king: "Electryon" },
  { name: "Gla", god: "Athena", line: "Gla: a vast fortress on a rock, whose builders no one remembers." },
  { name: "Iolkos", god: "Hera", line: "Iolkos, Pelias' citadel, where Jason came down from the mountain with one sandal.", king: "Pelias" },
  { name: "Orchomenos", god: "Dionysus", line: "Orchomenos of the Minyans, whose treasury was the wonder of the world.", king: "Minyas" },
  { name: "Larisa", god: "Athena", line: "Larisa, the high citadel of Argos.", king: "Adrastos" },
  { name: "Kalydon", god: "Artemis", line: "Kalydon, Meleager's city, which Artemis punished with the great boar.", king: "Oineus" },
  { name: "Asine", god: "Apollo", line: "Asine on its headland, which Homer names among the cities that sailed for Troy." },
  { name: "Amyklai", god: "Apollo", line: "Amyklai, where Apollo's friend Hyakinthos fell, and the flower sprang from his blood.", king: "Tyndareos" },
];

/** Kings for a living citadel whose own name has no king in the stories. */
export const KING_NAMES = ["Akastos", "Admetos", "Phyleus", "Echemos", "Thestor", "Amphimachos", "Peleus", "Iphitos", "Aigialeus", "Neleus"];

/** One tile of a citadel's layout, in the coordinates of the whole site (120 × 90 tiles). */
export interface FortCell { o?: number; g?: number }
export interface FortLayout {
  cells: (FortCell | undefined)[][];
  /** Props, in site tiles: [key, x, y, solid]. */
  props: [string, number, number, boolean][];
  pithoi: [number, number][];
  hearth: [number, number]; treasury: [number, number]; throne: [number, number]; altar: [number, number];
  tholos: [number, number]; cistern: [number, number]; gateAt: [number, number];
  /** The houses: [x0, y0, w, h, the door's x] (the door is in the bottom wall). */
  houses: [number, number, number, number, number][];
  /** Its houses are village cottages (props), not walls of tiles (the Mycenae plan, where people live). */
  cottages?: boolean;
}

/** Tile numbers, passed in so this module needn't know the tile sheet. */
export interface Tiles { WALL: number; FLAGS: number; COLUMN: number; STONE: number; BOULDER: number; BRUSH: number; TREE: number; OLIVE: number; WATER: number; PATH: number; DIRT: number; LIMESTONE: number; FLOWERS: number; TERRACE?: number; CYPRESS?: number;
  /** (Dec 29, Delphi) */ CLIFF?: number; SHALLOW?: number; PLANE?: number; PINE?: number; PLANK?: number; DRYGRASS?: number; BONES?: number; THORN?: number; HWALL?: number; HDOOR?: number; ROOF?: number; TUFT?: number; PEBBLES?: number; BLOOMS?: number; KWALL?: number; GYPSUM?: number; FENCE?: number }

/**
 * The citadel: a ring of wall wandering round the middle of the site, a gate in it on the gate side and a postern
 * opposite; inside, a court and the palace in the middle screen, storerooms and houses about, a cistern; outside,
 * a road up to the gate and a beehive tomb.
 */
export function fortressLayout(si: SiteInfo, T: Tiles): FortLayout {
  const W = 120, H = 90, r = rng(si.seed ^ 0x51a7);
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[y][x] = { ...cells[y][x], ...c }; };
  const cx = 60, cy = 45, A = 37, B = 28, p1 = r() * 6.28, p2 = r() * 6.28;
  // The ring: a rounded square whose radius wanders a little.
  const norm = (x: number, y: number) => { const u = (x - cx) / A, v = (y - cy) / B; return Math.pow(Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4), 0.25); };
  const rad = (x: number, y: number) => { const t = Math.atan2((y - cy) / B, (x - cx) / A); return 1 + 0.05 * Math.sin(3 * t + p1) + 0.03 * Math.sin(5 * t + p2); };
  const TH = 0.085;
  const ruined = si.fate === "thriving" ? 0 : si.fate !== "haunted" ? 0.04 : 0.02, kept = si.fate === "thriving";
  const gate = si.gate ?? "S";
  const onAxis = (x: number, y: number, w: number, side: Side) => (side === "N" || side === "S" ? Math.abs(x + 0.5 - cx) <= w : Math.abs(y + 0.5 - cy) <= w) && (side === "N" ? y < cy : side === "S" ? y > cy : side === "W" ? x < cx : x > cx);
  const opp: Record<Side, Side> = { N: "S", S: "N", E: "W", W: "E" };
  let gateAt: [number, number] = [cx, cy];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = norm(x + 0.5, y + 0.5), R = rad(x + 0.5, y + 0.5);
    if (n <= R && n > R - TH) {
      if (onAxis(x, y, 1.6, gate)) { set(x, y, { o: -1, g: T.PATH }); gateAt = [x, y]; continue; } // the gate
      if (onAxis(x, y, 0.6, opp[gate])) { set(x, y, { o: -1, g: T.DIRT }); continue; } // the postern
      set(x, y, { o: r() < ruined ? T.STONE : T.WALL, g: T.DIRT });
    } else if (n <= R - TH) {
      // Inside the walls: trodden ground, a little rubble and overgrowth.
      const k = r();
      set(x, y, { o: kept ? (k < 0.012 ? T.OLIVE : k < 0.02 ? T.FLOWERS : -1) : k < 0.03 ? T.STONE : k < 0.06 ? T.BRUSH : k < 0.07 ? T.OLIVE : -1, g: r() < 0.6 ? T.LIMESTONE : T.DIRT }); // a living city is swept and tended
    } else if (n <= R + 0.04) set(x, y, { o: r() < 0.15 ? T.STONE : -1 }); // a clear strip below the walls
  }
  // Gateposts: great stones either side of the gate.
  const props: FortLayout["props"] = [];
  // The road: from the edge of the site on the gate side, up through the gate, round the palace to its court.
  const road = (pts: [number, number][]) => {
    for (let k = 1; k < pts.length; k++) {
      let [x, y] = pts[k - 1]; const [tx, ty] = pts[k], horiz = y === ty;
      for (let i = 0; i < 200; i++) {
        for (let d = -1; d <= 1; d++) { const [ax, ay] = horiz ? [x, y + d] : [x + d, y]; if (cells[ay]?.[ax]?.o !== T.WALL) set(ax, ay, { o: -1, g: T.PATH }); }
        if (x === tx && y === ty) break;
        if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y);
      }
    }
  };
  const cty = cy + 1; // the road's end, in the court before the palace
  road(gate === "S" ? [[cx, H - 1], [cx, cty]] : gate === "N" ? [[cx, 0], [cx, cy - 22], [cx - 15, cy - 22], [cx - 15, cty], [cx, cty]]
    : gate === "W" ? [[0, cy], [cx - 15, cy], [cx - 15, cty], [cx, cty]] : [[W - 1, cy], [cx + 15, cy], [cx + 15, cty], [cx, cty]]);
  // The palace: a megaron with its porch, its hearth and four columns, and a throne; a court before it with the altar.
  const mx0 = cx - 7, my0 = cy - 11, mw = 14, mh = 9;
  for (let y = my0; y < my0 + mh; y++) for (let x = mx0; x < mx0 + mw; x++) {
    const wall = x === mx0 || x === mx0 + mw - 1 || y === my0 || y === my0 + mh - 1;
    const door = y === my0 + mh - 1 && Math.abs(x + 0.5 - cx) <= 1;
    set(x, y, { o: wall && !door ? T.WALL : -1, g: T.FLAGS });
  }
  for (const [dx, dy] of [[-3, 3], [2, 3], [-3, 6], [2, 6]]) set(cx + dx, my0 + dy, { o: T.COLUMN });
  const hearth: [number, number] = [cx, my0 + 5];
  const throne: [number, number] = [mx0 + mw - 3, my0 + 4];
  // The treasury: a small strong room on the palace's west side, its door into the hall.
  const tx0 = mx0 - 5, ty0 = my0 + 1;
  for (let y = ty0; y < ty0 + 5; y++) for (let x = tx0; x < tx0 + 6; x++) {
    const wall = x === tx0 || x === tx0 + 5 || y === ty0 || y === ty0 + 4;
    set(x, y, { o: wall ? T.WALL : -1, g: T.FLAGS });
  }
  set(tx0 + 5, ty0 + 2, { o: -1 }); set(mx0, ty0 + 2, { o: -1 }); // through the shared wall into the hall
  const treasury: [number, number] = [tx0 + 2, ty0 + 2];
  // The court, paved, south of the hall, with the altar.
  for (let y = my0 + mh; y < my0 + mh + 8; y++) for (let x = cx - 8; x < cx + 8; x++) set(x, y, { o: -1, g: T.FLAGS });
  const altar: [number, number] = [cx, my0 + mh + 5];
  // Storerooms and houses about the inner ground, each with its storage jars.
  const pithoi: [number, number][] = [], houses: FortLayout["houses"] = [];
  const inside = (x: number, y: number) => norm(x + 0.5, y + 0.5) <= rad(x + 0.5, y + 0.5) - TH - 0.03;
  const busy = (x: number, y: number) => (x >= tx0 - 2 && x <= mx0 + mw + 1 && y >= my0 - 2 && y <= my0 + mh + 9) || cells[y]?.[x]?.g === T.PATH;
  for (let k = 0, made = 0; k < 400 && made < 14; k++) {
    const w = 5 + Math.floor(r() * 3), h = 4 + Math.floor(r() * 2), x0 = 14 + Math.floor(r() * (W - 28)), y0 = 10 + Math.floor(r() * (H - 20));
    let ok = true;
    for (let y = y0 - 1; y <= y0 + h && ok; y++) for (let x = x0 - 1; x <= x0 + w && ok; x++) if (!inside(x, y) || busy(x, y) || cells[y][x]?.o === T.WALL || cells[y][x]?.o === T.COLUMN) ok = false;
    // Not across the seams between screens, so no room is cut in half by an edge.
    if (Math.floor(x0 / SW) !== Math.floor((x0 + w) / SW) || Math.floor(y0 / SH) !== Math.floor((y0 + h) / SH)) ok = false;
    if (!ok) continue;
    made++;
    const doorX = x0 + 1 + Math.floor(r() * (w - 2)); houses.push([x0, y0, w, h, doorX]);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const wall = x === x0 || x === x0 + w - 1 || y === y0 || y === y0 + h - 1;
      set(x, y, { o: wall && !(y === y0 + h - 1 && x === doorX) ? (r() < ruined * 3 ? T.STONE : T.WALL) : -1, g: T.DIRT });
    }
    const n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) pithoi.push([x0 + 1 + (i % (w - 2)), y0 + 1]);
  }
  // A cistern: still water under a stone lip, somewhere inside (not in the middle screen).
  let cistern: [number, number] = [cx - 25, cy + 18];
  for (let k = 0; k < 200; k++) {
    const x = 12 + Math.floor(r() * (W - 24)), y = 8 + Math.floor(r() * (H - 16));
    if (x >= 40 && x < 80 && y >= 30 && y < 60) continue;
    let ok = true; for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 3; xx <= x + 3; xx++) if (!inside(xx, yy) || busy(xx, yy) || cells[yy][xx]?.o !== -1 && cells[yy][xx]?.o !== T.STONE && cells[yy][xx]?.o !== T.BRUSH && cells[yy][xx]?.o !== T.OLIVE) ok = false;
    if (Math.floor((x - 3) / SW) !== Math.floor((x + 3) / SW) || Math.floor((y - 2) / SH) !== Math.floor((y + 2) / SH)) ok = false;
    if (ok) { cistern = [x, y]; break; }
  }
  for (let yy = cistern[1] - 1; yy <= cistern[1] + 1; yy++) for (let xx = cistern[0] - 2; xx <= cistern[0] + 2; xx++) set(xx, yy, { o: Math.abs(yy - cistern[1]) < 1 && Math.abs(xx - cistern[0]) < 2 ? T.WATER : -1, g: T.FLAGS });
  // A beehive tomb outside the walls, its passage facing away: in a corner screen the road doesn't cross.
  const corners: [number, number][] = [[14, 12], [106, 12], [14, 78], [106, 78]];
  const tholos = corners[Math.floor(r() * 4)];
  for (let y = tholos[1] - 4; y <= tholos[1] + 4; y++) for (let x = tholos[0] - 4; x <= tholos[0] + 4; x++) {
    const d = Math.hypot(x - tholos[0], (y - tholos[1]) * 1.1);
    if (d <= 4.2) set(x, y, { o: d > 3 ? T.BOULDER : -1, g: T.DIRT });
  }
  const dx = tholos[0] < cx ? 1 : -1; // the passage runs toward the citadel
  for (let i = 3; i <= 7; i++) for (const off of [-1, 0, 1]) set(tholos[0] + dx * i, tholos[1] + off, { o: off === 0 ? -1 : T.STONE, g: T.DIRT });
  return { cells, props, pithoi, hearth, treasury, throne, altar, tholos, cistern, gateAt, houses };
}


/**
 * The citadel after Mycenae (Dec 16): a hill crowned by a circuit of Cyclopean wall in an irregular outline; the Lion
 * Gate at a corner, reached along the foot of the wall past a bastion; Grave Circle A just inside it, a ring of upright
 * slabs and stelae; the Great Ramp climbing to the summit, where the palace stands (megaron, great court, throne,
 * treasury, altar); the slopes stepped in terraces behind retaining walls, houses packed along them; a postern and
 * a cistern at the back; outside, the rocky fall of the hill, the beehive tomb by the approach road, and (in a living
 * city) the artisans' houses below the walls.
 *
 * Drawn for a gate to the south or west (the road coming in from that side's middle), then turned over for north or
 * east. Houses keep their doors in their bottom walls whichever way it's turned.
 */
export function fortressLayoutMycenae(si: SiteInfo, T: Tiles): FortLayout {
  const W = 120, H = 90, r = rng(si.seed ^ 0x3ce1);
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const gate = si.gate ?? "S", flipX = gate === "E", flipY = gate === "N", west = gate === "W" || gate === "E";
  const tx = (x: number) => (flipX ? W - 1 - x : x), ty = (y: number) => (flipY ? H - 1 - y : y);
  const P = (x: number, y: number): [number, number] => [tx(x), ty(y)];
  const get = (x: number, y: number) => cells[ty(y)]?.[tx(x)];
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[ty(y)][tx(x)] = { ...cells[ty(y)][tx(x)], ...c }; };
  const TERR = T.TERRACE ?? T.WALL, CYP = T.CYPRESS ?? T.TREE;
  // Only a haunted citadel is a ruin; one with people in it (a living city, or brigands, or the households a beast has
  // driven out lately) stands whole, its houses village cottages along the terraces.
  const haunted = si.fate === "haunted", kept = si.fate === "thriving", ruined = haunted ? 0.05 : 0, cottages = !haunted;
  // The outline of the walls: a rough triangle on the hill, its vertices jittered.
  const V: [number, number][] = [[18, 54], [17, 71], [40, 75], [62, 78], [90, 72], [106, 58], [108, 34], [96, 15], [64, 10], [36, 16], [22, 32]]
    .map(([x, y], i) => (i === 1 || i === 2 ? [x, y] : [x + Math.round((r() - 0.5) * 6), y + Math.round((r() - 0.5) * 5)]) as [number, number]);
  const insidePoly = (x: number, y: number) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const [xi, yi] = V[i], [xj, yj] = V[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const edgeD = (x: number, y: number) => { let d = 1e9; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const [ax, ay] = V[j], [bx, by] = V[i], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } return d; };
  const SUM: [number, number] = [62, 37]; // the summit
  const lvl = (x: number, y: number) => { const d = Math.hypot((x - SUM[0]) / 1.5, y - SUM[1]); return d < 11 ? 2 : d < 21 ? 1 : 0; };
  // (Dec 21 fix: the terraces are drawn in the same stone as the circuit (TERRACE is WALL in the game), so the roads must
  // know the circuit by where it is, not by its tile; else the ramp stopped at the first terrace and the palace was shut.)
  const circuit = new Set<number>();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const inn = insidePoly(x + 0.5, y + 0.5), d = edgeD(x + 0.5, y + 0.5);
    if (inn && d < 3) { set(x, y, { o: r() < ruined ? T.STONE : T.WALL, g: T.DIRT }); circuit.add(y * W + x); } // the Cyclopean circuit, three blocks thick
    else if (inn) { const k = r(), L = lvl(x, y); set(x, y, { o: kept ? (k < 0.006 ? T.OLIVE : -1) : !haunted ? (k < 0.012 ? T.BRUSH : k < 0.018 ? T.OLIVE : -1) : k < 0.025 ? T.STONE : k < 0.05 ? T.BRUSH : k < 0.058 ? T.OLIVE : -1, g: L === 2 ? (r() < 0.9 ? T.LIMESTONE : T.FLAGS) : L === 1 ? (r() < 0.9 ? T.LIMESTONE : T.DIRT) : (r() < 0.1 ? T.LIMESTONE : T.DIRT) }); } // each terrace its own even ground
    else if (d < 9) { const k = r(); set(x, y, { o: d < 1.5 ? -1 : k < 0.035 ? T.STONE : k < 0.06 ? T.BOULDER : k < 0.1 ? T.BRUSH : -1, g: d < 4 ? T.DIRT : undefined }); } // the rocky fall of the hill below the walls
  }
  // Terraces: retaining walls on the contours of the hill (the ramp and the stairs go through them).
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (!insidePoly(x + 0.5, y + 0.5) || edgeD(x + 0.5, y + 0.5) < 4) continue;
    const L = lvl(x, y);
    if ([[0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => lvl(x + dx, y + dy) < L)) set(x, y, { o: r() < ruined * 2 ? T.STONE : TERR, g: T.LIMESTONE });
  }
  const props: FortLayout["props"] = [];
  // The road: from the edge of the site, along the foot of the walls, to the Lion Gate; then the Great Ramp up to the palace.
  const road = (pts: [number, number][], wide = 1) => {
    for (let k = 1; k < pts.length; k++) {
      let [x, y] = pts[k - 1]; const [ex, ey] = pts[k], horiz = y === ey;
      for (let i = 0; i < 300; i++) {
        for (let d = -wide; d <= wide; d++) { const [ax, ay] = horiz ? [x, y + d] : [x + d, y]; if (!circuit.has(ay * W + ax) || (ay >= 70 && ay <= 76 && ax >= 27 && ax <= 31)) set(ax, ay, { o: -1, g: T.PATH }); }
        if (x === ex && y === ey) break;
        if (x !== ex) x += Math.sign(ex - x); else y += Math.sign(ey - y);
      }
    }
  };
  const GX = 29; // the gate's column, on the south-west stretch of wall
  road(west ? [[0, 45], [8, 45], [8, 85], [GX, 85], [GX, 77]] : [[60, H - 1], [60, 85], [GX, 85], [GX, 77]]);
  road([[GX, 77], [GX, 70]]);
  const gateAt = P(GX, 74);
  for (let x = GX - 1; x <= GX + 1; x++) for (let y = 70; y <= 77; y++) set(x, y, { o: -1, g: T.PATH }); // the passage through the wall
  // The bastion: a tower of wall thrust out on the gate's right, so the way in runs between it and the wall.
  for (let y = 76; y <= 83; y++) for (let x = GX + 3; x <= GX + 6; x++) set(x, y, { o: T.WALL, g: T.DIRT });
  props.push(["liongate", ...P(GX, 76), false]);
  props.push(["tower", ...P(GX + 4, 83), true]); // the bastion's tower, its door at the foot (enterable, TowerScene)
  // Grave Circle A, just inside on the right: a double ring of upright slabs, stelae within.
  const GC: [number, number] = [GX + 11, 65];
  for (let y = GC[1] - 6; y <= GC[1] + 6; y++) for (let x = GC[0] - 6; x <= GC[0] + 6; x++) {
    const d = Math.hypot(x - GC[0], y - GC[1]); if (d > 5.6) continue;
    const ring = d > 4.4, gap = ring && x < GC[0] - 3 && Math.abs(y - GC[1]) <= 1;
    set(x, y, { o: ring && !gap ? (r() < ruined * 2 ? T.STONE : TERR) : -1, g: ring ? T.LIMESTONE : T.FLAGS });
  }
  for (const [dx, dy] of [[-1, -2], [2, -1], [0, 2]]) props.push(["stele", ...P(GC[0] + dx, GC[1] + dy), true]);
  // The Great Ramp: up from the gate, round the grave circle, to the summit; and the palace's court at its head.
  road([[GX, 70], [GX, 56], [50, 56], [50, 48], [62, 48]]);
  // The palace on the summit: the megaron, porch and four columns about the hearth, the throne; the great court before
  // it with the altar; the treasury on its west side; a propylon (two columns) where the ramp comes into the court.
  const mx0 = SUM[0] - 7, my0 = SUM[1] - 9, mw = 14, mh = 9;
  for (let y = my0 - 1; y < my0 + mh + 9; y++) for (let x = mx0 - 7; x < mx0 + mw + 2; x++) set(x, y, { o: -1, g: T.FLAGS }); // the summit levelled and paved
  for (let y = my0; y < my0 + mh; y++) for (let x = mx0; x < mx0 + mw; x++) {
    const wall = x === mx0 || x === mx0 + mw - 1 || y === my0 || y === my0 + mh - 1, door = y === my0 + mh - 1 && Math.abs(x + 0.5 - SUM[0]) <= 1;
    set(x, y, { o: wall && !door ? T.WALL : -1, g: T.FLAGS });
  }
  for (const [dx, dy] of [[-3, 3], [2, 3], [-3, 6], [2, 6]]) set(SUM[0] + dx, my0 + dy, { o: T.COLUMN });
  const hearth = P(SUM[0], my0 + 5), throne = P(mx0 + mw - 3, my0 + 4);
  const tx0 = mx0 - 5, ty0 = my0 + 1;
  for (let y = ty0; y < ty0 + 5; y++) for (let x = tx0; x < tx0 + 6; x++) set(x, y, { o: x === tx0 || x === tx0 + 5 || y === ty0 || y === ty0 + 4 ? T.WALL : -1, g: T.FLAGS });
  set(tx0 + 5, ty0 + 2, { o: -1 }); set(mx0, ty0 + 2, { o: -1 });
  const treasury = P(tx0 + 2, ty0 + 2);
  const altar = P(SUM[0] + 4, my0 + mh + 4);
  set(SUM[0] - 3, my0 + mh + 7, { o: T.COLUMN }); set(SUM[0] + 2, my0 + mh + 7, { o: T.COLUMN }); // the propylon
  for (const [dx, dy] of [[-6, 3], [8, 2]]) set(SUM[0] + dx, my0 + mh + dy, { o: CYP }); // cypresses in the court
  // The postern at the back, through the wall where it bends east, and the cistern near it down its secret stair.
  const back = V[6]; // (the north-east bend)
  for (let k = -1; k <= 4; k++) for (let w2 = -1; w2 <= 1; w2++) { const x = back[0] - k, y = back[1] - 6 + w2; if (get(x, y)?.o === T.WALL) set(x, y, { o: -1, g: T.DIRT }); }
  let cistern: [number, number] = [92, 24];
  for (let k = 0; k < 60; k++) { const x = 86 + Math.floor(r() * 10), y = 20 + Math.floor(r() * 7); if (insidePoly(x - 3, y) && insidePoly(x + 3, y) && edgeD(x, y) > 5 && Math.floor((x - 3) / SW) === Math.floor((x + 3) / SW) && Math.floor((y - 2) / SH) === Math.floor((y + 2) / SH)) { cistern = [x, y]; break; } }
  for (let yy = cistern[1] - 1; yy <= cistern[1] + 1; yy++) for (let xx = cistern[0] - 2; xx <= cistern[0] + 2; xx++) set(xx, yy, { o: Math.abs(yy - cistern[1]) < 1 && Math.abs(xx - cistern[0]) < 2 ? T.WATER : -1, g: T.FLAGS });
  // Streets along the terraces, and stairs down from the summit to east and west.
  road([[50, 48], [50, 30], [44, 30]]); road([[74, 48], [86, 48], [86, 62]]); road([[62, 48], [74, 48]]);
  // Houses: packed along the terraces, doors to the south, none across the seams between screens; more in a living city.
  const pithoi: [number, number][] = [], houses: FortLayout["houses"] = [];
  const taken = new Set<number>(); // tiles a cottage stands on (real coordinates)
  const busyC = (x: number, y: number) => { const c = get(x, y); if (taken.has(ty(y) * W + tx(x))) return true; return !insidePoly(x + 0.5, y + 0.5) || edgeD(x + 0.5, y + 0.5) < 4.2 || c?.g === T.PATH || c?.g === T.FLAGS || (c?.o !== undefined && c.o !== -1 && c.o !== T.STONE && c.o !== T.BRUSH && c.o !== T.OLIVE) || Math.hypot(x - GC[0], y - GC[1]) < 7.5; };
  const want = kept ? 48 : cottages ? 34 : 26;
  const house = (x0: number, y0: number, w: number, h: number, outside = false) => {
    if (cottages) { // a village cottage (3x3 tiles, its door at the foot of the middle) and a storage jar beside it
      const [ax, ay] = P(x0, y0), [bx, by] = P(x0 + w - 1, y0 + h - 1), rx = Math.min(ax, bx), ry = Math.min(ay, by), cx = flipX ? rx + 1 : rx;
      if (Math.floor(rx / SW) !== Math.floor((rx + w) / SW) || Math.floor(ry / SH) !== Math.floor((ry + h) / SH)) return false;
      houses.push([cx, ry, 3, 3, cx + 1]);
      for (let y = ry; y < ry + h; y++) for (let x = rx; x < rx + w; x++) { cells[y][x] = { ...cells[y][x], o: -1, g: T.DIRT }; taken.add(y * W + x); }
      props.push([`cottage${(cx * 7 + ry * 3) % 3}`, cx, ry, true]);
      if (!outside) pithoi.push([flipX ? rx : rx + 3, ry + 2]);
      return true;
    }
    // In the real (turned) coordinates: the rectangle, its door in the bottom wall.
    const [ax, ay] = P(x0, y0), [bx, by] = P(x0 + w - 1, y0 + h - 1), rx = Math.min(ax, bx), ry = Math.min(ay, by);
    if (Math.floor(rx / SW) !== Math.floor((rx + w) / SW) || Math.floor(ry / SH) !== Math.floor((ry + h) / SH)) return false;
    const doorX = rx + 1 + Math.floor(r() * (w - 2)); houses.push([rx, ry, w, h, doorX]);
    for (let y = ry; y < ry + h; y++) for (let x = rx; x < rx + w; x++) {
      const wall = x === rx || x === rx + w - 1 || y === ry || y === ry + h - 1;
      cells[y][x] = { ...cells[y][x], o: wall && !(y === ry + h - 1 && x === doorX) ? (r() < ruined * 3 ? T.STONE : T.WALL) : -1, g: T.DIRT };
    }
    cells[ry + h]![doorX] = { ...cells[ry + h]![doorX], o: -1 }; // the step out of the door kept clear
    if (!outside) { const n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) pithoi.push([rx + 1 + (i % (w - 2)), ry + 1]); }
    return true;
  };
  for (let k = 0, made = 0; k < 4000 && made < want; k++) {
    const w = cottages ? 4 : 4 + Math.floor(r() * 4), h = cottages ? 3 : 4 + Math.floor(r() * 2), x0 = 20 + Math.floor(r() * 86), y0 = 14 + Math.floor(r() * 58);
    let ok = true;
    for (let y = y0 - 1; y <= y0 + h && ok; y++) for (let x = x0 - 1; x <= x0 + w && ok; x++) if (busyC(x, y)) ok = false;
    if (ok && house(x0, y0, w, h)) made++;
  }
  // The artisans' houses below the walls, along the approach (a living city).
  if (kept) for (let k = 0, made = 0; k < 300 && made < 5; k++) {
    const w = cottages ? 4 : 5 + Math.floor(r() * 2), h = cottages ? 3 : 4, x0 = 64 + Math.floor(r() * 44), y0 = 79 + Math.floor(r() * 4);
    let ok = true;
    for (let y = y0 - 1; y <= y0 + h && ok; y++) for (let x = x0 - 1; x <= x0 + w && ok; x++) { const c = get(x, y); if (taken.has(ty(y) * W + tx(x)) || y >= H - 1 || x >= W - 1 || insidePoly(x + 0.5, y + 0.5) || edgeD(x + 0.5, y + 0.5) < 2 || c?.g === T.PATH || (c?.o !== undefined && c.o !== -1 && c.o !== T.STONE && c.o !== T.BRUSH && c.o !== T.BOULDER)) ok = false; }
    if (ok && house(x0, y0, w, h, true)) made++;
  }
  // The beehive tomb beside the approach road, its passage toward the road.
  const TH0: [number, number] = [12, 79];
  for (let y = TH0[1] - 4; y <= TH0[1] + 4; y++) for (let x = TH0[0] - 4; x <= TH0[0] + 4; x++) { const d = Math.hypot(x - TH0[0], (y - TH0[1]) * 1.1); if (d <= 4.2) set(x, y, { o: d > 3 ? T.BOULDER : -1, g: T.DIRT }); }
  for (let i = 3; i <= 7; i++) for (const off of [-1, 0, 1]) set(TH0[0] + i, TH0[1] + off, { o: off === 0 ? -1 : T.STONE, g: T.DIRT });
  const tholos = P(TH0[0], TH0[1]);
  return { cells, props, pithoi, hearth, treasury, throne, altar, tholos, cistern: P(cistern[0], cistern[1]), gateAt, houses, cottages };
}

// ------------------------------------------------------------------ isles
/**
 * Isles on the open sea, of two kinds (Dec 16). Islets: one screen, a little green rock or a reef, scattered over the
 * deep water (one in some 5×5 blocks). And the isles of the stories, each of them at most once in a world and not in
 * every world: Aiaia, Ogygia, Delos, Anthemoessa, Lemnos, Goat Isle, somewhere out at sea, well apart. (The bigger
 * islands with their own lands are the sea plan's, seaplan.ts; Crete is placed with the sanctuaries.)
 */
const IR = 5;
/** Deep water, well clear of any shore: main.ts sets this from the world's sea plan, with a key that changes with it. */
let isleSea: (x: number, y: number) => boolean = () => true, isleSeaKey: () => string = () => "";
export function setIsleSea(f: (x: number, y: number) => boolean, key: () => string) { isleSea = f; isleSeaKey = key; }
/** An isle already found keeps its place and kind, whatever the rules now say (main.ts sets this from the save). */
let isleFound: (x: number, y: number) => SiteInfo | null = () => null;
export function setIsleFound(f: (x: number, y: number) => SiteInfo | null) { isleFound = f; }
/** (Jan 1) A named isle no ship can find yet (Colchis, until the Clashing Rocks are passed): main.ts sets this. */
let isleHidden: (name: string) => boolean = () => false;
export function setIsleHidden(f: (name: string) => boolean) { isleHidden = f; }
/** The isles of the stories: kind, name, size, and the chance one is in any given world. */
export const NAMED_ISLES: { isle: IsleType; name: string; w: number; h: number; chance: number; dist?: [number, number]; west?: boolean; east?: boolean }[] = [
  { isle: "nymph", name: "Aiaia", w: 2, h: 2, chance: 0.5 },
  { isle: "nymph", name: "Ogygia", w: 2, h: 1, chance: 0.5 },
  { isle: "sacred", name: "Delos", w: 1, h: 1, chance: 0.6 },
  { isle: "sirens", name: "Anthemoessa", w: 1, h: 1, chance: 0.5 },
  { isle: "forge", name: "Lemnos", w: 2, h: 2, chance: 0.45 },
  { isle: "goats", name: "Goat Isle", w: 2, h: 1, chance: 0.55 },
  // (Dec 31, George) Geryon's red island at the far west of the world, and the Sun's island with his cattle: in every world.
  { isle: "erytheia", name: "Erytheia", w: 2, h: 2, chance: 1, dist: [26, 40], west: true },
  { isle: "thrinacia", name: "Thrinacia", w: 2, h: 1, chance: 1, dist: [12, 30] },
  // (Jan 1, George) Over the sea at the two ends of the world: the Hesperides' garden in the far west, Colchis and the Golden Fleece in the far east (beyond the Clashing Rocks).
  { isle: "hesperides", name: "the Garden of the Hesperides", w: 1, h: 1, chance: 1, dist: [30, 44], west: true },
  { isle: "colchis", name: "Colchis", w: 1, h: 1, chance: 1, dist: [30, 42], east: true },
];
let namedCache: { key: string; list: SiteInfo[] } | null = null;
/** This world's isles of the stories, where they are. */
export function namedIsles(seed: number): SiteInfo[] {
  const key = `${seed}:${isleSeaKey()}`;
  if (namedCache?.key === key) return namedCache.list;
  const list: SiteInfo[] = [];
  NAMED_ISLES.forEach((d, i) => {
    const r = rng(hash(seed, i, 41, 0x1d5a));
    if (r() >= d.chance) return;
    for (let t = 0; t < 400; t++) {
      const ends = d.isle === "hesperides" || d.isle === "colchis", far = ends && t < 250 ? 14 * (t / 250) : 0; /* (Jan 1: the two ends of the world keep to their bearing, going farther out to find open sea, before swinging round) */
      const spread = ends ? (t < 250 ? 0.9 : 2.4) : t < 200 ? 1.2 : 2.4;
      const dist = (d.dist ? d.dist[0] + r() * (d.dist[1] - d.dist[0]) : 9 + r() * 34) + far, a = d.west ? Math.PI + (r() - 0.5) * spread : d.east ? (r() - 0.5) * spread : r() * Math.PI * 2, x0 = Math.round(Math.cos(a) * dist), y0 = Math.round(Math.sin(a) * dist);
      let ok = true;
      for (let y = y0 - 1; y <= y0 + d.h && ok; y++) for (let x = x0 - 1; x <= x0 + d.w && ok; x++) if (!isleSea(x, y)) ok = false; // open water all round
      if (!ok || list.some((o) => rectGap(o, { x0, y0, w: d.w, h: d.h }) < 5)) continue;
      list.push({ id: `N${d.name}`, kind: "isle", x0, y0, w: d.w, h: d.h, seed: hash(seed, x0, y0, 0x15e2), isle: d.isle, name: d.name });
      break;
    }
  });
  namedCache = { key, list };
  return list;
}
/** The isle at a screen, if any: one already found, one of the stories, or an islet. Only where the sea is. */
export function isleAt(seed: number, wx: number, wy: number): SiteInfo | null {
  const found = isleFound(wx, wy); if (found) return found;
  for (const n of namedIsles(seed)) if (wx >= n.x0 && wy >= n.y0 && wx < n.x0 + n.w && wy < n.y0 + n.h) return isleHidden(n.name!) ? null : n;
  const rx = Math.floor(wx / IR), ry = Math.floor(wy / IR);
  const s = hash(seed, rx, ry, 0x15e1), r = rng(s);
  if (r() > 0.45) return null;
  const isle: IsleType = r() < 0.65 ? "islet" : "reef";
  const x0 = rx * IR + Math.floor(r() * IR), y0 = ry * IR + Math.floor(r() * IR);
  if (wx !== x0 || wy !== y0) return null;
  if (Math.max(Math.abs(wx), Math.abs(wy)) < 2 || !isleSea(wx, wy)) return null;
  if (namedIsles(seed).some((n) => rectGap(n, { x0, y0, w: 1, h: 1 }) < 2)) return null;
  return { id: `I${x0},${y0}`, kind: "isle", x0, y0, w: 1, h: 1, seed: s, isle };
}

export const ISLES: Record<IsleType, { names: string[]; god: string; land: number; line: string }> = {
  nymph: { names: ["Ogygia", "Aiaia"], god: "Hermes", land: 1, line: "A green island, sweet with cedar smoke: a nymph's isle." },
  sirens: { names: ["Anthemoessa"], god: "Apollo", land: 1, line: "The flowery isle, Anthemoessa. The meadow is starred with flowers, and with bones." },
  goats: { names: ["Goat Isle"], god: "Artemis", land: 2, line: "A wooded island where wild goats run without fear: no one hunts here, and no one has ever farmed it." },
  islet: { names: ["a nameless islet"], god: "Poseidon", land: 1, line: "A little green island alone on the sea: grass, a few trees, the gulls'."},
  sacred: { names: ["Delos"], god: "Apollo", land: 12, line: "Delos, the island that once floated free, where Leto clung to the palm and bore Apollo and Artemis. A single palm stands over an old altar." },
  forge: { names: ["Lemnos"], god: "Hephaestus", land: 11, line: "Lemnos, where Hephaestus fell from heaven and kept his forge. The ground is warm, and smoke rises from cracks in it." },
  reef: { names: ["a nameless reef"], god: "Poseidon", land: 7, line: "A low reef of sand and rock, a ship's ribs bleaching on it." },
  nekyia: { names: ["the Isle of Cypresses"], god: "Hades", land: 12, line: "A small dark island a little off the coast, ringed with cypresses, where no birds sing. In the middle of it a cleft goes down into the dark: the way to the dead." },
  erytheia: { names: ["Erytheia"], god: "Ares", land: 10, line: "Erytheia, the red island at the edge of the world where the sun goes down: deep grass, red cliffs, and red cattle grazing, more than you can count." },
  thrinacia: { names: ["Thrinacia"], god: "Apollo", land: 1, line: "Thrinacia, the island of the Sun: three-cornered and bright, and on every meadow the Sun's white cattle graze, their horns gilded, as they have since the world was young." },
  hesperides: { names: ["the Garden of the Hesperides"], god: "Hera", land: 1, line: "The garden at the edge of the world where the sun goes down: an island of flowers in a gold light that never fades, and in the middle of it a tree hung with apples of gold." },
  colchis: { names: ["Colchis"], god: "Ares", land: 2, line: "Colchis, at the far end of the sea where the sun comes up: King Aeetes' country, dark oak woods running down to the water, and somewhere in them Ares' grove." },
  crete: { names: ["Crete"], god: "Zeus", land: 3, line: "Crete of the hundred cities, out in the wine-dark sea: Minos' island, where Zeus was born in a cave on Ida. Somewhere on it stands Knossos." },
};

/** Is a tile of the isle (site coordinates) dry land? A wandering blob in the middle, smaller for a reef. */
export function isleLand(si: SiteInfo) {
  const W = si.w * SW, H = si.h * SH, r = rng(si.seed ^ 0x1a7d);
  const cx = W / 2, cy = H / 2, scale = si.isle === "reef" ? 0.32 : si.isle === "islet" ? 0.55 : si.isle === "nekyia" ? 0.74 : si.isle === "crete" || si.isle === "hesperides" || si.isle === "colchis" ? 0.94 : 0.82;
  const A = (W / 2 - 6) * scale, B = (H / 2 - 5) * scale, p = [r() * 6.28, r() * 6.28, r() * 6.28];
  return (x: number, y: number) => {
    if (x < 4 || y < 4 || x > W - 5 || y > H - 5) return 9; // open water all round the isle's edges
    const u = (x + 0.5 - cx) / A, v = (y + 0.5 - cy) / B, t = Math.atan2(v, u);
    const R = 1 + 0.12 * Math.sin(2 * t + p[0]) + 0.08 * Math.sin(3 * t + p[1]) + 0.05 * Math.sin(5 * t + p[2]);
    return Math.hypot(u, v) / R; // < 1 is land; near 1 is the beach
  };
}

/** Where on the site this screen sits, in words: "the southwest corner", "the north wall", "the heart of it". */
export function partOf(si: { x0: number; y0: number; w: number; h: number }, wx: number, wy: number): string {
  const ix = wx - si.x0, iy = wy - si.y0;
  const ns = si.h === 1 ? "" : iy === 0 ? "north" : iy === si.h - 1 ? "south" : "";
  const ew = si.w === 1 ? "" : ix === 0 ? "west" : ix === si.w - 1 ? "east" : "";
  if (!ns && !ew) return "the heart of it";
  if (ns && ew) return `the ${ns}${ew} corner`;
  return `the ${ns || ew} side`;
}

// ------------------------------------------------------------------ the great sanctuaries: one of each in a world
/**
 * Delphi and Knossos are each one place in the world, set (once, when the world is first walked) somewhere no one
 * has yet been: Delphi at least ten screens out, Knossos at least sixteen. Each is two screens by two.
 */
export type UniqueKind = "delphi" | "knossos" | HolyKind;
export function uniqueAt(anchors: Record<string, string | undefined>, wx: number, wy: number): SiteInfo | null {
  for (const k of ["delphi", "knossos"] as UniqueKind[]) {
    const a = anchors[k]; if (!a) continue;
    const [x0, y0] = a.split(",").map(Number);
    const n = k === "delphi" ? DELPHI_SIZE : KNOSSOS_SIZE;
    if (wx >= x0 && wy >= y0 && wx < x0 + n && wy < y0 + n) return { id: k === "delphi" ? "Delphi" : "Knossos", kind: k, x0, y0, w: n, h: n, seed: (x0 * 7919 + y0 * 104729) >>> 0 };
  }
  // (Jan 1) Dodona, Olympia, Mount Helikon: two by two.
  for (const k of HOLY_KINDS) {
    const a = anchors[k]; if (!a) continue;
    const [x0, y0] = a.split(",").map(Number), n = HOLY_SIZE;
    if (wx >= x0 && wy >= y0 && wx < x0 + n && wy < y0 + n) return { id: HOLY[k].name, kind: k, x0, y0, w: n, h: n, seed: (x0 * 7919 + y0 * 104729) >>> 0 };
  }
  return null;
}
/** A place for a great sanctuary: at the given range from home, clear of everything already walked or settled. */
export function pickUniqueSpot(seed: number, salt: number, lo: number, hi: number, ok: (x0: number, y0: number) => boolean): string | null {
  const r = rng(hash(seed, salt, 7, 0xde1f));
  for (let i = 0; i < 800; i++) {
    const d = lo + Math.floor(r() * (hi - lo + 1)) + 1, a = r() * Math.PI * 2;
    const x0 = Math.round(Math.cos(a) * d), y0 = Math.round(Math.sin(a) * d);
    if (ok(x0, y0)) return `${x0},${y0}`;
  }
  return null;
}

/** Crete: one great isle in each world, six screens wide and three high, far out at sea; Knossos stands on one of its screens. */
export function creteAt(anchors: Record<string, string | undefined>, wx: number, wy: number): SiteInfo | null {
  const a = anchors.crete; if (!a) return null;
  const [x0, y0] = a.split(",").map(Number);
  if (wx < x0 || wy < y0 || wx >= x0 + 6 || wy >= y0 + 3) return null;
  return { id: "Crete", kind: "isle", isle: "crete", x0, y0, w: 6, h: 3, seed: (x0 * 92821 + y0 * 68917 + 0xc4e7) >>> 0 };
}
/** Which of Crete's screens Knossos is on: one of those wholly dry in the middle, chosen by the world's seed. */
export function pickKnossosScreen(si: SiteInfo, seed: number): string {
  const land = isleLand(si), r = rng(hash(seed, si.x0, si.y0, 0x6b05)), good: [number, number][] = [];
  for (let iy = 0; iy < si.h; iy++) for (let ix = 0; ix < si.w; ix++) {
    let ok = true;
    for (let y = 2; y <= 27 && ok; y += 5) for (let x = 2; x <= 37 && ok; x += 5) if (land(ix * SW + x, iy * SH + y) > 0.75) ok = false;
    if (ok) good.push([ix, iy]);
  }
  const [ix, iy] = good.length ? good[Math.floor(r() * good.length)] : [2, 1];
  return `${si.x0 + ix},${si.y0 + iy}`;
}

export interface UniqueLayout {
  cells: (FortCell | undefined)[][];
  /** Named points, in site tiles. */
  at: Record<string, [number, number]>;
  pithoi: [number, number][];
  /** Treasuries along the Sacred Way: [name, door point]. */
  treasuries: [string, [number, number]][];
  /** (Dec 29) Pictures set on the ground, and people standing about. */
  deco?: Deco[]; figs?: Fig[];
  /** (Dec 29) Where people walk about, n of them within spread tiles of p (Knossos). */
  folk?: { p: [number, number]; n: number; spread: [number, number] }[];
}

/** (Dec 29) A picture set on a sanctuary's ground: its key, where its foot stands (site tiles), and how it sits. */
export interface Deco {
  key: string; p: [number, number];
  /** Pixel nudges of its foot from the square's middle. */
  dx?: number; dy?: number;
  /** A solid footprint at its foot, w × h pixels (none: walk-through, or the tiles under it do the blocking). */
  block?: [number, number];
  flip?: boolean;
  /** Drawn at this depth, not by its foot (the cliffs, behind everything that stands before them). */
  depth?: number;
  /** Frames that turn over: fire, falling water, wings. */
  anim?: { frames: number; ms: number };
}
/** (Dec 29) Someone who stands in a sanctuary: a priest, a pilgrim, the Sibyl. */
export interface Fig { p: [number, number]; id: string; female: boolean; tunic: string; veil?: string; old?: boolean; dy?: number; minoan?: boolean }

/** Delphi's size, in screens a side (Dec 29: three by three, like a citadel; it was two by two). */
export const DELPHI_SIZE = 3;

/**
 * Delphi in the age of heroes (Dec 29, George: "the center of the world", and less underwhelming to arrive at): three
 * screens by three on the shoulder of Parnassus, every part of it whole on its own screen.
 *
 *   Under the Shining Rocks (the Phaedriades, the row of cliffs along the top):
 *     NW  the threshing floor (halos), where the slaying of Python is played, and its hut of laurel boughs
 *     N   the god's own laurel, ancient, hung with fillets; the Kassotis spring that the Pythia drinks from
 *     NE  the Castalian spring, welling from the cleft between the two great faces into its rock-cut basin
 *   The temenos (the middle row, walled along its foot with Cyclopean stone, a gate in each screen):
 *     W   the Rock of the Sibyl; Gaia's cleft, older than Apollo; the gift-houses of Thebes and Orchomenos
 *     C   Apollo's stone house on its terrace, the Pythia in its porch; the great altar; the omphalos between Zeus'
 *         golden eagles; the stone Kronos swallowed; bronze tripods
 *     E   the Castalian stream coming down; the gift-houses of Mycenae and Tiryns; the priests' houses
 *   The slopes below:
 *     SW  the olive groves, and the pilgrims' camp
 *     S   the Sacred Way climbing from the road to the great gate, lined with tripods and the spoils of war
 *     SE  Python's hollow, where the serpent lay and rotted, and the stream going down to the ravine
 */
export function delphiLayout(T: Tiles): UniqueLayout {
  const W = 40 * DELPHI_SIZE, H = 30 * DELPHI_SIZE;
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[y][x] = { ...cells[y][x], ...c }; };
  const get = (x: number, y: number) => cells[y]?.[x];
  const r = rng(0xde1f3);
  const deco: Deco[] = [], figs: Fig[] = [];
  const CLIFF = T.CLIFF ?? T.WALL, SHALLOW = T.SHALLOW ?? T.WATER, CYP = T.CYPRESS ?? T.TREE, PLANE = T.PLANE ?? T.TREE, PINE = T.PINE ?? T.TREE, WALL = T.TERRACE ?? T.WALL;
  const fill = (x0: number, y0: number, x1: number, y1: number, c: FortCell) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  /** A path of width w (2 by default) through the points, in straight runs. */
  const way = (pts: [number, number][], g = T.PATH, w = 2) => { for (let k = 1; k < pts.length; k++) { let [x, y] = pts[k - 1]; const [tx, ty] = pts[k]; for (let i = 0; i < 400; i++) { for (let d = 0; d < w; d++) set(x + (y === ty ? 0 : d), y + (y === ty ? d : 0), { o: -1, g }); if (x === tx && y === ty) break; if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y); } } };
  const clearish = (x: number, y: number) => { const c = get(x, y); return !!c && c.o === -1 && c.g !== T.PATH && c.g !== T.FLAGS && c.g !== T.DIRT && c.g !== T.WATER && c.g !== SHALLOW && c.g !== T.PLANK; };
  const scatter = (x0: number, y0: number, x1: number, y1: number, o: number, p: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (clearish(x, y) && r() < p) set(x, y, { o }); };

  // The ground: pale limestone up the mountain, dry grass below.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, { o: -1, g: y >= 60 ? T.DRYGRASS ?? T.LIMESTONE : T.LIMESTONE });
  // The Shining Rocks: cliffs along the whole top, their scree below.
  fill(0, 0, W - 1, 6, { o: CLIFF, g: T.LIMESTONE }); // (the picture covers these and the scree below)
  for (let v = 0; v < DELPHI_SIZE; v++) deco.push({ key: `dl_cliff${v}`, p: [v * 40 + 20, 9], dx: -8, dy: 8, depth: 1.5 });
  for (let x = 0; x < W; x++) for (const y of [8, 9, 10]) if (r() < 0.16) set(x, y, { o: r() < 0.3 ? T.BOULDER : T.STONE });

  // ---- the temenos wall, along the foot of the middle row, with a gate in each screen
  fill(2, 58, W - 3, 58, { o: WALL, g: T.LIMESTONE });
  for (const x of [20, 21, 100, 101]) set(x, 58, { o: -1, g: T.PATH }); // posterns
  for (let x = 58; x <= 61; x++) set(x, 58, { o: -1, g: T.PATH });
  deco.push({ key: "dl_gate", p: [60, 58], dx: -8, dy: 8 });

  // ---- C: the temple terrace, the temple, the forecourt
  fill(45, 31, 74, 45, { o: -1, g: T.FLAGS });
  fill(44, 46, 75, 46, { o: WALL, g: T.LIMESTONE });
  for (let x = 58; x <= 61; x++) set(x, 46, { o: -1, g: T.FLAGS }); // the steps up to it
  fill(48, 47, 72, 56, { o: -1, g: T.FLAGS });
  deco.push({ key: "dl_temple", p: [60, 41], dx: -8, dy: 8, block: [176, 64] });
  deco.push({ key: "tripod", p: [60, 40], dx: -8, dy: 2 });
  figs.push({ p: [60, 39], id: "pythia", female: true, tunic: "#f0ece0", veil: "#e8e0c8", dy: -6 });
  deco.push({ key: "dl_tripod", p: [55, 44], dx: -8, dy: 8, block: [18, 6] }, { key: "dl_tripod", p: [65, 44], dx: 0, dy: 8, block: [18, 6] });
  deco.push({ key: "dl_altar", p: [60, 52], dx: -8, dy: 8, block: [68, 22] });
  deco.push({ key: "dl_fire", p: [60, 49], dx: -8, dy: 6, anim: { frames: 2, ms: 180 } });
  deco.push({ key: "dl_omphalos", p: [50, 51], dy: 6, block: [24, 8] }, { key: "dl_eaglepost", p: [48, 51], dy: 6, block: [12, 6] }, { key: "dl_eaglepost", p: [52, 51], dy: 6, block: [12, 6], flip: true });
  deco.push({ key: "dl_kronos", p: [70, 51], dy: 6, block: [16, 6] });
  for (const [x, y] of [[49, 55], [71, 55], [46, 34], [74, 34], [46, 40], [74, 40]] as [number, number][]) deco.push({ key: "dl_tripod", p: [x, y], dy: 8, block: [16, 6] });
  figs.push({ p: [64, 53], id: "dlpriest1", female: false, tunic: "#f0ece0" }, { p: [57, 47], id: "dlpriest2", female: false, tunic: "#e8e0d0" }, { p: [68, 42], id: "dlpriest3", female: true, tunic: "#f4f0e4", veil: "#f0ece0" });
  for (const x of [43, 76]) for (let y = 32; y <= 56; y += 4) set(x, y, { o: CYP });
  way([[60, 57], [60, 47]], T.FLAGS, 4);
  way([[47, 53], [40, 53], [26, 53]]); way([[73, 53], [80, 53], [97, 53]]);
  way([[49, 44], [49, 28], [56, 24]]); // up behind the temple to the laurel

  // ---- N: the god's laurel, and Kassotis
  fill(50, 14, 70, 27, { o: -1, g: T.FLAGS });
  deco.push({ key: "dl_biglaurel", p: [60, 22], dx: -8, dy: 8, block: [60, 18] });
  for (let y = 15; y <= 16; y++) for (let x = 68; x <= 70; x++) set(x, y, { o: T.WATER, g: T.WATER });
  for (const [x, y] of [[67, 14], [71, 14], [67, 17], [71, 17], [68, 14], [70, 14], [69, 14], [67, 15], [67, 16], [71, 15], [71, 16]] as [number, number][]) set(x, y, { o: T.STONE });
  figs.push({ p: [56, 24], id: "dlpriest4", female: false, tunic: "#f0ece0" });
  deco.push({ key: "dl_tripod", p: [53, 18], dy: 8, block: [18, 6] }, { key: "dl_tripod", p: [66, 24], dy: 8, block: [18, 6] }, { key: "dl_heap", p: [54, 26], dy: 6 }, { key: "dl_heap", p: [64, 18], dy: 6 });
  for (const [x, y] of [[44, 12], [76, 12], [47, 26], [73, 26], [42, 20], [78, 20]] as [number, number][]) deco.push({ key: "dl_laurel", p: [x, y], dy: 8, block: [12, 6] });
  scatter(40, 10, 79, 29, PINE, 0.015);

  // ---- NW: the threshing floor and its laurel hut
  for (let y = 10; y <= 27; y++) for (let x = 8; x <= 32; x++) { const d = Math.hypot(x - 20, (y - 19) * 1.15); if (d < 8.4) set(x, y, { o: -1, g: d > 7.4 ? T.FLAGS : T.DIRT }); if (d >= 8.4 && d < 9.4 && !((x >= 19 && x <= 21 && y > 19) || (y >= 18 && y <= 19 && x > 20))) set(x, y, { o: T.STONE }); }
  deco.push({ key: "dl_laurelhut", p: [20, 15], dx: 0, dy: 8, block: [36, 10] });
  way([[20, 28], [20, 29]]); way([[28, 19], [39, 19]]);
  for (const [x, y] of [[6, 12], [34, 12], [5, 24], [35, 25], [11, 28], [29, 28]] as [number, number][]) set(x, y, { o: CYP });
  scatter(0, 10, 39, 29, PINE, 0.02); scatter(0, 10, 39, 29, T.BRUSH, 0.03);

  // ---- NE: the Castalian spring, in the cleft between the two faces
  deco.push({ key: "dl_spring", p: [100, 14], dx: 0, dy: 8, block: [104, 30] });
  deco.push({ key: "dl_fall", p: [100, 11], dx: 0, dy: 6, anim: { frames: 3, ms: 120 }, depth: 260 });
  fill(97, 10, 103, 14, { o: CLIFF, g: T.LIMESTONE }); // (the rock and basin are the picture; this keeps you out of them)
  for (let y = 15; y < H; y++) { const x = 100 + Math.round(Math.sin(y / 6) * 1.5); for (const dx of [0, 1]) set(x + dx, y, { o: -1, g: SHALLOW }); } // the stream, down to the ravine
  fill(95, 15, 105, 17, { o: -1, g: T.FLAGS });
  for (let x = 95; x <= 105; x++) if (get(x, 15)?.g === SHALLOW || get(x, 16)?.g === SHALLOW) { set(x, 15, { o: -1, g: SHALLOW }); }
  for (const [x, y] of [[92, 12], [108, 12], [93, 19], [107, 20], [94, 25], [106, 26], [96, 30], [104, 31]] as [number, number][]) set(x, y, { o: PLANE });
  way([[97, 17], [97, 52]]);
  figs.push({ p: [103, 17], id: "dlpilgrim1", female: true, tunic: "#c8a070", veil: "#a8805a" }, { p: [95, 18], id: "dlpilgrim2", female: false, tunic: "#8a7a5a" });
  scatter(80, 10, 119, 29, PINE, 0.02); scatter(80, 10, 119, 29, T.BRUSH, 0.03);

  // ---- W: the Sibyl's rock, Gaia's cleft, the gift-houses of Thebes and Orchomenos
  deco.push({ key: "dl_sibyl", p: [14, 40], dx: 0, dy: 8, block: [56, 16] });
  figs.push({ p: [14, 39], id: "sibyl", female: true, tunic: "#5a4a3a", veil: "#3a2e24", old: true, dy: -2 });
  deco.push({ key: "dl_gaia", p: [29, 44], dx: 0, dy: 8, block: [70, 16] });
  for (let y = 41; y <= 48; y++) for (let x = 24; x <= 34; x++) if (Math.hypot(x - 29, (y - 44.5) * 1.4) < 5.6) set(x, y, { o: -1, g: T.DIRT });
  way([[26, 53], [20, 53], [20, 44], [14, 44]]); way([[20, 53], [20, 57]]); way([[20, 44], [20, 30]]);
  way([[0, 44], [14, 44]]); // the road from the west
  const treasuries: [string, [number, number]][] = [];
  const gift = (n: number, name: string, x: number, y: number) => { deco.push({ key: `dl_gift${n}`, p: [x, y], dx: -8, dy: 8, block: [56, 24] }); treasuries.push([name, [x, y + 1]]); };
  gift(1, "the gift-house of Thebes", 8, 52); gift(3, "the gift-house of Orchomenos", 32, 52);
  for (const [x, y] of [[4, 34], [26, 34], [34, 38], [6, 46], [36, 46]] as [number, number][]) deco.push({ key: "dl_laurel", p: [x, y], dy: 8, block: [12, 6] });
  scatter(0, 30, 39, 57, T.BRUSH, 0.02); scatter(0, 30, 39, 57, T.STONE, 0.012);

  // ---- E: the stream, the gift-houses of Mycenae and Tiryns, the priests' houses
  gift(0, "the gift-house of Mycenae", 88, 42); gift(2, "the gift-house of Tiryns", 110, 50);
  for (let y = 52; y <= 54; y++) for (let x = 99; x <= 103; x++) if (get(x, y)?.g === SHALLOW) set(x, y, { o: -1, g: T.PLANK ?? T.FLAGS }); // a footbridge
  way([[97, 53], [110, 53]]); way([[88, 44], [88, 53]]);
  for (const [x0, y0] of [[106, 34], [112, 40]] as [number, number][]) { fill(x0, y0, x0 + 4, y0 + 2, { o: T.HWALL ?? T.WALL, g: T.LIMESTONE }); set(x0 + 2, y0 + 2, { o: T.HDOOR ?? -1 }); fill(x0, y0 - 1, x0 + 4, y0 - 1, { o: T.ROOF ?? T.WALL }); }
  way([[108, 37], [108, 45], [110, 45], [110, 53]]);
  for (const [x, y] of [[84, 34], [116, 34], [84, 50], [92, 56], [114, 56]] as [number, number][]) deco.push({ key: "dl_laurel", p: [x, y], dy: 8, block: [12, 6] });
  for (const [x, y] of [[96, 36], [104, 44], [95, 48]] as [number, number][]) set(x, y, { o: PLANE });
  deco.push({ key: "dl_spoils", p: [92, 46], dy: 8, block: [12, 6] }, { key: "dl_heap", p: [113, 47], dy: 6 });
  figs.push({ p: [109, 38], id: "dlpriest5", female: false, tunic: "#f0ece0" });
  scatter(80, 30, 119, 57, T.BRUSH, 0.015);

  // ---- S: the Sacred Way, from the road to the gate, lined with tripods and spoils
  way([[60, 89], [60, 82], [70, 82], [70, 74], [50, 74], [50, 66], [60, 66], [60, 59]], T.PATH, 3);
  for (const [x, y] of [[58, 86], [64, 86], [67, 80], [73, 78], [67, 72], [56, 72], [47, 72], [53, 70], [47, 64], [53, 64], [57, 61], [64, 61]] as [number, number][]) deco.push({ key: "dl_tripod", p: [x, y], dy: 8, block: [16, 6] });
  deco.push({ key: "dl_spoils", p: [74, 72], dy: 8, block: [12, 6] }, { key: "dl_spoils", p: [46, 70], dy: 8, block: [12, 6] }, { key: "dl_heap", p: [66, 78], dy: 6 }, { key: "dl_heap", p: [54, 76], dy: 6 });
  for (const [x, y] of [[44, 62], [76, 62], [42, 80], [78, 84]] as [number, number][]) deco.push({ key: "dl_laurel", p: [x, y], dy: 8, block: [12, 6] });
  scatter(40, 60, 79, 89, T.OLIVE, 0.03); scatter(40, 60, 79, 89, T.BRUSH, 0.02);
  figs.push({ p: [62, 69], id: "dlpilgrim3", female: false, tunic: "#9a6a4a" }, { p: [63, 69], id: "dlpilgrim4", female: true, tunic: "#b88a5a", veil: "#8a6a4a" }, { p: [60, 63], id: "dlherald", female: false, tunic: "#f0ece0" });

  // ---- SW: the olive groves and the pilgrims' camp
  way([[0, 75], [30, 75], [30, 74], [50, 74]]);
  for (const [k, x, y] of [[0, 14, 68], [1, 22, 66], [0, 26, 70], [1, 12, 80], [0, 20, 82]] as [number, number, number][]) deco.push({ key: `dl_tent${k}`, p: [x, y], dy: 8, block: [28, 8] });
  deco.push({ key: "dl_campfire", p: [18, 72], dy: 4, anim: { frames: 2, ms: 220 }, block: [12, 6] });
  for (let y = 71; y <= 73; y++) for (let x = 17; x <= 19; x++) set(x, y, { o: -1, g: T.DIRT });
  figs.push({ p: [16, 72], id: "dlpilgrim5", female: false, tunic: "#7a6a4a" }, { p: [20, 71], id: "dlpilgrim6", female: true, tunic: "#a87a5a", veil: "#7a5a3a" }, { p: [24, 76], id: "dlpilgrim7", female: false, old: true, tunic: "#8a8070" });
  scatter(0, 60, 39, 89, T.OLIVE, 0.11);

  // ---- SE: where Python fell (Dec 29, George: plain flat ground, bare, where the grass will not grow; she rises from it, rarely)
  for (let y = 72; y <= 82; y++) for (let x = 100; x <= 118; x++) if (Math.hypot((x - 109) / 8.5, (y - 77) / 4.6) < 1) set(x, y, { o: -1, g: T.DIRT });
  way([[119, 66], [80, 66], [74, 66], [74, 74], [70, 74]]);
  for (let y = 65; y <= 67; y++) for (let x = 99; x <= 103; x++) if (get(x, y)?.g === SHALLOW) set(x, y, { o: -1, g: T.PLANK ?? T.FLAGS });
  scatter(80, 60, 99, 89, T.OLIVE, 0.04); scatter(102, 60, 119, 71, T.OLIVE, 0.04); scatter(102, 83, 119, 89, T.OLIVE, 0.04);

  // A few flowers, tufts and pebbles everywhere still bare.
  scatter(0, 10, W - 1, H - 1, T.FLOWERS, 0.008);
  if (T.TUFT !== undefined) scatter(0, 10, W - 1, H - 1, T.TUFT, 0.03);
  if (T.PEBBLES !== undefined) scatter(0, 10, W - 1, H - 1, T.PEBBLES, 0.02);
  if (T.BLOOMS !== undefined) scatter(0, 30, W - 1, H - 1, T.BLOOMS, 0.008);
  return { cells, pithoi: [], treasuries, deco, figs,
    at: { pythia: [60, 39], tripod: [60, 40], altar: [60, 52], omphalos: [50, 51], spring: [100, 16], gate: [60, 58],
      sibyl: [14, 41], gaia: [29, 45], kronos: [70, 51], laurel: [60, 23], kassotis: [69, 17], halos: [20, 19], python: [109, 77], temple: [60, 42] } };
}

/**
 * Knossos: Minos' palace, many-roomed and unwalled, round a great paved court. Red columns, long storerooms of jars,
 * the throne room off the court, and in the northwest wing a stair going down into the dark: the Labyrinth.
 */
export function knossosLayoutGrand(T: Tiles): UniqueLayout {
  const W = 80, H = 60;
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[y][x] = { ...cells[y][x], ...c }; };
  const r = rng(0x6b05);
  const X0 = 10, Y0 = 8, X1 = 70, Y1 = 52; // the palace
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) set(x, y, { o: -1, g: T.FLAGS });
  // Wings of rooms round the court: a grid of rooms whose walls stop short of the seams between screens.
  const court = { x0: 30, y0: 22, x1: 50, y1: 38 };
  const inCourt = (x: number, y: number) => x >= court.x0 && x <= court.x1 && y >= court.y0 && y <= court.y1;
  const pithoi: [number, number][] = [];
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    if (inCourt(x, y)) continue;
    const gx = (x - X0) % 6, gy = (y - Y0) % 5;
    const outer = x === X0 || x === X1 || y === Y0 || y === Y1;
    let wall = outer || gx === 0 || gy === 0;
    // Doors: a gap in the middle of each room's walls, and the seams kept open as corridors.
    if (gx === 0 && gy === 2) wall = false;
    if (gy === 0 && gx === 3) wall = false;
    if (x === 39 || x === 40 || y === 29 || y === 30) wall = false;
    if (outer && ((x - X0) % 12 === 6 || (y - Y0) % 10 === 5)) wall = false; // many ways in: no walls to keep anyone out
    if (wall) set(x, y, { o: T.WALL });
  }
  // Red columns along the court, and the grand staircase's light-well.
  for (let x = court.x0; x <= court.x1; x += 3) { set(x, court.y0 - 1, { o: T.COLUMN }); set(x, court.y1 + 1, { o: T.COLUMN }); }
  for (let y = court.y0 + 2; y <= court.y1 - 2; y += 3) set(court.x1 + 1, y, { o: T.COLUMN });
  // The west storerooms: long narrow magazines, jars in rows.
  for (let k = 0; k < 6; k++) { const y = 33 + k * 3; if (y > Y1 - 2) break; for (let x = X0 + 2; x <= X0 + 14; x += 3) if (Math.floor(x / 40) === Math.floor((X0 + 2) / 40)) pithoi.push([x, y]); }
  // The throne room, on the court's west side: cleared, with its benches.
  for (let y = 24; y <= 28; y++) for (let x = 22; x <= 28; x++) set(x, y, { o: x === 22 || y === 24 || y === 28 ? T.WALL : -1, g: T.FLAGS });
  set(28, 26, { o: -1 }); set(28, 25, { o: -1 }); set(28, 27, { o: -1 });
  // The stair down, in the northwest wing.
  for (let y = 11; y <= 16; y++) for (let x = 15; x <= 23; x++) set(x, y, { o: x === 15 || x === 23 || y === 11 ? T.WALL : -1, g: T.FLAGS });
  // Olive groves and fields about the palace, under the hill.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!cells[y][x] && r() < 0.05) set(x, y, { o: T.OLIVE });
  // A road in from the south.
  for (let y = Y1; y < H; y++) for (const x of [39, 40]) set(x, y, { o: -1, g: T.PATH });
  return { cells, pithoi, treasuries: [], at: { throne: [25, 26], ariadne: [33, 26], stair: [19, 13], court: [40, 30], horns: [44, 21] } };
}

/** Knossos' size, in screens a side (Dec 29: three by three, like Delphi; it was two by two). */
export const KNOSSOS_SIZE = 3;

/**
 * Knossos (Dec 29, George: the same upgrade Delphi had): Minos' palace and its town on Crete, three screens by three,
 * each holding its parts whole.
 *   NW  the theatral steps, and the dancing floor Daedalus made for Ariadne, the labyrinth inlaid in it
 *   N   the town: houses, a well, the market, and the road down to the harbour
 *   NE  Daedalus' workshop, the hollow wooden cow he made for Pasiphae at his door
 *   W   the West Court: the long storerooms of great jars, the round grain pits
 *   C   the palace round its central court: the throne room and its griffins, the Hall of the Double Axes and its
 *       dolphins, the north entrance's charging bull, the procession, red columns, horns of consecration, Minos on his
 *       throne, Ariadne in the court
 *   E   the bull court, where the young leap the bulls
 *   SW  olives, and the snake goddess' little shrine
 *   S   the road south over the stream, and the travellers' house
 *   SE  the Labyrinth's gate, cut into the hillside
 */
export function knossosLayout3(T: Tiles): UniqueLayout {
  const W = 40 * KNOSSOS_SIZE, H = 30 * KNOSSOS_SIZE;
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[y][x] = { ...cells[y][x], ...c }; };
  const get = (x: number, y: number) => cells[y]?.[x];
  const r = rng(0x6b07);
  const deco: Deco[] = [], figs: Fig[] = [], pithoi: [number, number][] = [];
  const KW = T.KWALL ?? T.WALL, GY = T.GYPSUM ?? T.FLAGS, HW = T.HWALL ?? T.WALL, ROOF = T.ROOF ?? T.WALL, HD = T.HDOOR ?? -1, SHALLOW = T.SHALLOW ?? T.WATER, CYP = T.CYPRESS ?? T.TREE, FENCE = T.FENCE ?? T.WALL;
  const fill = (x0: number, y0: number, x1: number, y1: number, c: FortCell) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const way = (pts: [number, number][], g = T.PATH, w = 2) => { for (let k = 1; k < pts.length; k++) { let [x, y] = pts[k - 1]; const [tx, ty] = pts[k]; for (let i = 0; i < 400; i++) { for (let d = 0; d < w; d++) set(x + (y === ty ? 0 : d), y + (y === ty ? d : 0), { o: -1, g }); if (x === tx && y === ty) break; if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y); } } };
  const clearish = (x: number, y: number) => { const c = get(x, y); return !!c && c.o === -1 && (c.g === T.LIMESTONE || c.g === (T.DRYGRASS ?? -9)); };
  const scatter = (x0: number, y0: number, x1: number, y1: number, o: number, p: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (clearish(x, y) && r() < p) set(x, y, { o }); };
  /** A walled room (outline in o), its floor g, with doorways [x, y]. */
  const room = (x0: number, y0: number, x1: number, y1: number, o: number, g: number, doors: [number, number][]) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, { o: x === x0 || x === x1 || y === y0 || y === y1 ? o : -1, g });
    for (const [x, y] of doors) set(x, y, { o: -1, g });
  };
  /** A town house: white walls, a flat roof along its top, a door in its front. */
  const house = (x0: number, y0: number, w: number, h: number) => { fill(x0, y0, x0 + w - 1, y0 + h - 1, { o: HW, g: T.DIRT }); fill(x0, y0, x0 + w - 1, y0, { o: ROOF }); set(x0 + (w >> 1), y0 + h - 1, { o: HD }); };

  // The ground: dry grass of the plain, paths of beaten earth.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, { o: -1, g: T.DRYGRASS ?? T.LIMESTONE });

  // ---- C: the palace
  const P = { x0: 42, y0: 31, x1: 77, y1: 58 };
  fill(P.x0, P.y0, P.x1, P.y1, { o: -1, g: GY });
  for (let x = P.x0; x <= P.x1; x++) { set(x, P.y0, { o: KW }); set(x, P.y1, { o: KW }); }
  for (let y = P.y0; y <= P.y1; y++) { set(P.x0, y, { o: KW }); set(P.x1, y, { o: KW }); }
  for (const [x, y] of [[59, P.y0], [60, P.y0], [59, P.y1], [60, P.y1], [P.x0, 44], [P.x0, 45], [P.x1, 44], [P.x1, 45]] as [number, number][]) set(x, y, { o: -1, g: GY }); // the four ways in
  const court = { x0: 52, y0: 39, x1: 67, y1: 50 };
  // The colonnade round the court, gaps where the passages come in.
  for (let x = court.x0 - 1; x <= court.x1 + 1; x += 3) for (const y of [court.y0 - 1, court.y1 + 1]) if (x !== 59 && x !== 60 && x !== 61) set(x, y, { o: T.COLUMN });
  for (let y = court.y0 + 1; y <= court.y1 - 1; y += 3) for (const x of [court.x0 - 1, court.x1 + 1]) if (y !== 44 && y !== 45) set(x, y, { o: T.COLUMN });
  // West wing: the throne room (its door on the court), a shrine of the double axes north of it, rooms south.
  room(43, 39, 50, 48, KW, GY, [[50, 44], [50, 45]]);
  deco.push({ key: "kn_fr_griffins", p: [47, 39], dx: 0, dy: 8 }, { key: "kn_throne", p: [47, 40], dx: -8, dy: 10, block: [20, 8] });
  for (const x of [45, 49]) set(x, 46, { o: T.STONE }); // the benches, and the basin between
  figs.push({ p: [47, 41], id: "minos", female: false, tunic: "#a8382a", dy: -2 }, { p: [44, 44], id: "kncourtier1", female: false, tunic: "#e8dcc4" });
  room(43, 32, 50, 38, KW, GY, [[50, 35], [46, 38]]);
  deco.push({ key: "kn_labrys", p: [45, 34], dy: 8, block: [14, 6] }, { key: "kn_labrys", p: [48, 34], dy: 8, block: [14, 6] });
  room(43, 49, 50, 57, KW, GY, [[50, 53], [46, 49]]);
  deco.push({ key: "kn_pithos", p: [45, 55], dy: 8, block: [12, 6] }, { key: "kn_pithos", p: [48, 55], dy: 8, block: [12, 6] });
  // East wing: the Hall of the Double Axes and the queen's rooms with their dolphins.
  room(69, 39, 76, 48, KW, GY, [[69, 44], [69, 45]]);
  deco.push({ key: "kn_fr_dolphins", p: [72, 39], dx: 8, dy: 8 }, { key: "kn_labrys", p: [74, 46], dy: 8, block: [14, 6] });
  figs.push({ p: [73, 43], id: "knqueen", female: true, tunic: "#3a5a8a", veil: "#e8c040" });
  room(69, 32, 76, 38, KW, GY, [[69, 35], [72, 38]]); room(69, 49, 76, 57, KW, GY, [[69, 53], [72, 49]]);
  deco.push({ key: "kn_fr_spirals", p: [72, 32], dx: 8, dy: 8 }, { key: "kn_fr_spirals", p: [72, 49], dx: 8, dy: 8 });
  // North and south: the entrance passage with its charging bull; the procession along the south corridor.
  for (const y of [32, 33, 34, 35, 36, 37]) { set(57, y, { o: KW }); set(62, y, { o: KW }); }
  for (const y of [52, 53, 54, 55, 56, 57]) { set(57, y, { o: KW }); set(62, y, { o: KW }); }
  deco.push({ key: "kn_fr_bulls", p: [53, 32], dx: 0, dy: 8 }, { key: "kn_fr_procession", p: [53, 52], dx: 0, dy: 8 }, { key: "kn_fr_procession", p: [66, 52], dx: 0, dy: 8 }, { key: "kn_fr_bulls", p: [66, 32], dx: 0, dy: 8 });
  for (let x = 51; x <= 56; x++) set(x, 32, { o: KW }); for (let x = 63; x <= 68; x++) set(x, 32, { o: KW }); for (let x = 51; x <= 56; x++) set(x, 52, { o: KW }); for (let x = 63; x <= 68; x++) set(x, 52, { o: KW });
  // Horns of consecration along the roofs; double axes in the court's corners; Ariadne in the court.
  for (const x of [44, 50, 56, 63, 69, 75]) deco.push({ key: "kn_horns", p: [x, P.y0], dx: 0, dy: 4 });
  for (const [x, y] of [[53, 40], [66, 40], [53, 49], [66, 49]] as [number, number][]) deco.push({ key: "kn_labrys", p: [x, y], dy: 8, block: [14, 6] });
  figs.push({ p: [57, 43], id: "ariadne", female: true, tunic: "#c0392b" }, { p: [63, 47], id: "kncourtier2", female: true, tunic: "#e8c040", veil: "#3a5a8a" }, { p: [61, 41], id: "kncourtier3", female: false, tunic: "#3a5a8a" });

  // ---- W: the West Court in front of the palace, the storerooms just inside its west wall, the grain pits in the court
  fill(2, 32, 20, 56, { o: -1, g: T.FLAGS });
  way([[0, 44], [22, 44]], GY, 2); way([[11, 33], [11, 56]], GY, 2); // raised walkways of gypsum across the court
  for (const [x, y] of [[6, 37], [16, 37], [6, 50], [16, 50]] as [number, number][]) deco.push({ key: "kn_kouloura", p: [x, y], dy: 8, block: [52, 26] });
  room(22, 32, 39, 57, KW, GY, [[22, 44], [22, 45], [39, 44], [39, 45]]); // the magazines' block: in from the court, through to the palace
  for (const y of [35, 38, 41, 42, 43, 46, 49, 52, 55]) for (let x = 23; x <= 36; x++) set(x, y, { o: KW }); // long narrow storerooms opening on the corridor
  for (const y of [44, 45]) for (let x = 23; x <= 38; x++) set(x, y, { o: -1, g: GY }); // the passage through
  for (const y0 of [33, 36, 39, 47, 50, 53, 56]) for (let x = 24; x <= 33; x += 3) pithoi.push([x, y0]);
  way([[40, 44], [42, 44]], GY, 2);
  for (const [x, y] of [[3, 30], [19, 30], [3, 58], [19, 58]] as [number, number][]) set(x, y, { o: CYP });
  figs.push({ p: [9, 41], id: "knsteward", female: false, tunic: "#e8dcc4" }, { p: [37, 50], id: "knstorer", female: false, tunic: "#a8382a" });

  // ---- NW: the theatral area, up against the palace's corner; the Royal Road running west from it; the dancing floor beside the road
  fill(26, 13, 38, 27, { o: -1, g: T.FLAGS });
  deco.push({ key: "kn_steps", p: [32, 13], dx: -8, dy: 8, block: [176, 40] }); // (seats to watch from)
  way([[26, 22], [0, 22]], T.FLAGS, 2); // the Royal Road, paved
  deco.push({ key: "kn_dance", p: [12, 12], dx: -8, dy: 16, depth: 0.5 });
  for (let y = 5; y <= 19; y++) for (let x = 1; x <= 23; x++) if (Math.hypot((x + 0.5 - 12) / 11, (y + 0.5 - 12) / 8) < 1) set(x, y, { o: -1, g: T.LIMESTONE });
  way([[12, 18], [12, 22]]);
  figs.push({ p: [7, 11], id: "kndancer1", female: true, tunic: "#e8c040" }, { p: [17, 11], id: "kndancer2", female: false, tunic: "#3a5a8a" }, { p: [12, 15], id: "kndancer3", female: true, tunic: "#a8382a" }, { p: [12, 8], id: "kndancer4", female: false, tunic: "#e8dcc4" });
  way([[33, 27], [33, 28], [59, 28]]);
  for (const [x, y] of [[2, 26], [22, 26], [2, 3], [22, 3], [24, 10], [24, 16]] as [number, number][]) set(x, y, { o: CYP });

  // ---- N: the town
  way([[59, 0], [59, 30]], T.PATH, 2); way([[42, 14], [78, 14]]); way([[42, 22], [78, 22]]);
  for (const [x0, y0, w, h] of [[43, 3, 6, 4], [51, 2, 5, 5], [63, 3, 6, 4], [71, 2, 6, 5], [43, 16, 5, 4], [50, 16, 6, 4], [64, 16, 5, 4], [71, 16, 6, 4], [43, 24, 6, 4], [64, 24, 7, 4]] as [number, number, number, number][]) house(x0, y0, w, h);
  house(50, 24, 8, 5); // the Little Palace
  set(68, 10, { o: T.WATER, g: T.WATER }); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) set(68 + dx, 10 + dy, { o: T.STONE }); // the well
  for (const [x, y] of [[48, 10], [53, 10], [72, 10]] as [number, number][]) deco.push({ key: "kn_stall", p: [x, y], dy: 8, block: [32, 8] });
  figs.push({ p: [49, 12], id: "knseller1", female: true, tunic: "#c87a4a" }, { p: [54, 12], id: "knseller2", female: false, tunic: "#5a8a3a" }, { p: [70, 11], id: "knwater", female: true, tunic: "#e8dcc4", veil: "#3a5a8a" }, { p: [62, 19], id: "kntown1", female: false, tunic: "#8a6a44" });

  // ---- NE: Daedalus' workshop
  fill(88, 6, 112, 26, { o: -1, g: T.DIRT });
  house(94, 4, 14, 6); for (let x = 97; x <= 104; x++) set(x, 9, { o: -1, g: T.DIRT }); // open-fronted, its shutters back
  deco.push({ key: "kn_bench", p: [100, 12], dy: 8, block: [48, 10] }, { key: "kn_cow", p: [92, 18], dy: 8, block: [40, 12] });
  figs.push({ p: [103, 13], id: "daedalus", female: false, old: true, tunic: "#6a5a48" }, { p: [96, 14], id: "icarus", female: false, tunic: "#e8dcc4" });
  way([[78, 22], [88, 22], [100, 22], [100, 14]]);
  for (let k = 0; k < 8; k++) set(108 + (k % 3), 14 + Math.floor(k / 3) * 2, { o: T.STONE }); // blocks of stone, cut and waiting
  scatter(80, 0, 119, 29, T.OLIVE, 0.03);

  // ---- E: the bull court
  for (let x = 86; x <= 110; x++) for (const y of [34, 54]) set(x, y, { o: FENCE, g: T.DIRT });
  for (let y = 34; y <= 54; y++) for (const x of [86, 110]) set(x, y, { o: FENCE, g: T.DIRT });
  fill(87, 35, 109, 53, { o: -1, g: T.DIRT });
  for (const y of [44, 45]) { set(86, y, { o: -1, g: T.PATH }); set(110, y, { o: -1, g: T.PATH }); }
  deco.push({ key: "kn_steps", p: [98, 32], dx: -8, dy: 8, block: [176, 40] });
  way([[78, 44], [86, 44]]); way([[110, 44], [119, 44]]); // (on east, over the Kairatos)
  figs.push({ p: [90, 37], id: "knleaper1", female: true, tunic: "#e8c040" }, { p: [93, 37], id: "knleaper2", female: false, tunic: "#e8dcc4" }, { p: [108, 50], id: "knherd", female: false, tunic: "#8a6a44" });

  // ---- SW: olives, and the snake goddess' shrine
  scatter(0, 60, 39, 89, T.OLIVE, 0.12);
  deco.push({ key: "kn_shrine", p: [20, 72], dy: 8, block: [40, 14] });
  for (let y = 66; y <= 76; y++) for (let x = 13; x <= 27; x++) if (get(x, y)?.o === T.OLIVE) set(x, y, { o: -1 });
  way([[20, 73], [20, 80], [40, 80], [58, 80]]);
  figs.push({ p: [23, 74], id: "knpriestess", female: true, tunic: "#e8c040", veil: "#a8382a" }, { p: [33, 83], id: "knherdsman", female: false, tunic: "#8a6a44" });
  for (let y = 79; y <= 88; y++) for (let x = 12; x <= 36; x++) if (get(x, y)?.o === T.OLIVE && r() < 0.6) set(x, y, { o: -1 }); // (grazing, among the olives)

  // ---- S: the road south, the stream and its bridge, the travellers' house
  way([[59, 59], [59, 89]], T.PATH, 2);
  house(66, 63, 9, 5); way([[61, 66], [70, 66], [70, 68]]);
  figs.push({ p: [63, 70], id: "kntraveller", female: false, tunic: "#7a6a4a" });
  scatter(40, 60, 79, 89, T.OLIVE, 0.04);

  // ---- SE: the Labyrinth's gate in the hill
  for (let y = 60; y <= 74; y++) for (let x = 84; x <= 118; x++) { const d = Math.hypot((x - 101) / 13.5, (y - 66) / 9); if (d < 1) set(x, y, { o: T.CLIFF ?? T.BOULDER, g: T.LIMESTONE }); }
  deco.push({ key: "kn_hill", p: [101, 75], dx: -8, dy: 8, depth: 2 }, { key: "kn_labgate", p: [101, 75], dx: -8, dy: 8, block: [140, 30] });
  way([[101, 77], [101, 82], [62, 82]]);
  figs.push({ p: [96, 77], id: "knguard1", female: false, tunic: "#a8382a" }, { p: [106, 77], id: "knguard2", female: false, tunic: "#a8382a" });
  scatter(80, 76, 119, 89, T.OLIVE, 0.03); scatter(80, 76, 119, 89, T.STONE, 0.02);

  // ---- the rivers (Dec 29, George: the land as a whole): the Kairatos down the east side in its ravine, the Vlychia
  // across the south to meet it; a footbridge wherever a road or path crosses.
  const wet = (x: number, y: number) => { const c = get(x, y); if (!c) return; if (c.g === T.PATH || c.g === T.FLAGS || c.g === GY) set(x, y, { o: -1, g: T.PLANK ?? T.FLAGS }); else set(x, y, { o: -1, g: SHALLOW }); };
  for (let y = 0; y < H; y++) { const x = 115 + Math.round(Math.sin(y / 9) * 1.2); wet(x, y); wet(x + 1, y); }
  for (let x = 0; x <= 116; x++) { const y = x < 78 ? 76 + Math.round(Math.sin(x / 7) * 1.5) : Math.min(86, 76 + Math.round((x - 78) * 1.25)) + (x > 88 ? Math.round(Math.sin(x / 6)) : 0); wet(x, y); wet(x, y + 1); }
  for (let y = 0; y < H; y++) for (const x of [113, 118]) if (get(x, y)?.o === -1 && get(x, y)?.g !== T.PATH && r() < 0.25) set(x, y, { o: T.PLANE ?? T.TREE }); // planes along the Kairatos

  // ---- the people of Knossos, about their day (walking: Minoans, dressed as Cretans dress)
  const folk: { p: [number, number]; n: number; spread: [number, number] }[] = [
    { p: [59, 44], n: 6, spread: [6, 4] }, { p: [47, 52], n: 1, spread: [2, 2] }, { p: [72, 52], n: 1, spread: [2, 2] }, // the court, the wings
    { p: [60, 11], n: 6, spread: [14, 2] }, { p: [60, 21], n: 4, spread: [14, 1] }, // the town's lanes
    { p: [11, 44], n: 3, spread: [6, 8] }, { p: [37, 50], n: 1, spread: [0, 5] }, // the West Court, the storerooms' corridor
    { p: [32, 22], n: 3, spread: [5, 3] }, { p: [10, 23], n: 2, spread: [8, 0] }, // the theatral area, the Royal Road
    { p: [98, 39], n: 3, spread: [8, 2] }, { p: [100, 20], n: 2, spread: [6, 2] }, // the bull court's watchers, the workshop yard
    { p: [59, 68], n: 2, spread: [0, 6] }, { p: [16, 83], n: 3, spread: [12, 4] }, { p: [70, 82], n: 2, spread: [10, 0] }, // the road, the olive groves, the gate road
  ];
  for (const f of figs) if (f.id !== "daedalus" && f.id !== "icarus") f.minoan = true;
  // Hearth smoke from the town's roofs; jars and sacks at doors.
  for (const [x, y] of [[46, 3], [54, 2], [66, 3], [74, 2], [46, 16], [53, 16], [74, 16], [67, 24]] as [number, number][]) deco.push({ key: "smoke", p: [x, y] });
  for (const [k, x, y] of [["v_amphorae", 45, 8], ["v_sacks", 54, 8], ["v_amphorae", 66, 8], ["kn_pithos", 74, 8], ["v_sacks", 47, 21], ["kn_pithos", 67, 21], ["v_amphorae", 74, 21]] as [string, number, number][]) deco.push({ key: k, p: [x, y], dy: 8, block: [14, 6] });

  // Flowers and tufts on the open ground.
  scatter(0, 0, W - 1, H - 1, T.FLOWERS, 0.008);
  if (T.TUFT !== undefined) scatter(0, 0, W - 1, H - 1, T.TUFT, 0.03);
  return { cells, pithoi, treasuries: [], deco, figs, folk,
    at: { throne: [47, 42], minos: [47, 42], ariadne: [57, 44], stair: [101, 76], gate: [101, 76], court: [59, 44], dance: [12, 18], daedalus: [103, 14], cow: [92, 19], shrine: [20, 73], bulls: [98, 44], herd: [24, 84], horns: [60, 31] } };
}

/**
 * Knossos on Crete, on one screen: Minos' palace, unwalled, round its paved court. Plastered rooms with many ways
 * in, red columns along the court, the throne room off its west side, storerooms of great jars, stone horns, and in
 * the northwest wing a stair going down into the Labyrinth. Olive groves round about.
 */
export function knossosLayout(T: Tiles): UniqueLayout {
  const W = 40, H = 30;
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[y][x] = { ...cells[y][x], ...c }; };
  const r = rng(0x6b06);
  const X0 = 4, Y0 = 3, X1 = 35, Y1 = 26;
  const court = { x0: 15, y0: 10, x1: 25, y1: 18 };
  const inCourt = (x: number, y: number) => x >= court.x0 && x <= court.x1 && y >= court.y0 && y <= court.y1;
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    set(x, y, { o: -1, g: T.FLAGS });
    if (inCourt(x, y)) continue;
    const gx = (x - X0) % 5, gy = (y - Y0) % 4, outer = x === X0 || x === X1 || y === Y0 || y === Y1;
    let wall = outer || gx === 0 || gy === 0;
    if (gx === 0 && gy === 2) wall = false; // doors through every room
    if (gy === 0 && gx === 2) wall = false;
    if (x === 20 || y === 14) wall = false; // corridors out from the court, north, south, east and west
    if (outer && ((x - X0) % 10 === 5 || (y - Y0) % 8 === 4)) wall = false; // and many ways in: no walls to keep anyone out
    if (wall) set(x, y, { o: T.WALL });
  }
  for (let x = court.x0; x <= court.x1; x += 2) { set(x, court.y0 - 1, { o: T.COLUMN }); set(x, court.y1 + 1, { o: T.COLUMN }); }
  set(20, court.y0 - 1, { o: -1 }); set(20, court.y1 + 1, { o: -1 });
  // The throne room, on the court's west side.
  for (let y = 11; y <= 16; y++) for (let x = 9; x <= 14; x++) set(x, y, { o: x === 9 || y === 11 || y === 16 ? T.WALL : -1, g: T.FLAGS });
  set(9, 14, { o: -1 });
  // Storerooms of jars, southwest.
  const pithoi: [number, number][] = [];
  for (const y of [21, 24]) for (let x = 6; x <= 13; x += 2) pithoi.push([x, y]);
  for (let y = 20; y <= 25; y++) for (let x = 5; x <= 14; x++) if (cells[y][x]?.o === T.WALL && !(x === 5 || y === 20 || y === 25 || x === 14)) set(x, y, { o: -1 });
  // The stair down, in the northwest wing.
  for (let y = 4; y <= 8; y++) for (let x = 5; x <= 12; x++) set(x, y, { o: x === 12 || y === 8 ? T.WALL : -1, g: T.FLAGS });
  set(12, 6, { o: -1 });
  // Olives about the palace, and a road in from the south.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!cells[y][x] && r() < 0.06) set(x, y, { o: T.OLIVE });
  for (let y = Y1; y < H; y++) for (const x of [20, 21]) set(x, y, { o: -1, g: T.PATH });
  return { cells, pithoi, treasuries: [], at: { throne: [12, 13], ariadne: [17, 12], stair: [8, 6], court: [20, 14], horns: [23, 9] } };
}

/** The villages of the country round about (WildScene.setupHamlet): Attic deme names. */
/** The villages' names: the old towns of Greece (none that is already a citadel's, a sanctuary's or a lair's). */
export const HAMLET_NAMES = ["Sparta", "Argos", "Corinth", "Athens", "Megara", "Sikyon", "Elis", "Eleusis", "Marathon", "Plataia", "Thespiai", "Tanagra",
  "Chalkis", "Eretria", "Aulis", "Epidauros", "Troizen", "Nauplia", "Tegea", "Mantinea", "Phlious", "Pherai", "Pharsalos", "Chaironeia",
  "Lebadeia", "Amphissa", "Patrai", "Aigion", "Messene", "Haliartos", "Oropos", "Hermione", "Kleonai", "Pheneos", "Koroneia", "Opous"];
/**
 * A village here? One to each 7×7 stretch of country, three times in five, on one screen of it; never within four
 * stadia of home, nor on a citadel. (Its land is rolled as usual on the first visit: a village on the sea is none.)
 */
export function hamletAt(seed: number, wx: number, wy: number): { id: string; x: number; y: number; name: string; seed: number } | null {
  const B = 7, rx = Math.floor(wx / B), ry = Math.floor(wy / B), s = hash(seed, rx, ry, 0x4a31), r = rng(s);
  if (r() > 0.6) return null;
  const x = rx * B + Math.floor(r() * B), y = ry * B + Math.floor(r() * B);
  if (x !== wx || y !== wy || Math.abs(x) + Math.abs(y) < 4 || fortressAt(seed, x, y)) return null;
  const m6 = (n: number) => ((n % 6) + 6) % 6; // the 36 names tile the world 6 × 6 blocks at a time: no name comes again within 42 stadia
  return { id: `V${x},${y}`, x, y, name: hamletNames(seed)[m6(rx) * 6 + m6(ry)], seed: s };
}
/** The world's own order of the village names (shuffled by its seed, once). */
let hamletOrder: { seed: number; names: string[] } | null = null;
function hamletNames(seed: number): string[] {
  if (hamletOrder?.seed !== seed) { const r = rng(hash(seed, 0, 0, 0x7a3)), n = [...HAMLET_NAMES]; for (let i = n.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [n[i], n[j]] = [n[j], n[i]]; } hamletOrder = { seed, names: n }; }
  return hamletOrder.names;
}
