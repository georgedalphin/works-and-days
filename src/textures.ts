import { makeFineTextures, drawFineIcon, FINE_IDS } from "./finethings";
import Phaser from "phaser";
import { NYMPHS } from "./nymphs";
import { CROPS, seedId, WHEEL } from "./data";
import { DISH_IDS, COOKED_ITEMS, recipeByOut } from "./cooking";
import { FORAGE } from "./forage";
import { ASPECTS, PHARM_ICON_IDS, type Aspect } from "./pharmakeia";
import { DYE_ICON_IDS, DYE_FORAGE_ICON, DYES, DYE_IDS } from "./dyes";
import { STONE_ICON_IDS } from "./stones";
import { CYCLOPS_ICON_IDS } from "./cyclops";
import { WEAR_IDS } from "./wear";
import { CIRCLET_ICON_IDS } from "./circlets";
import { HERD_ICON_IDS } from "./herd";
import { THEFT_ICON_IDS } from "./theft";
import { CHAMP_ICON_IDS } from "./champions";
import { UNDER_ICON_IDS, drawUnderIcon } from "./underitems";
import { VILLAGERS } from "./village";
import { drawFurnIcon, makeHomeTextures } from "./home";
import { WEAR, type Worn } from "./gear";
import type { StageLook } from "./creation";

// Placeholder pixel art, drawn in code. Warm Mediterranean palette.
export const T = {
  GRASS: 0, GRASS2: 1, DIRT: 2, PATH: 3,
  BRUSH: 4, SAPLING: 5, STONE: 6, TREE: 7, BOULDER: 8, EDGE: 9,
  FLOOR: 10, WALL: 11, FLOWERS: 12, OLIVE: 13, TILLED: 14, WET: 15, FENCE: 16,
  MEADOW: 17, FOREST: 18, ROCKY: 19, WATER: 20, CAVEWALL: 21, CAVEFLOOR: 22, ORE: 23,
  // The rest of the wheel's lands: grounds, then their plants (Flora & Fauna: black pine, reed, thorn scrub).
  SAND: 24, MUD: 25, DRYGRASS: 26, REDROCK: 27, ALPINE: 28, LIMESTONE: 29, PINE: 30, REEDS: 31, THORN: 32,
  // Ground details: no effect on play, only on the eye.
  PEBBLES: 33, LEAVES: 34, TUFT: 35, MUSHRING: 36, TWIGS: 37, SKULL: 38, SHELLS: 39, CRACKS: 40, BLOOMS: 41,
  // Water you can wade (half speed); WATER itself is deep (swim, briefly, at a quarter).
  SHALLOW: 42,
  // Citadels: Cyclopean masonry, paving, a palace column.
  CYCLO: 43, FLAGS: 44, COLUMN: 45,
  // The rock face of a cliff that drops away to the south (seen face-on).
  CLIFF: 46,
  // Caves: the lit face of a wall seen from the south, floor details, the veins of the rarer stones, a second floor and its shaded edge.
  CAVEFACE: 47, PUDDLE: 48, STALAG: 49, GLINT: 50,
  VEIN_LEAD: 51, VEIN_SILVER: 52, VEIN_CRYSTAL: 53, VEIN_SULPHUR: 54, VEIN_ELECTRUM: 55, VEIN_OBSIDIAN: 56,
  CAVESHADE: 57, BONES: 58, CAVEFLOOR2: 59,
  // More trees: the holm oak and the fig on their squares; the cypress, plane, willow and date palm stand taller (main.ts dressTall draws them over their squares).
  HOLM: 60, FIG: 61, CYPRESS: 62, PLANE: 63, WILLOW: 64, PALM: 65,
  // Boards laid over water: a pier, a jetty, a wharf.
  PLANK: 66,
  // A living citadel's houses: whitewashed walls on stone footings, a wooden door, flat roofs of beaten clay or reed matting.
  HWALL: 67, HDOOR: 68, ROOF: 69, ROOF2: 70,
  // (Dec 29) Knossos and the Labyrinth: the palace's red-banded plastered wall, its gypsum paving; the Labyrinth's wall and floor.
  KWALL: 71, GYPSUM: 72, LABWALL: 73, LABFLOOR: 74,
};
export const TILE = 16;
const COUNT = 75;

type Ctx = CanvasRenderingContext2D;

function px(c: Ctx, x: number, y: number, w: number, h: number, col: string) { c.fillStyle = col; c.fillRect(x, y, w, h); }

// ---- round things in whole pixels (no soft, smoothed edges, so they match the tiles)
/** A filled ellipse in whole pixels, row by row; "top" keeps only the upper half (a mound, an arch). */
export function disc(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string, half?: "top") {
  c.fillStyle = col;
  const y0 = Math.ceil(cy - ry - 0.5), y1 = half === "top" ? Math.round(cy) - 1 : Math.floor(cy + ry - 0.5);
  for (let y = y0; y <= y1; y++) {
    const t = (y + 0.5 - cy) / ry; if (Math.abs(t) > 1) continue;
    const w = rx * Math.sqrt(1 - t * t), xa = Math.round(cx - w), xb = Math.round(cx + w);
    if (xb > xa) c.fillRect(xa, y, xb - xa, 1);
  }
}
/** A ring of single pixels round an ellipse. */
export function ring(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  c.fillStyle = col; const n = Math.max(8, Math.ceil((rx + ry) * 3)), seen = new Set<string>();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.round(cx + Math.cos(a) * rx - 0.5), y = Math.round(cy + Math.sin(a) * ry - 0.5), k = x + "," + y; if (!seen.has(k)) { seen.add(k); c.fillRect(x, y, 1, 1); } }
}
/** A line of whole pixels, w wide. */
export function pline(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string, w = 1) {
  c.fillStyle = col; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) { const t = i / n; c.fillRect(Math.round(x0 + (x1 - x0) * t - w / 2), Math.round(y0 + (y1 - y0) * t - w / 2), w, w); }
}
/** A quadratic curve of whole pixels, w wide. */
export function pcurve(c: Ctx, x0: number, y0: number, qx: number, qy: number, x1: number, y1: number, col: string, w = 1) {
  c.fillStyle = col; const n = Math.ceil((Math.hypot(qx - x0, qy - y0) + Math.hypot(x1 - qx, y1 - qy)) * 1.5) + 1;
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; c.fillRect(Math.round(u * u * x0 + 2 * u * t * qx + t * t * x1 - w / 2), Math.round(u * u * y0 + 2 * u * t * qy + t * t * y1 - w / 2), w, w); }
}
/** A filled polygon in whole pixels (scanlines), for hills, mountains, roofs and pines. */
export function ppoly(c: Ctx, pts: [number, number][], col: string) {
  c.fillStyle = col;
  const ys = pts.map((p) => p[1]), top = Math.floor(Math.min(...ys)), bot = Math.ceil(Math.max(...ys));
  for (let y = top; y < bot; y++) {
    const yc = y + 0.5, xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); if (xb > xa) c.fillRect(xa, y, xb - xa, 1); }
  }
}
/**
 * A leafy crown of whole pixels, in the flat style of the tiles: each clump a dark body with a ragged rim, a mid-tone
 * face set up and left, a light top, and a few dark hollows. Clumps are [x, y, r].
 */
export function leafy(c: Ctx, clumps: [number, number, number][], dark: string, mid: string, light: string, seed = 1) {
  let s = seed >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (const [x, y, rad] of clumps) {
    disc(c, x, y, rad, rad * 0.86, dark);
    for (let i = 0; i < rad * 1.6; i++) { const a = r() * Math.PI * 2; px(c, Math.round(x + Math.cos(a) * rad * 0.95) - 1, Math.round(y + Math.sin(a) * rad * 0.82) - 1, 2, 2, dark); } // the ragged edge of the leaves
  }
  for (const [x, y, rad] of clumps) disc(c, x - rad * 0.12, y - rad * 0.16, rad * 0.74, rad * 0.62, mid);
  for (const [x, y, rad] of clumps) if (rad >= 6) disc(c, x - rad * 0.3, y - rad * 0.42, rad * 0.36, rad * 0.26, light);
  for (const [x, y, rad] of clumps) for (let i = 0; i < Math.max(1, rad / 4); i++) px(c, Math.round(x + (r() - 0.5) * rad), Math.round(y + (r() - 0.2) * rad * 0.7), 2, 1, dark);
}

function speckle(c: Ctx, ox: number, base: string, dots: string[], n: number, seed: number) {
  px(c, ox, 0, TILE, TILE, base);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const x = s % 16; s = (s * 9301 + 49297) % 233280; const y = s % 16;
    px(c, ox + x, y, 1, 1, dots[i % dots.length]);
  }
}

function drawTile(c: Ctx, i: number) {
  const o = i * TILE;
  const grass = "#a7a34e";
  switch (i) {
    case T.GRASS: speckle(c, o, grass, ["#bdb760", "#8e8a3e"], 14, 7); break;
    case T.GRASS2: speckle(c, o, "#9f9b48", ["#c3bd66", "#86823a", "#d9c27a"], 18, 31); break;
    case T.DIRT: speckle(c, o, "#b98a55", ["#a87a48", "#c99a62"], 16, 11); break;
    case T.PATH: speckle(c, o, "#d2b07a", ["#c39f69", "#e0c08c"], 14, 5); break;
    case T.BRUSH:
      px(c, o + 3, 6, 10, 7, "#6d7a2f"); px(c, o + 5, 4, 6, 4, "#7d8a38"); px(c, o + 4, 8, 3, 2, "#56621f");
      px(c, o + 10, 9, 2, 2, "#56621f"); break;
    case T.SAPLING:
      px(c, o + 7, 8, 2, 6, "#6b4a2b"); px(c, o + 4, 3, 8, 6, "#5e7f34"); px(c, o + 6, 2, 4, 2, "#71953f"); break;
    case T.STONE:
      px(c, o + 4, 7, 8, 6, "#9c968a"); px(c, o + 5, 6, 6, 2, "#b5afa2"); px(c, o + 5, 11, 7, 2, "#7f7a70"); break;
    case T.TREE:
      px(c, o + 7, 10, 3, 6, "#5a3d22"); px(c, o + 1, 1, 14, 10, "#4f6b2c"); px(c, o + 3, 0, 10, 2, "#5f7f35");
      px(c, o + 2, 3, 3, 3, "#67883b"); px(c, o + 9, 5, 3, 3, "#3f5823"); break;
    case T.BOULDER:
      px(c, o + 1, 4, 14, 11, "#8d877b"); px(c, o + 2, 2, 11, 3, "#a49e91"); px(c, o + 3, 5, 4, 3, "#bab3a5"); px(c, o + 1, 13, 14, 2, "#6c675e"); break;
    case T.EDGE:
      px(c, o, 0, TILE, TILE, "#3c5422"); px(c, o + 2, 2, 6, 6, "#4a6629"); px(c, o + 9, 7, 6, 6, "#33491d"); px(c, o + 4, 10, 5, 5, "#476227"); break;
    case T.FLOOR: speckle(c, o, "#c7a678", ["#b8966a", "#d4b487"], 12, 23); px(c, o, 15, 16, 1, "#b08f63"); break;
    case T.WALL: px(c, o, 0, TILE, TILE, "#e8dcc2"); px(c, o, 12, 16, 4, "#c9b48f"); px(c, o + 3, 4, 2, 2, "#d8c9a8"); break;
    case T.FLOWERS:
      px(c, o + 3, 4, 2, 2, "#e85f7a"); px(c, o + 10, 6, 2, 2, "#f2c14e"); px(c, o + 6, 11, 2, 2, "#e8e2f0"); px(c, o + 12, 12, 2, 2, "#e85f7a"); break;
    case T.HOLM: // holm oak: evergreen, dark and dense, a grey trunk
      px(c, o + 7, 10, 2, 6, "#5a5048"); px(c, o + 2, 2, 12, 9, "#34492a"); px(c, o + 1, 4, 14, 5, "#34492a"); px(c, o + 4, 1, 8, 2, "#40582e");
      px(c, o + 3, 3, 3, 2, "#4a6434"); px(c, o + 9, 2, 2, 2, "#4a6434"); px(c, o + 10, 7, 3, 2, "#263a1e"); px(c, o + 5, 8, 2, 2, "#263a1e"); break;
    case T.FIG: // a wild fig: low and spreading, big pale leaves, a forked grey trunk, figs among the leaves
      px(c, o + 7, 10, 2, 6, "#9a9080"); px(c, o + 5, 9, 2, 2, "#9a9080"); px(c, o + 9, 9, 2, 2, "#9a9080");
      px(c, o + 1, 4, 14, 6, "#6a8a3a"); px(c, o + 3, 2, 10, 3, "#7a9a44"); px(c, o + 2, 3, 3, 2, "#8aaa52"); px(c, o + 10, 4, 3, 2, "#8aaa52"); px(c, o + 4, 8, 8, 2, "#566f2e");
      px(c, o + 5, 5, 1, 1, "#6a3a5a"); px(c, o + 11, 7, 1, 1, "#6a3a5a"); px(c, o + 8, 3, 1, 1, "#6a3a5a"); break;
    case T.CYPRESS: px(c, o + 7, 13, 2, 3, "#5a3d22"); px(c, o + 6, 1, 4, 4, "#2e5a2a"); px(c, o + 5, 4, 6, 10, "#2e5a2a"); px(c, o + 6, 5, 2, 7, "#3e6e34"); break;
    case T.PLANE: px(c, o + 7, 10, 3, 6, "#b8ad94"); px(c, o + 8, 12, 1, 2, "#8a8270"); px(c, o + 1, 1, 14, 10, "#4a7a2a"); px(c, o + 3, 0, 10, 2, "#5a8a2a"); px(c, o + 3, 3, 4, 2, "#6f9a3a"); break;
    case T.WILLOW: px(c, o + 7, 9, 2, 7, "#6b5a45"); px(c, o + 2, 2, 12, 6, "#7a9a4a"); for (const x of [2, 4, 6, 9, 11, 13]) px(c, o + x, 7, 1, 5 + (x % 3), "#8aaa5a"); break;
    case T.PALM: px(c, o + 7, 6, 2, 10, "#8a6038"); px(c, o + 2, 3, 12, 2, "#3f6b34"); px(c, o + 4, 1, 8, 2, "#5a8a48"); px(c, o + 1, 5, 3, 2, "#3f6b34"); px(c, o + 12, 5, 3, 2, "#3f6b34"); break;
    case T.OLIVE:
      px(c, o + 7, 9, 2, 7, "#6b5a45"); px(c, o + 1, 2, 14, 8, "#8a9a6a"); px(c, o + 3, 1, 9, 2, "#9aab78"); px(c, o + 4, 4, 2, 2, "#5a6a45"); break;
    case T.TILLED:
      px(c, o, 0, TILE, TILE, "#9c6e40");
      for (let y = 1; y < 16; y += 4) { px(c, o, y, 16, 1, "#7f5733"); px(c, o, y + 1, 16, 1, "#b0804f"); }
      break;
    case T.WET:
      px(c, o, 0, TILE, TILE, "#6a4528");
      for (let y = 1; y < 16; y += 4) { px(c, o, y, 16, 1, "#4e321c"); px(c, o, y + 1, 16, 1, "#7d5432"); }
      break;
    case T.MEADOW: speckle(c, o, "#adb04f", ["#c6c25e", "#e2c86a", "#d98aa0", "#8f9a40"], 20, 43); break;
    case T.FOREST: speckle(c, o, "#6f7d3a", ["#5d6a2f", "#86914a", "#7a5a33"], 18, 47); break;
    case T.ROCKY: speckle(c, o, "#b3a27c", ["#9c8c68", "#c8b88f", "#8d877b"], 20, 53); break;
    case T.WATER:
      px(c, o, 0, 16, 16, "#3f7fa0"); px(c, o, 0, 16, 2, "#5a9ab8");
      for (const [x, y] of [[2, 4], [9, 7], [4, 11], [11, 13]]) { px(c, o + x, y, 4, 1, "#8fc4dc"); px(c, o + x + 1, y + 1, 2, 1, "#6aa8c8"); }
      break;
    case T.SHALLOW:
      px(c, o, 0, 16, 16, "#6aa8b0"); px(c, o, 0, 16, 1, "#8cc4c4");
      for (const [x, y] of [[3, 3], [10, 5], [6, 10], [12, 12], [1, 13]]) px(c, o + x, y, 2, 1, "#a89870");
      for (const [x, y] of [[2, 6], [9, 9], [5, 14]]) px(c, o + x, y, 4, 1, "#b4dce0");
      break;
    case T.CLIFF: { // the face of a drop: a lit lip at the top, layered rock, a shadow at its foot
      px(c, o, 0, TILE, TILE, "#857a66");
      px(c, o, 0, TILE, 2, "#c7b99c"); px(c, o, 2, TILE, 1, "#a69a80");
      for (const [y, x0, w] of [[5, 0, 7], [5, 9, 7], [9, 2, 11], [12, 0, 5], [12, 7, 9]] as [number, number, number][]) { px(c, o + x0, y, w, 1, "#6e6452"); px(c, o + x0, y - 1, w, 1, "#958a74"); }
      for (const [x, y] of [[3, 3], [11, 7], [6, 10], [13, 11], [1, 7]] as [number, number][]) px(c, o + x, y, 1, 1, "#a69a80");
      px(c, o, 14, TILE, 2, "#5a5040");
      break;
    }
    case T.CYCLO: { // great rough blocks, fitted without mortar
      px(c, o, 0, TILE, TILE, "#9a907a");
      const blocks: [number, number, number, number][] = [[0, 0, 9, 6], [9, 0, 7, 7], [0, 6, 6, 5], [6, 7, 10, 5], [0, 11, 8, 5], [8, 12, 8, 4]];
      const shades = ["#b9ae94", "#aca288", "#c4ba9f", "#b3a98e", "#a69c82", "#bdb399"];
      blocks.forEach(([x, y, w, h], i) => { px(c, o + x + 1, y + 1, w - 1, h - 1, shades[i]); px(c, o + x + 1, y + 1, w - 2, 1, "#d2c9b0"); px(c, o + x + 1, y + h - 1, w - 1, 1, "#7e7562"); });
      break;
    }
    case T.FLAGS: speckle(c, o, "#cdbf9c", ["#d8cca9", "#bfb18f"], 10, 113); for (const y of [0, 8]) px(c, o, y, 16, 1, "#a89a7a"); px(c, o + 5, 0, 1, 8, "#a89a7a"); px(c, o + 12, 8, 1, 8, "#a89a7a"); break;
    case T.KWALL: // the palace's wall: smooth plaster over rubble, a red dado, a band of black and yellow, the top lit
      px(c, o, 0, 16, 16, "#ecdcc0"); px(c, o, 0, 16, 1, "#faf0dc"); px(c, o, 9, 16, 7, "#a8382a"); px(c, o, 9, 16, 1, "#2a2018"); px(c, o, 10, 16, 1, "#d8b040");
      px(c, o, 15, 16, 1, "#7a2418"); px(c, o + 3, 3, 2, 1, "#e0d0b4"); px(c, o + 11, 5, 3, 1, "#e0d0b4"); break;
    case T.GYPSUM: // gypsum slabs, glassy and pale, set in red plaster joints
      speckle(c, o, "#e4dccc", ["#efe9dc", "#d4ccba"], 10, 211); px(c, o, 0, 16, 1, "#cdb8a4"); px(c, o + 7, 0, 1, 16, "#cdb8a4"); px(c, o + 2, 3, 3, 1, "#faf6ee"); px(c, o + 10, 9, 2, 1, "#faf6ee"); break;
    case T.LABWALL: { // the Labyrinth: dressed blocks gone black with smoke and age, a faded red band, double axes scratched in
      px(c, o, 0, 16, 16, "#5a5248"); px(c, o, 0, 16, 2, "#7a7064"); px(c, o, 2, 16, 1, "#3a342c");
      for (const [x, y, w] of [[0, 6, 7], [8, 6, 8], [0, 11, 10], [11, 11, 5]] as [number, number, number][]) { px(c, o + x, y, w - 1, 1, "#3a342c"); px(c, o + x, y + 1, w - 1, 1, "#6a6256"); }
      px(c, o, 8, 16, 2, "#6a3a30"); px(c, o + 5, 13, 1, 3, "#8a8070"); px(c, o + 3, 13, 2, 2, "#8a8070"); px(c, o + 6, 13, 2, 2, "#8a8070"); break; // (the axe, scratched by some prisoner)
    }
    case T.LABFLOOR: // big worn flagstones, a hollow trodden down the middle
      speckle(c, o, "#6e665a", ["#7a7266", "#625a4e"], 12, 307); px(c, o, 0, 16, 1, "#4e483e"); px(c, o + 8, 0, 1, 16, "#4e483e"); px(c, o + 3, 6, 10, 4, "#655d51"); break;
    case T.HWALL: // whitewash over mudbrick, a rough stone footing, the plaster patched and a little stained
      px(c, o, 0, 16, 16, "#ece4d2"); px(c, o, 0, 16, 1, "#f8f4ea"); px(c, o, 11, 16, 5, "#a89e86");
      for (const [x, y, w] of [[0, 11, 5], [5, 12, 6], [11, 11, 5], [2, 14, 7], [9, 14, 7]] as [number, number, number][]) { px(c, o + x, y, w - 1, 2, "#bcb298"); px(c, o + x, y + 1, w - 1, 1, "#8e846e"); }
      px(c, o + 4, 4, 3, 2, "#e0d6c0"); px(c, o + 11, 7, 2, 1, "#d8ccb4"); px(c, o, 10, 16, 1, "#c8bea6"); break;
    case T.HDOOR: // a plank door under a wooden lintel, set in the white wall
      px(c, o, 0, 16, 16, "#ece4d2"); px(c, o, 0, 16, 1, "#f8f4ea"); px(c, o + 3, 1, 10, 2, "#6a4a2a");
      px(c, o + 4, 3, 8, 13, "#7a5434"); for (const x of [6, 9]) px(c, o + x, 3, 1, 13, "#5a3c22"); px(c, o + 4, 7, 8, 1, "#5a3c22"); px(c, o + 10, 9, 1, 2, "#c8a050"); px(c, o + 4, 3, 8, 1, "#9a7048"); break;
    case T.ROOF: // a flat roof of beaten clay, its edges lipped, a few pebbles and cracks
      px(c, o, 0, 16, 16, "#c8ac7c"); px(c, o + 2, 3, 1, 1, "#b0946a"); px(c, o + 9, 6, 2, 1, "#b0946a"); px(c, o + 5, 11, 1, 1, "#d8c090"); px(c, o + 12, 13, 1, 1, "#b0946a"); px(c, o + 7, 2, 4, 1, "#d4ba8a"); break;
    case T.ROOF2: // reed matting laid over the roof beams
      px(c, o, 0, 16, 16, "#bca06a"); for (let x = 0; x < 16; x += 2) px(c, o + x, 0, 1, 16, "#a8895a"); for (const y of [5, 11]) px(c, o, y, 16, 1, "#8a7048"); break;
    case T.PLANK: // weathered boards running across, a dark gap between each, nail heads, the water glinting through
      px(c, o, 0, 16, 16, "#2a4a5a"); for (let y = 0; y < 16; y += 4) { px(c, o, y, 16, 3, y % 8 ? "#9a8058" : "#8a7050"); px(c, o, y, 16, 1, "#b09468"); px(c, o + ((y * 5) % 12) + 2, y + 1, 1, 1, "#4a3a28"); }
      px(c, o + 3, 3, 1, 1, "#6a9ab0"); px(c, o + 11, 11, 1, 1, "#6a9ab0"); break;
    case T.COLUMN: // a palace column, red, on a stone base, its dark cushion capital
      px(c, o + 3, 13, 10, 3, "#8e846e"); px(c, o + 5, 3, 6, 10, "#9c3a2a"); px(c, o + 5, 3, 2, 10, "#b8523e"); px(c, o + 10, 3, 1, 10, "#6e2a1e");
      px(c, o + 3, 0, 10, 3, "#2e2a24"); px(c, o + 4, 0, 8, 1, "#4a443a"); break;
    // Cave rock is drawn in neutral browns; each kind of cave tints it (warm, pale or cold).
    case T.CAVEWALL: // the top of the rock mass, seen from above: dark, with a few faint specks
      speckle(c, o, "#2c2722", ["#332d27", "#26221d"], 14, 61); px(c, o + 9, 6, 3, 1, "#342e28"); break;
    case T.CAVEFACE: { // a wall's lit face, seen from the south: the mass above, a rim, the face with its seams, dark at the foot
      speckle(c, o, "#2c2722", ["#36302a", "#231f1b"], 8, 71);
      px(c, o, 3, 16, 1, "#6e6456"); px(c, o, 4, 16, 10, "#504840");
      for (const [x, y, h, col] of [[1, 5, 6, "#5c5348"], [6, 4, 8, "#5c5348"], [12, 6, 5, "#5c5348"], [4, 6, 7, "#3e372f"], [10, 5, 8, "#3e372f"], [14, 4, 4, "#3e372f"]] as [number, number, number, string][]) px(c, o + x, y, 1, h, col);
      for (const [x, y] of [[2, 9], [8, 7], [13, 10]]) px(c, o + x, y, 2, 1, "#665c4e");
      px(c, o, 13, 16, 1, "#3a332b"); px(c, o, 14, 16, 2, "#26211c"); break;
    }
    case T.CAVEFLOOR: speckle(c, o, "#5e554a", ["#575046", "#655b50"], 12, 67); break;
    case T.CAVEFLOOR2: speckle(c, o, "#5b5247", ["#544b41", "#62594d"], 12, 89); px(c, o + 5, 9, 3, 1, "#51483e"); break;
    case T.CAVESHADE: // floor at the foot of a wall: in its shadow
      speckle(c, o, "#5e554a", ["#575046", "#655b50"], 10, 93); px(c, o, 0, 16, 2, "#2e2924"); px(c, o, 2, 16, 2, "#3e372f"); px(c, o, 4, 16, 1, "#4a4238"); break;
    case T.PUDDLE: // still water on the cave floor
      px(c, o + 3, 7, 10, 5, "#2e3a40"); px(c, o + 5, 6, 6, 1, "#2e3a40"); px(c, o + 4, 12, 7, 1, "#2e3a40"); px(c, o + 2, 8, 1, 3, "#2e3a40");
      px(c, o + 5, 8, 4, 1, "#5a7a88"); px(c, o + 10, 10, 2, 1, "#46606c"); px(c, o + 3, 12, 1, 1, "#3e372f"); break;
    case T.STALAG: // a stalagmite: a stone cone from the floor
      px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.3)");
      for (let y = 3; y < 15; y++) { const w = 1 + Math.floor((y - 3) / 2); px(c, o + 8 - w, y, w, 1, "#8a8070"); px(c, o + 8, y, w, 1, "#5e564a"); }
      px(c, o + 7, 2, 2, 1, "#a89c88"); px(c, o + 6, 6, 1, 3, "#a89c88"); px(c, o + 4, 11, 1, 2, "#a89c88"); break;
    case T.GLINT: // little crystals in the floor, catching the light
      for (const [x, y] of [[4, 9], [9, 6], [12, 11], [6, 12]]) { px(c, o + x, y, 1, 2, "#e8f4fc"); px(c, o + x + 1, y + 1, 1, 1, "#a8c8e0"); px(c, o + x, y + 2, 2, 1, "#4a4238"); } break;
    case T.BONES: // old bones, gnawed
      px(c, o + 3, 10, 7, 1, "#d8d0b8"); px(c, o + 2, 9, 1, 3, "#e4dcc4"); px(c, o + 10, 9, 1, 3, "#e4dcc4");
      px(c, o + 9, 5, 1, 4, "#cfc6ac"); px(c, o + 8, 5, 3, 1, "#e4dcc4"); px(c, o + 12, 12, 2, 2, "#c8bfa6"); break;
    case T.VEIN_LEAD: case T.VEIN_SILVER: case T.VEIN_CRYSTAL: case T.VEIN_SULPHUR: case T.VEIN_ELECTRUM: case T.VEIN_OBSIDIAN: {
      // A lump of rock standing from the floor (like copper ore), with the stone showing in it.
      px(c, o + 2, 5, 12, 9, "#6c675e"); px(c, o + 3, 4, 10, 2, "#8d877b"); px(c, o + 2, 13, 12, 2, "rgba(0,0,0,0.3)"); px(c, o + 13, 6, 1, 7, "#56524a");
      if (i === T.VEIN_LEAD) for (const [x, y] of [[4, 7], [9, 6], [7, 10], [11, 10]]) { px(c, o + x, y, 2, 2, "#8a9098"); px(c, o + x, y, 1, 1, "#e0e4ea"); px(c, o + x + 1, y + 1, 1, 1, "#5a6068"); }
      if (i === T.VEIN_SILVER) { for (const [x, y, l] of [[3, 7, 4], [8, 6, 3], [6, 10, 5], [10, 11, 2]]) px(c, o + x, y, l, 1, "#e8ecf0"); px(c, o + 5, 8, 1, 2, "#c8ccd4"); px(c, o + 11, 7, 1, 3, "#c8ccd4"); }
      if (i === T.VEIN_CRYSTAL) for (const [x, h] of [[4, 6], [7, 8], [10, 5]] as [number, number][]) { px(c, o + x, 12 - h, 2, h, "#d8ecf8"); px(c, o + x, 12 - h, 1, h, "#f4fbff"); px(c, o + x, 11 - h, 1, 1, "#ffffff"); px(c, o + x + 2, 13 - h, 1, h - 1, "#8ab0c8"); }
      if (i === T.VEIN_SULPHUR) { px(c, o + 3, 6, 6, 2, "#e8d040"); px(c, o + 6, 9, 6, 3, "#d8bc30"); px(c, o + 4, 7, 2, 1, "#f8ec80"); px(c, o + 8, 9, 2, 1, "#f8ec80"); px(c, o + 10, 6, 2, 2, "#c8a830"); }
      if (i === T.VEIN_ELECTRUM) for (const [x, y] of [[4, 8], [8, 6], [10, 10], [6, 11]]) { px(c, o + x, y, 2, 1, "#e8d890"); px(c, o + x, y + 1, 1, 1, "#c8b060"); }
      if (i === T.VEIN_OBSIDIAN) { px(c, o + 4, 6, 4, 5, "#1a1820"); px(c, o + 8, 8, 4, 4, "#22202a"); px(c, o + 5, 7, 1, 2, "#6a6a80"); px(c, o + 9, 9, 1, 1, "#8a8aa0"); }
      break;
    }
    case T.ORE:
      px(c, o + 2, 5, 12, 9, "#6c675e"); px(c, o + 3, 4, 10, 2, "#8d877b"); px(c, o + 2, 13, 12, 2, "rgba(0,0,0,0.3)");
      for (const [x, y] of [[4, 7], [9, 6], [7, 10], [11, 11]]) { px(c, o + x, y, 2, 2, "#3a9a7a"); px(c, o + x, y, 1, 1, "#7ad0a8"); }
      break;
    case T.SAND: speckle(c, o, "#dcc48e", ["#e8d4a2", "#c8ae78", "#d0b884"], 16, 71); break;
    case T.MUD: speckle(c, o, "#6e6a3c", ["#5a5530", "#4e4a2c", "#7d7a48", "#3f5a5a"], 22, 73); break;
    case T.DRYGRASS: speckle(c, o, "#c2b263", ["#d4c478", "#a89850", "#b8a858", "#9a8a48"], 20, 79); break;
    case T.REDROCK: speckle(c, o, "#b8724a", ["#a0603c", "#c88a5e", "#8a5034"], 20, 83); break;
    case T.ALPINE: speckle(c, o, "#8e9a6a", ["#a8b080", "#7a8658", "#c8c8c0", "#e8e8e0"], 20, 89); break;
    case T.LIMESTONE: speckle(c, o, "#cfc6aa", ["#ddd6bc", "#bdb498", "#a8a088", "#9aa060"], 18, 97); break;
    case T.PINE: // black pine: tall, dark, layered
      px(c, o + 7, 12, 2, 4, "#5a3d22");
      px(c, o + 6, 0, 4, 3, "#2f4a2a"); px(c, o + 4, 3, 8, 3, "#355230"); px(c, o + 3, 6, 10, 3, "#2f4a2a"); px(c, o + 2, 9, 12, 3, "#294226");
      px(c, o + 5, 4, 2, 1, "#4a6a3a"); px(c, o + 4, 7, 2, 1, "#4a6a3a"); px(c, o + 3, 10, 2, 1, "#4a6a3a"); break;
    case T.REEDS:
      for (const [x, h] of [[2, 11], [5, 13], [8, 10], [11, 14], [13, 9]] as [number, number][]) { px(c, o + x, 16 - h, 1, h, "#8a9a4a"); px(c, o + x, 15 - h, 1, 3, "#7a5a33"); }
      px(c, o + 1, 13, 14, 3, "#4a6a5a"); break;
    case T.THORN:
      px(c, o + 2, 8, 12, 6, "#7a6a3a"); px(c, o + 4, 6, 8, 3, "#8a7a44");
      for (const [x, y] of [[2, 7], [5, 5], [9, 6], [13, 8], [3, 12], [12, 12], [7, 9]]) px(c, o + x, y, 1, 1, "#e0d8b8");
      px(c, o + 6, 10, 2, 2, "#5a4a28"); break;
    case T.PEBBLES: for (const [x, y, col] of [[3, 11, "#a8a294"], [6, 12, "#8e897c"], [11, 9, "#b4ae9e"], [9, 13, "#9a958a"], [13, 12, "#8e897c"]] as [number, number, string][]) { px(c, o + x, y, 2, 1, col); px(c, o + x, y + 1, 2, 1, "rgba(0,0,0,0.18)"); } break;
    case T.LEAVES: for (const [x, y, col] of [[2, 10, "#a8742e"], [6, 12, "#8a5a2a"], [10, 9, "#c08a3a"], [12, 13, "#9a6a30"], [5, 7, "#b0803a"]] as [number, number, string][]) px(c, o + x, y, 2, 1, col); break;
    case T.TUFT: for (const [x, h] of [[5, 3], [6, 4], [7, 3], [9, 4], [10, 2]] as [number, number][]) px(c, o + x, 13 - h, 1, h, "#5f7f30"); px(c, o + 6, 10, 1, 1, "#7a9a40"); break;
    case T.MUSHRING: for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, x = 8 + Math.round(Math.cos(a) * 5), y = 9 + Math.round(Math.sin(a) * 4); px(c, o + x - 1, y, 2, 1, "#e8e2d0"); px(c, o + x - 1, y + 1, 1, 1, "#c8c0a8"); } break;
    case T.TWIGS: px(c, o + 3, 11, 6, 1, "#7a5a33"); px(c, o + 7, 10, 1, 1, "#7a5a33"); px(c, o + 9, 13, 5, 1, "#6b4a2b"); px(c, o + 11, 12, 1, 1, "#6b4a2b"); break;
    case T.SKULL: px(c, o + 6, 9, 4, 3, "#e4dcc4"); px(c, o + 7, 10, 1, 1, "#3a2e24"); px(c, o + 9, 10, 1, 1, "#3a2e24"); px(c, o + 4, 8, 2, 1, "#d8d0b8"); px(c, o + 10, 8, 2, 1, "#d8d0b8"); px(c, o + 7, 12, 2, 1, "#c8c0a8"); break;
    case T.SHELLS: for (const [x, y, col] of [[3, 10, "#f0e0d0"], [8, 12, "#e8c8b0"], [12, 9, "#f4ece0"]] as [number, number, string][]) { px(c, o + x, y, 2, 2, col); px(c, o + x, y + 1, 2, 1, "#c8a890"); } break;
    case T.CRACKS: px(c, o + 2, 8, 4, 1, "rgba(60,30,10,0.35)"); px(c, o + 5, 9, 3, 1, "rgba(60,30,10,0.35)"); px(c, o + 8, 10, 4, 1, "rgba(60,30,10,0.35)"); px(c, o + 7, 11, 1, 3, "rgba(60,30,10,0.3)"); px(c, o + 11, 6, 1, 4, "rgba(60,30,10,0.3)"); break;
    case T.BLOOMS: for (const [x, y, col] of [[4, 10, "#f2f0e8"], [9, 12, "#e8d040"], [12, 9, "#c890e0"]] as [number, number, string][]) { px(c, o + x, y, 1, 1, col); px(c, o + x, y + 1, 1, 2, "#5e7f34"); } break;
    case T.FENCE:
      px(c, o, 5, 16, 2, "#8a5f35"); px(c, o, 10, 16, 2, "#8a5f35"); px(c, o, 7, 16, 1, "#5a3d22");
      px(c, o + 2, 2, 3, 13, "#6b4a2b"); px(c, o + 11, 2, 3, 13, "#6b4a2b"); px(c, o + 2, 2, 3, 1, "#a87443"); px(c, o + 11, 2, 3, 1, "#a87443");
      break;
  }
}

/**
 * A thing's worn looks, from its own icon (wear.ts): rough (1) is duller and darker, with a few nicks out of its edge
 * and scratches; nearly worn out (2) duller still, more nicks, and a crack across it. The same every time for the same
 * thing (the marks are placed by its name), flat pixels.
 */
function wornLook(c: Ctx, from: number, to: number, level: number, id: string) {
  const img = c.getImageData(from, 0, 16, 16), d = img.data, at = (x: number, y: number) => (y * 16 + x) * 4;
  let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 0xffff) / 0x10000; };
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < 16 && y < 16 && d[at(x, y) + 3] > 0;
  const dull = level === 1 ? 0.25 : 0.5, dark = level === 1 ? 0.88 : 0.74;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const g = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let k = 0; k < 3; k++) d[i + k] = Math.round((d[i + k] * (1 - dull) + g * dull) * dark); }
  const cells: [number, number][] = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (solid(x, y)) cells.push([x, y]);
  const around = (x: number, y: number) => [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].filter(([a, b]) => solid(x + a, y + b)).length;
  const rim = cells.filter(([x, y]) => !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1)), inner = cells.filter((p) => !rim.includes(p));
  const edge = rim.filter(([x, y]) => around(x, y) >= 4); /* (only the edge of a solid part: a thin shaft or a cord keeps its line) */
  for (let n = level === 1 ? 2 : 5; n > 0 && edge.length > 3; n--) { const [x, y] = edge.splice(Math.floor(rnd() * edge.length), 1)[0]; d[at(x, y) + 3] = 0; } /* nicks */
  const mark = (x: number, y: number, f: number) => { if (!solid(x, y)) return; const i = at(x, y); for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] * f); };
  for (let n = level === 1 ? 3 : 4; n > 0 && inner.length; n--) { const [x, y] = inner[Math.floor(rnd() * inner.length)]; mark(x, y, 0.55); } /* scratches */
  if (level === 2 && cells.length) { const [x0, y0] = cells[Math.floor(rnd() * cells.length)], dx = rnd() < 0.5 ? 1 : -1; for (let k = 0; k < 6; k++) mark(x0 + dx * k, y0 + k, 0.35); } /* a crack */
  c.putImageData(img, to, 0);
}
function canvasTex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  const tex = scene.textures.createCanvas(key, w, h)!;
  const c = tex.getContext();
  c.imageSmoothingEnabled = false;
  draw(c);
  tex.refresh();
  return tex;
}

/**
 * Soft edges for ground patches. For every tile, 64 frames in a row of the "tilesSoft" sheet:
 *  0–31: the tile eroded along the sides in a 4-bit mask (N 1, E 2, S 4, W 8), two variants of 16;
 * 32–63: a ragged fringe of the tile that spills a little way over the sides in the mask, two variants.
 * Laid over the ground, a patch's square edges become wobbly and blend into what surrounds it.
 */
export const SOFT_COLS = 64;
function makeSoftTiles(scene: Phaser.Scene, src: HTMLCanvasElement) {
  const sx = src.getContext("2d")!.getImageData(0, 0, src.width, src.height);
  // A smooth ragged depth for each side, position and variant: 1–4 px in, 0–3 px out.
  const wob = (v: number, side: number, i: number, lo: number, amp: number) =>
    lo + Math.round(amp * (0.5 + 0.32 * Math.sin(i * 0.85 + side * 2.1 + v * 4.3) + 0.18 * Math.sin(i * 2.3 + side * 5.7 + v)));
  canvasTex(scene, "tilesSoft", SOFT_COLS * TILE, COUNT * TILE, (c) => {
    const out = c.createImageData(SOFT_COLS * TILE, COUNT * TILE);
    for (let t = 0; t < COUNT; t++) for (let f = 0; f < SOFT_COLS; f++) {
      const fringe = f >= 32, v = (f >> 4) & 1, m = f & 15;
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        let keep: boolean;
        if (!fringe) {
          keep = !((m & 1 && y < wob(v, 0, x, 1, 3)) || (m & 4 && y > 15 - wob(v, 2, x, 1, 3)) || (m & 8 && x < wob(v, 3, y, 1, 3)) || (m & 2 && x > 15 - wob(v, 1, y, 1, 3)));
          // Round the corners where two eroded sides meet.
          if (keep && m & 1 && m & 8 && x + y < 6) keep = false;
          if (keep && m & 1 && m & 2 && 15 - x + y < 6) keep = false;
          if (keep && m & 4 && m & 8 && x + 15 - y < 6) keep = false;
          if (keep && m & 4 && m & 2 && 30 - x - y < 6) keep = false;
        } else {
          keep = !!((m & 1 && y < wob(v, 0, x, 0, 5)) || (m & 4 && y > 15 - wob(v, 2, x, 0, 5)) || (m & 8 && x < wob(v, 3, y, 0, 5)) || (m & 2 && x > 15 - wob(v, 1, y, 0, 5)));
        }
        if (!keep) continue;
        const si = (y * src.width + t * TILE + x) * 4, di = ((t * TILE + y) * SOFT_COLS * TILE + f * TILE + x) * 4;
        out.data[di] = sx.data[si]; out.data[di + 1] = sx.data[si + 1]; out.data[di + 2] = sx.data[si + 2]; out.data[di + 3] = sx.data[si + 3];
      }
    }
    c.putImageData(out, 0, 0);
  });
}

export function makeTextures(scene: Phaser.Scene) {
  const tiles = canvasTex(scene, "tiles", TILE * COUNT, TILE, (c) => { for (let i = 0; i < COUNT; i++) drawTile(c, i); });
  for (let i = 0; i < COUNT; i++) tiles.add(`t${i}`, 0, i * TILE, 0, TILE, TILE); // single tiles, for break effects
  makeSoftTiles(scene, tiles.getSourceImage() as HTMLCanvasElement);

  // Player: four facings in one strip (down, left, right, up), 16x16 each.
  makePlayerTexture(scene, { tunic: "#e9e1cf", hair: "#4a3324", skin: "#c98e62" });
  makeGlowTexture(scene);
  makeAmbientTextures(scene);
  makeOmenTextures(scene);
  makeTiresiasTextures(scene); makeAesopTextures(scene); makeSeaTextures(scene); makeRockTextures(scene);
  makeFenceTextures(scene);
  makeHomeTextures(scene);
  makeFineTextures(scene);

  // Your home from outside, as it grows (the door always in the same place). hut0: the hovel, mud walls under a
  // ragged reed roof, a hide over the doorway, no window. hut1: the cottage, limestone walls, a neat thatch, two
  // windows. hut2: the house, whitewashed walls on a stone course under a roof of red tiles, shuttered windows.
  canvasTex(scene, "hut0", 64, 56, (c) => {
    px(c, 8, 28, 48, 26, "#b8a07a"); px(c, 8, 50, 48, 4, "#9a8462"); for (const [x, y] of [[12, 34], [22, 40], [44, 36], [50, 44], [16, 46]]) px(c, x, y, 4, 2, "#a8906a");
    px(c, 4, 14, 56, 16, "#a88a4a"); px(c, 10, 8, 44, 8, "#b8964f"); px(c, 4, 28, 56, 2, "#8a6e38");
    for (let x = 5; x < 60; x += 4) { px(c, x, 16, 1, 12, "#94783e"); px(c, x + 1, 29, 1, 2 + (x % 3), "#8a6e38"); } // ragged eaves
    px(c, 18, 6, 6, 4, "#8a6e38"); px(c, 40, 7, 5, 3, "#8a6e38"); // patches
    px(c, 27, 34, 10, 20, "#6a5a44"); px(c, 28, 35, 8, 18, "#7e6c52"); px(c, 28, 35, 8, 2, "#5e4e3a"); // a hide over the doorway
  });
  canvasTex(scene, "hut1", 64, 56, (c) => {
    px(c, 4, 22, 56, 32, "#e8dcc2"); px(c, 4, 48, 56, 6, "#c9b48f");
    px(c, 0, 8, 64, 18, "#c9a35a"); px(c, 4, 2, 56, 8, "#d8b468"); px(c, 0, 24, 64, 3, "#a9853f");
    for (let x = 2; x < 64; x += 5) px(c, x, 10, 1, 14, "#b38f48");
    px(c, 26, 32, 12, 22, "#6b4a2b"); px(c, 28, 34, 8, 18, "#5a3d22"); px(c, 34, 43, 1, 2, "#e6c74a");
    px(c, 10, 32, 8, 7, "#5a4632"); px(c, 46, 32, 8, 7, "#5a4632");
  });
  canvasTex(scene, "hut2", 64, 56, (c) => {
    px(c, 2, 20, 60, 34, "#f2ead6"); px(c, 2, 46, 60, 8, "#a39b8a"); for (let x = 2; x < 62; x += 9) px(c, x, 46, 1, 8, "#8a8274"); px(c, 2, 46, 60, 1, "#c4bcac"); // a stone course
    px(c, 0, 6, 64, 16, "#b8563a"); px(c, 6, 1, 52, 6, "#c4643f"); px(c, 0, 20, 64, 3, "#8a3a24"); // red tiles
    for (let y = 8; y < 20; y += 4) for (let x = (y / 4) % 2 ? 0 : 3; x < 64; x += 6) px(c, x, y, 5, 1, "#9c4a30");
    px(c, 28, 0, 8, 2, "#8a3a24"); // the ridge
    px(c, 26, 30, 12, 24, "#7a3a24"); px(c, 28, 32, 8, 20, "#8a4a2e"); px(c, 34, 42, 1, 2, "#e6c74a"); px(c, 25, 29, 14, 2, "#5e4026"); // a red door under a lintel
    for (const x of [8, 46]) { px(c, x, 29, 10, 9, "#4a3a2a"); px(c, x + 4, 29, 2, 9, "#6b4a2b"); px(c, x - 3, 28, 3, 11, "#3e5a7a"); px(c, x + 10, 28, 3, 11, "#3e5a7a"); px(c, x - 1, 38, 12, 2, "#c9b48f"); } // blue shutters
  });
  canvasTex(scene, "hut", 64, 56, (c) => { c.drawImage(scene.textures.get("hut1").getSourceImage() as HTMLCanvasElement, 0, 0); }); // (the old name)

  // Village cottages, three ways: thatch, weathered thatch, and a flat clay roof.
  const cottage = (key: string, roof: string, roofD: string, wall: string, flat: boolean) => canvasTex(scene, key, 48, 44, (c) => {
    px(c, 3, 16, 42, 26, wall); px(c, 3, 38, 42, 4, "#b8a682");
    if (flat) { px(c, 1, 10, 46, 8, roof); px(c, 1, 16, 46, 2, roofD); px(c, 5, 8, 38, 2, roofD); }
    else { px(c, 0, 6, 48, 13, roof); px(c, 4, 1, 40, 6, roof); px(c, 0, 17, 48, 2, roofD); for (let x = 2; x < 48; x += 4) px(c, x, 8, 1, 9, roofD); }
    px(c, 19, 25, 10, 17, "#6b4a2b"); px(c, 21, 27, 6, 14, "#5a3d22");
    px(c, 7, 24, 7, 6, "#5a4632"); px(c, 35, 24, 6, 6, "#5a4632");
  });
  cottage("cottage0", "#c9a35a", "#a9853f", "#e8dcc2", false);
  cottage("cottage1", "#a89060", "#7a6a48", "#ddd0b4", false);
  cottage("cottage2", "#b8805a", "#8a5a3a", "#eee4cc", true);
  // A hut in the wild: fieldstone below, wattle above, brushwood on the roof.
  canvasTex(scene, "wildhut", 40, 36, (c) => {
    px(c, 3, 14, 34, 20, "#a89a7a"); for (const [x, y] of [[4, 28], [10, 30], [17, 28], [24, 30], [31, 28], [7, 24], [27, 24]]) px(c, x, y, 5, 3, "#8a7e62");
    px(c, 0, 4, 40, 12, "#7a6a3a"); px(c, 3, 0, 34, 6, "#8a7a44"); for (let x = 1; x < 40; x += 3) px(c, x, 6, 1, 8, "#5e5030");
    px(c, 15, 20, 9, 14, "#4a3420"); px(c, 6, 19, 5, 4, "#3a2e24");
  });

  canvasTex(scene, "altar", 16, 20, (c) => {
    px(c, 2, 8, 12, 12, "#d9d0bd"); px(c, 1, 7, 14, 2, "#ece4d2"); px(c, 2, 18, 12, 2, "#b7ac95");
    px(c, 6, 2, 4, 5, "#e8862e"); px(c, 7, 0, 2, 3, "#f2c14e");
  });

  canvasTex(scene, "sign", 16, 16, (c) => {
    px(c, 7, 6, 2, 10, "#6b4a2b"); px(c, 1, 2, 14, 6, "#b08a55"); px(c, 2, 4, 12, 1, "#7a5a33");
  });

  canvasTex(scene, "hearth", 32, 24, (c) => {
    px(c, 0, 8, 32, 16, "#8d877b"); px(c, 2, 10, 28, 12, "#5a4f45");
    px(c, 8, 12, 16, 8, "#e8862e"); px(c, 11, 8, 10, 6, "#f2c14e"); px(c, 14, 5, 4, 4, "#fbe39a");
  });

  canvasTex(scene, "bed", 16, 28, (c) => {
    px(c, 0, 0, 16, 28, "#6b4a2b"); px(c, 1, 1, 14, 26, "#c9b48f"); px(c, 2, 2, 12, 6, "#e9e1cf"); px(c, 1, 10, 14, 17, "#b0412f");
  });

  canvasTex(scene, "niche", 16, 16, (c) => {
    px(c, 0, 0, 16, 16, "#d8c9a8"); px(c, 3, 3, 10, 10, "#a99878"); px(c, 6, 6, 4, 6, "#e6c74a"); px(c, 7, 4, 2, 2, "#e8862e");
  });

  canvasTex(scene, "well", 20, 22, (c) => {
    px(c, 2, 8, 16, 12, "#a49e91"); px(c, 1, 7, 18, 3, "#c4bdae"); px(c, 4, 9, 12, 4, "#2f4a5c");
    px(c, 2, 18, 16, 2, "#7f7a70"); px(c, 3, 0, 2, 9, "#6b4a2b"); px(c, 15, 0, 2, 9, "#6b4a2b"); px(c, 3, 0, 14, 2, "#7a5a33");
    px(c, 9, 2, 2, 6, "#c9b48f");
  });

  // Things you make and set down on the ground.
  canvasTex(scene, "pl_Workbench", 24, 18, (c) => {
    px(c, 2, 16, 20, 2, "rgba(0,0,0,0.22)");
    px(c, 3, 9, 2, 8, "#5e4026"); px(c, 19, 9, 2, 8, "#5e4026"); px(c, 4, 13, 16, 1, "#6b4a2b");
    px(c, 1, 6, 22, 4, "#9c7445"); px(c, 1, 6, 22, 1, "#b88d58"); px(c, 1, 9, 22, 1, "#6b4a2b");
    px(c, 5, 4, 6, 2, "#8a8780"); px(c, 9, 3, 1, 3, "#6b4a2b"); // an adze
    px(c, 14, 5, 5, 1, "#d9b25e"); px(c, 15, 4, 3, 1, "#c9a24e"); // shavings
  });
  canvasTex(scene, "pl_Kiln", 20, 24, (c) => {
    px(c, 1, 22, 18, 2, "rgba(0,0,0,0.25)");
    px(c, 3, 8, 14, 14, "#b0703f"); px(c, 5, 4, 10, 4, "#b0703f"); px(c, 7, 2, 6, 2, "#a8653a"); px(c, 8, 0, 4, 2, "#6b5a4e");
    px(c, 2, 18, 16, 4, "#8a8780"); px(c, 3, 18, 2, 2, "#a49e91"); px(c, 9, 19, 3, 2, "#a49e91"); px(c, 14, 18, 2, 2, "#a49e91");
    px(c, 7, 14, 6, 5, "#2a1d14"); px(c, 8, 16, 4, 3, "#c4703f"); px(c, 9, 17, 2, 2, "#f2c14e");
    px(c, 4, 10, 2, 1, "#c98a55"); px(c, 13, 7, 2, 1, "#c98a55");
  });
  canvasTex(scene, "pl_Loom", 20, 26, (c) => {
    px(c, 1, 24, 18, 2, "rgba(0,0,0,0.22)");
    px(c, 2, 1, 2, 24, "#6b4a2b"); px(c, 16, 1, 2, 24, "#6b4a2b"); px(c, 1, 1, 18, 2, "#8a5f35");
    for (let x = 5; x <= 15; x += 2) px(c, x, 3, 1, 15, "#e9e1cf");
    px(c, 4, 3, 12, 7, "#d8c8a4"); for (let y = 4; y < 10; y += 2) px(c, 4, y, 12, 1, "#c4703f");
    px(c, 3, 12, 14, 1, "#8a5f35");
    for (let x = 5; x <= 15; x += 2) px(c, x - 1, 18, 2, 3, "#a8653a");
  });
  canvasTex(scene, "pl_Press", 28, 22, (c) => {
    px(c, 1, 20, 26, 2, "rgba(0,0,0,0.22)");
    px(c, 3, 13, 22, 7, "#a49e91"); px(c, 3, 13, 22, 1, "#c4bdae"); px(c, 6, 15, 16, 3, "#7f7a70"); px(c, 24, 17, 3, 2, "#7f7a70");
    px(c, 4, 2, 3, 12, "#6b4a2b"); px(c, 1, 5, 26, 3, "#8a5f35"); px(c, 1, 5, 26, 1, "#a87a48"); px(c, 22, 7, 2, 8, "#5e4026");
    px(c, 10, 9, 8, 5, "#5e4026"); px(c, 11, 10, 6, 3, "#2a1d14"); px(c, 25, 8, 2, 6, "#a49e91");
  });
  canvasTex(scene, "pl_DyeVat", 22, 22, (c) => {
    px(c, 1, 20, 20, 2, "rgba(0,0,0,0.25)");
    px(c, 2, 16, 18, 4, "#8a8780"); px(c, 3, 16, 3, 2, "#a49e91"); px(c, 15, 17, 3, 2, "#a49e91"); px(c, 8, 18, 6, 2, "#2a1d14"); px(c, 9, 18, 4, 1, "#d9732e");
    px(c, 3, 6, 16, 10, "#b0703f"); px(c, 3, 6, 16, 1, "#c98a55"); px(c, 4, 13, 14, 1, "#9a5f35"); px(c, 2, 4, 18, 3, "#c4804f"); px(c, 3, 4, 16, 1, "#d8a070");
    px(c, 4, 5, 14, 2, "#6a2a5e"); px(c, 6, 5, 3, 1, "#8a4a7e"); // a purple bath in it
    px(c, 16, 0, 1, 7, "#8a5f35"); px(c, 14, 0, 4, 1, "#6b4a2b"); // the stirring stick
    px(c, 17, 7, 3, 4, "#3a5a98"); px(c, 17, 7, 3, 1, "#5a7ab8"); // a dyed hank drying over the rim
  });
  canvasTex(scene, "pl_Forge", 22, 22, (c) => {
    px(c, 1, 20, 20, 2, "rgba(0,0,0,0.25)");
    px(c, 2, 9, 14, 11, "#a8653a"); px(c, 2, 9, 14, 2, "#c4703f"); px(c, 4, 11, 10, 4, "#2a1d14"); px(c, 5, 12, 8, 3, "#d9732e"); px(c, 7, 12, 4, 2, "#f2c14e");
    px(c, 7, 1, 4, 8, "#8a8780"); px(c, 6, 0, 6, 2, "#6b6a64");
    px(c, 15, 13, 6, 5, "#8a5f35"); px(c, 16, 14, 4, 3, "#a47a52"); px(c, 14, 15, 2, 1, "#6b4a2b");
    px(c, 3, 17, 4, 3, "#5e5a54"); px(c, 2, 16, 6, 1, "#7f7a70");
  });
  // The consecrated forge: a dressed-stone hearth with a bronze lip, the god's tongs hung over a brighter fire, horns of
  // consecration at its back corners, a libation bowl at its foot.
  // (Dec 17) Birds in flight: small and dark, pale (with a dark edge to show on light ground), and cranes; wings up and down.
  const fb = (key: string, w: number, h: number, rows: string[], col: Record<string, string>) => canvasTex(scene, key, w, h, (c) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) px(c, x, y, 1, 1, col[ch]); })));
  fb("fb_dark0", 7, 4, ["d.....d", ".d...d.", "..ddd..", "...d..."], { d: "#2a2420" });
  fb("fb_dark1", 7, 4, ["...d...", "..ddd..", ".d...d.", "d.....d"], { d: "#2a2420" });
  fb("fb_pale0", 7, 4, ["o.....o", "po...op", ".ppppp.", "..opo.."], { p: "#f4f0e6", o: "#6a6458" });
  fb("fb_pale1", 7, 4, ["..opo..", ".ppppp.", "po...op", "o.....o"], { p: "#f4f0e6", o: "#6a6458" });
  fb("fb_crane0", 13, 6, ["g...........g", ".g.........g.", "..gg.....gg..", "....gwwwg....", "..........kk.", "............r"], { g: "#8a8a90", w: "#d8d8dc", k: "#2a2a2e", r: "#a83a2a" });
  fb("fb_crane1", 13, 6, ["......w......", "....gwwwg....", "..gg.....gg..", ".g.........g.", "g.........kk.", "............r"], { g: "#8a8a90", w: "#d8d8dc", k: "#2a2a2e", r: "#a83a2a" });
  // (Dec 17) Enclosures and the barn.
  canvasTex(scene, "pl_Gate", 16, 18, (c) => { // a field gate: two posts, three rails and a brace
    px(c, 0, 16, 16, 2, "rgba(0,0,0,0.2)"); px(c, 0, 3, 2, 14, "#6a4a2a"); px(c, 14, 3, 2, 14, "#6a4a2a"); px(c, 0, 2, 2, 1, "#8a6a40"); px(c, 14, 2, 2, 1, "#8a6a40");
    for (const y of [5, 9, 13]) { px(c, 2, y, 12, 2, "#9a7444"); px(c, 2, y, 12, 1, "#b88c58"); }
    pline(c, 2, 14, 13, 6, "#7a5a33"); px(c, 12, 8, 2, 2, "#4a4040"); });
  canvasTex(scene, "pl_FeedTrough", 18, 12, (c) => { // a wooden trough with hay
    px(c, 1, 10, 16, 2, "rgba(0,0,0,0.2)"); px(c, 1, 4, 16, 6, "#8a6436"); px(c, 1, 4, 16, 1, "#a87c48"); px(c, 2, 9, 2, 2, "#5a3e22"); px(c, 14, 9, 2, 2, "#5a3e22");
    px(c, 2, 2, 14, 3, "#c8b060"); px(c, 4, 1, 4, 1, "#d8c478"); px(c, 10, 1, 3, 1, "#b89c4a"); });
  canvasTex(scene, "pl_WaterTrough", 18, 12, (c) => { // a stone trough with water
    px(c, 1, 10, 16, 2, "rgba(0,0,0,0.2)"); px(c, 1, 3, 16, 7, "#9a948a"); px(c, 1, 3, 16, 1, "#bdb5a3"); px(c, 3, 4, 12, 3, "#3e6e8a"); px(c, 4, 4, 5, 1, "#7aaecc"); px(c, 1, 9, 16, 1, "#7a746a"); });
  canvasTex(scene, "pl_HorseBarn", 80, 62, (c) => { // timber walls, a thatched roof, a wide door with hay
    px(c, 2, 58, 76, 4, "rgba(0,0,0,0.25)");
    px(c, 4, 28, 72, 31, "#8a6436"); for (let x = 6; x < 76; x += 6) px(c, x, 28, 1, 31, "#6a4a2a"); px(c, 4, 28, 72, 2, "#a87c48"); px(c, 4, 57, 72, 2, "#5a3e22");
    // the roof: thatch in rows, stepping up to a ridge
    for (let i = 0; i < 7; i++) { const y = 26 - i * 4, x = 0 + i * 4, w = 80 - i * 8; px(c, x, y, w, 5, i % 2 ? "#b8963c" : "#c8a64a"); px(c, x, y + 4, w, 1, "#8a6a2a"); }
    px(c, 26, 0, 28, 3, "#a8863a"); px(c, 26, 0, 28, 1, "#d8b65a");
    // the door: wide, open, hay in the dark
    px(c, 28, 34, 24, 25, "#2a1e14"); px(c, 26, 32, 28, 2, "#6a4a2a"); px(c, 26, 34, 2, 25, "#6a4a2a"); px(c, 52, 34, 2, 25, "#6a4a2a");
    px(c, 30, 50, 20, 9, "#a8903a"); px(c, 32, 48, 8, 3, "#c8b060"); px(c, 42, 49, 6, 2, "#b89c4a");
    px(c, 10, 36, 8, 6, "#3a2a1a"); px(c, 10, 36, 8, 1, "#6a4a2a"); px(c, 62, 36, 8, 6, "#3a2a1a"); px(c, 62, 36, 8, 1, "#6a4a2a"); // little windows
  });
  // A household's hut (Dec 28, the farm village): wattle and daub on a stone socle, under stepped thatch.
  canvasTex(scene, "pl_Hut", 64, 56, (c) => {
    px(c, 2, 52, 60, 4, "rgba(0,0,0,0.25)");
    px(c, 6, 24, 52, 23, "#c9a46a"); px(c, 6, 24, 52, 2, "#ddb97e"); for (const [x, y, w] of [[10, 29, 9], [41, 28, 12], [14, 41, 8], [44, 42, 9], [20, 35, 3]] as [number, number, number][]) px(c, x, y, w, 1, "#b08a52");
    px(c, 6, 46, 52, 7, "#8a8478"); for (const [x, w] of [[7, 6], [15, 8], [41, 7], [50, 6]] as [number, number][]) px(c, x, 47, w, 2, "#a49e91"); px(c, 6, 52, 52, 1, "#6a6458");
    px(c, 6, 24, 2, 29, "#6a4a2a"); px(c, 56, 24, 2, 29, "#6a4a2a");
    px(c, 26, 32, 12, 21, "#2a1e14"); px(c, 24, 30, 16, 2, "#6a4a2a"); px(c, 24, 32, 2, 21, "#6a4a2a"); px(c, 38, 32, 2, 21, "#6a4a2a"); px(c, 24, 52, 16, 1, "#a49e91");
    for (const x of [12, 45]) { px(c, x, 32, 7, 6, "#3a2a1a"); px(c, x - 1, 38, 9, 1, "#6a4a2a"); px(c, x + 3, 32, 1, 6, "#6a4a2a"); }
    const rows: [number, number, number][] = [[22, 0, 64], [19, 4, 56], [16, 8, 48], [13, 12, 40], [10, 16, 32], [7, 20, 24], [4, 24, 16]];
    rows.forEach(([y, x, w], i) => { px(c, x, y, w, 5, i % 2 ? "#b8963c" : "#c8a64a"); px(c, x, y + 4, w, 1, "#8a6a2a"); px(c, x + 2, y + 1, 3, 1, "#d8b65a"); px(c, x + w - 6, y + 2, 3, 1, "#a8863a"); });
    px(c, 26, 1, 12, 3, "#a8863a"); px(c, 26, 1, 12, 1, "#d8b65a");
  });
  // What a household sets about its hut, by how content it is and by its trade (hamlet.ts).
  canvasTex(scene, "hd_pot", 8, 10, (c) => { px(c, 1, 5, 6, 5, "#b0603a"); px(c, 0, 4, 8, 2, "#c8784a"); px(c, 2, 9, 4, 1, "#8a4a2a"); px(c, 2, 0, 4, 4, "#5e9f5a"); px(c, 1, 1, 1, 2, "#4a8a3a"); px(c, 6, 1, 1, 2, "#4a8a3a"); px(c, 3, 0, 1, 1, "#e85f7a"); px(c, 5, 1, 1, 1, "#f2c14e"); });
  canvasTex(scene, "hd_bench", 14, 8, (c) => { px(c, 0, 7, 14, 1, "rgba(0,0,0,0.2)"); px(c, 0, 2, 14, 2, "#9a7444"); px(c, 0, 2, 14, 1, "#b88c58"); px(c, 1, 4, 2, 3, "#6a4a2a"); px(c, 11, 4, 2, 3, "#6a4a2a"); });
  canvasTex(scene, "hd_bed", 18, 7, (c) => {
    px(c, 0, 2, 18, 5, "#6a4a2a"); px(c, 0, 6, 18, 1, "#8a8478");
    for (const [x, col] of [[1, "#e85f7a"], [4, "#f2c14e"], [7, "#ece8de"], [10, "#d83a3a"], [13, "#e8a0c0"], [16, "#f2c14e"]] as [number, string][]) { px(c, x, 2, 1, 3, "#4a8a3a"); px(c, x, 1, 1, 1, col); px(c, x + 1, 3, 1, 1, "#5e9f5a"); }
  });
  canvasTex(scene, "hd_vine", 12, 18, (c) => {
    px(c, 1, 0, 1, 18, "#7a5a33"); px(c, 10, 0, 1, 18, "#7a5a33"); px(c, 0, 4, 12, 1, "#8a6a3a"); px(c, 0, 10, 12, 1, "#8a6a3a");
    for (const [x, y] of [[2, 2], [6, 1], [3, 7], [7, 6], [4, 12], [8, 11], [2, 15]] as [number, number][]) px(c, x, y, 3, 2, "#5e9f5a");
    for (const [x, y] of [[5, 4], [8, 8], [4, 9]] as [number, number][]) { px(c, x, y, 2, 2, "#6a3a7a"); px(c, x, y, 1, 1, "#8a5a9a"); }
  });
  canvasTex(scene, "hd_amph", 16, 14, (c) => { px(c, 0, 13, 16, 1, "rgba(0,0,0,0.2)"); for (const x of [0, 5, 10]) { px(c, x + 1, 4, 4, 8, "#b8683e"); px(c, x + 1, 4, 1, 8, "#d0804e"); px(c, x + 2, 1, 2, 3, "#a85a32"); px(c, x, 3, 1, 3, "#a85a32"); px(c, x + 5, 3, 1, 3, "#a85a32"); px(c, x + 2, 12, 2, 1, "#8a4a2a"); px(c, x + 1, 7, 4, 1, "#3a2a1a"); } });
  canvasTex(scene, "hd_fleece", 16, 12, (c) => { px(c, 0, 3, 16, 1, "#7a5a33"); px(c, 1, 3, 1, 9, "#6a4a2a"); px(c, 14, 3, 1, 9, "#6a4a2a"); px(c, 3, 1, 10, 7, "#ece4d2"); px(c, 3, 7, 10, 1, "#d4c8b0"); for (const [x, y] of [[4, 2], [7, 4], [10, 2], [5, 5], [11, 5]] as [number, number][]) px(c, x, y, 2, 1, "#d4c8b0"); });
  canvasTex(scene, "hd_tools", 12, 16, (c) => { pline(c, 2, 1, 4, 15, "#8a6436"); px(c, 0, 0, 4, 2, "#8a8780"); px(c, 5, 10, 7, 6, "#c8a050"); px(c, 5, 10, 7, 1, "#a88438"); px(c, 5, 13, 7, 1, "#a88438"); px(c, 6, 9, 5, 1, "#8a6a2a"); px(c, 7, 8, 2, 2, "#7aa04a"); });
  canvasTex(scene, "pl_Altar", 30, 22, (c) => { // a dressed stone altar, horned at the corners, a fire on it
    px(c, 1, 19, 28, 3, "rgba(0,0,0,0.25)"); px(c, 3, 9, 24, 11, "#bdb5a3"); px(c, 3, 9, 24, 2, "#d8d0bc"); px(c, 3, 19, 24, 1, "#8a8478"); for (const x of [9, 15, 21]) px(c, x, 11, 1, 8, "#a49c8a");
    px(c, 2, 7, 26, 2, "#d8d0bc"); px(c, 2, 5, 3, 2, "#d8d0bc"); px(c, 25, 5, 3, 2, "#d8d0bc"); px(c, 6, 14, 18, 1, "#c84a4a");
    px(c, 11, 2, 8, 5, "#e8742e"); px(c, 13, 0, 4, 4, "#f2a03a"); px(c, 14, 2, 2, 3, "#fff3c0"); px(c, 10, 6, 10, 1, "#5a4a3a"); });
  canvasTex(scene, "hd_yarn", 12, 10, (c) => { px(c, 0, 4, 12, 6, "#c8a050"); px(c, 0, 4, 12, 1, "#a88438"); px(c, 0, 7, 12, 1, "#a88438"); px(c, 2, 1, 4, 4, "#ece4d2"); px(c, 6, 0, 4, 4, "#b0412f"); px(c, 7, 1, 1, 1, "#d06a5a"); px(c, 3, 2, 1, 1, "#d4c8b0"); });
  canvasTex(scene, "hd_anvil", 14, 10, (c) => { px(c, 0, 9, 14, 1, "rgba(0,0,0,0.2)"); px(c, 3, 5, 8, 5, "#8a8478"); px(c, 1, 3, 12, 3, "#6b6a64"); px(c, 1, 3, 12, 1, "#8a8780"); px(c, 9, 0, 2, 3, "#8a6436"); px(c, 7, 0, 6, 2, "#4a4a4e"); });
  canvasTex(scene, "hd_censer", 8, 16, (c) => { px(c, 3, 6, 2, 9, "#8a6a3a"); px(c, 1, 15, 6, 1, "#6a4a2a"); px(c, 1, 4, 6, 3, "#c8a050"); px(c, 1, 4, 6, 1, "#e8c870"); px(c, 3, 1, 1, 2, "#d8d0c8"); px(c, 4, 0, 1, 2, "#e8e4dc"); });
  // (Dec 28) A hut built up into a house: whitewashed stone, a red dado, shutters, a deeper thatch with a neat ridge.
  canvasTex(scene, "pl_House", 64, 58, (c) => {
    px(c, 2, 54, 60, 4, "rgba(0,0,0,0.25)");
    px(c, 5, 24, 54, 25, "#ece6d6"); px(c, 5, 24, 54, 2, "#fffcf0"); px(c, 5, 42, 54, 6, "#a8442e"); px(c, 5, 42, 54, 1, "#c8604a");
    px(c, 5, 48, 54, 7, "#8a8478"); for (const [x, w] of [[6, 7], [15, 9], [40, 8], [50, 8]] as [number, number][]) px(c, x, 49, w, 2, "#a49e91"); px(c, 5, 54, 54, 1, "#6a6458");
    px(c, 26, 31, 12, 24, "#4a3020"); px(c, 27, 32, 10, 22, "#6a4428"); px(c, 31, 32, 1, 22, "#4a3020"); px(c, 35, 43, 1, 2, "#c8a050"); px(c, 24, 29, 16, 2, "#5a3e22"); px(c, 24, 54, 16, 1, "#bdb5a3");
    for (const x of [10, 45]) { px(c, x, 30, 9, 8, "#3a2a1a"); px(c, x - 3, 30, 3, 8, "#3a6a7a"); px(c, x + 9, 30, 3, 8, "#3a6a7a"); px(c, x - 1, 38, 11, 1, "#8a8478"); }
    const rows: [number, number, number][] = [[22, 0, 64], [19, 3, 58], [16, 6, 52], [13, 10, 44], [10, 14, 36], [7, 18, 28], [4, 22, 20]];
    rows.forEach(([y, x, w], i) => { px(c, x, y, w, 5, i % 2 ? "#a8863a" : "#b8963c"); px(c, x, y + 4, w, 1, "#7a5a22"); for (let k = x + 3; k < x + w - 2; k += 7) px(c, k, y + 1, 2, 1, "#d0ae52"); });
    px(c, 20, 1, 24, 3, "#8a6a2a"); px(c, 20, 1, 24, 1, "#c8a64a"); px(c, 20, 0, 3, 2, "#6a4a2a"); px(c, 41, 0, 3, 2, "#6a4a2a");
  });
  // (Dec 28) A hut built up into its household's workshop: a stone shop with an open front under a lean-to, and a chimney.
  canvasTex(scene, "pl_Workshop", 64, 58, (c) => {
    px(c, 2, 54, 60, 4, "rgba(0,0,0,0.25)");
    px(c, 4, 26, 56, 29, "#a49e91"); for (const [x, y, w] of [[6, 30, 10], [20, 28, 12], [40, 31, 9], [8, 40, 8], [46, 42, 10], [10, 49, 12], [42, 50, 10]] as [number, number, number][]) px(c, x, y, w, 2, "#bdb5a3"); px(c, 4, 54, 56, 1, "#6a6458");
    px(c, 14, 34, 30, 21, "#2a1e14"); px(c, 16, 44, 26, 3, "#7a5a33"); px(c, 18, 40, 3, 4, "#b8683e"); px(c, 24, 41, 4, 3, "#8a8780"); px(c, 32, 39, 2, 5, "#c8a050"); px(c, 37, 40, 3, 4, "#ece4d2");
    px(c, 10, 30, 38, 4, "#8a6436"); px(c, 10, 30, 38, 1, "#a87c48"); px(c, 12, 34, 2, 21, "#6a4a2a"); px(c, 44, 34, 2, 21, "#6a4a2a");
    const rows: [number, number, number][] = [[22, 0, 64], [18, 5, 54], [14, 10, 44], [10, 15, 34], [6, 20, 24]];
    rows.forEach(([y, x, w], i) => { px(c, x, y, w, 5, i % 2 ? "#b8963c" : "#c8a64a"); px(c, x, y + 4, w, 1, "#8a6a2a"); });
    px(c, 48, 2, 8, 22, "#8a8478"); px(c, 48, 2, 8, 2, "#5a5448"); px(c, 49, 0, 6, 2, "#2a2420"); px(c, 50, 4, 1, 18, "#a49e91");
  });
  canvasTex(scene, "pl_Paving", 16, 16, (c) => {
    px(c, 0, 0, 16, 16, "#6e6a62");
    for (const [x, y, w, h] of [[0, 0, 7, 5], [8, 0, 8, 4], [0, 6, 4, 5], [5, 6, 6, 4], [12, 5, 4, 6], [0, 12, 6, 4], [7, 11, 5, 5], [13, 12, 3, 4]] as [number, number, number, number][]) { px(c, x, y, w, h, "#9a948a"); px(c, x, y, w, 1, "#b4aea0"); px(c, x, y + h - 1, w, 1, "#86807a"); }
  });
  canvasTex(scene, "pl_Bench", 32, 12, (c) => { px(c, 1, 10, 30, 2, "rgba(0,0,0,0.2)"); px(c, 1, 3, 30, 3, "#9a7444"); px(c, 1, 3, 30, 1, "#b88c58"); px(c, 3, 6, 4, 5, "#8a8478"); px(c, 25, 6, 4, 5, "#8a8478"); px(c, 3, 6, 4, 1, "#a49e91"); px(c, 25, 6, 4, 1, "#a49e91"); });
  canvasTex(scene, "pl_FlowerBed", 32, 14, (c) => {
    px(c, 0, 5, 32, 9, "#6a4a2a"); px(c, 0, 12, 32, 2, "#8a8478"); px(c, 0, 5, 1, 9, "#8a8478"); px(c, 31, 5, 1, 9, "#8a8478");
    for (const [x, col] of [[2, "#e85f7a"], [6, "#f2c14e"], [10, "#ece8de"], [14, "#d83a3a"], [18, "#e8a0c0"], [22, "#f2c14e"], [26, "#e85f7a"], [29, "#ece8de"]] as [number, string][]) { px(c, x, 3, 1, 7, "#4a8a3a"); px(c, x + 1, 6, 1, 1, "#5e9f5a"); px(c, x - 1, 1, 3, 2, col); px(c, x, 1, 1, 1, "#f8f0d0"); }
  });
  canvasTex(scene, "pl_Herm", 12, 26, (c) => {
    px(c, 1, 23, 10, 3, "rgba(0,0,0,0.25)");
    px(c, 3, 8, 6, 16, "#bdb5a3"); px(c, 3, 8, 1, 16, "#d8d0bc"); px(c, 8, 8, 1, 16, "#9a948a"); px(c, 2, 8, 8, 2, "#a49e91");
    px(c, 3, 1, 6, 7, "#bdb5a3"); px(c, 4, 2, 4, 1, "#8a7a60"); px(c, 4, 4, 1, 1, "#4e4438"); px(c, 7, 4, 1, 1, "#4e4438"); px(c, 4, 5, 4, 3, "#9a8a6e"); px(c, 2, 23, 8, 1, "#8a8478");
  });
  canvasTex(scene, "pl_Granary", 48, 44, (c) => { // a mudbrick drum on a stone footing, a stepped thatch cap, a hatch and a ladder
    px(c, 2, 41, 44, 3, "rgba(0,0,0,0.25)"); px(c, 3, 34, 42, 8, "#8a8478"); px(c, 3, 34, 42, 1, "#a49e91"); px(c, 3, 41, 42, 1, "#6a6458");
    for (const [y, x, w] of [[16, 8, 32], [20, 6, 36], [24, 5, 38], [28, 5, 38], [31, 6, 36]] as [number, number, number][]) px(c, x, y, w, 4, "#b88a5a");
    for (const [x, y] of [[10, 18], [22, 22], [34, 19], [14, 27], [30, 29]] as [number, number][]) px(c, x, y, 5, 1, "#9a6e44"); px(c, 5, 16, 1, 18, "#9a6e44");
    for (const [y, x, w] of [[13, 6, 36], [10, 9, 30], [7, 13, 22], [4, 17, 14], [1, 21, 6]] as [number, number, number][]) { px(c, x, y, w, 4, "#c8a64a"); px(c, x, y + 3, w, 1, "#8a6a2a"); }
    px(c, 21, 19, 7, 6, "#2a1e14"); px(c, 20, 18, 9, 1, "#6a4a2a");
    for (const x of [22, 27]) px(c, x, 25, 1, 10, "#7a5a33"); for (const y of [27, 30, 33]) px(c, 22, y, 6, 1, "#7a5a33");
  });
  // (Dec 28, milestone 4) The town's buildings.
  canvasTex(scene, "pl_MarketStall", 32, 30, (c) => { // a trestle under a striped awning, wares on it
    px(c, 1, 27, 30, 3, "rgba(0,0,0,0.2)"); px(c, 2, 8, 2, 20, "#6a4a2a"); px(c, 28, 8, 2, 20, "#6a4a2a");
    px(c, 0, 2, 32, 7, "#b0412f"); for (let x = 0; x < 32; x += 8) px(c, x, 2, 4, 7, "#ece4d2"); px(c, 0, 8, 32, 1, "#7a2a1e"); for (let x = 1; x < 32; x += 4) px(c, x, 9, 2, 2, x % 8 < 4 ? "#ece4d2" : "#b0412f");
    px(c, 1, 18, 30, 3, "#9a7444"); px(c, 1, 18, 30, 1, "#b88c58"); px(c, 3, 21, 2, 6, "#7a5a33"); px(c, 27, 21, 2, 6, "#7a5a33");
    px(c, 4, 14, 4, 4, "#b8683e"); px(c, 5, 12, 2, 2, "#a85a32"); px(c, 10, 15, 6, 3, "#e8c050"); px(c, 11, 14, 4, 1, "#f2d878"); px(c, 18, 14, 5, 4, "#ece4d2"); px(c, 18, 16, 5, 1, "#3a6a7a"); px(c, 25, 15, 3, 3, "#7a3a6a");
  });
  canvasTex(scene, "pl_FountainHouse", 48, 42, (c) => { // a roofed fountain: pediment, two columns, spouts, a basin
    px(c, 1, 39, 46, 3, "rgba(0,0,0,0.25)");
    for (const [y, x, w] of [[2, 18, 12], [5, 12, 24], [8, 6, 36]] as [number, number, number][]) px(c, x, y, w, 3, "#c8604a"); px(c, 4, 11, 40, 3, "#ece6d6"); px(c, 4, 13, 40, 1, "#bdb5a3");
    px(c, 6, 14, 36, 18, "#5a6a6a"); px(c, 6, 14, 36, 2, "#4a5656");
    for (const x of [7, 37]) { px(c, x, 14, 4, 20, "#f4f0e6"); px(c, x, 14, 1, 20, "#fffcf4"); px(c, x - 1, 14, 6, 1, "#d8d0bc"); }
    for (const x of [16, 23, 30]) { px(c, x, 18, 3, 2, "#c8a050"); px(c, x + 1, 20, 1, 9, "#aed8ec"); }
    px(c, 5, 32, 38, 7, "#bdb5a3"); px(c, 5, 32, 38, 1, "#d8d0bc"); px(c, 7, 33, 34, 3, "#3e6e8a"); px(c, 9, 33, 8, 1, "#7aaecc"); px(c, 5, 38, 38, 1, "#8a8478");
  });
  canvasTex(scene, "pl_Stoa", 96, 44, (c) => { // a long colonnade: tiled roof, architrave, columns before a painted back wall
    px(c, 1, 41, 94, 3, "rgba(0,0,0,0.25)");
    px(c, 0, 4, 96, 6, "#b0503a"); for (let x = 2; x < 96; x += 6) px(c, x, 4, 2, 6, "#c8604a"); px(c, 0, 10, 96, 1, "#7a3a2a");
    px(c, 2, 11, 92, 4, "#ece6d6"); for (let x = 4; x < 92; x += 8) px(c, x, 12, 4, 2, "#3a6a7a"); px(c, 2, 14, 92, 1, "#bdb5a3");
    px(c, 4, 15, 88, 22, "#a8442e"); px(c, 4, 15, 88, 2, "#8a3424"); px(c, 4, 30, 88, 7, "#c8a46a");
    for (let x = 6; x < 92; x += 11) { px(c, x, 15, 5, 22, "#f4f0e6"); px(c, x, 15, 1, 22, "#fffcf4"); px(c, x + 4, 15, 1, 22, "#d8d0bc"); px(c, x - 1, 15, 7, 1, "#d8d0bc"); }
    px(c, 0, 37, 96, 4, "#bdb5a3"); px(c, 0, 37, 96, 1, "#d8d0bc"); px(c, 0, 40, 96, 1, "#8a8478");
  });
  canvasTex(scene, "pl_Temple", 64, 62, (c) => { // a god's house: stepped base, six columns, a painted pediment
    px(c, 1, 59, 62, 3, "rgba(0,0,0,0.25)");
    for (const [y, x, w] of [[0, 28, 8], [3, 22, 20], [6, 16, 32], [9, 10, 44], [12, 4, 56]] as [number, number, number][]) px(c, x, y, w, 3, "#ece6d6"); px(c, 20, 8, 24, 5, "#3a6a7a"); px(c, 28, 9, 8, 3, "#c8a050");
    px(c, 2, 15, 60, 4, "#f4f0e6"); px(c, 2, 17, 60, 1, "#c8604a"); px(c, 2, 19, 60, 1, "#bdb5a3");
    px(c, 8, 20, 48, 30, "#5a4a3a"); px(c, 26, 32, 12, 18, "#2a1e14"); px(c, 30, 35, 4, 8, "#c8a050");
    for (const x of [4, 13, 22, 37, 46, 55]) { px(c, x, 20, 5, 30, "#f4f0e6"); px(c, x, 20, 1, 30, "#fffcf4"); px(c, x + 4, 20, 1, 30, "#d8d0bc"); px(c, x - 1, 20, 7, 1, "#d8d0bc"); }
    for (const [y, x, w] of [[50, 2, 60], [53, 0, 64], [56, 0, 64]] as [number, number, number][]) { px(c, x, y, w, 3, "#d8d0bc"); px(c, x, y, w, 1, "#ece6d6"); }
  });
  // (Dec 29) Defenses: palisade stakes, a stone wall, a gate, a watchtower, a weapon rack.
  canvasTex(scene, "pl_Palisade", 16, 26, (c) => {
    px(c, 0, 23, 16, 3, "rgba(0,0,0,0.25)");
    for (const x of [0, 5, 10]) { px(c, x + 1, 4, 5, 20, "#8a6436"); px(c, x + 1, 4, 1, 20, "#a87c48"); px(c, x + 2, 2, 3, 2, "#8a6436"); px(c, x + 3, 0, 1, 2, "#7a5a33"); px(c, x + 5, 4, 1, 20, "#6a4a2a"); }
    px(c, 0, 10, 16, 2, "#5a3e22"); px(c, 0, 18, 16, 2, "#5a3e22");
  });
  canvasTex(scene, "pl_StoneWall", 16, 22, (c) => {
    px(c, 0, 19, 16, 3, "rgba(0,0,0,0.25)"); px(c, 0, 2, 16, 18, "#7e786e");
    for (const [x, y, w, h] of [[0, 2, 7, 5], [8, 2, 8, 4], [0, 8, 4, 5], [5, 7, 7, 5], [13, 7, 3, 6], [0, 14, 6, 5], [7, 13, 9, 6]] as [number, number, number, number][]) { px(c, x, y, w, h, "#a49e91"); px(c, x, y, w, 1, "#c4bcae"); px(c, x, y + h - 1, w, 1, "#8a8478"); }
    px(c, 0, 1, 16, 2, "#bdb5a3");
  });
  canvasTex(scene, "pl_TownGate", 16, 28, (c) => {
    px(c, 0, 25, 16, 3, "rgba(0,0,0,0.25)"); px(c, 0, 0, 16, 26, "#6a6458");
    px(c, 1, 3, 14, 23, "#6a4428"); px(c, 1, 3, 7, 23, "#7a5030"); for (const y of [8, 16, 22]) px(c, 1, y, 14, 1, "#4a3020"); px(c, 7, 3, 2, 23, "#3a2414");
    for (const [x, y] of [[3, 8], [12, 8], [3, 16], [12, 16]] as [number, number][]) px(c, x, y, 1, 1, "#c8a050"); px(c, 6, 13, 1, 2, "#c8a050"); px(c, 9, 13, 1, 2, "#c8a050");
    px(c, 0, 0, 16, 3, "#8a8478");
  });
  canvasTex(scene, "pl_Watchtower", 32, 60, (c) => {
    px(c, 1, 57, 30, 3, "rgba(0,0,0,0.25)"); px(c, 3, 46, 26, 12, "#8a8478"); px(c, 3, 46, 26, 1, "#a49e91");
    for (const x of [5, 24]) { px(c, x, 14, 3, 33, "#6a4a2a"); px(c, x, 14, 1, 33, "#8a6436"); }
    for (const y of [24, 36]) { px(c, 6, y, 21, 2, "#7a5a33"); } for (let i = 0; i < 9; i++) { px(c, 8 + i * 2, 25 + i, 2, 1, "#5a3e22"); px(c, 24 - i * 2, 25 + i, 2, 1, "#5a3e22"); }
    px(c, 1, 8, 30, 8, "#8a6436"); px(c, 1, 8, 30, 1, "#a87c48"); for (let x = 2; x < 30; x += 4) px(c, x, 9, 1, 6, "#6a4a2a");
    px(c, 0, 2, 32, 6, "#c8a64a"); px(c, 4, 0, 24, 2, "#b8963c"); px(c, 0, 7, 32, 1, "#8a6a2a");
  });
  canvasTex(scene, "pl_WeaponRack", 32, 26, (c) => {
    px(c, 1, 23, 30, 3, "rgba(0,0,0,0.2)"); px(c, 2, 8, 28, 3, "#8a6436"); px(c, 2, 19, 28, 3, "#8a6436"); px(c, 2, 8, 2, 15, "#6a4a2a"); px(c, 28, 8, 2, 15, "#6a4a2a");
    for (const x of [7, 12, 17]) { px(c, x, 2, 1, 21, "#8a6436"); px(c, x - 1, 0, 3, 3, "#b0b4b8"); px(c, x, 0, 1, 1, "#e0e4e8"); }
    px(c, 21, 10, 7, 9, "#b8863e"); px(c, 22, 11, 5, 7, "#c8a050"); px(c, 24, 13, 1, 3, "#8a6436");
  });
  canvasTex(scene, "hd_bales", 14, 10, (c) => { px(c, 0, 9, 14, 1, "rgba(0,0,0,0.2)"); px(c, 0, 3, 8, 6, "#c8b080"); px(c, 0, 5, 8, 1, "#8a6a3a"); px(c, 6, 1, 8, 8, "#a87c48"); px(c, 9, 1, 1, 8, "#6a4a2a"); px(c, 6, 4, 8, 1, "#6a4a2a"); });
  // (Dec 29) A cradle (a wicker basket on rockers), and a foundling's basket.
  canvasTex(scene, "kid_cradle", 20, 14, (c) => { px(c, 1, 12, 18, 2, "rgba(0,0,0,0.2)"); px(c, 2, 10, 16, 2, "#7a5a33"); px(c, 3, 4, 14, 7, "#c8a050"); for (const y of [5, 7, 9]) px(c, 3, y, 14, 1, "#a88438"); px(c, 5, 3, 10, 2, "#ece4d2"); px(c, 6, 2, 4, 2, "#e0b08a"); px(c, 11, 3, 4, 1, "#b0412f"); });
  canvasTex(scene, "kid_basket", 16, 10, (c) => { px(c, 1, 8, 14, 2, "rgba(0,0,0,0.2)"); px(c, 1, 3, 14, 6, "#c8a050"); for (const y of [4, 6]) px(c, 1, y, 14, 1, "#a88438"); px(c, 3, 1, 10, 3, "#ece4d2"); px(c, 5, 1, 3, 2, "#e0b08a"); px(c, 9, 2, 3, 1, "#d8d0c0"); });
  canvasTex(scene, "hd_broken", 10, 5, (c) => { px(c, 0, 3, 3, 2, "#b0603a"); px(c, 4, 2, 3, 3, "#9a5030"); px(c, 4, 2, 3, 1, "#b0603a"); px(c, 8, 3, 2, 2, "#b0603a"); });
  // The herm of Hermes (Dec 17): white marble, the bearded head on a square pillar, a garland at the neck.
  canvasTex(scene, "pl_HermesHerm", 14, 32, (c) => {
    px(c, 1, 29, 12, 3, "rgba(0,0,0,0.25)"); px(c, 2, 27, 10, 3, "#c8c2b4"); px(c, 2, 27, 10, 1, "#e4dfd2");
    px(c, 4, 10, 6, 17, "#ece8de"); px(c, 4, 10, 1, 17, "#fffcf4"); px(c, 9, 10, 1, 17, "#bdb7aa");
    px(c, 3, 14, 1, 3, "#d8d2c4"); px(c, 10, 14, 1, 3, "#d8d2c4"); // the stub arms
    px(c, 4, 2, 6, 7, "#f2eee4"); px(c, 4, 1, 6, 2, "#d8d2c4"); px(c, 5, 4, 1, 1, "#5a5448"); px(c, 8, 4, 1, 1, "#5a5448"); px(c, 4, 6, 6, 3, "#d8d2c4"); px(c, 5, 8, 4, 1, "#c8c2b4"); // face and beard
    px(c, 3, 9, 8, 1, "#4a8a3a"); px(c, 4, 10, 1, 1, "#c84a6a"); px(c, 8, 10, 1, 1, "#e8b030"); // the garland
  });
  canvasTex(scene, "pl_HolyForge", 24, 24, (c) => {
    px(c, 1, 22, 22, 2, "rgba(0,0,0,0.25)");
    px(c, 2, 10, 18, 12, "#bdb5a3"); px(c, 2, 10, 18, 2, "#d8d0bc"); px(c, 2, 21, 18, 1, "#8a8478"); for (const x of [7, 13]) px(c, x, 12, 1, 9, "#a49c8a");
    px(c, 4, 12, 14, 5, "#2a1d14"); px(c, 4, 12, 14, 1, "#c8a050"); px(c, 5, 13, 12, 4, "#e8742e"); px(c, 8, 13, 6, 2, "#f6d860"); px(c, 10, 13, 2, 1, "#fff4b0");
    px(c, 1, 6, 3, 4, "#d8d0bc"); px(c, 1, 5, 1, 2, "#d8d0bc"); px(c, 3, 5, 1, 2, "#d8d0bc"); px(c, 18, 6, 3, 4, "#d8d0bc"); px(c, 18, 5, 1, 2, "#d8d0bc"); px(c, 20, 5, 1, 2, "#d8d0bc"); // horns
    px(c, 9, 1, 1, 10, "#6b6a64"); px(c, 13, 1, 1, 10, "#6b6a64"); px(c, 9, 1, 5, 1, "#8a8780"); px(c, 8, 10, 2, 1, "#6b6a64"); px(c, 13, 10, 2, 1, "#6b6a64"); // tongs on their hook
    px(c, 16, 18, 6, 2, "#c8a050"); px(c, 17, 18, 4, 1, "#8a2a2a"); // a libation bowl
  });
  // A herm: a square pillar with a bearded head, at a crossroads; stones heaped at its foot.
  canvasTex(scene, "herm", 12, 26, (c) => {
    px(c, 1, 23, 10, 3, "rgba(0,0,0,0.25)");
    px(c, 3, 8, 6, 16, "#d8d0bc"); px(c, 3, 8, 1, 16, "#ece6d6"); px(c, 8, 8, 1, 16, "#b8b0a0"); px(c, 2, 8, 8, 2, "#c4bcaa");
    px(c, 3, 1, 6, 7, "#d8d0bc"); px(c, 4, 2, 4, 1, "#8a7a60"); px(c, 4, 4, 1, 1, "#5e5040"); px(c, 7, 4, 1, 1, "#5e5040"); px(c, 4, 5, 4, 3, "#a8987a");
    px(c, 1, 21, 4, 3, "#9a948a"); px(c, 7, 22, 4, 2, "#8a8780"); px(c, 4, 22, 3, 2, "#a49e91");
  });
  // A country shrine: a little altar under a roof on two columns, and a god's banner.
  canvasTex(scene, "wshrine", 34, 30, (c) => {
    px(c, 1, 27, 32, 3, "rgba(0,0,0,0.22)");
    px(c, 2, 24, 30, 4, "#bdb5a2"); px(c, 2, 24, 30, 1, "#d8d0bc");
    px(c, 5, 9, 3, 15, "#e6dfcd"); px(c, 26, 9, 3, 15, "#e6dfcd"); px(c, 5, 9, 1, 15, "#f4efe2"); px(c, 26, 9, 1, 15, "#f4efe2");
    px(c, 2, 6, 30, 3, "#d8d0bc"); px(c, 4, 3, 26, 3, "#c4703f"); px(c, 8, 1, 18, 2, "#a8653a"); px(c, 14, 0, 6, 1, "#a8653a");
    px(c, 12, 16, 10, 8, "#a49e91"); px(c, 12, 16, 10, 1, "#c4bcaa"); px(c, 15, 13, 4, 3, "#f2c14e"); px(c, 16, 11, 2, 2, "#fff3c0");
  });
  // A graveyard: grave stelai, a mound, and a little low wall.
  canvasTex(scene, "graves", 48, 30, (c) => {
    px(c, 0, 26, 48, 4, "rgba(0,0,0,0.2)");
    px(c, 26, 14, 20, 12, "#7a6a4e"); px(c, 28, 12, 16, 4, "#86765a"); px(c, 31, 10, 10, 3, "#8e7e62");
    for (const [x, h] of [[3, 14], [11, 11], [19, 15]] as [number, number][]) { px(c, x, 26 - h, 5, h, "#c4bcaa"); px(c, x, 26 - h, 5, 1, "#e0d8c6"); px(c, x + 1, 26 - h - 2, 3, 2, "#c4bcaa"); px(c, x + 1, 26 - h + 4, 3, 1, "#8a8270"); }
    px(c, 0, 26, 48, 2, "#8a8780"); for (let x = 0; x < 48; x += 6) px(c, x, 25, 4, 1, "#a49e91");
  });
  // A cleft of the dead (Demeter's champion: Persephone's word), and a fire-vent of a burning mountain (Hephaestus'):
  // the same split in the earth between two rocks, one breathing frost, the other breathing fire.
  const cleft = (key: string, P: { ground: string[]; rock: [string, string, string]; slit: string[]; bloom: boolean; dust: string }) => canvasTex(scene, key, 48, 32, (c) => {
    let sd = key.length * 977 + 13; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()), x = Math.round(24 + Math.cos(a) * d * 23), y = Math.round(24 + Math.sin(a) * d * 7); px(c, x, y, 1, 1, P.ground[Math.floor(r() * P.ground.length)]); }
    px(c, 4, 29, 40, 2, "rgba(0,0,0,0.25)");
    // the split: widest at its mouth, narrowing as it goes back into the hill, a band of shade at each lip
    for (let y = 12; y <= 28; y++) {
      const t = (y - 12) / 16, half = Math.round(1 + t * 5 + (y % 3 === 0 ? 1 : 0)), cx = 24 + (y % 4 < 2 ? 0 : 1);
      px(c, cx - half - 1, y, 2 * half + 2, 1, P.slit[P.slit.length - 1]);
      for (let k = 0; k < P.slit.length - 1; k++) { const w = Math.max(0, half - k * 2); if (w) px(c, cx - w, y, 2 * w, 1, P.slit[k]); }
    }
    // the rocks on either side
    const rock = (x: number, y: number, w: number, h: number, lean: number) => { /* a rough boulder: rounded at the top, broad at the foot, lit from the upper left */
      for (let j = 0; j < h; j++) {
        const t = j / h, inset = t < 0.4 ? Math.round(Math.pow(1 - t / 0.4, 1.6) * w * 0.38) : t > 0.88 ? 1 : 0, l = x + inset + (t < 0.4 ? lean : 0), wd = w - 2 * inset;
        px(c, l, y + j, wd, 1, P.rock[1]);
        px(c, l, y + j, Math.max(1, Math.round(wd * (t < 0.3 ? 0.6 : 0.3))), 1, P.rock[0]);
        px(c, l + wd - Math.max(1, Math.round(wd * 0.25)), y + j, Math.max(1, Math.round(wd * 0.25)), 1, P.rock[2]);
      }
      px(c, x + 1, y + h - 1, w - 2, 1, P.rock[2]); px(c, x + Math.round(w * 0.45), y + Math.round(h * 0.45), 2, 1, P.rock[2]); px(c, x + Math.round(w * 0.3), y + Math.round(h * 0.7), 3, 1, P.rock[2]);
    };
    rock(6, 9, 14, 20, 1); rock(29, 11, 13, 18, -1); rock(1, 21, 8, 8, 0); rock(39, 22, 7, 7, 0);
    if (P.bloom) for (const [x, y] of [[10, 22], [36, 25], [15, 27], [42, 18]] as [number, number][]) { // asphodel, the flower of the dead
      px(c, x, y - 5, 1, 5, "#7a8a5a"); px(c, x - 1, y - 7, 3, 1, "#f0ece0"); px(c, x, y - 8, 1, 3, "#f0ece0"); px(c, x, y - 7, 1, 1, "#c8a0a8");
    }
    for (const [x, y] of [[20, 29], [27, 30], [33, 28]] as [number, number][]) px(c, x, y, 2, 1, P.dust);
  });
  cleft("cleft_dead", { ground: ["#d8e4ec", "#c4d4de", "#eef4f8", "#a8b8c4"], rock: ["#8a8890", "#6c6a72", "#48464e"], slit: ["#050308", "#0e0a14", "#1c1826", "#2e2a38"], bloom: true, dust: "#e8e0d0" });
  cleft("firevent", { ground: ["#4a3a30", "#3a2c24", "#d8c040", "#5a4636"], rock: ["#5a4a42", "#3a2e2a", "#241c1a"], slit: ["#fff0a0", "#ffc040", "#e86020", "#8a2010"], bloom: false, dust: "#d8c040" });
  // A ripple on water: three frames, a ring of pixels spreading.
  if (!scene.textures.exists("ripple")) {
    const t = scene.textures.createCanvas("ripple", 42, 8)!, c = t.getContext();
    for (let f = 0; f < 3; f++) ring(c, f * 14 + 7, 4, 2 + f * 2.2, 1 + f * 1.2, "#e8f4ff");
    for (let f = 0; f < 3; f++) t.add(f, 0, f * 14, 0, 14, 8);
    t.refresh();
  }
  // ---- landmarks
  const sh = (c: Ctx, x: number, y: number, w: number) => px(c, x, y, w, 3, "rgba(0,0,0,0.22)");
  canvasTex(scene, "bigoak", 48, 56, (c) => {
    sh(c, 8, 52, 32); px(c, 20, 30, 9, 24, "#5e4026"); px(c, 20, 30, 2, 24, "#7a5a33"); px(c, 16, 50, 6, 4, "#5e4026"); px(c, 27, 50, 7, 4, "#5e4026");
    px(c, 14, 30, 6, 2, "#5e4026"); px(c, 29, 28, 6, 2, "#5e4026"); // the first boughs
    leafy(c, [[12, 24, 10], [36, 24, 10], [24, 20, 15], [20, 11, 10], [31, 13, 9]], "#35602e", "#46763a", "#5a8a48", 0x0a4);
    px(c, 18, 34, 2, 6, "#e9e1cf"); px(c, 29, 32, 2, 5, "#c94c4c"); // ribbons
  });
  canvasTex(scene, "beetree", 28, 40, (c) => {
    sh(c, 4, 37, 20); px(c, 9, 14, 10, 24, "#6b4a2b"); px(c, 9, 14, 2, 24, "#8a6038"); px(c, 12, 22, 4, 6, "#1f1408");
    leafy(c, [[14, 11, 11], [9, 9, 6], [19, 8, 6]], "#3f6b34", "#4f7f40", "#5f9050", 0xbee);
    for (const [x, y] of [[17, 24], [19, 21], [16, 29], [21, 27]]) px(c, x, y, 1, 1, "#f2c14e");
  });
  canvasTex(scene, "den", 28, 18, (c) => {
    sh(c, 2, 15, 24); px(c, 2, 4, 24, 12, "#8a8780"); px(c, 4, 2, 18, 4, "#a49e91"); px(c, 2, 4, 3, 3, "#a49e91");
    disc(c, 14, 13, 7, 6, "#140c06", "top"); px(c, 7, 13, 14, 3, "#140c06");
  });
  canvasTex(scene, "lmbones", 22, 12, (c) => {
    for (let i = 0; i < 5; i++) { px(c, 4 + i * 3, 3, 1, 7, "#e9e1cf"); } px(c, 3, 6, 15, 1, "#d8d0bc");
    px(c, 17, 6, 4, 4, "#e9e1cf"); px(c, 18, 7, 1, 1, "#1f1408"); px(c, 20, 7, 1, 1, "#1f1408"); px(c, 0, 9, 4, 1, "#d8d0bc");
  });
  canvasTex(scene, "log", 64, 22, (c) => {
    sh(c, 4, 19, 56); px(c, 6, 6, 50, 12, "#6b4a2b"); px(c, 6, 6, 50, 2, "#8a6038"); px(c, 6, 16, 50, 2, "#4a3220");
    disc(c, 57, 12, 5, 7, "#8a6038"); disc(c, 57, 12, 3.5, 5.5, "#c9a26a"); ring(c, 57, 12, 2, 3, "#a8804a"); px(c, 56, 11, 2, 2, "#8a6038"); // the cut end, its rings
    for (const x of [2, 0, 4]) px(c, x, 3 + x * 2, 6, 2, "#5e4026"); px(c, 20, 4, 6, 3, "#5e7a3a"); px(c, 38, 15, 5, 3, "#c4a070"); px(c, 30, 5, 3, 2, "#d8c890");
  });
  canvasTex(scene, "stele", 8, 18, (c) => { sh(c, 0, 15, 8); px(c, 1, 2, 6, 14, "#c4bcaa"); px(c, 2, 0, 4, 2, "#c4bcaa"); px(c, 1, 2, 1, 14, "#e0d8c6"); for (let y = 5; y < 13; y += 2) px(c, 2, y, 4, 1, "#8a8270"); });
  canvasTex(scene, "pressruin", 40, 28, (c) => {
    sh(c, 2, 25, 36); px(c, 2, 12, 36, 14, "#a49e91"); px(c, 2, 12, 36, 2, "#c4bcaa"); px(c, 12, 14, 14, 12, "#5e5a54");
    px(c, 4, 4, 3, 9, "#a49e91"); px(c, 30, 6, 3, 7, "#a49e91"); px(c, 6, 18, 6, 6, "#c4bcaa"); px(c, 28, 20, 8, 4, "#8a8780");
    disc(c, 19, 21, 5, 5, "#bdb5a2"); px(c, 16, 17, 4, 1, "#d4ccba"); px(c, 18, 20, 2, 2, "#5e5a54");
  });
  canvasTex(scene, "boat", 36, 14, (c) => { sh(c, 2, 11, 32); px(c, 4, 4, 28, 7, "#6b4a2b"); px(c, 2, 3, 32, 2, "#8a6038"); px(c, 6, 5, 24, 3, "#3a2a1a"); px(c, 14, 0, 1, 5, "#8a6038"); px(c, 20, 9, 12, 2, "rgba(60,90,110,0.6)"); });
  canvasTex(scene, "wreck", 56, 30, (c) => {
    sh(c, 2, 27, 52); px(c, 6, 14, 44, 12, "#5e4026"); px(c, 6, 14, 44, 2, "#7a5a33");
    for (let i = 0; i < 6; i++) px(c, 8 + i * 7, 4 + (i % 2) * 3, 3, 12, "#6b4a2b"); px(c, 28, 0, 2, 16, "#7a5a33"); px(c, 20, 18, 8, 6, "#2a1d14"); px(c, 40, 20, 6, 5, "#c4703f");
  });
  canvasTex(scene, "nest", 18, 10, (c) => { px(c, 1, 4, 16, 5, "#7a5a33"); for (let x = 0; x < 18; x += 3) px(c, x, 3 + (x % 2), 4, 1, "#9c7445"); px(c, 6, 3, 3, 2, "#e9e1cf"); px(c, 10, 3, 3, 2, "#d8d0bc"); });
  canvasTex(scene, "palm", 24, 40, (c) => {
    sh(c, 6, 37, 12); for (let y = 12; y < 38; y++) px(c, 11 + Math.round(Math.sin(y / 8) * 2), y, 3, 1, y % 3 ? "#8a6038" : "#6b4a2b");
    for (const [dx, dy] of [[-10, 4], [10, 4], [-8, -3], [8, -3], [0, -6]] as [number, number][]) { pcurve(c, 12, 12, 12 + dx / 2, 6 + dy, 12 + dx, 12 + dy, "#3f6b34", 2); pcurve(c, 12, 11, 12 + dx / 2, 5 + dy, 12 + dx, 11 + dy, "#5a8a48", 1); }
    px(c, 10, 12, 5, 3, "#8a5a2c");
  });
  canvasTex(scene, "cairn", 22, 24, (c) => {
    sh(c, 1, 21, 20); for (const [x, y, w] of [[2, 16, 18], [4, 11, 14], [6, 7, 10], [8, 3, 6]] as [number, number, number][]) { px(c, x, y, w, 5, "#a49e91"); px(c, x, y, w, 1, "#c4bcaa"); }
    px(c, 9, 0, 4, 3, "#8a8780"); px(c, 14, 18, 3, 2, "#c94c4c"); px(c, 4, 19, 3, 2, "#f2c14e");
  });
  canvasTex(scene, "mound", 64, 30, (c) => {
    sh(c, 4, 26, 56); disc(c, 32, 26, 30, 20, "#5e7a3a", "top");
    disc(c, 28, 24, 20, 13, "#6f8a4a", "top"); for (const [x, y] of [[14, 20], [40, 14], [24, 12], [48, 22]]) px(c, x, y, 2, 1, "#56703a");
    px(c, 28, 16, 8, 10, "#8a8780"); px(c, 29, 18, 6, 8, "#2a1d14");
  });
  canvasTex(scene, "spears", 18, 22, (c) => {
    for (const [x, lean] of [[3, 2], [9, -1], [14, 1]] as [number, number][]) { for (let y = 2; y < 20; y++) px(c, x + Math.round((lean * (20 - y)) / 20), y, 1, 1, "#7a5a33"); px(c, x + lean - 1, 0, 3, 3, "#8a7058"); }
    px(c, 4, 18, 8, 3, "#8a8780"); px(c, 6, 17, 4, 2, "#a49e91");
  });
  canvasTex(scene, "tower", 40, 64, (c) => {
    sh(c, 2, 61, 36); px(c, 6, 14, 28, 48, "#a49e91"); px(c, 6, 14, 3, 48, "#c4bcaa"); px(c, 31, 14, 3, 48, "#8a8780");
    for (let y = 18; y < 62; y += 6) for (let x = 6 + ((y / 6) % 2) * 4; x < 34; x += 8) px(c, x, y, 1, 4, "#8a8780");
    for (let y = 16; y < 62; y += 6) px(c, 6, y, 28, 1, "#8a8780");
    px(c, 6, 8, 6, 6, "#a49e91"); px(c, 16, 10, 6, 4, "#a49e91"); px(c, 28, 6, 6, 8, "#a49e91"); // broken crown
    px(c, 16, 48, 8, 14, "#2a1d14"); px(c, 16, 26, 4, 6, "#2a1d14"); px(c, 36, 56, 4, 4, "#a49e91"); px(c, 0, 58, 5, 4, "#a49e91");
  });
  // On a citadel's roofs: a reed mat of figs set out to dry, and a ladder leaned against the front wall.
  canvasTex(scene, "figmat", 16, 10, (c) => {
    px(c, 1, 2, 14, 7, "#c8a868"); for (let x = 1; x < 15; x += 2) px(c, x, 2, 1, 7, "#b0904e"); px(c, 1, 8, 14, 1, "#8a7040");
    for (const [x, y] of [[3, 3], [6, 4], [9, 3], [12, 5], [4, 6], [8, 6], [11, 7], [13, 3]] as [number, number][]) { px(c, x, y, 2, 2, "#6a3a5a"); px(c, x, y, 1, 1, "#8a5a7a"); }
  });
  canvasTex(scene, "roofladder", 10, 30, (c) => {
    px(c, 1, 0, 2, 30, "#8a6a42"); px(c, 7, 0, 2, 30, "#8a6a42"); px(c, 1, 0, 1, 30, "#a8865a"); px(c, 7, 0, 1, 30, "#a8865a");
    for (let y = 3; y < 30; y += 5) px(c, 3, y, 4, 1, "#7a5a36");
    px(c, 0, 28, 10, 2, "rgba(0,0,0,0.2)");
  });
  // A feast hall: a long tiled roof on wooden posts, open along its front; inside, the long table set with bread and
  // cups, benches, an amphora, and garlands swagged from the beam.
  canvasTex(scene, "lm_hall", 160, 76, (c) => {
    px(c, 4, 70, 152, 5, "rgba(0,0,0,0.22)");
    px(c, 8, 26, 144, 46, "#3a2a1e"); px(c, 8, 26, 144, 6, "#2a1e16"); // the shadowed inside, its back wall
    for (let x = 10; x < 150; x += 12) px(c, x, 34, 1, 34, "#4a3628"); // the back wall's planks
    px(c, 18, 52, 124, 6, "#8a6a44"); px(c, 18, 52, 124, 1, "#a8845a"); px(c, 22, 58, 2, 10, "#5a4430"); px(c, 136, 58, 2, 10, "#5a4430"); px(c, 79, 58, 2, 10, "#5a4430"); // the long table
    for (let x = 26; x < 136; x += 14) { px(c, x, 49, 5, 3, "#d8a860"); px(c, x + 1, 48, 3, 1, "#e8c078"); px(c, x + 8, 48, 2, 4, "#b8a888"); } // loaves and cups
    px(c, 66, 44, 6, 8, "#b86a3a"); px(c, 67, 42, 4, 2, "#b86a3a"); px(c, 66, 46, 6, 1, "#1a1210"); // the wine krater
    px(c, 16, 62, 128, 3, "#6a5038"); px(c, 16, 62, 128, 1, "#8a6a48"); // a bench
    px(c, 142, 52, 8, 14, "#a85a30"); px(c, 143, 49, 6, 3, "#a85a30"); px(c, 144, 54, 4, 1, "#d88a50"); // an amphora in the corner
    for (const x of [8, 40, 72, 104, 136]) { px(c, x, 24, 8, 48, "#7a5a3a"); px(c, x, 24, 2, 48, "#9a7a52"); px(c, x + 7, 24, 1, 48, "#5a4028"); px(c, x - 1, 68, 10, 4, "#8a8476"); } // the posts on their stone footings
    px(c, 2, 22, 156, 4, "#5a4028"); px(c, 2, 22, 156, 1, "#7a5a3a"); // the beam
    for (let i = 0; i < 4; i++) { const x0 = 16 + i * 32; for (let k = 0; k < 24; k++) { const y = 27 + Math.round(Math.sin((k / 23) * Math.PI) * 6); px(c, x0 + k, y, 1, 2, "#4a7a34"); if (k % 6 === 3) px(c, x0 + k, y + 1, 2, 2, k % 12 === 3 ? "#e8d050" : "#d86a8a"); } } // garlands
    for (let r = 0; r < 6; r++) { const y = 2 + r * 4, inset = 10 - r * 2; px(c, inset, y, 160 - inset * 2, 4, r % 2 ? "#b05a34" : "#c06a3e"); for (let x = inset + (r % 2) * 4; x < 160 - inset; x += 8) px(c, x, y, 1, 4, "#8a3e24"); px(c, inset, y + 3, 160 - inset * 2, 1, "#8a3e24"); } // the tiled roof
    px(c, 70, 0, 20, 3, "#8a3e24"); px(c, 74, 0, 4, 2, "#d8d0c0"); // the ridge, and smoke-hole
  });
  // A barn: stone walls, a high thatched roof, wide doors half open on the dark and the hay.
  canvasTex(scene, "lm_barn", 80, 64, (c) => {
    px(c, 3, 59, 74, 4, "rgba(0,0,0,0.22)");
    px(c, 6, 28, 68, 32, "#a8a090"); for (let y = 30; y < 60; y += 5) for (let x = 6 + ((y / 5) % 2) * 5; x < 74; x += 10) { px(c, x, y, 9, 4, "#b8b0a0"); px(c, x, y + 4, 9, 1, "#8a8478"); }
    px(c, 26, 34, 28, 26, "#2a1e16"); px(c, 28, 44, 20, 16, "#d8b860"); px(c, 30, 42, 14, 3, "#e8c870"); px(c, 34, 40, 8, 2, "#c8a850"); // the dark inside, the hay
    px(c, 22, 34, 6, 26, "#7a5a3a"); px(c, 22, 34, 1, 26, "#9a7a52"); px(c, 52, 34, 6, 26, "#7a5a3a"); for (const y of [40, 52]) { px(c, 22, y, 6, 1, "#5a4028"); px(c, 52, y, 6, 1, "#5a4028"); } // the doors
    for (let r = 0; r < 7; r++) { const y = 2 + r * 4, inset = 18 - r * 3; px(c, inset, y, 80 - inset * 2, 4, r % 2 ? "#c8a858" : "#b89848"); for (let x = inset + 2; x < 80 - inset; x += 5) px(c, x, y + 3, 1, 1, "#8a7034"); } // thatch
    px(c, 2, 28, 76, 2, "#8a7034");
    px(c, 62, 50, 10, 9, "#d8b860"); px(c, 62, 50, 10, 1, "#e8c870"); px(c, 64, 53, 6, 1, "#b89848"); // a bale by the wall
  });
  canvasTex(scene, "columns", 26, 46, (c) => {
    sh(c, 1, 43, 24); for (const [x, h] of [[2, 40], [15, 30]] as [number, number][]) { px(c, x, 44 - h, 8, h, "#e6dfcd"); px(c, x, 44 - h, 2, h, "#f4efe2"); px(c, x + 3, 44 - h, 1, h, "#c4bcaa"); px(c, x - 1, 44 - h - 2, 10, 3, "#d8d0bc"); }
    px(c, 12, 41, 12, 4, "#d8d0bc");
  });
  canvasTex(scene, "statue", 18, 40, (c) => {
    sh(c, 1, 37, 16); px(c, 2, 30, 14, 8, "#c4bcaa"); px(c, 2, 30, 14, 1, "#e0d8c6");
    px(c, 6, 6, 6, 24, "#e6dfcd"); px(c, 7, 1, 4, 5, "#e6dfcd"); px(c, 4, 10, 2, 12, "#e6dfcd"); px(c, 12, 8, 2, 10, "#e6dfcd"); px(c, 13, 4, 1, 6, "#e6dfcd");
    px(c, 7, 22, 2, 8, "#c4bcaa"); px(c, 10, 22, 2, 8, "#c4bcaa"); px(c, 8, 2, 1, 1, "#8a8270"); px(c, 10, 2, 1, 1, "#8a8270");
  });
  // The sundial: a dressed stone disc on a low plinth, a bronze gnomon, and its shadow in 14 frames (dawn west, noon
  // north, sunset east; 13 at night, no shadow).
  const sd = canvasTex(scene, "pl_Sundial", 20 * 14, 18, (c) => {
    for (let f = 0; f < 14; f++) {
      const o = f * 20;
      px(c, o + 2, 15, 16, 3, "rgba(0,0,0,0.25)"); px(c, o + 4, 11, 12, 5, "#8d877b"); px(c, o + 4, 15, 12, 1, "#6c675e"); // plinth
      disc(c, o + 10, 8, 8, 5, "#c4bdae"); disc(c, o + 10, 8, 7, 4, "#d8d2c2"); // the dial face
      for (const [dx, dy] of [[-6, 0], [-4, -3], [0, -4], [4, -3], [6, 0]] as [number, number][]) px(c, o + 10 + dx, 8 + dy, 1, 1, "#8a8270"); // hour marks
      if (f < 13) { const ang = Math.PI * (1 - f / 12); pline(c, o + 10, 8, o + 10 + Math.round(Math.cos(ang) * 6), 8 - Math.round(Math.sin(ang) * 3.6), "#6a6458"); }
      px(c, o + 9, 2, 2, 7, "#1a1418"); px(c, o + 9, 2, 1, 5, "#4a4450"); px(c, o + 10, 1, 1, 1, "#2a2428"); // the gnomon, black obsidian
    }
  });
  for (let f = 0; f < 14; f++) sd.add(f, 0, f * 20, 0, 20, 18);
  canvasTex(scene, "pl_Campfire", 18, 16, (c) => {
    px(c, 1, 13, 16, 3, "rgba(0,0,0,0.25)");
    for (const [x, y] of [[1, 11], [4, 13], [9, 14], [13, 12], [15, 9], [2, 8]] as [number, number][]) { px(c, x, y, 3, 2, "#8a8780"); px(c, x, y, 3, 1, "#a49e91"); }
    px(c, 5, 10, 8, 2, "#6b4a2b"); px(c, 6, 9, 6, 1, "#5e4026");
    px(c, 6, 4, 6, 6, "#e0702a"); px(c, 7, 2, 4, 5, "#f2a03a"); px(c, 8, 1, 2, 4, "#f2d06a"); px(c, 8, 6, 2, 3, "#fff3c0");
  });
  canvasTex(scene, "pl_Boat", 30, 14, (c) => {
    px(c, 3, 3, 24, 8, "#7a5a33"); px(c, 1, 2, 28, 2, "#9c7445"); px(c, 1, 2, 28, 1, "#b88d58"); px(c, 5, 4, 20, 5, "#4a3220");
    px(c, 2, 10, 26, 2, "#5e4026"); px(c, 13, 4, 4, 5, "#7a5a33"); px(c, 0, 8, 6, 1, "#c4a070"); px(c, 24, 8, 6, 1, "#c4a070");
  });
  // (Dec 29, George) The sailing ship: a long black hull with the bow raised and an eye painted on it, a mast amidships
  // and a square linen sail on its yard. Drawn as hull and rig apart too, so the rig can stand behind those aboard.
  const sbHull = (c: Ctx, oy: number) => {
    px(c, 2, oy + 8, 52, 3, "rgba(0,0,0,0.22)");
    px(c, 6, oy + 3, 44, 6, "#2e2620"); px(c, 4, oy + 2, 48, 2, "#5a4630"); px(c, 4, oy + 2, 48, 1, "#7a6040"); // the pitched hull and its rail
    px(c, 8, oy + 4, 40, 2, "#4a3a2a"); for (let x = 10; x < 47; x += 6) px(c, x, oy + 4, 1, 2, "#6b5238"); // the deck, the thwarts
    px(c, 3, oy + 3, 3, 4, "#2e2620"); px(c, 2, oy + 1, 2, 3, "#2e2620"); px(c, 1, oy, 2, 2, "#3a3028"); // the stern, curling up
    px(c, 50, oy + 3, 3, 5, "#2e2620"); px(c, 52, oy - 2, 2, 6, "#2e2620"); px(c, 53, oy - 4, 2, 3, "#3a3028"); // the bow post
    px(c, 48, oy + 5, 3, 2, "#e8e0d0"); px(c, 49, oy + 5, 1, 2, "#1a1410"); // the painted eye
    px(c, 7, oy + 9, 42, 1, "#1e1814"); px(c, 50, oy + 8, 4, 1, "#3a3028"); // keel and ram
  };
  const sbRig = (c: Ctx, oy: number) => {
    px(c, 27, oy, 2, 25, "#8a6038"); px(c, 27, oy, 1, 25, "#a07448"); // the mast
    px(c, 12, oy + 2, 32, 2, "#6b4a2b"); // the yard
    px(c, 13, oy + 4, 30, 17, "#e8dcc0"); px(c, 13, oy + 4, 30, 1, "#f4ecd8");
    for (const x of [18, 23, 33, 38]) px(c, x, oy + 4, 1, 17, "#d2c4a4"); // the brails
    px(c, 13, oy + 11, 30, 1, "#cbbc9c"); px(c, 13, oy + 20, 30, 1, "#b8a888");
    px(c, 24, oy + 9, 8, 6, "#b8483a"); px(c, 26, oy + 11, 4, 2, "#e8dcc0"); // a red device on the sail
    px(c, 12, oy + 4, 1, 18, "#8a7a5a"); px(c, 43, oy + 4, 1, 18, "#8a7a5a"); // the sheets
  };
  // (Dec 29, George) Kelp, seen from above at the surface: a holdfast and fronds streaming one of eight ways (with the
  // current), in two sways each. Frame = direction × 2 + sway; direction 0 is east, going round clockwise.
  {
    const FW = 24, kt = scene.textures.createCanvas("kelp", FW * 16, FW)!, c = kt.getContext();
    for (let d = 0; d < 8; d++) for (let ph = 0; ph < 2; ph++) {
      const ox = (d * 2 + ph) * FW, a = (d * Math.PI) / 4, ux = Math.cos(a), uy = Math.sin(a), qx = -uy, qy = ux, cx = ox + 12 - ux * 5, cy = 12 - uy * 5;
      [-3, 0, 3].forEach((side, f) => {
        const L = 10 + ((f * 3 + d) % 3);
        for (let s = 0; s <= L; s++) {
          const w = side * (1 - s / (L * 1.6)) + Math.sin(s * 0.7 + f * 2 + ph * Math.PI) * 1.2 * (s / L);
          const x = Math.round(cx + ux * s + qx * w), y = Math.round(cy + uy * s + qy * w);
          px(c, x, y, 2, 1, s % 4 === 3 ? "#a08a3a" : f === 1 ? "#5e7026" : "#6e8230");
          if (s % 3 === 0) px(c, x, y + 1, 1, 1, "#4a5a1e");
        }
      });
      px(c, Math.round(cx) - 1, Math.round(cy) - 1, 3, 3, "#3a4a1a"); px(c, Math.round(cx), Math.round(cy) - 1, 1, 1, "#6e8230");
    }
    for (let f = 0; f < 16; f++) kt.add(f, 0, f * FW, 0, FW, FW);
    kt.refresh();
  }
  canvasTex(scene, "pl_SailBoat", 56, 40, (c) => { sbRig(c, 2); sbHull(c, 28); });
  canvasTex(scene, "sb_hull", 56, 16, (c) => sbHull(c, 4));
  canvasTex(scene, "sb_rig", 56, 28, (c) => sbRig(c, 1));
  // (Dec 29, George: a boat's condition shown in three looks, like a tool's wear) _1 battered and patched, _2 badly
  // holed (and the sail torn). Drawn over a copy of each boat picture; hull marks at the hull's own rows.
  {
    const hullMarks = (c: Ctx, x0: number, x1: number, y0: number, lv: number) => {
      const w = x1 - x0;
      px(c, x0 + Math.round(w * 0.2), y0 + 2, 4, 2, "#a8865a"); px(c, x0 + Math.round(w * 0.62), y0 + 3, 3, 2, "#a8865a"); // patches
      px(c, x0 + Math.round(w * 0.4), y0 + 1, 1, 3, "#1a120c"); px(c, x0 + Math.round(w * 0.4) + 1, y0 + 3, 2, 1, "#1a120c"); // a crack
      if (lv < 2) return;
      c.clearRect(x0 + Math.round(w * 0.3), y0 - 1, 3, 2); c.clearRect(x0 + Math.round(w * 0.75), y0 - 1, 2, 2); // the rail broken through
      px(c, x0 + Math.round(w * 0.12), y0 + 1, 2, 4, "#120c08"); px(c, x0 + Math.round(w * 0.82), y0 + 2, 2, 3, "#120c08"); // holes
      px(c, x0 + 3, y0 + 2, w - 6, 1, "rgba(70,120,150,0.55)"); // water shipped inside
      px(c, x0 + Math.round(w * 0.55), y0 + 1, 1, 4, "#1a120c");
    };
    const sailMarks = (c: Ctx, oy: number, lv: number) => {
      px(c, 33, oy + 7, 5, 4, "#d4c4a0"); px(c, 33, oy + 7, 5, 1, "#c0b088"); // a patch
      if (lv < 2) return;
      c.clearRect(16, oy + 13, 4, 6); c.clearRect(18, oy + 10, 2, 3); c.clearRect(37, oy + 15, 5, 5); // torn
      px(c, 16, oy + 19, 2, 4, "#e8dcc0"); px(c, 39, oy + 20, 2, 3, "#e8dcc0"); // hanging strips
    };
    const wearCopy = (key: string, marks: (c: Ctx, lv: number) => void) => {
      const src = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
      for (const lv of [1, 2]) canvasTex(scene, `${key}_${lv}`, src.width, src.height, (c) => { c.drawImage(src, 0, 0); marks(c, lv); });
    };
    wearCopy("pl_Boat", (c, lv) => hullMarks(c, 3, 27, 4, lv));
    wearCopy("sb_hull", (c, lv) => hullMarks(c, 6, 50, 7, lv));
    wearCopy("sb_rig", (c, lv) => sailMarks(c, 1, lv));
    wearCopy("pl_SailBoat", (c, lv) => { sailMarks(c, 2, lv); hullMarks(c, 6, 50, 31, lv); });
  }
  // (Dec 29) The sea's hazards and its other sailors.
  { // a reef: black rocks just breaking the surface, foam about them (two frames)
    const t = scene.textures.createCanvas("reef", 36 * 2, 22)!, c = t.getContext();
    for (let f = 0; f < 2; f++) {
      const o = f * 36;
      for (const [x, y, w, h] of [[6, 9, 9, 6], [14, 6, 8, 8], [21, 10, 9, 5], [11, 13, 6, 4]] as number[][]) { px(c, o + x, y, w, h, "#3e3c3a"); px(c, o + x + 1, y, w - 2, 1, "#6a6864"); px(c, o + x, y + h - 1, w, 1, "#2a2826"); }
      px(c, o + 16, 7, 2, 1, "#8a8884");
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + f * 0.17, x = Math.round(18 + Math.cos(a) * (14 + (i % 3))), y = Math.round(11 + Math.sin(a) * (8 + ((i + f) % 2))); px(c, o + x, y, i % 2 ? 2 : 1, 1, "rgba(240,246,250,0.85)"); }
    }
    t.add(0, 0, 0, 0, 36, 22); t.add(1, 0, 36, 0, 36, 22); t.refresh();
  }
  canvasTex(scene, "shoal", 64, 40, (c) => { // a sandbank under a hand's depth of water: paler, with ripples
    for (let y = 0; y < 40; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot((x - 32) / 31, (y - 20) / 19) + Math.sin(x * 0.4 + y * 0.7) * 0.06; if (d < 1) px(c, x, y, 1, 1, d < 0.7 ? "rgba(214,204,150,0.42)" : "rgba(200,196,150,0.25)"); }
    for (const [x, y, w] of [[18, 12, 10], [30, 18, 14], [22, 25, 12], [38, 28, 8]] as number[][]) px(c, x, y, w, 1, "rgba(240,236,210,0.45)");
  });
  canvasTex(scene, "shipwreck", 64, 34, (c) => { // a ship broken on the shore: the hull on its side, ribs bare, the mast down
    px(c, 4, 29, 56, 3, "rgba(0,0,0,0.22)");
    px(c, 8, 20, 44, 9, "#3a3028"); px(c, 6, 22, 4, 6, "#3a3028"); px(c, 50, 18, 6, 9, "#3a3028"); px(c, 54, 14, 3, 6, "#2e2620"); // the hull, keel up toward you
    for (let x = 10; x < 50; x += 5) { px(c, x, 20, 2, 1, "#5a4a38"); px(c, x, 21, 1, 7, "#4a3c2e"); }
    for (let x = 14; x < 46; x += 5) { px(c, x, 9, 2, 11, "#8a7458"); px(c, x + 1, 7, 2, 3, "#8a7458"); px(c, x + 2, 5, 2, 3, "#8a7458"); } // ribs, bare
    px(c, 13, 10, 33, 2, "#6a5640"); // a stringer still holding them
    px(c, 20, 24, 10, 4, "#120c08"); px(c, 36, 23, 6, 3, "#120c08"); // stove in
    px(c, 0, 28, 40, 2, "#8a6038"); px(c, 0, 28, 40, 1, "#a07448"); // the mast, down in the sand
    px(c, 30, 26, 14, 3, "#c8b898"); px(c, 32, 26, 9, 1, "#e0d4b8"); // a rag of sail
  });
  const vessel = (key: string, hull: string, rail: string, sail: string | null, device: string | null, crew: string[]) => canvasTex(scene, key, 60, 42, (c) => {
    px(c, 4, 36, 52, 3, "rgba(0,0,0,0.2)");
    if (sail) { px(c, 29, 4, 2, 28, "#8a6038"); px(c, 14, 6, 32, 2, "#6b4a2b"); px(c, 15, 8, 30, 17, sail); px(c, 15, 8, 30, 1, "rgba(255,255,255,0.25)"); for (const x of [20, 25, 35, 40]) px(c, x, 8, 1, 17, "rgba(0,0,0,0.12)"); if (device) { px(c, 26, 12, 8, 7, device); px(c, 28, 14, 4, 3, sail); px(c, 29, 15, 2, 1, device); } }
    px(c, 8, 30, 44, 6, hull); px(c, 6, 29, 48, 2, rail); px(c, 4, 28, 3, 4, hull); px(c, 53, 25, 3, 7, hull); px(c, 55, 23, 2, 3, hull);
    crew.forEach((col, i) => { const x = 14 + i * 9; px(c, x, 22, 3, 7, col); px(c, x, 19, 3, 3, "#c08a5a"); px(c, x, 19, 3, 1, "#2a1a12"); });
    if (!sail) { for (let i = 0; i < 6; i++) px(c, 40 + (i % 3) * 3, 25 + Math.floor(i / 3) * 3, 2, 2, "rgba(200,190,160,0.8)"); } // a net heaped
  });
  vessel("v_fish", "#5e4026", "#8a6a44", null, null, ["#8a7a5a", "#a08060"]);
  vessel("v_merchant", "#4a3a2a", "#7a6040", "#c8a878", "#7a4a2a", ["#a08060", "#6a5a4a", "#c8b8a0"]);
  vessel("v_pirate", "#1e1a18", "#3a3028", "#3a2c2c", "#a82a20", ["#5a2a20", "#3a3a3a", "#5a2a20", "#3a3a3a"]);
  { // seals: lying, and head up (two frames)
    const t = scene.textures.createCanvas("seal", 22 * 2, 12)!, c = t.getContext();
    for (let f = 0; f < 2; f++) { const o = f * 22; px(c, o + 2, 10, 18, 2, "rgba(0,0,0,0.2)"); px(c, o + 3, 5, 14, 5, "#6a625a"); px(c, o + 4, 4, 11, 1, "#7a726a"); px(c, o + 4, 9, 12, 1, "#9a928a"); px(c, o + 1, 7, 3, 2, "#5a524a"); px(c, o, 8, 2, 1, "#5a524a");
      if (f) { px(c, o + 16, 1, 4, 5, "#6a625a"); px(c, o + 18, 2, 1, 1, "#1a1410"); px(c, o + 19, 4, 2, 1, "#4a423a"); } else { px(c, o + 16, 5, 5, 4, "#6a625a"); px(c, o + 19, 6, 1, 1, "#1a1410"); } }
    t.add(0, 0, 0, 0, 22, 12); t.add(1, 0, 22, 0, 22, 12); t.refresh();
  }
  { // Charybdis: the sea drawn down into a pit, ring within ring (three frames, turning)
    const t = scene.textures.createCanvas("charyb", 104 * 3, 72)!, c = t.getContext();
    for (let f = 0; f < 3; f++) {
      const o = f * 104;
      for (let r = 4; r < 50; r += 3) for (let i = 0; i < r * 3; i++) {
        const a = (i / (r * 3)) * Math.PI * 2 + f * 0.5 + r * 0.25, x = Math.round(52 + Math.cos(a) * r), y = Math.round(36 + Math.sin(a) * r * 0.66);
        if ((i + r) % 4 === 0) px(c, o + x, y, 2, 1, r < 14 ? "#0e1e2a" : r < 26 ? "rgba(30,60,80,0.8)" : (i % 3 === 0 ? "rgba(236,244,248,0.85)" : "rgba(20,50,70,0.7)"));
      }
      px(c, o + 46, 32, 12, 8, "#06101a"); px(c, o + 48, 31, 8, 10, "#06101a");
    }
    for (let f = 0; f < 3; f++) t.add(f, 0, f * 104, 0, 104, 72); t.refresh();
  }
  { // Scylla: one long neck from the rock, a head like a hound's and a serpent's both, rows of teeth (closed, open)
    const t = scene.textures.createCanvas("scylla", 30 * 2, 22)!, c = t.getContext();
    for (let f = 0; f < 2; f++) { const o = f * 30;
      px(c, o + 4, 6, 16, 10, "#4a6a5a"); px(c, o + 6, 4, 10, 3, "#5a7a6a"); px(c, o + 7, 3, 2, 2, "#3a5a4a"); px(c, o + 13, 3, 2, 2, "#3a5a4a"); // the skull and its ear-fins
      px(c, o + 9, 7, 2, 2, "#e8d040"); px(c, o + 10, 7, 1, 1, "#1a1008"); // the eye
      if (f) { px(c, o + 18, 5, 11, 4, "#4a6a5a"); px(c, o + 18, 13, 11, 4, "#4a6a5a"); px(c, o + 18, 9, 11, 4, "#5a1a1a"); for (let x = 19; x < 29; x += 2) { px(c, o + x, 9, 1, 2, "#f0ece0"); px(c, o + x, 11, 1, 2, "#f0ece0"); } }
      else { px(c, o + 18, 8, 10, 6, "#4a6a5a"); px(c, o + 18, 11, 10, 1, "#2a3a32"); for (let x = 19; x < 28; x += 2) px(c, o + x, 12, 1, 1, "#f0ece0"); }
      px(c, o + 4, 15, 16, 1, "#2e4a3e"); }
    t.add(0, 0, 0, 0, 30, 22); t.add(1, 0, 30, 0, 30, 22); t.refresh();
  }
  canvasTex(scene, "scylla_neck", 8, 8, (c) => { px(c, 0, 1, 8, 6, "#4a6a5a"); px(c, 1, 0, 6, 8, "#4a6a5a"); px(c, 2, 2, 3, 2, "#5e8070"); px(c, 1, 6, 6, 1, "#2e4a3e"); });
  canvasTex(scene, "scylla_rock", 76, 60, (c) => { // the rock on the strait, sheer and smooth, with her cave halfway up
    px(c, 6, 54, 64, 4, "rgba(0,0,0,0.25)");
    for (let y = 0; y < 56; y++) { const half = 12 + Math.round((y / 56) * 24 + Math.sin(y * 0.5) * 2); px(c, 38 - half, y, half * 2, 1, y % 7 === 0 ? "#5a5650" : "#6e6a62"); }
    px(c, 28, 4, 20, 1, "#8a867e"); px(c, 30, 18, 16, 12, "#141210"); px(c, 32, 16, 12, 2, "#141210"); px(c, 31, 29, 14, 2, "#2a2622"); // the cave
    for (const x of [33, 38, 43]) px(c, x, 30, 1, 2, "#e8e4d8"); // bones at its lip
    for (let i = 0; i < 14; i++) px(c, 12 + i * 4, 55 - (i % 2), 3, 1, "rgba(240,246,250,0.8)"); // foam at its foot
  });
  canvasTex(scene, "slingStone", 4, 4, (c) => { px(c, 1, 0, 2, 4, "#8d877b"); px(c, 0, 1, 4, 2, "#8d877b"); px(c, 1, 1, 1, 1, "#b5afa2"); });
  canvasTex(scene, "pl_Tent", 24, 18, (c) => {
    px(c, 1, 16, 22, 2, "rgba(0,0,0,0.25)");
    for (let y = 0; y < 16; y++) { const half = 1 + Math.round(y * 0.68); px(c, 12 - half, y + 1, half * 2, 1, y % 4 === 0 ? "#a08458" : "#b89a6a"); px(c, 12 - half, y + 1, 1, 1, "#8a6c48"); }
    px(c, 11, 0, 2, 2, "#6b4a2b"); px(c, 10, 8, 4, 9, "#3a2a1a"); px(c, 9, 10, 1, 7, "#d8c8a8"); px(c, 14, 10, 1, 7, "#d8c8a8"); // the flap tied back
    px(c, 0, 16, 2, 1, "#6b4a2b"); px(c, 22, 16, 2, 1, "#6b4a2b");
  });
  canvasTex(scene, "pl_Shelves", 16, 22, (c) => {
    px(c, 1, 20, 14, 2, "rgba(0,0,0,0.22)");
    px(c, 1, 1, 2, 20, "#6b4a2b"); px(c, 13, 1, 2, 20, "#6b4a2b"); // the uprights
    for (const y of [1, 8, 14, 19]) { px(c, 1, y, 14, 2, "#9c7445"); px(c, 1, y, 14, 1, "#b88d58"); }
    px(c, 4, 4, 3, 4, "#c4703f"); px(c, 5, 3, 1, 1, "#a8653a"); px(c, 9, 5, 3, 3, "#c9b48f"); px(c, 9, 5, 3, 1, "#e0d0a8"); // a jar, a bundle
    px(c, 4, 11, 4, 3, "#e9e1cf"); px(c, 9, 10, 3, 4, "#a8653a"); px(c, 10, 9, 1, 1, "#8a5a2c"); // cloth, a pot
    px(c, 5, 16, 6, 3, "#7a5a33"); px(c, 5, 16, 6, 1, "#9c7445");
  });
  canvasTex(scene, "pl_Strongbox", 16, 14, (c) => { // cypress, darker and redder than the plain chest, with bronze bands and a lock plate
    px(c, 1, 12, 14, 2, "rgba(0,0,0,0.22)");
    px(c, 1, 3, 14, 10, "#6a3a24"); px(c, 1, 2, 14, 3, "#8a4e30"); px(c, 1, 2, 14, 1, "#a8643e");
    px(c, 1, 5, 14, 1, "#c89a48"); px(c, 1, 11, 14, 1, "#c89a48"); px(c, 3, 2, 1, 11, "#c89a48"); px(c, 12, 2, 1, 11, "#c89a48");
    px(c, 6, 6, 4, 4, "#e0b860"); px(c, 7, 7, 2, 2, "#5a3a1a"); px(c, 6, 6, 4, 1, "#f2d890");
  });
  canvasTex(scene, "pl_Chest", 16, 14, (c) => {
    px(c, 1, 12, 14, 2, "rgba(0,0,0,0.22)");
    px(c, 1, 3, 14, 10, "#7a5a33"); px(c, 1, 2, 14, 3, "#9c7445"); px(c, 1, 2, 14, 1, "#b88d58");
    px(c, 1, 5, 14, 1, "#5e4026"); px(c, 3, 3, 1, 10, "#5e4026"); px(c, 12, 3, 1, 10, "#5e4026");
    px(c, 7, 4, 2, 3, "#c98a55"); px(c, 7, 6, 2, 1, "#8a5a2c");
  });
  const snare = canvasTex(scene, "pl_Snare", 32, 16, (c) => { for (const full of [false, true]) { const o = full ? 16 : 0;
    px(c, o + 3, 4, 1, 10, "#6b4a2b"); px(c, o + 3, 3, 8, 1, "#7a5a33"); px(c, o + 10, 3, 1, 3, "#c9b48f");
    px(c, o + 8, 6, 5, 1, "#c9b48f"); px(c, o + 8, 6, 1, 4, "#c9b48f"); px(c, o + 12, 6, 1, 4, "#c9b48f"); px(c, o + 8, 10, 5, 1, "#c9b48f");
    px(c, o + 2, 13, 3, 1, "#5a3d22");
    if (full) { px(c, o + 6, 9, 8, 4, "#a08a6a"); px(c, o + 12, 7, 2, 3, "#a08a6a"); px(c, o + 13, 6, 1, 2, "#8a7558"); px(c, o + 6, 12, 1, 1, "#e9e1cf"); px(c, o + 12, 8, 1, 1, "#1a1008"); }
  } });
  snare.add(0, 0, 0, 0, 16, 16); snare.add(1, 0, 16, 0, 16, 16);

  // Item icons, one 16x16 frame each, in the order of ITEM_ICON_ORDER.
  // After them, two more looks for each thing that wears (wear.ts): rough, then nearly worn out. Same thing, more used.
  const worn = WEAR_IDS.filter((id) => ITEM_ICON_ORDER.includes(id)), N = ITEM_ICON_ORDER.length;
  const icons = canvasTex(scene, "items", 16 * (N + 2 * worn.length), 16, (c) => {
    ITEM_ICON_ORDER.forEach((id, i) => drawIcon(c, i * 16, id));
    worn.forEach((id, k) => { const src = ITEM_ICON_ORDER.indexOf(id) * 16; for (const l of [1, 2]) wornLook(c, src, (N + 2 * k + l - 1) * 16, l, id); });
  });
  ITEM_ICON_ORDER.forEach((id, i) => icons.add(id, 0, i * 16, 0, 16, 16));
  worn.forEach((id, k) => { icons.add(`${id}#1`, 0, (N + 2 * k) * 16, 0, 16, 16); icons.add(`${id}#2`, 0, (N + 2 * k + 1) * 16, 0, 16, 16); });

  // Animals: two 16x16 frames each, facing right (flipped to face left).
  const strip = (key: string, draw: (c: Ctx, o: number, f: number) => void) => {
    const t = canvasTex(scene, key, 32, 16, (c) => { draw(c, 0, 0); draw(c, 16, 1); });
    t.add(0, 0, 0, 0, 16, 16); t.add(1, 0, 16, 0, 16, 16);
  };
  strip("goat", (c, o, f) => {
    px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.22)");
    const L = "#6b5a45";
    if (f === 0) { px(c, o + 4, 11, 1, 3, L); px(c, o + 6, 11, 1, 3, L); px(c, o + 9, 11, 1, 3, L); px(c, o + 11, 11, 1, 3, L); }
    else { px(c, o + 3, 11, 1, 3, L); px(c, o + 7, 11, 1, 3, L); px(c, o + 8, 11, 1, 3, L); px(c, o + 12, 11, 1, 3, L); }
    px(c, o + 3, 6, 9, 6, "#efe7d6"); px(c, o + 3, 10, 9, 1, "#d6ccb6"); px(c, o + 2, 5, 2, 2, "#efe7d6");
    px(c, o + 11, 3, 4, 5, "#efe7d6"); px(c, o + 14, 6, 1, 2, "#d6ccb6");
    px(c, o + 11, 1, 1, 3, "#5a4632"); px(c, o + 12, 0, 2, 1, "#5a4632"); px(c, o + 10, 4, 2, 1, "#d6ccb6");
    px(c, o + 13, 4, 1, 1, "#2a1d14"); px(c, o + 13, 8, 1, 2, "#d6ccb6");
  });
  strip("hare", (c, o, f) => {
    px(c, o + 4, 14, 8, 2, "rgba(0,0,0,0.22)");
    const y = f === 0 ? 0 : -2, B = "#a48461", D = "#86684a";
    px(c, o + 4, 9 + y, 8, 5, B); px(c, o + 5, 13 + y, 6, 1, D); px(c, o + 3, 9 + y, 2, 2, "#f2ece0");
    px(c, o + 10, 7 + y, 4, 4, B); px(c, o + 12, 8 + y, 1, 1, "#2a1d14");
    px(c, o + 10, 2 + y, 1, 5, B); px(c, o + 12, 3 + y, 1, 4, D);
    if (f === 1) px(c, o + 3, 13 + y, 3, 2, D);
  });
  strip("fox", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.22)");
    const R = "#c8642a", D = "#3a2c22";
    if (f === 0) { px(c, o + 4, 11, 1, 3, D); px(c, o + 10, 11, 1, 3, D); } else { px(c, o + 5, 11, 1, 3, D); px(c, o + 9, 11, 1, 3, D); }
    px(c, o + 3, 8, 9, 4, R); px(c, o + 0, 6, 4, 3, R); px(c, o + 0, 6, 1, 2, "#f2ece0");
    px(c, o + 11, 6, 4, 4, R); px(c, o + 15, 8, 1, 1, D); px(c, o + 11, 4, 1, 2, R); px(c, o + 14, 4, 1, 2, R);
    px(c, o + 11, 9, 3, 2, "#f2ece0"); px(c, o + 13, 7, 1, 1, D);
  });
  strip("deer", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.22)");
    const B = "#9a6a3e", D = "#5a3d22";
    if (f === 0) { px(c, o + 3, 10, 1, 4, D); px(c, o + 5, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 2, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 2, 6, 11, 5, B); px(c, o + 4, 7, 2, 1, "#e8dcc2"); px(c, o + 8, 8, 2, 1, "#e8dcc2"); px(c, o + 1, 6, 2, 2, "#f2ece0");
    px(c, o + 11, 3, 2, 4, B); px(c, o + 12, 2, 4, 3, B); px(c, o + 14, 3, 1, 1, D);
    px(c, o + 11, 0, 1, 2, "#c9b48f"); px(c, o + 13, 0, 1, 2, "#c9b48f"); px(c, o + 10, 0, 1, 1, "#c9b48f"); px(c, o + 14, 0, 1, 1, "#c9b48f");
  });
  // The golden hind (Dec 15, Artemis' month): a doe the color of sunlight, with golden horns (Kerynitis).
  strip("hind", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.2)");
    const B = "#e0b040", D = "#a07818", L = "#fff0b0";
    if (f === 0) { px(c, o + 3, 10, 1, 4, D); px(c, o + 5, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 2, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 2, 6, 11, 5, B); px(c, o + 4, 7, 3, 1, L); px(c, o + 8, 6, 3, 1, L); px(c, o + 1, 6, 2, 2, L);
    px(c, o + 11, 3, 2, 4, B); px(c, o + 12, 2, 4, 3, B); px(c, o + 14, 3, 1, 1, "#5a3d10");
    px(c, o + 11, 0, 1, 2, "#ffd040"); px(c, o + 13, 0, 1, 2, "#ffd040"); px(c, o + 10, 0, 1, 1, "#ffe070"); px(c, o + 14, 0, 1, 1, "#ffe070");
  });
  canvasTex(scene, "goldhairs", 12, 10, (c) => { // golden hairs caught on a thorn
    px(c, 3, 4, 6, 5, "#5a6a3a"); px(c, 2, 6, 8, 3, "#4a5a2e"); px(c, 5, 3, 1, 1, "#3a4426");
    for (const [x, y] of [[1, 2], [2, 3], [3, 3], [8, 2], [9, 1], [10, 1], [6, 1], [7, 0]]) px(c, x, y, 1, 1, "#ffd040");
    px(c, 4, 2, 1, 1, "#fff0a0"); px(c, 9, 3, 1, 1, "#fff0a0");
  });
  canvasTex(scene, "cuckoo", 12, 10, (c) => { // Hera's cuckoo, fluffed up against the cold
    px(c, 3, 3, 6, 5, "#7a7e88"); px(c, 2, 4, 8, 3, "#7a7e88"); px(c, 8, 2, 3, 3, "#6a6e78"); px(c, 11, 3, 1, 1, "#d8a040"); px(c, 9, 3, 1, 1, "#1a1a1a");
    px(c, 0, 5, 3, 2, "#5a5e68"); for (let x = 3; x < 9; x += 2) px(c, x, 6, 1, 1, "#d8d4c8"); px(c, 4, 7, 4, 1, "#d8d4c8"); px(c, 5, 8, 1, 2, "#d8a040"); px(c, 7, 8, 1, 2, "#d8a040"); px(c, 4, 3, 3, 1, "#9a9ea8"); });
  canvasTex(scene, "hoofprint", 6, 5, (c) => { px(c, 0, 0, 2, 4, "#5a4a2a"); px(c, 3, 0, 2, 4, "#5a4a2a"); px(c, 0, 3, 1, 1, "#7a6a4a"); px(c, 4, 3, 1, 1, "#7a6a4a"); });
  canvasTex(scene, "supper", 14, 8, (c) => { // Hecate's supper, left at the crossroads
    px(c, 1, 3, 12, 4, "#8a6a40"); px(c, 2, 2, 10, 1, "#a8844e"); px(c, 3, 1, 4, 2, "#d8b070"); px(c, 8, 1, 3, 2, "#f0ece0"); px(c, 9, 0, 1, 1, "#d8d0c0"); px(c, 1, 7, 12, 1, "#4a3a20"); });
  canvasTex(scene, "goldhoof", 6, 5, (c) => { px(c, 0, 0, 2, 4, "#5a4a2a"); px(c, 3, 0, 2, 4, "#5a4a2a"); px(c, 0, 0, 1, 1, "#ffd040"); px(c, 4, 0, 1, 1, "#ffd040"); px(c, 1, 3, 1, 1, "#ffd040"); });
  // the second and third years' threads (threadkit.ts): what the steps are about, out in the world
  canvasTex(scene, "k_arrow", 10, 16, (c) => { px(c, 4, 6, 1, 10, "#a8844e"); px(c, 3, 0, 3, 3, "#ffd040"); px(c, 2, 1, 1, 3, "#f0c030"); px(c, 6, 1, 1, 3, "#f0c030"); px(c, 4, 3, 1, 3, "#c8a030"); px(c, 2, 15, 6, 1, "rgba(0,0,0,0.25)"); });
  canvasTex(scene, "k_goldfeather", 6, 5, (c) => { px(c, 0, 3, 5, 1, "#ffd040"); px(c, 1, 2, 4, 1, "#f0c030"); px(c, 5, 4, 1, 1, "#c8a030"); });
  canvasTex(scene, "k_foot", 5, 6, (c) => { px(c, 1, 2, 3, 4, "#6a5a3a"); px(c, 0, 0, 1, 1, "#6a5a3a"); px(c, 2, 0, 1, 1, "#6a5a3a"); px(c, 4, 1, 1, 1, "#6a5a3a"); });
  canvasTex(scene, "k_flower", 6, 6, (c) => { px(c, 1, 1, 4, 3, "#f4f0e4"); px(c, 2, 2, 2, 1, "#e8b030"); px(c, 3, 4, 1, 2, "#5a8a3a"); });
  canvasTex(scene, "k_scorch", 8, 5, (c) => { px(c, 0, 1, 8, 3, "#2a241c"); px(c, 1, 0, 6, 5, "#3a3024"); px(c, 3, 2, 2, 1, "#8a3a1a"); });
  canvasTex(scene, "k_star", 30, 16, (c) => { px(c, 0, 6, 30, 9, "#2a241c"); px(c, 3, 4, 24, 2, "#3a3024"); px(c, 2, 15, 26, 1, "#4a3a28"); px(c, 10, 6, 10, 6, "#1a1a22"); px(c, 11, 5, 8, 1, "#2a2a34"); px(c, 12, 7, 2, 2, "#3a3a48"); px(c, 16, 9, 2, 1, "#3a3a48"); px(c, 14, 6, 1, 1, "#c86a2a"); });
  canvasTex(scene, "k_spring", 26, 14, (c) => { px(c, 0, 4, 26, 9, "#7a7268"); px(c, 2, 2, 22, 2, "#8a8278"); px(c, 4, 5, 18, 6, "#4a7a9a"); px(c, 6, 6, 8, 1, "#9ac8e0"); px(c, 15, 8, 5, 1, "#7aa8c8"); px(c, 1, 13, 24, 1, "rgba(0,0,0,0.25)"); });
  canvasTex(scene, "k_olive", 34, 40, (c) => { px(c, 13, 22, 8, 17, "#5a4a36"); px(c, 11, 30, 3, 9, "#4a3a2a"); px(c, 20, 26, 4, 13, "#4a3a2a"); px(c, 15, 28, 3, 6, "#2a2018");
    for (const [x, y, w, h] of [[2, 8, 30, 12], [6, 3, 22, 8], [0, 14, 12, 8], [22, 13, 12, 8]]) px(c, x, y, w, h, "#6a7a4a");
    for (const [x, y] of [[5, 10], [12, 6], [20, 9], [27, 15], [8, 17], [16, 14], [24, 5]]) px(c, x, y, 3, 2, "#a8b48a"); px(c, 8, 39, 20, 1, "rgba(0,0,0,0.3)"); });
  // (Dec 17) What places become once a month story's step is done, and their "before".
  canvasTex(scene, "k_grave", 22, 14, (c) => { // a fresh mound with a little upright stone
    px(c, 1, 12, 20, 2, "rgba(0,0,0,0.22)"); px(c, 2, 8, 18, 5, "#6a5238"); px(c, 4, 6, 14, 3, "#7a6244"); px(c, 6, 5, 10, 2, "#8a7050"); px(c, 5, 7, 4, 1, "#9a805c");
    px(c, 14, 1, 4, 8, "#9a948a"); px(c, 14, 1, 4, 1, "#b8b2a6"); px(c, 17, 2, 1, 7, "#7a746a"); px(c, 3, 11, 2, 1, "#4a7a2c"); px(c, 9, 12, 3, 1, "#4a7a2c"); });
  canvasTex(scene, "k_stele_over", 18, 26, (c) => { // a grave-stone in brambles and dead grass
    px(c, 1, 24, 16, 2, "rgba(0,0,0,0.22)"); px(c, 5, 4, 8, 20, "#8a8478"); px(c, 5, 4, 8, 2, "#a29c90"); px(c, 12, 5, 1, 19, "#6a645a"); px(c, 6, 9, 6, 1, "#6a645a"); px(c, 6, 12, 5, 1, "#6a645a");
    for (const [x, y, w] of [[0, 17, 6], [1, 14, 4], [11, 16, 7], [13, 13, 4], [2, 20, 14], [7, 18, 4]]) px(c, x, y, w, 3, "#4a5a2a");
    for (const [x, y] of [[1, 16], [4, 14], [14, 15], [16, 18], [9, 19], [3, 21]]) px(c, x, y, 1, 1, "#8a3a2a"); px(c, 6, 3, 3, 2, "#6a7a3a"); });
  canvasTex(scene, "k_stele_tended", 18, 26, (c) => { // the same stone, cleared, with flowers and a bowl at its foot
    px(c, 1, 24, 16, 2, "rgba(0,0,0,0.22)"); px(c, 5, 4, 8, 20, "#8a8478"); px(c, 5, 4, 8, 2, "#a29c90"); px(c, 12, 5, 1, 19, "#6a645a"); px(c, 6, 9, 6, 1, "#6a645a"); px(c, 6, 12, 5, 1, "#6a645a");
    px(c, 1, 22, 16, 2, "#6a5a3a"); px(c, 2, 20, 3, 2, "#e8e0c8"); px(c, 3, 21, 1, 1, "#e8b030"); px(c, 13, 21, 4, 2, "#b86a3a"); px(c, 13, 20, 4, 1, "#d88a4a"); px(c, 14, 20, 2, 1, "#f4f0e4");
    px(c, 4, 19, 1, 3, "#4a7a2c"); px(c, 3, 18, 3, 1, "#c84a6a"); });
  canvasTex(scene, "k_beacon0", 20, 30, (c) => { beaconPile(c); beaconFire(c, 0); });
  canvasTex(scene, "k_beacon1", 20, 30, (c) => { beaconPile(c); beaconFire(c, 1); });
  canvasTex(scene, "k_ashes", 20, 10, (c) => { // a burnt-out beacon
    px(c, 1, 8, 18, 2, "rgba(0,0,0,0.22)"); px(c, 2, 5, 16, 4, "#3a3430"); px(c, 4, 3, 11, 3, "#2a2420"); px(c, 6, 4, 2, 1, "#6a6058"); px(c, 11, 3, 3, 1, "#5a5048"); px(c, 3, 6, 3, 1, "#1a1614"); px(c, 13, 5, 2, 1, "#8a3a1a"); });
  canvasTex(scene, "k_supper", 10, 6, (c) => { px(c, 1, 2, 8, 3, "#9a5a2a"); px(c, 0, 1, 10, 1, "#b8743a"); px(c, 2, 0, 6, 1, "#d8c8a0"); px(c, 4, 0, 2, 1, "#e8b030"); });
  canvasTex(scene, "olivestump", 22, 22, (c) => { // Athena's olive, burned
    px(c, 2, 19, 18, 3, "rgba(0,0,0,0.25)"); px(c, 7, 6, 8, 15, "#2a2420"); px(c, 5, 15, 3, 6, "#221c18"); px(c, 14, 13, 4, 8, "#221c18"); px(c, 8, 3, 3, 4, "#2a2420"); px(c, 12, 5, 2, 3, "#1a1614");
    px(c, 9, 9, 1, 6, "#4a3a30"); px(c, 11, 12, 1, 1, "#8a3a1a"); px(c, 3, 19, 16, 2, "#3a3430"); });
  canvasTex(scene, "oliveshoot", 22, 30, (c) => { // the same stump, with the green shoot that grew in a night
    px(c, 2, 27, 18, 3, "rgba(0,0,0,0.25)"); px(c, 7, 14, 8, 15, "#2a2420"); px(c, 5, 23, 3, 6, "#221c18"); px(c, 14, 21, 4, 8, "#221c18"); px(c, 9, 17, 1, 6, "#4a3a30"); px(c, 3, 27, 16, 2, "#3a3430");
    px(c, 11, 3, 1, 12, "#6a8a3a"); for (const [x, y, d] of [[7, 3, 1], [12, 1, 1], [7, 7, 1], [12, 6, 1], [8, 11, 1], [12, 10, 1]]) { px(c, x, y, 4, 2, "#7aa04a"); px(c, x + d, y, 2, 1, "#a8c87a"); } });
  canvasTex(scene, "k_krotala", 10, 5, (c) => { px(c, 0, 1, 4, 3, "#a8803a"); px(c, 1, 1, 2, 1, "#d8b060"); px(c, 6, 1, 4, 3, "#a8803a"); px(c, 7, 1, 2, 1, "#d8b060"); px(c, 4, 2, 2, 1, "#6a5030"); px(c, 2, 4, 2, 1, "#4a7a6a"); });
  canvasTex(scene, "k_bfeather", 7, 4, (c) => { px(c, 0, 2, 6, 1, "#5a8a6a"); px(c, 1, 1, 5, 1, "#8a7a3a"); px(c, 2, 0, 3, 1, "#b89a4a"); px(c, 6, 2, 1, 1, "#3a5a4a"); px(c, 1, 3, 4, 1, "#3a6a5a"); });
  canvasTex(scene, "k_bones", 22, 10, (c) => { px(c, 1, 5, 20, 4, "#6a5a3a"); px(c, 3, 3, 9, 3, "#7a6a8a"); px(c, 14, 3, 5, 4, "#d8d0b8"); px(c, 15, 4, 1, 1, "#2a241c"); px(c, 17, 4, 1, 1, "#2a241c"); px(c, 4, 7, 8, 1, "#d8d0b8"); px(c, 6, 6, 1, 3, "#d8d0b8"); px(c, 9, 6, 1, 3, "#d8d0b8"); });
  canvasTex(scene, "k_snake", 16, 8, (c) => { px(c, 2, 4, 12, 3, "#6a5030"); px(c, 4, 3, 8, 1, "#6a5030"); px(c, 5, 5, 6, 1, "#8a7048"); px(c, 12, 2, 3, 3, "#7a5c38"); px(c, 14, 3, 1, 1, "#e0c040"); px(c, 1, 7, 14, 1, "rgba(0,0,0,0.25)"); });
  strip("boar", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.25)");
    const B = "#4a3a2c", D = "#2a1d14";
    if (f === 0) { px(c, o + 4, 11, 2, 3, D); px(c, o + 10, 11, 2, 3, D); } else { px(c, o + 3, 11, 2, 3, D); px(c, o + 11, 11, 2, 3, D); }
    px(c, o + 2, 6, 11, 6, B); px(c, o + 3, 5, 8, 1, "#3a2c22"); for (let i = 0; i < 4; i++) px(c, o + 4 + i * 2, 4, 1, 2, D);
    px(c, o + 12, 7, 4, 4, B); px(c, o + 15, 9, 1, 2, "#7a5a50"); px(c, o + 13, 10, 1, 2, "#f2ece0"); px(c, o + 13, 8, 1, 1, "#c4703f");
  });
  strip("wolf", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.22)");
    const G1 = "#7a7468", D = "#3a3630", L = "#a8a294";
    if (f === 0) { px(c, o + 4, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 3, 10, 1, 4, D); px(c, o + 7, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 3, 6, 10, 5, G1); px(c, o + 4, 6, 7, 1, D); px(c, o + 5, 10, 6, 1, L);
    px(c, o + 0, 6, 4, 2, G1); px(c, o + 0, 7, 1, 2, D);
    px(c, o + 11, 4, 4, 4, G1); px(c, o + 15, 6, 1, 2, D); px(c, o + 11, 2, 1, 2, G1); px(c, o + 14, 2, 1, 2, G1); px(c, o + 13, 5, 1, 1, "#e8c86a"); px(c, o + 12, 7, 3, 1, L);
  });
  // ---- the far lands' animals (frame 0 standing, frame 1 moving or in flight) ----
  const flyer = (key: string, body: string, wing: string, head: string, beak: string, size = 1) => strip(key, (c, o, f) => {
    const w = 4 + size, h = 3 + size;
    if (f === 0) { px(c, o + 5, 14, w + 1, 1, "rgba(0,0,0,0.2)"); px(c, o + 5, 13 - h, w, h, body); px(c, o + 5, 13 - h, w - 1, 1, wing); px(c, o + 4 + w, 12 - h, 2, 2, head); px(c, o + 6 + w, 13 - h, 1, 1, beak); px(c, o + 6, 13, 1, 1, beak); px(c, o + 8, 13, 1, 1, beak); }
    else { px(c, o + 5, 7, w, 2, body); px(c, o + 2, 4, 4, 2, wing); px(c, o + 5 + w, 4, 4, 2, wing); px(c, o + 4 + w, 6, 2, 2, head); px(c, o + 6 + w, 7, 1, 1, beak); }
  });
  flyer("duck", "#8a6a4a", "#3a6a4a", "#2a5a3a", "#d8a030");
  flyer("gull", "#e8e8e0", "#a8b0b8", "#f0f0e8", "#e0b030");
  flyer("pigeon", "#8a8e98", "#6a6e78", "#5a7a6a", "#d08080");
  strip("heron", (c, o, f) => {
    if (f === 0) { px(c, o + 6, 15, 5, 1, "rgba(0,0,0,0.2)"); px(c, o + 7, 10, 1, 5, "#6b6050"); px(c, o + 9, 10, 1, 5, "#6b6050"); px(c, o + 5, 5, 6, 5, "#a8b0b8"); px(c, o + 10, 1, 1, 5, "#c8ccd0"); px(c, o + 10, 0, 3, 2, "#d8dce0"); px(c, o + 13, 1, 3, 1, "#d8a030"); px(c, o + 11, 0, 1, 1, "#1a1a1a"); }
    else { px(c, o + 4, 7, 7, 2, "#a8b0b8"); px(c, o + 0, 4, 6, 2, "#8a929a"); px(c, o + 10, 4, 6, 2, "#8a929a"); px(c, o + 11, 6, 3, 1, "#c8ccd0"); px(c, o + 14, 6, 2, 1, "#d8a030"); }
  });
  // ---- blood on the ground (Dec 14): small splashes where blows land, and pools spreading where the fallen lie ----
  canvasTex(scene, "blood", 24, 8, (c) => { // three splashes, 8×8 frames
    const D = "#6a1010", R = "#8a1a14";
    const sp: [number, number, number, number, string][][] = [
      [[3, 3, 2, 2, R], [1, 4, 1, 1, D], [6, 2, 1, 1, D], [5, 5, 1, 1, R]],
      [[2, 3, 3, 1, R], [3, 2, 1, 3, D], [6, 4, 1, 1, R], [0, 2, 1, 1, D], [4, 6, 1, 1, D]],
      [[3, 3, 1, 2, D], [4, 4, 2, 1, R], [1, 1, 1, 1, R], [6, 6, 1, 1, D], [6, 1, 1, 1, D]],
    ];
    sp.forEach((f, i) => { for (const [x, y, w, h, col] of f) px(c, i * 8 + x, y, w, h, col); });
  });
  scene.textures.get("blood").add(0, 0, 0, 0, 8, 8); scene.textures.get("blood").add(1, 0, 8, 0, 8, 8); scene.textures.get("blood").add(2, 0, 16, 0, 8, 8);
  canvasTex(scene, "bloodpool", 54, 10, (c) => { // a pool spreading, in three steps, 18×10 frames
    const rows = [[[4, 6], [3, 8], [4, 7]], [[3, 10], [1, 14], [2, 13], [4, 9]], [[3, 12], [1, 15], [0, 17], [1, 16], [3, 12], [6, 5]]];
    rows.forEach((rr, i) => {
      const y0 = 5 - Math.ceil(rr.length / 2);
      rr.forEach(([x, w], j) => { px(c, i * 18 + x, y0 + j, w, 1, "#5e0e0e"); if (w > 4) px(c, i * 18 + x + 1, y0 + j, Math.max(1, w - 3), 1, "#721414"); });
      px(c, i * 18 + 6 + i, y0 + 1, 2, 1, "#8a2a22"); // a glint on it
      if (i) { px(c, i * 18 + (i === 1 ? 16 : 17), y0 + 2, 1, 1, "#5e0e0e"); px(c, i * 18 + 1, y0 + rr.length, 1, 1, "#5e0e0e"); }
    });
  });
  for (let i = 0; i < 3; i++) scene.textures.get("bloodpool").add(i, 0, i * 18, 0, 18, 10);
  // ---- the beasts of the myths (Dec 14) ----
  // A swan on the water (frame 0: afloat, the neck curved; frame 1: in flight, long-necked, great white wings).
  strip("swan", (c, o, f) => {
    const W = "#f4f2ec", S = "#d8d6d0", B = "#e07a28", K = "#1a1a1a";
    if (f === 0) { px(c, o + 2, 13, 12, 1, "rgba(200,225,240,0.55)"); px(c, o + 3, 9, 9, 4, W); px(c, o + 2, 10, 2, 2, W); px(c, o + 4, 9, 6, 1, S); px(c, o + 3, 12, 9, 1, S);
      px(c, o + 11, 4, 2, 6, W); px(c, o + 12, 3, 2, 2, W); px(c, o + 14, 4, 2, 1, B); px(c, o + 13, 4, 1, 1, K); }
    else { px(c, o + 3, 7, 8, 3, W); px(c, o + 0, 3, 6, 3, W); px(c, o + 8, 3, 6, 3, W); px(c, o + 1, 4, 4, 1, S); px(c, o + 9, 4, 4, 1, S);
      px(c, o + 11, 7, 3, 1, W); px(c, o + 14, 7, 2, 1, B); px(c, o + 1, 8, 2, 1, W); }
  });
  // The little owl: round, brown, speckled, with gold eyes; on the branch, and in flight.
  strip("owl", (c, o, f) => {
    const B = "#8a7458", D = "#5e4c36", E = "#f2d040", L = "#c8b494";
    if (f === 0) { px(c, o + 5, 4, 6, 8, B); px(c, o + 6, 3, 4, 1, B); px(c, o + 6, 5, 1, 1, E); px(c, o + 9, 5, 1, 1, E); px(c, o + 7, 6, 2, 1, "#c8a040");
      px(c, o + 6, 8, 4, 3, L); px(c, o + 7, 9, 1, 1, D); px(c, o + 9, 10, 1, 1, D); px(c, o + 5, 7, 1, 4, D); px(c, o + 10, 7, 1, 4, D); px(c, o + 6, 12, 1, 1, "#c8a040"); px(c, o + 9, 12, 1, 1, "#c8a040"); }
    else { px(c, o + 6, 6, 4, 4, B); px(c, o + 1, 5, 5, 2, D); px(c, o + 10, 5, 5, 2, D); px(c, o + 2, 7, 3, 1, B); px(c, o + 11, 7, 3, 1, B); px(c, o + 7, 6, 1, 1, E); px(c, o + 9, 6, 1, 1, E); }
  });
  // A dolphin: its back and fin breaking the water, then the leap.
  strip("dolphin", (c, o, f) => {
    const G1 = "#6a7a8a", D = "#3e4a58", P = "#c8d0d8", Wv = "rgba(220,240,250,0.75)";
    if (f === 0) { px(c, o + 2, 12, 12, 1, Wv); px(c, o + 3, 10, 10, 2, G1); px(c, o + 5, 9, 6, 1, G1); px(c, o + 8, 7, 2, 2, D); px(c, o + 7, 8, 1, 1, D); px(c, o + 1, 13, 3, 1, Wv); px(c, o + 12, 13, 3, 1, Wv); }
    else { px(c, o + 3, 6, 9, 3, G1); px(c, o + 2, 7, 1, 2, G1); px(c, o + 12, 5, 2, 2, G1); px(c, o + 14, 6, 1, 1, D); px(c, o + 4, 8, 7, 1, P); px(c, o + 7, 4, 2, 2, D);
      px(c, o + 0, 8, 2, 1, D); px(c, o + 0, 5, 1, 3, D); px(c, o + 13, 6, 1, 1, "#1a1a1a"); px(c, o + 1, 13, 4, 1, Wv); px(c, o + 11, 13, 4, 1, Wv); px(c, o + 6, 12, 3, 1, Wv); }
  });
  flyer("crow", "#26262e", "#3a3a46", "#1a1a20", "#4a4a50");
  // A tortoise: a high dome of a shell, plated; its head out and its feet going, frame to frame.
  strip("tortoise", (c, o, f) => {
    const S = "#6a5a32", P = "#a8904a", K = "#7a8a5a";
    px(c, o + 3, 14, 10, 1, "rgba(0,0,0,0.2)");
    px(c, o + 4 + (f ? 1 : 0), 12, 2, 2, K); px(c, o + 10 - (f ? 1 : 0), 12, 2, 2, K);
    px(c, o + 3, 8, 10, 4, S); px(c, o + 4, 7, 8, 1, S); px(c, o + 5, 6, 6, 1, S); px(c, o + 3, 11, 10, 1, "#4a3e22");
    for (const [x, y] of [[5, 8], [8, 7], [10, 9], [6, 10]]) px(c, o + x, y, 2, 1, P);
    px(c, o + 13, 10, 2, 2, K); px(c, o + 14, 10, 1, 1, "#1a1a1a"); px(c, o + 2, 11, 1, 1, K);
  });
  // A frog: squat and green at the water's edge, and mid-hop.
  strip("frog", (c, o, f) => {
    const G1 = "#4a7a32", D = "#2e5420", Y = "#c8d070";
    if (f === 0) { px(c, o + 5, 14, 6, 1, "rgba(0,0,0,0.2)"); px(c, o + 5, 11, 6, 3, G1); px(c, o + 6, 10, 4, 1, G1); px(c, o + 6, 9, 1, 1, D); px(c, o + 9, 9, 1, 1, D); px(c, o + 6, 13, 4, 1, Y); px(c, o + 4, 13, 1, 1, D); px(c, o + 11, 13, 1, 1, D); }
    else { px(c, o + 5, 14, 5, 1, "rgba(0,0,0,0.15)"); px(c, o + 6, 7, 5, 3, G1); px(c, o + 10, 6, 2, 2, G1); px(c, o + 11, 6, 1, 1, D); px(c, o + 3, 9, 3, 1, D); px(c, o + 2, 10, 2, 1, D); px(c, o + 7, 9, 3, 1, Y); }
  });
  // A grass snake: slender and olive, with its yellow collar; an S, frame to frame.
  strip("grasssnake", (c, o, f) => {
    const G1 = "#5a6a3a", D = "#3a4426", Y = "#e0d060";
    px(c, o + 2, 14, 12, 1, "rgba(0,0,0,0.15)");
    const pts = f === 0 ? [[2, 12], [3, 12], [4, 11], [5, 11], [6, 12], [7, 12], [8, 12], [9, 11], [10, 11], [11, 12]] : [[2, 11], [3, 11], [4, 12], [5, 12], [6, 11], [7, 11], [8, 11], [9, 12], [10, 12], [11, 11]];
    for (const [x, y] of pts) px(c, o + x, y, 1, 2, G1);
    px(c, o + 12, 10, 3, 2, D); px(c, o + 12, 11, 1, 1, Y); px(c, o + 14, 10, 1, 1, "#1a1a1a"); px(c, o + 2, 12, 1, 1, D);
  });
  // A peacock: blue breast and neck, a little crest, and the long green train behind (the fan is its own image: peacockfan).
  strip("peacock", (c, o, f) => {
    const B = "#2a5aa8", G1 = "#2a7a4a", D = "#1a3a6a", L = "#6a5a3a";
    px(c, o + 1, 14, 13, 1, "rgba(0,0,0,0.2)");
    px(c, o + 7 + (f ? 1 : 0), 11, 1, 3, L); px(c, o + 9 - (f ? 1 : 0), 11, 1, 3, L);
    px(c, o + 0, 10, 7, 2, G1); px(c, o + 1, 9, 5, 1, "#3a8a5a"); px(c, o + 2, 10, 1, 1, "#c8a040"); px(c, o + 5, 10, 1, 1, "#c8a040");
    px(c, o + 6, 7, 5, 4, B); px(c, o + 10, 3, 2, 5, B); px(c, o + 11, 2, 2, 2, B); px(c, o + 13, 3, 1, 1, "#c8b890"); px(c, o + 12, 2, 1, 1, "#f0f0f0");
    px(c, o + 11, 0, 1, 2, D); px(c, o + 12, 0, 1, 1, D); px(c, o + 6, 8, 3, 1, D);
  });
  // The peacock's spread tail: a fan of green, bronze and the eyes of Argos.
  canvasTex(scene, "peacockfan", 22, 13, (c) => {
    const rows = [10, 14, 16, 18, 20, 20, 22, 22, 22, 20, 18, 14, 8]; // a half-wheel of a tail, widest in the middle
    rows.forEach((w, y) => { px(c, 11 - w / 2, y, w, 1, "#2a7a4a"); px(c, 11 - w / 2, y, 1, 1, "#1e5a36"); px(c, 10 + w / 2, y, 1, 1, "#1e5a36"); });
    for (let y = 2; y < 12; y += 3) px(c, 6, y, 10, 1, "#3a8a5a"); // the shafts' sheen
    const eye = (x: number, y: number) => { px(c, x - 1, y - 1, 3, 3, "#c8a040"); px(c, x, y, 1, 1, "#1a3a8a"); };
    for (const [x, y] of [[4, 3], [8, 1], [13, 1], [17, 3], [2, 7], [6, 5], [11, 4], [15, 5], [19, 7], [5, 9], [11, 8], [17, 9]]) eye(x, y);
  });
  strip("crab", (c, o, f) => {
    px(c, o + 3, 14, 10, 1, "rgba(0,0,0,0.2)"); const R = "#c8583a", D = "#8a3422";
    px(c, o + 4, 10, 8, 4, R); px(c, o + 5, 9, 6, 1, R); px(c, o + 6, 8, 1, 1, "#1a1a1a"); px(c, o + 9, 8, 1, 1, "#1a1a1a");
    px(c, o + 1, 9 - f, 3, 2, D); px(c, o + 12, 9 - f, 3, 2, D);
    for (const x of [3, 5, 10, 12]) px(c, o + x + (f ? 1 : 0), 14, 1, 1, D);
  });
  strip("jackal", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.22)"); const B = "#b8905a", D = "#3a2c22";
    if (f === 0) { px(c, o + 4, 11, 1, 3, D); px(c, o + 10, 11, 1, 3, D); } else { px(c, o + 5, 11, 1, 3, D); px(c, o + 9, 11, 1, 3, D); }
    px(c, o + 3, 8, 9, 4, B); px(c, o + 1, 7, 3, 2, "#5a4632"); px(c, o + 11, 5, 4, 4, B); px(c, o + 15, 7, 1, 1, D);
    px(c, o + 11, 2, 1, 3, B); px(c, o + 14, 2, 1, 3, B); px(c, o + 13, 6, 1, 1, D); px(c, o + 4, 8, 6, 1, "#7a5a3a");
  });
  strip("scorpion", (c, o, f) => {
    px(c, o + 3, 14, 10, 1, "rgba(0,0,0,0.2)"); const S = "#3a2e22", L = "#5a4a34";
    px(c, o + 6, 11, 6, 3, S); px(c, o + 12, 10, 2, 2, L); px(c, o + 13, 9 - f, 2, 2, L);
    px(c, o + 5, 10, 1, 2, S); px(c, o + 4, 7, 1, 3, S); px(c, o + 4, 5 + f, 2, 2, S); px(c, o + 6, 5 + f, 1, 1, "#c8a040");
    for (const x of [7, 9, 11]) px(c, o + x, 14, 1, 1, L);
  });
  strip("ibex", (c, o, f) => {
    px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.22)"); const B = "#8a6a48", L = "#5a4632";
    if (f === 0) { px(c, o + 4, 11, 1, 3, L); px(c, o + 6, 11, 1, 3, L); px(c, o + 9, 11, 1, 3, L); px(c, o + 11, 11, 1, 3, L); }
    else { px(c, o + 3, 11, 1, 3, L); px(c, o + 7, 11, 1, 3, L); px(c, o + 8, 11, 1, 3, L); px(c, o + 12, 11, 1, 3, L); }
    px(c, o + 3, 6, 9, 6, B); px(c, o + 3, 10, 9, 1, "#6a5038"); px(c, o + 11, 4, 4, 4, B); px(c, o + 13, 5, 1, 1, "#1a1210");
    px(c, o + 10, 1, 1, 4, "#4a3a2a"); px(c, o + 9, 0, 2, 1, "#4a3a2a"); px(c, o + 8, 1, 1, 2, "#4a3a2a"); px(c, o + 14, 8, 1, 2, "#6a5038");
  });
  // A ewe: a cream fleece, a dark face and legs. A wild ram: brown, pale-bellied, with heavy curled horns.
  strip("sheep", (c, o, f) => {
    px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.2)"); const W = "#ece4d0", Wd = "#cfc6b0", D = "#2e2620";
    if (f === 0) { px(c, o + 4, 11, 1, 3, D); px(c, o + 6, 11, 1, 3, D); px(c, o + 9, 11, 1, 3, D); px(c, o + 11, 11, 1, 3, D); }
    else { px(c, o + 3, 11, 1, 3, D); px(c, o + 7, 11, 1, 3, D); px(c, o + 8, 11, 1, 3, D); px(c, o + 12, 11, 1, 3, D); }
    px(c, o + 3, 6, 9, 6, W); px(c, o + 2, 7, 11, 4, W); px(c, o + 3, 11, 9, 1, Wd);
    for (const [x, y] of [[4, 7], [7, 6], [10, 8], [5, 9], [9, 10]]) px(c, o + x, y, 2, 1, Wd); // the curl of the fleece
    px(c, o + 12, 5, 3, 4, D); px(c, o + 11, 5, 2, 1, W); px(c, o + 13, 6, 1, 1, "#e8c86a"); px(c, o + 11, 7, 1, 1, D);
  });
  strip("ram", (c, o, f) => {
    px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.22)"); const B = "#8a5e3a", P = "#e2d6bc", D = "#3a2a1c", H = "#b8a07a";
    if (f === 0) { px(c, o + 4, 11, 1, 3, D); px(c, o + 6, 11, 1, 3, P); px(c, o + 9, 11, 1, 3, D); px(c, o + 11, 11, 1, 3, P); }
    else { px(c, o + 3, 11, 1, 3, D); px(c, o + 7, 11, 1, 3, P); px(c, o + 8, 11, 1, 3, D); px(c, o + 12, 11, 1, 3, P); }
    px(c, o + 3, 6, 9, 5, B); px(c, o + 4, 10, 7, 1, P); px(c, o + 5, 7, 3, 2, P); // the pale saddle-patch
    px(c, o + 11, 4, 4, 4, B); px(c, o + 14, 6, 1, 2, P); px(c, o + 13, 5, 1, 1, "#1a1210");
    px(c, o + 10, 3, 3, 1, H); px(c, o + 9, 4, 1, 3, H); px(c, o + 10, 7, 2, 1, H); px(c, o + 11, 6, 1, 1, H); // the curled horn
  });
  strip("bear", (c, o, f) => {
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.25)"); const B = "#5a3e28", D = "#3a2818";
    if (f === 0) { px(c, o + 2, 11, 2, 3, D); px(c, o + 10, 11, 2, 3, D); } else { px(c, o + 3, 11, 2, 3, D); px(c, o + 9, 11, 2, 3, D); }
    px(c, o + 1, 5, 12, 7, B); px(c, o + 3, 4, 7, 2, B); px(c, o + 11, 4, 5, 5, B); px(c, o + 15, 6, 1, 2, "#2a1a10");
    px(c, o + 11, 3, 2, 2, B); px(c, o + 14, 3, 1, 1, B); px(c, o + 13, 5, 1, 1, "#1a1008"); px(c, o + 2, 6, 6, 1, "#6a4a32");
  });
  strip("horse", (c, o, f) => {
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.22)"); const B = "#8a5a32", D = "#3a2618";
    if (f === 0) { px(c, o + 3, 10, 1, 4, D); px(c, o + 5, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 2, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 2, 6, 11, 5, B); px(c, o + 12, 2, 2, 6, B); px(c, o + 13, 1, 3, 3, B); px(c, o + 15, 3, 1, 1, "#2a1a10");
    px(c, o + 11, 1, 2, 6, D); px(c, o + 0, 6, 2, 5, D); px(c, o + 14, 2, 1, 1, "#1a1008");
  });
  // A wild bull: dark and heavy-shouldered, pale horns, a pale muzzle; head low, tail swinging.
  strip("bull", (c, o, f) => {
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.25)"); const B = "#3a2a22", D = "#1e1612", L = "#5a4434";
    if (f === 0) { px(c, o + 3, 11, 2, 3, D); px(c, o + 5, 11, 1, 3, D); px(c, o + 10, 11, 2, 3, D); px(c, o + 12, 11, 1, 3, D); }
    else { px(c, o + 2, 11, 2, 3, D); px(c, o + 6, 11, 1, 3, D); px(c, o + 9, 11, 2, 3, D); px(c, o + 13, 11, 1, 3, D); }
    px(c, o + 2, 6, 11, 6, B); px(c, o + 9, 4, 4, 3, B); px(c, o + 3, 6, 6, 1, L); px(c, o + 2, 11, 11, 1, D); // the hump of the shoulders
    px(c, o + 12, 6, 4, 4, B); px(c, o + 15, 8, 1, 2, "#8a7a6a"); px(c, o + 13, 7, 1, 1, "#e8d8a0");
    px(c, o + 12, 4, 1, 2, "#e8dcc2"); px(c, o + 11, 3, 1, 1, "#e8dcc2"); px(c, o + 15, 4, 1, 2, "#e8dcc2"); px(c, o + 16 - 1, 3, 1, 1, "#d8ccb2"); // horns
    px(c, o + 1, 6 + f, 1, 4, D); px(c, o + 0, 9 + f, 1, 2, D); // the tail
  });
  // A viper: low in the grass, a zigzag down its back; it moves in an S, frame to frame.
  strip("snake", (c, o, f) => {
    px(c, o + 2, 14, 12, 1, "rgba(0,0,0,0.18)"); const B = "#8a7650", D = "#3e3020";
    const path = f === 0 ? [[2, 12], [4, 11], [6, 12], [8, 13], [10, 12], [12, 11]] : [[2, 11], [4, 12], [6, 13], [8, 12], [10, 11], [12, 12]];
    for (const [x, y] of path) { px(c, o + x, y, 2, 2, B); px(c, o + x, y, 1, 1, D); }
    px(c, o + 13, 10 + f, 3, 2, B); px(c, o + 14, 10 + f, 1, 1, "#1a1210"); px(c, o + 16 - 1, 11 + f, 1, 1, "#c84a3a"); // the head, an eye, the tongue
  });
  // Pegasus: a white horse with great wings. Frame 0 wings folded along his back, frame 1 wings raised (galloping, flying).
  strip("pegasus", (c, o, f) => {
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.2)"); const W = "#f4f0e8", S = "#c8c4bc", D = "#8a8680", M = "#e8dcc0";
    if (f === 0) { px(c, o + 3, 10, 1, 4, S); px(c, o + 5, 10, 1, 4, S); px(c, o + 10, 10, 1, 4, S); px(c, o + 12, 10, 1, 4, S); }
    else { px(c, o + 2, 10, 1, 3, S); px(c, o + 6, 10, 1, 3, S); px(c, o + 9, 10, 1, 3, S); px(c, o + 13, 10, 1, 3, S); }
    px(c, o + 2, 6, 11, 5, W); px(c, o + 2, 10, 11, 1, S); px(c, o + 12, 2, 2, 6, W); px(c, o + 13, 1, 3, 3, W); px(c, o + 15, 3, 1, 1, D);
    px(c, o + 11, 1, 2, 6, M); px(c, o + 0, 6, 2, 5, M); px(c, o + 14, 2, 1, 1, "#3a3a4a");
    if (f === 0) { px(c, o + 4, 5, 7, 2, "#ffffff"); px(c, o + 4, 7, 6, 1, S); px(c, o + 3, 6, 1, 1, "#ffffff"); }
    else { px(c, o + 6, 0, 2, 6, "#ffffff"); px(c, o + 4, 0, 2, 4, "#ffffff"); px(c, o + 8, 1, 2, 5, S); px(c, o + 2, 1, 2, 2, "#ffffff"); px(c, o + 5, 4, 3, 1, S); }
  });
  // ---- the household's working animals (herd.ts) ----
  const houndDraw = (c: Ctx, o: number, f: number) => { // a lean Laconian hound, tawny with a dark muzzle
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.22)");
    const B = "#b8844a", D = "#4a3220", L = "#d8b07a";
    if (f === 0) { px(c, o + 4, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 3, 10, 1, 4, D); px(c, o + 7, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 3, 7, 10, 4, B); px(c, o + 5, 10, 6, 1, L); px(c, o + 1, 5, 3, 1, B); px(c, o + 0, 4, 1, 2, B);
    px(c, o + 11, 4, 4, 4, B); px(c, o + 15, 6, 1, 2, D); px(c, o + 11, 3, 2, 2, D); px(c, o + 13, 5, 1, 1, "#1a1008");
    px(c, o + 11, 8, 2, 1, "#b04030"); // a red collar
  };
  strip("hound", houndDraw);
  strip("madhound", (c, o, f) => { houndDraw(c, o, f); px(c, o + 14, 7, 2, 1, "#8a1a1a"); px(c, o + 12, 9, 1, 1, "#8a1a1a"); px(c, o + 5, 7, 2, 1, "#8a6a40"); }); // Actaeon's hounds, gone mad: their collars still on, blood at the muzzle
  strip("ox", (c, o, f) => { // a big dun ox with pale horns
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.25)");
    const B = "#a8845a", D = "#5a4028", L = "#c8a878";
    if (f === 0) { px(c, o + 2, 11, 2, 3, D); px(c, o + 5, 11, 2, 3, D); px(c, o + 9, 11, 2, 3, D); px(c, o + 12, 11, 1, 3, D); }
    else { px(c, o + 1, 11, 2, 3, D); px(c, o + 6, 11, 2, 3, D); px(c, o + 8, 11, 2, 3, D); px(c, o + 12, 11, 2, 3, D); }
    px(c, o + 1, 5, 12, 7, B); px(c, o + 2, 10, 10, 1, L); px(c, o + 1, 4, 9, 1, B); px(c, o + 0, 6, 1, 4, D);
    px(c, o + 12, 5, 4, 5, B); px(c, o + 13, 9, 3, 2, L); px(c, o + 14, 6, 1, 1, "#1a1008");
    px(c, o + 11, 3, 1, 2, "#efe6d0"); px(c, o + 15, 3, 1, 2, "#efe6d0"); px(c, o + 10, 2, 1, 1, "#efe6d0");
  });
  strip("donkey", (c, o, f) => { // a grey donkey with long ears and panniers
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.22)");
    const B = "#8a8478", D = "#3a3630", L = "#c8c2b4";
    if (f === 0) { px(c, o + 3, 10, 1, 4, D); px(c, o + 5, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 2, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 2, 6, 11, 5, B); px(c, o + 3, 10, 9, 1, L); px(c, o + 1, 6, 1, 4, D);
    px(c, o + 12, 4, 3, 4, B); px(c, o + 13, 7, 3, 2, L); px(c, o + 12, 1, 1, 3, B); px(c, o + 14, 1, 1, 3, B); px(c, o + 14, 5, 1, 1, "#1a1008");
    px(c, o + 4, 5, 6, 1, D); px(c, o + 4, 6, 3, 4, "#8a6a40"); px(c, o + 8, 6, 3, 4, "#7a5a34"); // the panniers
  });
  strip("steed", (c, o, f) => { // a bay riding horse, bridled, with a red saddle-cloth
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.22)"); const B = "#7a4a2a", D = "#2a1a10";
    if (f === 0) { px(c, o + 3, 10, 1, 4, D); px(c, o + 5, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 2, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 9, 10, 1, 4, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 2, 6, 11, 5, B); px(c, o + 12, 2, 2, 6, B); px(c, o + 13, 1, 3, 3, B); px(c, o + 15, 3, 1, 1, D);
    px(c, o + 11, 1, 2, 6, D); px(c, o + 0, 6, 2, 5, D); px(c, o + 14, 2, 1, 1, "#1a1008");
    px(c, o + 5, 5, 5, 3, "#b03a2a"); px(c, o + 5, 8, 5, 1, "#e0b048"); px(c, o + 13, 3, 3, 1, "#c8a060"); // saddle-cloth and bridle
  });
  strip("bustard", (c, o, f) => {
    px(c, o + 4, 14, 8, 1, "rgba(0,0,0,0.2)"); const B = "#b89a6a";
    px(c, o + (f ? 6 : 7), 11, 1, 3, "#8a7a5a"); px(c, o + (f ? 9 : 8), 11, 1, 3, "#8a7a5a");
    px(c, o + 4, 6, 8, 5, B); px(c, o + 4, 7, 7, 1, "#6a5a3a"); px(c, o + 11, 3, 2, 4, "#c8c0b0"); px(c, o + 12, 2, 2, 2, "#a8a090"); px(c, o + 14, 3, 1, 1, "#d8a030");
  });
  // ---- monsters of the far lands (AEGIS Terata) ----
  strip("siren", (c, o, f) => {
    px(c, o + 4, 14, 8, 1, "rgba(0,0,0,0.2)");
    px(c, o + 5, 8, 6, 5, "#8a6a8a"); px(c, o + (f ? 1 : 2), 6 - f, 4, 3, "#a888a8"); px(c, o + (f ? 11 : 10), 6 - f, 4, 3, "#a888a8");
    px(c, o + 6, 13, 1, 2, "#d8a040"); px(c, o + 9, 13, 1, 2, "#d8a040");
    px(c, o + 6, 2, 4, 5, "#e0b08a"); px(c, o + 5, 1, 6, 2, "#c88a3a"); px(c, o + 5, 3, 1, 4, "#c88a3a"); px(c, o + 7, 4, 1, 1, "#2a1d14"); px(c, o + 8, 6, 1, 1, "#b0404a");
  });
  const sph = canvasTex(scene, "sphinx", 48, 24, (c) => {
    for (const o of [0, 24]) { const f = o ? 1 : 0, B = "#c8a060", D = "#8a6a3a";
      px(c, o + 2, 21, 20, 3, "rgba(0,0,0,0.25)");
      px(c, o + 3, 13, 15, 6, B); px(c, o + 1, 14, 2, 3, D); px(c, o + 0, 13, 2, 1, D);
      for (const [x, k] of [[4, f], [7, -f], [14, -f], [17, f]] as [number, number][]) px(c, o + x + k, 19, 2, 3, D);
      px(c, o + 4, 6 - f * 2, 10, 6, "#d8c8a0"); px(c, o + 5, 4 - f * 2, 8, 3, "#e8dcc0"); // wings
      px(c, o + 16, 6, 6, 8, B); px(c, o + 17, 3, 5, 6, "#e0b08a"); px(c, o + 16, 2, 6, 2, "#3a2a1a"); px(c, o + 16, 4, 1, 6, "#3a2a1a");
      px(c, o + 20, 5, 1, 1, "#1a1210"); px(c, o + 19, 7, 2, 1, "#a04040");
    }
  });
  sph.add(0, 0, 0, 0, 24, 24); sph.add(1, 0, 24, 0, 24, 24);
  strip("lion", (c, o, f) => {
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.25)"); const B = "#c8964a", D = "#7a4a22";
    if (f === 0) { px(c, o + 3, 11, 2, 3, B); px(c, o + 10, 11, 2, 3, B); } else { px(c, o + 4, 11, 2, 3, B); px(c, o + 9, 11, 2, 3, B); }
    px(c, o + 2, 7, 11, 5, B); px(c, o + 0, 6, 2, 1, D); px(c, o + 0, 5, 1, 2, D);
    px(c, o + 10, 3, 6, 7, D); px(c, o + 12, 5, 4, 4, B); px(c, o + 14, 6, 1, 1, "#1a1008"); px(c, o + 15, 8, 1, 1, "#3a2010");
  });
  flyer("stymphalian", "#a87a3a", "#d8a850", "#8a5a2a", "#e8d070", 2);
  flyer("strix", "#4a3a3a", "#2a2026", "#6a5048", "#e8d040", 1);
  // (Dec 31, George) Cattle (light, for tinting to a coat), the Sun's white kine with gilded horns, Geryon and Orthros.
  for (const [key, sun] of [["cow", false], ["suncow", true]] as [string, boolean][]) strip(key, (c, o, f) => {
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.22)"); const B = sun ? "#fbf6ea" : "#e8e0d4", D = sun ? "#d8ccb8" : "#b8ac9c", L = "#fff8f0", H = sun ? "#e8c040" : "#e0d4bc";
    if (f === 0) { px(c, o + 3, 11, 2, 3, D); px(c, o + 5, 11, 1, 3, D); px(c, o + 10, 11, 2, 3, D); px(c, o + 12, 11, 1, 3, D); }
    else { px(c, o + 2, 11, 2, 3, D); px(c, o + 6, 11, 1, 3, D); px(c, o + 9, 11, 2, 3, D); px(c, o + 13, 11, 1, 3, D); }
    px(c, o + 2, 6, 11, 6, B); px(c, o + 3, 6, 8, 1, L); px(c, o + 2, 11, 11, 1, D); px(c, o + 7, 11, 2, 1, "#e8b0a8"); // body (no hump), the udder
    px(c, o + 12, 5, 3, 5, B); px(c, o + 14, 8, 2, 2, D); px(c, o + 15, 8, 1, 1, "#7a5a52"); px(c, o + 13, 6, 1, 1, "#2a1e18"); // a long gentle face
    px(c, o + 12, 4, 1, 1, H); px(c, o + 14, 4, 1, 1, H); px(c, o + 11, 3, 1, 1, H); px(c, o + 15, 3, 1, 1, H); // small horns (gilded, the Sun's)
    px(c, o + 1, 6 + f, 1, 4, D); px(c, o + 0, 9 + f, 1, 2, D);
    if (sun) { px(c, o + 4, 8, 2, 2, "#f0d880"); px(c, o + 9, 7, 1, 1, "#f0d880"); } // a little sun on her flank
  });
  const ger = canvasTex(scene, "geryon", 64, 32, (c) => { // three men from the waist up, on one pair of giant's legs; red all over, like his island and his kine (George)
    for (const o of [0, 32]) { const f = o ? 1 : 0, S = "#c8442c", Sd = "#8a2418", Bz = "#b85a3a", Bd = "#6a2418", R = "#e06040";
      px(c, o + 6, 29, 20, 3, "rgba(0,0,0,0.3)");
      px(c, o + 11 - f, 22, 4, 7, Sd); px(c, o + 17 + f, 22, 4, 7, Sd); px(c, o + 10 - f, 28, 5, 2, Bd); px(c, o + 17 + f, 28, 5, 2, Bd); // legs
      px(c, o + 8, 19, 16, 4, R); px(c, o + 8, 22, 16, 1, "#5a1a14"); // one kilt round the joined waist
      for (const [x, dy] of [[4, 2], [13, 0], [22, 2]] as [number, number][]) {
        px(c, o + x, 10 + dy, 7, 9 - dy, Bz); px(c, o + x + 1, 12 + dy, 5, 1, Bd); px(c, o + x + 1, 15 + dy, 5, 1, Bd); // corselet
        px(c, o + x + 2, 4 + dy, 4, 5, S); px(c, o + x + 1, 2 + dy, 6, 3, Bz); px(c, o + x + 3, 0 + dy, 2, 2, R); px(c, o + x + 3, 5 + dy, 1, 1, "#1a1008"); // head, helmet, crest
      }
      px(c, o + 2, 1 + f, 1, 20, "#6a4a2a"); px(c, o + 2, 0 + f, 1, 2, "#d8d0c0"); // a spear (left)
      px(c, o + 27, 11, 5, 7, "#c8a050"); px(c, o + 28, 12, 3, 5, Bd); // a shield (right)
      px(c, o + 12, 9 + f, 1, 2, S); px(c, o + 20, 9 - f, 1, 2, S);
    }
  });
  ger.add(0, 0, 0, 0, 32, 32); ger.add(1, 0, 32, 0, 32, 32);
  strip("orthros", (c, o, f) => { // a great two-headed hound
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.25)"); const B = "#4a3a32", D = "#2a201c", E = "#e8a020";
    if (f === 0) { px(c, o + 3, 11, 1, 3, D); px(c, o + 5, 11, 1, 3, D); px(c, o + 9, 11, 1, 3, D); px(c, o + 11, 11, 1, 3, D); }
    else { px(c, o + 2, 11, 1, 3, D); px(c, o + 6, 11, 1, 2, D); px(c, o + 8, 11, 1, 2, D); px(c, o + 12, 11, 1, 3, D); }
    px(c, o + 2, 7, 10, 5, B); px(c, o + 0, 6, 2, 2, D); px(c, o + 1, 5, 1, 1, D); // body, tail up
    px(c, o + 11, 3, 4, 4, B); px(c, o + 14, 5, 2, 2, D); px(c, o + 12, 4, 1, 1, E); px(c, o + 11, 2, 1, 1, D); // the upper head
    px(c, o + 11, 7, 4, 3, B); px(c, o + 14, 8, 2, 2, D); px(c, o + 12, 8, 1, 1, E); px(c, o + 15, 9, 1, 1, "#c03030"); // the lower head, teeth bared
  });
  // (Dec 30, George) More of the Terata.
  strip("basilisk", (c, o, f) => { // a small crowned serpent, head raised; frame 1 mid-slither
    px(c, o + 2, 14, 12, 1, "rgba(0,0,0,0.22)"); const B = "#5a6a3a", D = "#3a4626", P = "#e8e0c0";
    if (f === 0) { px(c, o + 2, 12, 9, 2, B); px(c, o + 3, 13, 7, 1, D); px(c, o + 1, 11, 2, 2, B); px(c, o + 9, 9, 2, 3, B); px(c, o + 10, 7, 4, 3, B); }
    else { px(c, o + 1, 12, 3, 2, B); px(c, o + 4, 11, 3, 2, B); px(c, o + 7, 12, 3, 2, B); px(c, o + 9, 10, 2, 3, B); px(c, o + 10, 8, 4, 3, B); }
    px(c, o + 10, f ? 10 : 9, 4, 1, D); px(c, o + 12, f ? 8 : 7, 1, 1, "#f0d020"); px(c, o + 14, f ? 9 : 8, 1, 1, "#a03030"); // eye, tongue
    px(c, o + 10, f ? 6 : 5, 1, 2, P); px(c, o + 12, f ? 5 : 4, 1, 3, P); px(c, o + 13, f ? 6 : 5, 1, 2, P); // the crest
  });
  canvasTex(scene, "withered", 16, 16, (c) => { // dead ground where it passed
    px(c, 2, 4, 12, 9, "rgba(90,82,60,0.45)"); px(c, 4, 3, 8, 11, "rgba(90,82,60,0.35)");
    for (const [x, y] of [[4, 6], [9, 5], [6, 10], [11, 9], [3, 11]]) px(c, x, y, 1, 2, "rgba(150,140,110,0.8)");
  });
  strip("osteoborax", (c, o, f) => { // a hyena grown huge, heavy-jawed, bone-ridged
    px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.28)"); const B = "#7a6a58", D = "#4a3e32", P = "#d8ccb0";
    if (f === 0) { px(c, o + 3, 11, 1, 3, D); px(c, o + 5, 11, 1, 3, D); px(c, o + 10, 11, 1, 3, D); px(c, o + 12, 11, 1, 3, D); }
    else { px(c, o + 2, 11, 1, 3, D); px(c, o + 6, 11, 1, 2, D); px(c, o + 9, 11, 1, 2, D); px(c, o + 13, 11, 1, 3, D); }
    px(c, o + 2, 7, 10, 5, B); px(c, o + 9, 5, 3, 3, B); px(c, o + 0, 7, 2, 2, D); // body high at the shoulder
    for (const x of [3, 5, 7, 9]) px(c, o + x, 6, 1, 1, P); // the bone-ridge
    px(c, o + 11, 4, 4, 5, B); px(c, o + 13, 8, 3, 2, D); px(c, o + 15, 7, 1, 1, P); px(c, o + 12, 5, 1, 1, "#e8a020"); // the great jaw
    px(c, o + 11, 3, 1, 2, D); px(c, o + 4, 9, 1, 1, D); px(c, o + 7, 10, 1, 1, D);
  });
  strip("harpy", (c, o, f) => { // a bird's body, a woman's head; frame 1 wings out
    const B = "#5a4630", D = "#3a2c1e", S = "#d8b890", H = "#1e1612";
    if (f === 0) { px(c, o + 5, 15, 7, 1, "rgba(0,0,0,0.22)"); px(c, o + 5, 8, 6, 5, B); px(c, o + 4, 9, 2, 3, D); px(c, o + 6, 13, 1, 2, "#a08040"); px(c, o + 9, 13, 1, 2, "#a08040"); px(c, o + 6, 15, 2, 1, "#a08040"); px(c, o + 9, 15, 2, 1, "#a08040"); }
    else { px(c, o + 5, 8, 6, 4, B); px(c, o + 0, 5, 5, 3, D); px(c, o + 11, 5, 5, 3, D); px(c, o + 1, 7, 4, 1, B); px(c, o + 11, 7, 4, 1, B); px(c, o + 6, 12, 1, 2, "#a08040"); px(c, o + 9, 12, 1, 2, "#a08040"); }
    px(c, o + 7, 4, 4, 4, S); px(c, o + 6, 3, 5, 2, H); px(c, o + 6, 4, 1, 4, H); px(c, o + 10, 5, 1, 1, "#1a1010"); px(c, o + 9, 7, 2, 1, "#8a3030");
  });
  const gry = canvasTex(scene, "gryphon", 48, 24, (c) => {
    for (const o of [0, 24]) { const f = o ? 1 : 0, B = "#c8964a", D = "#7a5226", W = "#8a6a3a", E = "#f0ece0";
      px(c, o + 2, 21, 20, 3, "rgba(0,0,0,0.25)");
      px(c, o + 3, 13, 14, 6, B); px(c, o + 1, 13, 2, 2, D); px(c, o + 0, 12, 1, 2, D); // lion body and tail tuft
      for (const [x, k] of [[4, f], [7, -f], [13, -f], [16, f]] as [number, number][]) px(c, o + x + k, 19, 2, 3, x > 10 ? "#a07a3a" : D);
      px(c, o + 16, 20, 3, 1, "#e0c060"); // talons
      px(c, o + 3, 6 - f * 3, 12, 6, W); px(c, o + 4, 4 - f * 3, 10, 2, "#a8844a"); for (const x of [4, 7, 10, 13]) px(c, o + x, 11 - f * 3, 1, 2, D); // wings
      px(c, o + 16, 7, 5, 8, E); px(c, o + 17, 4, 5, 5, E); px(c, o + 22, 6, 2, 2, "#e8b030"); px(c, o + 22, 8, 1, 1, "#b08020"); px(c, o + 20, 5, 1, 1, "#1a1008"); px(c, o + 17, 3, 2, 1, E);
    }
  });
  gry.add(0, 0, 0, 0, 24, 24); gry.add(1, 0, 24, 0, 24, 24);
  canvasTex(scene, "gryphonHoard", 20, 12, (c) => { // a nest of sticks and gold
    px(c, 1, 10, 18, 2, "rgba(0,0,0,0.25)"); px(c, 1, 6, 18, 5, "#6a4a2a"); px(c, 3, 5, 14, 2, "#8a6a3a"); for (const x of [2, 6, 11, 15]) px(c, x, 7, 3, 1, "#4a3018");
    for (const [x, y] of [[5, 4], [8, 3], [11, 4], [14, 5], [9, 5], [6, 6]]) { px(c, x, y, 2, 2, "#e8c040"); px(c, x, y, 1, 1, "#fff0a0"); }
  });
  for (const [key, fair] of [["lamia", false], ["lamiaFair", true]] as [string, boolean][]) {
    const t = canvasTex(scene, key, 48, 24, (c) => {
      for (const o of [0, 24]) { const f = o ? 1 : 0, S = "#d8b890", H = "#161014", G = "#4a6a3a", GD = "#2e4626", R = "#5a1e2a", RD = "#3a1018";
        px(c, o + 4, 21, 16, 3, "rgba(0,0,0,0.25)");
        if (fair) { // a woman in a long dark gown, sitting low; the hem hides what she is (frame 1: a tail-tip shows)
          px(c, o + 8, 9, 8, 12, R); px(c, o + 7, 16, 10, 5, R); px(c, o + 7, 20, 10, 1, RD); px(c, o + 9, 10, 1, 9, RD);
          if (f) { px(c, o + 17, 20, 3, 1, G); px(c, o + 19, 19, 1, 1, G); }
          px(c, o + 10, 3, 5, 6, S); px(c, o + 9, 2, 6, 2, H); px(c, o + 9, 3, 1, 8, H); px(c, o + 14, 3, 1, 6, H); px(c, o + 12, 5, 1, 1, "#2a1a1a"); px(c, o + 12, 7, 2, 1, "#a05050");
          px(c, o + 8, 10, 1, 5, S); px(c, o + 16, 10, 1, 4, S);
        } else { // the truth: a woman to the waist, and coils
          px(c, o + 3, 17, 18, 4, G); px(c, o + 2, 18, 3, 2, GD); px(c, o + 5, 15, 8, 3, G); px(c, o + 1, 16 - f, 3, 2, G); px(c, o + 0, 15 - f, 2, 1, GD);
          for (const x of [5, 9, 13, 17]) px(c, o + x, 18, 2, 1, "#8aa060");
          px(c, o + 11, 9, 5, 7, G); px(c, o + 11, 8, 5, 3, S); px(c, o + 10, 2 - f, 6, 6, S); px(c, o + 9, 1 - f, 7, 2, H); px(c, o + 9, 2 - f, 1, 8, H); px(c, o + 15, 2 - f, 2, 7, H);
          px(c, o + 13, 4 - f, 1, 1, "#e0c020"); px(c, o + 12, 6 - f, 3, 1, "#702020"); px(c, o + 9, 9, 2, 1, S); px(c, o + 16, 9, 3, 1, S); px(c, o + 18, 8, 1, 1, S);
        }
      }
    });
    t.add(0, 0, 0, 0, 24, 24); t.add(1, 0, 24, 0, 24, 24);
  }
  strip("panoplite", (c, o, f) => { // helmet, corselet, greaves, shield and spear: no one inside
    px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.25)"); const Bz = "#b08a48", Bd = "#7a5a2a", Sh = "#c8a050";
    if (f === 0) { px(c, o + 6, 11, 1, 3, Bd); px(c, o + 9, 11, 1, 3, Bd); } else { px(c, o + 5, 11, 1, 3, Bd); px(c, o + 10, 11, 1, 3, Bd); }
    px(c, o + 6, 10, 4, 1, "#1a1410"); // the empty space between corselet and greaves
    px(c, o + 5, 5, 6, 5, Bz); px(c, o + 6, 6, 4, 1, Bd); px(c, o + 6, 8, 4, 1, Bd);
    px(c, o + 6, 1, 4, 4, Bz); px(c, o + 7, 2, 2, 2, "#0a0806"); px(c, o + 5, 0, 6, 1, "#a02020"); px(c, o + 7, 0, 2, 1, "#c03030"); // helmet, dark slit, crest
    px(c, o + 10, 4, 5, 7, Sh); px(c, o + 11, 5, 3, 5, Bd); px(c, o + 12, 7, 1, 1, Sh); // the round shield, toward its foe
    px(c, o + 3, 0, 1, 13, "#6a4a2a"); px(c, o + 3, 0, 1, 1, "#d8d0c0"); // the spear
  });
  canvasTex(scene, "panopliteHeap", 16, 16, (c) => {
    px(c, 1, 13, 14, 2, "rgba(0,0,0,0.25)"); px(c, 2, 10, 6, 3, "#b08a48"); px(c, 3, 11, 4, 1, "#7a5a2a"); px(c, 8, 8, 6, 5, "#c8a050"); px(c, 9, 9, 4, 3, "#7a5a2a");
    px(c, 4, 7, 4, 3, "#b08a48"); px(c, 5, 8, 2, 1, "#0a0806"); px(c, 4, 6, 4, 1, "#a02020"); px(c, 13, 0, 1, 12, "#6a4a2a"); px(c, 13, 0, 1, 1, "#d8d0c0");
  });
  canvasTex(scene, "bythoShadow", 32, 14, (c) => { // a long dark shape under the water
    px(c, 4, 4, 24, 6, "rgba(10,20,26,0.55)"); px(c, 2, 5, 28, 4, "rgba(10,20,26,0.45)"); px(c, 8, 3, 14, 8, "rgba(10,20,26,0.4)"); px(c, 0, 6, 3, 2, "rgba(10,20,26,0.35)");
  });
  strip("bythoArms", (c, o, f) => { // pale drowned arms reaching up out of the water
    const P = "#b8c8c0", D = "#7a9088";
    px(c, o + 3, 13, 10, 2, "rgba(20,40,50,0.45)");
    px(c, o + 4, 7 - f, 2, 6 + f, P); px(c, o + 10, 6 + f, 2, 7 - f, P); px(c, o + 3, 5 - f, 2, 3, P); px(c, o + 11, 4 + f, 2, 3, P); px(c, o + 3, 4 - f, 1, 2, D); px(c, o + 12, 3 + f, 1, 2, D);
    px(c, o + 5, 12, 1, 1, D); px(c, o + 10, 12, 1, 1, D);
  });
  const hip = canvasTex(scene, "hippocamp", 48, 16, (c) => { // a horse's foreparts, a fish's tail; frame 1 leaping
    for (const o of [0, 24]) { const f = o ? 1 : 0, B = "#6ab0a8", D = "#3a7a74", M = "#e8f4f0", y = f ? -3 : 0;
      if (!f) px(c, o + 2, 13, 20, 2, "rgba(220,240,250,0.55)"); // its wake
      px(c, o + 1, 9 + y, 4, 2, D); px(c, o + 0, 7 + y, 2, 3, D); px(c, o + 0, 10 + y, 2, 2, D); // tail fin
      px(c, o + 4, 9 + y, 6, 3, B); px(c, o + 9, 7 + y, 7, 5, B); px(c, o + 15, 4 + y, 3, 5, B); px(c, o + 17, 3 + y, 5, 3, B); px(c, o + 21, 4 + y, 2, 2, D);
      px(c, o + 14, 3 + y, 3, 4, M); px(c, o + 13, 5 + y, 2, 3, M); px(c, o + 19, 4 + y, 1, 1, "#102020");
      px(c, o + 13, 12 + y, 1, 2, D); px(c, o + 16, 11 + y - f, 1, 3, D); // forelegs, paddling
      for (const x of [5, 8, 11]) px(c, o + x, 10 + y, 1, 1, "#8ad0c8");
    }
  });
  hip.add(0, 0, 0, 0, 24, 16); hip.add(1, 0, 24, 0, 24, 16);
  // (Dec 31, George) The Phoenix: crimson, gold and deep orange; eyes like banked coals. Frame 0 standing, 1 wings raised.
  const phx = canvasTex(scene, "phoenix", 64, 28, (c) => {
    for (const o of [0, 32]) { const f = o ? 1 : 0, R = "#c8281c", G2 = "#f0b020", O = "#e86818", Y = "#fff0a0", D = "#8a1810";
      px(c, o + 12, 23, 1, 4, "#5a2010"); px(c, o + 18, 23, 1, 4, "#5a2010"); px(c, o + 11, 26, 3, 1, "#5a2010"); px(c, o + 17, 26, 3, 1, "#5a2010"); // legs
      px(c, o + 10, 13, 12, 10, R); px(c, o + 12, 12, 8, 1, R); px(c, o + 12, 15, 7, 6, O); px(c, o + 13, 16, 5, 3, G2); // body, flame-bright breast
      px(c, o + 19, 7, 5, 6, R); px(c, o + 20, 5, 3, 2, O); px(c, o + 21, 3, 1, 2, G2); px(c, o + 23, 4, 1, 2, G2); px(c, o + 19, 4, 1, 2, G2); // head and crest
      px(c, o + 24, 9, 3, 1, G2); px(c, o + 24, 10, 2, 1, "#c88a10"); px(c, o + 22, 8, 1, 1, "#ff9020"); px(c, o + 22, 8, 1, 1, "#ffd040"); // beak, a coal of an eye
      px(c, o + 1, 19, 10, 2, R); px(c, o + 0, 21, 9, 2, O); px(c, o + 2, 23, 8, 2, G2); px(c, o + 4, 25, 5, 1, Y); // the long tail, gold at the tips
      if (!f) { px(c, o + 9, 14, 9, 6, D); px(c, o + 10, 15, 7, 4, R); px(c, o + 11, 19, 6, 1, G2); } // wing folded
      else { // wings raised, flame-feathered
        px(c, o + 6, 2, 4, 12, R); px(c, o + 4, 0, 3, 8, O); px(c, o + 2, 0, 2, 4, G2); px(c, o + 8, 4, 2, 6, G2);
        px(c, o + 25, 2, 4, 11, R); px(c, o + 27, 0, 3, 7, O); px(c, o + 29, 0, 2, 4, G2); px(c, o + 25, 4, 2, 6, G2);
        for (const x of [5, 27]) px(c, o + x, 1, 1, 1, Y);
      }
    }
  });
  phx.add(0, 0, 0, 0, 32, 28); phx.add(1, 0, 32, 0, 32, 28);
  const pyre = canvasTex(scene, "phoenixPyre", 48, 28, (c) => { // its own burning, two flickers
    for (const o of [0, 24]) { const f = o ? 1 : 0;
      px(c, o + 3, 24, 18, 3, "#6a3a1a"); for (const x of [4, 8, 12, 16]) px(c, o + x, 23, 3, 1, "#a86a2a"); // the spice-heap
      px(c, o + 5, 12 + f, 14, 11, "#c8281c"); px(c, o + 7, 6 - f, 10, 7, "#e86818"); px(c, o + 9, 2 + f, 6, 5, "#f0b020"); px(c, o + 11, 0, 2, 3 + f, "#fff0a0");
      px(c, o + 8, 14, 8, 8, "#f0b020"); px(c, o + 10, 16, 4, 5, "#fff0a0"); px(c, o + (f ? 4 : 18), 9, 2, 5, "#e86818"); px(c, o + (f ? 18 : 4), 15, 2, 4, "#f0b020");
    }
  });
  pyre.add(0, 0, 0, 0, 24, 28); pyre.add(1, 0, 24, 0, 24, 28);
  canvasTex(scene, "phoenixAsh", 20, 8, (c) => { px(c, 2, 4, 16, 4, "#8a8278"); px(c, 4, 2, 12, 2, "#a8a096"); px(c, 7, 1, 6, 1, "#c8c0b4"); px(c, 9, 3, 2, 1, "#f06a20"); px(c, 5, 5, 1, 1, "#e8b040"); px(c, 14, 6, 1, 1, "#f06a20"); });
  const arm = canvasTex(scene, "krakenArm", 24, 24, (c) => { // one great arm out of the sea; frame 1 curled over to strike
    for (const o of [0, 12]) { const f = o ? 1 : 0, R = "#8a3a4a", D = "#5a2030", S = "#e8b0b0";
      px(c, o + 1, 21, 10, 3, "rgba(220,240,250,0.55)");
      if (!f) { px(c, o + 4, 4, 4, 18, R); px(c, o + 5, 2, 3, 3, R); px(c, o + 6, 0, 2, 3, R); px(c, o + 4, 6, 1, 15, D); for (const y of [6, 10, 14, 18]) px(c, o + 7, y, 1, 2, S); }
      else { px(c, o + 3, 10, 4, 12, R); px(c, o + 4, 6, 4, 5, R); px(c, o + 6, 3, 4, 4, R); px(c, o + 9, 4, 2, 4, R); px(c, o + 10, 7, 1, 3, D); px(c, o + 3, 12, 1, 9, D); for (const y of [12, 16]) px(c, o + 6, y, 1, 2, S); px(c, o + 7, 5, 1, 1, S); }
    }
  });
  arm.add(0, 0, 0, 0, 12, 24); arm.add(1, 0, 12, 0, 12, 24);
  strip("daimon", (c, o, f) => { // the good daimon: a golden-green serpent, coiled; frame 1 head raised
    px(c, o + 2, 14, 12, 1, "rgba(0,0,0,0.2)"); const B = "#c8b048", D = "#7a8a3a", L = "#f0e090";
    px(c, o + 3, 11, 10, 3, B); px(c, o + 4, 9, 8, 2, D); px(c, o + 5, 12, 6, 1, L); px(c, o + 2, 12, 2, 2, D);
    if (f) { px(c, o + 10, 5, 2, 5, B); px(c, o + 10, 3, 4, 3, B); px(c, o + 12, 4, 1, 1, "#1a1408"); px(c, o + 14, 5, 1, 1, "#b04030"); px(c, o + 10, 6, 1, 1, L); }
    else { px(c, o + 11, 8, 4, 3, B); px(c, o + 13, 9, 1, 1, "#1a1408"); }
    px(c, o + 6, 10, 1, 1, L); px(c, o + 9, 10, 1, 1, L);
  });
  canvasTex(scene, "bonemound", 14, 8, (c) => { px(c, 1, 6, 12, 2, "rgba(0,0,0,0.2)"); px(c, 1, 3, 12, 4, "#6a5a40"); px(c, 3, 2, 8, 2, "#7a6a4c"); px(c, 6, 1, 2, 1, "#8a7a5a"); px(c, 4, 4, 1, 1, "#4a3e2c"); px(c, 9, 5, 1, 1, "#4a3e2c"); });

  // Carrion birds: standing at a carcass (0), and soaring overhead, wings level (1) and lifted (2).
  const carrionBird = (key: string, body: string, dark: string, pale: string, head: string, small: boolean) => {
    const t = canvasTex(scene, key, 48, 16, (c) => {
      const k = small ? 1 : 0;
      // standing, hunched, facing right
      px(c, 4, 14, 8, 1, "rgba(0,0,0,0.22)");
      px(c, 4 + k, 7, 7 - k, 5, body); px(c, 3 + k, 8, 2, 3, dark); px(c, 5 + k, 11, 5, 1, dark);
      px(c, 9, 6, 2, 2, pale); px(c, 10, 4, 2, 3, head); px(c, 12, 5, 1, 1, "#d8c090"); px(c, 12, 6, 1, 1, dark);
      px(c, 7, 12, 1, 2, "#6b5a45"); px(c, 9, 12, 1, 2, "#6b5a45");
      for (const [o, up] of [[16, 0], [32, 1]] as [number, number][]) {
        // soaring, seen from below: broad wings, fingered tips
        const span = small ? 6 : 7, y = 7;
        px(c, o + 8 - span, y - up, span, 2, body); px(c, o + 8, y - up, span, 2, body);
        px(c, o + 8 - span, y - up, 2, 1, dark); px(c, o + 6 + span, y - up, 2, 1, dark);
        px(c, o + 8 - span, y + 1 - up, 1, 1 + up, dark); px(c, o + 7 + span, y + 1 - up, 1, 1 + up, dark);
        px(c, o + 6, y - 1, 4, 4, body); px(c, o + 7, y - 3, 2, 2, head); px(c, o + 7, y + 3, 2, 2, dark);
        if (!small) { px(c, o + 3, y + 1 - up, 3, 1, pale); px(c, o + 10, y + 1 - up, 3, 1, pale); }
      }
    });
    for (let i = 0; i < 3; i++) t.add(i, 0, i * 16, 0, 16, 16);
  };
  carrionBird("vulture", "#5a4434", "#3a2c22", "#e6dccb", "#d8a898", false);
  carrionBird("raven", "#1e1c24", "#0e0c12", "#3a3848", "#2a2832", true);
  strip("bird", (c, o, f) => {
    if (f === 0) {
      px(c, o + 6, 14, 5, 1, "rgba(0,0,0,0.2)");
      px(c, o + 6, 10, 4, 3, "#8a6a4a"); px(c, o + 9, 9, 2, 2, "#6b4a2b"); px(c, o + 11, 10, 1, 1, "#e0b04a");
      px(c, o + 5, 10, 1, 2, "#5a4632"); px(c, o + 7, 12, 2, 1, "#c9b48f");
    } else {
      px(c, o + 6, 7, 4, 3, "#8a6a4a"); px(c, o + 9, 6, 2, 2, "#6b4a2b"); px(c, o + 11, 7, 1, 1, "#e0b04a");
      px(c, o + 3, 5, 4, 1, "#6b4a2b"); px(c, o + 9, 5, 4, 1, "#6b4a2b"); px(c, o + 2, 4, 2, 1, "#5a4632"); px(c, o + 12, 4, 2, 1, "#5a4632");
    }
  });

  // A straw skep hive, the goats' manger and water trough (empty, then full).
  { const t = canvasTex(scene, "pl_Beehive", 32, 20, (c) => {
      for (const [o, full] of [[0, false], [16, true]] as [number, boolean][]) {
        px(c, o + 2, 18, 12, 2, "rgba(0,0,0,0.22)"); px(c, o + 1, 16, 14, 3, "#9a948a");
        const straw = full ? "#d9b25e" : "#bfae86", band = full ? "#b38f48" : "#9a8a66";
        px(c, o + 2, 6, 12, 10, straw); px(c, o + 4, 3, 8, 3, straw); px(c, o + 6, 1, 4, 2, straw);
        for (const y of [4, 7, 10, 13]) px(c, o + 2, y, 12, 1, band);
        px(c, o + 7, 13, 3, 3, full ? "#3a2c22" : "#5a4a3a");
        if (full) { px(c, o + 4, 10, 1, 1, "#2a2016"); px(c, o + 12, 8, 1, 1, "#2a2016"); px(c, o + 9, 11, 1, 1, "#f2c14e"); }
      } });
    t.add(0, 0, 0, 0, 16, 20); t.add(1, 0, 16, 0, 16, 20); }
  canvasTex(scene, "swarmcluster", 10, 12, (c) => { px(c, 4, 0, 2, 2, "#5a4a2a"); px(c, 2, 2, 6, 4, "#3a2c1a"); px(c, 1, 5, 8, 4, "#2e2214"); px(c, 3, 9, 4, 2, "#3a2c1a"); px(c, 3, 3, 1, 1, "#f2c14e"); px(c, 6, 6, 1, 1, "#f2c14e"); px(c, 4, 8, 1, 1, "#f2c14e"); });
  canvasTex(scene, "hive", 16, 20, (c) => {
    px(c, 2, 18, 12, 2, "rgba(0,0,0,0.22)"); px(c, 1, 16, 14, 3, "#8a5f35");
    px(c, 2, 6, 12, 10, "#d9b25e"); px(c, 4, 3, 8, 3, "#d9b25e"); px(c, 6, 1, 4, 2, "#d9b25e");
    for (const y of [4, 7, 10, 13]) px(c, 2, y, 12, 1, "#b38f48");
    px(c, 7, 13, 3, 3, "#3a2c22");
  });
  const two = (key: string, w: number, h: number, draw: (c: Ctx, o: number, full: boolean) => void) => {
    const t = canvasTex(scene, key, w * 2, h, (c) => { draw(c, 0, false); draw(c, w, true); });
    t.add(0, 0, 0, 0, w, h); t.add(1, 0, w, 0, w, h);
  };
  two("manger", 16, 12, (c, o, full) => {
    px(c, o + 1, 4, 14, 7, "#8a5f35"); px(c, o + 2, 5, 12, 4, "#5a3d22"); px(c, o + 1, 10, 2, 2, "#6b4a2b"); px(c, o + 13, 10, 2, 2, "#6b4a2b");
    if (full) { px(c, o + 2, 3, 12, 4, "#c4a35a"); px(c, o + 4, 2, 3, 1, "#d9c27a"); px(c, o + 9, 2, 4, 1, "#9aa04a"); }
  });
  two("trough", 16, 10, (c, o, full) => {
    px(c, o + 1, 3, 14, 6, "#a49e91"); px(c, o + 1, 2, 14, 2, "#c4bdae"); px(c, o + 2, 4, 12, 3, full ? "#3f7fa0" : "#6c675e");
    if (full) px(c, o + 4, 4, 3, 1, "#8fc4dc");
  });

  // Crops: four growth stages each, plus a shared withered frame.
  const cropIds = Object.keys(CROPS);
  // A failed planting (tending.ts) withers where it stood, at the size it reached: the same plant, gone brown and
  // dry, and slumped a pixel toward the soil.
  const wOff = (cropIds.length * 4 + 1) * 16;
  const sOff = wOff + 16 * cropIds.length * 3; // then the sickly ones, yellowed (stages 1 and 2)
  const crops = canvasTex(scene, "crops", sOff + 16 * cropIds.length * 2, 16, (c) => {
    cropIds.forEach((id, i) => { for (let st = 0; st < 4; st++) drawCrop(c, (i * 4 + st) * 16, id, st); });
    const o = cropIds.length * 4 * 16;
    px(c, o + 7, 8, 1, 6, "#8a6a3a"); px(c, o + 4, 9, 3, 1, "#8a6a3a"); px(c, o + 8, 7, 4, 1, "#7a5a33"); px(c, o + 5, 12, 6, 1, "#6b4a2b");
    const dry = ["#5b5242", "#857a62", "#a89c7c", "#c6b994", "#ddd1aa"]; /* (dead straw: paler than the soil, so a failed planting shows) */
    cropIds.forEach((id, i) => { for (let st = 1; st < 4; st++) {
      const src = c.getImageData((i * 4 + st) * 16, 0, 16, 16), out = c.createImageData(16, 16);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const a = (y * 16 + x) * 4; if (src.data[a + 3] < 128) continue;
        const ty = y < 15 && y >= 4 ? y + 1 : y; // the stalks slump
        const l = (src.data[a] * 0.3 + src.data[a + 1] * 0.55 + src.data[a + 2] * 0.15) / 255;
        const hex = dry[Math.min(dry.length - 1, Math.floor(l * dry.length * 1.1))], b = (ty * 16 + x) * 4;
        out.data[b] = parseInt(hex.slice(1, 3), 16); out.data[b + 1] = parseInt(hex.slice(3, 5), 16); out.data[b + 2] = parseInt(hex.slice(5, 7), 16); out.data[b + 3] = 255;
      }
      c.putImageData(out, wOff + (i * 3 + st - 1) * 16, 0);
    } });
    cropIds.forEach((id, i) => { for (let st = 1; st < 3; st++) {
      const img = c.getImageData((i * 4 + st) * 16, 0, 16, 16), d = img.data;
      for (let a = 0; a < d.length; a += 4) if (d[a + 3] && d[a + 1] > d[a] && d[a + 1] > d[a + 2]) { // the green goes yellow and pale
        const g = d[a + 1]; d[a] = Math.min(255, Math.round(g * 1.05 + 30)); d[a + 1] = Math.min(255, Math.round(g * 0.95 + 25)); d[a + 2] = Math.round(d[a + 2] * 0.4);
      }
      c.putImageData(img, sOff + (i * 2 + st - 1) * 16, 0);
    } });
  });
  cropIds.forEach((id, i) => { for (let st = 0; st < 4; st++) crops.add(`${id}_${st}`, 0, (i * 4 + st) * 16, 0, 16, 16); });
  cropIds.forEach((id, i) => { for (let st = 1; st < 4; st++) crops.add(`${id}_w${st}`, 0, wOff + (i * 3 + st - 1) * 16, 0, 16, 16); });
  cropIds.forEach((id, i) => { for (let st = 1; st < 3; st++) crops.add(`${id}_s${st}`, 0, sOff + (i * 2 + st - 1) * 16, 0, 16, 16); });
  crops.add("withered", 0, cropIds.length * 64, 0, 16, 16);

  // The old grapevine on its frame: bare, then hung with grapes.
  const vine = canvasTex(scene, "vine", 32, 24, (c) => {
    for (const o of [0, 16]) {
      px(c, o + 1, 4, 2, 20, "#6b4a2b"); px(c, o + 13, 4, 2, 20, "#6b4a2b"); px(c, o, 3, 16, 2, "#8a5f35");
      px(c, o + 7, 8, 2, 16, "#5a3d22");
      px(c, o + 1, 0, 14, 6, "#5e7f34"); px(c, o + 3, 5, 10, 4, "#4f6b2c"); px(c, o + 2, 1, 3, 2, "#71953f"); px(c, o + 10, 2, 3, 2, "#71953f");
      if (o) { for (const [x, y] of [[3, 6], [10, 7], [6, 9]]) { px(c, o + x, y, 3, 3, "#5a2d5e"); px(c, o + x + 1, y + 3, 1, 1, "#5a2d5e"); px(c, o + x, y, 1, 1, "#8a5a8e"); } }
    }
  });
  vine.add(0, 0, 0, 0, 16, 24); vine.add(1, 0, 16, 0, 16, 24);

  // Forage: each plant or deposit, and the overlay of what it bears (drawn only once you know the plant).
  const fids = Object.keys(FORAGE);
  const fr = canvasTex(scene, "forage", 32 * fids.length, 16, (c) => fids.forEach((id, i) => { drawForage(c, i * 32, id, false); drawForage(c, i * 32 + 16, id, true); }));
  fids.forEach((id, i) => { fr.add(id, 0, i * 32, 0, 16, 16); fr.add(`${id}_fruit`, 0, i * 32 + 16, 0, 16, 16); });

  // Villagers: one frame each, facing you; strangers by their look.
  const vids = Object.keys(VILLAGERS);
  const looks = ["beggar", "traveler", "shepherd", "potter", "bard", "tiresias"];
  const people = canvasTex(scene, "people", 16 * (vids.length + looks.length), 16, (c) => {
    vids.forEach((id, i) => drawPerson(c, i * 16, VILLAGERS[id].look));
    looks.forEach((l, i) => drawStranger(c, (vids.length + i) * 16, l));
  });
  vids.forEach((id, i) => people.add(id, 0, i * 16, 0, 16, 16));
  looks.forEach((l, i) => people.add(l, 0, (vids.length + i) * 16, 0, 16, 16));

  // The Mythborn: a Naiad, and satyrs in two dancing frames.
  canvasTex(scene, "naiad", 16, 16, (c) => {
    px(c, 5, 14, 6, 2, "rgba(40,100,140,0.35)");
    px(c, 5, 6, 6, 8, "rgba(170,220,235,0.9)"); px(c, 5, 10, 6, 4, "rgba(120,190,215,0.9)");
    px(c, 6, 1, 4, 5, "#d8eef0"); px(c, 5, 1, 6, 2, "#3a8a8a"); px(c, 4, 2, 2, 8, "#3a8a8a"); px(c, 10, 2, 2, 8, "#3a8a8a");
    px(c, 7, 3, 1, 1, "#1a4a5a"); px(c, 8, 3, 1, 1, "#1a4a5a"); px(c, 7, 0, 2, 1, "#f2e6c9");
  });
  const sat = canvasTex(scene, "satyr", 64, 16, (c) => {
    for (const o of [0, 16]) {
      const f = o ? 1 : 0;
      px(c, o + 5, 14, 6, 2, "rgba(0,0,0,0.22)");
      px(c, o + 5 + f, 10, 2, 4, "#6b4a2b"); px(c, o + 9 - f, 10, 2, 4, "#6b4a2b"); px(c, o + 5 + f, 13, 2, 1, "#2a1d14"); px(c, o + 9 - f, 13, 2, 1, "#2a1d14");
      px(c, o + 5, 5, 6, 6, "#c98e62"); px(c, o + 5, 9, 6, 2, "#7a5a3a");
      px(c, o + 6, 1, 4, 4, "#c98e62"); px(c, o + 6, 1, 4, 1, "#4a3324"); px(c, o + 5, 0, 1, 2, "#e8dcc2"); px(c, o + 10, 0, 1, 2, "#e8dcc2");
      px(c, o + 7, 3, 1, 1, "#2a1d14"); px(c, o + 8, 3, 1, 1, "#2a1d14"); px(c, o + 6, 5, 4, 1, "#4a3324");
      px(c, o + 5, 1, 6, 1, "#5e7f34"); // ivy crown
      px(c, o + (f ? 11 : 3), 4, 2, 2, "#c98e62"); px(c, o + (f ? 3 : 11), 6, 2, 2, "#c98e62");
    }
    // dancing: 2, arms flung up and a hoof kicked out; 3, mid-leap, hooves tucked and arms wide (he leaves his shadow behind: the image is lifted in play)
    for (const [o, leap] of [[32, 0], [48, 1]] as [number, number][]) {
      if (leap) { px(c, o + 4, 11, 3, 2, "#6b4a2b"); px(c, o + 9, 11, 3, 2, "#6b4a2b"); px(c, o + 4, 13, 2, 1, "#2a1d14"); px(c, o + 10, 13, 2, 1, "#2a1d14"); }
      else { px(c, o + 6, 10, 2, 4, "#6b4a2b"); px(c, o + 6, 13, 2, 1, "#2a1d14"); px(c, o + 9, 10, 3, 2, "#6b4a2b"); px(c, o + 12, 11, 2, 1, "#2a1d14"); }
      px(c, o + 5, 5, 6, 6, "#c98e62"); px(c, o + 5, 9, 6, 2, "#7a5a3a");
      px(c, o + 6, 1, 4, 4, "#c98e62"); px(c, o + 6, 1, 4, 1, "#4a3324"); px(c, o + 5, 0, 1, 2, "#e8dcc2"); px(c, o + 10, 0, 1, 2, "#e8dcc2");
      px(c, o + 7, 3, 1, 1, "#2a1d14"); px(c, o + 8, 3, 1, 1, "#2a1d14"); px(c, o + 7, 4, 2, 1, "#8a4a3a"); // grinning
      px(c, o + 5, 1, 6, 1, "#5e7f34");
      if (leap) { px(c, o + 1, 5, 4, 2, "#c98e62"); px(c, o + 11, 5, 4, 2, "#c98e62"); }
      else { px(c, o + 3, 1, 2, 4, "#c98e62"); px(c, o + 11, 1, 2, 4, "#c98e62"); }
    }
  });
  // The tall trees (main.ts dressTall): drawn standing over their squares, the foot of the trunk on the square's lower edge.
  // The cypress, as by the village shrine, in two heights.
  const cyp = canvasTex(scene, "tree_cypress", 24, 40, (c) => {
    for (const [o, h] of [[0, 38], [12, 31]] as [number, number][]) {
      const t = 40 - h;
      px(c, o + 1, 37, 10, 3, "rgba(0,0,0,0.22)"); px(c, o + 5, 34, 2, 4, "#5a3d22");
      px(c, o + 5, t, 2, 3, "#2e5a2a"); px(c, o + 4, t + 2, 4, 6, "#2e5a2a"); px(c, o + 3, t + 6, 6, Math.round(h * 0.38), "#2e5a2a"); px(c, o + 2, t + Math.round(h * 0.42), 8, 35 - t - Math.round(h * 0.42), "#2e5a2a");
      px(c, o + 4, t + 6, 2, Math.round(h * 0.5), "#3e6e34"); px(c, o + 7, t + Math.round(h * 0.5), 1, Math.round(h * 0.25), "#244a22"); px(c, o + 6, t + 3, 1, 3, "#3e6e34");
    }
  });
  cyp.add(0, 0, 0, 0, 12, 40); cyp.add(1, 0, 12, 0, 12, 40);
  // A plane tree by the water: a broad crown, a pale mottled trunk.
  canvasTex(scene, "tree_plane", 32, 36, (c) => {
    px(c, 5, 32, 22, 4, "rgba(0,0,0,0.22)");
    px(c, 14, 18, 5, 16, "#b8ad94"); px(c, 15, 22, 2, 3, "#8a8270"); px(c, 16, 27, 2, 2, "#d4ccb8"); px(c, 12, 31, 9, 3, "#a89e86");
    const blob = (x: number, y: number, w: number, h: number, col: string) => { px(c, x + 2, y, w - 4, h, col); px(c, x, y + 2, w, h - 4, col); };
    blob(1, 5, 30, 16, "#4a7a2a"); blob(5, 1, 22, 10, "#5a8a2a"); blob(2, 14, 12, 8, "#4a7a2a"); blob(18, 14, 12, 8, "#4a7a2a");
    blob(6, 3, 8, 5, "#6f9a3a"); blob(18, 6, 9, 5, "#6f9a3a"); px(c, 4, 12, 3, 2, "#3a6a22"); px(c, 24, 16, 3, 2, "#3a6a22"); px(c, 14, 8, 3, 2, "#3a6a22");
  });
  // A willow at the water's edge: a short trunk, and long trailing fronds, silver-green.
  canvasTex(scene, "tree_willow", 28, 28, (c) => {
    px(c, 4, 25, 20, 3, "rgba(0,0,0,0.22)"); px(c, 12, 12, 4, 14, "#6b5a45"); px(c, 13, 16, 1, 4, "#4e4232");
    px(c, 5, 2, 18, 8, "#6f8f44"); px(c, 3, 4, 22, 5, "#6f8f44"); px(c, 8, 0, 12, 3, "#7f9f4c");
    for (const [x, len] of [[3, 14], [5, 18], [7, 12], [9, 19], [11, 15], [16, 16], [18, 20], [20, 13], [22, 17], [24, 12]] as [number, number][]) { px(c, x, 6, 1, len, "#8aaa5a"); px(c, x, 6 + len - 2, 1, 2, "#a8c070"); }
    px(c, 6, 3, 4, 2, "#9ab868"); px(c, 16, 2, 4, 2, "#9ab868");
  });
  // The Hydra (main.ts setupHydra): its coiled body in the pool; a head on its long neck (frame 0 swaying, 1 jaws wide); a stump, raw or seared.
  canvasTex(scene, "hydra", 64, 36, (c) => {
    const B = "#3e5a3a", D = "#2a3e28", L = "#6a8a52", Y = "#a8b070";
    px(c, 4, 30, 56, 5, "rgba(20,40,40,0.35)"); // its shadow in the water
    px(c, 6, 18, 52, 14, B); px(c, 2, 22, 60, 8, B); px(c, 10, 14, 44, 6, B); // the coils
    px(c, 8, 26, 48, 3, Y); px(c, 14, 20, 36, 2, L); px(c, 4, 28, 10, 2, D); px(c, 50, 28, 10, 2, D);
    for (let x = 8; x < 56; x += 5) px(c, x, 23 + (x % 2), 2, 1, D); // scales
    for (let x = 12; x < 52; x += 6) px(c, x + 2, 17, 2, 1, D);
    px(c, 52, 12, 8, 6, B); px(c, 58, 10, 4, 4, B); px(c, 60, 8, 3, 3, D); // the tail curling up out of the water
    px(c, 0, 31, 64, 1, "#8ac8d8"); px(c, 6, 33, 10, 1, "#8ac8d8"); px(c, 44, 33, 12, 1, "#8ac8d8"); // ripples
  });
  const hh = canvasTex(scene, "hydrahead", 28, 28, (c) => {
    for (const o of [0, 14]) {
      const open = o ? 1 : 0, B = "#3e5a3a", D = "#2a3e28", Y = "#a8b070";
      for (let y = 8; y < 28; y++) { const x = 5 + Math.round(Math.sin(y / 5) * 1.5); px(c, o + x, y, 4, 1, B); px(c, o + x + 1, y, 1, 1, Y); } // the neck
      px(c, o + 3, 2, 8, 7, B); px(c, o + 2, 4, 10, 4, B); px(c, o + 4, 1, 5, 2, D); // the head
      px(c, o + 4, 4, 1, 1, "#e8302a"); px(c, o + 9, 4, 1, 1, "#e8302a"); // eyes
      if (open) { px(c, o + 3, 8, 8, 3, "#5a1a1a"); px(c, o + 4, 8, 1, 2, "#f2ece0"); px(c, o + 9, 8, 1, 2, "#f2ece0"); px(c, o + 6, 10, 2, 1, "#c84a6a"); }
      else { px(c, o + 3, 8, 8, 1, D); px(c, o + 7, 9, 1, 2, "#c84a6a"); }
      px(c, o + 1, 3, 2, 1, D); px(c, o + 11, 3, 2, 1, D); // frills
    }
  });
  hh.add(0, 0, 0, 0, 14, 28); hh.add(1, 0, 14, 0, 14, 28);
  const hs = canvasTex(scene, "hydrastump", 20, 10, (c) => {
    for (const o of [0, 10]) { px(c, o + 3, 3, 4, 7, "#3e5a3a"); px(c, o + 3, 2, 4, 2, o ? "#2a2420" : "#b0302a"); px(c, o + 4, 1, 2, 1, o ? "#4a4440" : "#e04a3a"); if (!o) px(c, o + 5, 4, 1, 3, "#8a2020"); }
  });
  hs.add(0, 0, 0, 0, 10, 10); hs.add(1, 0, 10, 0, 10, 10);
  // The Gorgon: a winged woman, bronze-green skin, a purple chiton, serpents for hair; frame 1 wings raised, hair writhing.
  const gor = canvasTex(scene, "gorgon", 32, 22, (c) => {
    for (const o of [0, 16]) {
      const f = o ? 1 : 0, S = "#7a9a6a", W = "#c8a050";
      px(c, o + 4, 20, 8, 2, "rgba(0,0,0,0.22)");
      if (f) { px(c, o + 0, 4, 4, 6, W); px(c, o + 12, 4, 4, 6, W); px(c, o + 1, 3, 2, 1, W); px(c, o + 13, 3, 2, 1, W); } else { px(c, o + 1, 8, 3, 7, W); px(c, o + 12, 8, 3, 7, W); }
      px(c, o + 5, 9, 6, 9, "#6a3a7a"); px(c, o + 5, 13, 6, 1, W); px(c, o + 6, 18, 2, 2, S); px(c, o + 9, 18, 2, 2, S); // chiton, belt, feet
      px(c, o + 4, 10, 1, 4, S); px(c, o + 11, 10, 1, 4, S); // arms
      px(c, o + 5, 3, 6, 6, S); px(c, o + 6, 5, 1, 1, "#f2e060"); px(c, o + 9, 5, 1, 1, "#f2e060"); px(c, o + 6, 7, 4, 1, "#3a2a2a"); px(c, o + 7, 8, 2, 1, "#f2ece0"); // face: gold eyes, a fanged mouth
      for (const [x, y] of (f ? [[4, 1], [6, 0], [8, 0], [10, 1], [11, 3], [3, 3]] : [[4, 2], [6, 1], [9, 1], [11, 2], [12, 4], [3, 4]]) as [number, number][]) { px(c, o + x, y, 1, 2, "#3a6a2a"); px(c, o + x, y, 1, 1, "#6a9a4a"); } // the serpents
    }
  });
  gor.add(0, 0, 0, 0, 16, 22); gor.add(1, 0, 16, 0, 16, 22);
  // Statues in the Gorgon's ruin, all of them once alive: a hoplite with his shield up, a man shielding his eyes, a crouching
  // man, a boar, a deer, a hound. Grey stone, lichened.
  const st = canvasTex(scene, "gstatue", 6 * 18, 24, (c) => {
    const G1 = "#a49e91", G2 = "#8a857a", G3 = "#c4bdae", LI = "#8a9a5a";
    for (let k = 0; k < 6; k++) {
      const o = k * 18; px(c, o + 3, 21, 12, 3, "rgba(0,0,0,0.22)");
      if (k < 3) px(c, o + 4, 19, 10, 3, G2); // a plinth for the men
      if (k === 0) { px(c, o + 7, 4, 4, 4, G1); px(c, o + 7, 3, 4, 1, G3); px(c, o + 6, 8, 6, 8, G1); px(c, o + 7, 16, 2, 3, G2); px(c, o + 10, 16, 2, 3, G2); px(c, o + 2, 8, 5, 7, G3); px(c, o + 3, 9, 3, 5, G1); px(c, o + 13, 0, 1, 16, G2); }
      if (k === 1) { px(c, o + 7, 5, 4, 4, G1); px(c, o + 6, 9, 6, 7, G1); px(c, o + 7, 16, 2, 3, G2); px(c, o + 10, 16, 2, 3, G2); px(c, o + 5, 5, 3, 2, G3); px(c, o + 4, 6, 2, 4, G1); px(c, o + 12, 9, 2, 5, G1); px(c, o + 8, 7, 2, 1, "#5a554e"); }
      if (k === 2) { px(c, o + 6, 10, 4, 4, G1); px(c, o + 5, 13, 8, 5, G1); px(c, o + 4, 17, 10, 2, G2); px(c, o + 10, 11, 3, 3, G3); px(c, o + 7, 11, 1, 1, "#5a554e"); }
      if (k === 3) { px(c, o + 2, 14, 13, 5, G1); px(c, o + 13, 13, 4, 4, G1); px(c, o + 15, 15, 2, 1, G3); px(c, o + 3, 19, 2, 2, G2); px(c, o + 12, 19, 2, 2, G2); px(c, o + 3, 13, 10, 1, G3); }
      if (k === 4) { px(c, o + 3, 12, 10, 5, G1); px(c, o + 12, 7, 3, 6, G1); px(c, o + 13, 5, 4, 3, G1); px(c, o + 12, 2, 1, 4, G2); px(c, o + 15, 2, 1, 3, G2); px(c, o + 4, 17, 1, 4, G2); px(c, o + 11, 17, 1, 4, G2); }
      if (k === 5) { px(c, o + 3, 13, 9, 4, G1); px(c, o + 11, 10, 4, 4, G1); px(c, o + 15, 12, 1, 2, G2); px(c, o + 4, 17, 1, 3, G2); px(c, o + 10, 17, 1, 3, G2); px(c, o + 1, 12, 3, 1, G1); }
      px(c, o + 5 + (k % 3), 14 - (k % 2), 2, 1, LI); px(c, o + 9, 18 - (k % 2), 2, 1, LI); // lichen
    }
  });
  for (let k = 0; k < 6; k++) st.add(k, 0, k * 18, 0, 18, 24);
  // Hints of far places (main.ts setupHint): a signpost to a citadel, its board pointing west, east, or carved square-on;
  // a stag dead of the Hydra's venom in a ring of withered grass; a winged horse's feather.
  const ws = canvasTex(scene, "waysign", 3 * 18, 26, (c) => {
    const W1 = "#8a6440", W2 = "#6a4a2e", B1 = "#c8a878", B2 = "#a8885a", INK = "#4a2e1a";
    for (let k = 0; k < 3; k++) {
      const o = k * 18; px(c, o + 5, 23, 8, 3, "rgba(0,0,0,0.22)");
      px(c, o + 8, 6, 2, 18, W1); px(c, o + 9, 6, 1, 18, W2); px(c, o + 6, 22, 2, 2, "#9a948a"); px(c, o + 10, 23, 3, 1, "#8a8780");
      if (k < 2) {
        const L = k === 0, x0 = L ? o + 3 : o + 4;
        px(c, x0, 4, 11, 5, B1); px(c, x0, 8, 11, 1, B2); px(c, L ? o + 2 : o + 15, 5, 1, 3, B1); px(c, L ? o + 1 : o + 16, 6, 1, 1, B1);
        for (const dx of [2, 4, 5, 7, 9]) px(c, x0 + dx, 6, 1, 1, INK); px(c, x0 + 3, 5, 1, 1, INK); px(c, x0 + 8, 5, 1, 1, INK);
      } else { px(c, o + 4, 3, 10, 7, B1); px(c, o + 4, 9, 10, 1, B2); px(c, o + 5, 2, 8, 1, B1); for (const dx of [6, 8, 9, 11]) px(c, o + dx, 5, 1, 2, INK); px(c, o + 7, 7, 4, 1, INK); }
    }
  });
  for (let k = 0; k < 3; k++) ws.add(k, 0, k * 18, 0, 18, 26);
  canvasTex(scene, "hydrabones", 28, 14, (c) => {
    px(c, 1, 5, 26, 8, "#6a6a3a"); px(c, 3, 4, 22, 1, "#7a7444"); px(c, 2, 12, 24, 1, "#5a5a30"); // the withered ring
    px(c, 7, 7, 13, 4, "#2a2a22"); px(c, 8, 6, 11, 1, "#3a3a2a"); px(c, 9, 8, 9, 1, "#4a5a2a"); // the blackened carcass, a green sheen
    for (const x of [9, 11, 13, 15, 17]) px(c, x, 7, 1, 3, "#d8d0bc"); // ribs
    px(c, 19, 6, 4, 3, "#2a2a22"); px(c, 22, 7, 1, 1, "#d8d0bc"); px(c, 20, 3, 1, 3, "#c4bcaa"); px(c, 22, 2, 1, 4, "#c4bcaa"); px(c, 21, 2, 1, 1, "#c4bcaa"); px(c, 23, 3, 1, 1, "#c4bcaa"); // head and antlers
    px(c, 5, 10, 3, 1, "#2a2a22"); px(c, 8, 11, 1, 2, "#d8d0bc"); px(c, 18, 11, 1, 2, "#d8d0bc");
  });
  canvasTex(scene, "pfeather", 16, 8, (c) => {
    px(c, 1, 6, 14, 2, "rgba(0,0,0,0.15)");
    px(c, 2, 4, 12, 1, "#e8e4d8"); px(c, 3, 2, 10, 2, "#ffffff"); px(c, 4, 1, 7, 1, "#f4f0ff"); px(c, 3, 5, 9, 1, "#f4f0e8"); px(c, 13, 3, 2, 1, "#ffffff");
    px(c, 1, 4, 13, 1, "#c8c0a8"); px(c, 0, 5, 2, 1, "#a89a78"); // the quill
  });
  // A dancer's shadow, left on the grass when he leaps.
  canvasTex(scene, "danceshadow", 8, 2, (c) => { px(c, 1, 0, 6, 2, "rgba(0,0,0,0.2)"); px(c, 0, 0, 8, 1, "rgba(0,0,0,0.12)"); });
  sat.add(0, 0, 0, 0, 16, 16); sat.add(1, 0, 16, 0, 16, 16); sat.add(2, 0, 32, 0, 16, 16); sat.add(3, 0, 48, 0, 16, 16);

  // The wild folk (wildfolk.ts): a dryad, an oread, a nymph bathing; a sleeping satyr; a Nereid, a triton, a netted triton.
  const nym = canvasTex(scene, "nymphs", 48, 16, (c) => {
    // dryad: bark-brown gown, leafy green hair
    px(c, 5, 14, 6, 2, "rgba(0,0,0,0.2)"); px(c, 5, 6, 6, 8, "#7a5a36"); px(c, 6, 7, 1, 6, "#5e4426"); px(c, 9, 8, 1, 5, "#5e4426");
    px(c, 6, 1, 4, 5, "#d8c49a"); px(c, 4, 0, 8, 3, "#4e7a2a"); px(c, 4, 2, 2, 7, "#4e7a2a"); px(c, 10, 2, 2, 6, "#4e7a2a"); px(c, 5, 0, 2, 1, "#7aa83e"); px(c, 10, 1, 1, 1, "#7aa83e");
    px(c, 7, 3, 1, 1, "#2a3a14"); px(c, 8, 3, 1, 1, "#2a3a14"); px(c, 3, 9, 2, 1, "#4e7a2a");
    // oread: stone-grey gown, pale hair blowing
    const o = 16; px(c, o + 5, 14, 6, 2, "rgba(0,0,0,0.2)"); px(c, o + 5, 6, 6, 8, "#a8a49a"); px(c, o + 5, 11, 6, 3, "#8c887e"); px(c, o + 4, 7, 1, 3, "#e0d0b0");
    px(c, o + 6, 1, 4, 5, "#ecdcc0"); px(c, o + 5, 0, 6, 2, "#e8e4d8"); px(c, o + 10, 1, 3, 2, "#e8e4d8"); px(c, o + 12, 3, 2, 1, "#e8e4d8"); px(c, o + 5, 2, 1, 5, "#e8e4d8");
    px(c, o + 7, 3, 1, 1, "#3a3a4a"); px(c, o + 8, 3, 1, 1, "#3a3a4a");
    // bathing: head and shoulders over the water, ripples round
    const b = 32; px(c, b + 2, 11, 12, 1, "rgba(220,240,250,0.7)"); px(c, b + 4, 13, 8, 1, "rgba(220,240,250,0.5)");
    px(c, b + 5, 8, 6, 3, "#e0b896"); px(c, b + 6, 3, 4, 5, "#e8c4a0"); px(c, b + 5, 2, 6, 2, "#8a5a2a"); px(c, b + 5, 3, 1, 6, "#8a5a2a"); px(c, b + 10, 3, 1, 5, "#8a5a2a");
    px(c, b + 7, 5, 1, 1, "#2a1d14"); px(c, b + 8, 5, 1, 1, "#2a1d14");
  });
  nym.add(0, 0, 0, 0, 16, 16); nym.add(1, 0, 16, 0, 16, 16); nym.add(2, 0, 32, 0, 16, 16);
  // The nymphs who keep a home (nymphs.ts): six poses each, 16x20: standing, swaying with a hand to her hair, two
  // turns of a twirl (arms out, skirt flared, hair flying), sitting, and bathing (head and shoulders above the water).
  for (const def of Object.values(NYMPHS)) {
    const pl = def.pal, F = 6;
    const t = canvasTex(scene, `nymph_${def.kind}`, 16 * F, 20, (c) => {
      for (let f = 0; f < F; f++) {
        const ox = f * 16, mir = f === 3;
        const P = (x: number, y: number, w: number, h: number, col: string) => px(c, ox + (mir ? 16 - x - w : x), y, w, h, col);
        const pose = f === 3 ? 2 : f;
        const eyes = (y: number) => { P(7, y, 1, 1, "#2a1d14"); P(9, y, 1, 1, "#2a1d14"); P(8, y + 1, 1, 1, "#d8a888"); };
        const flower = (x: number, y: number) => { P(x, y, 1, 1, pl.accent); if (def.kind === "dryad") { P(x - 1, y + 1, 1, 1, pl.hair2); P(x + 1, y - 1, 1, 1, pl.hair2); } };
        if (pose === 5) { // bathing
          P(2, 14, 12, 1, "rgba(220,240,250,0.7)"); P(4, 16, 8, 1, "rgba(220,240,250,0.45)"); P(1, 18, 4, 1, "rgba(220,240,250,0.3)");
          P(3, 12, 10, 2, pl.hair); P(4, 12, 2, 1, pl.hair2); // hair spread on the water
          P(5, 10, 6, 3, pl.skin); P(5, 12, 6, 1, "#d8b896"); // shoulders
          P(5, 4, 6, 6, pl.hair); P(6, 5, 4, 5, pl.skin); P(5, 3, 6, 2, pl.hair); P(6, 3, 2, 1, pl.hair2); eyes(7); flower(10, 4);
          continue;
        }
        if (pose === 4) { // sitting, her skirt spread on the grass
          P(2, 18, 12, 2, "rgba(0,0,0,0.18)");
          P(5, 6, 6, 9, pl.hair); P(4, 9, 1, 5, pl.hair);
          P(3, 15, 10, 3, pl.gown); P(5, 14, 6, 1, pl.gown); P(3, 17, 10, 1, pl.gown2); P(9, 15, 1, 2, pl.gown2);
          P(6, 11, 4, 4, pl.gown); P(6, 13, 4, 1, pl.gown2);
          P(5, 11, 1, 3, pl.skin); P(4, 14, 1, 1, pl.skin); P(10, 11, 1, 3, pl.skin); P(12, 16, 1, 1, pl.skin);
          P(7, 10, 2, 1, pl.skin); P(6, 6, 4, 4, pl.skin); P(5, 5, 6, 2, pl.hair); P(5, 6, 1, 5, pl.hair); P(10, 6, 1, 6, pl.hair); P(6, 5, 2, 1, pl.hair2); eyes(8); flower(10, 6);
          continue;
        }
        P(4, 18, 8, 2, "rgba(0,0,0,0.2)");
        const hx = pose === 1 ? 1 : 0; // a sway: her hips out to one side
        P(5, 2, 6, 9, pl.hair); if (pose === 1) P(4, 4, 1, 6, pl.hair); // hair down her back
        if (pose === 2) { // the twirl: skirt flared wide
          P(5, 11, 6, 2, pl.gown); P(4, 13, 8, 2, pl.gown); P(3, 15, 10, 2, pl.gown); P(3, 17, 10, 1, pl.gown2); P(4, 15, 2, 1, "#ffffff40"); P(9, 13, 1, 4, pl.gown2);
          P(6, 18, 1, 1, pl.skin); P(9, 18, 1, 1, pl.skin);
        } else {
          P(6 + hx, 11, 4, 2, pl.gown); P(5 + hx, 13, 6, 4, pl.gown); P(5 + hx, 17, 6, 1, pl.gown2); P(9 + hx, 12, 1, 5, pl.gown2);
          P(6 + hx, 18, 1, 1, pl.skin); P(9 + hx, 18, 1, 1, pl.skin);
        }
        P(6, 7, 4, 4, pl.gown); P(6, 10, 4, 1, pl.gown2); P(7, 7, 2, 1, pl.skin); // bodice, girdle, a glimpse of collarbone
        if (pose === 2) { P(2, 8, 4, 1, pl.skin); P(10, 8, 4, 1, pl.skin); } // arms out
        else if (pose === 1) { P(5, 7, 1, 4, pl.skin); P(10, 4, 1, 4, pl.skin); P(11, 5, 1, 1, pl.skin); } // a hand to her hair
        else { P(5, 7, 1, 4, pl.skin); P(10, 7, 1, 4, pl.skin); }
        P(7, 6, 2, 1, pl.skin); P(6, 2, 4, 4, pl.skin); // neck, face
        P(5, 1, 6, 2, pl.hair); P(5, 2, 1, 6, pl.hair); P(10, 2, 1, pose === 1 ? 2 : 7, pl.hair); P(6, 1, 2, 1, pl.hair2);
        if (pose === 2) { P(10, 2, 3, 2, pl.hair); P(12, 4, 2, 1, pl.hair); P(11, 1, 1, 1, pl.hair2); } // hair flying
        eyes(3); flower(10, 2);
      }
    });
    for (let f = 0; f < F; f++) t.add(f, 0, f * 16, 0, 16, 20);
  }
  canvasTex(scene, "nymph_rocks", 36, 22, (c) => { // an oread's crag: pale stones, moss, a few flowers
    px(c, 2, 20, 32, 2, "rgba(0,0,0,0.22)");
    px(c, 3, 12, 30, 8, "#9a968c"); px(c, 6, 7, 18, 6, "#aaa69c"); px(c, 20, 9, 11, 4, "#a29e94"); px(c, 10, 3, 9, 5, "#b6b2a8");
    px(c, 10, 3, 9, 1, "#d0ccc2"); px(c, 6, 7, 6, 1, "#c4c0b6"); px(c, 20, 9, 5, 1, "#bcb8ae"); px(c, 3, 12, 4, 1, "#b8b4aa");
    px(c, 3, 19, 30, 1, "#6e6a62"); px(c, 14, 8, 1, 11, "#7e7a72"); px(c, 24, 13, 1, 6, "#7e7a72"); px(c, 8, 13, 1, 6, "#86827a");
    px(c, 5, 17, 6, 2, "#6a8a3a"); px(c, 26, 16, 5, 3, "#6a8a3a"); px(c, 19, 6, 3, 2, "#7a9a48");
    px(c, 6, 16, 1, 1, "#e8b040"); px(c, 9, 17, 1, 1, "#f0e0f0"); px(c, 28, 15, 1, 1, "#e8b040"); px(c, 20, 5, 1, 1, "#f0e0f0");
  });
  canvasTex(scene, "satyrsleep", 24, 12, (c) => {
    px(c, 2, 10, 20, 2, "rgba(0,0,0,0.22)");
    px(c, 3, 6, 8, 4, "#c98e62"); px(c, 3, 8, 8, 2, "#7a5a3a"); px(c, 11, 7, 6, 2, "#6b4a2b"); px(c, 17, 6, 2, 3, "#2a1d14"); // body, goat legs, hooves
    px(c, 0, 5, 4, 4, "#c98e62"); px(c, 0, 4, 4, 1, "#4a3324"); px(c, 0, 3, 1, 2, "#e8dcc2"); px(c, 3, 3, 1, 2, "#e8dcc2"); px(c, 1, 6, 1, 1, "#2a1d14"); // head, horns, shut eye
    px(c, 0, 4, 3, 1, "#5e7f34"); // loose ivy
    px(c, 7, 2, 7, 5, "#8a4a2a"); px(c, 8, 1, 5, 2, "#a85a32"); px(c, 13, 3, 2, 1, "#5a3018"); // the wineskin in his arm
  });
  const mer = canvasTex(scene, "merfolk", 48, 16, (c) => {
    // Nereid on a rock: sea-green tail curled, long dark hair, shell comb
    px(c, 1, 11, 14, 5, "#7c776c"); px(c, 2, 10, 12, 2, "#948e82"); px(c, 1, 15, 14, 1, "rgba(220,240,250,0.6)");
    px(c, 6, 8, 7, 3, "#3a9a8a"); px(c, 12, 7, 2, 2, "#3a9a8a"); px(c, 13, 6, 2, 1, "#5ac0a8"); px(c, 7, 9, 4, 1, "#5ac0a8");
    px(c, 5, 4, 4, 5, "#e8c8a8"); px(c, 5, 0, 4, 4, "#e8c8a8"); px(c, 4, 0, 6, 1, "#1e2a3a"); px(c, 4, 0, 1, 8, "#1e2a3a"); px(c, 9, 1, 1, 6, "#1e2a3a");
    px(c, 6, 2, 1, 1, "#1a2a3a"); px(c, 10, 2, 2, 2, "#f0d8e0");
    // triton: in the water to the waist, green beard, conch
    const t = 16; px(c, t + 2, 12, 12, 1, "rgba(220,240,250,0.7)"); px(c, t + 3, 14, 10, 1, "rgba(220,240,250,0.45)");
    px(c, t + 5, 6, 6, 6, "#7aa898"); px(c, t + 6, 1, 4, 5, "#9ac0ac"); px(c, t + 5, 0, 6, 2, "#2a5a3a"); px(c, t + 6, 4, 4, 3, "#2a5a3a");
    px(c, t + 7, 2, 1, 1, "#10201a"); px(c, t + 9, 2, 1, 1, "#10201a");
    px(c, t + 10, 3, 4, 3, "#f0dcc0"); px(c, t + 13, 2, 2, 2, "#d8b090"); px(c, t + 11, 4, 2, 1, "#c89070"); // the conch at his lips
    // netted triton: lying at the edge, the net over him
    const n = 32; px(c, n + 1, 13, 14, 2, "rgba(0,0,0,0.2)");
    px(c, n + 2, 8, 6, 5, "#7aa898"); px(c, n + 8, 9, 5, 3, "#3a8a7a"); px(c, n + 13, 8, 2, 2, "#5ac0a8"); px(c, n + 13, 12, 2, 1, "#5ac0a8");
    px(c, n + 1, 5, 4, 4, "#9ac0ac"); px(c, n + 1, 4, 4, 1, "#2a5a3a"); px(c, n + 2, 6, 1, 1, "#10201a");
    for (let x = 0; x < 15; x += 3) px(c, n + x, 4, 1, 10, "rgba(200,180,130,0.85)");
    for (let y = 5; y < 14; y += 3) px(c, n, y, 16, 1, "rgba(200,180,130,0.85)");
  });
  mer.add(0, 0, 0, 0, 16, 16); mer.add(1, 0, 16, 0, 16, 16); mer.add(2, 0, 32, 0, 16, 16);
  // A centaur lying hurt, an arrow in his flank.
  const cdn = canvasTex(scene, "centaur_down", 48, 24, (c) => { for (const o of [0, 24]) { // (two frames alike: the creature's animation flips between them)
    c.setTransform(1, 0, 0, 1, o, 0); const H = "#7a4a2a", D = "#4a2c18";
    px(c, 1, 20, 22, 3, "rgba(0,0,0,0.25)");
    px(c, 3, 14, 15, 6, H); px(c, 1, 15, 3, 3, D); px(c, 0, 17, 2, 3, D); px(c, 5, 19, 5, 2, D); px(c, 12, 19, 5, 2, D); // body, tail, folded legs
    px(c, 15, 7, 6, 8, "#c98e62"); px(c, 16, 3, 4, 4, "#c98e62"); px(c, 16, 3, 4, 1, "#2a1d14"); px(c, 15, 4, 1, 3, "#2a1d14"); px(c, 19, 5, 1, 1, "#1a1210");
    px(c, 8, 11, 1, 4, "#8a5f35"); px(c, 7, 10, 3, 1, "#e9e1cf"); px(c, 8, 15, 2, 1, "#a02a20"); px(c, 9, 16, 1, 2, "#a02a20"); // the arrow, the blood
  } c.setTransform(1, 0, 0, 1, 0, 0); });
  cdn.add(0, 0, 0, 0, 24, 24); cdn.add(1, 0, 24, 0, 24, 24);
  // The Cyclops (cyclops.ts): the giant in two walking frames and a third, blinded and sitting; his cave and its boulder; the things inside.
  const cyc = canvasTex(scene, "cyclops", 128, 32, (c) => {
    for (const o of [0, 32]) { const f = o ? 1 : 0, S = "#b88a66", D = "#8a6448", F = "#d8ccb0";
      px(c, o + 7, 29, 18, 3, "rgba(0,0,0,0.28)");
      px(c, o + 10 + f, 22, 4, 8, D); px(c, o + 18 - f, 22, 4, 8, D); px(c, o + 9 + f, 29, 6, 1, "#4a3424"); px(c, o + 17 - f, 29, 6, 1, "#4a3424"); // legs
      px(c, o + 8, 11, 16, 12, F); px(c, o + 8, 20, 16, 3, "#b8ac90"); px(c, o + 10, 13, 2, 2, "#ece4d0"); px(c, o + 19, 15, 2, 2, "#ece4d0"); // a fleece about him
      px(c, o + 5, 12 + f, 3, 9, S); px(c, o + 24, 12 - f, 3, 9, S); // arms
      px(c, o + 11, 2, 10, 9, S); px(c, o + 10, 1, 12, 3, "#3a2a1c"); px(c, o + 10, 3, 1, 5, "#3a2a1c"); px(c, o + 21, 3, 1, 5, "#3a2a1c"); // head, shaggy hair
      px(c, o + 11, 8, 10, 3, "#3a2a1c"); px(c, o + 13, 10, 6, 2, "#3a2a1c"); // beard
      px(c, o + 14, 4, 4, 3, "#f4f0e6"); px(c, o + 15, 5, 2, 2, "#2a3a5a"); px(c, o + 13, 3, 6, 1, "#2a1d14"); // the one eye, the brow
      px(c, o + 27, 4 - f, 2, 26, "#6b5a3a"); px(c, o + 26, 3 - f, 4, 3, "#7a6a48"); // his olive club
    }
    // blinded, sitting in the mouth of the cave
    const o = 64, S = "#b88a66";
    px(c, o + 5, 29, 22, 3, "rgba(0,0,0,0.28)");
    px(c, o + 6, 24, 9, 5, "#8a6448"); px(c, o + 17, 24, 9, 5, "#8a6448"); px(c, o + 8, 14, 16, 11, "#d8ccb0"); px(c, o + 8, 22, 16, 3, "#b8ac90");
    px(c, o + 4, 15, 4, 8, S); px(c, o + 24, 15, 4, 8, S);
    px(c, o + 11, 5, 10, 9, S); px(c, o + 10, 4, 12, 3, "#3a2a1c"); px(c, o + 11, 11, 10, 3, "#3a2a1c");
    px(c, o + 14, 7, 4, 3, "#6a1a14"); px(c, o + 15, 8, 2, 1, "#2a0a08"); px(c, o + 15, 10, 1, 2, "#8a2a20"); // the ruined eye
    // dead drunk: sitting slumped, the eye shut, the head lolling
    const q = 96;
    px(c, q + 5, 29, 22, 3, "rgba(0,0,0,0.28)");
    px(c, q + 6, 24, 9, 5, "#8a6448"); px(c, q + 17, 24, 9, 5, "#8a6448"); px(c, q + 8, 15, 16, 10, "#d8ccb0"); px(c, q + 8, 22, 16, 3, "#b8ac90");
    px(c, q + 4, 18, 4, 7, S); px(c, q + 24, 18, 4, 7, S);
    px(c, q + 13, 7, 10, 9, S); px(c, q + 12, 6, 12, 3, "#3a2a1c"); px(c, q + 13, 13, 10, 3, "#3a2a1c");
    px(c, q + 15, 10, 5, 1, "#2a1d14"); px(c, q + 18, 15, 2, 1, "#8a4a3a"); // the shut eye, the open mouth
  });
  cyc.add(0, 0, 0, 0, 32, 32); cyc.add(1, 0, 32, 0, 32, 32); cyc.add(2, 0, 64, 0, 32, 32); cyc.add(3, 0, 96, 0, 32, 32);
  canvasTex(scene, "cyccave", 72, 52, (c) => {
    px(c, 0, 12, 72, 40, "#7c776c"); px(c, 4, 5, 64, 9, "#8c877b"); px(c, 12, 0, 48, 6, "#9c968a"); px(c, 0, 8, 6, 8, "#6c675e"); px(c, 66, 9, 6, 7, "#6c675e");
    px(c, 18, 14, 36, 38, "#14100c"); px(c, 22, 10, 28, 5, "#14100c"); px(c, 14, 46, 44, 6, "#241e18");
    px(c, 3, 20, 8, 3, "#5c574e"); px(c, 60, 26, 8, 3, "#5c574e"); px(c, 5, 34, 6, 12, "#5e7f34"); px(c, 62, 38, 8, 10, "#5e7f34"); // ledges, scrub
    px(c, 20, 18, 3, 2, "#3a3028"); px(c, 47, 22, 3, 2, "#3a3028"); px(c, 30, 40, 12, 3, "#2e2620"); // inside: the dark, a trodden floor
    px(c, 24, 12, 24, 1, "#4a443c"); // the lintel's shadow
  });
  canvasTex(scene, "cyboulder", 40, 34, (c) => {
    px(c, 2, 30, 36, 4, "rgba(0,0,0,0.3)");
    px(c, 4, 6, 32, 26, "#8a847a"); px(c, 8, 2, 24, 6, "#9a948a"); px(c, 2, 12, 4, 16, "#7a746a"); px(c, 34, 12, 4, 16, "#6a645a");
    px(c, 10, 4, 10, 3, "#aaa49a"); px(c, 8, 8, 6, 2, "#aaa49a"); px(c, 6, 28, 28, 4, "#5a544a"); px(c, 22, 16, 6, 1, "#6a645a"); px(c, 14, 22, 8, 1, "#6a645a");
  });
  canvasTex(scene, "cyrack", 34, 26, (c) => {
    px(c, 1, 23, 32, 3, "rgba(0,0,0,0.25)");
    px(c, 2, 2, 2, 22, "#6b4a2b"); px(c, 30, 2, 2, 22, "#6b4a2b"); for (const y of [6, 14, 22]) px(c, 1, y, 32, 2, "#8a5f35");
    for (const [x, y] of [[5, 2], [12, 3], [20, 2], [6, 10], [14, 10], [22, 11], [9, 18], [18, 18]] as [number, number][]) { px(c, x, y, 7, 4, "#e8d8a0"); px(c, x, y, 7, 1, "#f8ecc0"); px(c, x, y + 3, 7, 1, "#c8b070"); }
  });
  canvasTex(scene, "cypails", 26, 14, (c) => {
    for (const [x, h] of [[1, 9], [9, 11], [18, 8]] as [number, number][]) { px(c, x, 13 - h, 7, h, "#8a5f35"); px(c, x, 13 - h, 7, 2, "#f4f0e0"); px(c, x, 13 - h + 4, 7, 1, "#5a3a20"); }
  });
  canvasTex(scene, "cyclub", 14, 48, (c) => {
    px(c, 2, 46, 10, 2, "rgba(0,0,0,0.25)"); px(c, 4, 6, 5, 41, "#6b5a3a"); px(c, 5, 6, 1, 40, "#8a7650"); px(c, 3, 2, 7, 6, "#7a6a48"); px(c, 9, 14, 3, 2, "#6b5a3a"); px(c, 2, 26, 2, 2, "#6b5a3a"); px(c, 4, 1, 4, 2, "#5e7f34");
  });
  canvasTex(scene, "cybed", 44, 20, (c) => {
    px(c, 1, 17, 42, 3, "rgba(0,0,0,0.2)"); px(c, 2, 4, 40, 14, "#d8ccb0"); px(c, 4, 2, 34, 4, "#e8dcc0"); px(c, 6, 8, 4, 3, "#ece4d0"); px(c, 20, 10, 5, 3, "#ece4d0"); px(c, 32, 7, 4, 3, "#ece4d0"); px(c, 2, 15, 40, 3, "#b8ac90");
  });
  canvasTex(scene, "cypen", 48, 28, (c) => {
    for (let x = 1; x < 48; x += 4) px(c, x, 8, 2, 18, "#8a6a3a"); px(c, 0, 10, 48, 2, "#a8804e"); px(c, 0, 20, 48, 2, "#a8804e"); // wattle
    for (const [x, y, w] of [[6, 13, 7], [18, 14, 6], [29, 12, 7], [38, 15, 6]] as [number, number, number][]) { px(c, x, y, w, 5, "#ece4d0"); px(c, x + w, y, 2, 3, "#3a3028"); px(c, x + 1, y + 5, 1, 2, "#3a3028"); px(c, x + w - 2, y + 5, 1, 2, "#3a3028"); }
  });
  // Crags (main.ts dressCrags): a boulder drawn 22×22, three pixels past its square on each side, in 16 shapes by which
  // neighbors it joins (N 1, E 2, S 4, W 8) and two variants: joined sides run flush into the next rock, open sides
  // get the lit top, the shadowed foot, the dark right flank, the lighter left.
  const cr = canvasTex(scene, "crags", 22 * 32, 22, (c) => {
    for (let m = 0; m < 16; m++) for (let v = 0; v < 2; v++) {
      const o = (m * 2 + v) * 22, N = m & 1, E = m & 2, S = m & 4, Wt = m & 8;
      const x0 = Wt ? 0 : 2, x1 = E ? 22 : 20, y0 = N ? 0 : v ? 3 : 5, y1 = S ? 22 : 19;
      if (!S) px(c, o + x0 + 1, y1, x1 - x0 - 1, 2, "rgba(0,0,0,0.22)"); // the shadow at its foot
      px(c, o + x0, y0, x1 - x0, y1 - y0, "#8d877b");
      if (!Wt) px(c, o + x0, y0 + 2, 2, y1 - y0 - 4, "#9a948a");
      if (!E) px(c, o + x1 - 2, y0 + 2, 2, y1 - y0 - 3, "#76706a");
      if (!N) { px(c, o + x0, y0, x1 - x0, 3, "#a49e91"); px(c, o + x0 + 3 + v * 6, y0 + 1, 5, 2, "#bab3a5"); }
      if (!S) px(c, o + x0, y1 - 3, x1 - x0, 3, "#6c675e");
      // the corners where two open sides meet are rounded off by a pixel
      const cut = (x: number, y: number) => c.clearRect(o + x, y, 1, 1);
      if (!N && !Wt) { cut(x0, y0); cut(x0 + 1, y0); cut(x0, y0 + 1); }
      if (!N && !E) { cut(x1 - 1, y0); cut(x1 - 2, y0); cut(x1 - 1, y0 + 1); }
      if (!S && !Wt) { cut(x0, y1 - 1); }
      if (!S && !E) { cut(x1 - 1, y1 - 1); }
      // a crack or two, and a faint seam where it meets the next rock, so each piece can still be told apart
      px(c, o + 8 + v * 3, y0 + 6, 1, 3, "#6c675e"); px(c, o + 9 + v * 3, y0 + 9, 1, 2, "#6c675e");
      if (E) px(c, o + 21, Math.max(y0, 5) + 3 + v * 3, 1, 4, "#77716a");
      if (S) px(c, o + 6 + v * 7, 21, 4, 1, "#77716a");
    }
  });
  for (let f = 0; f < 32; f++) cr.add(f, 0, f * 22, 0, 22, 22);
  // Veins and streaks in a crag piece (main.ts placeCrag): laid over the crag's frame, kept inside the body of the rock
  // (x 4–17, y 8–17, which every shape covers). Each kind twice: bright (known and there to take) and dull (spent, or
  // not yet understood: an odd streak in the stone).
  const VEIN_KINDS = ["ore", "lead", "silver", "crystal", "sulphur", "electrum", "obsidian", "marble"];
  const cv = canvasTex(scene, "cragvein", 22 * VEIN_KINDS.length * 2, 22, (c) => {
    VEIN_KINDS.forEach((kind, ki) => {
      for (let dull = 0; dull < 2; dull++) {
        const o = (ki * 2 + dull) * 22, D = (bright: string, flat: string) => (dull ? flat : bright);
        const seam = (col: string) => { for (const [x, y, w] of [[4, 10, 3], [6, 11, 3], [8, 12, 3], [10, 13, 3], [12, 14, 3], [14, 15, 3]]) px(c, o + x, y, w, 1, col); };
        switch (kind) {
          case "ore": // malachite green along a dark seam
            seam("#5e5850");
            for (const [x, y] of [[5, 9], [9, 11], [12, 13], [15, 14], [7, 13]]) { px(c, o + x, y, 2, 2, D("#3a9a7a", "#6a7a6a")); if (!dull) px(c, o + x, y, 1, 1, "#7ad0a8"); }
            break;
          case "lead": // grey cubes of galena
            seam("#5e5850");
            for (const [x, y] of [[5, 10], [9, 11], [13, 13], [10, 15]]) { px(c, o + x, y, 2, 2, D("#8a9098", "#7a7a78")); if (!dull) { px(c, o + x, y, 1, 1, "#e0e4ea"); px(c, o + x + 1, y + 1, 1, 1, "#5a6068"); } }
            break;
          case "silver": // bright wires threading the stone
            for (const [x, y, l] of [[4, 10, 4], [7, 11, 3], [9, 12, 4], [12, 13, 3], [14, 14, 3]]) px(c, o + x, y, l, 1, D("#e8ecf0", "#a8a8a4"));
            px(c, o + 8, 9, 1, 2, D("#c8ccd4", "#9a9a96")); px(c, o + 13, 14, 1, 3, D("#c8ccd4", "#9a9a96"));
            break;
          case "crystal": // clear points standing out of a crack
            seam("#5e5850");
            for (const [x, y, h] of [[6, 11, 4], [9, 12, 6], [12, 14, 4], [14, 15, 3]] as [number, number, number][]) {
              px(c, o + x, y - h, 2, h, D("#d8ecf8", "#b0b4b4")); if (!dull) { px(c, o + x, y - h, 1, h, "#f4fbff"); px(c, o + x, y - h - 1, 1, 1, "#ffffff"); } px(c, o + x + 2, y - h + 1, 1, h - 1, D("#8ab0c8", "#8a8e8e"));
            }
            break;
          case "sulphur": // a yellow crust in a crack
            seam("#5e5850");
            px(c, o + 5, 9, 5, 2, D("#e8d040", "#a8a070")); px(c, o + 9, 12, 6, 2, D("#d8bc30", "#9a9468")); px(c, o + 13, 15, 3, 1, D("#c8a830", "#8a8460"));
            if (!dull) { px(c, o + 6, 9, 2, 1, "#f8ec80"); px(c, o + 11, 12, 2, 1, "#f8ec80"); }
            break;
          case "electrum": // a pale gold seam
            for (const [x, y, w] of [[4, 10, 3], [6, 11, 3], [8, 12, 3], [10, 13, 3], [12, 14, 3], [14, 15, 3]]) { px(c, o + x, y, w, 1, D("#e8d890", "#a8a28a")); px(c, o + x, y + 1, w, 1, D("#a89050", "#7a766a")); }
            if (!dull) { px(c, o + 7, 11, 1, 1, "#fff4c0"); px(c, o + 13, 14, 1, 1, "#fff4c0"); }
            break;
          case "obsidian": // a band of black glass
            for (const [x, y, w] of [[4, 9, 4], [6, 10, 5], [9, 11, 5], [11, 12, 5], [13, 13, 4]]) px(c, o + x, y, w, 2, D("#1a1820", "#3e3a3a"));
            if (!dull) { px(c, o + 6, 10, 2, 1, "#7a7a92"); px(c, o + 12, 12, 1, 1, "#9a9ab0"); }
            break;
          case "marble": // a white band with grey veining
            for (const [x, y, w] of [[4, 9, 5], [5, 10, 7], [8, 11, 7], [10, 12, 7], [12, 13, 5]]) px(c, o + x, y, w, 1, D("#ece8dc", "#b8b4a8"));
            px(c, o + 7, 10, 3, 1, D("#a8a498", "#9a968c")); px(c, o + 12, 12, 2, 1, D("#a8a498", "#9a968c"));
            if (!dull) px(c, o + 6, 9, 1, 1, "#ffffff");
            break;
        }
      }
    });
  });
  VEIN_KINDS.forEach((k, i) => { cv.add(k, 0, i * 44, 0, 22, 22); cv.add(`${k}_dull`, 0, i * 44 + 22, 0, 22, 22); });
  // Their lairs.
  canvasTex(scene, "lair_grotto", 40, 32, (c) => {
    px(c, 0, 8, 40, 24, "#8d877b"); px(c, 3, 3, 34, 7, "#9c968a"); px(c, 8, 0, 24, 4, "#a49e91");
    px(c, 11, 10, 18, 22, "#1e2a24"); px(c, 13, 8, 14, 3, "#1e2a24"); px(c, 12, 24, 16, 6, "#3a7a8a"); px(c, 14, 25, 6, 1, "#8ac8d8"); px(c, 22, 27, 4, 1, "#8ac8d8");
    for (const [x, h] of [[9, 12], [12, 7], [16, 5], [24, 6], [28, 9], [30, 13]] as [number, number][]) { px(c, x, 6, 2, h, "#4e7a2a"); px(c, x, 6 + h, 1, 1, "#7aa83e"); }
    px(c, 2, 20, 6, 8, "#5e7f34"); px(c, 32, 18, 6, 10, "#5e7f34"); px(c, 4, 22, 1, 1, "#e0c040"); px(c, 34, 21, 1, 1, "#d06080"); px(c, 6, 25, 1, 1, "#e8e0f0");
    px(c, 14, 9, 12, 1, "#c84a6a"); px(c, 15, 10, 1, 1, "#e0c040"); px(c, 20, 10, 1, 1, "#e0c040"); px(c, 25, 10, 1, 1, "#e0c040"); // a garland over the mouth
  });
  canvasTex(scene, "lair_camp", 48, 32, (c) => {
    px(c, 2, 28, 44, 4, "rgba(0,0,0,0.2)");
    ppoly(c, [[2, 28], [16, 4], [30, 28]], "#9a7a52"); ppoly(c, [[8, 28], [16, 12], [24, 28]], "#3a2a1a"); px(c, 15, 2, 2, 4, "#6b4a2b"); px(c, 3, 26, 26, 2, "#7a5e3c");
    px(c, 7, 14, 3, 2, "#c8a878"); px(c, 20, 18, 4, 2, "#c8a878"); // stitched patches
    px(c, 34, 6, 2, 22, "#6b4a2b"); px(c, 31, 8, 9, 1, "#8a5f35"); px(c, 37, 6, 1, 14, "#8a5f35"); px(c, 38, 7, 1, 12, "#e9e1cf"); px(c, 32, 9, 1, 12, "#8a6a4a"); px(c, 32, 8, 1, 1, "#c8c0b0"); // a rack: a bow and a spear
    px(c, 38, 24, 8, 3, "#5a5248"); px(c, 39, 22, 2, 2, "#8a5f35"); px(c, 43, 22, 2, 2, "#8a5f35"); px(c, 40, 19, 4, 4, "#e8742a"); px(c, 41, 17, 2, 3, "#f2c14e"); // the fire
  });
  // The centaurs' glade (Dec 15): great oaks bent and woven, living, into a green hall; hides between the trunks, a rack of bows and spears, a spring under the roots.
  canvasTex(scene, "lair_glade", 56, 40, (c) => {
    px(c, 2, 36, 52, 4, "rgba(0,0,0,0.2)");
    for (const x of [4, 48]) { px(c, x, 10, 5, 28, "#5a4430"); px(c, x + 1, 12, 1, 24, "#6e5640"); px(c, x + 3, 16, 1, 6, "#4a3624"); } // the two great trunks
    px(c, 6, 6, 44, 6, "#4a3624"); px(c, 10, 4, 36, 3, "#5a4430"); // the bent boughs, woven overhead
    for (const [x, y, w, h] of [[0, 0, 22, 9], [18, 0, 20, 6], [34, 0, 22, 9], [2, 7, 10, 6], [44, 7, 12, 6]]) px(c, x, y, w, h, "#3e6a2a");
    for (const [x, y] of [[4, 2], [12, 1], [22, 2], [30, 1], [40, 3], [50, 2], [7, 9], [47, 9]]) px(c, x, y, 3, 2, "#5e8a3a"); // the leaves' light
    px(c, 10, 12, 36, 24, "#2e2418"); // the dim hall
    px(c, 12, 14, 9, 14, "#a88a5a"); px(c, 13, 15, 7, 1, "#c8a878"); px(c, 14, 20, 3, 2, "#8a6a42"); // a hide hung up
    px(c, 36, 14, 8, 12, "#8a6a42"); px(c, 37, 15, 6, 1, "#a88a5a");
    px(c, 24, 16, 1, 18, "#6b4a2b"); px(c, 23, 17, 5, 1, "#8a5f35"); px(c, 26, 16, 1, 12, "#e9e1cf"); px(c, 29, 15, 1, 19, "#6b4a2b"); px(c, 29, 14, 1, 2, "#c8c0b0"); // the rack: a bow and a spear
    px(c, 20, 34, 16, 3, "#4a7a9a"); px(c, 22, 34, 6, 1, "#9ac8e0"); px(c, 18, 33, 2, 3, "#5a4430"); px(c, 36, 33, 2, 3, "#5a4430"); // the spring under the roots
    px(c, 10, 36, 36, 1, "#4a3624");
  });
  // A centauride: a chestnut mare's body, long dark hair, a fillet of flowers; a bow like her brothers'.
  const cnd = canvasTex(scene, "centauride", 48, 24, (c) => {
    for (const o of [0, 24]) { const f = o ? 1 : 0, H = "#9a5a30", D = "#5a3418";
      px(c, o + 3, 21, 18, 3, "rgba(0,0,0,0.25)");
      px(c, o + 2, 11, 14, 7, H); px(c, o + 1, 12, 2, 4, D); px(c, o + 0, 13, 2, 7, D);
      for (const [x, k] of [[3, f], [6, -f], [12, -f], [15, f]] as [number, number][]) px(c, o + x + k, 18, 2, 4, D);
      px(c, o + 13, 4, 6, 8, "#d8a070"); px(c, o + 14, 0, 4, 4, "#d8a070"); px(c, o + 13, 0, 6, 1, "#2a1810"); px(c, o + 12, 1, 2, 8, "#2a1810"); // long hair down her back
      px(c, o + 17, 2, 1, 1, "#1a1210"); px(c, o + 14, 0, 4, 1, "#e8a0b0"); // eye, a fillet of flowers
      px(c, o + 13, 7, 6, 3, "#c8b890"); // a short chiton
      px(c, o + 19, 3 + f, 1, 10, "#8a5f35"); px(c, o + 20, 4 + f, 1, 8, "#e9e1cf");
    }
  });
  cnd.add(0, 0, 0, 0, 24, 24); cnd.add(1, 0, 24, 0, 24, 24);
  // Inside the satyrs' den: garlands hung on the rock, and the heap of other people's things.
  canvasTex(scene, "den_garland", 20, 8, (c) => { for (let i = 0; i < 20; i++) px(c, i, 2 + Math.round(Math.sin(i * 0.5) * 2), 1, 2, i % 3 ? "#5e7f34" : "#c8a040"); px(c, 4, 5, 2, 2, "#d86a8a"); px(c, 13, 4, 2, 2, "#e8d060"); });
  canvasTex(scene, "den_heap", 24, 14, (c) => {
    px(c, 1, 12, 22, 2, "rgba(0,0,0,0.25)"); px(c, 2, 6, 20, 7, "#6b4a2b"); px(c, 5, 3, 13, 4, "#7a5a3a");
    px(c, 6, 5, 3, 3, "#9c5532"); px(c, 12, 2, 2, 4, "#c8a050"); px(c, 16, 6, 4, 2, "#a8a8a0"); px(c, 3, 9, 4, 2, "#e9e1cf"); px(c, 10, 8, 2, 2, "#f2c14e"); px(c, 18, 9, 3, 2, "#5a6a8a");
  });
  canvasTex(scene, "lair_den", 40, 32, (c) => {
    px(c, 0, 8, 40, 24, "#8a7a68"); px(c, 3, 3, 34, 7, "#9a8a76"); px(c, 9, 0, 22, 4, "#a49482");
    px(c, 11, 10, 18, 22, "#1a1410"); px(c, 13, 8, 14, 3, "#1a1410");
    px(c, 2, 22, 6, 8, "#9c5532"); px(c, 3, 20, 4, 3, "#7a4a2a"); px(c, 31, 24, 7, 6, "#9c5532"); px(c, 32, 22, 5, 3, "#7a4a2a"); // jars
    px(c, 9, 29, 3, 2, "#9c5532"); px(c, 28, 30, 2, 1, "#9c5532"); px(c, 24, 28, 1, 1, "#9c5532"); // broken sherds
    px(c, 12, 8, 16, 1, "#5e7f34"); px(c, 14, 9, 1, 2, "#5e7f34"); px(c, 25, 9, 1, 2, "#5e7f34"); // wilted ivy
    px(c, 17, 26, 6, 3, "#6b4a2b"); px(c, 18, 25, 1, 1, "#f2c14e"); px(c, 21, 26, 1, 1, "#d8d8e0"); // the heap
  });
  canvasTex(scene, "lair_sea", 48, 32, (c) => {
    px(c, 0, 6, 48, 20, "#7c776c"); px(c, 4, 2, 40, 6, "#8c877b"); px(c, 10, 0, 28, 3, "#9c968a"); px(c, 0, 4, 6, 4, "#6c675e");
    px(c, 13, 10, 22, 16, "#14202a"); px(c, 15, 8, 18, 3, "#14202a");
    px(c, 0, 24, 48, 8, "#2e6a8a"); px(c, 12, 22, 24, 4, "#24506a"); px(c, 3, 26, 7, 1, "#8ac8d8"); px(c, 30, 28, 9, 1, "#8ac8d8"); px(c, 18, 25, 6, 1, "#5a9ab8");
    px(c, 2, 12, 4, 3, "#a8403a"); px(c, 41, 14, 3, 2, "#a8403a"); px(c, 38, 9, 4, 2, "#5e7a3a"); // coral, weed
  });

  // The cave: its mouth, the way down, a hoard, and its dwellers.
  canvasTex(scene, "cavemouth", 32, 24, (c) => {
    px(c, 0, 6, 32, 18, "#8d877b"); px(c, 2, 2, 28, 6, "#9c968a"); px(c, 6, 0, 20, 4, "#a49e91");
    px(c, 8, 8, 16, 16, "#1a1612"); px(c, 10, 6, 12, 3, "#1a1612"); px(c, 6, 20, 20, 4, "#2a241e");
    px(c, 3, 9, 3, 2, "#6c675e"); px(c, 26, 12, 3, 2, "#6c675e"); px(c, 1, 16, 5, 6, "#6f8a3a");
  });
  // The way out, from inside: a ragged mouth in the rock with the day beyond it (a pale sky, the far hills, the sunlit
  // slope of earth coming down into the cave), and deeper down, the dark passage back up over rubble.
  const mouthHalf = (y: number) => (y < 4 ? 0 : y < 6 ? 6 + (y - 4) * 2 : y < 9 ? 11 + (y - 6) : y < 20 ? 14 : 15);
  canvasTex(scene, "caveexit", 48, 32, (c) => {
    px(c, 0, 0, 48, 32, "#5c564c"); px(c, 0, 0, 48, 2, "#4a453c");
    for (const [x, y, w] of [[2, 3, 6], [38, 5, 7], [4, 14, 4], [41, 18, 5], [1, 24, 6], [40, 26, 6]] as [number, number, number][]) { px(c, x, y, w, 2, "#6c665c"); px(c, x, y + 2, w, 1, "#443f36"); }
    for (let y = 4; y < 32; y++) {
      const hw = mouthHalf(y), x0 = 24 - hw, w = hw * 2;
      const col = y < 10 ? (y < 7 ? "#e4ecee" : "#d4e2e6") : y < 13 ? "#9cae8a" : y < 15 ? "#b8b078" : y < 22 ? "#c8ac7a" : y < 27 ? "#b89a6a" : "#a08458";
      px(c, x0, y, w, 1, col);
      px(c, x0 - 1, y, 1, 1, "#2e2a24"); px(c, x0 + w, y, 1, 1, "#2e2a24"); // the rock's dark edge
      if (y > 9) { px(c, x0, y, 1, 1, "#7a7468"); px(c, x0 + w - 1, y, 1, 1, "#4a453c"); } // lit on the left lip, shaded right
    }
    px(c, 18, 4, 12, 1, "#2e2a24");
    for (const [x, y] of [[14, 12], [17, 11], [29, 12], [32, 11]] as [number, number][]) px(c, x, y, 1, 2, "#6f8a3a"); // grass at the lip
    px(c, 20, 10, 8, 1, "#8a9c78"); px(c, 12, 12, 24, 1, "#a8b884");
    for (const [x, y] of [[16, 19], [27, 23], [21, 26], [31, 29], [13, 28]] as [number, number][]) { px(c, x, y, 2, 1, "#dcc496"); px(c, x, y + 1, 2, 1, "#8a7050"); }
    px(c, 10, 30, 28, 2, "#8e7452");
  });
  canvasTex(scene, "caveup", 48, 32, (c) => {
    px(c, 0, 0, 48, 32, "#5c564c"); px(c, 0, 0, 48, 2, "#4a453c");
    for (let y = 4; y < 32; y++) { const hw = mouthHalf(y) - 2; if (hw <= 0) continue; px(c, 24 - hw, y, hw * 2, 1, y < 14 ? "#0e0c0a" : "#1c1814"); px(c, 24 - hw - 1, y, 1, 1, "#2e2a24"); px(c, 24 + hw, y, 1, 1, "#2e2a24"); }
    for (const [x, y, w] of [[16, 26, 16], [18, 21, 12], [20, 16, 8]] as [number, number, number][]) { px(c, x, y, w, 2, "#6c665c"); px(c, x, y, w, 1, "#847e72"); px(c, x, y + 2, w, 1, "#2a2620"); } // rubble steps going up
  });
  // Inside a ruined tower (TowerScene): stone steps up along the wall, a dark stairwell down, a cracked urn, a box, a loose flagstone, a doorway out.
  canvasTex(scene, "tstairup", 20, 22, (c) => { for (let i = 0; i < 5; i++) { const y = 18 - i * 4; px(c, 1 + i, y, 18 - i, 4, i % 2 ? "#a89c88" : "#b8ac96"); px(c, 1 + i, y, 18 - i, 1, "#d4c8b0"); px(c, 1 + i, y + 3, 18 - i, 1, "#7a7062"); } px(c, 0, 20, 20, 2, "#5a5246"); });
  canvasTex(scene, "tstairdown", 20, 16, (c) => { px(c, 1, 1, 18, 14, "#1a1612"); for (let i = 0; i < 4; i++) { px(c, 2 + i * 2, 2 + i * 3, 16 - i * 4, 2, ["#8a8070", "#6a6256", "#4a443a", "#2e2a24"][i]); } px(c, 0, 0, 20, 1, "#5a5246"); px(c, 0, 15, 20, 1, "#5a5246"); px(c, 0, 0, 1, 16, "#5a5246"); px(c, 19, 0, 1, 16, "#5a5246"); });
  canvasTex(scene, "tdoor", 20, 24, (c) => { px(c, 0, 0, 20, 24, "#6c6458"); px(c, 4, 4, 12, 20, "#e8eef0"); px(c, 4, 4, 12, 6, "#cfe0e8"); px(c, 4, 16, 12, 8, "#9cae8a"); px(c, 3, 4, 1, 20, "#3a342c"); px(c, 16, 4, 1, 20, "#3a342c"); px(c, 2, 1, 16, 3, "#8a8070"); px(c, 2, 1, 16, 1, "#a89c88"); });
  canvasTex(scene, "turn", 12, 14, (c) => { px(c, 3, 1, 6, 2, "#8a4a2a"); px(c, 2, 3, 8, 2, "#a85a32"); px(c, 1, 5, 10, 6, "#b8653a"); px(c, 2, 11, 8, 2, "#8a4a2a"); px(c, 3, 13, 6, 1, "#5a3020"); px(c, 2, 6, 8, 1, "#2a1a10"); px(c, 6, 4, 1, 5, "#5a3020"); px(c, 7, 8, 2, 1, "#5a3020"); px(c, 3, 5, 1, 3, "#d88a5a"); });
  canvasTex(scene, "turnbroken", 12, 14, (c) => { px(c, 1, 9, 10, 4, "#a85a32"); px(c, 2, 13, 8, 1, "#5a3020"); px(c, 1, 9, 10, 1, "#2a1a10"); px(c, 0, 12, 2, 2, "#8a4a2a"); px(c, 10, 11, 2, 2, "#8a4a2a"); px(c, 4, 7, 2, 2, "#b8653a"); });
  // A jar long since smashed (shards round a broken foot) and a heap of rubbish (rubble, rags, bones, a sherd): ruins' lesser finds.
  canvasTex(scene, "tshards", 16, 12, (c) => { px(c, 5, 6, 6, 4, "#a85a32"); px(c, 5, 6, 6, 1, "#2a1a10"); px(c, 6, 10, 4, 1, "#5a3020"); for (const [x, y, w] of [[1, 9, 3], [12, 8, 3], [3, 4, 2], [11, 4, 2], [0, 11, 2], [14, 11, 2], [8, 3, 2]]) { px(c, x, y, w, 2, "#b8653a"); px(c, x, y + 1, w, 1, "#8a4a2a"); } px(c, 6, 7, 1, 2, "#d88a5a"); });
  canvasTex(scene, "theap", 18, 12, (c) => { px(c, 2, 6, 14, 5, "#6a6256"); px(c, 4, 4, 10, 3, "#7a7062"); px(c, 6, 2, 6, 3, "#8a8070"); px(c, 1, 10, 16, 2, "#4a443a"); px(c, 3, 5, 3, 2, "#9a9080"); px(c, 11, 6, 3, 2, "#5a5246"); px(c, 7, 7, 4, 1, "#e8e0cc"); px(c, 6, 6, 1, 2, "#e8e0cc"); px(c, 11, 7, 1, 2, "#e8e0cc"); px(c, 13, 4, 2, 2, "#8a6a4a"); px(c, 4, 8, 3, 1, "#a85a32"); px(c, 9, 3, 2, 1, "#6a5a3a"); });
  canvasTex(scene, "tchest", 20, 16, (c) => { px(c, 1, 5, 18, 10, "#6a4628"); px(c, 1, 3, 18, 3, "#7a5430"); px(c, 1, 3, 18, 1, "#9a6e40"); for (const x of [4, 15]) px(c, x, 3, 2, 12, "#8a7a52"); px(c, 9, 7, 2, 3, "#c8a64a"); px(c, 1, 15, 18, 1, "#3a2414"); });
  canvasTex(scene, "tchestopen", 20, 16, (c) => { px(c, 1, 0, 18, 4, "#7a5430"); px(c, 1, 7, 18, 8, "#6a4628"); px(c, 2, 6, 16, 3, "#1a120a"); for (const x of [4, 15]) px(c, x, 7, 2, 8, "#8a7a52"); px(c, 1, 15, 18, 1, "#3a2414"); });
  canvasTex(scene, "tcrack", 16, 16, (c) => { for (const [x, y] of [[3, 4], [4, 5], [5, 5], [6, 6], [7, 7], [8, 7], [9, 8], [10, 9], [11, 9], [7, 8], [6, 9], [6, 10], [5, 11], [10, 6], [11, 5], [12, 4]]) px(c, x, y, 1, 1, "#2a2420"); px(c, 2, 2, 12, 1, "#5a524a"); px(c, 2, 13, 12, 1, "#5a524a"); px(c, 2, 2, 1, 12, "#5a524a"); px(c, 13, 2, 1, 12, "#5a524a"); });
  canvasTex(scene, "tpit", 16, 16, (c) => { px(c, 1, 2, 14, 12, "#0e0c0a"); px(c, 2, 1, 12, 1, "#3a342c"); px(c, 1, 14, 14, 1, "#3a342c"); for (const x of [3, 7, 11]) { px(c, x, 9, 1, 4, "#8a7050"); px(c, x, 8, 1, 1, "#c8b088"); } px(c, 5, 11, 1, 2, "#8a7050"); px(c, 9, 10, 1, 3, "#8a7050"); });
  canvasTex(scene, "tfallen", 16, 12, (c) => { px(c, 2, 3, 12, 8, "#8a8070"); px(c, 3, 2, 9, 2, "#a89c88"); px(c, 2, 10, 12, 1, "#4a443a"); px(c, 6, 5, 3, 1, "#6a6256"); });
  canvasTex(scene, "ladder", 16, 16, (c) => { px(c, 4, 0, 2, 16, "#8a5f35"); px(c, 10, 0, 2, 16, "#8a5f35"); for (let y = 2; y < 16; y += 4) px(c, 4, y, 8, 2, "#a87443"); px(c, 3, 0, 10, 1, "#f2e6c9"); });
  canvasTex(scene, "hole", 16, 16, (c) => { px(c, 2, 4, 12, 10, "#0e0c0a"); px(c, 4, 2, 8, 3, "#0e0c0a"); px(c, 1, 12, 14, 3, "#2a241e"); px(c, 3, 3, 1, 1, "#6c675e"); });
  canvasTex(scene, "hoard", 20, 16, (c) => {
    px(c, 2, 13, 16, 3, "rgba(0,0,0,0.3)"); px(c, 1, 6, 8, 8, "#9c5532"); px(c, 2, 4, 6, 3, "#7a4a2a");
    px(c, 10, 9, 9, 5, "#6b4a2b"); px(c, 11, 8, 7, 2, "#8a5f35");
    for (const [x, y] of [[4, 12], [12, 7], [15, 8], [8, 13], [17, 12]]) px(c, x, y, 2, 1, "#f2c14e");
  });
  const bat = canvasTex(scene, "bat", 32, 16, (c) => { for (const o of [0, 16]) { px(c, o + 6, 7, 4, 3, "#2a241e"); px(c, o + 6, 6, 1, 1, "#2a241e"); px(c, o + 9, 6, 1, 1, "#2a241e"); if (o) { px(c, o + 1, 5, 5, 2, "#3a332c"); px(c, o + 10, 5, 5, 2, "#3a332c"); } else { px(c, o + 2, 8, 4, 3, "#3a332c"); px(c, o + 10, 8, 4, 3, "#3a332c"); } } });
  bat.add(0, 0, 0, 0, 16, 16); bat.add(1, 0, 16, 0, 16, 16);
  const myr = canvasTex(scene, "myrmex", 32, 16, (c) => {
    for (const o of [0, 16]) {
      const f = o ? 1 : 0, D = "#2a1d14", B = "#5a3a1a";
      px(c, o + 1, 14, 14, 2, "rgba(0,0,0,0.25)");
      for (const x of [4, 7, 10]) { px(c, o + x - f, 11, 1, 3, D); px(c, o + x + 1 + f, 11, 1, 3, D); }
      px(c, o + 1, 7, 5, 5, B); px(c, o + 6, 8, 3, 3, B); px(c, o + 9, 6, 5, 5, B); px(c, o + 13, 7, 2, 2, "#e8c86a");
      px(c, o + 12, 3, 1, 3, D); px(c, o + 14, 2, 1, 3, D); px(c, o + 14, 10, 2, 1, D); px(c, o + 2, 8, 2, 1, "#7a5a3a");
    }
  });
  myr.add(0, 0, 0, 0, 16, 16); myr.add(1, 0, 16, 0, 16, 16);
  const eid = canvasTex(scene, "eidolon", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0;
      px(c, o + 5, 5, 6, 8 + f, "rgba(200,205,220,0.55)"); px(c, o + 6, 1, 4, 4, "rgba(220,225,235,0.7)"); px(c, o + 7, 2, 1, 1, "#1a1a2a"); px(c, o + 8, 2, 1, 1, "#1a1a2a");
      px(c, o + 4, 6, 1, 5, "rgba(200,205,220,0.4)"); px(c, o + 11, 6, 1, 5, "rgba(200,205,220,0.4)"); px(c, o + 6, 13 + f, 4, 2, "rgba(200,205,220,0.25)"); }
  });
  eid.add(0, 0, 0, 0, 16, 16); eid.add(1, 0, 16, 0, 16, 16);
  const lam = canvasTex(scene, "lampad", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0;
      px(c, o + 5, 6, 6, 8, "#4a3a6a"); px(c, o + 6, 1, 4, 5, "#d8c8e8"); px(c, o + 5, 1, 6, 2, "#1a1a2a"); px(c, o + 7, 3, 1, 1, "#1a1a2a"); px(c, o + 8, 3, 1, 1, "#1a1a2a");
      px(c, o + 12, 3, 1, 8, "#6b4a2b"); px(c, o + 11, 1 - f, 3, 3, "#f2c14e"); px(c, o + 12, 0, 1, 2, "#e0703a"); }
  });
  lam.add(0, 0, 0, 0, 16, 16); lam.add(1, 0, 16, 0, 16, 16);
  // The skiophos: a pale, wavering light, a little above the ground, with a faint glow round it.
  const wisp = canvasTex(scene, "skiophos", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0;
      px(c, o + 5, 14, 6, 1, "rgba(160,200,190,0.18)");
      px(c, o + 4, 4 + f, 8, 6, "rgba(170,230,210,0.18)"); px(c, o + 5, 3 + f, 6, 8, "rgba(170,230,210,0.18)");
      px(c, o + 6, 5 + f, 4, 4, "rgba(200,245,230,0.6)"); px(c, o + 7, 6 + f, 2, 2, "#f2fff8"); px(c, o + 7 + f, 4 + f, 1, 1, "#ffffff"); }
  });
  wisp.add(0, 0, 0, 0, 16, 16); wisp.add(1, 0, 16, 0, 16, 16);
  // Melinoe: a tall woman, one side pale as the moon and one side dark as earth, hair loose, a dark veil.
  const mel = canvasTex(scene, "melinoe", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0, P = "#e8e4ec", K = "#2a2430", V = "#3a2a4a";
      px(c, o + 5, 15, 6, 1, "rgba(0,0,0,0.25)");
      px(c, o + 5, 0, 6, 2, V); px(c, o + 4, 2, 1, 9, V); px(c, o + 11, 2, 1, 9, V); // the veil
      px(c, o + 6, 2, 2, 4, P); px(c, o + 8, 2, 2, 4, K); px(c, o + 6, 3, 1, 1, "#1a1420"); px(c, o + 9, 3, 1, 1, "#d8e8ff"); // the face, two-sided
      px(c, o + 5, 6, 3, 8, P); px(c, o + 8, 6, 3, 8, K); px(c, o + 5, 14, 6, 1, V); // the long gown, pale and dark
      px(c, o + 4 - f, 7, 1, 4, P); px(c, o + 11 + f, 7, 1, 4, K); // arms
      px(c, o + 12 + f, 4, 1, 1, "rgba(200,220,240,0.6)"); }
  });
  mel.add(0, 0, 0, 0, 16, 16); mel.add(1, 0, 16, 0, 16, 16);
  // Hecate's hound: black, lean, with cold white-blue eyes (frame 0 standing, frame 1 running).
  strip("melankyos", (c, o, f) => {
    px(c, o + 2, 14, 12, 2, "rgba(0,0,0,0.3)");
    const B = "#16141c", D = "#0a090e", E = "#bfe0ff";
    if (f === 0) { px(c, o + 4, 10, 1, 4, D); px(c, o + 6, 10, 1, 4, D); px(c, o + 10, 10, 1, 4, D); px(c, o + 12, 10, 1, 4, D); }
    else { px(c, o + 3, 10, 1, 4, D); px(c, o + 7, 10, 1, 3, D); px(c, o + 9, 10, 1, 3, D); px(c, o + 13, 10, 1, 4, D); }
    px(c, o + 3, 6, 10, 5, B); px(c, o + 4, 5, 6, 1, "#26222e"); px(c, o + 0, 5, 4, 2, B); px(c, o + 0, 4, 1, 2, D);
    px(c, o + 11, 3, 4, 5, B); px(c, o + 15, 5, 1, 2, D); px(c, o + 11, 1, 1, 2, B); px(c, o + 14, 1, 1, 2, B);
    px(c, o + 13, 4, 1, 1, E); px(c, o + 12, 4, 1, 1, "rgba(191,224,255,0.4)"); px(c, o + 12, 7, 3, 1, "#3a2a3a");
  });

  // Wandering monsters (AEGIS Terata).
  const cen = canvasTex(scene, "centaur", 48, 24, (c) => {
    for (const o of [0, 24]) { const f = o ? 1 : 0, H = "#7a4a2a", D = "#4a2c18";
      px(c, o + 3, 21, 18, 3, "rgba(0,0,0,0.25)");
      px(c, o + 2, 11, 14, 7, H); px(c, o + 1, 12, 2, 4, D); px(c, o + 0, 13, 2, 6, D); // body and tail
      for (const [x, k] of [[3, f], [6, -f], [12, -f], [15, f]] as [number, number][]) px(c, o + x + k, 18, 2, 4, D);
      px(c, o + 13, 4, 6, 8, "#c98e62"); px(c, o + 14, 0, 4, 4, "#c98e62"); px(c, o + 14, 0, 4, 1, "#2a1d14"); px(c, o + 13, 1, 1, 3, "#2a1d14");
      px(c, o + 17, 2, 1, 1, "#1a1210"); px(c, o + 13, 7, 6, 2, "#5e7f34"); // eye, fillet of leaves
      px(c, o + 19, 3 + f, 1, 10, "#8a5f35"); px(c, o + 20, 4 + f, 1, 8, "#e9e1cf"); // bow
      px(c, o + 11, 5, 2, 4, "#6b4a2b"); // quiver
    }
  });
  cen.add(0, 0, 0, 0, 24, 24); cen.add(1, 0, 24, 0, 24, 24);
  // Chiron the wise centaur: grey-bearded, a dappled grey horse's body, a lyre in his hand (frame 1: plucking it).
  const chi = canvasTex(scene, "chiron", 48, 24, (c) => {
    for (const o of [0, 24]) { const f = o ? 1 : 0, H = "#a8a49a", D = "#6a6660", S = "#d8b08a";
      px(c, o + 3, 21, 18, 3, "rgba(0,0,0,0.25)");
      px(c, o + 2, 11, 14, 7, H); px(c, o + 5, 13, 2, 1, D); px(c, o + 10, 12, 2, 1, D); px(c, o + 1, 12, 2, 4, "#e8e4d8"); px(c, o + 0, 13, 2, 6, "#e8e4d8");
      for (const x of [3, 6, 12, 15]) px(c, o + x, 18, 2, 4, D);
      px(c, o + 13, 4, 6, 8, S); px(c, o + 14, 0, 4, 4, S); px(c, o + 13, 0, 6, 1, "#e8e4d8"); px(c, o + 13, 1, 1, 3, "#e8e4d8");
      px(c, o + 14, 4, 5, 3, "#e8e4d8"); px(c, o + 15, 7, 3, 1, "#e8e4d8"); px(c, o + 17, 2, 1, 1, "#1a1210"); // the long white beard
      px(c, o + 13, 7, 6, 3, "#5a6a8a"); // a blue chlamys over his shoulders
      px(c, o + 19, 6, 1, 6, "#c8a050"); px(c, o + 22, 6, 1, 6, "#c8a050"); px(c, o + 19, 11, 4, 1, "#8a6a3a"); px(c, o + 20, 6, 2, 1, "#c8a050"); // the lyre
      if (f) { px(c, o + 20, 7, 1, 4, "#e8e4d8"); px(c, o + 18, 8, 2, 2, S); } else px(c, o + 21, 7, 1, 4, "#e8e4d8");
    }
  });
  chi.add(0, 0, 0, 0, 24, 24); chi.add(1, 0, 24, 0, 24, 24);
  // The Graiai: three grey sisters hunched by a fire, one eye among them (frames 0–2: which sister holds it; 3: passing).
  const gra = canvasTex(scene, "graiai", 5 * 40, 18, (c) => {
    for (let k = 0; k < 5; k++) { const o = k * 40;
      px(c, o + 2, 16, 36, 2, "rgba(0,0,0,0.22)");
      for (const [i, x] of [[0, 3], [1, 15], [2, 27]] as [number, number][]) {
        px(c, o + x, 7, 10, 9, "#7a7670"); px(c, o + x + 1, 6, 8, 2, "#8a8680"); px(c, o + x + 2, 2, 6, 5, "#b8b0a0"); // hunched cloak, a bald grey head
        px(c, o + x + 1, 1, 8, 3, "#d8d4cc"); px(c, o + x + 1, 3, 1, 5, "#d8d4cc"); px(c, o + x + 8, 3, 1, 5, "#d8d4cc"); // wisps of white hair
        px(c, o + x + 4, 6, 2, 1, "#5a4a40"); px(c, o + x + 5, 7, 1, 1, "#e8e0c8"); // a single tooth
        if (k === i) { px(c, o + x + 3, 4, 3, 2, "#f4f0e8"); px(c, o + x + 4, 4, 1, 1, "#3a6a9a"); } // the eye, in this one's face
        else { px(c, o + x + 3, 4, 3, 1, "#5a5650"); } // blind
      }
      if (k === 3) { px(c, o + 12, 9, 4, 2, "#b8b0a0"); px(c, o + 24, 9, 4, 2, "#b8b0a0"); px(c, o + 18, 8, 3, 3, "#f4f0e8"); px(c, o + 19, 9, 1, 1, "#3a6a9a"); } // reaching hands, the eye between
    }
  });
  for (let k = 0; k < 5; k++) gra.add(k, 0, k * 40, 0, 40, 18); // (4: the eye gone from them all)
  // The Sphinx's rock: a crag above the way, its top flat, bones at its foot.
  canvasTex(scene, "sphinxrock", 44, 36, (c) => {
    px(c, 2, 32, 40, 4, "rgba(0,0,0,0.22)");
    px(c, 6, 12, 32, 22, "#a49c8a"); px(c, 4, 18, 36, 14, "#a49c8a"); px(c, 8, 10, 28, 3, "#c4bcaa"); px(c, 6, 12, 2, 20, "#c4bcaa"); px(c, 36, 14, 2, 18, "#7a7468");
    px(c, 10, 20, 6, 1, "#7a7468"); px(c, 22, 16, 1, 8, "#7a7468"); px(c, 28, 24, 7, 1, "#7a7468"); px(c, 14, 27, 1, 5, "#7a7468");
    px(c, 2, 33, 4, 1, "#e0d8c4"); px(c, 37, 33, 5, 1, "#e0d8c4"); px(c, 40, 31, 2, 2, "#e0d8c4"); px(c, 3, 31, 2, 2, "#d8d0bc"); // bones
  });
  // The Nemean lion: bigger than any lion, its hide gold, its mane dark. Two frames, walking.
  const nem = canvasTex(scene, "nemean", 48, 20, (c) => {
    for (const o of [0, 24]) { const f = o ? 1 : 0, B = "#e0b04a", L = "#f0d070", D = "#6a3a14";
      px(c, o + 2, 17, 20, 3, "rgba(0,0,0,0.28)");
      for (const [x, k] of [[4, f], [8, -f], [13, -f], [16, f]] as [number, number][]) px(c, o + x + k, 13, 3, 4, B);
      px(c, o + 3, 7, 16, 7, B); px(c, o + 4, 7, 14, 1, L); px(c, o + 0, 6, 3, 1, D); px(c, o + 0, 5, 1, 2, D); px(c, o + 1, 6, 2, 1, B);
      px(c, o + 14, 2, 9, 10, D); px(c, o + 17, 4, 6, 6, B); px(c, o + 18, 4, 4, 1, L); px(c, o + 20, 5, 1, 1, "#1a1008"); px(c, o + 22, 8, 1, 1, "#3a1a08"); px(c, o + 19, 9, 3, 1, "#f4ecd8");
    }
  });
  nem.add(0, 0, 0, 0, 24, 20); nem.add(1, 0, 24, 0, 24, 20);
  // The giants of the lesser kinds, drawn at full size (32 × 32, two frames, facing right).
  const giant = (key: string, draw: (c: Ctx, o: number, f: number) => void, w = 32) => {
    const t = canvasTex(scene, key, w * 2, 32, (c) => { draw(c, 0, 0); draw(c, w, 1); });
    t.add(0, 0, 0, 0, w, 32); t.add(1, 0, w, 0, w, 32);
  };
  // Talos, the bronze man Hephaestus made (Hephaestus' champion): a giant of bronze, three times a man's height,
  // a boulder raised over his head, eyes like coals, and at his left ankle the bronze nail that stops his one vein.
  { const TW = 30, TH = 50;
    const t = canvasTex(scene, "talos", TW * 2, TH, (c) => { for (const f of [0, 1]) {
      const o = f * TW, B = "#b8862e", L = "#e2b452", D = "#7a5418", K = "#3a2810", S = "#8a8478", SL = "#aaa498", SD = "#5e5a52";
      const bob = f; // the stride lifts him a pixel
      px(c, o + 4, 47, 22, 2, "rgba(0,0,0,0.25)");
      // legs, striding: one forward a step in the second frame
      const leg = (x: number, y0: number, len: number) => { px(c, o + x, y0, 4, len, B); px(c, o + x, y0, 1, len, L); px(c, o + x + 3, y0, 1, len, D); px(c, o + x - 1, y0 + len, 6, 2, D); px(c, o + x, y0 + Math.round(len * 0.45), 4, 1, D); };
      leg(9, 31 - bob, 14 + (f ? 1 : 0)); leg(17, 31 - bob, 14 - (f ? 1 : 0));
      px(c, o + 9, 41 - bob, 2, 1, "#fff2a0"); px(c, o + 8, 41 - bob, 1, 1, "#c89030"); // the nail at his left ankle
      // the kilt of bronze plates
      px(c, o + 8, 27 - bob, 14, 5, D); for (let x = 8; x < 22; x += 3) px(c, o + x, 28 - bob, 2, 4, B); px(c, o + 8, 27 - bob, 14, 1, K);
      // the torso: broad chest, plates hammered into muscle
      px(c, o + 7, 14 - bob, 16, 13, B); px(c, o + 8, 14 - bob, 14, 2, L); px(c, o + 7, 16 - bob, 2, 10, L); px(c, o + 21, 15 - bob, 2, 11, D);
      px(c, o + 14, 17 - bob, 1, 8, D); px(c, o + 10, 20 - bob, 4, 1, D); px(c, o + 16, 20 - bob, 4, 1, D); px(c, o + 11, 23 - bob, 3, 1, D); px(c, o + 16, 23 - bob, 3, 1, D);
      // head under a crested helm, coal eyes
      px(c, o + 11, 7 - bob, 8, 7, B); px(c, o + 11, 7 - bob, 8, 2, L); px(c, o + 18, 8 - bob, 1, 6, D); px(c, o + 13, 5 - bob, 4, 2, D); px(c, o + 14, 4 - bob, 2, 1, "#a83020");
      px(c, o + 12, 10 - bob, 2, 1, "#ff6020"); px(c, o + 16, 10 - bob, 2, 1, "#ff6020"); px(c, o + 12, 12 - bob, 6, 1, D);
      // arms raised, a boulder held overhead
      px(c, o + 4, 5 - bob + f, 3, 12, B); px(c, o + 4, 5 - bob + f, 1, 12, L); px(c, o + 23, 5 - bob + f, 3, 12, B); px(c, o + 25, 5 - bob + f, 1, 12, D);
      px(c, o + 5, 14 - bob, 3, 2, B); px(c, o + 22, 14 - bob, 3, 2, B);
      const by = f; px(c, o + 3, by, 24, 6, S); px(c, o + 5, by - 1 < 0 ? 0 : by - 1, 20, 1, S); px(c, o + 4, by, 12, 2, SL); px(c, o + 18, by + 3, 8, 3, SD); px(c, o + 10, by + 3, 2, 1, SD); px(c, o + 3, by + 5, 24, 1, SD);
    } });
    t.add(0, 0, 0, 0, TW, TH); t.add(1, 0, TW, 0, TW, TH); }
  // The ketos, Poseidon's sea-beast (Poseidon's champion), as the vase-painters drew it: a long fanged snout on a reared
  // neck, a fan of fin behind the head, its body heaped along the sand in rolling humps finned along the back, and a
  // fish's forked tail curled up behind, sea-water running off it. Two frames: the humps roll and the jaws gape.
  { const KW = 48, KH = 32;
    const t = canvasTex(scene, "ketos", KW * 2, KH, (c) => { for (const f of [0, 1]) {
      const o = f * KW, B = "#2e6e72", L = "#5aa49a", D = "#163a42", P = "#c8d4a8", F = "#7a3a4a", FL = "#b0606a", K = "#100c0c", W = "#bfe4ea";
      px(c, o + 2, 29, 42, 3, "rgba(0,0,0,0.25)");
      // the body, tail (left) to neck (right), heaped in smooth rolling humps, a fin along the back
      let ty = 22;
      for (let x = 6; x <= 33; x++) {
        const hump = x > 30 ? 0 : Math.round(Math.max(0, Math.sin((x - 6 + f * 3) * 0.37)) * 7), y = 21 - hump;
        if (x === 6) ty = y;
        px(c, o + x, y, 1, 7, B); px(c, o + x, y, 1, 1, L); px(c, o + x, y + 6, 1, 1, P); if (hump > 1) px(c, o + x, y + 5, 1, 1, D);
        if ((x - 6 + f * 3) % 5 === 2 && x < 30) { px(c, o + x, y - 2, 1, 2, F); px(c, o + x + 1, y - 1, 1, 1, F); px(c, o + x, y - 2, 1, 1, FL); }
      }
      // the tail, rising off the sand and fanning into a fish's fluke
      const tx = 6;
      px(c, o + tx - 2, ty - 1, 3, 5, B); px(c, o + tx - 2, ty - 1, 1, 5, L); px(c, o + tx - 4, ty - 5, 3, 5, B); px(c, o + tx - 4, ty - 5, 1, 5, L);
      const fy = ty - 5 - f; // the fluke flicks
      px(c, o + tx - 6, fy - 6, 2, 6, F); px(c, o + tx - 6, fy - 6, 1, 2, FL); px(c, o + tx - 2, fy - 5, 2, 5, F); px(c, o + tx - 1, fy - 5, 1, 2, FL); px(c, o + tx - 4, fy - 1, 3, 2, F);
      // the neck, reared up, pale-throated
      for (const [x, y] of [[31, 18], [32, 15], [33, 12], [34, 9]]) { px(c, o + x, y, 4, 5, B); px(c, o + x, y, 1, 5, L); px(c, o + x + 3, y, 1, 5, P); }
      // the head: a long snout, jaws gaping on fangs, a gold eye, gill-slits, and a fan of fin behind
      const g = f, hx = 33, hy = 2;
      px(c, o + hx - 3, hy + 1, 2, 7, F); px(c, o + hx - 2, hy - 1, 1, 3, F); px(c, o + hx, hy - 2, 1, 3, F); px(c, o + hx + 2, hy - 1, 1, 2, F); px(c, o + hx - 3, hy + 1, 1, 1, FL); px(c, o + hx, hy - 2, 1, 1, FL); // the fin-fan
      px(c, o + hx, hy, 9, 7, B); px(c, o + hx + 1, hy, 7, 1, L); px(c, o + hx, hy + 1, 1, 5, L); // the skull
      px(c, o + hx + 8, hy + 1, 7, 3, B); px(c, o + hx + 8, hy + 1, 7, 1, L); px(c, o + hx + 14, hy, 1, 2, B); px(c, o + hx + 12, hy + 2, 1, 1, D); // the upper jaw, the snout tipped up, a nostril
      px(c, o + hx + 8, hy + 4, 6, 2 + g, "#5a1418"); px(c, o + hx + 8, hy + 4, 6, 1, "#8a2a24"); // the gullet
      for (const x of [9, 11, 13]) px(c, o + hx + x, hy + 4, 1, 1, "#f0ece0"); // fangs hanging
      px(c, o + hx + 3, hy + 6 + g, 11, 2, B); px(c, o + hx + 3, hy + 7 + g, 11, 1, D); for (const x of [10, 12]) px(c, o + hx + x, hy + 5 + g, 1, 1, "#f0ece0"); // the lower jaw, fangs up
      px(c, o + hx + 4, hy + 2, 2, 2, "#f0c030"); px(c, o + hx + 5, hy + 2, 1, 2, K); // a gold eye, slit
      px(c, o + hx + 1, hy + 3, 1, 3, D); px(c, o + hx + 3, hy + 4, 1, 2, D); // gill-slits
      // sea-water running off it
      px(c, o + hx + 12, hy + 8 + g * 3, 1, 1, W); px(c, o + 20, 28 - f, 1, 1, W); px(c, o + 12 + f * 4, 28, 1, 1, W); px(c, o + hx - 1, hy + 10 + g, 1, 1, W);
    } });
    t.add(0, 0, 0, 0, KW, KH); t.add(1, 0, KW, 0, KW, KH); }
  // Porphyrion, king of the Giants (Hera's champion), as the altar-carvers showed the Earth's sons: a wild black-haired,
  // black-bearded giant with fire in his eyes, a bear's hide over one shoulder, an oak torn up by the roots in his fist,
  // and for legs two great serpents, coiling out to either side and lifting their heads. Two frames: the oak sways back
  // for the blow, the serpents' heads weave.
  { const PW = 34, PH = 60, DY = 8; /* (headroom for the oak's crown) */
    const t = canvasTex(scene, "porphyrion", PW * 2, PH, (c) => { for (const f of [0, 1]) {
      c.save(); c.translate(0, DY); const o = f * PW, S = "#9a6440", SL = "#c08a5c", SD = "#5e3a22", H = "#16110e", N = "#4e6a46", NL = "#7e9c6a", ND = "#26361f", NB = "#cfc48e", E = "#ff8a20";
      px(c, o + 2, 49, 30, 3, "rgba(0,0,0,0.25)");
      // the serpent legs: out from the hips, down to the ground, and up again into heads, one to each side
      const coil = (pts: [number, number][]) => { for (const [x, y] of pts) { px(c, o + x, y, 5, 5, N); px(c, o + x, y, 5, 1, NL); px(c, o + x, y + 4, 5, 1, NB); px(c, o + x + 4, y + 1, 1, 3, ND); } };
      coil([[12, 30], [10, 34], [8, 38], [6, 42], [4, 45], [1, 42 - f]]);
      coil([[17, 30], [19, 34], [21, 38], [23, 42], [25, 45], [28, 42 + f]]);
      const head = (x: number, y: number, dir: number) => { px(c, o + x, y, 5, 4, N); px(c, o + x, y, 5, 1, NL); px(c, o + x + (dir < 0 ? 0 : 3), y + 1, 2, 1, "#e8c040"); px(c, o + x + (dir < 0 ? -2 : 5), y + 2, 2, 1, "#c84a3a"); };
      head(0, 37 - f, -1); head(29, 37 + f, 1);
      // the hips, girt in a hide
      px(c, o + 11, 27, 12, 5, "#6a4a2c"); px(c, o + 11, 27, 12, 1, "#8a6840"); px(c, o + 13, 31, 2, 2, "#6a4a2c"); px(c, o + 19, 31, 2, 2, "#6a4a2c");
      // the torso, huge and bare
      px(c, o + 10, 14, 14, 13, S); px(c, o + 11, 14, 12, 2, SL); px(c, o + 22, 15, 2, 11, SD); px(c, o + 12, 19, 4, 1, SD); px(c, o + 18, 19, 4, 1, SD); px(c, o + 16, 22, 1, 3, SD);
      // a bear's hide over his left shoulder, a paw hanging
      px(c, o + 9, 13, 5, 4, "#5a4030"); px(c, o + 8, 15, 4, 7, "#5a4030"); px(c, o + 9, 13, 5, 1, "#7a5a40"); for (const [x, y] of [[9, 16], [10, 19], [8, 20], [12, 14]]) px(c, o + x, y, 1, 1, "#7a5a40"); // a bear's pelt over the shoulder
      px(c, o + 7, 21, 3, 3, "#5a4030"); px(c, o + 7, 23, 1, 1, "#d8ccb0"); px(c, o + 9, 23, 1, 1, "#d8ccb0"); // its paw, clawed
      // the left arm, hanging, fist clenched
      px(c, o + 7, 16, 3, 11, S); px(c, o + 7, 16, 1, 11, SL); px(c, o + 6, 26, 5, 4, S); px(c, o + 6, 29, 5, 1, SD);
      // the head: a mane of black hair, a black beard, eyes like banked fires
      px(c, o + 12, 3, 10, 5, H); px(c, o + 11, 4, 1, 3, H); px(c, o + 22, 4, 1, 4, H); px(c, o + 13, 2, 2, 1, H); px(c, o + 18, 2, 3, 1, H); // the mane
      px(c, o + 13, 6, 8, 7, S); px(c, o + 13, 6, 8, 1, SL); px(c, o + 20, 7, 1, 5, SD); px(c, o + 14, 8, 6, 1, H); // the face, a heavy brow
      px(c, o + 14, 9, 2, 1, E); px(c, o + 18, 9, 2, 1, E);
      px(c, o + 13, 11, 8, 5, H); px(c, o + 14, 16, 6, 1, H); px(c, o + 16, 17, 2, 1, H); px(c, o + 15, 12, 4, 1, "#6a2418"); // the beard, a mouth in it
      // the right arm raised, and the uprooted oak held up in it, swaying back for the blow
      const sw = f; // frame 1: the oak drawn back a pixel
      px(c, o + 23, 13, 4, 4, S); px(c, o + 25, 8 + sw, 3, 7 - sw, S); px(c, o + 25, 8 + sw, 1, 7 - sw, SL); px(c, o + 24, 7 + sw, 5, 3, S); // the arm, the fist
      const tx = 26 + sw;
      px(c, o + tx, -2, 3, 20, "#5a3a20"); px(c, o + tx, -2, 1, 20, "#7a5432"); px(c, o + tx - 2, 0, 2, 1, "#5a3a20"); px(c, o + tx + 3, -1, 2, 1, "#5a3a20"); // the trunk, a branch or two
      for (const [x, y, w] of [[-2, 17, 2], [3, 17, 2], [-1, 19, 1], [3, 19, 1], [1, 18, 1], [1, 20, 1]] as [number, number, number][]) px(c, o + tx + x, y, w, 2, "#6a4a2a"); // the roots, earth still on them
      px(c, o + tx - 1, 18, 1, 1, "#4a3a2a"); px(c, o + tx + 3, 21, 1, 1, "#4a3a2a");
      for (const [x, y, w, h] of [[-6, -5, 6, 4], [-1, -8, 7, 5], [4, -5, 4, 4], [-4, -8, 4, 3], [-3, -3, 8, 3]] as [number, number, number, number][]) { px(c, o + tx + x, y, w, h, "#3a6a2a"); px(c, o + tx + x, y, w, 1, "#5a8a3a"); } // the crown of leaves
      px(c, o + tx - 3, -6, 1, 1, "#5a8a3a"); px(c, o + tx + 2, -4, 1, 1, "#2a4a1e"); px(c, o + tx - 1, -2, 1, 1, "#2a4a1e");
      c.restore();
    } });
    t.add(0, 0, 0, 0, PW, PH); t.add(1, 0, PW, 0, PW, PH); }
  // The priestess' ox-cart, with no oxen (Hera's champion: Kleobis and Biton): a two-wheeled cart, its bed garlanded
  // for the festival, the yoke-pole lying empty on the ground.
  canvasTex(scene, "oxcart", 40, 24, (c) => {
    const W = "#8a6038", WL = "#aa8050", WD = "#5a3c20";
    px(c, 2, 21, 36, 3, "rgba(0,0,0,0.22)");
    px(c, 24, 16, 15, 2, W); px(c, 24, 16, 15, 1, WL); px(c, 36, 13, 2, 7, WD); px(c, 34, 13, 6, 1, WD); // the yoke-pole, and the yoke at its end
    px(c, 3, 8, 24, 7, W); px(c, 3, 8, 24, 1, WL); px(c, 3, 14, 24, 1, WD); for (const x of [8, 14, 20]) px(c, x, 9, 1, 5, WD); // the bed, planked
    px(c, 2, 5, 2, 10, WD); px(c, 26, 5, 2, 10, WD); px(c, 2, 5, 26, 1, W); // the rails
    for (const [x, col] of [[4, "#c83a3a"], [7, "#4a8a3a"], [10, "#f0e0a0"], [13, "#4a8a3a"], [16, "#c83a3a"], [19, "#4a8a3a"], [22, "#f0e0a0"], [25, "#4a8a3a"]] as [number, string][]) px(c, x, 6, 2, 2, col); // the festival garland
    // the wheel: a cross-bar wheel, as the old carts had, drawn in steps (no curves)
    const cx = 15, cy = 16, R = "#4a3018";
    px(c, cx - 3, cy - 6, 7, 1, R); px(c, cx - 3, cy + 6, 7, 1, R); px(c, cx - 6, cy - 3, 1, 7, R); px(c, cx + 6, cy - 3, 1, 7, R);
    px(c, cx - 5, cy - 5, 2, 2, R); px(c, cx + 4, cy - 5, 2, 2, R); px(c, cx - 5, cy + 4, 2, 2, R); px(c, cx + 4, cy + 4, 2, 2, R);
    px(c, cx - 5, cy, 11, 1, WD); px(c, cx - 1, cy - 5, 1, 11, W); px(c, cx + 1, cy - 5, 1, 11, W); px(c, cx - 1, cy - 1, 3, 3, R); // the bars and the hub
  });
  // The Earth's herb (Hera's champion): a low rosette of furred grey leaves, warm as skin, a dark red flower in it.
  canvasTex(scene, "gaiaherb", 12, 10, (c) => {
    px(c, 1, 8, 10, 2, "rgba(0,0,0,0.2)");
    for (const [x, y, w] of [[0, 5, 4], [8, 5, 4], [2, 3, 3], [7, 3, 3], [4, 6, 4], [3, 1, 2], [7, 1, 2]] as [number, number, number][]) { px(c, x, y, w, 3, "#7a8a6a"); px(c, x, y, w, 1, "#a8b498"); }
    px(c, 5, 3, 2, 3, "#8a2030"); px(c, 5, 3, 1, 1, "#d04858"); px(c, 6, 6, 1, 2, "#5a6a4a");
  });
  // Python's revenant (Apollo's champion): the great serpent Apollo shot at Delphi and left to rot, come back. A heap
  // of rotten coils, grey-green, the ribs showing white through the hide, a skull-headed snout with the jaw hanging
  // open on bone, and eyes like marsh-light. Two frames: the coils heave, the jaw drops, the eyes flicker.
  { const YW = 64, YH = 38;
    const t = canvasTex(scene, "python", YW * 2, YH, (c) => { for (const f of [0, 1]) {
      const o = f * YW, B = "#7a8a6c", L = "#a8b490", D = "#3a4434", P = "#e6dcc0", R = "#6a4a48", K = "#101410", E = f ? "#d8ffe0" : "#a0f0b0";
      px(c, o + 2, 35, 58, 3, "rgba(0,0,0,0.28)");
      // the back coil, heaped behind
      for (let x = 10; x <= 42; x++) { const h = Math.round(Math.max(0, Math.sin((x - 2 + f * 2) * 0.24)) * 9), y = 22 - h; if (h < 2) continue; px(c, o + x, y, 1, 7, "#5e6c52"); px(c, o + x, y, 1, 1, "#86947a"); px(c, o + x, y + 6, 1, 1, D); }
      // the front coil, the ribs showing through the rot
      for (let x = 4; x <= 47; x++) {
        const h = x > 43 ? 0 : Math.round(Math.max(0, Math.sin((x - 4 - f * 2) * 0.24)) * 8), y = 25 - h;
        px(c, o + x, y, 1, 9, B); px(c, o + x, y, 1, 1, L); px(c, o + x, y + 8, 1, 1, D); if (h > 2) px(c, o + x, y + 7, 1, 1, D);
        if (x >= 18 && x <= 28) { px(c, o + x, y + 2, 1, 5, "#4a2e2c"); if (x % 3 === 0) { px(c, o + x, y + 2, 1, 5, P); px(c, o + x + 1, y + 6, 1, 1, P); } if (x === 18 || x === 28) px(c, o + x, y + 2, 1, 5, R); } // the hide torn open, the ribs bare
        else if (x % 7 === 3) px(c, o + x, y + 3, 2, 2, R); // rot
      }
      px(c, o + 1, 30, 4, 3, B); px(c, o, 31, 2, 2, D); // the tail's end
      // the neck, rearing
      for (const [x, y] of [[44, 21], [46, 17], [48, 13], [50, 9]]) { px(c, o + x, y, 6, 6, B); px(c, o + x, y, 1, 6, L); px(c, o + x + 5, y + 1, 1, 4, D); px(c, o + x + 2, y + 2, 2, 1, P); }
      // the head: skull-like, jaw hanging open on bone, eyes like marsh-light
      const g = f, hx = 50, hy = 1;
      px(c, o + hx, hy, 10, 7, B); px(c, o + hx + 1, hy, 8, 1, L); px(c, o + hx + 9, hy + 2, 4, 4, B); px(c, o + hx + 10, hy + 2, 3, 1, L); // the skull, the snout
      px(c, o + hx + 5, hy + 1, 3, 2, P); px(c, o + hx + 10, hy + 3, 2, 1, P); // bone through the hide
      px(c, o + hx + 3, hy + 2, 3, 3, K); px(c, o + hx + 4, hy + 3, 1, 1, E); // the eye socket, and the light in it
      px(c, o + hx + 5, hy + 6, 8, 2 + g, "#2a1a1a"); // the gullet
      for (const x of [6, 8, 10, 12]) px(c, o + hx + x, hy + 6, 1, 1, P); // fangs
      px(c, o + hx + 3, hy + 8 + g, 10, 2, P); px(c, o + hx + 3, hy + 9 + g, 10, 1, "#b0a890"); for (const x of [7, 11]) px(c, o + hx + x, hy + 7 + g, 1, 1, P); // the jaw, bare bone
      // grave-mist about it
      for (const [x, y] of f ? [[12, 6], [30, 3], [38, 9], [58, 16]] : [[16, 8], [26, 5], [41, 6], [60, 13]]) px(c, o + x, y, 1, 1, "#c8e8d0");
    } });
    t.add(0, 0, 0, 0, YW, YH); t.add(1, 0, YW, 0, YW, YH); }
  // The pirates' black ship, drawn up on the shingle (Dionysus' champion): a dark hull with an eye painted at the prow
  // and a bronze ram, the stern curling up like a scorpion's tail, oars shipped, the sail furled on its yard.
  canvasTex(scene, "pirateship", 60, 40, (c) => {
    const H = "#1e1a18", HL = "#3a302a";
    px(c, 2, 36, 56, 4, "rgba(0,0,0,0.25)");
    px(c, 6, 26, 46, 10, H); px(c, 6, 26, 46, 2, HL); px(c, 4, 28, 3, 6, H); px(c, 51, 27, 4, 7, H); // the hull
    px(c, 2, 18, 3, 10, H); px(c, 1, 15, 3, 4, H); px(c, 3, 13, 3, 2, H); px(c, 2, 18, 1, 10, HL); // the stern, curling up
    px(c, 54, 32, 6, 3, "#b07a3a"); px(c, 54, 32, 6, 1, "#d8a050"); // the bronze ram
    px(c, 46, 28, 4, 3, "#e8e0d0"); px(c, 47, 29, 2, 2, "#1a1a3a"); px(c, 46, 28, 4, 1, "#8a2a20"); // the eye at the prow
    for (let x = 10; x <= 44; x += 5) { px(c, x, 31, 1, 7, "#6a4a2a"); px(c, x - 1, 37, 2, 1, "#6a4a2a"); } // oars, shipped
    px(c, 28, 2, 2, 24, "#5a3a20"); px(c, 28, 2, 1, 24, "#7a5432"); // the mast
    px(c, 17, 4, 24, 2, "#5a3a20"); px(c, 18, 6, 22, 3, "#d8ccaa"); for (const x of [21, 26, 31, 36]) px(c, x, 6, 1, 3, "#a89a78"); // the yard, the furled sail
    px(c, 18, 9, 1, 3, "#a89a78"); px(c, 39, 9, 1, 3, "#a89a78"); // the brails hanging
  });
  // A herm knocked down (Hermes' champion): the square stone pillar lying in the dust, its bearded head broken off
  // beside it and still smiling, a little cairn of travellers' stones scattered.
  canvasTex(scene, "hermfallen", 32, 14, (c) => {
    const S = "#b8b0a0", SL = "#d4ccba", SD = "#8a8478";
    px(c, 1, 11, 30, 3, "rgba(0,0,0,0.2)");
    px(c, 2, 6, 20, 6, S); px(c, 2, 6, 20, 1, SL); px(c, 2, 11, 20, 1, SD); px(c, 21, 6, 1, 6, SD); px(c, 12, 8, 2, 2, SD); // the pillar, on its side
    px(c, 22, 7, 1, 1, SD); px(c, 23, 9, 1, 1, SD); // the break
    px(c, 25, 4, 6, 6, S); px(c, 25, 4, 6, 1, SL); px(c, 26, 3, 4, 1, SD); px(c, 26, 9, 5, 3, "#7a7060"); px(c, 27, 6, 1, 1, "#4a4640"); px(c, 29, 6, 1, 1, "#4a4640"); px(c, 27, 8, 3, 1, "#4a4640"); // the head, bearded, smiling
    for (const [x, y] of [[4, 2], [8, 3], [15, 2], [19, 3]]) { px(c, x, y, 3, 2, SD); px(c, x, y, 3, 1, S); } // the cairn's stones, scattered
  });
  // The gate of the dead (Hermes' champion): a cave mouth in a black cliff, cypresses at its lip, pale asphodel in the
  // dark before it, and nothing to be seen inside but black.
  canvasTex(scene, "deadgate", 48, 40, (c) => {
    const R = "#3a3836", RL = "#5a5652", RD = "#1e1c1c";
    px(c, 2, 37, 44, 3, "rgba(0,0,0,0.3)");
    px(c, 4, 10, 40, 28, R); px(c, 8, 6, 32, 4, R); px(c, 14, 3, 20, 3, R); px(c, 4, 10, 40, 1, RL); px(c, 8, 6, 32, 1, RL); px(c, 14, 3, 20, 1, RL); // the cliff
    for (const [x, y] of [[6, 16], [38, 14], [10, 30], [36, 28], [20, 6]]) px(c, x, y, 3, 1, RD);
    const mouth = [6, 8, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11]; // the cave mouth, round-topped in steps
    for (const [i, h] of mouth.entries()) px(c, 24 - h, 18 + i, h * 2, 1, "#050506");
    px(c, 12, 18, 2, 20, RD); px(c, 34, 18, 2, 20, RD); // its jambs in shadow
    for (const x of [1, 42]) { px(c, x + 1, 2, 3, 34, "#1e3a26"); px(c, x, 6, 5, 26, "#1e3a26"); px(c, x + 2, 0, 1, 3, "#1e3a26"); px(c, x + 2, 32, 1, 6, "#3a2a1a"); px(c, x + 1, 8, 1, 20, "#2e5236"); } // cypresses, dark and narrow
    for (const [x, y] of [[8, 34], [15, 36], [30, 35], [38, 33], [22, 37], [26, 36]]) { px(c, x, y, 1, 3, "#5a6a4a"); px(c, x - 1, y - 1, 3, 1, "#e8e4d8"); px(c, x, y - 2, 1, 1, "#f4f2ea"); } // asphodel, pale
  });
  // The enemy's champion (Ares' champion): a huge man in full panoply, a head taller than any other. A bronze Corinthian
  // helmet with a red horsehair crest, a bronze bell-cuirass, greaves, and the great round shield (a black scorpion on
  // it) on his left arm; his spear raised overhand in his right. Two frames: a stride, the spear drawn back.
  { const HW = 26, HH = 38;
    const t = canvasTex(scene, "hoplite", HW * 2, HH, (c) => { for (const f of [0, 1]) {
      const o = f * HW, Br = "#b07a34", BrL = "#d8a050", BrD = "#6a4418", Sk = "#a8744a", R = "#a82a22", RL = "#d04a3a", K = "#1a1410";
      px(c, o + 3, 35, 20, 3, "rgba(0,0,0,0.25)");
      // legs, greaved, striding
      const st = f ? 2 : 0;
      px(c, o + 9 - st, 26, 3, 9, Sk); px(c, o + 9 - st, 28, 3, 6, Br); px(c, o + 9 - st, 28, 1, 6, BrL); px(c, o + 8 - st, 34, 4, 1, "#5a3a20");
      px(c, o + 14 + st, 26, 3, 9, Sk); px(c, o + 14 + st, 28, 3, 6, Br); px(c, o + 14 + st, 28, 1, 6, BrL); px(c, o + 14 + st, 34, 4, 1, "#5a3a20");
      // the tunic's hem, and the bronze bell-cuirass
      px(c, o + 8, 23, 10, 4, R); for (const x of [8, 10, 12, 14, 16]) px(c, o + x, 25, 1, 2, "#7a1e18");
      px(c, o + 8, 13, 10, 10, "#c89048"); px(c, o + 8, 13, 10, 1, BrL); px(c, o + 9, 15, 3, 1, BrD); px(c, o + 14, 15, 3, 1, BrD); px(c, o + 12, 17, 2, 5, BrD); px(c, o + 17, 14, 1, 9, BrD);
      // the right arm raised, the spear overhand, drawn back on frame 1
      const sb = f ? -2 : 0;
      px(c, o + 18, 10 + 0, 3, 5, Sk); px(c, o + 19, 7, 3, 4, Sk);
      px(c, o + 2 + sb, 6, 24, 1, "#6a4a2a"); px(c, o + 24 + sb, 5, 2, 3, "#c8c8c0"); px(c, o + 25 + sb, 6, 1, 1, "#f0f0e8"); px(c, o + 2 + sb, 6, 1, 2, "#8a8a80"); // the spear: ash shaft, bronze head, butt-spike
      // the helmet: Corinthian, a domed crown, cheek-pieces down past the jaw, the T of the eye-slits; the crest on a stilt
      for (const [i, w] of [6, 8, 8, 8, 8, 8, 8, 8, 7].entries()) px(c, o + 13 - Math.floor(w / 2), 3 + i, w, 1, i < 1 ? BrL : Br);
      px(c, o + 9, 4, 1, 7, BrL); px(c, o + 16, 5, 1, 7, BrD); px(c, o + 10, 6, 6, 1, BrD); // its brow-ridge
      px(c, o + 10, 7, 2, 1, K); px(c, o + 14, 7, 2, 1, K); px(c, o + 12, 7, 2, 5, K); // eye-slits and the gap between the cheek-pieces
      px(c, o + 12, 1, 2, 2, BrD); // the crest-stilt
      px(c, o + 6, 0, 13, 1, RL); px(c, o + 5, 1, 7, 1, R); px(c, o + 14, 1, 5, 1, R); px(c, o + 4, 2, 4, 2, R); px(c, o + 4, 4, 2, 2, "#7a1e18"); // the horsehair crest, sweeping down behind
      // the great round shield on his left arm (in front of him): bronze, a dark rim, a black lambda for Lakedaimon
      const half = [3, 5, 6, 7, 7, 8, 8, 8, 8, 8, 8, 7, 7, 6, 5, 3];
      for (const [i, h] of half.entries()) { const y = 12 + i; px(c, o + 8 - h, y, h * 2, 1, Br); px(c, o + 8 - h, y, 1, 1, BrD); px(c, o + 8 + h - 1, y, 1, 1, BrD); if (i < 5) px(c, o + 9 - h, y, 2, 1, BrL); }
      px(c, o + 5, 12, 6, 1, BrD); px(c, o + 5, 27, 6, 1, BrD);
      for (let i = 0; i < 8; i++) { px(c, o + 8 - Math.floor(i / 2) - 1, 16 + i, 2, 1, K); px(c, o + 8 + Math.floor(i / 2), 16 + i, 2, 1, K); } // Λ
    } });
    t.add(0, 0, 0, 0, HW, HH); t.add(1, 0, HW, 0, HW, HH); }
  // Ares' dragon, dead across its spring (Ares' champion): a great crested serpent lying in long coils, bronze-scaled,
  // its jaws gaping with the teeth wrenched out, its eye filmed.
  canvasTex(scene, "deaddrakon", 60, 24, (c) => {
    const S = "#4a6a3a", SL = "#7a9a5a", SD = "#2a3a22", B = "#c8a050";
    px(c, 2, 21, 56, 3, "rgba(0,0,0,0.25)");
    for (let x = 2; x <= 44; x++) { const y = 13 + Math.round(Math.sin(x * 0.28) * 3); px(c, x, y, 1, 7, S); px(c, x, y, 1, 1, SL); px(c, x, y + 6, 1, 1, "#c8c090"); if (x % 3 === 0) px(c, x, y + 3, 1, 1, SD); if (x % 4 === 1 && x < 42) { px(c, x, y - 2, 1, 2, B); } } // the body, scaled, crest of bronze spines
    px(c, 0, 16, 3, 2, S); // the tail's tip
    px(c, 44, 9, 12, 8, S); px(c, 44, 9, 12, 1, SL); px(c, 55, 11, 5, 4, S); // the head, the snout
    px(c, 46, 5, 1, 4, B); px(c, 48, 4, 1, 5, B); px(c, 50, 5, 1, 4, B); // its crest
    px(c, 50, 15, 10, 4, "#5a1418"); px(c, 50, 18, 10, 2, S); for (const x of [51, 57]) px(c, x, 15, 1, 1, "#f0ece0"); for (const x of [53, 55, 59]) px(c, x, 15, 1, 1, "#8a2a24"); // the jaw, gaping, two teeth left and the sockets raw
    px(c, 48, 11, 2, 2, "#a8a890"); px(c, 49, 12, 1, 1, "#6a6a5a"); // the eye, filmed
    px(c, 20, 9, 1, 3, "#5a3a20"); px(c, 21, 8, 1, 1, "#d8d8d0"); px(c, 33, 10, 1, 3, "#5a3a20"); px(c, 34, 9, 1, 1, "#d8d8d0"); // arrows in it
  });
  // Delphyne, the dragoness of the Korykian cave (Zeus' champion), asleep across its mouth: a rough outcrop with the
  // cave black in it and Zeus' sinews glinting inside; heaped coils, green-black with a bronze sheen and pale belly-plates,
  // wrapping round from behind and in front; and rising out of them a woman to the waist, her head drooping on her
  // shoulder in sleep, long black hair spilling down over the scales, a gold band at her throat and arm.
  canvasTex(scene, "delphyne", 64, 44, (c) => {
    const Rk = "#4a4640", RkL = "#6a655c", RkD = "#2c2a26", N = "#2a4a36", NL = "#4a7a52", NS = "#8a9a50", ND = "#16281e", NB = "#c8c098", NBd = "#a09870";
    const Sk = "#c89a72", SkL = "#e0b890", SkD = "#9a7050", H = "#14101a", HL = "#2a2838", Au = "#e8c040";
    px(c, 2, 41, 60, 3, "rgba(0,0,0,0.28)");
    // the outcrop, ragged against the sky, and the cave black in it
    const top = [16, 12, 9, 7, 6, 5, 5, 4, 4, 3, 3, 4, 5, 5, 6, 8, 9, 11, 14, 18];
    for (let x = 0; x < 40; x++) { const t = top[Math.floor(x / 2)]; px(c, x, t, 1, 40 - t, Rk); px(c, x, t, 1, 1, RkL); if ((x * 7) % 5 === 0) px(c, x, t + 3 + (x % 9), 1, 2, RkD); if (x % 6 === 2) px(c, x, t + 1, 2, 1, "#3e5a34"); }
    const arch = [3, 6, 8, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11];
    for (const [i, h] of arch.entries()) px(c, 18 - h, 15 + i, h * 2, 1, "#07070a");
    px(c, 7, 16, 1, 20, RkD); px(c, 28, 16, 1, 20, RkD); // the jambs in shadow
    px(c, 14, 24, 5, 3, "#b08040"); px(c, 15, 24, 3, 1, "#f0d070"); px(c, 13, 25, 1, 1, "#b08040"); px(c, 19, 26, 1, 1, "#f0d070"); // Zeus' sinews, glinting in the dark
    // the coils: a ring is drawn as blocks round an ellipse, shaded light on top and dark beneath, the back half first
    const ring = (cx: number, cy: number, rx: number, ry: number, back: boolean) => {
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2, s = Math.sin(a), behind = s < 0; if (behind !== back) continue;
        const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + s * ry);
        px(c, x - 2, y - 2, 4, 4, behind ? ND : N); if (!behind) { px(c, x - 2, y - 2, 4, 1, i % 4 ? NL : NS); px(c, x - 2, y + 1, 4, 1, i % 3 ? NB : NBd); }
        else px(c, x - 2, y - 2, 4, 1, N);
      }
    };
    ring(36, 34, 20, 5, true); ring(38, 28, 14, 4, true);
    // the tail, curling out over the stones at the left
    for (const [x, y, w] of [[10, 37, 6], [6, 36, 5], [3, 34, 4], [2, 31, 3], [3, 29, 2]] as [number, number, number][]) { px(c, x, y, w, 3, N); px(c, x, y, w, 1, NL); }
    // the woman, rising from the coils: a slim body, a breastband, an arm folded across, her head tilted on her shoulder
    for (const [i, w] of [8, 8, 7, 7, 7, 6, 6, 6, 6].entries()) { const y = 15 + i, x = 41 + Math.floor((8 - w) / 2); px(c, x, y, w, 1, Sk); px(c, x, y, 1, 1, SkL); px(c, x + w - 1, y, 1, 1, SkD); } // shoulders to waist
    px(c, 41, 17, 8, 2, "#6a2a3a"); px(c, 41, 17, 8, 1, "#8a3a4a"); // the breastband
    px(c, 42, 24, 6, 2, N); px(c, 42, 24, 6, 1, NL); // where the woman ends and the serpent begins
    px(c, 40, 20, 9, 2, Sk); px(c, 40, 20, 9, 1, SkL); px(c, 48, 19, 2, 2, Sk); px(c, 41, 20, 2, 1, Au); // her arm folded across her, an armlet
    px(c, 44, 13, 2, 2, Sk); px(c, 44, 14, 2, 1, Au); // her neck, a gold band
    px(c, 44, 8, 5, 6, Sk); px(c, 44, 8, 5, 1, SkL); px(c, 48, 9, 1, 4, SkD); // her face, tilted toward her shoulder
    px(c, 45, 11, 2, 1, "#6a4436"); px(c, 47, 11, 1, 1, "#6a4436"); px(c, 47, 13, 1, 1, "#9a5a4a"); // eyes shut, lashes down; her mouth
    px(c, 43, 6, 7, 3, H); px(c, 44, 5, 5, 1, H); px(c, 44, 6, 4, 1, HL); px(c, 43, 8, 1, 4, H); // her hair, parted over the brow
    for (const [x, y, h] of [[49, 8, 8], [50, 10, 10], [51, 13, 11], [50, 19, 8], [52, 20, 7], [42, 9, 6]] as [number, number, number][]) { px(c, x, y, 1, h, H); px(c, x, y, 1, 1, HL); } // falling down her right side and over the scales
    // the front of the coils, over her waist and the tail
    ring(38, 28, 14, 4, false); ring(36, 34, 20, 5, false);
  });
  // The giant crab: a broad red shell on six legs, eyes on stalks, and two great claws held up, opening and shutting.
  giant("gcrab", (c, o, f) => {
    const R = "#a8402a", L = "#d0623e", D = "#6a2416", K = "#1a1210", P = "#e8c8a0";
    px(c, o + 5, 28, 22, 2, "rgba(0,0,0,0.22)");
    for (const [x, d] of [[9, -1], [11, -1], [13, -1], [18, 1], [20, 1], [22, 1]] as [number, number][]) { px(c, o + x + d * (f ? 1 : 0), 25, 1, 2, D); px(c, o + x + d * 2 + d * (f ? 1 : 0), 27, 1, 1, D); } // legs
    px(c, o + 9, 18, 14, 7, R); px(c, o + 8, 19, 16, 5, R); px(c, o + 10, 17, 12, 1, R); px(c, o + 10, 18, 12, 1, L); px(c, o + 11, 19, 3, 1, L); px(c, o + 9, 24, 14, 1, D); // the shell
    px(c, o + 13, 14, 1, 3, D); px(c, o + 18, 14, 1, 3, D); px(c, o + 12, 13, 2, 2, K); px(c, o + 18, 13, 2, 2, K); px(c, o + 12, 13, 1, 1, "#ffffff"); px(c, o + 18, 13, 1, 1, "#ffffff"); // eyes on stalks
    for (const side of [-1, 1]) { // the arms and the claws
      const ax = side < 0 ? 6 : 24;
      px(c, o + (side < 0 ? 6 : 23), 18, 3, 2, R); px(c, o + ax, 15, 2, 4, R); px(c, o + ax + (side < 0 ? 0 : 1), 15, 1, 3, L);
      const cx = side < 0 ? 1 : 24, open = f ? 2 : 0;
      px(c, o + cx, 9, 7, 6, R); px(c, o + cx + 1, 9, 5, 1, L); px(c, o + cx, 14, 7, 1, D); // the palm of the claw
      px(c, o + cx + (side < 0 ? 0 : 4), 3 - open, 3, 6 + open, R); px(c, o + cx + (side < 0 ? 0 : 4), 3 - open, 1, 2, P); // the fixed finger, tipped pale
      px(c, o + cx + (side < 0 ? 4 : 0), 5, 3, 4, D); px(c, o + cx + (side < 0 ? 5 : 1), 4 + open, 2, 1, P); // the moving finger
      px(c, o + cx + 3, 7 - open, 1, 2, K); // the gap between
    }
  });
  // The giant scorpion: a dark armored body, forward claws, and the tail arched high over its back with a great barbed sting.
  // (Dec 31, George) The giant boar: a boar the size of a bull, near black, with a ridge of bristles like spears and tusks like sickles.
  giant("gboar", (c, o, f) => {
    const B = "#2e241c", L = "#4a3a2c", D = "#1a130e", S = "#6a5844", T = "#efe6cc", E = "#d23a22";
    px(c, o + 4, 29, 32, 2, "rgba(0,0,0,0.25)");
    const lg = f ? [[9, 0], [14, 1], [24, 1], [29, 0]] : [[9, 1], [14, 0], [24, 0], [29, 1]];
    for (const [x, up] of lg) { px(c, o + x, 23 - up, 3, 6 + up, D); px(c, o + x, 28, 3, 1, "#0e0a08"); } // legs, trotting
    px(c, o + 6, 13, 26, 11, B); px(c, o + 8, 12, 22, 1, B); px(c, o + 7, 23, 24, 1, D); // the great barrel of the body
    px(c, o + 8, 14, 20, 2, L); px(c, o + 10, 19, 16, 1, L); // the light along the flank
    for (let x = 8; x < 30; x += 2) px(c, o + x, 9 + ((x / 2) % 2), 1, 4 - ((x / 2) % 2), S); // the bristle ridge, standing up like spears
    px(c, o + 29, 14, 7, 8, B); px(c, o + 30, 13, 4, 1, B); px(c, o + 35, 17, 3, 4, L); px(c, o + 37, 18, 1, 2, "#8a6a5a"); // the head and snout
    px(c, o + 31, 11, 2, 3, D); px(c, o + 32, 10, 1, 1, S); // ear
    px(c, o + 32, 15, 1, 1, E); // a small red eye
    px(c, o + 34, 20, 1, 1, T); px(c, o + 35, 19, 1, 1, T); px(c, o + 36, 17, 1, 2, T); px(c, o + 36, 16, 1, 1, T); // the tusk, curving up like a sickle
    px(c, o + 5, 14, 2, 3, D); px(c, o + 4, 15 + f, 1, 3, D); // the tail
  }, 40);
  giant("gscorpion", (c, o, f) => {
    const S = "#3e2a1c", L = "#6e5236", D = "#22160e", B = "#d8c070", V = "#9ac040";
    px(c, o + 6, 28, 30, 2, "rgba(0,0,0,0.22)");
    for (const x of [13, 16, 19, 22]) { px(c, o + x - (f ? 1 : 0), 25, 1, 2, D); px(c, o + x + 1 - (f ? 0 : 1), 27, 1, 1, D); } // legs
    px(c, o + 12, 20, 13, 5, S); px(c, o + 12, 20, 13, 1, L); for (const x of [15, 18, 21]) px(c, o + x, 20, 1, 5, D); // the plated body
    px(c, o + 24, 19, 4, 5, S); px(c, o + 25, 19, 2, 1, L); px(c, o + 26, 20, 1, 1, "#e04030"); px(c, o + 25, 21, 1, 1, "#e04030"); // head, red eyes
    for (const [ay, up] of [[15, f ? 1 : 0], [22, 0]] as [number, number][]) { // two claws held forward, pincers parted
      px(c, o + 26, ay + 3, 4, 2, S); px(c, o + 29, ay + 1, 5, 4, S); px(c, o + 29, ay + 1, 5, 1, L); // arm and palm
      px(c, o + 33, ay - 1 - up, 4, 2, S); px(c, o + 36, ay - up, 2, 1, S); px(c, o + 37, ay + 1 - up, 1, 1, "#f0e0a0"); // the upper finger, hooked
      px(c, o + 34, ay + 4, 3, 2, D); px(c, o + 37, ay + 4, 1, 1, "#f0e0a0"); // the lower finger
    }
    // The tail: five segments rising behind and curling forward, the sting poised over its head (struck further forward in frame 1).
    const seg = f === 0 ? [[10, 19], [7, 16], [5, 12], [6, 8], [9, 5], [13, 4]] : [[10, 19], [7, 16], [6, 12], [8, 8], [12, 6], [16, 6]];
    for (const [x, y] of seg) { px(c, o + x, y, 4, 4, S); px(c, o + x, y, 4, 1, L); px(c, o + x + 3, y + 3, 1, 1, D); }
    const [sx, sy] = seg[seg.length - 1];
    px(c, o + sx + 3, sy - 1, 5, 6, "#7a2a1a"); px(c, o + sx + 4, sy - 1, 3, 1, "#b84a2a"); px(c, o + sx + 4, sy, 1, 2, "#b84a2a"); px(c, o + sx + 3, sy + 4, 5, 1, "#4a160c"); // the swollen venom bulb
    px(c, o + sx + 7, sy + 2, 2, 3, D); px(c, o + sx + 8, sy + 5, 2, 2, D); px(c, o + sx + 9, sy + 7, 1, 2, "#f0e0a0"); // the barb, long, black and hooked down
    px(c, o + sx + 9, sy + 9 + f, 1, 1, V); if (f) px(c, o + sx + 9, sy + 12, 1, 1, V); // venom beading at the point, dripping
  }, 40);
  // The giant viper: coils heaped on the ground, and the neck reared up high, head drawn back to strike, jaws open.
  giant("gsnake", (c, o, f) => {
    const B = "#6a7040", L = "#9aa060", D = "#2e3018", Y = "#e8c040", K = "#1a1210";
    px(c, o + 1, 28, 24, 2, "rgba(0,0,0,0.2)");
    for (let i = 0; i < 9; i++) { const x = 1 + i * 2, y = 23 + Math.round(Math.sin(i * 1.1 + f) * 2); px(c, o + x, y, 3, 4, B); px(c, o + x, y, 3, 1, L); if (i % 2) px(c, o + x + 1, y + 2, 1, 1, D); } // the coils
    px(c, o + 8, 20, 10, 3, B); px(c, o + 8, 20, 10, 1, L); for (const x of [10, 14]) px(c, o + x, 21, 1, 1, D);
    const sw = f ? 1 : 0, neck = [[18, 19], [19, 16], [20, 13], [20, 10], [21, 7]];
    for (const [x, y] of neck) { px(c, o + x + sw, y, 4, 4, B); px(c, o + x + sw, y, 1, 4, L); px(c, o + x + sw + 3, y + 1, 1, 2, "#c8c08a"); } // the neck, pale-bellied
    const hx = 21 + sw, hy = 2 + (f ? 1 : 0);
    px(c, o + hx, hy, 8, 5, B); px(c, o + hx + 1, hy, 6, 1, L); px(c, o + hx - 1, hy + 1, 2, 4, B); // the head, broad and flat
    px(c, o + hx + 3, hy + 1, 2, 2, Y); px(c, o + hx + 4, hy + 2, 1, 1, K); // a yellow eye, slit
    px(c, o + hx + 5, hy + 5, 4, 1, "#c84a3a"); px(c, o + hx + 5, hy + 6, 4, 2, B); px(c, o + hx + 6, hy + 5, 1, 2, "#f0ece0"); px(c, o + hx + 8, hy + 5, 1, 2, "#f0ece0"); // jaws open, fangs
    if (f) { px(c, o + hx + 9, hy + 6, 2, 1, "#c84a3a"); px(c, o + hx + 11, hy + 5, 1, 1, "#c84a3a"); px(c, o + hx + 11, hy + 7, 1, 1, "#c84a3a"); } // the tongue flicking
  });
  // The great serpents: the sleepless drakon of the Golden Fleece (green-black), and Ladon of the Hesperides (gold-green).
  for (const [key, B, L, D] of [["drakon", "#2a5a3a", "#4a8a4a", "#122a1a"], ["ladon", "#5a7a2a", "#b8a83a", "#2a3a12"]] as [string, string, string, string][]) {
    const t = canvasTex(scene, key, 80, 26, (c) => {
      for (const o of [0, 40]) { const f = o ? 1 : 0;
        px(c, o + 2, 22, 36, 4, "rgba(0,0,0,0.25)");
        for (let i = 0; i < 9; i++) { const x = o + 2 + i * 3, y = 15 + Math.round(Math.sin(i * 0.9 + f * 1.4) * 3); px(c, x, y, 4, 6, B); px(c, x, y, 4, 1, L); px(c, x, y + 5, 4, 1, D); } // the coils along the ground
        px(c, o + 28, 8 + f, 5, 12, B); px(c, o + 28, 8 + f, 1, 12, L); // the neck reared up
        px(c, o + 29, 4 + f, 9, 6, B); px(c, o + 30, 4 + f, 7, 1, L); px(c, o + 34, 5 + f, 2, 2, "#f0d020"); px(c, o + 35, 6 + f, 1, 1, "#100c08"); // the head, a yellow eye
        px(c, o + 36, 8 + f, 3, 1, "#e8e0c8"); px(c, o + 38, 9 + f, 2, 1, f ? "#c83a2a" : D); // fangs, a forked tongue
        px(c, o + 30, 3 + f, 1, 2, D); px(c, o + 32, 2 + f, 1, 2, D); px(c, o + 34, 3 + f, 1, 2, D); // a crest of spines
      }
    });
    t.add(0, 0, 0, 0, 40, 26); t.add(1, 0, 40, 0, 40, 26);
  }
  // The Golden Fleece, hanging from its oak; the tree of the golden apples; Atlas under the sky.
  canvasTex(scene, "fleece", 16, 14, (c) => {
    px(c, 7, 0, 2, 2, "#6a4a2a"); px(c, 2, 2, 12, 8, "#d8a830"); px(c, 3, 2, 10, 1, "#f8e070"); px(c, 1, 4, 2, 5, "#d8a830"); px(c, 13, 4, 2, 5, "#d8a830");
    for (const x of [3, 6, 9, 12]) px(c, x, 4, 1, 1, "#f8e070"); px(c, 3, 10, 3, 3, "#c89020"); px(c, 10, 10, 3, 3, "#c89020"); px(c, 6, 10, 4, 2, "#d8a830");
  });
  // The golden apple tree, with 9, 6, 3 or no apples left (Dec 17: the tree goes bare as the three are picked).
  ["goldtree", "goldtree_1", "goldtree_2", "goldtree_3"].forEach((key, picked) => canvasTex(scene, key, 48, 56, (c) => {
    px(c, 8, 52, 32, 4, "rgba(0,0,0,0.25)");
    px(c, 21, 30, 6, 24, "#6a4a2a"); px(c, 22, 30, 2, 24, "#8a6a40"); px(c, 17, 50, 14, 3, "#6a4a2a");
    leafy(c, [[24, 18, 18], [12, 24, 10], [36, 24, 10], [24, 8, 11], [16, 12, 9], [32, 12, 9]], "#2e5a24", "#4a8a34", "#7ab84a", 7);
    const apples = [[14, 20], [22, 14], [32, 18], [26, 26], [18, 28], [36, 26], [28, 8], [10, 26], [20, 6]].slice(0, 9 - picked * 3);
    for (const [x, y] of apples) { px(c, x, y, 3, 3, "#e8b830"); px(c, x, y, 1, 1, "#fff0a0"); }
    if (picked) for (const [x, y] of [[14, 20], [22, 14], [32, 18], [26, 26], [18, 28], [36, 26], [28, 8], [10, 26], [20, 6]].slice(9 - picked * 3)) px(c, x + 1, y, 1, 1, "#5a3a1a"); // (a bare stalk where each hung)
  }));
  canvasTex(scene, "atlas", 32, 52, (c) => {
    disc(c, 16, 9, 14, 9, "#4a5a8a"); disc(c, 16, 9, 12, 7, "#5a6a9a"); for (const [x, y] of [[10, 6], [18, 4], [22, 9], [13, 11], [25, 6]]) px(c, x, y, 1, 1, "#f8f0c8"); // the sky's vault, starred
    px(c, 3, 48, 26, 4, "rgba(0,0,0,0.25)");
    px(c, 6, 14, 4, 10, "#b8845a"); px(c, 22, 14, 4, 10, "#b8845a"); // arms raised
    px(c, 10, 18, 12, 16, "#b8845a"); px(c, 11, 18, 10, 2, "#c8946a"); px(c, 12, 13, 8, 7, "#b8845a"); px(c, 12, 12, 8, 3, "#6a6a6a"); px(c, 13, 19, 6, 2, "#6a6a6a"); // a great bent back, grey hair and beard
    px(c, 10, 32, 12, 6, "#8a5a3a"); px(c, 10, 38, 5, 11, "#b8845a"); px(c, 17, 38, 5, 11, "#b8845a"); px(c, 9, 48, 6, 2, "#7a5a3a"); px(c, 17, 48, 6, 2, "#7a5a3a");
  });
  // The Chimaera: a lion's body, a goat's head rising from its back, a serpent for a tail.
  const chm = canvasTex(scene, "chimaera", 56, 22, (c) => {
    for (const o of [0, 28]) { const f = o ? 1 : 0, B = "#b8783a", D = "#5a2a14", G = "#8a8a7a", S = "#4a7a3a";
      px(c, o + 3, 19, 22, 3, "rgba(0,0,0,0.28)");
      for (const [x, k] of [[6, f], [10, -f], [15, -f], [18, f]] as [number, number][]) px(c, o + x + k, 15, 3, 4, B);
      px(c, o + 5, 9, 16, 7, B); px(c, o + 6, 9, 14, 1, "#d8984a");
      px(c, o + 1, 8, 4, 2, S); px(c, o + 0, 5, 2, 4, S); px(c, o + 1, 4, 2, 2, S); px(c, o + 2, 4, 1, 1, "#e8d040"); // the serpent tail, its head raised
      px(c, o + 10, 3, 3, 6, G); px(c, o + 9, 1, 5, 3, G); px(c, o + 8, 0, 1, 2, "#c8c0a8"); px(c, o + 13, 0, 1, 2, "#c8c0a8"); px(c, o + 12, 2, 1, 1, "#1a1008"); // the goat's head
      px(c, o + 17, 4, 9, 10, D); px(c, o + 20, 6, 6, 6, B); px(c, o + 23, 7, 1, 1, "#f0c020"); px(c, o + 24, 10, 2, 1, f ? "#f08020" : "#3a1a08"); // the lion's head, smoke at the jaws
      if (f) px(c, o + 26, 9, 2, 1, "#a0a0a0");
    }
  });
  chm.add(0, 0, 0, 0, 28, 22); chm.add(1, 0, 28, 0, 28, 22);
  // Signs of the far lairs (main.ts setupHint): a centaur's arrow in the turf; picked bones; a grey shawl on a thorn;
  // a broken sword, its edge turned; bronze feathers in the mud; a goat's skull, scorched black.
  const hm = canvasTex(scene, "hintmisc", 8 * 16, 12, (c) => {
    let o = 0; px(c, o + 7, 2, 1, 9, "#8a6a3a"); px(c, o + 6, 1, 3, 2, "#e8e4d8"); px(c, o + 5, 10, 6, 2, "rgba(0,0,0,0.18)"); px(c, o + 3, 9, 3, 1, "#4e7a2a"); px(c, o + 10, 9, 3, 1, "#7aa83e");
    o = 16; px(c, o + 2, 8, 12, 3, "rgba(0,0,0,0.15)"); px(c, o + 3, 7, 4, 3, "#e8e0cc"); px(c, o + 4, 8, 1, 1, "#3a2a1a"); px(c, o + 6, 8, 1, 1, "#3a2a1a"); for (const x of [8, 10, 12]) px(c, o + x, 6, 1, 4, "#d8d0bc"); px(c, o + 8, 9, 6, 1, "#d8d0bc");
    o = 32; px(c, o + 7, 3, 1, 8, "#6a5a3a"); px(c, o + 5, 5, 5, 1, "#6a5a3a"); px(c, o + 8, 4, 6, 5, "#9a948a"); px(c, o + 9, 5, 4, 5, "#b8b0a4"); px(c, o + 4, 10, 9, 2, "rgba(0,0,0,0.15)");
    o = 48; px(c, o + 2, 9, 12, 2, "rgba(0,0,0,0.15)"); px(c, o + 3, 8, 3, 2, "#8a6a3a"); px(c, o + 6, 8, 4, 1, "#c8a050"); px(c, o + 6, 9, 4, 1, "#a8a8a0"); px(c, o + 10, 8, 1, 1, "#7a7a70"); px(c, o + 12, 9, 2, 1, "#a8a8a0"); px(c, o + 11, 9, 1, 1, "#d8d8d0");
    o = 64; for (const [x, y] of [[3, 4], [7, 2], [11, 5]]) { px(c, o + x, y, 1, 7, "#c8903a"); px(c, o + x + 1, y + 1, 1, 4, "#e8c060"); px(c, o + x - 1, y + 2, 1, 3, "#a87028"); } px(c, o + 1, 10, 14, 2, "#5a5a3a");
    o = 96; px(c, o + 7, 2, 1, 9, "#5a4a2a"); px(c, o + 3, 6, 9, 1, "#5a4a2a"); px(c, o + 8, 3, 5, 4, "#e8c040"); px(c, o + 9, 4, 3, 2, "#f8e070"); px(c, o + 4, 10, 8, 2, "rgba(0,0,0,0.15)"); // golden wool on a thorn
    o = 112; px(c, o + 3, 6, 10, 5, "#4a6a3a"); px(c, o + 4, 5, 8, 1, "#5a7a4a"); px(c, o + 6, 7, 5, 3, "#e8b830"); px(c, o + 7, 6, 2, 1, "#f8e070"); px(c, o + 9, 5, 1, 2, "#6a4a2a"); px(c, o + 2, 10, 12, 2, "rgba(0,0,0,0.15)"); // a golden apple's blossom-leaf and core
    o = 80; px(c, o + 1, 8, 14, 4, "#2a2620"); px(c, o + 4, 5, 7, 5, "#3a3530"); px(c, o + 5, 6, 2, 2, "#100c08"); px(c, o + 8, 6, 2, 2, "#100c08"); px(c, o + 3, 3, 2, 3, "#4a443c"); px(c, o + 10, 3, 2, 3, "#4a443c"); px(c, o + 6, 9, 3, 2, "#e8e0cc");
  });
  for (let k = 0; k < 8; k++) hm.add(k, 0, k * 16, 0, 16, 12);
  // The Mormolyke: a gaunt grey shape, too-long arms, a wild mane, pale eyes; frame 1 reaching.
  const mor = canvasTex(scene, "mormolyke", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0, D = "#2e2a30", M = "#4a4450", E = "#e8f0c8";
      px(c, o + 4, 14, 8, 2, "rgba(0,0,0,0.3)");
      px(c, o + 5, 0, 6, 3, "#1a1618"); px(c, o + 4, 1, 1, 4, "#1a1618"); px(c, o + 11, 1, 1, 4, "#1a1618"); // the mane
      px(c, o + 6, 2, 4, 3, M); px(c, o + 6, 3, 1, 1, E); px(c, o + 9, 3, 1, 1, E); px(c, o + 7, 4, 2, 1, "#1a1618"); // eyes, maw
      px(c, o + 6, 5, 4, 6, D); px(c, o + 7, 5, 2, 5, M);
      px(c, o + 4 - f, 6, 2, 7 + f, D); px(c, o + 10 + f, 6, 2, 7 + f, D); px(c, o + 3 - f, 12 + f, 2, 1, M); px(c, o + 11 + f, 12 + f, 2, 1, M); // long arms, claws
      px(c, o + 6, 11, 1, 4, D); px(c, o + 9, 11, 1, 4, D);
    }
  });
  mor.add(0, 0, 0, 0, 16, 16); mor.add(1, 0, 16, 0, 16, 16);
  // A sown man: bronze helm and breastplate, round shield, spear; frame 1 stepping.
  const spa = canvasTex(scene, "spartos", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0, Br = "#c8a050", Bd = "#8a6a2a", Sk = "#b07850";
      px(c, o + 4, 14, 8, 2, "rgba(0,0,0,0.25)");
      px(c, o + 6, 0, 4, 1, "#b0412f"); px(c, o + 6, 1, 4, 3, Br); px(c, o + 7, 2, 1, 1, "#1a1210"); px(c, o + 6, 3, 1, 1, Bd); // crest, helm
      px(c, o + 7, 4, 2, 1, Sk); px(c, o + 6, 5, 4, 4, Br); px(c, o + 9, 5, 1, 4, Bd); px(c, o + 6, 9, 4, 2, "#e8dcc0");
      px(c, o + 6, 11, 1, 3 + f, Sk); px(c, o + 9, 11, 1, 4 - f, Sk); px(c, o + 6, 13, 1, 1, Br); px(c, o + 9, 13, 1, 1, Br);
      px(c, o + 2, 5, 4, 5, Br); px(c, o + 2, 5, 4, 1, "#e8c870"); px(c, o + 3, 7, 2, 1, Bd); // the shield
      px(c, o + 12, 0, 1, 14, "#6a4a2a"); px(c, o + 11, 0, 3, 1, "#c8c8c0"); px(c, o + 10, 6, 2, 1, Sk); // spear
    }
  });
  spa.add(0, 0, 0, 0, 16, 16); spa.add(1, 0, 16, 0, 16, 16);
  // An Erinys: black wings, a dark robe, red eyes, serpents in her hair, a scourge; frame 1 wings up.
  const eri = canvasTex(scene, "erinys", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0, W = "#1a1418", R = "#3a1e2a", Sk = "#8a8a7a";
      px(c, o + 4, 15, 8, 1, "rgba(0,0,0,0.25)");
      if (f) { px(c, o + 0, 1, 5, 4, W); px(c, o + 11, 1, 5, 4, W); px(c, o + 1, 0, 2, 1, W); px(c, o + 13, 0, 2, 1, W); }
      else { px(c, o + 0, 5, 5, 4, W); px(c, o + 11, 5, 5, 4, W); px(c, o + 0, 9, 2, 1, W); px(c, o + 14, 9, 2, 1, W); }
      px(c, o + 5, 0, 1, 2, "#4a7a3a"); px(c, o + 10, 0, 1, 2, "#4a7a3a"); px(c, o + 6, 0, 4, 1, "#2a4a22"); // serpent hair
      px(c, o + 6, 1, 4, 3, Sk); px(c, o + 7, 2, 1, 1, "#e0302a"); px(c, o + 9, 2, 1, 1, "#e0302a");
      px(c, o + 5, 4, 6, 10, R); px(c, o + 6, 4, 4, 2, "#5a2a3a"); px(c, o + 5, 14, 6, 1, W);
      px(c, o + 11, 6, 1, 1, Sk); px(c, o + 12, 7, 1, 1, "#6a4a2a"); px(c, o + 13, 8 - f, 1, 3, "#6a4a2a"); // the scourge
    }
  });
  eri.add(0, 0, 0, 0, 16, 16); eri.add(1, 0, 16, 0, 16, 16);
  // A felled skeleton: a heap of bones, the skull on top.
  canvasTex(scene, "boneheap", 16, 10, (c) => {
    const B = "#e4dcc4", S = "#9c947c";
    px(c, 1, 8, 14, 2, "rgba(0,0,0,0.25)");
    px(c, 2, 6, 12, 2, S); px(c, 3, 5, 4, 1, B); px(c, 8, 6, 5, 1, B); px(c, 1, 7, 3, 1, B); px(c, 12, 7, 3, 1, B);
    px(c, 4, 4, 1, 3, B); px(c, 10, 4, 1, 3, B); px(c, 5, 3, 6, 1, S);
    px(c, 6, 0, 4, 4, B); px(c, 7, 1, 1, 1, "#1a1210"); px(c, 9, 1, 1, 1, "#1a1210"); px(c, 7, 3, 2, 1, S);
  });
  const skel = canvasTex(scene, "skeleton", 32, 16, (c) => {
    for (const o of [0, 16]) { const f = o ? 1 : 0, B = "#e4dcc4", S = "#9c947c";
      px(c, o + 4, 14, 8, 2, "rgba(0,0,0,0.25)");
      px(c, o + 6, 1, 4, 4, B); px(c, o + 7, 2, 1, 1, "#1a1210"); px(c, o + 9, 2, 1, 1, "#1a1210"); px(c, o + 7, 4, 2, 1, S);
      px(c, o + 7, 5, 2, 5, B); for (const y of [6, 8]) px(c, o + 5, y, 6, 1, S);
      px(c, o + 4, 6, 1, 4 + f, B); px(c, o + 11, 6, 1, 4 - f, B);
      px(c, o + 6 - f, 10, 1, 5, B); px(c, o + 9 + f, 10, 1, 5, B);
      px(c, o + 12, 3 - f, 1, 7, "#7a8a6a"); px(c, o + 12, 10 - f, 1, 1, "#5a4a3a"); // a corroded blade
    }
  });
  skel.add(0, 0, 0, 0, 16, 16); skel.add(1, 0, 16, 0, 16, 16);
  canvasTex(scene, "bones", 16, 10, (c) => {
    px(c, 2, 8, 12, 2, "rgba(0,0,0,0.2)"); px(c, 3, 4, 4, 3, "#e4dcc4"); px(c, 4, 5, 1, 1, "#1a1210");
    px(c, 7, 6, 7, 1, "#d8d0b8"); px(c, 8, 3, 1, 5, "#d8d0b8"); px(c, 10, 2, 4, 1, "#c4bca4"); px(c, 1, 7, 5, 1, "#c4bca4"); px(c, 11, 4, 1, 4, "#7a8a6a");
  });
  for (const [key, trueForm] of [["empousa", false], ["empousaTrue", true]] as [string, boolean][]) {
    const t = canvasTex(scene, key, 32, 16, (c) => {
      for (const o of [0, 16]) { const f = o ? 1 : 0;
        px(c, o + 4, 14, 8, 2, "rgba(0,0,0,0.25)");
        px(c, o + 5, 5, 6, 8, trueForm ? "#7a2030" : "#c24a5a"); px(c, o + 5, 7, 6, 1, "#f2c14e");
        px(c, o + 6, 1, 4, 4, trueForm ? "#e86a4a" : "#e0b090"); px(c, o + 5, 0, 6, 2, "#1a1210"); px(c, o + 4, 2, 1, 5, "#1a1210"); px(c, o + 11, 2, 1, 5, "#1a1210");
        px(c, o + 7, 2, 1, 1, trueForm ? "#f2e030" : "#2a1d14"); px(c, o + 9, 2, 1, 1, trueForm ? "#f2e030" : "#2a1d14");
        if (trueForm) px(c, o + 6, 4, 4, 1, "#fff6e0"); // a grin too wide for any mouth
        px(c, o + 6, 13, 1, 2 + f, trueForm ? "#d8a040" : "#e0b090"); // one leg of bronze...
        px(c, o + 9, 13, 2, 2 - f, trueForm ? "#5a4a3a" : "#e0b090"); // ...and one of an ass
      }
    });
    t.add(0, 0, 0, 0, 16, 16); t.add(1, 0, 16, 0, 16, 16);
  }

  // Darkness: a black field with a soft hole of light, small without a torch, larger with one.
  for (const [key, r] of [["dark0", 30], ["dark1", 78], ["dark2", 112], ["dark3", 142]] as [string, number][]) {
    canvasTex(scene, key, 640, 640, (c) => {
      const g = c.createRadialGradient(320, 320, r * 0.4, 320, 320, r);
      g.addColorStop(0, "rgba(8,6,4,0)"); g.addColorStop(1, "rgba(8,6,4,0.97)");
      c.fillStyle = g; c.fillRect(0, 0, 640, 640);
    });
  }

  // The treading vat: broken, empty, full of must, and with sealed jars working beside it.
  const vat = canvasTex(scene, "vat", 96, 24, (c) => {
    for (let f = 0; f < 4; f++) {
      const o = f * 24;
      px(c, o + 2, 20, 20, 3, "rgba(0,0,0,0.2)");
      px(c, o + 2, 8, 20, 13, f === 0 ? "#9c968a" : "#c4bdae"); px(c, o + 4, 10, 16, 7, f === 0 ? "#6c675e" : "#8d877b");
      px(c, o + 20, 16, 4, 3, "#a49e91"); // spout
      if (f === 0) { px(c, o + 8, 8, 1, 6, "#4a453e"); px(c, o + 14, 12, 4, 1, "#4a453e"); px(c, o + 3, 6, 4, 3, "#6f8a3a"); px(c, o + 17, 5, 4, 4, "#5a6b2c"); }
      if (f === 2) { px(c, o + 4, 10, 16, 7, "#6a2a4a"); px(c, o + 6, 11, 4, 1, "#8a4a6a"); }
      if (f === 3) { px(c, o + 4, 12, 16, 5, "#5a2a3a"); for (const x of [1, 8, 15]) { px(c, o + x, 0, 6, 8, "#c4703f"); px(c, o + x + 1, 0, 4, 1, "#9c5532"); px(c, o + x + 1, 3, 4, 1, "#2a1d14"); } }
    }
  });
  for (let f = 0; f < 4; f++) vat.add(f, 0, f * 24, 0, 24, 24);

  // The village buildings.
  canvasTex(scene, "mill", 64, 56, (c) => {
    px(c, 4, 20, 56, 34, "#d8ccb0"); px(c, 4, 48, 56, 6, "#b8a888"); for (let y = 24; y < 48; y += 6) px(c, 4, y, 56, 1, "#c4b898");
    px(c, 0, 8, 64, 15, "#a9853f"); px(c, 4, 2, 56, 8, "#c9a35a"); for (let x = 2; x < 64; x += 5) px(c, x, 9, 1, 13, "#8a6a32");
    px(c, 26, 32, 12, 22, "#6b4a2b"); px(c, 28, 34, 8, 18, "#5a3d22");
    px(c, 44, 38, 14, 14, "#9c968a"); px(c, 46, 40, 10, 10, "#b8b2a6"); px(c, 50, 44, 2, 2, "#6c675e"); // millstone
    px(c, 8, 42, 8, 10, "#c9b48f"); px(c, 9, 40, 6, 3, "#b8a07a"); px(c, 16, 44, 7, 8, "#c9b48f"); // sacks
  });
  canvasTex(scene, "smithy", 64, 56, (c) => {
    px(c, 2, 18, 60, 36, "#8a7a62"); px(c, 6, 24, 52, 30, "#3a2c22");
    px(c, 0, 10, 64, 10, "#6b5a45"); px(c, 46, 0, 10, 14, "#7a6a55"); px(c, 47, 0, 8, 2, "#4a3c30");
    px(c, 10, 34, 16, 12, "#8d877b"); px(c, 12, 36, 12, 6, "#e0703a"); px(c, 14, 37, 8, 3, "#f2c14e"); // forge
    px(c, 34, 42, 14, 4, "#4a4a50"); px(c, 38, 46, 6, 8, "#3a3a40"); px(c, 32, 42, 4, 2, "#4a4a50"); // anvil
    px(c, 2, 50, 60, 4, "#6b5a45");
  });
  canvasTex(scene, "shrine", 64, 56, (c) => {
    px(c, 2, 46, 60, 4, "#c4bdae"); px(c, 0, 50, 64, 6, "#a49e91");
    px(c, 4, 10, 56, 6, "#e8e2d0"); px(c, 8, 2, 48, 8, "#d8d0bc"); px(c, 30, 0, 4, 2, "#d8d0bc"); px(c, 12, 4, 40, 4, "#b0412f");
    for (const x of [8, 22, 36, 50]) { px(c, x, 16, 6, 30, "#f2ece0"); px(c, x + 1, 16, 1, 30, "#d8d0bc"); }
    px(c, 16, 22, 32, 24, "#5a4a3a"); px(c, 28, 28, 8, 12, "#c9a35a"); // the image within
  });
  canvasTex(scene, "inn", 80, 56, (c) => {
    px(c, 4, 20, 72, 34, "#e8dcc2"); px(c, 4, 48, 72, 6, "#c9b48f");
    px(c, 0, 6, 80, 16, "#c9a35a"); px(c, 4, 0, 72, 8, "#d8b468"); for (let x = 2; x < 80; x += 5) px(c, x, 8, 1, 13, "#b38f48");
    px(c, 34, 32, 12, 22, "#6b4a2b"); px(c, 36, 34, 8, 18, "#5a3d22");
    px(c, 10, 30, 10, 8, "#3a2c22"); px(c, 60, 30, 10, 8, "#3a2c22"); // windows
    px(c, 52, 22, 2, 10, "#6b4a2b"); px(c, 48, 30, 12, 7, "#8a5f35"); px(c, 53, 32, 2, 3, "#e6c74a"); // sign
    px(c, 8, 48, 20, 3, "#8a5f35"); px(c, 9, 51, 2, 3, "#6b4a2b"); px(c, 25, 51, 2, 3, "#6b4a2b"); // bench
  });

  // An arrow in flight (pointing right; rotated as it flies) and one stuck in the ground.
  canvasTex(scene, "arrow", 10, 3, (c) => { px(c, 0, 1, 8, 1, "#a87443"); px(c, 8, 0, 2, 3, "#8d877b"); px(c, 0, 0, 2, 1, "#e8e2d0"); px(c, 0, 2, 2, 1, "#e8e2d0"); });
  canvasTex(scene, "spearFly", 20, 3, (c) => { px(c, 0, 1, 16, 1, "#9c7445"); px(c, 16, 0, 3, 3, "#c98a55"); px(c, 19, 1, 1, 1, "#e8c48a"); px(c, 0, 0, 1, 3, "#c98a55"); });
  canvasTex(scene, "spearStuck", 7, 18, (c) => { px(c, 3, 3, 1, 14, "#9c7445"); px(c, 2, 0, 3, 3, "#c98a55"); px(c, 3, 0, 1, 1, "#e8c48a"); px(c, 1, 16, 5, 2, "rgba(0,0,0,0.25)"); });
  canvasTex(scene, "arrowStuck", 5, 8, (c) => { px(c, 2, 0, 1, 7, "#a87443"); px(c, 1, 0, 1, 2, "#e8e2d0"); px(c, 3, 0, 1, 2, "#e8e2d0"); px(c, 1, 7, 3, 1, "rgba(0,0,0,0.25)"); });
  // The Pythia's tripod: a bronze bowl on three tall legs.
  canvasTex(scene, "tripod", 16, 18, (c) => {
    px(c, 2, 3, 12, 3, "#b08a3a"); px(c, 3, 2, 10, 1, "#d0aa5a"); px(c, 3, 6, 10, 1, "#8a6a2a");
    for (const x of [3, 7, 12]) px(c, x, 7, 1, 10, "#8a6a2a"); px(c, 1, 17, 14, 1, "rgba(0,0,0,0.25)");
  });
  // The omphalos: the navel of the world, an egg of stone under a net of woollen fillets.
  canvasTex(scene, "omphalos", 14, 14, (c) => {
    px(c, 3, 2, 8, 10, "#c8c0aa"); px(c, 2, 4, 10, 7, "#c8c0aa"); px(c, 4, 1, 6, 1, "#d8d0ba"); px(c, 3, 3, 3, 3, "#e0d8c4");
    for (let i = 0; i < 4; i++) { px(c, 2 + i * 3, 4, 1, 7, "#9a8a6a"); px(c, 2, 5 + i * 2, 10, 1, "#9a8a6a"); }
    px(c, 1, 12, 12, 2, "#8e846e");
  });
  // Horns of consecration, on the palace's roofs and altars.
  canvasTex(scene, "horns", 18, 12, (c) => {
    px(c, 1, 8, 16, 4, "#d8ccb0"); px(c, 1, 2, 3, 6, "#d8ccb0"); px(c, 14, 2, 3, 6, "#d8ccb0"); px(c, 2, 1, 2, 1, "#e8dcc0"); px(c, 14, 1, 2, 1, "#e8dcc0");
    px(c, 4, 6, 10, 2, "#d8ccb0"); px(c, 1, 11, 16, 1, "#a89c80");
  });
  // The Minotaur: a man's body, a bull's head, horns like spear-blades. Two frames, facing right.
  {
    const t = canvasTex(scene, "minotaur", 40, 22, (c) => {
      for (const f of [0, 1]) {
        const o = f * 20, sk = "#9a6a4a", dk = "#6a4028", hd = "#3a2418";
        px(c, o + 3, 20, 14, 2, "rgba(0,0,0,0.3)");
        if (f === 0) { px(c, o + 6, 15, 3, 5, sk); px(c, o + 11, 15, 3, 5, sk); } else { px(c, o + 7, 15, 3, 5, sk); px(c, o + 10, 15, 3, 4, sk); }
        px(c, o + 6, 13, 8, 3, "#6a2a1e"); // loincloth
        px(c, o + 5, 6, 10, 7, sk); px(c, o + 6, 7, 3, 3, "#b07a58"); px(c, o + 13, 7, 2, 6, dk); // chest and arm
        px(c, o + 3, 7, 2, 6, dk); px(c, o + 15, 8, 2, 4, sk);
        px(c, o + 8, 1, 8, 6, hd); px(c, o + 15, 3, 3, 3, hd); px(c, o + 17, 4, 1, 2, "#1a100a"); // the bull's head and muzzle
        px(c, o + 12, 2, 1, 1, "#e83a2a"); // its eye
        px(c, o + 7, 0, 2, 1, "#e8e0c8"); px(c, o + 5, 0, 2, 1, "#e8e0c8"); px(c, o + 13, 0, 2, 1, "#e8e0c8"); px(c, o + 15, 0, 1, 1, "#e8e0c8");
      }
    });
    t.add(0, 0, 0, 0, 20, 22); t.add(1, 0, 20, 0, 20, 22);
  }
  // A stone throne, high-backed, its arms carved as griffins long worn away.
  canvasTex(scene, "throne", 14, 20, (c) => {
    px(c, 2, 0, 10, 12, "#a89a7c"); px(c, 3, 1, 8, 10, "#bcae8e"); px(c, 0, 9, 14, 4, "#9a8c70"); px(c, 1, 9, 12, 2, "#c4b696");
    px(c, 2, 13, 10, 5, "#8e8066"); px(c, 0, 18, 14, 2, "rgba(0,0,0,0.25)"); px(c, 5, 3, 4, 3, "#9c3a2a");
  });
  canvasTex(scene, "pithos", 12, 16, (c) => {
    px(c, 2, 2, 8, 13, "#b5643b"); px(c, 1, 5, 10, 7, "#c4703f"); px(c, 3, 0, 6, 3, "#9c5532"); px(c, 2, 8, 8, 1, "#2a1d14");
  });
}

/** Icons for weapons and tools from the Core Rules' tables. */
function drawEquipIcon(c: Ctx, o: number, id: string): boolean {
  const diag = (x0: number, y0: number, n: number, col: string, w = 1) => { for (let i = 0; i < n; i++) px(c, o + x0 + i, y0 - i, w, w, col); };
  switch (id) {
    case "Kopis": diag(2, 13, 4, "#6b4a2b", 2); px(c, o + 5, 9, 3, 1, "#c8a050"); for (let i = 0; i < 8; i++) px(c, o + 6 + i, 8 - i + (i > 4 ? (i - 4) : 0), 2, 2 + (i > 3 ? 1 : 0), "#c8c0b0"); px(c, o + 12, 2, 2, 4, "#e0d8c8"); return true;
    case "Club": diag(2, 14, 6, "#8a6440", 2); px(c, o + 7, 3, 6, 6, "#6b4a2b"); px(c, o + 8, 2, 4, 1, "#8a6440"); px(c, o + 9, 5, 1, 1, "#4a3220"); px(c, o + 11, 7, 1, 1, "#4a3220"); return true;
    case "SilverDagger": diag(3, 13, 3, "#4a3220", 2); px(c, o + 5, 9, 3, 2, "#9a9aa8"); diag(7, 9, 7, "#e8e8f0", 2); px(c, o + 13, 2, 1, 1, "#ffffff"); return true;
    case "Cestus": for (const x of [2, 9]) { px(c, o + x, 4, 5, 9, "#a8804e"); for (let y = 5; y < 13; y += 2) px(c, o + x, y, 5, 1, "#6b4a2b"); px(c, o + x + 1, 3, 3, 1, "#c99a72"); } return true;
    case "Sling": px(c, o + 6, 9, 5, 4, "#8a6440"); px(c, o + 7, 10, 3, 2, "#9c968a"); diag(2, 8, 5, "#c9b48f"); for (let i = 0; i < 6; i++) px(c, o + 10 + (i >> 1), 8 - i, 1, 1, "#c9b48f"); px(c, o + 1, 9, 2, 2, "#c9b48f"); return true;
    case "Javelin": for (const dx of [0, 3, 6]) { diag(1 + dx, 14, 10, "#8a6440"); px(c, o + 10 + dx, 3, 2, 2, "#9c968a"); } return true;
    case "FireArrow": diag(2, 14, 9, "#8a6440"); px(c, o + 2, 12, 2, 2, "#e9e1cf"); px(c, o + 10, 4, 4, 3, "#e0702a"); px(c, o + 11, 2, 3, 3, "#f2a03a"); px(c, o + 12, 1, 2, 2, "#fbe39a"); return true;
    case "HealerKit": px(c, o + 2, 5, 12, 9, "#8a6440"); px(c, o + 2, 5, 12, 2, "#a8804e"); px(c, o + 7, 7, 2, 6, "#e9e1cf"); px(c, o + 5, 9, 6, 2, "#e9e1cf"); px(c, o + 6, 3, 4, 2, "#6b4a2b"); return true;
    case "Tackle": for (const [x, y] of [[3, 3], [8, 2], [12, 4]]) { px(c, o + x, y, 1, 7, "#c8a050"); px(c, o + x - 2, y + 7, 3, 1, "#c8a050"); px(c, o + x - 2, y + 5, 1, 2, "#c8a050"); } px(c, o + 2, 13, 12, 1, "#e0d8c8"); px(c, o + 6, 12, 3, 3, "#7a7a80"); return true;
    case "Mirror": px(c, o + 4, 1, 8, 9, "#c8a050"); px(c, o + 3, 2, 10, 7, "#c8a050"); px(c, o + 5, 2, 6, 7, "#f0e0a0"); px(c, o + 6, 3, 2, 3, "#ffffff"); px(c, o + 7, 10, 2, 5, "#8a6a2a"); px(c, o + 5, 14, 6, 1, "#8a6a2a"); return true;
    case "Waterskin": px(c, o + 3, 5, 10, 9, "#8a6440"); px(c, o + 4, 4, 8, 1, "#8a6440"); px(c, o + 6, 1, 3, 4, "#6b4a2b"); px(c, o + 5, 7, 3, 3, "#a8804e"); px(c, o + 3, 13, 10, 1, "#6b4a2b"); return true;
    case "Tent": px(c, o + 7, 2, 2, 2, "#6b4a2b"); for (let i = 0; i < 10; i++) px(c, o + 7 - Math.round(i * 0.6), 3 + i, 2 + Math.round(i * 1.2), 1, i % 3 ? "#b89a6a" : "#a08458"); px(c, o + 7, 8, 2, 6, "#3a2a1a"); return true;
    case "Map": px(c, o + 1, 3, 14, 10, "#d8c8a0"); px(c, o + 1, 3, 1, 10, "#b8a880"); px(c, o + 14, 3, 1, 10, "#b8a880"); px(c, o + 3, 5, 4, 3, "#6fae52"); px(c, o + 8, 6, 5, 4, "#3a6a8a"); px(c, o + 4, 9, 3, 2, "#9c8a6a"); px(c, o + 7, 5, 1, 6, "#b0412f"); return true;
    case "Loadstone": px(c, o + 4, 5, 8, 7, "#3a3640"); px(c, o + 3, 6, 10, 5, "#3a3640"); px(c, o + 5, 6, 3, 2, "#5a5660"); px(c, o + 7, 2, 2, 3, "#b0412f"); px(c, o + 7, 12, 2, 2, "#6a7ab0"); return true;
    case "Scale": px(c, o + 7, 2, 2, 11, "#8a6a2a"); px(c, o + 2, 3, 12, 1, "#c8a050"); px(c, o + 1, 6, 4, 2, "#c8a050"); px(c, o + 11, 6, 4, 2, "#c8a050"); px(c, o + 2, 4, 1, 2, "#a8a090"); px(c, o + 13, 4, 1, 2, "#a8a090"); px(c, o + 5, 13, 6, 2, "#6b4a2b"); return true;
    case "Knife": diag(3, 13, 4, "#6b4a2b", 2); diag(7, 9, 6, "#c8a050", 2); px(c, o + 12, 3, 1, 1, "#f0d890"); return true;
    case "Pack": px(c, o + 3, 3, 10, 11, "#8a6440"); px(c, o + 3, 3, 10, 3, "#6b4a2b"); px(c, o + 7, 6, 2, 2, "#c8a050"); px(c, o + 4, 9, 8, 1, "#6b4a2b"); px(c, o + 2, 5, 1, 7, "#4a3220"); px(c, o + 13, 5, 1, 7, "#4a3220"); return true;
  }
  return false;
}

/** Icons for the things you wear. */
function drawGearIcon(c: Ctx, o: number, id: string): boolean {
  const tunic = (col: string, long = false) => { px(c, o + 4, 3, 8, long ? 12 : 10, col); px(c, o + 2, 3, 3, 4, col); px(c, o + 11, 3, 3, 4, col); px(c, o + 6, 2, 4, 2, "rgba(0,0,0,0.25)"); };
  switch (id) {
    case "Chiton": tunic("#e9e1cf"); px(c, o + 4, 7, 8, 1, "#b0412f"); return true;
    case "Exomis": tunic("#b8a47a"); px(c, o + 11, 3, 3, 4, "rgba(0,0,0,0)"); c.clearRect(o + 11, 3, 3, 4); px(c, o + 4, 7, 8, 1, "#6b4a2b"); return true;
    case "Peplos": tunic("#5a6aa0", true); px(c, o + 4, 6, 8, 1, "#7a8ac0"); return true;
    case "Robes": tunic("#f0ead8", true); px(c, o + 4, 14, 8, 1, "#d39a3a"); px(c, o + 2, 6, 3, 1, "#d39a3a"); px(c, o + 11, 6, 3, 1, "#d39a3a"); return true;
    case "Himation": px(c, o + 2, 3, 12, 11, "#c8bc9e"); for (let k = 0; k < 10; k++) px(c, o + 3 + k, 3 + k, 1, 1, "#a89c7e"); px(c, o + 2, 13, 12, 1, "#a89c7e"); return true;
    case "Petasos": px(c, o + 1, 9, 14, 3, "#c8a050"); px(c, o + 2, 8, 12, 1, "#d8b468"); px(c, o + 5, 4, 6, 5, "#d3ad5e"); px(c, o + 5, 7, 6, 1, "#8a3a2a"); return true;
    case "Kynee": px(c, o + 3, 5, 10, 7, "#8a6440"); px(c, o + 4, 4, 8, 1, "#a8804e"); px(c, o + 3, 11, 10, 1, "#6b4a2b"); px(c, o + 4, 8, 8, 1, "#6b4a2b"); return true;
    case "TuskHelm": px(c, o + 3, 4, 10, 9, "#e8dcc4"); for (const y of [6, 9, 12]) px(c, o + 3, y, 10, 1, "#8a6440"); px(c, o + 7, 2, 2, 2, "#8a6440"); return true;
    case "Corinthian": px(c, o + 3, 4, 10, 10, "#c8a050"); px(c, o + 2, 2, 12, 2, "#b0412f"); px(c, o + 4, 8, 3, 1, "#2a1d14"); px(c, o + 9, 8, 3, 1, "#2a1d14"); px(c, o + 7, 8, 2, 4, "#a8803a"); px(c, o + 5, 11, 2, 3, "rgba(0,0,0,0)"); c.clearRect(o + 6, 11, 4, 3); px(c, o + 4, 5, 1, 4, "#f0d890"); return true;
    case "LeatherShirt": tunic("#8a6440"); px(c, o + 8, 3, 1, 8, "#6b4a2b"); return true;
    case "Linothorax": tunic("#e8dcc0"); px(c, o + 2, 3, 12, 2, "#b0412f"); for (let x = 4; x < 12; x += 2) px(c, o + x, 12, 1, 3, "#e8dcc0"); return true;
    case "ScaleCuirass": tunic("#b8903a"); for (let y = 4; y < 13; y++) for (let x = 4 + (y % 2); x < 12; x += 2) px(c, o + x, y, 1, 1, "#8a6a2a"); return true;
    case "Cuirass": tunic("#d0a848"); px(c, o + 6, 5, 4, 1, "#a8803a"); px(c, o + 7, 6, 2, 3, "#a8803a"); px(c, o + 5, 4, 1, 6, "#f0d890"); px(c, o + 4, 11, 8, 1, "#a8803a"); return true;
    case "Pelte": px(c, o + 2, 4, 12, 9, "#8a6440"); px(c, o + 5, 2, 2, 3, "#8a6440"); px(c, o + 9, 2, 2, 3, "#8a6440"); c.clearRect(o + 7, 2, 2, 4); px(c, o + 5, 7, 6, 2, "#c8a050"); return true;
    case "Aspis": px(c, o + 4, 1, 8, 14, "#c8a050"); px(c, o + 2, 3, 12, 10, "#c8a050"); px(c, o + 1, 5, 14, 6, "#c8a050"); px(c, o + 5, 5, 6, 6, "#b0412f"); px(c, o + 7, 7, 2, 2, "#c8a050"); px(c, o + 4, 1, 8, 1, "#f0d890"); return true;
    case "Greaves": for (const x of [3, 9]) { px(c, o + x, 2, 4, 12, "#c8a050"); px(c, o + x, 2, 1, 12, "#f0d890"); px(c, o + x + 1, 6, 2, 2, "#a8803a"); } return true;
    case "Sandals": for (const x of [2, 9]) { px(c, o + x, 5, 5, 10, "#8a6440"); px(c, o + x + 1, 7, 3, 1, "#4a3220"); px(c, o + x + 1, 10, 3, 1, "#4a3220"); } return true;
    case "LoveRibbon": px(c, o + 3, 6, 10, 2, "#c8303a"); px(c, o + 6, 4, 4, 6, "#c8303a"); px(c, o + 7, 5, 2, 4, "#e85a5a"); px(c, o + 5, 10, 2, 5, "#c8303a"); px(c, o + 9, 10, 2, 5, "#a82030"); return true;
    case "LoveToken": px(c, o + 7, 3, 2, 11, "#6a8a3a"); for (const [x, y] of [[5, 4], [9, 5], [5, 7], [9, 8], [6, 10]] as [number, number][]) px(c, o + x, y, 2, 1, "#8aa84a"); px(c, o + 5, 11, 6, 2, "#c8303a"); return true;
    case "Trident": px(c, o + 7, 4, 2, 12, "#5a8a80"); px(c, o + 7, 4, 1, 12, "#8ac0b0"); px(c, o + 3, 4, 10, 1, "#5a8a80"); for (const x of [3, 7, 12]) { px(c, o + x, 0, 1, 4, "#8ac0b0"); px(c, o + x - (x === 12 ? 1 : 0), 0, 2, 1, "#c8f0e0"); } return true;
    case "GoldenMaid": px(c, o + 6, 1, 4, 4, "#e8c040"); px(c, o + 6, 1, 4, 1, "#a87a20"); px(c, o + 5, 5, 6, 6, "#d8b030"); px(c, o + 4, 11, 8, 4, "#c8a028"); px(c, o + 6, 5, 1, 6, "#f8e080"); px(c, o + 7, 2, 1, 1, "#5a3a10"); px(c, o + 9, 2, 1, 1, "#5a3a10"); return true;
    case "FireOre": px(c, o + 4, 6, 8, 6, "#8a2010"); px(c, o + 5, 5, 6, 8, "#c83818"); px(c, o + 6, 6, 4, 5, "#f08030"); px(c, o + 7, 7, 2, 2, "#ffe080"); return true;
    case "GoldenEar": px(c, o + 7, 6, 2, 9, "#c8a030"); for (let y = 2; y < 10; y += 2) { px(c, o + 5, y, 2, 2, "#f2d060"); px(c, o + 9, y + 1, 2, 2, "#e8c048"); } px(c, o + 7, 1, 2, 2, "#f2d060"); for (const x of [4, 11]) px(c, o + x, 0, 1, 4, "#e0c060"); return true;
    case "PersephoneSeed": px(c, o + 6, 6, 4, 5, "#a01828"); px(c, o + 7, 5, 2, 7, "#a01828"); px(c, o + 7, 6, 1, 2, "#e05060"); return true;
    case "SilverQuiver": px(c, o + 5, 4, 6, 11, "#c8ccd4"); px(c, o + 5, 4, 1, 11, "#e8ecf2"); px(c, o + 10, 4, 1, 11, "#9aa0aa"); px(c, o + 5, 8, 6, 1, "#9aa0aa"); for (const x of [6, 8, 10]) { px(c, o + x - 1, 1, 1, 4, "#8a6440"); px(c, o + x - 1, 1, 2, 1, "#e8ecf2"); } return true;
    case "ZeusBolt": px(c, o + 7, 2, 2, 12, "#f4f0d8"); px(c, o + 8, 2, 1, 12, "#ffffff"); for (const [x, y] of [[5, 0], [10, 0], [4, 3], [11, 3], [5, 13], [10, 13], [4, 15], [11, 15]]) px(c, o + x, y, 1, 1, "#f0e070"); px(c, o + 6, 1, 1, 2, "#f0e070"); px(c, o + 9, 1, 1, 2, "#f0e070"); px(c, o + 6, 13, 1, 2, "#f0e070"); px(c, o + 9, 13, 1, 2, "#f0e070"); px(c, o + 6, 7, 4, 2, "#e8c040"); return true;
    case "ZeusSinews": for (let i = 0; i < 5; i++) px(c, o + 3 + i * 2, 4 + (i % 2), 2, 9, i % 2 ? "#c8a050" : "#e0c070"); px(c, o + 2, 7, 12, 2, "#8a6a3a"); return true;
    case "AresHelm": px(c, o + 4, 4, 8, 9, "#b07a34"); px(c, o + 4, 4, 8, 1, "#d8a050"); px(c, o + 4, 5, 1, 7, "#d8a050"); px(c, o + 6, 8, 2, 1, "#1a1410"); px(c, o + 9, 8, 2, 1, "#1a1410"); px(c, o + 8, 9, 1, 4, "#1a1410"); px(c, o + 3, 1, 10, 3, "#a82a22"); px(c, o + 3, 1, 10, 1, "#d04a3a"); px(c, o + 1, 2, 3, 3, "#a82a22"); px(c, o + 4, 13, 8, 1, "#6a4418"); return true;
    case "HermesSandals": for (const ox of [0, 7]) { px(c, o + 2 + ox, 9, 6, 3, "#d4a840"); px(c, o + 2 + ox, 9, 6, 1, "#f0cc60"); px(c, o + 3 + ox, 7, 2, 2, "#b08830"); px(c, o + ox, 6, 3, 2, "#f4f2ea"); px(c, o + ox, 4, 2, 2, "#f4f2ea"); px(c, o + ox + 1, 5, 1, 1, "#c8c0b0"); } px(c, o + 2, 13, 13, 1, "#8a6a2a"); return true;
    case "DionysusThyrsus": px(c, o + 7, 4, 2, 11, "#c8b070"); px(c, o + 7, 4, 1, 11, "#e0cc90"); px(c, o + 6, 0, 4, 5, "#8a5a2a"); px(c, o + 7, 1, 1, 1, "#aa7a3a"); px(c, o + 8, 3, 1, 1, "#aa7a3a"); for (const [x, y] of [[4, 5], [9, 6], [5, 8], [9, 9], [4, 11], [9, 12]]) { px(c, o + x, y, 3, 2, "#3a7a3a"); px(c, o + x, y, 1, 1, "#5a9a4a"); } return true;
    case "ApolloLyre": px(c, o + 4, 2, 2, 10, "#c8a040"); px(c, o + 10, 2, 2, 10, "#c8a040"); px(c, o + 3, 2, 10, 2, "#e0b850"); px(c, o + 4, 10, 8, 4, "#7a5a3a"); px(c, o + 5, 11, 6, 2, "#9a7a50"); for (const x of [6, 7, 8, 9]) px(c, o + x, 4, 1, 7, "#f2e2a0"); px(c, o + 5, 13, 6, 1, "#5a3a20"); return true;
    case "AthenaOwl": px(c, o + 4, 3, 8, 11, "#8a7a5a"); px(c, o + 5, 2, 6, 2, "#8a7a5a"); px(c, o + 4, 1, 1, 2, "#6a5a40"); px(c, o + 11, 1, 1, 2, "#6a5a40"); px(c, o + 5, 4, 6, 4, "#c8b890"); px(c, o + 5, 5, 2, 2, "#e8e0c8"); px(c, o + 9, 5, 2, 2, "#e8e0c8"); px(c, o + 6, 6, 1, 1, "#3a3a3a"); px(c, o + 9, 6, 1, 1, "#3a3a3a"); px(c, o + 8, 7, 1, 1, "#c89030"); for (const [x, y] of [[5, 9], [8, 10], [6, 11], [9, 12]]) px(c, o + x, y, 1, 1, "#e8e0c8"); px(c, o + 5, 14, 2, 1, "#c89030"); px(c, o + 9, 14, 2, 1, "#c89030"); return true;
    case "HeraPeacock": px(c, o + 1, 3, 9, 9, "#2a6a5a"); px(c, o + 2, 4, 7, 7, "#3a8a6a"); for (const [x, y] of [[2, 5], [5, 3], [8, 5], [3, 9], [7, 9]]) { px(c, o + x, y, 2, 2, "#e8c040"); px(c, o + x, y, 1, 1, "#1a3a8a"); } px(c, o + 9, 6, 4, 6, "#2a5aa8"); px(c, o + 11, 2, 2, 5, "#2a5aa8"); px(c, o + 12, 3, 1, 1, "#f0f0f0"); px(c, o + 13, 4, 2, 1, "#c8a040"); px(c, o + 11, 1, 1, 1, "#2a5aa8"); px(c, o + 12, 0, 1, 1, "#2a5aa8"); px(c, o + 10, 12, 1, 3, "#8a7050"); px(c, o + 12, 12, 1, 3, "#8a7050"); return true;
    case "GaiaHerb": px(c, o + 7, 8, 2, 7, "#8a6a4a"); px(c, o + 5, 13, 2, 2, "#8a6a4a"); px(c, o + 9, 13, 2, 2, "#8a6a4a"); for (const [x, y] of [[3, 5], [9, 5], [5, 2], [8, 3]]) { px(c, o + x, y, 4, 3, "#7a8a6a"); px(c, o + x, y, 4, 1, "#a8b498"); } px(c, o + 7, 4, 2, 3, "#8a2030"); px(c, o + 7, 4, 1, 1, "#d04858"); return true;
    case "AphroditeDove": px(c, o + 4, 6, 8, 5, "#f4f0ea"); px(c, o + 10, 4, 3, 3, "#f4f0ea"); px(c, o + 13, 5, 1, 1, "#e0a040"); px(c, o + 11, 5, 1, 1, "#2a1d14"); px(c, o + 2, 7, 3, 2, "#e6e0d6"); px(c, o + 5, 5, 5, 2, "#dcd4c8"); px(c, o + 6, 11, 1, 2, "#e08080"); px(c, o + 9, 11, 1, 2, "#e08080"); return true;
    case "FeltShoes": for (const x of [2, 9]) { px(c, o + x, 6, 5, 8, "#8a8276"); px(c, o + x, 6, 5, 1, "#a8a090"); px(c, o + x, 13, 5, 1, "#5e584e"); } return true;
    case "DarkCloak": px(c, o + 4, 2, 8, 3, "#1e1c22"); px(c, o + 3, 5, 10, 9, "#2c2a30"); px(c, o + 2, 9, 2, 5, "#1e1c22"); px(c, o + 12, 9, 2, 5, "#1e1c22"); px(c, o + 7, 3, 2, 2, "#8a8276"); px(c, o + 6, 7, 1, 6, "#3c3a42"); return true;
    case "HookKey": px(c, o + 7, 2, 2, 10, "#b8903a"); px(c, o + 5, 11, 2, 2, "#b8903a"); px(c, o + 4, 9, 2, 3, "#b8903a"); px(c, o + 9, 2, 3, 2, "#b8903a"); px(c, o + 8, 2, 1, 9, "#e0c070"); return true;
    case "Rope": for (const [x, y] of [[4, 4], [3, 6], [3, 8], [4, 10], [6, 11], [9, 11], [11, 10], [12, 8], [12, 6], [11, 4], [9, 3], [6, 3]] as [number, number][]) px(c, o + x, y, 2, 2, "#b09466"); px(c, o + 6, 6, 4, 4, "#8a7048"); px(c, o + 7, 7, 2, 2, "#b09466"); return true;
    case "Boots": for (const x of [2, 9]) { px(c, o + x, 2, 4, 10, "#6b4a2b"); px(c, o + x, 11, 6, 3, "#6b4a2b"); px(c, o + x, 4, 4, 1, "#8a6440"); px(c, o + x, 7, 4, 1, "#8a6440"); } return true;
  }
  return false;
}

export const ITEM_ICON_ORDER = [...UNDER_ICON_IDS, ...THEFT_ICON_IDS, ...CHAMP_ICON_IDS, ...HERD_ICON_IDS, ...FINE_IDS, "Kestos", "HindHair", "EleusisEar", "ErosFletching", "AdonisAnemone", "BearRibbon", "PanReed", "KoreNarcissus", "FirstSeed", "SkyIronRing", "FennelStalk", "BridleRing", "SealWhisker", "HearthEmber", "LooseCord", "VeilPin", "OliveCutting", "SerpentRing", "ChousJug", "CharonObol", "HecateKey", "HeraldRibbon", "TwinStars", "HorsehairCrest", "LaurelLeaf", "AxeBlade", "KtesiosJar", "SmithTongs", "TritonShell", "Pomegranate", "BronzeOwl", "Plectrum", "Kantharos", "SandalStrap", "AresSpearhead", "ZeusFeather", "Tripod", "TortoiseShell", "PeacockFeather", "ShadeRing", "ShadeBones", "DrakonTeeth", "Pearl", "Moly", "Clew", "Labrys", "Torch", "Copper", "GoldDust", "Must", "Wine", "Cutting", "Ivy", "Syrinx", "WildGrapes", "Plum", "Cornel", "Purslane", "Oats", "Thyme", "Capers", "Clay", "Ochre", "Mushrooms", "SeaFennel", "Saltbush", "MountainTea", "Thistle", "Fennel", "Fibula", "Figurine", "Arrowhead", "OldCoin", "Nest", "Fossil", "Obsidian", "Amber", "OwlFeather", "Thunderstone", "HeliadTear", "LionPelt", "NemeanPelt", "GoldenFleece", "GoldenApple", "GiantClaw", "GiantSting", "GoldCup", "Krotala", "GraiaiEye", "EagleFeather", "FoxFur", "PegasusFeather", "ChimaeraGland", "StymphalianFeather", "GryphonFeather", "BasiliskCrest", "PhoenixFeather", "HydraBlood", "Frankincense", "Myrrh",
  "Beehive", "SwarmBasket", "BeeSwarm", "HermesHerm", "Gate", "FeedTrough", "WaterTrough", "HorseBarn", "Hut", "Altar", "Paving", "Bench", "FlowerBed", "Herm", "Granary", "MarketStall", "FountainHouse", "Stoa", "Temple", "Palisade", "StoneWall", "TownGate", "Watchtower", "WeaponRack", "Workbench", "Kiln", "Loom", "Chest", "Strongbox", "Shelves", "Table", "Stool", "Chair", "Couch", "Rug", "Pelt", "LampStand", "Basket", "Vase", "Tapestry", "Fence", "Snare", "Amphora", "WineAmphora", "Lamp", "Cloth", "Kopis", "Club", "SilverDagger", "Cestus", "Sling", "Javelin", "FireArrow", "HealerKit", "Tackle", "Mirror", "Waterskin", "Tent", "Map", "Loadstone", "Scale", "Knife", "Pack", "Cloak", "Chiton", "Exomis", "Peplos", "Robes", "Himation", "Petasos", "Kynee", "TuskHelm", "Corinthian", "LeatherShirt", "Linothorax", "ScaleCuirass", "Cuirass", "Pelte", "Aspis", "Greaves", "Sandals", "Boots", "Garland", "Campfire", "Sundial", "Boat", "SailBoat", "Press", "Forge", "HolyForge", "Olives", "OliveOil", "Parcel", "spear", "sword", "hoe", "jar", "sickle", "axe", "mattock", "bow", "Arrow", "Meat", "Hide", "Antler", "Horn", "SnakeSkin", "GorgonHead", "Figs", "Dates", "Wool", "Crook", "Tusk", "Feather", "Wood", "Stone", "Fiber", "Flowers", "Milk", "Honey", "Wax", "Grapes",
  ...Object.keys(CROPS), ...Object.keys(CROPS).map(seedId), ...DISH_IDS, ...COOKED_ITEMS, "Lyre", "Aulos", "rod", "Chub", "Perch", "Trout", "Eel", "Mullet", "Sardine", "Bream", "RedMullet", "Octopus", "Tuna", "Cuttlefish", "Bonito", "Dolphinfish", "Grouper", "Moray", "Swordfish", ...PHARM_ICON_IDS, ...CIRCLET_ICON_IDS, ...DYE_ICON_IDS, ...STONE_ICON_IDS, ...CYCLOPS_ICON_IDS];

const CROP_COL: Record<string, [string, string]> = {
  Millet: ["#d9b25e", "#b38f48"], Chickpeas: ["#d8c48e", "#9aa04a"], Melon: ["#7aa04a", "#e8c86a"], Mint: ["#5e9f5a", "#3f7a3f"],
  Poppy: ["#d83a3a", "#8aa070"], Garlic: ["#efe8d8", "#9ab07a"], Barley: ["#d8c070", "#b09a50"], Wheat: ["#e8c050", "#c09a38"],
};

function drawCrop(c: Ctx, o: number, id: string, st: number) {
  const leaf = "#6f9a3c", leafD = "#557a2c", [a, b] = CROP_COL[id];
  if (st === 0) { px(c, o + 5, 9, 2, 1, "#5a3d22"); px(c, o + 9, 10, 2, 1, "#5a3d22"); px(c, o + 7, 12, 2, 1, "#5a3d22"); return; }
  if (st === 1) { px(c, o + 7, 9, 1, 4, leaf); px(c, o + 5, 9, 2, 1, leaf); px(c, o + 8, 8, 2, 1, leaf); return; }
  switch (id) {
    case "Millet":
      for (const x of [4, 7, 10]) { px(c, o + x, 5, 1, 9, leaf); px(c, o + x - 1, 8, 1, 3, leafD); }
      if (st === 3) for (const x of [4, 7, 10]) { px(c, o + x - 1, 2, 3, 4, a); px(c, o + x, 1, 1, 2, b); }
      break;
    case "Chickpeas":
      px(c, o + 4, 6, 8, 7, leafD); px(c, o + 5, 5, 6, 2, leaf); px(c, o + 3, 8, 2, 3, leaf); px(c, o + 11, 8, 2, 3, leaf);
      if (st === 3) for (const [x, y] of [[5, 7], [9, 8], [7, 10], [10, 11]]) px(c, o + x, y, 2, 2, a);
      break;
    case "Melon":
      px(c, o + 2, 11, 12, 2, leafD); px(c, o + 3, 9, 3, 3, leaf); px(c, o + 10, 9, 3, 3, leaf);
      if (st === 3) { px(c, o + 5, 7, 6, 6, a); px(c, o + 6, 6, 4, 1, a); px(c, o + 6, 8, 1, 3, b); px(c, o + 9, 8, 1, 3, b); }
      else px(c, o + 7, 10, 2, 2, a);
      break;
    case "Mint":
      px(c, o + 7, 6, 1, 8, leafD); for (const [x, y] of [[4, 7], [9, 6], [5, 10], [9, 10]]) px(c, o + x, y, 3, 2, st === 3 ? a : leaf);
      if (st === 3) { px(c, o + 6, 3, 3, 3, b); px(c, o + 7, 2, 1, 1, "#c9a0d8"); }
      break;
    case "Poppy": // grey-green stems; red flowers while growing, then the swollen seed heads
      for (const x of [4, 8, 11]) { px(c, o + x, 5, 1, 9, "#8aa070"); px(c, o + x - 1, 11, 3, 1, "#7a9060"); }
      if (st === 3) for (const x of [4, 8, 11]) { px(c, o + x - 1, 2, 3, 3, b); px(c, o + x - 1, 2, 3, 1, "#6a8060"); px(c, o + x, 1, 1, 1, "#5a6a4a"); }
      else for (const x of [4, 8, 11]) { px(c, o + x - 1, 3, 3, 2, a); px(c, o + x, 4, 1, 1, "#2a1a1a"); }
      break;
    case "Barley": case "Wheat": // grain: bearded barley, golden wheat
      for (const x of [3, 6, 9, 12]) { px(c, o + x, 5, 1, 9, st === 3 ? b : leaf); px(c, o + x - 1, 9, 1, 2, leafD); }
      if (st === 3) for (const x of [3, 6, 9, 12]) { px(c, o + x - 1, 2, 2, 4, a); if (id === "Barley") { px(c, o + x - 2, 1, 1, 2, a); px(c, o + x + 1, 1, 1, 2, a); } else px(c, o + x, 1, 1, 1, a); }
      break;
    case "Garlic": // strap leaves, and the bulbs shouldering out of the soil when ripe
      for (const x of [4, 7, 10]) { px(c, o + x, 4, 1, 9, b); px(c, o + x + 1, 6, 1, 6, leafD); }
      if (st === 3) for (const x of [4, 7, 10]) { px(c, o + x - 1, 12, 3, 2, a); px(c, o + x, 11, 1, 1, "#f8f4ec"); }
      break;
  }
}

function drawForage(c: Ctx, o: number, id: string, fruit: boolean) {
  const leaf = "#5e7f34", leafL = "#71953f", leafD = "#4a6629";
  if (!fruit) switch (id) {
    case "plum": px(c, o + 3, 6, 10, 7, leafD); px(c, o + 4, 4, 8, 3, leaf); px(c, o + 5, 5, 3, 2, leafL); px(c, o + 7, 13, 2, 2, "#6b4a2b"); px(c, o + 3, 14, 10, 2, "rgba(0,0,0,0.2)"); break;
    case "cornel": px(c, o + 5, 3, 6, 10, leafD); px(c, o + 6, 2, 4, 3, leaf); px(c, o + 6, 4, 2, 3, leafL); px(c, o + 7, 13, 2, 2, "#6b4a2b"); px(c, o + 4, 14, 8, 2, "rgba(0,0,0,0.2)"); break;
    case "wildgrape": for (let i = 0; i < 12; i++) px(c, o + 2 + i, 11 + Math.round(Math.sin(i * 0.9) * 2), 1, 1, "#6b4a2b"); for (const x of [3, 7, 11]) { px(c, o + x, 8, 3, 3, leaf); px(c, o + x + 1, 8, 1, 1, leafL); } break;
    case "purslane": px(c, o + 7, 9, 2, 5, "#9a5040"); for (const [x, y] of [[4, 10], [10, 10], [6, 8], [9, 12], [5, 12]]) px(c, o + x, y, 2, 2, leafL); break;
    case "oats": for (const x of [4, 6, 8, 10, 12]) px(c, o + x, 5 + (x % 3), 1, 14 - 5 - (x % 3), "#8fa04a"); px(c, o + 3, 13, 10, 1, "#6f8a3a"); break;
    case "thyme": px(c, o + 3, 9, 10, 5, "#7d8f6a"); px(c, o + 4, 8, 8, 2, "#8fa07a"); px(c, o + 5, 10, 2, 1, "#6b7d5a"); px(c, o + 9, 11, 2, 1, "#6b7d5a"); break;
    case "caper": px(c, o + 2, 11, 12, 2, "#5a6b3c"); for (const [x, y] of [[3, 9], [7, 8], [11, 9], [5, 12], [10, 12]]) px(c, o + x, y, 2, 2, "#7aa04a"); break;
    case "clay": px(c, o + 2, 10, 12, 4, "#a07a62"); px(c, o + 4, 8, 8, 3, "#b08a70"); px(c, o + 5, 9, 3, 1, "#c09a80"); break;
    case "ochre": px(c, o + 2, 11, 12, 3, "#b08a3a"); px(c, o + 4, 10, 6, 2, "#c4a04a"); px(c, o + 10, 12, 3, 1, "#8a6a2a"); break;
    case "mushrooms": px(c, o + 2, 11, 12, 3, "#7a5a33"); px(c, o + 4, 10, 3, 1, "#8a6a3a"); px(c, o + 9, 12, 3, 1, "#6b4a2b"); break;
    case "seafennel": for (const [x, y] of [[3, 9], [6, 7], [9, 8], [12, 10], [5, 11], [10, 12]]) px(c, o + x, y, 2, 3, "#7aa08a"); px(c, o + 3, 13, 10, 1, "#5a7a6a"); break;
    case "saltbush": px(c, o + 3, 8, 10, 6, "#9aa49a"); px(c, o + 5, 6, 6, 3, "#aab4aa"); px(c, o + 6, 9, 2, 1, "#7a847a"); break;
    case "mountaintea": for (const x of [4, 7, 10]) { px(c, o + x, 6, 2, 8, "#a8b098"); px(c, o + x - 1, 9, 4, 2, "#b8c0a8"); } break;
    case "thistle": px(c, o + 7, 6, 2, 8, "#6a8a5a"); for (const [x, y] of [[4, 9], [10, 8], [5, 12], [10, 12]]) px(c, o + x, y, 3, 1, "#7a9a6a"); break;
    case "fennel": for (const x of [5, 8, 11]) px(c, o + x, 4, 1, 10, "#7a9a4a"); for (const [x, y] of [[3, 6], [9, 5], [6, 8], [11, 9]]) px(c, o + x, y, 3, 1, "#9aba5a"); break;
    // The herb-Art's plants.
    case "sage": px(c, o + 3, 9, 10, 5, "#8a9a88"); for (const [x, y] of [[4, 7], [8, 6], [11, 8], [6, 10]]) px(c, o + x, y, 3, 2, "#a4b4a0"); break;
    case "yarrow": for (const x of [4, 8, 11]) px(c, o + x, 6, 1, 8, "#6a8a4a"); for (const [x, y] of [[3, 10], [7, 9], [10, 11], [5, 12]]) px(c, o + x, y, 3, 1, "#7a9a5a"); break;
    case "willow": px(c, o + 7, 6, 2, 9, "#6b5a3a"); px(c, o + 3, 2, 10, 4, "#8aa05a"); for (const x of [3, 5, 10, 12]) px(c, o + x, 5, 1, 7, "#9ab06a"); px(c, o + 4, 14, 8, 1, "rgba(0,0,0,0.2)"); break;
    case "dittany": px(c, o + 2, 12, 12, 3, "#8a8478"); px(c, o + 3, 10, 4, 2, "#9a9488"); for (const [x, y] of [[4, 8], [8, 7], [11, 9]]) { px(c, o + x, y, 3, 3, "#b8c4a8"); px(c, o + x, y, 1, 1, "#d8e0c8"); } break;
    case "wormwood": px(c, o + 3, 7, 10, 7, "#a8b0a0"); px(c, o + 5, 5, 6, 3, "#c0c8b8"); px(c, o + 6, 9, 1, 3, "#8a9080"); px(c, o + 10, 8, 1, 3, "#8a9080"); break;
    case "squill": px(c, o + 4, 11, 8, 4, "#d8c8b0"); px(c, o + 5, 10, 6, 1, "#c8b8a0"); for (const x of [4, 7, 10]) px(c, o + x, 5, 2, 6, "#5a8a4a"); break;
    case "laurel": px(c, o + 7, 10, 2, 5, "#6b4a2b"); px(c, o + 3, 3, 10, 8, "#3f6a34"); px(c, o + 4, 2, 8, 2, "#4f7a3c"); px(c, o + 5, 4, 2, 2, "#6a9a4a"); px(c, o + 10, 6, 2, 2, "#6a9a4a"); break;
    case "asphodel": for (const x of [5, 10]) px(c, o + x, 4, 1, 10, "#7a8a5a"); px(c, o + 3, 12, 10, 2, "#6a7a4a"); break;
    case "cyclamen": px(c, o + 2, 12, 12, 3, "#8a8478"); for (const [x, y] of [[4, 11], [8, 10], [11, 11]]) px(c, o + x, y, 3, 2, "#4a6a3a"); for (const x of [5, 9]) px(c, o + x, 7, 1, 4, "#6a5a4a"); break;
    case "wildrose": px(c, o + 2, 6, 12, 8, "#4f6b2c"); px(c, o + 3, 5, 10, 2, "#5e7f34"); for (const [x, y] of [[3, 8], [12, 9], [7, 12]]) px(c, o + x, y, 1, 1, "#8a6a4a"); break;
    case "seaholly": for (const [x, y] of [[3, 9], [6, 7], [9, 8], [12, 10], [7, 11]]) { px(c, o + x, y, 2, 3, "#8aa0b8"); px(c, o + x - 1, y + 1, 1, 1, "#a8bcd0"); } break;
    case "mandrake": px(c, o + 2, 10, 12, 4, "#2f4a2a"); for (const [x, y] of [[3, 9], [6, 8], [10, 9], [12, 11]]) px(c, o + x, y, 3, 2, "#3f5a34"); break;
    case "hellebore": px(c, o + 3, 8, 10, 6, "#2f4a34"); for (const [x, y] of [[4, 7], [9, 6], [11, 9]]) px(c, o + x, y, 3, 2, "#3f5a44"); break;
    case "henbane": px(c, o + 7, 5, 2, 9, "#6a7a4a"); for (const [x, y] of [[3, 9], [10, 8], [4, 12], [10, 12]]) px(c, o + x, y, 3, 2, "#7a8a54"); break;
    case "hemlock": for (const x of [5, 9]) { px(c, o + x, 4, 1, 10, "#7a8a5a"); for (const y of [6, 9, 12]) px(c, o + x, y, 1, 1, "#7a3a5a"); } for (const [x, y] of [[3, 7], [10, 6], [6, 10]]) px(c, o + x, y, 3, 1, "#8aa06a"); break;
    // Plants for crowns and wreaths.
    case "myrtle": px(c, o + 3, 6, 10, 8, "#3f6a3a"); px(c, o + 4, 5, 8, 2, "#4f7a4a"); for (const [x, y] of [[4, 8], [9, 7], [11, 10]]) px(c, o + x, y, 2, 1, "#6a9a5a"); px(c, o + 7, 13, 2, 2, "#6b4a2b"); break;
    case "ivy": for (let i = 0; i < 10; i++) px(c, o + 3 + i, 12 - Math.round(Math.sin(i * 0.8) * 2) - (i >> 1), 1, 1, "#5a4a2a"); for (const [x, y] of [[3, 10], [6, 8], [9, 7], [12, 5], [5, 12]]) { px(c, o + x, y, 2, 2, "#2f5a2a"); px(c, o + x, y, 1, 1, "#4a7a3a"); } break;
    case "poplar": px(c, o + 7, 8, 2, 7, "#a8a090"); px(c, o + 5, 1, 6, 9, "#7a9a6a"); px(c, o + 6, 0, 4, 2, "#8aaa7a"); for (const [x, y] of [[6, 3], [9, 5], [7, 7]]) px(c, o + x, y, 1, 1, "#e0e8e0"); break;
    case "parsley": for (const [x, y] of [[4, 9], [7, 8], [10, 9], [5, 11], [9, 11]]) { px(c, o + x, y, 2, 2, "#5a9a3a"); px(c, o + x + 1, y, 1, 1, "#7aba4a"); } px(c, o + 4, 13, 8, 1, "#4a7a2a"); break;
    case "celery": for (const x of [4, 7, 10]) { px(c, o + x, 6, 1, 8, "#8aa060"); px(c, o + x - 1, 4, 3, 2, "#6a9a3a"); } break;
    // Flowers, and the dye plants.
    case "anemone": case "violets": for (const [x, y] of id === "anemone" ? [[4, 11], [8, 12], [11, 11]] : [[3, 12], [6, 11], [10, 12], [12, 11]]) { px(c, o + x, y, 2, 2, id === "anemone" ? "#5e8a3a" : "#3f6a3a"); px(c, o + x, y - 2, 1, 2, "#5e8a3a"); } break;
    case "hyacinth": for (const x of [5, 10]) { px(c, o + x, 7, 1, 7, "#5e8a3a"); px(c, o + x - 1, 12, 1, 2, "#71953f"); px(c, o + x + 1, 11, 1, 3, "#71953f"); } break;
    case "narcissus": case "iris": for (const x of [4, 8, 11]) { px(c, o + x, 6, 1, 8, "#5e8a3a"); px(c, o + x + 1, id === "iris" ? 4 : 8, 1, id === "iris" ? 10 : 6, "#4a6629"); } break;
    case "lily": px(c, o + 7, 3, 1, 11, "#5e8a3a"); for (const y of [6, 9, 12]) { px(c, o + 5, y, 2, 1, "#71953f"); px(c, o + 8, y - 1, 2, 1, "#71953f"); } break;
    case "madder": for (let i = 0; i < 11; i++) px(c, o + 2 + i, 11 - Math.round(Math.sin(i * 0.7) * 2), 1, 1, "#5e7f34"); for (const [x, y] of [[3, 9], [7, 8], [11, 10]]) { px(c, o + x - 1, y, 3, 1, "#71953f"); px(c, o + x, y - 1, 1, 3, "#71953f"); } break;
    case "weld": for (const x of [6, 10]) { px(c, o + x, 3, 1, 11, "#7a9a4a"); px(c, o + x - 1, 12, 3, 2, "#5e7f34"); } break;
    case "woad": px(c, o + 4, 10, 8, 4, "#6a8a8a"); px(c, o + 5, 9, 6, 1, "#7a9a9a"); px(c, o + 7, 4, 1, 6, "#6a8a7a"); px(c, o + 5, 5, 1, 3, "#6a8a7a"); px(c, o + 10, 5, 1, 3, "#6a8a7a"); break;
    case "krokos": for (const x of [4, 7, 10, 12]) px(c, o + x, 8, 1, 6, "#5e8a3a"); px(c, o + 3, 13, 10, 1, "#4a6629"); break;
    case "poppy": for (const [x, h] of [[4, 6], [8, 8], [11, 5]] as [number, number][]) px(c, o + x, 14 - h, 1, h, "#6a8a3a"); px(c, o + 3, 13, 3, 1, "#5e7f34"); px(c, o + 9, 13, 3, 1, "#5e7f34"); break;
    case "murex": px(c, o + 2, 10, 12, 4, "#7a7468"); px(c, o + 3, 9, 4, 2, "#8a8478"); px(c, o + 9, 9, 3, 1, "#8a8478"); px(c, o + 4, 12, 3, 1, "#3a6a8a"); px(c, o + 10, 12, 2, 1, "#3a6a8a"); break;
    case "alum": px(c, o + 3, 8, 10, 6, "#8a8478"); px(c, o + 4, 7, 6, 1, "#9a948a"); px(c, o + 3, 13, 10, 1, "#6a6458"); break;
    // The stone outcrops (stones.ts): a rock, and what shows in it.
    case "obsidian": px(c, o + 2, 8, 12, 6, "#5e5850"); px(c, o + 3, 7, 9, 1, "#6e685e"); px(c, o + 2, 13, 12, 1, "#3e3a34"); break;
    case "marble": px(c, o + 2, 7, 12, 7, "#d8d4c8"); px(c, o + 3, 6, 9, 1, "#e8e4d8"); px(c, o + 2, 13, 12, 1, "#a8a498"); px(c, o + 5, 9, 4, 1, "#b8b4a8"); px(c, o + 9, 11, 3, 1, "#b8b4a8"); break;
    case "sulphur": px(c, o + 1, 11, 14, 3, "#8a7a5a"); px(c, o + 7, 10, 2, 1, "#3a3028"); break;
    case "salt": px(c, o + 1, 10, 14, 4, "#c8c0a8"); px(c, o + 2, 9, 12, 1, "#d8d0b8"); break;
    case "crystal": px(c, o + 2, 9, 12, 5, "#6c675e"); px(c, o + 3, 8, 10, 1, "#8d877b"); px(c, o + 2, 13, 12, 1, "#4a4640"); break;
  } else switch (id) {
    case "poppy": for (const [x, y] of [[4, 7], [8, 5], [11, 8]] as [number, number][]) { px(c, o + x - 1, y, 3, 2, "#e8302a"); px(c, o + x, y - 1, 1, 1, "#f04a3a"); px(c, o + x, y, 1, 1, "#1a1210"); } break;
    case "anemone": for (const [x, y] of [[4, 8], [8, 9], [11, 8]]) { px(c, o + x - 1, y, 3, 1, "#d8302a"); px(c, o + x, y - 1, 1, 3, "#d8302a"); px(c, o + x, y, 1, 1, "#2a1d24"); } break;
    case "violets": for (const [x, y] of [[3, 9], [6, 8], [10, 9], [12, 8]]) { px(c, o + x, y, 2, 1, "#7a4aa8"); px(c, o + x, y + 1, 1, 1, "#9a6ac8"); } break;
    case "hyacinth": for (const x of [5, 10]) for (const y of [3, 5, 7]) { px(c, o + x - 1, y, 3, 1, "#3a4aa8"); px(c, o + x, y + 1, 1, 1, "#5a6ac8"); } break;
    case "narcissus": for (const x of [4, 8, 11]) { px(c, o + x - 1, 5, 3, 2, "#f4f0e4"); px(c, o + x, 5, 1, 1, "#e8b830"); } break;
    case "iris": for (const x of [4, 8, 11]) { px(c, o + x - 1, 3, 3, 1, x === 8 ? "#e8c040" : "#6a5ac0"); px(c, o + x, 2, 1, 3, x === 8 ? "#e8c040" : "#6a5ac0"); px(c, o + x - 1, 5, 1, 1, "#4a3a98"); px(c, o + x + 1, 5, 1, 1, "#4a3a98"); } break;
    case "lily": px(c, o + 6, 1, 3, 3, "#f8f6ee"); px(c, o + 5, 3, 1, 1, "#f8f6ee"); px(c, o + 9, 3, 1, 1, "#f8f6ee"); px(c, o + 7, 2, 1, 1, "#e8c040"); break;
    case "madder": for (const [x, y] of [[3, 7], [8, 6], [11, 8]]) px(c, o + x, y, 1, 1, "#d8d870"); px(c, o + 6, 13, 4, 1, "#b8402e"); px(c, o + 5, 14, 2, 1, "#a8382c"); px(c, o + 9, 14, 2, 1, "#a8382c"); break;
    case "weld": for (const x of [6, 10]) for (let y = 3; y < 9; y++) px(c, o + x + (y % 2 ? 1 : -1), y, 1, 1, "#d8d050"); break;
    case "woad": for (const [x, y] of [[7, 3], [5, 4], [10, 4], [6, 2], [9, 3]]) px(c, o + x, y, 1, 1, "#f0d838"); break;
    case "krokos": for (const x of [5, 10]) { px(c, o + x - 1, 6, 3, 2, "#b090d0"); px(c, o + x, 5, 1, 1, "#c8a8e0"); px(c, o + x, 7, 1, 2, "#d83a1a"); } break;
    case "murex": px(c, o + 6, 7, 4, 3, "#c8a888"); px(c, o + 5, 8, 1, 1, "#a88868"); px(c, o + 10, 8, 2, 1, "#a88868"); px(c, o + 7, 6, 1, 1, "#e8d0b8"); px(c, o + 8, 10, 1, 1, "#7a3a6a"); break;
    case "alum": for (const [x, y] of [[4, 8], [7, 7], [10, 9], [6, 10]]) { px(c, o + x, y, 2, 1, "#f4f4ee"); px(c, o + x, y + 1, 1, 1, "#dcdcd4"); } break;
    case "obsidian": px(c, o + 4, 8, 4, 4, "#1a1820"); px(c, o + 8, 9, 3, 3, "#22202a"); px(c, o + 5, 9, 1, 2, "#7a7a92"); px(c, o + 9, 10, 1, 1, "#9a9ab0"); break;
    case "marble": px(c, o + 4, 8, 1, 1, "#ffffff"); px(c, o + 10, 10, 1, 1, "#ffffff"); px(c, o + 7, 12, 1, 1, "#f8f8ff"); break;
    case "sulphur": px(c, o + 3, 9, 4, 2, "#e8d040"); px(c, o + 9, 10, 4, 2, "#d8bc30"); px(c, o + 4, 9, 2, 1, "#f8ec80"); px(c, o + 6, 7, 1, 2, "rgba(220,220,200,0.5)"); px(c, o + 7, 5, 1, 2, "rgba(220,220,200,0.35)"); break;
    case "salt": for (const [x, y] of [[3, 10], [6, 11], [9, 10], [12, 11], [5, 12], [10, 12]]) px(c, o + x, y, 2, 1, "#f8f6f0"); break;
    case "crystal": for (const [x, h] of [[5, 5], [8, 7], [10, 4]] as [number, number][]) { px(c, o + x, 10 - h, 2, h, "#d8ecf8"); px(c, o + x, 10 - h, 1, h, "#f4fbff"); px(c, o + x + 2, 11 - h, 1, h - 1, "#8ab0c8"); } break;
    case "plum": for (const [x, y] of [[4, 6], [8, 5], [10, 8], [6, 9], [9, 11]]) { px(c, o + x, y, 2, 2, "#6a3a7a"); px(c, o + x, y, 1, 1, "#9a6aaa"); } break;
    case "cornel": for (const [x, y] of [[5, 4], [8, 6], [6, 8], [9, 10], [6, 11]]) { px(c, o + x, y, 2, 2, "#c0302a"); px(c, o + x, y, 1, 1, "#e06050"); } break;
    case "wildgrape": for (const x of [4, 9]) { px(c, o + x, 10, 3, 2, "#5a2d5e"); px(c, o + x + 1, 12, 1, 1, "#5a2d5e"); px(c, o + x, 10, 1, 1, "#8a5a8e"); } break;
    case "purslane": for (const [x, y] of [[5, 9], [10, 9], [8, 11]]) px(c, o + x, y, 1, 1, "#f2d040"); break;
    case "oats": for (const x of [4, 6, 8, 10, 12]) { px(c, o + x - 1, 4 + (x % 3), 3, 2, "#d9c27a"); } break;
    case "thyme": for (const [x, y] of [[4, 8], [7, 7], [10, 8], [6, 10], [9, 10], [12, 10]]) px(c, o + x, y, 1, 1, "#c9a0d8"); break;
    case "caper": for (const [x, y] of [[4, 8], [8, 7], [12, 8], [6, 11]]) { px(c, o + x, y, 2, 1, "#c8e0a0"); px(c, o + x, y + 1, 1, 1, "#e8f0d0"); } break;
    case "clay": px(c, o + 5, 11, 1, 2, "#7a5a48"); px(c, o + 8, 10, 1, 3, "#7a5a48"); px(c, o + 11, 11, 1, 2, "#7a5a48"); px(c, o + 6, 9, 2, 1, "#d8b8a0"); break;
    case "ochre": for (const [x, y] of [[4, 10], [8, 11], [11, 10]]) px(c, o + x, y, 2, 2, "#e8c040"); break;
    case "mushrooms": for (const [x, y] of [[4, 9], [8, 8], [11, 10]]) { px(c, o + x, y, 3, 2, "#e8e2d0"); px(c, o + x + 1, y + 2, 1, 2, "#d8d0bc"); } break;
    case "seafennel": for (const [x, y] of [[6, 6], [9, 7], [4, 8]]) px(c, o + x, y, 2, 1, "#e8d870"); break;
    case "saltbush": for (const [x, y] of [[5, 7], [9, 8], [7, 10], [11, 11]]) px(c, o + x, y, 1, 1, "#e0d8c0"); break;
    case "mountaintea": for (const x of [4, 7, 10]) px(c, o + x, 5, 2, 2, "#e8d860"); break;
    case "thistle": px(c, o + 6, 4, 4, 3, "#a060c0"); px(c, o + 7, 3, 2, 1, "#c080e0"); px(c, o + 6, 7, 4, 1, "#6a8a5a"); break;
    case "fennel": for (const x of [4, 8, 11]) { px(c, o + x, 3, 3, 1, "#e8d040"); px(c, o + x + 1, 2, 1, 1, "#f0e070"); } break;
    case "sage": for (const [x, y] of [[5, 5], [9, 4], [12, 6]]) px(c, o + x, y, 1, 2, "#9a7ad0"); break;
    case "yarrow": for (const x of [3, 7, 10]) { px(c, o + x, 4, 3, 2, "#f2eee0"); px(c, o + x + 1, 3, 1, 1, "#ffffff"); } break;
    case "willow": px(c, o + 6, 8, 4, 2, "#a07a52"); px(c, o + 7, 8, 2, 1, "#c09a6a"); break;
    case "dittany": for (const [x, y] of [[5, 6], [9, 5]]) px(c, o + x, y, 2, 2, "#e8a0c8"); break;
    case "wormwood": for (const [x, y] of [[5, 4], [9, 4], [7, 6]]) px(c, o + x, y, 1, 1, "#e0d070"); break;
    case "squill": for (const x of [4, 7, 10]) px(c, o + x, 3, 2, 3, "#f2f0e0"); break;
    case "laurel": for (const [x, y] of [[4, 4], [8, 3], [11, 6], [6, 8]]) px(c, o + x, y, 2, 1, "#8ac060"); break;
    case "asphodel": for (const x of [5, 10]) { px(c, o + x - 1, 3, 3, 3, "#f0e8e0"); px(c, o + x, 4, 1, 1, "#c07a6a"); } break;
    case "cyclamen": for (const x of [4, 8]) { px(c, o + x, 5, 3, 2, "#e070a8"); px(c, o + x + 1, 4, 1, 1, "#f0a0c8"); } break;
    case "wildrose": for (const [x, y] of [[4, 6], [9, 5], [11, 9], [6, 9]]) { px(c, o + x, y, 2, 2, "#f0a0b8"); px(c, o + x, y, 1, 1, "#f8d0dc"); } break;
    case "seaholly": for (const [x, y] of [[6, 5], [10, 6]]) { px(c, o + x, y, 2, 2, "#6a80d0"); px(c, o + x, y, 1, 1, "#9ab0f0"); } break;
    case "mandrake": for (const [x, y] of [[5, 8], [9, 7]]) px(c, o + x, y, 2, 2, "#c8b060"); px(c, o + 7, 13, 2, 2, "#c8a888"); break;
    case "hellebore": for (const [x, y] of [[5, 5], [10, 5]]) { px(c, o + x, y, 3, 2, "#c8d8a0"); px(c, o + x + 1, y, 1, 1, "#e8f0d0"); } break;
    case "henbane": for (const [x, y] of [[6, 4], [9, 5], [4, 8]]) { px(c, o + x, y, 2, 2, "#d8c890"); px(c, o + x, y + 1, 1, 1, "#6a3a5a"); } break;
    case "hemlock": for (const x of [4, 8]) px(c, o + x, 3, 3, 2, "#f2f0e8"); break;
    case "myrtle": for (const [x, y] of [[5, 6], [9, 5], [7, 9], [11, 8]]) { px(c, o + x, y, 1, 1, "#f2f0e8"); px(c, o + x, y + 1, 1, 1, "#e8d870"); } break;
    case "ivy": for (const [x, y] of [[6, 6], [10, 4]]) px(c, o + x, y, 2, 2, "#2a2a3a"); break;
    case "poplar": for (const [x, y] of [[5, 2], [9, 3], [6, 6], [10, 7]]) px(c, o + x, y, 1, 1, "#f0f4f0"); break;
    case "parsley": for (const [x, y] of [[5, 7], [9, 7]]) px(c, o + x, y, 2, 1, "#e8e8b0"); break;
    case "celery": for (const x of [4, 7, 10]) px(c, o + x - 1, 3, 3, 1, "#e8e8c0"); break;
  }
}
const FORAGE_ICON: Record<string, string> = { WildGrapes: "wildgrape", Plum: "plum", Cornel: "cornel", Purslane: "purslane", Oats: "oats", Thyme: "thyme", Capers: "caper", Clay: "clay", Ochre: "ochre", Mushrooms: "mushrooms", SeaFennel: "seafennel", Saltbush: "saltbush", MountainTea: "mountaintea", Thistle: "thistle", Fennel: "fennel",
  Sage: "sage", Yarrow: "yarrow", WillowBark: "willow", Dittany: "dittany", Wormwood: "wormwood", Squill: "squill", Laurel: "laurel", Asphodel: "asphodel", Cyclamen: "cyclamen", WildRose: "wildrose", SeaHolly: "seaholly", Mandrake: "mandrake", Hellebore: "hellebore", Henbane: "henbane", Hemlock: "hemlock",
  Myrtle: "myrtle", Poplar: "poplar", Parsley: "parsley", Celery: "celery", ...DYE_FORAGE_ICON };

function drawIcon(c: Ctx, o: number, id: string) {
  if (drawFineIcon(c, o, id)) return;
  if (drawUnderIcon(c, o, id)) return;
  if (drawFurnIcon(c, o, id)) return;
  if (drawGearIcon(c, o, id)) return;
  if (drawEquipIcon(c, o, id)) return;
  if (id === "rod") { for (let i = 0; i < 12; i++) px(c, o + 2 + i, 13 - i, 1, 1, "#8a5a2a"); px(c, o + 13, 1, 1, 9, "rgba(230,230,220,0.7)"); px(c, o + 12, 10, 2, 2, "#d8402a"); return; }
  const FISHC: Record<string, [string, string, number]> = { Chub: ["#8a8a6a", "#c8c8a8", 9], Perch: ["#6a8a3a", "#c8d070", 9], Trout: ["#7a8a7a", "#e0a0a0", 10], Mullet: ["#8a9098", "#d8dce0", 10],
    Sardine: ["#5a7a9a", "#e0e8f0", 7], Bream: ["#8a9aa8", "#f0d060", 10], RedMullet: ["#c85a50", "#f0b0a0", 9], Tuna: ["#2a3a5a", "#a0b0c8", 12], Bonito: ["#2a4a6a", "#c8d4e0", 11], Dolphinfish: ["#3a8a5a", "#e8c040", 12], Grouper: ["#5a4a3a", "#9a8a6a", 12], Moray: ["#5a5a2a", "#c8c070", 14], Swordfish: ["#2a3448", "#b8c0d0", 14] };
  if (FISHC[id]) { // a fish, nose right
    const [back, belly, len] = FISHC[id], x0 = o + Math.floor((14 - len) / 2);
    px(c, x0 + 2, 6, len - 3, 4, back); px(c, x0 + 2, 9, len - 3, 2, belly); px(c, x0 + 1, 7, 1, 3, back); px(c, x0 - 1, 5, 2, 2, back); px(c, x0 - 1, 10, 2, 2, back);
    px(c, x0 + len - 3, 7, 1, 1, "#1a1410"); if (id === "Bream") px(c, x0 + len - 4, 6, 2, 1, "#f0d060"); if (id === "Perch") for (const x of [4, 6, 8]) px(c, x0 + x, 6, 1, 3, "#3a5a1a");
    return;
  }
  if (id === "Eel") { for (let i = 0; i < 12; i++) px(c, o + 2 + i, 8 + Math.round(Math.sin(i * 0.9) * 2), 1, 2, "#4a4a2a"); px(c, o + 13, 7, 1, 1, "#1a1410"); return; }
  if (id === "Octopus") { px(c, o + 5, 3, 6, 6, "#b0605a"); px(c, o + 6, 5, 1, 1, "#1a1410"); px(c, o + 9, 5, 1, 1, "#1a1410"); for (const x of [4, 6, 8, 10]) { px(c, o + x, 9, 1, 4, "#b0605a"); px(c, o + x + 1, 12, 1, 2, "#b0605a"); } return; }
  if (id === "Cuttlefish") { px(c, o + 3, 6, 9, 5, "#a89880"); px(c, o + 3, 6, 9, 1, "#7a6a58"); px(c, o + 10, 7, 1, 1, "#1a1410"); for (const y of [7, 9]) px(c, o + 12, y, 3, 1, "#a89880"); return; }
  if (id === "Lyre") { // a tortoise-shell sounding box, two antler horns, a crossbar and strings
    px(c, o + 4, 9, 8, 5, "#8a6a3a"); px(c, o + 5, 10, 6, 3, "#a8844a"); px(c, o + 6, 11, 1, 1, "#5a4020"); px(c, o + 9, 11, 1, 1, "#5a4020");
    px(c, o + 4, 3, 1, 7, "#e8dcc0"); px(c, o + 11, 3, 1, 7, "#e8dcc0"); px(c, o + 3, 2, 2, 1, "#e8dcc0"); px(c, o + 11, 2, 2, 1, "#e8dcc0");
    px(c, o + 4, 3, 8, 1, "#6b4a2b"); for (const x of [6, 8, 10]) px(c, o + x, 4, 1, 6, "#f2ecd8"); return;
  }
  if (id === "Aulos") { // two pipes, splayed
    for (let i = 0; i < 10; i++) { px(c, o + 7 - Math.floor(i / 3), 3 + i, 1, 1, "#b08a52"); px(c, o + 8 + Math.floor(i / 3), 3 + i, 1, 1, "#b08a52"); }
    px(c, o + 7, 2, 2, 2, "#5a4020"); for (const y of [6, 9]) { px(c, o + 6, y, 1, 1, "#3a2810"); px(c, o + 9, y, 1, 1, "#3a2810"); } return;
  }
  if (id === "Bread") { // a round loaf, scored
    px(c, o + 3, 6, 10, 6, "#c88a4a"); px(c, o + 4, 5, 8, 1, "#c88a4a"); px(c, o + 2, 8, 12, 3, "#c88a4a"); px(c, o + 3, 12, 10, 1, "#8a5a2a");
    px(c, o + 5, 6, 6, 1, "#e0a868"); px(c, o + 5, 8, 1, 2, "#8a5a2a"); px(c, o + 8, 7, 1, 2, "#8a5a2a"); px(c, o + 11, 8, 1, 2, "#8a5a2a"); return;
  }
  if (id === "Maza") { // a flat barley cake
    px(c, o + 2, 8, 12, 4, "#d8c08a"); px(c, o + 3, 7, 10, 1, "#d8c08a"); px(c, o + 3, 12, 10, 1, "#9a8050");
    for (const [x, y] of [[4, 9], [7, 8], [10, 10], [12, 8], [6, 11]]) px(c, o + x, y, 1, 1, "#a8905a"); return;
  }
  if (id === "Cheese") { // a white round, a wedge cut out
    px(c, o + 2, 6, 12, 7, "#f2ead0"); px(c, o + 3, 5, 10, 1, "#f2ead0"); px(c, o + 2, 13, 12, 1, "#c8b890");
    px(c, o + 9, 5, 5, 4, "rgba(0,0,0,0)"); c.clearRect(o + 9, 5, 5, 4); px(c, o + 9, 9, 5, 1, "#d8cca8"); px(c, o + 9, 5, 1, 4, "#d8cca8");
    for (const [x, y] of [[4, 8], [6, 11], [11, 11]]) px(c, o + x, y, 1, 1, "#d8cca8"); return;
  }
  if (id.startsWith("meal_") || id.startsWith("dish_")) {
    // A clay bowl, its food colored by the Aretai (plain dishes) or the god (a god's dish), steam rising.
    const GOD_COL: Record<string, string> = { Hades: "#5a4a6a", Hecate: "#6a4a8a" };
    const rec = recipeByOut(id), named = rec?.god ? rec : undefined, ar = rec?.aretai ?? id.slice(5);
    const col = id === "meal_plain" ? "#a8966e" : named ? GOD_COL[named.god!] ?? WHEEL.find((w) => w.god === named.god)?.color ?? "#c9a35a" : WHEEL.find((w) => w.aretai === ar)?.color ?? "#c9a35a";
    px(c, o + 2, 8, 12, 1, "#9c5532"); px(c, o + 3, 9, 10, 3, "#c4703f"); px(c, o + 5, 12, 6, 2, "#9c5532");
    px(c, o + 3, 7, 10, 2, col); px(c, o + 5, 6, 6, 1, col); px(c, o + 6, 7, 2, 1, "rgba(255,255,255,0.45)");
    if (named) { px(c, o + 7, 10, 2, 1, "#f2d27a"); } // a gold mark: a god's dish
    px(c, o + 6, 2, 1, 2, "rgba(255,255,255,0.5)"); px(c, o + 9, 1, 1, 3, "rgba(255,255,255,0.4)");
    return;
  }
  if (id === "OliveSprig" || id === "OakLeaves" || id === "PineBoughs") { // a cut spray of leaves
    for (let i = 0; i < 9; i++) px(c, o + 3 + i, 13 - i, 1, 1, "#6b4a2b");
    const lf = id === "OliveSprig" ? ["#8a9a6a", "#b0c098"] : id === "OakLeaves" ? ["#4a6a2a", "#6a8a3a"] : ["#2f4a2a", "#4a6a3a"];
    if (id === "PineBoughs") for (let i = 0; i < 8; i++) { px(c, o + 3 + i, 11 - i, 1, 3, lf[i % 2]); px(c, o + 5 + i, 13 - i, 1, 2, lf[(i + 1) % 2]); }
    else for (const [x, y] of [[3, 9], [6, 9], [5, 6], [8, 6], [7, 3], [10, 4]]) { px(c, o + x, y, id === "OakLeaves" ? 3 : 2, 2, lf[0]); px(c, o + x, y, 1, 1, lf[1]); }
    if (id === "OliveSprig") for (const [x, y] of [[9, 8], [5, 4]]) px(c, o + x, y, 1, 1, "#3a3a2a");
    return;
  }
  if (id === "Ard") { for (let i = 0; i < 11; i++) px(c, o + 2 + i, 3 + Math.floor(i * 0.5), 2, 1, "#8a6a42"); px(c, o + 11, 8, 2, 5, "#7a5a34"); px(c, o + 10, 12, 5, 2, "#c88a4a"); px(c, o + 13, 13, 2, 1, "#9a6a32"); px(c, o + 6, 2, 1, 4, "#6a4a2a"); return; }
  if (id === "Mortar") { px(c, o + 3, 8, 10, 5, "#a09888"); px(c, o + 4, 13, 8, 1, "#7a7266"); px(c, o + 4, 8, 8, 2, "#5a5448"); px(c, o + 5, 8, 6, 1, "#6a9a4a"); for (let i = 0; i < 6; i++) px(c, o + 8 + i, 7 - i, 2, 1, "#8a6a42"); return; }
  if (id.startsWith("pharm_")) {
    const col = ASPECTS[id.slice(6) as Aspect]?.color ?? "#c9a35a";
    switch (id) {
      case "pharm_healing": case "pharm_love": // a little lidded pot of salve, or scent
        px(c, o + 4, 6, 8, 8, "#c4703f"); px(c, o + 4, 13, 8, 1, "#9c5532"); px(c, o + 5, 7, 6, 3, col); px(c, o + 6, 7, 2, 1, "rgba(255,255,255,0.5)"); px(c, o + 3, 5, 10, 2, "#9c5532"); px(c, o + 7, 3, 2, 2, "#9c5532"); break;
      case "pharm_sight": // a bound bundle of leaves for burning, smoking
        for (let i = 0; i < 7; i++) px(c, o + 3 + i, 12 - i, 3, 2, i % 2 ? "#4f7a3c" : col); px(c, o + 6, 9, 2, 2, "#c41e1e"); px(c, o + 11, 3, 1, 2, "rgba(255,255,255,0.5)"); px(c, o + 12, 1, 1, 2, "rgba(255,255,255,0.35)"); break;
      case "pharm_warding": // a herb-bag on a red cord
        for (let i = 0; i < 8; i++) { px(c, o + 3 + i, 2 + Math.floor(i / 2), 1, 1, "#c41e1e"); } px(c, o + 5, 6, 7, 7, "#b8a070"); px(c, o + 5, 6, 7, 1, "#8a7450"); px(c, o + 7, 8, 3, 3, col); break;
      default: // a stoppered flask: draughts, and the poison
        px(c, o + 5, 7, 6, 7, col); px(c, o + 6, 4, 4, 3, col); px(c, o + 6, 2, 4, 2, "#8a6a42"); px(c, o + 5, 13, 6, 1, "rgba(0,0,0,0.3)"); px(c, o + 6, 8, 1, 3, "rgba(255,255,255,0.45)");
        if (id === "pharm_venom") { px(c, o + 7, 9, 2, 2, "#2a3a1a"); px(c, o + 8, 11, 1, 1, "#2a3a1a"); }
    }
    return;
  }
  if (FORAGE_ICON[id]) { drawForage(c, o, FORAGE_ICON[id], false); drawForage(c, o, FORAGE_ICON[id], true); return; }
  if (id.startsWith("seed_")) {
    const [a] = CROP_COL[id.slice(5)];
    px(c, o + 4, 4, 8, 10, "#c9b48f"); px(c, o + 5, 3, 6, 2, "#a99878"); px(c, o + 6, 2, 4, 1, "#8a7a5a"); px(c, o + 4, 13, 8, 1, "#a99878");
    px(c, o + 6, 7, 2, 2, a); px(c, o + 9, 9, 2, 2, a); px(c, o + 6, 10, 1, 1, a);
    return;
  }
  if (CROP_COL[id]) { drawCrop(c, o, id, 3); return; }
  const wood = "#8a5f35", bronze = "#c98a3e", bronzeD = "#9c6528";
  switch (id) {
    case "Torch": px(c, o + 7, 5, 2, 10, "#8a5f35"); px(c, o + 6, 4, 4, 2, "#5a3d22"); px(c, o + 6, 1, 4, 3, "#e0703a"); px(c, o + 7, 0, 2, 2, "#f2c14e"); break;
    case "Copper": px(c, o + 3, 5, 10, 8, "#6c675e"); for (const [x, y] of [[4, 6], [8, 8], [10, 6], [6, 10]]) px(c, o + x, y, 2, 2, "#3a9a7a"); break;
    case "GoldDust": px(c, o + 4, 6, 8, 7, "#c9b48f"); px(c, o + 5, 4, 6, 3, "#a99878"); px(c, o + 6, 7, 4, 3, "#f2c14e"); px(c, o + 7, 6, 2, 1, "#ffe08a"); break;
    case "Must": px(c, o + 4, 5, 8, 9, "#c4703f"); px(c, o + 5, 3, 6, 2, "#9c5532"); px(c, o + 5, 6, 6, 3, "#7a2a4a"); px(c, o + 4, 13, 8, 1, "#9c5532"); break;
    case "Wine": px(c, o + 6, 1, 4, 3, "#9c5532"); px(c, o + 5, 4, 6, 8, "#c4703f"); px(c, o + 4, 6, 8, 5, "#c4703f"); px(c, o + 6, 12, 4, 2, "#9c5532"); px(c, o + 5, 7, 6, 2, "#2a1d14"); px(c, o + 6, 7, 1, 1, "#e8c86a"); px(c, o + 9, 7, 1, 1, "#e8c86a"); break;
    case "Cutting": for (let i = 0; i < 11; i++) px(c, o + 4 + i, 13 - i, 1, 1, "#6b4a2b"); px(c, o + 9, 5, 3, 3, "#5e7f34"); px(c, o + 6, 9, 2, 2, "#71953f"); break;
    case "Ivy": for (const [x, y] of [[4, 3], [8, 5], [5, 8], [9, 10], [6, 12]]) { px(c, o + x, y, 3, 3, "#3f6a2a"); px(c, o + x + 1, y, 1, 1, "#5e8a3a"); } for (let i = 0; i < 11; i++) px(c, o + 7 + Math.round(Math.sin(i) * 2), 2 + i, 1, 1, "#4a3a22"); break;
    case "Syrinx": for (let i = 0; i < 6; i++) px(c, o + 3 + i * 2, 3, 2, 10 - i, "#c9b48f"); px(c, o + 3, 8, 12, 1, "#8a6a3a"); break;
    case "bow":
      for (let i = 0; i < 12; i++) { const x = 4 + Math.round(Math.sin((i / 11) * Math.PI) * 4); px(c, o + x, 2 + i, 2, 1, i % 4 === 0 ? "#5a3d22" : "#8a5f35"); }
      px(c, o + 11, 2, 1, 12, "#e8e2d0"); px(c, o + 4, 2, 7, 1, "#6b4a2b"); px(c, o + 4, 13, 7, 1, "#6b4a2b"); break;
    case "Arrow":
      for (let i = 0; i < 10; i++) px(c, o + 3 + i, 12 - i, 1, 1, "#a87443");
      px(c, o + 12, 2, 2, 2, "#8d877b"); px(c, o + 13, 1, 1, 1, "#b8b2a6"); px(c, o + 2, 11, 2, 1, "#e8e2d0"); px(c, o + 3, 13, 1, 2, "#e8e2d0"); break;
    case "Meat": px(c, o + 3, 5, 9, 7, "#b5443b"); px(c, o + 4, 6, 6, 3, "#d0645a"); px(c, o + 11, 8, 3, 2, "#f2ece0"); px(c, o + 13, 7, 2, 4, "#f2ece0"); break;
    case "Hide": px(c, o + 3, 3, 10, 10, "#a47a52"); px(c, o + 1, 4, 2, 3, "#a47a52"); px(c, o + 13, 4, 2, 3, "#a47a52"); px(c, o + 2, 11, 2, 3, "#a47a52"); px(c, o + 12, 11, 2, 3, "#a47a52"); px(c, o + 6, 5, 4, 6, "#c09468"); break;
    case "Fibula": for (let i = 0; i < 9; i++) px(c, o + 3 + i, 11 - Math.round(Math.sin((i / 8) * Math.PI) * 5), 1, 1, "#5a9a7a"); px(c, o + 3, 11, 10, 1, "#7ab89a"); px(c, o + 11, 9, 3, 3, "#4a8a6a"); px(c, o + 2, 10, 2, 2, "#4a8a6a"); break;
    case "Figurine": px(c, o + 6, 5, 4, 9, "#c47a4a"); px(c, o + 7, 2, 2, 3, "#c47a4a"); px(c, o + 3, 3, 3, 2, "#c47a4a"); px(c, o + 10, 3, 3, 2, "#c47a4a"); px(c, o + 7, 7, 2, 1, "#8a4a2a"); px(c, o + 7, 10, 2, 1, "#8a4a2a"); px(c, o + 5, 13, 6, 1, "#a8603a"); break;
    case "Arrowhead": for (let i = 0; i < 6; i++) px(c, o + 8 - Math.floor(i / 1.5), 3 + i, 1 + Math.floor(i * 1.2), 1, i % 2 ? "#8a8070" : "#a09888"); px(c, o + 6, 9, 4, 4, "#8a8070"); px(c, o + 7, 13, 2, 2, "#6b5a45"); break;
    case "OldCoin": px(c, o + 4, 4, 8, 8, "#c8ccd0"); px(c, o + 3, 6, 1, 4, "#c8ccd0"); px(c, o + 12, 6, 1, 4, "#c8ccd0"); px(c, o + 6, 3, 4, 1, "#c8ccd0"); px(c, o + 6, 12, 4, 1, "#a8acb0"); px(c, o + 6, 6, 4, 4, "#9a9ea4"); px(c, o + 7, 7, 1, 1, "#e8ecf0"); px(c, o + 9, 7, 1, 1, "#e8ecf0"); break;
    case "Nest": px(c, o + 2, 8, 12, 5, "#8a6a3a"); px(c, o + 4, 7, 8, 2, "#6b4a2b"); px(c, o + 5, 8, 6, 2, "#4a3420"); for (const [x, y] of [[3, 9], [7, 11], [11, 10], [5, 12], [12, 12]]) px(c, o + x, y, 2, 1, "#b0905a"); break;
    case "Fossil": px(c, o + 3, 5, 10, 7, "#b8b0a0"); for (let i = 0; i < 5; i++) px(c, o + 4 + i * 2, 5, 1, 7, "#9a9282"); px(c, o + 6, 12, 4, 2, "#a8a090"); break;
    case "RockCrystal": for (const [x, y, h] of [[4, 6, 8], [7, 3, 11], [10, 7, 7]]) { px(c, o + x, y, 3, h, "#d8ecf8"); px(c, o + x, y, 1, h, "#ffffff"); px(c, o + x + 2, y + 1, 1, h - 1, "#8ab0c8"); px(c, o + x + 1, y - 1, 1, 1, "#f4fbff"); } px(c, o + 3, 14, 11, 1, "#8ab0c8"); break;
    case "Sulphur": px(c, o + 3, 7, 10, 6, "#d8bc30"); px(c, o + 4, 6, 7, 1, "#e8d040"); px(c, o + 4, 8, 3, 2, "#f8ec80"); px(c, o + 9, 10, 2, 2, "#b89a20"); px(c, o + 3, 12, 10, 1, "#a88a18"); break;
    case "Lead": px(c, o + 3, 6, 10, 7, "#6a7078"); px(c, o + 4, 5, 8, 1, "#8a9098"); px(c, o + 4, 7, 3, 2, "#b0b8c0"); px(c, o + 9, 9, 3, 3, "#5a6068"); px(c, o + 3, 12, 10, 1, "#4a5058"); break;
    case "NativeSilver": for (const [x, y, l] of [[3, 5, 6], [5, 8, 8], [4, 11, 5], [9, 4, 3]]) { px(c, o + x, y, l, 1, "#e8ecf0"); px(c, o + x, y + 1, l, 1, "#9aa0a8"); } px(c, o + 7, 5, 1, 3, "#c8ccd4"); break;
    case "Electrum": px(c, o + 4, 6, 8, 6, "#d8c878"); px(c, o + 5, 5, 6, 1, "#e8d890"); px(c, o + 5, 7, 2, 2, "#f8f0c0"); px(c, o + 4, 11, 8, 1, "#a89850"); px(c, o + 11, 7, 1, 4, "#b8a860"); break;
    case "Marble": px(c, o + 2, 5, 12, 8, "#e8e4d8"); px(c, o + 2, 5, 12, 1, "#f8f6f0"); px(c, o + 2, 12, 12, 1, "#b8b4a8"); px(c, o + 13, 6, 1, 6, "#c8c4b8"); px(c, o + 4, 7, 5, 1, "#c0bcb0"); px(c, o + 7, 8, 1, 2, "#c0bcb0"); px(c, o + 9, 10, 3, 1, "#c0bcb0"); break;
    case "Coral": px(c, o + 7, 8, 2, 7, "#c8382c"); px(c, o + 4, 4, 1, 5, "#d84a3a"); px(c, o + 5, 8, 2, 1, "#d84a3a"); px(c, o + 10, 3, 1, 6, "#d84a3a"); px(c, o + 9, 8, 1, 1, "#d84a3a"); px(c, o + 7, 2, 1, 6, "#e86a58"); px(c, o + 3, 3, 1, 1, "#f08a78"); px(c, o + 11, 2, 1, 1, "#f08a78"); break;
    case "Salt": px(c, o + 3, 8, 10, 5, "#8a6440"); px(c, o + 2, 7, 12, 1, "#a8804e"); px(c, o + 4, 5, 8, 3, "#f4f2ea"); px(c, o + 5, 4, 6, 1, "#ffffff"); px(c, o + 6, 6, 1, 1, "#d8d4c8"); break;
    case "BlackMirror": px(c, o + 4, 1, 8, 10, "#6b4a2b"); px(c, o + 3, 2, 10, 8, "#6b4a2b"); px(c, o + 5, 2, 6, 8, "#1a1820"); px(c, o + 4, 3, 8, 6, "#1a1820"); px(c, o + 6, 3, 2, 2, "#5a5a70"); px(c, o + 7, 11, 2, 4, "#6b4a2b"); break;
    case "SeerCrystal": px(c, o + 4, 3, 8, 8, "#b0412f"); px(c, o + 5, 2, 6, 10, "#b0412f"); px(c, o + 5, 4, 6, 6, "#d8ecf8"); px(c, o + 6, 3, 4, 8, "#d8ecf8"); px(c, o + 6, 4, 2, 2, "#ffffff"); px(c, o + 9, 8, 1, 2, "#8ab0c8"); px(c, o + 7, 12, 2, 3, "#8a5a2a"); break;
    case "LeadShot": for (const [x, y] of [[3, 6], [8, 4], [6, 10], [11, 9]]) { px(c, o + x, y, 3, 2, "#6a7078"); px(c, o + x + 1, y - 1, 1, 1, "#6a7078"); px(c, o + x, y, 1, 1, "#a8b0b8"); px(c, o + x + 1, y + 2, 1, 1, "#4a5058"); } break;
    case "OliveStake": case "HardStake": for (let i = 0; i < 12; i++) px(c, o + 2 + i, 13 - i, 2, 2, "#8a7650"); px(c, o + 13, 1, 2, 2, id === "HardStake" ? "#2a1d14" : "#c8b88a"); if (id === "HardStake") px(c, o + 11, 3, 2, 2, "#4a3424"); break;
    // the second and third years' keepsakes (threadkit.ts)
    case "ErosFletching": px(c, o + 4, 3, 3, 9, "#ffd040"); px(c, o + 7, 4, 3, 7, "#f0c030"); px(c, o + 6, 2, 2, 12, "#a8844e"); px(c, o + 5, 4, 1, 1, "#fff0a0"); break;
    case "AdonisAnemone": px(c, o + 7, 8, 1, 6, "#4a7a3a"); px(c, o + 4, 3, 8, 6, "#c02030"); px(c, o + 5, 2, 6, 8, "#c02030"); px(c, o + 7, 5, 2, 2, "#1a1a20"); px(c, o + 5, 3, 2, 1, "#e05060"); break;
    case "BearRibbon": for (let i = 0; i < 12; i++) px(c, o + 2 + i, 7 + Math.round(Math.sin(i * 0.8) * 2), 1, 3, "#e8a020"); px(c, o + 12, 3, 2, 3, "#e8a020"); px(c, o + 3, 11, 2, 3, "#e8a020"); break;
    case "PanReed": for (let i = 0; i < 4; i++) px(c, o + 4 + i * 2, 3 + i, 2, 11 - i, i % 2 ? "#b8a060" : "#c8b070"); px(c, o + 4, 9, 8, 1, "#7a5a30"); break;
    case "KoreNarcissus": px(c, o + 7, 8, 1, 6, "#4a7a3a"); for (const [x, y] of [[3, 3], [8, 2], [5, 6], [10, 5]]) { px(c, o + x, y, 3, 3, "#f4f0e4"); px(c, o + x + 1, y + 1, 1, 1, "#e8b030"); } break;
    case "FirstSeed": px(c, o + 4, 5, 8, 8, "#a8844e"); px(c, o + 5, 4, 6, 1, "#a8844e"); px(c, o + 6, 2, 4, 2, "#7a5a30"); px(c, o + 6, 7, 1, 1, "#e0c060"); px(c, o + 9, 9, 1, 1, "#e0c060"); px(c, o + 7, 11, 1, 1, "#e0c060"); break;
    case "SkyIronRing": px(c, o + 4, 4, 8, 8, "#2a2a34"); px(c, o + 6, 6, 4, 4, "rgba(0,0,0,0)"); c.clearRect(o + 6, 6, 4, 4); px(c, o + 5, 4, 2, 1, "#6a6a80"); break;
    case "FennelStalk": for (let i = 0; i < 11; i++) px(c, o + 3 + i, 13 - i, 2, 1, "#7a9a4a"); px(c, o + 12, 2, 2, 2, "#e86020"); px(c, o + 13, 1, 1, 1, "#ffd040"); break;
    case "BridleRing": px(c, o + 4, 4, 8, 8, "#4a8a6a"); c.clearRect(o + 6, 6, 4, 4); px(c, o + 2, 7, 3, 2, "#6a4a2a"); px(c, o + 11, 7, 3, 2, "#6a4a2a"); break;
    case "SealWhisker": for (let i = 0; i < 12; i++) px(c, o + 2 + i, 10 - Math.round(Math.sin(i * 0.3) * 4), 1, 1, "#e8e4d8"); px(c, o + 2, 10, 2, 2, "#8a8a90"); break;
    case "HearthEmber": px(c, o + 4, 7, 8, 6, "#3a2a20"); px(c, o + 5, 6, 6, 1, "#5a3a24"); px(c, o + 6, 8, 4, 3, "#e86020"); px(c, o + 7, 9, 2, 1, "#ffd040"); break;
    case "LooseCord": for (let i = 0; i < 12; i++) px(c, o + 2 + i, 6 + (i % 3), 1, 2, "#c02030"); px(c, o + 2, 10, 1, 3, "#c02030"); px(c, o + 13, 4, 1, 3, "#c02030"); break;
    case "VeilPin": for (let i = 0; i < 10; i++) px(c, o + 3 + i, 12 - i, 1, 1, "#c8a040"); px(c, o + 11, 1, 4, 4, "#2a7a8a"); px(c, o + 12, 2, 2, 2, "#e0c040"); px(c, o + 12, 3, 1, 1, "#1a3a6a"); break;
    case "OliveCutting": px(c, o + 5, 3, 6, 10, "#6a7a4a"); px(c, o + 6, 2, 4, 12, "#6a7a4a"); px(c, o + 7, 3, 1, 10, "#a8b48a"); px(c, o + 8, 13, 1, 2, "#5a4a36"); break;
    case "SerpentRing": px(c, o + 4, 4, 8, 8, "#b0803a"); c.clearRect(o + 6, 6, 4, 4); px(c, o + 10, 4, 3, 2, "#c89040"); px(c, o + 12, 4, 1, 1, "#2a1a0a"); break;
    case "ChousJug": px(c, o + 4, 5, 8, 8, "#c86a3a"); px(c, o + 5, 3, 5, 2, "#c86a3a"); px(c, o + 6, 2, 3, 1, "#1a1a1a"); px(c, o + 5, 8, 6, 2, "#1a1a1a"); px(c, o + 7, 8, 1, 1, "#6a9a4a"); px(c, o + 12, 6, 1, 4, "#a8542a"); break;
    case "CharonObol": px(c, o + 4, 5, 8, 7, "#a8a8a0"); px(c, o + 5, 4, 6, 9, "#a8a8a0"); px(c, o + 6, 6, 4, 4, "#7a7a74"); px(c, o + 7, 7, 1, 1, "#d8d8d0"); break;
    case "HecateKey": px(c, o + 2, 3, 4, 4, "#b0803a"); c.clearRect(o + 3, 4, 2, 2); for (let i = 0; i < 8; i++) px(c, o + 5 + i, 6 + i, 1, 1, "#b0803a"); px(c, o + 11, 12, 3, 1, "#b0803a"); px(c, o + 12, 10, 1, 2, "#b0803a"); break;
    case "HeraldRibbon": px(c, o + 7, 2, 2, 12, "#c8a040"); px(c, o + 4, 3, 8, 2, "#f0f0e8"); px(c, o + 3, 5, 2, 5, "#f0f0e8"); px(c, o + 11, 5, 2, 6, "#f0f0e8"); break;
    case "TwinStars": for (const ox of [2, 9]) { px(c, o + ox + 1, 4, 3, 5, "#c8a040"); px(c, o + ox, 5, 5, 3, "#c8a040"); px(c, o + ox + 2, 5, 1, 1, "#fff0a0"); } px(c, o + 3, 10, 10, 1, "#7a5430"); break;
    case "HorsehairCrest": px(c, o + 3, 4, 10, 4, "#b02a2a"); px(c, o + 2, 6, 3, 6, "#b02a2a"); px(c, o + 4, 8, 8, 2, "#6a4a2a"); px(c, o + 5, 4, 6, 1, "#d85050"); break;
    case "LaurelLeaf": px(c, o + 5, 3, 6, 10, "#e0b030"); px(c, o + 6, 2, 4, 12, "#e0b030"); px(c, o + 7, 3, 1, 10, "#fff0a0"); px(c, o + 8, 13, 1, 2, "#c89020"); break;
    case "AxeBlade": px(c, o + 3, 4, 10, 8, "#b0803a"); px(c, o + 4, 3, 8, 1, "#c89040"); px(c, o + 3, 12, 10, 1, "#e0b060"); px(c, o + 6, 6, 4, 3, "#8a5a20"); break;
    case "KtesiosJar": px(c, o + 4, 5, 8, 8, "#a8642a"); px(c, o + 5, 3, 6, 2, "#a8642a"); px(c, o + 5, 2, 6, 1, "#f0ece0"); px(c, o + 2, 6, 2, 3, "#8a4a1a"); px(c, o + 12, 6, 2, 3, "#8a4a1a"); px(c, o + 5, 8, 6, 1, "#6a3a14"); break;
    case "Kestos": for (let i = 0; i < 12; i++) px(c, o + 2 + i, 8 + Math.round(Math.sin(i * 0.9) * 3), 1, 2, i % 4 === 0 ? "#e8c060" : "#c0283a"); px(c, o + 12, 3, 2, 2, "#e8c060"); break;
    case "HindHair": for (let i = 0; i < 11; i++) px(c, o + 3 + i, 13 - i, 1, 1, i % 3 ? "#f2d060" : "#fff0a0"); px(c, o + 5, 12, 1, 1, "#c8a030"); px(c, o + 9, 7, 1, 1, "#c8a030"); break;
    case "SmithTongs": for (let i = 0; i < 9; i++) { px(c, o + 3 + i, 3 + i, 1, 1, "#c08a40"); px(c, o + 12 - i, 3 + i, 1, 1, "#a87430"); } px(c, o + 7, 7, 2, 2, "#5a3a1a"); px(c, o + 2, 2, 2, 2, "#e0b060"); px(c, o + 12, 2, 2, 2, "#e0b060"); break;
    case "TritonShell": px(c, o + 4, 5, 8, 7, "#e8d4b0"); px(c, o + 6, 3, 4, 2, "#e8d4b0"); px(c, o + 11, 9, 3, 3, "#e8d4b0"); px(c, o + 5, 7, 6, 1, "#c09a70"); px(c, o + 5, 10, 6, 1, "#c09a70"); px(c, o + 7, 4, 2, 1, "#f8ecd8"); px(c, o + 12, 10, 1, 1, "#d87a6a"); break;
    case "Pomegranate": px(c, o + 4, 5, 8, 8, "#b02a2a"); px(c, o + 3, 7, 10, 4, "#b02a2a"); px(c, o + 5, 6, 3, 2, "#d85050"); px(c, o + 7, 3, 2, 2, "#8a2020"); px(c, o + 6, 2, 1, 1, "#d8a040"); px(c, o + 9, 2, 1, 1, "#d8a040"); px(c, o + 5, 13, 6, 1, "#7a1a1a"); break;
    case "BronzeOwl": px(c, o + 5, 4, 6, 9, "#b0803a"); px(c, o + 4, 6, 8, 6, "#b0803a"); px(c, o + 5, 3, 2, 2, "#b0803a"); px(c, o + 9, 3, 2, 2, "#b0803a"); px(c, o + 6, 6, 1, 1, "#2a1a0a"); px(c, o + 9, 6, 1, 1, "#2a1a0a"); px(c, o + 7, 8, 2, 1, "#e0b060"); px(c, o + 5, 13, 6, 1, "#7a5420"); break;
    case "Plectrum": px(c, o + 5, 4, 6, 6, "#d8c8a0"); px(c, o + 6, 10, 4, 2, "#d8c8a0"); px(c, o + 7, 12, 2, 1, "#d8c8a0"); px(c, o + 6, 5, 2, 2, "#f4ecd4"); px(c, o + 7, 2, 2, 2, "#c8a040"); break;
    case "Kantharos": px(c, o + 3, 4, 5, 5, "#3a3a44"); px(c, o + 4, 5, 3, 3, "#1a1a20"); px(c, o + 8, 6, 6, 1, "#4a4a56"); px(c, o + 11, 7, 1, 3, "#4a4a56"); px(c, o + 13, 7, 1, 2, "#4a4a56"); px(c, o + 3, 4, 1, 1, "#8a8aa0"); break;
    case "SandalStrap": px(c, o + 2, 9, 11, 2, "#8a5a2a"); px(c, o + 3, 8, 1, 1, "#a87040"); px(c, o + 9, 4, 4, 2, "#f0f0e8"); px(c, o + 10, 3, 4, 1, "#f0f0e8"); px(c, o + 8, 6, 3, 2, "#e0e0d8"); px(c, o + 7, 8, 1, 1, "#c8a040"); break;
    case "AresSpearhead": for (let i = 0; i < 8; i++) px(c, o + 7 - Math.floor(Math.min(i, 7 - i) / 2), 2 + i, 2 + Math.min(i, 7 - i), 1, i < 2 ? "#e0b060" : "#b0803a"); px(c, o + 7, 10, 2, 4, "#7a5420"); px(c, o + 7, 4, 1, 4, "#e8c070"); break;
    case "ZeusFeather": for (let i = 0; i < 11; i++) { px(c, o + 3 + i, 13 - i, 1, 1, "#e8dcc0"); px(c, o + 4 + i, 13 - i, 2, 1, i > 6 ? "#5a3a1a" : "#7a5430"); px(c, o + 2 + i, 12 - i, 1, 1, i > 6 ? "#4a2a10" : "#6a4420"); } px(c, o + 12, 2, 2, 1, "#f4ecd8"); break;
    case "Tripod": px(c, o + 3, 3, 10, 4, "#b0803a"); px(c, o + 4, 7, 8, 1, "#8a5a20"); px(c, o + 4, 8, 1, 6, "#8a5a20"); px(c, o + 11, 8, 1, 6, "#8a5a20"); px(c, o + 7, 8, 2, 6, "#8a5a20"); px(c, o + 4, 1, 2, 2, "#b0803a"); px(c, o + 10, 1, 2, 2, "#b0803a"); px(c, o + 4, 3, 8, 1, "#e0b060"); break;
    case "EleusisEar": px(c, o + 7, 6, 1, 9, "#a8904a"); for (let y = 2; y < 9; y += 2) { px(c, o + 5, y, 2, 2, "#e0c060"); px(c, o + 8, y + 1, 2, 2, "#e0c060"); } px(c, o + 7, 1, 1, 2, "#e0c060"); break;
    case "TortoiseShell": px(c, o + 3, 6, 10, 7, "#6a5a32"); px(c, o + 4, 5, 8, 1, "#6a5a32"); px(c, o + 2, 9, 12, 4, "#5a4a28"); px(c, o + 2, 13, 12, 1, "#3a2e1a");
      for (const [x, y] of [[5, 7], [9, 7], [4, 10], [7, 10], [10, 10]]) px(c, o + x, y, 2, 2, "#a8904a"); px(c, o + 7, 6, 2, 1, "#a8904a"); break;
    case "PeacockFeather": for (let i = 0; i < 11; i++) { px(c, o + 3 + i, 14 - i, 1, 1, "#c8b890"); if (i > 2 && i < 9) { px(c, o + 2 + i, 12 - i, 1, 1, "#3a8a5a"); px(c, o + 4 + i, 14 - i, 1, 1, "#3a8a5a"); } }
      px(c, o + 10, 1, 4, 4, "#2a7a4a"); px(c, o + 11, 2, 2, 2, "#2a5aa8"); px(c, o + 11, 2, 1, 1, "#1a2a5a"); px(c, o + 13, 1, 1, 1, "#c8a040"); break;
    case "DrakonTeeth": for (const [x, h] of [[3, 9], [6, 11], [9, 10], [12, 8]]) { px(c, o + x, 14 - h, 2, h - 2, "#f0ead8"); px(c, o + x + 1, 12 - Math.floor(h / 3), 1, 3, "#c8c0a8"); px(c, o + x, 14 - h, 1, 1, "#fffcf0"); } px(c, o + 2, 13, 12, 1, "#8a6a4a"); break;
    case "ShadeRing": for (const [x, y] of [[6, 5], [7, 4], [8, 4], [9, 5], [10, 6], [10, 7], [9, 8], [8, 9], [7, 9], [6, 8], [5, 7], [5, 6]]) px(c, o + x, y + 1, 1, 1, "#9aa0a8"); px(c, o + 7, 3, 2, 2, "#c8d0d8"); px(c, o + 7, 2, 2, 1, "#e8f0f8"); break;
    case "ShadeBones": px(c, o + 2, 11, 12, 3, "#7a6a52"); px(c, o + 3, 6, 9, 2, "#e8e0cc"); px(c, o + 2, 5, 2, 4, "#f0ead8"); px(c, o + 11, 5, 2, 4, "#f0ead8"); px(c, o + 5, 9, 7, 1, "#d8d0bc"); px(c, o + 4, 8, 2, 3, "#e8e0cc"); px(c, o + 10, 8, 2, 3, "#e8e0cc"); break;
    case "CurseTablet": px(c, o + 3, 3, 10, 11, "#7a8088"); px(c, o + 3, 3, 10, 1, "#9aa0a8"); for (const y of [5, 7, 9, 11]) px(c, o + 4, y, 6 + (y % 3), 1, "#4a5058"); px(c, o + 11, 2, 1, 6, "#4a3a2a"); px(c, o + 10, 2, 3, 1, "#4a3a2a"); break;
    case "CoralAmulet": for (let i = 0; i < 9; i++) px(c, o + 3 + i, 2 + Math.abs(4 - i), 1, 1, "#c9b48f"); px(c, o + 7, 7, 2, 6, "#c8382c"); px(c, o + 5, 9, 2, 1, "#d84a3a"); px(c, o + 9, 8, 1, 3, "#d84a3a"); px(c, o + 7, 7, 1, 2, "#e86a58"); break;
    case "Obsidian": px(c, o + 5, 3, 3, 10, "#1e1a24"); px(c, o + 8, 5, 3, 7, "#2a2632"); px(c, o + 6, 4, 1, 6, "#5a5468"); px(c, o + 9, 6, 1, 3, "#6a6478"); break;
    case "Pearl": px(c, o + 5, 5, 6, 6, "#e8e4dc"); px(c, o + 4, 6, 1, 4, "#cfc8bc"); px(c, o + 11, 6, 1, 4, "#cfc8bc"); px(c, o + 5, 11, 6, 1, "#b8b0a4"); px(c, o + 6, 6, 2, 2, "#ffffff"); break;
    case "Moly": px(c, o + 7, 3, 2, 8, "#5a8a3a"); px(c, o + 4, 5, 3, 2, "#6a9a4a"); px(c, o + 9, 6, 3, 2, "#6a9a4a"); px(c, o + 6, 1, 4, 3, "#f4f2ea"); px(c, o + 7, 2, 2, 1, "#e8d870"); px(c, o + 6, 11, 4, 4, "#1e1a18"); px(c, o + 5, 13, 1, 2, "#1e1a18"); px(c, o + 10, 13, 1, 2, "#1e1a18"); break;
    case "Clew": px(c, o + 4, 5, 8, 7, "#b8282a"); px(c, o + 5, 4, 6, 1, "#c83a3a"); px(c, o + 5, 12, 6, 1, "#8a1a1c"); px(c, o + 5, 6, 6, 1, "#e05a50"); px(c, o + 5, 9, 6, 1, "#e05a50"); px(c, o + 12, 10, 3, 1, "#b8282a"); px(c, o + 14, 11, 1, 3, "#b8282a"); break;
    case "Labrys": px(c, o + 7, 2, 2, 12, "#8a6a2a"); px(c, o + 2, 4, 5, 6, "#e8c050"); px(c, o + 9, 4, 5, 6, "#e8c050"); px(c, o + 3, 5, 3, 4, "#f8e080"); px(c, o + 10, 5, 3, 4, "#f8e080"); px(c, o + 2, 9, 5, 1, "#b89030"); px(c, o + 9, 9, 5, 1, "#b89030"); break;
    case "Amber": px(c, o + 5, 5, 6, 6, "#d8902a"); px(c, o + 4, 6, 1, 4, "#c07a1a"); px(c, o + 11, 6, 1, 4, "#c07a1a"); px(c, o + 6, 6, 2, 2, "#f8c860"); break;
    case "OwlFeather": for (let i = 0; i < 10; i++) { px(c, o + 4 + i, 13 - i, 1, 1, "#7a7068"); px(c, o + 3 + i, 11 - i, 2, 2, i % 3 ? "#b8aca0" : "#8a7e72"); } break;
    case "Thunderstone": px(c, o + 4, 5, 8, 7, "#2e2c30"); px(c, o + 3, 7, 1, 3, "#2e2c30"); px(c, o + 6, 4, 4, 1, "#3e3c40"); px(c, o + 6, 6, 2, 1, "#8a8a9a"); px(c, o + 9, 8, 1, 2, "#6a6a7a"); px(c, o + 12, 3, 1, 3, "#f2e070"); px(c, o + 11, 5, 1, 2, "#f2e070"); break;
    case "HeliadTear": px(c, o + 6, 3, 4, 2, "#f0b040"); px(c, o + 5, 5, 6, 6, "#f0a830"); px(c, o + 6, 11, 4, 1, "#d88820"); px(c, o + 7, 6, 2, 3, "#fff0a0"); px(c, o + 7, 2, 2, 1, "#f8d070"); break;
    case "SailBoat": px(c, o + 1, 11, 14, 3, "#2e2620"); px(c, o, 10, 16, 1, "#5a4630"); px(c, o + 14, 8, 2, 3, "#2e2620"); px(c, o, 9, 1, 2, "#2e2620"); px(c, o + 7, 1, 1, 10, "#8a6038"); px(c, o + 3, 2, 10, 1, "#6b4a2b"); px(c, o + 4, 3, 8, 6, "#e8dcc0"); px(c, o + 4, 5, 8, 1, "#c8b898"); px(c, o + 13, 11, 1, 1, "#e8e0d0"); px(c, o + 1, 14, 14, 1, "#3f7fa0"); break;
    case "Boat": px(c, o + 1, 6, 14, 5, "#7a5a33"); px(c, o, 5, 16, 2, "#9c7445"); px(c, o + 2, 7, 12, 2, "#4a3220"); px(c, o + 3, 2, 1, 5, "#c4a070"); px(c, o + 1, 12, 14, 1, "#3f7fa0"); break;
    case "Beehive": px(c, o + 3, 12, 10, 2, "#9a948a"); px(c, o + 4, 5, 8, 7, "#d9b25e"); px(c, o + 5, 3, 6, 2, "#d9b25e"); px(c, o + 7, 2, 2, 1, "#d9b25e"); for (const y of [5, 7, 9]) px(c, o + 4, y, 8, 1, "#b38f48"); px(c, o + 7, 10, 2, 2, "#3a2c22"); break;
    case "SwarmBasket": px(c, o + 4, 4, 8, 1, "#8a6a3a"); px(c, o + 3, 5, 10, 8, "#d4b06a"); for (const y of [6, 8, 10, 12]) px(c, o + 3, y, 10, 1, "#a98448"); px(c, o + 2, 13, 12, 1, "#7a5a30"); px(c, o + 6, 3, 4, 1, "#a98448"); px(c, o + 7, 2, 2, 1, "#8a6a3a"); break;
    case "BeeSwarm": px(c, o + 3, 9, 10, 5, "#a0784a"); px(c, o + 4, 10, 8, 3, "#8a6440"); px(c, o + 5, 4, 6, 6, "#2e2214"); px(c, o + 6, 3, 4, 1, "#3a2c1a"); px(c, o + 6, 5, 1, 1, "#f2c14e"); px(c, o + 9, 7, 1, 1, "#f2c14e"); px(c, o + 3, 3, 1, 1, "#f2c14e"); px(c, o + 12, 5, 1, 1, "#f2c14e"); break;
    case "Gate": px(c, o + 2, 3, 2, 11, "#6a4a2a"); px(c, o + 12, 3, 2, 11, "#6a4a2a"); for (const y of [5, 8, 11]) px(c, o + 4, y, 8, 2, "#9a7444"); break;
    case "FeedTrough": px(c, o + 2, 7, 12, 5, "#8a6436"); px(c, o + 3, 5, 10, 3, "#c8b060"); px(c, o + 3, 12, 2, 2, "#5a3e22"); px(c, o + 11, 12, 2, 2, "#5a3e22"); break;
    case "WaterTrough": px(c, o + 2, 6, 12, 6, "#9a948a"); px(c, o + 3, 7, 10, 2, "#3e6e8a"); px(c, o + 4, 7, 4, 1, "#7aaecc"); break;
    case "Palisade": for (const x of [2, 6, 10]) { px(c, o + x, 3, 3, 11, "#8a6436"); px(c, o + x + 1, 2, 1, 1, "#8a6436"); px(c, o + x, 3, 1, 11, "#a87c48"); } px(c, o + 1, 7, 14, 1, "#5a3e22"); break;
    case "StoneWall": for (const [x, y, w] of [[1, 4, 6], [8, 4, 7], [1, 8, 4], [6, 8, 9], [1, 12, 7], [9, 12, 6]] as [number, number, number][]) { px(c, o + x, y, w, 3, "#9a948a"); px(c, o + x, y, w, 1, "#bdb5a3"); } break;
    case "TownGate": px(c, o + 1, 2, 14, 13, "#6a4a2a"); px(c, o + 3, 4, 4, 11, "#8a6436"); px(c, o + 9, 4, 4, 11, "#8a6436"); px(c, o + 3, 8, 10, 1, "#c8a050"); px(c, o + 7, 4, 2, 11, "#4a3020"); break;
    case "Watchtower": px(c, o + 3, 2, 10, 4, "#8a6436"); px(c, o + 2, 1, 12, 1, "#c8a64a"); px(c, o + 4, 6, 2, 8, "#6a4a2a"); px(c, o + 10, 6, 2, 8, "#6a4a2a"); px(c, o + 5, 9, 6, 1, "#6a4a2a"); px(c, o + 2, 13, 12, 2, "#9a948a"); break;
    case "WeaponRack": px(c, o + 1, 4, 14, 2, "#8a6436"); px(c, o + 1, 11, 14, 2, "#8a6436"); for (const x of [3, 7, 11]) { px(c, o + x, 1, 1, 13, "#7a5a33"); px(c, o + x - 1, 1, 3, 2, "#b0b4b8"); } px(c, o + 12, 6, 3, 4, "#c8a050"); break;
    case "MarketStall": px(c, o + 1, 3, 14, 4, "#b0412f"); for (let x = 1; x < 15; x += 4) px(c, o + x, 3, 2, 4, "#ece4d2"); px(c, o + 2, 7, 1, 7, "#6a4a2a"); px(c, o + 13, 7, 1, 7, "#6a4a2a"); px(c, o + 2, 10, 12, 2, "#9a7444"); px(c, o + 4, 8, 3, 2, "#b8683e"); px(c, o + 9, 8, 3, 2, "#e8c050"); break;
    case "FountainHouse": px(c, o + 1, 3, 14, 2, "#c8604a"); px(c, o + 2, 5, 12, 7, "#d8d0bc"); px(c, o + 3, 6, 2, 6, "#ece6d6"); px(c, o + 11, 6, 2, 6, "#ece6d6"); px(c, o + 6, 7, 4, 4, "#3e6e8a"); px(c, o + 7, 7, 1, 3, "#aed8ec"); px(c, o + 1, 12, 14, 2, "#9a948a"); break;
    case "Stoa": px(c, o, 3, 16, 2, "#c8604a"); px(c, o, 5, 16, 1, "#ece6d6"); for (let x = 1; x < 16; x += 3) px(c, o + x, 6, 2, 7, "#ece6d6"); px(c, o, 13, 16, 2, "#bdb5a3"); break;
    case "Temple": px(c, o + 2, 3, 12, 1, "#ece6d6"); px(c, o + 4, 2, 8, 1, "#ece6d6"); px(c, o + 6, 1, 4, 1, "#ece6d6"); px(c, o + 1, 4, 14, 2, "#d8d0bc"); for (let x = 2; x < 15; x += 3) px(c, o + x, 6, 2, 7, "#f4f0e6"); px(c, o + 1, 13, 14, 2, "#bdb5a3"); break;
    case "Paving": for (const [x, y, w, h] of [[1, 2, 6, 5], [8, 1, 7, 6], [1, 8, 4, 6], [6, 8, 9, 6]] as [number, number, number, number][]) { px(c, o + x, y, w, h, "#9a948a"); px(c, o + x, y, w, 1, "#bdb5a3"); } break;
    case "Bench": px(c, o + 1, 6, 14, 2, "#9a7444"); px(c, o + 1, 6, 14, 1, "#b88c58"); px(c, o + 2, 8, 2, 5, "#8a8478"); px(c, o + 12, 8, 2, 5, "#8a8478"); break;
    case "FlowerBed": px(c, o + 1, 8, 14, 5, "#6a4a2a"); px(c, o + 1, 12, 14, 1, "#8a8478"); for (const [x, col] of [[2, "#e85f7a"], [5, "#f2c14e"], [8, "#ece8de"], [11, "#d83a3a"], [13, "#e8a0c0"]] as [number, string][]) { px(c, o + x, 5, 1, 4, "#4a8a3a"); px(c, o + x, 4, 2, 2, col); } break;
    case "Herm": px(c, o + 6, 2, 4, 4, "#d8d0bc"); px(c, o + 6, 5, 4, 2, "#a8987a"); px(c, o + 6, 7, 4, 7, "#d8d0bc"); px(c, o + 4, 13, 8, 2, "#9a948a"); break;
    case "Granary": px(c, o + 2, 12, 12, 2, "#8a8478"); px(c, o + 3, 6, 10, 6, "#b88a5a"); px(c, o + 4, 4, 8, 2, "#b88a5a"); px(c, o + 5, 2, 6, 2, "#c8a64a"); px(c, o + 6, 1, 4, 1, "#c8a64a"); px(c, o + 7, 8, 2, 3, "#2a1e14"); break;
    case "Altar": px(c, o + 2, 7, 12, 7, "#bdb5a3"); px(c, o + 1, 5, 14, 2, "#d8d0bc"); px(c, o + 2, 13, 12, 1, "#8a8478"); px(c, o + 6, 2, 4, 3, "#e8742e"); px(c, o + 7, 1, 2, 2, "#f6d860"); break;
    case "Hut": px(c, o + 3, 8, 10, 6, "#c9a46a"); px(c, o + 3, 13, 10, 1, "#8a8478"); for (let i = 0; i < 3; i++) px(c, o + 2 + i * 2, 7 - i * 2, 12 - i * 4, 2, i % 2 ? "#b8963c" : "#c8a64a"); px(c, o + 7, 10, 3, 4, "#2a1e14"); break;
    case "HorseBarn": px(c, o + 2, 8, 12, 6, "#8a6436"); for (let i = 0; i < 3; i++) px(c, o + 1 + i * 2, 7 - i * 2, 14 - i * 4, 2, "#c8a64a"); px(c, o + 6, 10, 4, 4, "#2a1e14"); break;
    case "HermesHerm": px(c, o + 6, 1, 4, 4, "#f2eee4"); px(c, o + 6, 4, 4, 2, "#d8d2c4"); px(c, o + 5, 6, 6, 1, "#4a8a3a"); px(c, o + 6, 7, 4, 7, "#ece8de"); px(c, o + 5, 14, 6, 2, "#c8c2b4"); break;
    case "Sundial": disc(c, o + 8, 8, 6, 4, "#d8d2c2"); px(c, o + 4, 11, 8, 3, "#8d877b"); px(c, o + 7, 2, 2, 7, "#1a1418"); px(c, o + 7, 2, 1, 5, "#4a4450"); pline(c, o + 8, 8, o + 3, 6, "#6a6458"); break;
    case "Campfire": for (const [x, y] of [[1, 12], [5, 13], [10, 13], [13, 11], [2, 9], [13, 8]] as [number, number][]) px(c, o + x, y, 3, 2, "#8a8780"); px(c, o + 6, 4, 5, 7, "#e0702a"); px(c, o + 7, 2, 3, 5, "#f2a03a"); px(c, o + 8, 6, 1, 3, "#fff3c0"); break;
    case "Press": px(c, o + 1, 10, 14, 5, "#a49e91"); px(c, o + 3, 11, 10, 2, "#7f7a70"); px(c, o + 2, 2, 2, 9, "#6b4a2b"); px(c, o, 4, 16, 2, "#8a5f35"); px(c, o + 6, 6, 4, 4, "#5e4026"); break;
    case "HolyForge": px(c, o + 1, 7, 14, 8, "#bdb5a3"); px(c, o + 3, 8, 10, 3, "#e8742e"); px(c, o + 6, 8, 4, 2, "#f6d860"); px(c, o + 3, 8, 10, 1, "#c8a050"); px(c, o + 1, 4, 2, 3, "#d8d0bc"); px(c, o + 13, 4, 2, 3, "#d8d0bc"); px(c, o + 6, 1, 1, 6, "#6b6a64"); px(c, o + 9, 1, 1, 6, "#6b6a64"); break;
    case "Forge": px(c, o + 2, 7, 10, 8, "#a8653a"); px(c, o + 4, 9, 6, 3, "#d9732e"); px(c, o + 6, 9, 2, 2, "#f2c14e"); px(c, o + 5, 1, 3, 6, "#8a8780"); px(c, o + 11, 10, 4, 4, "#a47a52"); break;
    case "Olives": for (const [x, y] of [[4, 6], [8, 4], [10, 8], [6, 10], [11, 12]]) { px(c, o + x, y, 3, 3, "#3a3442"); px(c, o + x, y, 1, 1, "#7a7488"); } px(c, o + 6, 2, 5, 1, "#6f8a4a"); px(c, o + 3, 3, 4, 2, "#7a9a52"); break;
    case "OliveOil": px(c, o + 6, 1, 4, 2, "#8a5f35"); px(c, o + 5, 3, 6, 2, "#c4703f"); px(c, o + 4, 5, 8, 8, "#c4703f"); px(c, o + 5, 7, 6, 4, "#b8b04a"); px(c, o + 6, 13, 4, 2, "#a8653a"); px(c, o + 6, 8, 1, 1, "#e8e08a"); break;
    case "Parcel": px(c, o + 2, 5, 12, 9, "#c9b48f"); px(c, o + 2, 5, 12, 2, "#e0d0a8"); px(c, o + 7, 5, 2, 9, "#8a5a2c"); px(c, o + 2, 9, 12, 1, "#8a5a2c"); px(c, o + 6, 3, 4, 2, "#8a5a2c"); break;
    case "spear": for (let i = 0; i < 11; i++) px(c, o + 2 + i, 13 - i, 1, 1, "#9c7445"); px(c, o + 12, 1, 3, 3, "#c98a55"); px(c, o + 14, 0, 2, 2, "#e8c48a"); px(c, o + 1, 13, 2, 2, "#c98a55"); break;
    case "sword": for (let i = 0; i < 8; i++) px(c, o + 6 + i, 9 - i, 2, 2, "#d8c890"); px(c, o + 7, 6, 1, 1, "#f4ecc8"); px(c, o + 3, 9, 5, 2, "#8a5a2c"); px(c, o + 5, 7, 2, 6, "#8a5a2c"); px(c, o + 2, 12, 3, 3, "#5e4026"); px(c, o + 1, 14, 2, 2, "#c98a55"); break;
    case "Workbench": px(c, o + 1, 5, 14, 3, "#9c7445"); px(c, o + 1, 5, 14, 1, "#b88d58"); px(c, o + 2, 8, 2, 6, "#5e4026"); px(c, o + 12, 8, 2, 6, "#5e4026"); px(c, o + 4, 3, 4, 2, "#8a8780"); break;
    case "Kiln": px(c, o + 3, 6, 10, 9, "#b0703f"); px(c, o + 5, 3, 6, 3, "#b0703f"); px(c, o + 7, 1, 2, 2, "#6b5a4e"); px(c, o + 6, 10, 4, 4, "#2a1d14"); px(c, o + 7, 12, 2, 2, "#f2c14e"); px(c, o + 2, 14, 12, 1, "#8a8780"); break;
    case "Loom": px(c, o + 2, 1, 2, 14, "#6b4a2b"); px(c, o + 12, 1, 2, 14, "#6b4a2b"); px(c, o + 2, 1, 12, 2, "#8a5f35"); for (let x = 5; x <= 11; x += 2) px(c, o + x, 3, 1, 9, "#e9e1cf"); px(c, o + 4, 3, 8, 4, "#c4703f"); for (let x = 4; x <= 11; x += 2) px(c, o + x, 12, 2, 2, "#a8653a"); break;
    case "Shelves": px(c, o + 2, 1, 2, 14, "#6b4a2b"); px(c, o + 12, 1, 2, 14, "#6b4a2b"); for (const y of [1, 6, 10, 14]) px(c, o + 2, y, 12, 1, "#b88d58"); px(c, o + 5, 3, 2, 3, "#c4703f"); px(c, o + 9, 7, 3, 3, "#c9b48f"); px(c, o + 5, 11, 3, 3, "#a8653a"); break;
    case "Strongbox": px(c, o + 1, 5, 14, 9, "#6a3a24"); px(c, o + 1, 4, 14, 3, "#8a4e30"); px(c, o + 1, 7, 14, 1, "#c89a48"); px(c, o + 3, 4, 1, 10, "#c89a48"); px(c, o + 12, 4, 1, 10, "#c89a48"); px(c, o + 6, 8, 4, 4, "#e0b860"); px(c, o + 7, 9, 2, 2, "#5a3a1a"); break;
    case "Chest": px(c, o + 1, 5, 14, 9, "#7a5a33"); px(c, o + 1, 4, 14, 3, "#9c7445"); px(c, o + 1, 7, 14, 1, "#5e4026"); px(c, o + 7, 6, 2, 3, "#c98a55"); break;
    case "Fence": for (const x of [2, 7, 12]) px(c, o + x, 3, 2, 11, "#6b4a2b"); px(c, o + 1, 6, 14, 2, "#9c7445"); px(c, o + 1, 10, 14, 2, "#9c7445"); break;
    case "Snare": px(c, o + 3, 3, 1, 11, "#6b4a2b"); px(c, o + 3, 3, 8, 1, "#7a5a33"); px(c, o + 7, 6, 6, 6, "#c9b48f"); c.clearRect(o + 8, 7, 4, 4); break;
    case "Amphora": px(c, o + 6, 1, 4, 3, "#a8653a"); px(c, o + 4, 3, 2, 4, "#a8653a"); px(c, o + 10, 3, 2, 4, "#a8653a"); px(c, o + 5, 4, 6, 8, "#c4703f"); px(c, o + 6, 12, 4, 2, "#a8653a"); px(c, o + 7, 14, 2, 1, "#8a4a2a"); px(c, o + 5, 7, 6, 1, "#2a1d14"); break;
    case "WineAmphora": px(c, o + 6, 0, 4, 2, "#2a1d14"); px(c, o + 6, 2, 4, 2, "#a8653a"); px(c, o + 4, 3, 2, 4, "#a8653a"); px(c, o + 10, 3, 2, 4, "#a8653a"); px(c, o + 5, 4, 6, 8, "#c4703f"); px(c, o + 6, 12, 4, 2, "#a8653a"); px(c, o + 5, 7, 6, 2, "#6b2a3a"); px(c, o + 7, 8, 2, 1, "#e8c86a"); break;
    case "Lamp": px(c, o + 2, 9, 12, 4, "#c4703f"); px(c, o + 3, 8, 8, 1, "#a8653a"); px(c, o + 12, 8, 3, 2, "#a8653a"); px(c, o + 6, 9, 3, 1, "#2a1d14"); px(c, o + 13, 5, 2, 3, "#f2c14e"); px(c, o + 13, 4, 1, 1, "#fff3c0"); break;
    case "RedCloth": case "YellowCloth": case "SaffronCloth": case "BlueCloth": case "GreenCloth": case "PurpleCloth": {
      const d = DYES[DYE_IDS.find((k) => DYES[k].cloth === id)!], col = d.col;
      px(c, o + 2, 4, 12, 9, col); px(c, o + 2, 4, 12, 2, "rgba(255,255,255,0.22)"); px(c, o + 2, 9, 12, 1, "rgba(0,0,0,0.18)"); px(c, o + 12, 6, 2, 7, "rgba(0,0,0,0.22)");
      break;
    }
    case "DyeVat": px(c, o + 2, 13, 12, 2, "#8a8780"); px(c, o + 3, 6, 10, 7, "#b0703f"); px(c, o + 2, 5, 12, 2, "#c4804f"); px(c, o + 4, 6, 8, 1, "#6a2a5e"); px(c, o + 6, 13, 4, 1, "#d9732e"); break;
    case "Cloth": px(c, o + 2, 4, 12, 9, "#e9e1cf"); px(c, o + 2, 4, 12, 2, "#f7f0e0"); px(c, o + 2, 9, 12, 1, "#d8c8a4"); px(c, o + 12, 6, 2, 7, "#cfc2a2"); break;
    case "Cloak": px(c, o + 4, 2, 8, 3, "#7a3b2e"); px(c, o + 3, 5, 10, 9, "#8f4a36"); px(c, o + 2, 9, 2, 5, "#7a3b2e"); px(c, o + 12, 9, 2, 5, "#7a3b2e"); px(c, o + 7, 3, 2, 2, "#d9b25e"); break;
    case "Garland": for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; px(c, o + 7 + Math.round(Math.cos(a) * 5), 7 + Math.round(Math.sin(a) * 5), 2, 2, ["#e8c86a", "#c94c4c", "#e9e1cf", "#9a7ad0"][i % 4]); } px(c, o + 7, 2, 2, 1, "#5e9f5a"); break;
    case "EagleFeather": px(c, o + 3, 12, 1, 3, "#c8b890"); for (const [x, y] of [[4, 4], [8, 2]]) { px(c, o + x, y, 3, 9, "#5a3a20"); px(c, o + x + 1, y, 1, 10, "#e8dcc0"); px(c, o + x, y, 3, 2, "#f0ece0"); } break;
    case "FoxFur": px(c, o + 2, 5, 11, 6, "#c8602a"); px(c, o + 3, 4, 9, 1, "#d87a3a"); px(c, o + 12, 7, 3, 3, "#c8602a"); px(c, o + 14, 8, 1, 2, "#f0e8d8"); px(c, o + 1, 6, 2, 2, "#c8602a"); px(c, o + 4, 10, 6, 1, "#f0e8d8"); px(c, o + 1, 5, 1, 1, "#2a1a10"); break;
    case "PegasusFeather": px(c, o + 7, 1, 2, 13, "#d8d4c8"); px(c, o + 4, 2, 3, 10, "#ffffff"); px(c, o + 9, 3, 3, 8, "#f4f4ff"); px(c, o + 3, 4, 1, 6, "#e8ecf8"); px(c, o + 12, 5, 1, 4, "#e8ecf8"); px(c, o + 7, 14, 2, 2, "#b8b0a0"); px(c, o + 5, 1, 2, 1, "#f8e8a0"); break;
    case "ChimaeraGland": px(c, o + 4, 5, 8, 7, "#a83a18"); px(c, o + 5, 4, 6, 1, "#c84a20"); px(c, o + 6, 6, 4, 3, "#f08020"); px(c, o + 7, 7, 2, 1, "#fff0a0"); px(c, o + 3, 7, 1, 3, "#7a2a10"); px(c, o + 7, 2, 1, 2, "#a0a0a0"); px(c, o + 9, 1, 1, 2, "#8a8a8a"); break;
    case "PhoenixFeather": px(c, o + 7, 1, 2, 14, "#8a1810"); px(c, o + 4, 2, 3, 10, "#c8281c"); px(c, o + 9, 3, 3, 9, "#e86818"); px(c, o + 4, 2, 3, 3, "#f0b020"); px(c, o + 9, 3, 3, 3, "#f0b020"); px(c, o + 5, 1, 1, 2, "#fff0a0"); px(c, o + 10, 2, 1, 2, "#fff0a0"); px(c, o + 7, 13, 1, 2, "#5a2010"); break;
    case "GryphonFeather": px(c, o + 7, 1, 2, 14, "#5a3a1a"); px(c, o + 4, 2, 3, 10, "#8a5a2a"); px(c, o + 9, 3, 3, 9, "#7a4a22"); for (const y of [3, 6, 9]) { px(c, o + 4, y, 3, 1, "#e8c050"); px(c, o + 9, y + 1, 3, 1, "#e8c050"); } px(c, o + 6, 1, 1, 1, "#f0d878"); break;
    case "BasiliskCrest": px(c, o + 3, 9, 10, 3, "#6a7a4a"); px(c, o + 4, 10, 8, 1, "#4a5a32"); for (const x of [4, 7, 10]) { px(c, o + x, 5, 2, 4, "#e8e0c0"); px(c, o + x, 4, 2, 1, "#f8f0d8"); } px(c, o + 7, 3, 2, 1, "#f8f0d8"); px(c, o + 3, 12, 10, 1, "rgba(0,0,0,0.25)"); break;
    case "StymphalianFeather": px(c, o + 7, 1, 2, 13, "#a87028"); px(c, o + 5, 2, 2, 9, "#e8c060"); px(c, o + 9, 3, 2, 8, "#c8903a"); px(c, o + 4, 4, 1, 5, "#f0d080"); px(c, o + 7, 14, 2, 1, "#6a4a1a"); break;
    case "HydraBlood": px(c, o + 5, 2, 6, 2, "#8a6a4a"); px(c, o + 4, 4, 8, 9, "#5a6a5a"); px(c, o + 5, 6, 6, 6, "#3a1a2a"); px(c, o + 6, 7, 2, 2, "#6a2a4a"); px(c, o + 4, 13, 8, 1, "#3a4a3a"); px(c, o + 6, 1, 4, 1, "#c8a878"); break;
    case "Frankincense": for (const [x, y] of [[3, 8], [7, 6], [10, 9], [6, 10]]) { px(c, o + x, y, 3, 3, "#e8d8a0"); px(c, o + x, y, 1, 1, "#fff4c8"); px(c, o + x + 2, y + 2, 1, 1, "#c8b070"); } px(c, o + 6, 2, 1, 3, "rgba(220,220,220,0.6)"); break;
    case "Myrrh": for (const [x, y] of [[3, 8], [7, 6], [10, 9], [6, 10]]) { px(c, o + x, y, 3, 3, "#a85a28"); px(c, o + x, y, 1, 1, "#d88a48"); px(c, o + x + 2, y + 2, 1, 1, "#6a3010"); } break;
    case "GoldCup": px(c, o + 4, 4, 8, 6, "#d8a830"); px(c, o + 5, 4, 6, 1, "#f8e070"); px(c, o + 5, 10, 6, 1, "#b88820"); px(c, o + 7, 11, 2, 2, "#b88820"); px(c, o + 5, 13, 6, 1, "#d8a830"); px(c, o + 2, 5, 2, 3, "#d8a830"); px(c, o + 12, 5, 2, 3, "#d8a830"); px(c, o + 2, 3, 2, 2, "#f0f0e8"); px(c, o + 12, 3, 2, 2, "#f0f0e8"); break;
    case "GiantClaw": px(c, o + 3, 6, 6, 7, "#c84a2a"); px(c, o + 4, 7, 4, 1, "#e8704a"); px(c, o + 9, 3, 4, 5, "#c84a2a"); px(c, o + 9, 9, 3, 3, "#c84a2a"); px(c, o + 10, 4, 2, 1, "#e8704a"); px(c, o + 12, 8, 1, 1, "#3a1a10"); px(c, o + 2, 12, 3, 2, "#8a2a18"); break;
    case "GiantSting": px(c, o + 3, 10, 5, 4, "#4a3a30"); px(c, o + 4, 10, 3, 1, "#7a6a58"); px(c, o + 7, 6, 3, 5, "#4a3a30"); px(c, o + 9, 3, 3, 4, "#3a2a22"); px(c, o + 11, 2, 2, 2, "#c8b890"); px(c, o + 12, 1, 1, 1, "#e8e0c8"); px(c, o + 4, 11, 2, 2, "#8aa040"); break;
    case "GoldenFleece": px(c, o + 2, 3, 12, 9, "#d8a830"); px(c, o + 3, 3, 10, 1, "#f8e070"); px(c, o + 1, 5, 2, 5, "#d8a830"); px(c, o + 13, 5, 2, 5, "#d8a830"); for (const x of [4, 7, 10]) { px(c, o + x, 5, 1, 1, "#f8e070"); px(c, o + x + 1, 8, 1, 1, "#f8e070"); } px(c, o + 3, 12, 3, 3, "#c89020"); px(c, o + 10, 12, 3, 3, "#c89020"); break;
    case "GoldenApple": px(c, o + 4, 5, 8, 8, "#e8b830"); px(c, o + 3, 6, 10, 6, "#e8b830"); px(c, o + 5, 5, 2, 2, "#fff0a0"); px(c, o + 10, 10, 2, 2, "#b88820"); px(c, o + 7, 2, 1, 3, "#6a4a2a"); px(c, o + 8, 2, 3, 2, "#4a8a34"); break;
    case "NemeanPelt": px(c, o + 2, 4, 12, 9, "#e0b04a"); px(c, o + 1, 5, 2, 3, "#e0b04a"); px(c, o + 13, 5, 2, 3, "#e0b04a"); px(c, o + 1, 11, 3, 3, "#e0b04a"); px(c, o + 12, 11, 3, 3, "#e0b04a"); px(c, o + 4, 0, 8, 6, "#6a3a14"); px(c, o + 5, 2, 6, 4, "#e0b04a"); px(c, o + 6, 3, 1, 1, "#1a1008"); px(c, o + 9, 3, 1, 1, "#1a1008"); px(c, o + 3, 6, 10, 1, "#f0d070"); break;
    case "Krotala": px(c, o + 3, 3, 4, 9, "#c8903a"); px(c, o + 9, 3, 4, 9, "#c8903a"); px(c, o + 4, 4, 2, 7, "#e8c060"); px(c, o + 10, 4, 2, 7, "#e8c060"); px(c, o + 4, 12, 2, 3, "#6a4a2a"); px(c, o + 10, 12, 2, 3, "#6a4a2a"); px(c, o + 7, 1, 2, 1, "#f4e8a0"); break;
    case "GraiaiEye": px(c, o + 3, 5, 10, 6, "#f4f0e8"); px(c, o + 2, 7, 1, 2, "#f4f0e8"); px(c, o + 13, 7, 1, 2, "#f4f0e8"); px(c, o + 6, 5, 4, 6, "#3a6a9a"); px(c, o + 7, 6, 2, 4, "#101820"); px(c, o + 6, 5, 1, 1, "#ffffff"); px(c, o + 3, 11, 10, 1, "#c8a8a0"); break;
    case "LionPelt": px(c, o + 2, 4, 12, 9, "#c8964a"); px(c, o + 1, 5, 2, 3, "#c8964a"); px(c, o + 13, 5, 2, 3, "#c8964a"); px(c, o + 1, 11, 3, 3, "#c8964a"); px(c, o + 12, 11, 3, 3, "#c8964a"); px(c, o + 5, 1, 6, 5, "#7a4a22"); px(c, o + 6, 3, 4, 3, "#c8964a"); px(c, o + 7, 4, 1, 1, "#1a1008"); px(c, o + 9, 4, 1, 1, "#1a1008"); break;
    case "Antler": px(c, o + 4, 13, 2, 2, "#c9b48f"); for (let i = 0; i < 10; i++) px(c, o + 5 + Math.floor(i / 3), 12 - i, 1, 1, "#d8c8a0"); px(c, o + 8, 6, 4, 1, "#d8c8a0"); px(c, o + 11, 4, 1, 2, "#d8c8a0"); px(c, o + 6, 8, 1, 1, "#d8c8a0"); px(c, o + 3, 7, 3, 1, "#d8c8a0"); break;
    case "Crook": for (let y = 5; y < 16; y++) px(c, o + 6 + (y < 10 ? 0 : y < 13 ? -1 : -2), y, 2, 1, y % 4 === 0 ? "#6e5232" : "#8a6a40");
      for (const [x, y] of [[6, 4], [6, 3], [7, 2], [8, 1], [9, 1], [10, 2], [11, 3], [11, 4], [11, 5], [10, 6]]) px(c, o + x, y, 1, 1, "#8a6a40");
      px(c, o + 7, 3, 1, 1, "#b08a58"); px(c, o + 9, 2, 1, 1, "#b08a58"); break;
    case "Figs": for (const [x, y] of [[4, 8], [9, 7], [6, 11]] as [number, number][]) { px(c, o + x, y, 4, 4, "#6a3a5a"); px(c, o + x + 1, y - 1, 2, 1, "#6a3a5a"); px(c, o + x + 1, y + 1, 1, 1, "#9a6a8a"); px(c, o + x + 2, y - 2, 1, 1, "#5a6a2a"); } break;
    case "Dates": for (const [x, y] of [[3, 9], [6, 7], [9, 9], [12, 7], [7, 11], [10, 12]] as [number, number][]) { px(c, o + x, y, 2, 3, "#8a4a22"); px(c, o + x, y, 1, 1, "#c87a3a"); } px(c, o + 7, 3, 1, 4, "#c8a050"); px(c, o + 4, 6, 8, 1, "#c8a050"); break;
    case "GorgonHead": px(c, o + 3, 6, 10, 9, "#8a6a4a"); px(c, o + 4, 5, 8, 2, "#a8845a"); px(c, o + 7, 4, 2, 2, "#6a4a2a"); for (const [x, y] of [[4, 2], [7, 1], [10, 2], [12, 4], [2, 4]] as [number, number][]) { px(c, o + x, y, 1, 3, "#3a6a2a"); px(c, o + x, y, 1, 1, "#6a9a4a"); } break;
    case "SnakeSkin": for (let i = 0; i < 6; i++) { const x = 2 + i * 2, y = 10 - (i % 2 ? 2 : 0) - Math.floor(i / 2); px(c, o + x, y, 3, 2, "#a8946a"); px(c, o + x + 1, y, 1, 1, "#4a3a28"); } px(c, o + 13, 4, 2, 2, "#a8946a"); break;
    case "Horn": for (let i = 0; i < 9; i++) { const a = i * 0.62; px(c, o + 8 + Math.round(Math.cos(a) * (5 - i * 0.35)), 8 + Math.round(Math.sin(a) * (5 - i * 0.35)), 2, 2, i < 5 ? "#c8b48a" : "#a8946a"); } px(c, o + 12, 6, 2, 3, "#d8c8a0"); break;
    case "Wool": px(c, o + 3, 6, 10, 7, "#ece4d0"); px(c, o + 2, 8, 12, 4, "#ece4d0"); for (const [x, y] of [[4, 7], [8, 6], [11, 9], [5, 10], [8, 11]]) px(c, o + x, y, 2, 1, "#cfc6b0"); px(c, o + 4, 13, 8, 1, "#b8ae98"); break;
    case "Tusk": for (let i = 0; i < 9; i++) px(c, o + 3 + i, 12 - Math.round(Math.sin((i / 8) * Math.PI) * 7), 2, 2, "#f2ece0"); px(c, o + 3, 12, 2, 2, "#c9b48f"); break;
    case "Feather": for (let i = 0; i < 10; i++) { px(c, o + 4 + i, 13 - i, 1, 1, "#6b5a45"); px(c, o + 3 + i, 11 - i, 2, 2, i < 8 ? "#8a7a62" : "#a99878"); } break;
    case "hoe": for (let i = 0; i < 11; i++) px(c, o + 3 + i, 13 - i, 2, 2, wood); px(c, o + 10, 1, 5, 3, bronze); px(c, o + 12, 4, 3, 2, bronzeD); break;
    case "jar":
      px(c, o + 5, 1, 6, 2, "#9c5532"); px(c, o + 6, 3, 4, 2, "#b5643b"); px(c, o + 3, 5, 10, 9, "#c4703f"); px(c, o + 4, 14, 8, 1, "#9c5532");
      px(c, o + 3, 8, 10, 1, "#2a1d14"); px(c, o + 1, 6, 2, 4, "#9c5532"); px(c, o + 13, 6, 2, 4, "#9c5532"); break;
    case "sickle":
      px(c, o + 3, 10, 2, 5, wood); px(c, o + 4, 9, 2, 2, wood);
      px(c, o + 5, 3, 2, 7, bronze); px(c, o + 6, 2, 5, 2, bronze); px(c, o + 10, 3, 3, 2, bronze); px(c, o + 12, 5, 2, 3, bronzeD); break;
    case "axe": for (let i = 0; i < 11; i++) px(c, o + 3 + i, 14 - i, 2, 2, wood); px(c, o + 8, 1, 6, 7, bronze); px(c, o + 7, 2, 2, 5, bronzeD); break;
    case "mattock": for (let i = 0; i < 11; i++) px(c, o + 3 + i, 14 - i, 2, 2, wood); px(c, o + 5, 2, 10, 3, "#8d877b"); px(c, o + 4, 4, 2, 4, "#6c675e"); px(c, o + 14, 4, 2, 2, "#6c675e"); break;
    case "Wood": px(c, o + 1, 6, 14, 5, "#8a5f35"); px(c, o + 2, 7, 12, 1, "#a87443"); px(c, o + 13, 6, 3, 5, "#c9a06a"); px(c, o + 3, 10, 12, 4, "#7a5230"); px(c, o + 14, 10, 2, 4, "#c9a06a"); break;
    case "Stone": px(c, o + 3, 5, 10, 8, "#9c968a"); px(c, o + 4, 4, 7, 2, "#b5afa2"); px(c, o + 3, 12, 10, 2, "#7f7a70"); break;
    case "Fiber": for (let i = 0; i < 5; i++) px(c, o + 3 + i * 2, 2 + (i % 2), 1, 12, "#9aa04a"); px(c, o + 3, 8, 10, 2, "#c4a35a"); break;
    case "Flowers": px(c, o + 7, 6, 1, 9, "#5e7f34"); px(c, o + 5, 3, 2, 2, "#e85f7a"); px(c, o + 9, 4, 2, 2, "#f2c14e"); px(c, o + 6, 7, 2, 2, "#e8e2f0"); break;
    case "Grapes": for (const [x, y] of [[4, 4], [8, 4], [6, 7], [10, 7], [8, 10], [6, 11]]) { px(c, o + x, y, 3, 3, "#5a2d5e"); px(c, o + x, y, 1, 1, "#8a5a8e"); } px(c, o + 8, 1, 1, 3, "#6b4a2b"); px(c, o + 9, 2, 3, 2, "#5e7f34"); break;
    case "Milk": px(c, o + 3, 6, 10, 7, "#b5643b"); px(c, o + 2, 5, 12, 2, "#c4703f"); px(c, o + 3, 5, 10, 2, "#f4efe4"); px(c, o + 4, 13, 8, 1, "#9c5532"); break;
    case "Honey": px(c, o + 4, 4, 8, 10, "#c4703f"); px(c, o + 5, 2, 6, 2, "#9c5532"); px(c, o + 5, 6, 6, 6, "#e0a530"); px(c, o + 6, 7, 2, 2, "#f6cf5a"); break;
    case "Wax": px(c, o + 2, 5, 12, 8, "#e6c74a"); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) px(c, o + 3 + i * 4 + (j % 2) * 2, 6 + j * 3, 2, 2, "#c9a530"); break;
  }
}

function drawPerson(c: Ctx, o: number, look: { tunic: string; hair: string; skin: string; beard?: boolean; veil?: string }) {
  px(c, o + 5, 13, 6, 2, "rgba(0,0,0,0.25)");
  px(c, o + 5, 6, 6, 7, look.tunic); px(c, o + 5, 9, 6, 1, "#3a2c22");
  px(c, o + 6, 1, 4, 5, look.skin); px(c, o + 6, 1, 4, 2, look.hair);
  px(c, o + 7, 3, 1, 1, "#2a1d14"); px(c, o + 8, 3, 1, 1, "#2a1d14");
  if (look.beard) px(c, o + 6, 5, 4, 2, look.hair);
  if (look.veil) { px(c, o + 5, 0, 6, 2, look.veil); px(c, o + 5, 2, 1, 6, look.veil); px(c, o + 10, 2, 1, 6, look.veil); }
  px(c, o + 6, 13, 1, 2, "#6b4a2b"); px(c, o + 9, 13, 1, 2, "#6b4a2b");
}

function drawStranger(c: Ctx, o: number, look: string) {
  const base = { tunic: "#8a7a62", hair: "#5a4632", skin: "#c98e62" };
  switch (look) {
    case "beggar":
      drawPerson(c, o, { tunic: "#7a7468", hair: "#c8c8c0", skin: "#b88a62" });
      px(c, o + 4, 4, 8, 9, "#6a645a"); px(c, o + 5, 0, 6, 3, "#6a645a"); px(c, o + 12, 3, 1, 12, "#6b4a2b"); break;
    case "traveler":
      drawPerson(c, o, base); px(c, o + 3, 0, 10, 2, "#8a6a3a"); px(c, o + 6, -1, 4, 2, "#7a5a2a"); px(c, o + 4, 5, 8, 6, "#9a7a4a"); break;
    case "shepherd":
      drawPerson(c, o, { tunic: "#c9b48f", hair: "#3a2c22", skin: "#c98e62" }); px(c, o + 12, 2, 1, 13, "#6b4a2b"); px(c, o + 12, 1, 3, 1, "#6b4a2b"); px(c, o + 14, 2, 1, 2, "#6b4a2b"); break;
    case "tiresias": // old, white-bearded, eyes closed, a cornel-wood staff
      drawPerson(c, o, { tunic: "#d8d0bc", hair: "#ecebe4", skin: "#c99a72", beard: true });
      px(c, o + 6, 5, 4, 3, "#ecebe4"); px(c, o + 7, 3, 2, 1, "#a8785a"); px(c, o + 4, 6, 1, 7, "#bfb6a0");
      px(c, o + 12, 1, 1, 14, "#7a4a2a"); px(c, o + 11, 1, 2, 1, "#9a6a3a"); break;
    case "potter":
      drawPerson(c, o, { tunic: "#a07a62", hair: "#2a1d14", skin: "#a8744a", beard: true }); px(c, o + 1, 4, 4, 7, "#c4703f"); px(c, o + 2, 3, 2, 1, "#9c5532"); break;
    case "bard":
      drawPerson(c, o, { tunic: "#e8e2d0", hair: "#c98e2a", skin: "#d8a878" }); px(c, o + 10, 7, 4, 4, "#8a6a3a"); px(c, o + 10, 4, 1, 4, "#c9b48f"); px(c, o + 13, 4, 1, 4, "#c9b48f"); px(c, o + 10, 4, 4, 1, "#c9b48f"); break;
  }
}

/** The player's sprite, in the colors chosen at creation. Redrawn whenever a life begins or is loaded. */
/** Poses in each facing's run of frames: frame = facing * POSES + pose. */
export const POSES = 7;
export const POSE = { stand: 0, walk1: 1, walk2: 2, raise: 3, strike: 4, lookA: 5, lookB: 6 } as const;

/**
 * The player in 4 facings (down, left, right, up) x 7 poses: standing, two walking steps,
 * raising and striking with a tool, and a hand over the brow looking one way, then the other.
 */
export function makePlayerTexture(scene: Phaser.Scene, look: { tunic: string; hair: string; skin: string; build?: "a" | "b" }, worn?: Worn, crown?: string[], dyed?: Record<string, string>, stage: StageLook = "adult") { makeFigureTexture(scene, "player", look, { stage, ...(worn ? { gear: worn } : {}), ...(crown?.length ? { crown } : {}), ...(dyed ? { dyed } : {}) }); }
/** Hair gone grey with age: the color drawn most of the way to ash. */
export function greyHair(hex: string) { const c = Phaser.Display.Color.HexStringToColor(hex), m = (v: number, g: number) => Math.round(v + (g - v) * 0.7); return Phaser.Display.Color.RGBToString(m(c.red, 206), m(c.green, 204), m(c.blue, 196)); }

export interface FigureExtras { beard?: boolean; long?: boolean; veil?: string;
  /** The body's build (Dec 17): "a" (broad shoulders, a knee-length chiton, short hair) or "b" (narrower shoulders, the garment to the ankle, long hair). */ build?: "a" | "b";
  /** A traveler's broad-brimmed hat (petasos), in this color. */ hat?: string;
  /** Something carried upright: a walking staff, a spear, a club, a bow, a sling (its cord hanging from the hand) or a sword. */ pole?: "staff" | "spear" | "club" | "bow" | "sling" | "sword";
  /** A bundle on the back, in this color. */ pack?: string;
  /** What they wear (gear.ts): drawn over the figure. */ gear?: Worn;
  /** A crown of leaves (Wreaths and Crowns): its colors, leaf first, then any flowers. */ crown?: string[];
  /** Clothes dyed at the dye vat: item id → color. */ dyed?: Record<string, string>;
  /** The build of their age (Life Stage): an adult's broad shoulders; a youth a head shorter in the body; a child shorter still; an elder grey and stooped. Unset: the plain figure. */ stage?: StageLook;
  /** (Dec 29) Dressed as the Cretans dress: a man bare-chested in a short kilt, a gold belt pulled tight at a narrow waist, long locks; a woman in a tiered, flounced skirt and a short-sleeved bodice, a gold fillet in her curls. */ minoan?: "m" | "f" }
/** Any walking person: the player, villagers, the folk of the wild huts. Same 28 frames as the player. */
/**
 * How people's eyes are drawn (Dec 17, George to choose): 0 the old two dark pixels side by side under the hair; 1 two
 * eyes wide-set; 2 wide-set with a strip of forehead (the hair a row higher, facing you); 3 wide-set a row lower, under
 * a brow of skin; 4 wide-set with a mouth; 5 eyes two pixels tall.
 */
export let EYE_STYLE = 2; // (George chose the forehead, Dec 17)
export function setEyeStyle(n: number) { EYE_STYLE = n; }
function beaconPile(c: CanvasRenderingContext2D) {
  px(c, 1, 28, 18, 2, "rgba(0,0,0,0.22)");
  for (const [x, y, w] of [[2, 25, 16], [3, 22, 14], [5, 19, 10]]) { px(c, x, y, w, 3, "#6a4a2a"); px(c, x + 1, y, w - 2, 1, "#8a6a40"); }
  px(c, 4, 26, 1, 2, "#3a2a1a"); px(c, 10, 23, 1, 2, "#3a2a1a"); px(c, 14, 26, 1, 2, "#3a2a1a");
}
function beaconFire(c: CanvasRenderingContext2D, f: number) {
  const tops = f ? [[5, 10], [8, 4], [11, 7], [14, 11]] : [[5, 8], [8, 6], [11, 3], [14, 9]];
  for (const [x, top] of tops) { px(c, x - 1, top + 4, 4, 20 - top - 4, "#c83a1a"); px(c, x, top + 2, 2, 20 - top - 2, "#f08a2a"); px(c, x, top + 7, 2, 12 - top, "#ffd860"); }
  px(c, 6, 16, 8, 3, "#ffd860"); px(c, 8, 15, 4, 1, "#fff0b0");
}
export function makeFigureTexture(scene: Phaser.Scene, key: string, look: { tunic: string; hair: string; skin: string; build?: "a" | "b" }, ex: FigureExtras = {}) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const BB = (ex.build ?? look.build) === "b"; // build B
  if (BB && !ex.long && !ex.veil && !ex.beard) ex = { ...ex, long: true };
  if (ex.stage === "elder") look = { ...look, hair: greyHair(look.hair) };
  const belt = look.tunic === "#b0412f" ? "#e9e1cf" : "#b0412f";
  const eye = "#2a1d14", tool = "#7a5a33", toolHead = "#9c968a";
  const gw = (slot: keyof Worn) => { const id = ex.gear?.[slot]; return id ? WEAR[id] : undefined; };
  const gBack = gw("back"), gCloak = gBack?.look.kind === "pack" ? undefined : gBack; if (gBack?.look.kind === "pack" && !ex.pack) ex = { ...ex, pack: gBack.look.col! };
  const gBody = gw("body"), gArmor = gw("armor"), gShield = gw("shield"), gHead = gw("head"), gLegs = gw("legs"), gFeet = gw("feet");
  const dyeOf = (slot: keyof Worn) => { const id = ex.gear?.[slot]; return id ? ex.dyed?.[id] : undefined; };
  const bodyDye = dyeOf("body"), cloakDye = gCloak ? dyeOf("back") : undefined;
  // Legs: bare, or in greaves, boots, sandals.
  const leg = gLegs ? gLegs.look.col! : gFeet?.look.kind === "boots" ? gFeet.look.col! : "#6b4a2b";
  const foot = gFeet?.look.kind === "boots" ? gFeet.look.col! : gFeet?.look.kind === "sandals" ? "#4a3220" : leg;
  if (gHead?.look.kind === "petasos" && !ex.hat) ex = { ...ex, hat: gHead.look.col };
  const player = canvasTex(scene, key, 16 * 4 * POSES, 16, (c) => {
    for (let f = 0; f < 4; f++) for (let pose = 0; pose < POSES; pose++) {
      const o = (f * POSES + pose) * 16;
      // Left is drawn as right, mirrored.
      const mir = f === 1, side = f === 1 || f === 2;
      const p = (x: number, y: number, w: number, h: number, col: string) => px(c, o + (mir ? 16 - x - w : x), y, w, h, col);
      const walk = pose === 1 ? 1 : pose === 2 ? -1 : 0;
      p(5, 13, 6, 2, "rgba(0,0,0,0.25)");
      // Legs.
      const L2 = (x: number, h: number) => { p(x, 13, 1, h, leg); if (h === 2) p(x, 14, 1, 1, foot); };
      if (!side) { L2(6, walk === -1 ? 1 : 2); L2(9, walk === 1 ? 1 : 2); }
      else if (walk === 1) { L2(9, 2); L2(6, 2); }
      else if (walk === -1) { L2(7, 2); L2(8, 1); }
      else { L2(7, 2); L2(8, 2); }
      // A cloak hangs behind (seen from the back, it covers you).
      if (gCloak && f === 3) { const ck = gCloak.look; p(4, 5, 8, 9, cloakDye ?? ck.col!); p(5, 12, 6, 1, "rgba(0,0,0,0.18)"); if (ck.kind === "lion") { p(4, 13, 2, 1, ck.col!); p(10, 13, 2, 1, ck.col!); } }
      else if (gCloak && side) p(3, 6, 2, 7, cloakDye ?? gCloak.look.col!);
      // Body: the garment, then armor over it.
      const bk = gBody?.look.kind ?? "chiton", bcol = bodyDye ?? (bk === "chiton" ? look.tunic : gBody!.look.col!);
      if (bk === "peplos" || bk === "robes") { p(5, 6, 6, 8, bcol); p(5, 8, 6, 1, "rgba(255,255,255,0.18)"); if (bk === "robes") p(5, 13, 6, 1, gBody!.look.col2!); }
      else if (bk === "exomis") { p(5, 6, 6, 6, bcol); if (!side && f !== 3) p(9, 6, 2, 1, look.skin); else if (side) p(7, 6, 2, 1, look.skin); }
      else p(5, 6, 6, BB ? 8 : 7, bcol); // (build B: the chiton to the ankle)
      if (ex.stage === "adult" && !side && !BB) { p(4, 6, 1, 1, bcol); p(11, 6, 1, 1, bcol); } // a grown body's broad shoulders (build A)
      if (gArmor) {
        const ak = gArmor.look.kind, a1 = gArmor.look.col!, a2 = gArmor.look.col2!;
        p(5, 6, 6, 4, a1);
        if (ak === "scale") for (let yy = 6; yy < 10; yy++) for (let xx = 5 + (yy % 2); xx < 11; xx += 2) p(xx, yy, 1, 1, a2);
        if (ak === "bronze") { p(f === 3 ? 5 : 6, 7, 1, 2, "#f0d890"); if (f === 0) { p(7, 7, 1, 1, a2); p(8, 7, 1, 1, a2); p(7, 8, 2, 1, a2); } }
        if (ak === "armor" && a2 === "#b0412f") { p(5, 6, 6, 1, a2); for (let xx = 5; xx < 11; xx += 2) p(xx, 10, 1, 2, a1); } // a linothorax: shoulder-pieces, and its skirt of strips
        if (ak === "armor" && a2 !== "#b0412f" && !side) p(f === 3 ? 6 : 9, 6, 1, 3, a2); // the jerkin's lacing
      }
      p(5, 9, 6, 1, gArmor?.look.kind === "bronze" ? gArmor.look.col2! : belt);
      if (ex.minoan) { // (Dec 29) the Cretan dress, over the plain body
        const clr = (x: number, y: number, w: number, h: number) => c.clearRect(o + (mir ? 16 - x - w : x), y, w, h);
        clr(5, 6, 6, 7);
        if (ex.minoan === "m") {
          p(5, 6, 6, 3, look.skin); p(6, 9, 4, 1, "#e8c040"); // bare chest, broad above a narrow gold-belted waist
          p(5, 10, 6, 3, look.tunic); if (!side && f !== 3) p(7, 10, 2, 3, "#f0e8d8"); else if (side) p(8, 10, 2, 2, "#f0e8d8"); // the kilt and its front flap
          p(5, 12, 6, 1, "rgba(0,0,0,0.2)");
        } else {
          p(5, 6, 6, 3, look.tunic); if (!side && f !== 3) p(7, 6, 2, 2, look.skin); p(6, 9, 4, 1, "#e8c040"); // the bodice, open at the throat; the belt
          const fl = ["#f0e8d8", look.tunic, "#3a5a8a", look.tunic];
          for (let k = 0; k < 4; k++) { const w = 6 + Math.min(2, k), x = 8 - Math.ceil(w / 2); p(x, 10 + k, w, 1, fl[k]); } // the flounces, widening down
        }
      }
      p(6, 1, 4, 5, look.skin); p(6, 1, 4, EYE_STYLE === 2 && f !== 3 ? 1 : 2, look.hair);
      if (EYE_STYLE === 2 && side) p(6, 2, 2, 1, look.hair); // in profile, the hair falls behind; the forehead's bare
      if (f === 3) p(6, 1, 4, 4, look.hair);
      if (ex.long) { if (f === 3) p(5, 1, 6, 6, look.hair); else if (side) p(5, 1, 1, 6, look.hair); else { p(5, 2, 1, 5, look.hair); p(10, 2, 1, 5, look.hair); } }
      if (ex.beard && f !== 3) { if (side) p(8, 5, 2, 1, look.hair); else p(6, 5, 4, 1, look.hair); }
      if (ex.minoan) { p(8, 0, 1, 1, look.hair); if (f !== 3 && !side) { p(5, 2, 1, 6, look.hair); p(10, 2, 1, 6, look.hair); } else if (side) p(5, 1, 1, 7, look.hair); else p(5, 1, 6, 7, look.hair); if (ex.minoan === "f") p(6, 1, 4, 1, "#e8c040"); } // long locks to the waist, a lock on the crown; her gold fillet
      if (ex.veil) { if (f === 3) p(5, 0, 6, 7, ex.veil); else if (side) { p(5, 0, 5, 2, ex.veil); p(5, 2, 1, 6, ex.veil); } else { p(5, 0, 6, 2, ex.veil); p(5, 2, 1, 6, ex.veil); p(10, 2, 1, 6, ex.veil); } }
      // Eyes, which wander when looking around.
      const ES = EYE_STYLE, ey = ES === 3 ? 4 : 3, eh = ES === 5 ? 2 : 1, lip = "#a0604e";
      if (f === 0) {
        if (ES === 0) { const ex = pose === 5 ? 8 : pose === 6 ? 6 : 7; p(ex, 3, 1, 1, eye); p(ex + 1, 3, 1, 1, eye); }
        else {
          const sh = pose === 5 ? 1 : pose === 6 ? -1 : 0; // looking aside: the eye on that side moves in toward the other
          p(6 + Math.max(0, sh), ey, 1, eh, eye); p(9 + Math.min(0, sh), ey, 1, eh, eye);
          if (ES === 4 && !ex.beard) p(7, 5, 2, 1, lip);
        }
      } else if (side) {
        p(pose === 6 ? 8 : 9, ey, 1, eh, eye); if (ES === 4 && !ex.beard) p(9, 5, 1, 1, lip);
        if (ES >= 1 && !ex.veil) p(10, ey + 1, 1, 1, look.skin); // a nose, standing out from the face: this is the front of the head
      }
      // Headgear.
      if (gHead && gHead.look.kind !== "petasos") {
        const hk = gHead.look.kind, h1 = gHead.look.col!, h2 = gHead.look.col2 ?? h1;
        if (hk === "cap") { if (f === 3) p(6, 1, 4, 4, h1); else p(6, 1, 4, 2, h1); p(6, 2, 4, 1, "rgba(0,0,0,0.2)"); }
        else if (hk === "tusk") { if (f === 3) p(6, 0, 4, 5, h1); else p(6, 0, 4, 3, h1); p(6, 1, 4, 1, h2); p(6, 3, 4, 1, h2); p(7, 0, 2, 1, h2); }
        else if (hk === "corinth") {
          p(6, 1, 4, 5, h1); p(5, 0, 6, 1, h2); p(7, 0, 2, 1, h2); // bronze bowl and a horsehair crest
          if (f === 0) { p(6, 3, 1, 1, eye); p(9, 3, 1, 1, eye); p(7, 4, 2, 2, look.skin); p(7, 3, 2, 1, "#a8803a"); }
          else if (side) { p(9, 3, 1, 1, eye); p(9, 4, 1, 2, look.skin); }
          p(f === 3 ? 6 : 6, 2, 1, 2, "#f0d890");
        }
      }
      // A crown of leaves around the brow (not over a helmet), dotted with its flowers.
      if (ex.crown && !(gHead && gHead.look.kind !== "petasos")) {
        const [lf, ...fl] = ex.crown;
        if (side) { p(5, 1, 5, 1, lf); p(5, 0, 1, 1, lf); p(9, 0, 1, 1, lf); } else { p(5, 1, 6, 1, lf); p(5, 0, 1, 1, lf); p(10, 0, 1, 1, lf); p(7, 0, 2, 1, lf); }
        fl.forEach((col, i) => p(side ? 6 + i * 2 : 6 + i * 3, 1, 1, 1, col));
      }
      // The pack on the back (drawn first on the back view, so it sits on the tunic).
      if (ex.pack) { if (f === 3) { p(5, 6, 6, 5, ex.pack); p(6, 7, 4, 1, "rgba(0,0,0,0.18)"); } else if (side) p(3, 6, 2, 5, ex.pack); else { p(6, 6, 1, 3, "#6b4a2b"); p(9, 6, 1, 3, "#6b4a2b"); } }
      // The petasos: a wide brim over the brow and a low crown.
      if (ex.hat) { if (side) { p(4, 1, 9, 1, ex.hat); p(6, 0, 4, 1, ex.hat); } else { p(3, 1, 10, 1, ex.hat); p(6, 0, 4, 1, ex.hat); } }
      // Arms, by pose.
      const sk = look.skin;
      if (!side) {
        const L = () => p(4, walk === 1 ? 8 : 7, 1, walk === 1 ? 3 : 4, sk);
        if (pose <= 2) { L(); p(11, walk === -1 ? 8 : 7, 1, walk === -1 ? 3 : 4, sk); }
        else if (pose === 3) { L(); p(11, 1, 1, 6, sk); p(11, 0, 2, 1, toolHead); p(12, 1, 1, 2, tool); }
        else if (pose === 4) { L(); p(10, 9, 1, 3, sk); p(10, 12, 2, 1, tool); p(11, 13, 2, 2, toolHead); }
        else if (f === 0) { L(); p(11, 4, 1, 4, sk); p(8, 2, 3, 1, sk); }
        else if (pose === 5) { p(4, 7, 1, 4, sk); p(11, 3, 1, 5, sk); p(10, 2, 1, 1, sk); }
        else { p(11, 7, 1, 4, sk); p(4, 3, 1, 5, sk); p(5, 2, 1, 1, sk); }
      } else {
        if (pose === 0) p(8, 7, 1, 4, sk);
        else if (pose === 1) { p(9, 7, 1, 1, sk); p(10, 8, 1, 2, sk); }
        else if (pose === 2) { p(7, 7, 1, 1, sk); p(6, 8, 1, 2, sk); }
        else if (pose === 3) { p(6, 2, 1, 5, sk); p(5, 0, 2, 2, toolHead); p(6, 2, 1, 1, tool); }
        else if (pose === 4) { p(9, 8, 4, 1, sk); p(13, 7, 1, 3, tool); p(14, 9, 2, 2, toolHead); }
        else { p(9, 5, 1, 3, sk); p(9, 2, 3, 1, sk); p(10, 3, 1, 1, sk); }
      }
      // A cloak's edges in front, pinned at the shoulder; a lion's head worn as a hood.
      if (gCloak && f !== 3) {
        const ck = gCloak.look;
        if (ck.kind === "lion") { p(5, 0, 6, 2, ck.col2!); p(5, 0, 1, 1, ck.col!); p(10, 0, 1, 1, ck.col!); p(6, 1, 4, 1, ck.col!); p(7, 1, 2, 1, "#a87a3a"); if (f === 0) { p(5, 1, 1, 5, ck.col2!); p(10, 1, 1, 5, ck.col2!); p(6, 8, 1, 2, ck.col!); p(9, 8, 1, 2, ck.col!); } else p(5, 1, 2, 6, ck.col2!); }
        else if (ck.kind === "himation") { if (f === 0) { p(5, 6, 2, 1, ck.col!); p(6, 7, 2, 1, ck.col!); p(7, 8, 2, 2, ck.col!); p(8, 10, 3, 2, ck.col!); } else p(5, 7, 4, 4, ck.col!); }
        else if (f === 0) { p(5, 6, 1, 7, ck.col!); p(10, 6, 1, 7, ck.col!); p(6, 6, 1, 1, "#d9b25e"); }
      }
      // A shield on the left arm: round (aspis) or crescent (pelte).
      if (gShield && !(pose === 3 || pose === 4)) {
        const sk2 = gShield.look, big = sk2.kind === "aspis", s1 = sk2.col!, s2 = sk2.col2!;
        const disc = (x: number, y: number) => {
          if (big) { p(x + 1, y, 4, 7, s1); p(x, y + 1, 6, 5, s1); p(x + 2, y + 2, 2, 3, s2); p(x + 1, y, 4, 1, "#f0d890"); }
          else { p(x, y + 1, 5, 4, s1); p(x + 1, y + 5, 3, 1, s1); p(x + 1, y, 1, 1, s1); p(x + 3, y, 1, 1, s1); p(x + 2, y + 1, 1, 1, s2); p(x + 1, y + 2, 3, 1, s2); }
        };
        if (f === 0) disc(big ? 10 : 10, 6); else if (f === 3) disc(big ? 0 : 1, 6); else disc(big ? 2 : 3, 6);
      }
      // What they carry, held upright while they walk or stand (not in the working poses).
      if (ex.pole && (pose <= 2 || pose >= 5)) {
        const wood = "#8a6a42", bronze = "#c8c0a8", bx = side ? 10 : f === 3 ? 4 : 12;
        if (ex.pole === "bow") { const bw = "#7a4a22"; if (f === 3) { p(7, 4, 1, 1, bw); p(8, 5, 1, 1, bw); p(9, 6, 1, 1, bw); p(10, 7, 1, 1, bw); } else { p(bx, 4, 1, 1, bw); p(bx + 1, 5, 1, 5, bw); p(bx, 10, 1, 1, bw); p(bx, 5, 1, 5, "#d8d0b8"); } }
        else if (ex.pole === "sling") { p(bx, 8, 1, 4, "#c8b088"); p(bx - 1, 12, 2, 1, "#8a6a42"); p(bx, 13, 1, 1, "#9a9080"); }
        else if (ex.pole === "sword") { p(bx, 4, 1, 6, bronze); p(bx, 3, 1, 1, "#e8e0c8"); p(bx - 1, 10, 3, 1, "#6a4a2a"); p(bx, 11, 1, 1, "#6a4a2a"); }
        else {
          p(bx, ex.pole === "spear" ? 1 : 3, 1, ex.pole === "spear" ? 13 : 11, wood);
          if (ex.pole === "spear") p(bx, 0, 1, 2, bronze);
          if (ex.pole === "club") p(bx - 1, 2, 2, 3, "#6a4a2a");
        }
      }
    }
    // The build of one's age, made by taking rows out of the drawn figure (feet stay put).
    if (ex.stage === "youth" || ex.stage === "child" || ex.stage === "elder") ageFigure(c, ex.stage);
  });
  for (let i = 0; i < 4 * POSES; i++) player.add(i, 0, i * 16, 0, 16, 16);
}
/**
 * Re-stack each frame's rows. A youth loses one row of the skirt, so stands a row shorter; a child, a row
 * of the shoulders and a column of the body too (the youth, slightly smaller); an elder's head sinks into the shoulders and, side on,
 * juts forward: a stoop.
 */
function ageFigure(c: Ctx, stage: "youth" | "child" | "elder") {
  const Wd = 16 * 4 * POSES, tmp = document.createElement("canvas"); tmp.width = Wd; tmp.height = 16;
  tmp.getContext("2d")!.drawImage(c.canvas, 0, 0);
  c.clearRect(0, 0, Wd, 16);
  // For each destination row from the top: the source row (or -1, empty), and whether it is part of the head.
  const map: [number, boolean][] = stage === "youth" ? [[-1, false], [0, true], [1, true], [2, true], [3, true], [4, true], [5, true], [6, false], [7, false], [8, false], [9, false], [10, false], [12, false]]
    : stage === "child" ? [[-1, false], [-1, false], [0, true], [1, true], [2, true], [3, true], [4, true], [5, true], [7, false], [8, false], [9, false], [10, false], [12, false]]
    : [[-1, false], [0, true], [1, true], [2, true], [3, true], [4, true], [5, true], [7, false], [8, false], [9, false], [10, false], [11, false], [12, false]];
  for (let f = 0; f < 4; f++) for (let pose = 0; pose < POSES; pose++) {
    const o = (f * POSES + pose) * 16, lean = stage === "elder" ? (f === 2 ? 1 : f === 1 ? -1 : 0) : 0; // left frames are mirrored
    map.forEach(([sy, head], dy) => {
      if (sy < 0) return;
      const sh = head ? lean : 0;
      if (sh > 0) c.drawImage(tmp, o, sy, 15, 1, o + 1, dy, 15, 1);
      else if (sh < 0) c.drawImage(tmp, o + 1, sy, 15, 1, o, dy, 15, 1);
      else if (stage === "child" && !head) { c.drawImage(tmp, o, sy, 10, 1, o, dy, 10, 1); c.drawImage(tmp, o + 11, sy, 5, 1, o + 10, dy, 5, 1); } // a child's narrower body
      else c.drawImage(tmp, o, sy, 16, 1, o, dy, 16, 1);
    });
    c.drawImage(tmp, o, 13, 16, 3, o, 13, 16, 3); // legs, feet and shadow
  }
}

/**
 * Tiresias: walking (the 28 frames every person has), and sitting with his staff across his knees, nodding (2 frames).
 */
export function makeTiresiasTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("tiresiasSit")) return;
  makeFigureTexture(scene, "tiresias", { tunic: "#d8d0bc", hair: "#ecebe4", skin: "#c99a72" }, { beard: true });
  const sit = canvasTex(scene, "tiresiasSit", 32, 16, (c) => {
    for (let f = 0; f < 2; f++) {
      const o = f * 16, n = f; // n: the head dips on the second frame
      px(c, o + 3, 13, 11, 2, "rgba(0,0,0,0.25)");
      px(c, o + 4, 11, 8, 3, "#8a7a62"); px(c, o + 4, 11, 8, 1, "#a8987a"); // the stone he sits on
      px(c, o + 5, 6 + n, 6, 6 - n, "#d8d0bc"); px(c, o + 4, 7 + n, 1, 4, "#bfb6a0"); // robe and mantle
      px(c, o + 5, 11, 7, 2, "#c8c0aa"); px(c, o + 6, 13, 1, 1, "#6b4a2b"); px(c, o + 10, 13, 1, 1, "#6b4a2b"); // knees and feet
      px(c, o + 6, 1 + n, 4, 5, "#c99a72"); px(c, o + 6, 1 + n, 4, 2, "#ecebe4"); px(c, o + 6, 5 + n, 4, 3, "#ecebe4"); // head, beard
      px(c, o + 7, 3 + n, 2, 1, "#a8785a"); // closed eyes
      px(c, o + 12, 2, 1, 12, "#7a4a2a"); px(c, o + 11, 2, 2, 1, "#9a6a3a"); px(c, o + 11, 9, 1, 1, "#c99a72"); // the staff, and his hand on it
    }
  });
  sit.add(0, 0, 0, 0, 16, 16); sit.add(1, 0, 16, 0, 16, 16);
}

/**
 * (Jan 1) The Clashing Rocks (one crag, used for both: the north one stands on its foot, the south one shows its crest),
 * and rocks standing in rivers, with white water round their feet (two of each size).
 */
export function makeRockTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("sym_rock")) return;
  let s = 0x5eed1;
  const r = () => { s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0; return (s >>> 8) / 16777216; };
  canvasTex(scene, "sym_rock", 144, 256, (c) => {
    const top: number[] = []; let h = 14;
    for (let x = 0; x < 144; x += 4) { h = Math.max(2, Math.min(30, h + Math.round((r() - 0.5) * 12))); top.push(h); }
    for (let x = 0; x < 144; x++) {
      const t = top[Math.floor(x / 4)], edge = x < 6 || x > 137 ? 8 + Math.round(r() * 6) : 0;
      px(c, x, t + edge, 1, 246 - t - edge, "#3c4656");
      if (x % 4 === 0) px(c, x, t + edge, 4, 3, "#7a8698"); /* the crest, catching the light */
    }
    for (let i = 0; i < 70; i++) { const x = 6 + Math.floor(r() * 128), y = 30 + Math.floor(r() * 200), w = 4 + Math.floor(r() * 14), hh = 3 + Math.floor(r() * 10); px(c, x, y, w, hh, r() < 0.5 ? "#566274" : "#46505f"); px(c, x, y, w, 1, "#6a7688"); }
    for (let i = 0; i < 24; i++) { const x = 8 + Math.floor(r() * 126), y = 30 + Math.floor(r() * 200); px(c, x, y, 1, 6 + Math.floor(r() * 18), "#252b36"); } /* cracks */
    for (let x = 0; x < 144; x += 2) { const f = Math.round(r() * 3); px(c, x, 240 - f, 2, 6 + f, "#e8f0f4"); if (r() < 0.5) px(c, x, 236 - f, 2, 2, "#c8d8e0"); } /* the sea white at its foot */
    px(c, 0, 250, 144, 6, "rgba(255,255,255,0.35)");
  });
  const rr = canvasTex(scene, "riverrock", 64, 14, (c) => {
    for (let f = 0; f < 4; f++) {
      const o = f * 16, big = f >= 2, w = big ? 12 : 8, hgt = big ? 9 : 6, x0 = o + (16 - w) / 2, y0 = 12 - hgt;
      px(c, o + 1, 11, 14, 2, "#e8f2f4"); px(c, o + 3, 10, 10, 1, "#cfe2e8"); /* white water round the foot */
      px(c, x0, y0 + 1, w, hgt - 1, "#6e6a62"); px(c, x0 + 1, y0, w - 2, 1, "#8e8a80");
      px(c, x0 + 1, y0 + 1, w - 3, 2, "#9a958a"); px(c, x0 + w - 2, y0 + 2, 1, hgt - 3, "#4e4a44");
      if (f % 2) { px(c, x0 + 2, y0 + 3, 2, 1, "#4f6a3a"); px(c, x0 + 3, y0 + 2, 1, 1, "#5f7a44"); } /* a little moss */
      px(c, o + (f % 2 ? 2 : 12), 12, 2, 1, "#ffffff");
    }
  });
  for (let f = 0; f < 4; f++) rr.add(f, 0, f * 16, 0, 16, 14);
}

/**
 * Aesop (Jan 1): a stocky, dark-bearded freedman in a brown work tunic with a walking staff; and sitting on the
 * ground, telling a story, one hand raised on the second frame.
 */
export function makeAesopTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("aesopSit")) return;
  makeFigureTexture(scene, "aesop", { tunic: "#8a6a48", hair: "#3a2a1e", skin: "#a8744e" }, { beard: true, pole: "staff", build: "a" });
  const sit = canvasTex(scene, "aesopSit", 32, 16, (c) => {
    for (let f = 0; f < 2; f++) {
      const o = f * 16;
      px(c, o + 2, 13, 12, 2, "rgba(0,0,0,0.25)");
      px(c, o + 3, 11, 10, 3, "#7a5c3e"); px(c, o + 3, 11, 10, 1, "#8a6a48"); /* crossed legs */
      px(c, o + 4, 13, 2, 1, "#a8744e"); px(c, o + 10, 13, 2, 1, "#a8744e"); /* feet */
      px(c, o + 4, 6, 8, 6, "#8a6a48"); px(c, o + 4, 6, 1, 5, "#6e5236"); /* tunic */
      px(c, o + 5, 1, 6, 5, "#a8744e"); px(c, o + 5, 1, 6, 1, "#3a2a1e"); px(c, o + 5, 4, 6, 3, "#3a2a1e"); /* head, hair, beard */
      px(c, o + 6, 3, 1, 1, "#2a1d14"); px(c, o + 9, 3, 1, 1, "#2a1d14"); /* eyes */
      px(c, o + 1, 4, 1, 10, "#7a4a2a"); /* the staff laid by him */
      if (f === 0) px(c, o + 11, 8, 2, 2, "#a8744e"); /* hand on his knee */
      else { px(c, o + 12, 4, 1, 4, "#8a6a48"); px(c, o + 12, 3, 2, 2, "#a8744e"); } /* hand raised */
    }
  });
  sit.add(0, 0, 0, 0, 16, 16); sit.add(1, 0, 16, 0, 16, 16);
}

/** Little lives and weather: butterflies, swallows, leaves, smoke, mist and cloud shadows. */
export function makeAmbientTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("butterfly")) return;
  const bf = canvasTex(scene, "butterfly", 10, 5, (c) => {
    px(c, 0, 0, 2, 2, "#ffffff"); px(c, 3, 0, 2, 2, "#ffffff"); px(c, 2, 1, 1, 3, "#3a2e24"); px(c, 0, 2, 2, 1, "#e8e8e8"); px(c, 3, 2, 2, 1, "#e8e8e8"); // wings open
    px(c, 6, 0, 1, 3, "#ffffff"); px(c, 8, 0, 1, 3, "#ffffff"); px(c, 7, 1, 1, 3, "#3a2e24"); // wings closed
  });
  bf.add(0, 0, 0, 0, 5, 5); bf.add(1, 0, 5, 0, 5, 5);
  const sw = canvasTex(scene, "swallow", 18, 6, (c) => {
    px(c, 0, 1, 3, 1, "#1f2430"); px(c, 3, 2, 3, 1, "#1f2430"); px(c, 6, 1, 3, 1, "#1f2430"); px(c, 4, 3, 1, 2, "#1f2430"); // wings up
    px(c, 9, 3, 3, 1, "#1f2430"); px(c, 12, 2, 3, 1, "#1f2430"); px(c, 15, 3, 3, 1, "#1f2430"); px(c, 13, 3, 1, 2, "#1f2430"); // wings down
  });
  sw.add(0, 0, 0, 0, 9, 6); sw.add(1, 0, 9, 0, 9, 6);
  canvasTex(scene, "leaf", 3, 2, (c) => { px(c, 0, 0, 2, 1, "#ffffff"); px(c, 1, 1, 2, 1, "#dddddd"); });
  canvasTex(scene, "streak", 14, 1, (c) => { px(c, 0, 0, 14, 1, "rgba(255,255,255,0.5)"); px(c, 4, 0, 6, 1, "rgba(255,255,255,0.8)"); });
  const soft = (key: string, size: number, rgb: string, a0: number) => {
    const t = scene.textures.createCanvas(key, size, size)!, c = t.getContext();
    const g = c.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, `rgba(${rgb},${a0})`); g.addColorStop(0.6, `rgba(${rgb},${a0 * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(0, 0, size, size); t.refresh();
  };
  soft("puff", 16, "200,196,188", 0.9);
  soft("mist", 96, "236,240,244", 0.75);
  soft("cloudShadow", 128, "10,16,30", 1);
}

/** Birds and beasts of signs and omens, and the glint of something half buried. */
export function makeOmenTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("crane")) return;
  const two = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, o: number, f: number) => void) => {
    const t = canvasTex(scene, key, w * 2, h, (c) => { draw(c, 0, 0); draw(c, w, 1); });
    t.add(0, 0, 0, 0, w, h); t.add(1, 0, w, 0, w, h);
  };
  two("crane", 16, 8, (c, o, f) => { px(c, o + 6, 4, 6, 1, "#b8b8b0"); px(c, o + 12, 3, 3, 1, "#b8b8b0"); px(c, o + 14, 3, 1, 1, "#b02020"); px(c, o + 2, 4, 4, 1, "#9a9a92");
    if (f) { px(c, o + 7, 5, 2, 3, "#d8d8d0"); px(c, o + 9, 5, 2, 2, "#3a3a3a"); } else { px(c, o + 7, 0, 2, 4, "#d8d8d0"); px(c, o + 9, 1, 2, 3, "#3a3a3a"); } });
  two("eagle", 16, 8, (c, o, f) => { px(c, o + 6, 3, 5, 2, "#5a3a20"); px(c, o + 11, 3, 2, 1, "#e8e0d0"); px(c, o + 13, 3, 1, 1, "#d8a020"); px(c, o + 3, 3, 3, 2, "#4a2e18");
    if (f) { px(c, o + 5, 5, 6, 3, "#4a2e18"); } else { px(c, o + 1, 1, 6, 2, "#4a2e18"); px(c, o + 8, 0, 6, 2, "#4a2e18"); } });
  two("owlsign", 10, 8, (c, o, f) => { px(c, o + 3, 2, 4, 5, "#8a7a62"); px(c, o + 4, 3, 1, 1, "#f2d040"); px(c, o + 6, 3, 1, 1, "#f2d040");
    if (f) { px(c, o + 0, 4, 3, 2, "#7a6a52"); px(c, o + 7, 4, 3, 2, "#7a6a52"); } else { px(c, o + 0, 1, 3, 2, "#7a6a52"); px(c, o + 7, 1, 3, 2, "#7a6a52"); } });
  canvasTex(scene, "snail", 8, 6, (c) => { px(c, 3, 0, 4, 4, "#a87a4a"); px(c, 4, 1, 2, 2, "#c8a070"); px(c, 0, 3, 6, 2, "#c8b890"); px(c, 0, 1, 1, 2, "#c8b890"); });
  // A fishing float: riding the water, then dipped under with a ring of ripples.
  const fl = canvasTex(scene, "bobber", 16, 8, (c) => {
    px(c, 2, 1, 3, 2, "#d8402a"); px(c, 2, 3, 3, 2, "#f2ecd8"); px(c, 1, 5, 5, 1, "rgba(220,240,250,0.6)");
    px(c, 9, 4, 6, 1, "rgba(220,240,250,0.8)"); px(c, 8, 5, 1, 1, "rgba(220,240,250,0.8)"); px(c, 15, 5, 1, 1, "rgba(220,240,250,0.8)"); px(c, 9, 6, 6, 1, "rgba(220,240,250,0.8)"); px(c, 11, 4, 2, 1, "#d8402a");
  });
  fl.add(0, 0, 0, 0, 8, 8); fl.add(1, 0, 8, 0, 8, 8);
  canvasTex(scene, "glint", 7, 7, (c) => { px(c, 3, 0, 1, 7, "#fffbe0"); px(c, 0, 3, 7, 1, "#fffbe0"); px(c, 2, 2, 3, 3, "#fff4b0"); });
}

/** A soft round light, for showing what you are looking at. */
export function makeGlowTexture(scene: Phaser.Scene) {
  if (scene.textures.exists("focusGlow")) return;
  const t = scene.textures.createCanvas("focusGlow", 48, 48)!, c = t.getContext();
  const g = c.createRadialGradient(24, 24, 2, 24, 24, 22);
  g.addColorStop(0, "rgba(255,236,170,0.9)"); g.addColorStop(0.45, "rgba(255,220,140,0.45)"); g.addColorStop(1, "rgba(255,210,120,0)");
  c.fillStyle = g; c.fillRect(0, 0, 48, 48); t.refresh();
}

// ------------------------------------------------------------------ the character sheet portrait
/** God colors and emblems (8×8), for the halo of the god who favors you most. */
const GOD_HUE: Record<string, string> = { Zeus: "#d63a2a", Hera: "#4f7fd1", Poseidon: "#3fa9a0", Demeter: "#6fae52", Athena: "#4b4fa8", Apollo: "#e8b84a", Artemis: "#b9c4d8", Ares: "#b02a3a", Aphrodite: "#f2a6c4", Hephaestus: "#e6874a", Hermes: "#c9479a", Dionysus: "#7a3f96", Hades: "#3a2a4a", Hecate: "#5a3a7a" };
function emblem(c: Ctx, x: number, y: number, god: string, col: string) {
  const p = (dx: number, dy: number, w = 1, h = 1) => px(c, x + dx, y + dy, w, h, col);
  switch (god) {
    case "Zeus": p(4, 0, 2); p(3, 1, 2); p(2, 2, 3); p(3, 3, 3); p(4, 4, 2); p(3, 5, 2); p(2, 6); p(1, 7); break; // a thunderbolt
    case "Hera": p(2, 1, 4, 5); px(c, x + 3, y + 2, 2, 3, "#2a5a8a"); px(c, x + 3, y + 3, 1, 1, "#f2d040"); break; // a peacock's eye
    case "Poseidon": p(0, 1, 1, 2); p(3, 0, 1, 3); p(6, 1, 1, 2); p(0, 3, 7); p(3, 3, 1, 5); break; // a trident
    case "Demeter": p(3, 0, 1, 8); p(2, 1); p(4, 1); p(2, 3); p(4, 3); p(1, 2); p(5, 2); p(1, 4); p(5, 4); break; // an ear of grain
    case "Athena": p(1, 1, 6, 6); px(c, x + 2, y + 2, 2, 2, "#f2e6c9"); px(c, x + 5, y + 2, 2, 2, "#f2e6c9"); px(c, x + 2, y + 2, 1, 1, "#1a1410"); px(c, x + 5, y + 2, 1, 1, "#1a1410"); p(3, 5, 2); break; // an owl
    case "Apollo": p(3, 3, 2, 2); for (const [a, b] of [[3, 0], [3, 6], [0, 3], [6, 3], [1, 1], [5, 1], [1, 5], [5, 5]]) p(a, b, 1, 1); break; // the sun
    case "Artemis": p(2, 0, 2); p(1, 1, 2); p(1, 2, 1, 4); p(1, 6, 2); p(2, 7, 2); break; // a crescent moon
    case "Ares": p(1, 1, 6, 6); px(c, x + 2, y + 2, 4, 4, "#1f1712"); p(3, 3, 2, 2); break; // a round shield
    case "Aphrodite": p(1, 1, 2, 2); p(4, 1, 2, 2); p(1, 2, 5, 2); p(2, 4, 3); p(3, 5); break; // a heart (her dove would not fit)
    case "Hephaestus": p(0, 3, 7, 2); p(2, 5, 3, 2); p(1, 7, 5); p(5, 1, 1, 2); break; // an anvil
    case "Hermes": p(3, 0, 1, 8); p(1, 1, 2); p(4, 1, 2); p(2, 3); p(4, 3); p(2, 5); p(4, 5); break; // a caduceus
    case "Dionysus": for (const [a, b] of [[2, 1], [4, 1], [1, 3], [3, 3], [5, 3], [2, 5], [4, 5], [3, 7]]) p(a, b, 2, 2); break; // grapes
    case "Hades": p(2, 0, 1, 3); p(5, 0, 1, 3); p(2, 3, 4); p(3, 3, 2, 5); break; // a bident
    case "Hecate": p(2, 0, 3, 3); px(c, x + 3, y + 1, 1, 1, "#1f1712"); p(3, 3, 1, 5); p(4, 5, 2); p(4, 7, 2); break; // a key
  }
}
/** Things in hand (from the highest Aretai) and on the head (from the second), drawn on a 64×64 portrait. */
function handItem(c: Ctx, ar: string) {
  const p = (x: number, y: number, w: number, h: number, col: string) => px(c, x, y, w, h, col);
  switch (ar) {
    case "Kratos": p(46, 20, 5, 30, "#6b4a2b"); p(44, 16, 9, 9, "#5a3d22"); p(45, 18, 2, 2, "#3a2810"); break; // a club
    case "Thymos": p(47, 4, 2, 52, "#7a5a33"); p(45, 2, 6, 6, "#c4a060"); p(46, 1, 4, 1, "#e0c080"); break; // a spear
    case "Aiolos": p(47, 12, 2, 44, "#c9a35a"); p(44, 12, 8, 2, "#e8dcc0"); p(43, 9, 3, 3, "#e8dcc0"); p(50, 9, 3, 3, "#e8dcc0"); break; // a herald's staff, winged
    case "Pneuma": p(47, 14, 2, 42, "#8a6a3a"); p(44, 8, 8, 9, "#5a7a2a"); p(45, 9, 2, 2, "#7a9a3a"); p(48, 12, 2, 2, "#7a9a3a"); break; // the thyrsus
    case "Ourania": p(42, 28, 12, 10, "#a8844a"); p(42, 14, 2, 15, "#e8dcc0"); p(52, 14, 2, 15, "#e8dcc0"); p(42, 14, 12, 2, "#6b4a2b"); for (const x of [45, 48, 51]) p(x, 16, 1, 13, "#f2ecd8"); break; // a lyre
    case "Logos": p(42, 30, 14, 9, "#e8dcc0"); p(41, 29, 2, 11, "#a8844a"); p(55, 29, 2, 11, "#a8844a"); for (const y of [32, 34, 36]) p(44, y, 10, 1, "#8a7a62"); break; // a scroll
    case "Gnosis": p(47, 16, 1, 34, "#6a8a6a"); p(44, 8, 7, 10, "#3a7a8a"); p(46, 10, 3, 5, "#2a5a8a"); p(47, 12, 1, 1, "#f2d040"); break; // a peacock feather
    case "Metis": p(47, 8, 2, 48, "#7a5a33"); p(42, 4, 2, 7, "#a8a8a0"); p(47, 2, 2, 8, "#a8a8a0"); p(52, 4, 2, 7, "#a8a8a0"); p(42, 10, 12, 2, "#a8a8a0"); break; // a trident
    case "Techne": p(47, 22, 2, 30, "#6b4a2b"); p(42, 18, 12, 6, "#7a7a80"); p(42, 18, 12, 1, "#a8a8b0"); break; // a hammer
    case "Oikos": p(47, 24, 2, 30, "#6b4a2b"); p(40, 14, 3, 3, "#b8b8b0"); p(42, 12, 6, 2, "#b8b8b0"); p(47, 14, 3, 10, "#b8b8b0"); p(38, 16, 3, 6, "#e0c060"); break; // a sickle and grain
    case "Kardia": p(48, 8, 2, 46, "#6b4a2b"); p(46, 6, 2, 4, "#6b4a2b"); p(46, 52, 2, 4, "#6b4a2b"); p(44, 9, 1, 44, "#e8e8e0"); break; // a bow
    case "Phoenix": p(42, 18, 10, 12, "#c9a35a"); p(44, 20, 6, 8, "#e8f0f0"); p(46, 30, 2, 18, "#c9a35a"); break; // a bronze mirror
  }
}
function headItem(c: Ctx, ar: string, hair: string) {
  const p = (x: number, y: number, w: number, h: number, col: string) => px(c, x, y, w, h, col);
  switch (ar) {
    case "Kratos": p(20, 8, 24, 10, "#c8a050"); p(18, 14, 4, 22, "#b89040"); p(42, 14, 4, 22, "#b89040"); p(24, 6, 4, 4, "#c8a050"); p(36, 6, 4, 4, "#c8a050"); break; // a lion-skin hood
    case "Thymos": p(21, 8, 22, 12, "#b8883a"); p(21, 18, 4, 10, "#b8883a"); p(39, 18, 4, 10, "#b8883a"); p(28, 1, 8, 9, "#b02a3a"); p(30, 0, 4, 2, "#d04050"); break; // a crested helmet
    case "Aiolos": p(14, 12, 36, 4, "#8a6a3a"); p(22, 6, 20, 7, "#9a7a4a"); p(20, 9, 2, 3, "#e8dcc0"); p(42, 9, 2, 3, "#e8dcc0"); break; // a petasos, winged
    case "Pneuma": for (let x = 20; x < 44; x += 4) { p(x, 11, 4, 3, "#4a7a2a"); p(x + 1, 10, 2, 1, "#6a9a3a"); } p(22, 13, 3, 3, "#5a2a6a"); p(38, 13, 3, 3, "#5a2a6a"); break; // ivy and grapes
    case "Ourania": for (let x = 20; x < 44; x += 3) p(x, 11 + (x % 2), 3, 2, "#5a8a3a"); break; // a laurel wreath
    case "Logos": for (let x = 20; x < 44; x += 3) p(x, 11, 3, 2, "#7a8a5a"); p(31, 9, 2, 2, "#7a8a5a"); break; // an olive wreath
    case "Gnosis": p(22, 9, 20, 3, "#c9a35a"); p(30, 6, 4, 4, "#c9a35a"); p(31, 7, 2, 2, "#4f7fd1"); break; // a diadem
    case "Metis": p(21, 9, 22, 6, "#3a6a7a"); p(23, 7, 18, 3, "#3a6a7a"); break; // a fisher's cap
    case "Techne": p(22, 4, 20, 10, "#8a6a4a"); p(24, 2, 16, 3, "#8a6a4a"); break; // a craftsman's pilos
    case "Oikos": p(14, 12, 36, 3, "#d8c070"); p(22, 6, 20, 7, "#e0c880"); break; // a straw hat
    case "Kardia": p(20, 11, 24, 3, "#8a5a3a"); p(42, 8, 3, 5, "#e8e8e0"); break; // a headband and a feather
    case "Phoenix": for (let x = 20; x < 44; x += 4) { p(x, 10, 3, 3, ["#f2a6c4", "#f2e6c9", "#e85f7a"][(x / 4) % 3]); } break; // a flower crown
  }
  void hair;
}
/**
 * A portrait for the character sheet: your own colors; in hand, the mark of your highest Aretai; on your head, your second's;
 * behind you, the halo of the god who favors you most (brighter with higher favor); and a shadow if a god is angry with you.
 */
export function makePortrait(scene: Phaser.Scene, key: string, look: { tunic: string; hair: string; skin: string }, first: string, second: string, god: string | null, tier: number, wrath: string | null) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  canvasTex(scene, key, 64, 64, (c) => {
    // The ground behind: a god's color, or plain earth.
    px(c, 0, 0, 64, 64, "#2a2018");
    if (god) {
      const col = GOD_HUE[god] ?? "#c9a35a", rings = Math.min(5, 1 + Math.floor(tier));
      for (let r = 30; r > 0; r -= 3) { c.globalAlpha = Math.min(0.75, (0.05 + (rings * 0.04)) * (1 - r / 34) * 2.2); disc(c, 32, 22, r, r, col); }
      c.globalAlpha = 1;
      if (tier >= 2) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; px(c, 32 + Math.round(Math.cos(a) * (24 + tier)), 22 + Math.round(Math.sin(a) * (24 + tier)), 1, 1, col); }
      emblem(c, 3, 3, god, col);
    }
    if (wrath) { c.globalAlpha = 0.55; for (let i = 0; i < 64; i += 2) { px(c, 0, i, 4 + ((i * 7) % 5), 2, "#0a0610"); px(c, 60 - ((i * 5) % 5), i, 6, 2, "#0a0610"); } c.globalAlpha = 1; emblem(c, 53, 53, wrath, "#7a5a8a"); }
    // The figure: shoulders and tunic, neck, head, hair, face.
    const { tunic, hair, skin } = look;
    px(c, 14, 40, 36, 24, tunic); px(c, 12, 44, 4, 20, tunic); px(c, 48, 44, 4, 20, tunic);
    px(c, 14, 46, 36, 2, "rgba(0,0,0,0.15)"); px(c, 30, 40, 4, 10, "rgba(0,0,0,0.12)");
    px(c, 28, 34, 8, 7, skin);
    px(c, 22, 12, 20, 24, skin); px(c, 20, 18, 2, 8, skin); px(c, 42, 18, 2, 8, skin);
    px(c, 21, 9, 22, 7, hair); px(c, 20, 12, 3, 12, hair); px(c, 41, 12, 3, 12, hair);
    px(c, 26, 22, 3, 2, "#1a1410"); px(c, 35, 22, 3, 2, "#1a1410"); px(c, 26, 20, 3, 1, hair); px(c, 35, 20, 3, 1, hair);
    px(c, 31, 24, 2, 5, "rgba(0,0,0,0.12)"); px(c, 28, 30, 8, 1, "#8a4a3a");
    px(c, 46, 44, 5, 8, skin); // the hand that holds
    headItem(c, second, hair);
    handItem(c, first);
  });
}

// ------------------------------------------------------------------ the creation backdrop
/**
 * A landscape behind the wheel at creation: the step's place on the wheel sets the scene (Artemis' forest under the moon,
 * Zeus' storm over Olympus...); the choice within it lends the sky its god's color and emblem. Painted small and scaled up.
 */
const WHEEL_GOD = ["Aphrodite", "Artemis", "Demeter", "Hephaestus", "Poseidon", "Hera", "Athena", "Apollo", "Dionysus", "Hermes", "Ares", "Zeus"];
export function paintCreationBg(scene: Phaser.Scene, key: string, theme: number, accent: number) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const W = 320, H = 214, tg = WHEEL_GOD[theme], ag = WHEEL_GOD[accent];
  canvasTex(scene, key, W, H, (c) => {
    const mix = (a: string, b: string, t: number) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, mix("#0d1220", GOD_HUE[ag], 0.5)); sky.addColorStop(0.55, mix("#1f2a3a", GOD_HUE[tg], 0.45)); sky.addColorStop(1, "#0d0a08");
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    let seed = (theme * 131 + accent * 17 + 7) >>> 0; const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const hill = (y0: number, amp: number, col: string, f = 0.03) => { c.fillStyle = col; for (let x = 0; x < W; x += 2) { const y = Math.round(y0 + Math.sin(x * f + theme) * amp + Math.sin(x * f * 2.3 + accent) * amp * 0.4); c.fillRect(x, y, 2, H - y); } };
    const dark = (t: number) => mix("#0d0a08", GOD_HUE[tg], t);
    // The scene.
    switch (tg) {
      case "Aphrodite": hill(150, 6, dark(0.25), 0.05); c.fillStyle = "rgba(255,230,240,0.5)"; for (let x = 0; x < W; x += 9) c.fillRect(x, 148 + Math.sin(x) * 2, 5, 1); for (let i = 0; i < 18; i++) px(c, r() * W, r() * 140, 2, 1, "#f2a6c4"); disc(c, 250, 165, 14, 14, "#e8d8c8", "top"); for (let k = -2; k <= 2; k++) pline(c, 250, 164, 250 + k * 6, 153, "#c8b4a4"); break; // the foam, petals, a shell
      case "Artemis": hill(130, 10, dark(0.2)); for (let i = 0; i < 26; i++) { const x = r() * W, h = 30 + r() * 40, y = 150 - h; ppoly(c, [[x, y], [x - 9, y + h], [x + 9, y + h]], dark(0.12)); } hill(175, 5, dark(0.08)); break; // pines
      case "Demeter": hill(120, 8, dark(0.3)); hill(150, 6, dark(0.45)); c.fillStyle = mix("#c8a040", GOD_HUE[tg], 0.2); for (let x = 2; x < W; x += 4) c.fillRect(x, 168 + (x % 3), 1, 14); hill(185, 3, dark(0.2)); break; // fields of grain
      case "Hephaestus": ppoly(c, [[60, H], [160, 70], [185, 70], [290, H]], dark(0.15)); c.fillStyle = "#e6874a"; c.fillRect(162, 68, 22, 4); for (let i = 0; i < 20; i++) px(c, 165 + r() * 18, 30 + r() * 38, 1, 1, "#f2c14e"); hill(180, 4, dark(0.05)); break; // the smoking mountain
      case "Poseidon": for (let row = 0; row < 6; row++) hill(130 + row * 14, 4 + row, mix(dark(0.3), "#3fa9a0", row * 0.08), 0.06 + row * 0.01); break; // waves
      case "Hera": for (let i = 0; i < 60; i++) px(c, r() * W, r() * 120, 1, 1, "#e8e8f8"); hill(160, 4, dark(0.2)); for (let x = 90; x <= 230; x += 20) { c.fillStyle = "#cfc6b4"; c.fillRect(x, 120, 6, 42); } c.fillRect(84, 114, 154, 7); break; // stars over a colonnade
      case "Athena": hill(150, 6, dark(0.25)); c.fillStyle = "#cfc6b4"; for (let x = 200; x <= 280; x += 12) c.fillRect(x, 96, 5, 40); ppoly(c, [[194, 96], [240, 78], [290, 96]], "#cfc6b4"); for (const x of [40, 90, 140]) { c.fillStyle = dark(0.15); c.fillRect(x, 130, 4, 24); leafy(c, [[x + 2, 126, 14], [x - 8, 130, 8], [x + 12, 130, 8]], "#46542e", "#5a6a3a", "#6e7e48", x); } break; // olives and a temple
      case "Apollo": { c.globalAlpha = 0.35; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pline(c, 160, 60, 160 + Math.cos(a) * 200, 60 + Math.sin(a) * 200, "#ffdc8c"); } for (let k = 7; k >= 1; k--) { c.globalAlpha = 0.16; disc(c, 160, 60, k * 10, k * 10, "#ffd890"); } c.globalAlpha = 1; disc(c, 160, 60, 9, 9, "#fff0b8"); hill(160, 8, dark(0.25)); break; } // the sun
      case "Dionysus": hill(160, 6, dark(0.2)); for (let x = 0; x < W; x += 22) { pcurve(c, x, 0, x + 11, 30 + (x % 3) * 8, x + 22, 0, "#4a6a2a"); for (let k = 0; k < 4; k++) px(c, x + 6 + k * 3, 18 + (x % 3) * 6 + (k % 2) * 3, 3, 3, "#6a3a86"); } break; // vines
      case "Hermes": hill(140, 10, dark(0.25)); pcurve(c, 0, 200, 150, 160, 320, 140, "#a8987a", 3); c.fillStyle = "rgba(240,240,250,0.25)"; for (let i = 0; i < 8; i++) c.fillRect(r() * W, 20 + r() * 80, 30 + r() * 40, 2); c.fillStyle = "#cfc6b4"; c.fillRect(240, 150, 6, 18); c.fillRect(239, 146, 8, 6); break; // a road, wind, a herm
      case "Ares": hill(140, 12, dark(0.25)); for (let x = 20; x < W; x += 9) { c.fillStyle = "#3a2a1a"; c.fillRect(x, 120 + (x % 5), 1, 50); px(c, x - 1, 117 + (x % 5), 3, 4, "#a89060"); } hill(175, 4, dark(0.1)); break; // a line of spears
      case "Zeus": for (let i = 0; i < 14; i++) { const rr = 20 + r() * 20; disc(c, r() * W, 20 + r() * 40, rr, rr * 0.8, "#1e2230"); } ppoly(c, [[40, H], [170, 80], [300, H]], dark(0.2)); pline(c, 120, 30, 110, 60, "#fff6c8", 2); pline(c, 110, 60, 125, 60, "#fff6c8", 2); pline(c, 125, 60, 108, 100, "#fff6c8", 2); break; // storm over Olympus
    }
    // The choice's god: an emblem in the sky, large.
    c.globalAlpha = 0.6;
    const s = 3; const tmp = document.createElement("canvas"); tmp.width = 8; tmp.height = 8; const tc = tmp.getContext("2d")!;
    emblem(tc, 0, 0, ag, GOD_HUE[ag]);
    c.drawImage(tmp, 8, 8, 8 * s, 8 * s); // top left, clear of the wheel and the words
    c.globalAlpha = 1;
  });
}

/**
 * Fences that join: 16 pieces by which neighbors are fences too (N 1, E 2, S 4, W 8), each in two variants (frame m, and
 * m + 16 with no post). An east-west run shows two long rails, a slim post every other tile (FarmScene and others pick
 * the variant by x); a north-south run is seen from above, one continuous rail with its lit top, a post-top every other
 * tile; corners, joins and ends stand on a stout capped post, ends (a gate) a little taller.
 */
export function makeFenceTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("fences")) return;
  const rail = "#8a5f35", lit = "#b07c48", dark = "#5a3d22", post = "#6b4a2b", cap = "#c08850", shade = "rgba(0,0,0,0.18)";
  const tx = canvasTex(scene, "fences", 32 * 16, 16, (c) => {
    for (let v = 0; v < 2; v++) for (let m = 0; m < 16; m++) {
      const o = (v * 16 + m) * 16, N = m & 1, E = m & 2, S = m & 4, Wd = m & 8;
      const n = (N ? 1 : 0) + (E ? 1 : 0) + (S ? 1 : 0) + (Wd ? 1 : 0);
      const hRun = m === 10, vRun = m === 5, bare = v === 1 && (hRun || vRun);
      // East and west: two rails, lit along the top, a shadow under the lower one.
      const hRail = (x0: number, w: number) => {
        px(c, o + x0, 13, w, 1, shade);
        for (const y of [5, 10]) { px(c, o + x0, y, w, 2, rail); px(c, o + x0, y, w, 1, lit); px(c, o + x0, y + 2, w, 1, dark); }
      };
      if (E) hRail(8, 8);
      if (Wd) hRail(0, 8);
      // North and south: the rail seen from above, its lit top and dark flank, a soft shadow beside it.
      const vRail = (y0: number, h: number) => { px(c, o + 10, y0, 1, h, shade); px(c, o + 6, y0, 3, h, rail); px(c, o + 6, y0, 2, h, lit); px(c, o + 9, y0, 1, h, dark); };
      if (N) vRail(0, 8);
      if (S) vRail(8, 8);
      if (bare) continue;
      if (hRun) { // a slim post in the run
        px(c, o + 7, 3, 2, 11, post); px(c, o + 7, 3, 2, 1, cap); px(c, o + 8, 4, 1, 10, dark);
      } else if (vRun) { // a post-top in the run, seen from above, its side below
        px(c, o + 5, 5, 5, 6, post); px(c, o + 5, 5, 5, 2, cap); px(c, o + 9, 6, 1, 5, dark); px(c, o + 10, 7, 1, 4, shade);
      } else { // a stout post at a corner, a join or an end: capped, with a little peaked top; ends (a gate) stand taller
        const top = n <= 1 ? 0 : 1;
        px(c, o + 5, 13, 6, 2, shade);
        px(c, o + 5, top + 2, 5, 12 - top, post); px(c, o + 9, top + 3, 1, 11 - top, dark);
        px(c, o + 5, top + 2, 5, 2, cap); px(c, o + 6, top + 1, 3, 1, cap); px(c, o + 7, top, 1, 1, lit);
        px(c, o + 5, 9, 5, 1, dark); // a binding round the post where the rails meet
      }
    }
  });
  for (let f = 0; f < 32; f++) tx.add(f, 0, f * 16, 0, 16, 16);
}

/**
 * A figure crouched low, made from its standing frames in whole pixels: the lower tunic is taken out and the body
 * drops onto bent knees (splayed seen from the front or back, one forward from the side), the head ducked down
 * and, from the side, hunched forward. No scaling: every pixel is one of the standing figure's own.
 */
export function makeCrouchTexture(scene: Phaser.Scene, src = "player", dst = "player_c") {
  if (!scene.textures.exists(src)) return;
  if (scene.textures.exists(dst)) scene.textures.remove(dst);
  const img = scene.textures.get(src).getSourceImage() as HTMLCanvasElement;
  const sc = img.getContext("2d")!;
  const n = 4 * POSES;
  const tex = canvasTex(scene, dst, 16 * n, 16, (c) => {
    for (let f = 0; f < 4; f++) for (let pose = 0; pose < POSES; pose++) {
      const o = (f * POSES + pose) * 16, side = f === 1 || f === 2, fw = f === 2 ? 1 : -1;
      if (side) {
        c.drawImage(img, o, 14, 16, 2, o, 14, 16, 2); // feet and shadow
        c.drawImage(img, o, 13, 16, 1, o, 13, 16, 1); // the shadow under the shins
        // The shins slant forward from the feet: a knee bent, drawn one pixel ahead (the leg's own pixels only).
        const shin = sc.getImageData(o, 13, 16, 1).data;
        for (let x = 0; x < 16; x++) if (shin[x * 4 + 3] > 200) { c.fillStyle = `rgb(${shin[x * 4]},${shin[x * 4 + 1]},${shin[x * 4 + 2]})`; c.fillRect(o + x + fw, 13, 1, 1); }
        c.drawImage(img, o, 9, 16, 4, o, 9, 16, 4); // belt and hem, sitting on the knees
        c.drawImage(img, o, 6, 16, 3, o + fw, 6, 16, 3); // the shoulders hunched forward
        c.drawImage(img, o, 0, 16, 6, o + 2 * fw, 2, 16, 6); // the head low and well forward
      } else {
        c.drawImage(img, o, 13, 8, 3, o - 1, 13, 8, 3); // knees bent out to either side
        c.drawImage(img, o + 8, 13, 8, 3, o + 9, 13, 8, 3);
        c.drawImage(img, o, 12, 16, 1, o, 12, 16, 1); // the hem
        c.drawImage(img, o, 6, 16, 4, o, 8, 16, 4); // shoulders to belt, two rows lower
        c.drawImage(img, o, 0, 16, 6, o, 3, 16, 6); // the head ducked into the shoulders
      }
    }
  });
  for (let i = 0; i < n; i++) tex.add(i, 0, i * 16, 0, 16, 16);
}

/**
 * Circe and Calypso, and their islands' things (Dec 16): each goddess hand-drawn, 16x22, three poses (standing; at
 * work, an arm raised; holding something out: Circe her cup, Calypso her hand to her hair); their looms; Circe's
 * stone hall, her sty and the swine in it; Calypso's cave hung with vines, firelit within; and the raft.
 */
export function makeIsleGoddessTextures(scene: Phaser.Scene) {
  const goddess = (key: string, pal: { gown: string; gown2: string; hair: string; hair2: string; skin: string; trim: string }, circe: boolean) => {
    const t = canvasTex(scene, key, 16 * 3, 22, (c) => {
      for (let f = 0; f < 3; f++) {
        const o = f * 16, P = (x: number, y: number, w: number, h: number, col: string) => px(c, o + x, y, w, h, col);
        P(3, 20, 10, 2, "rgba(0,0,0,0.22)");
        // the long gown, to the ground, a border at its hem
        P(6, 11, 4, 2, pal.gown); P(5, 13, 6, 4, pal.gown); P(4, 17, 8, 3, pal.gown); P(4, 19, 8, 1, pal.trim); P(9, 12, 1, 7, pal.gown2); P(5, 17, 1, 2, pal.gown2);
        P(6, 7, 4, 4, pal.gown); P(6, 10, 4, 1, pal.trim); // bodice and girdle
        // hair: Circe's in two heavy braids down her front, Calypso's long and loose down her back, dark as deep water
        if (circe) { P(5, 1, 6, 3, pal.hair); P(5, 3, 1, 3, pal.hair); P(10, 3, 1, 3, pal.hair); P(5, 6, 1, 6, pal.hair2); P(10, 6, 1, 6, pal.hair2); P(5, 8, 1, 1, pal.hair); P(10, 9, 1, 1, pal.hair); P(5, 1, 6, 1, pal.trim); }
        else { P(5, 1, 6, 2, pal.hair); P(4, 3, 2, 10, pal.hair); P(10, 3, 2, 10, pal.hair); P(6, 1, 2, 1, pal.hair2); P(4, 12, 1, 3, pal.hair2); P(11, 12, 1, 3, pal.hair2); P(11, 2, 2, 1, "#e8e4d8"); }
        P(7, 6, 2, 1, pal.skin); P(6, 2, 4, 4, pal.skin); P(7, 3, 1, 1, "#2a1d14"); P(9, 3, 1, 1, "#2a1d14"); P(8, 4, 1, 1, "#c89070"); // face
        if (circe) P(6, 1, 4, 1, pal.hair);
        // arms, by pose
        if (f === 0) { P(5, 7, 1, 4, pal.skin); P(10, 7, 1, 4, pal.skin); }
        else if (f === 1) { P(5, 7, 1, 4, pal.skin); P(10, 4, 1, 4, pal.skin); P(11, 3, 1, 2, pal.skin); if (circe) { P(12, 0, 1, 6, "#8a6a3a"); P(12, 0, 1, 1, pal.trim); } } // Circe raises her wand
        else if (circe) { P(5, 7, 1, 4, pal.skin); P(10, 8, 3, 1, pal.skin); P(12, 6, 3, 2, "#d8a840"); P(13, 8, 1, 1, "#b08020"); P(12, 9, 3, 1, "#d8a840"); P(12, 6, 3, 1, "#6a1a3a"); } // the cup held out, dark wine in it
        else { P(5, 7, 1, 4, pal.skin); P(10, 4, 1, 4, pal.skin); P(11, 3, 1, 1, pal.skin); } // a hand to her hair
      }
    });
    for (let f = 0; f < 3; f++) t.add(f, 0, f * 16, 0, 16, 22);
  };
  goddess("circe", { gown: "#5a2a6a", gown2: "#3e1c4a", hair: "#7a2a18", hair2: "#a04020", skin: "#e8c0a0", trim: "#d8a840" }, true);
  goddess("calypso", { gown: "#2a7a8a", gown2: "#1c5a66", hair: "#1a2232", hair2: "#2c3a52", skin: "#ecc8aa", trim: "#e8e4d8" }, false);
  // Lemnos: Hypsipyle the queen (gold circlet), a woman in her dead husband's bronze, and one plain.
  goddess("hypsipyle", { gown: "#a8323a", gown2: "#7a2228", hair: "#3a2214", hair2: "#5a3a22", skin: "#e4b896", trim: "#e0b040" }, true);
  goddess("lemnian_a", { gown: "#b08a3a", gown2: "#7a5a22", hair: "#8a6a3a", hair2: "#c8a050", skin: "#d8a880", trim: "#6a4a1a" }, false);
  goddess("lemnian_b", { gown: "#c8b890", gown2: "#9a8a68", hair: "#2a1a10", hair2: "#4a3020", skin: "#d4a07a", trim: "#7a3a2a" }, false);
  // A loom: two uprights and a beam, the warp hanging with clay weights, the web woven partway down.
  const loom = (key: string, cloth: string, cloth2: string) => canvasTex(scene, key, 20, 26, (c) => {
    px(c, 1, 24, 18, 2, "rgba(0,0,0,0.2)");
    px(c, 2, 2, 2, 23, "#6a4a2a"); px(c, 16, 2, 2, 23, "#6a4a2a"); px(c, 2, 2, 1, 23, "#8a6a3a"); px(c, 1, 2, 18, 2, "#7a5a32"); px(c, 1, 2, 18, 1, "#9a7a4a");
    px(c, 4, 4, 12, 9, cloth); for (let y = 6; y < 13; y += 3) px(c, 4, y, 12, 1, cloth2);
    for (let x = 4; x < 16; x += 2) px(c, x, 13, 1, 7, "#d8d0b8");
    for (let x = 4; x < 16; x += 3) px(c, x, 20, 2, 2, "#a8603a");
  });
  loom("loom_circe", "#6a3a7a", "#d8a840"); loom("loom_calypso", "#3a8a9a", "#e8d8a0");
  // Circe's hall: a house of dressed grey stone in the clearing, a porch of two wooden columns, a dark doorway, a smoke
  // hole in the roof, and oak leaves overhanging.
  canvasTex(scene, "circehall", 64, 48, (c) => {
    const S = "#8a8478", SL = "#aaa496", SD = "#5a564e";
    px(c, 2, 45, 60, 3, "rgba(0,0,0,0.25)");
    px(c, 6, 18, 52, 28, S); for (let y = 20; y < 46; y += 4) { px(c, 6, y, 52, 1, SD); for (let x = 6 + ((y / 4) % 2) * 4; x < 58; x += 8) px(c, x, y, 1, 4, SD); }
    px(c, 6, 18, 52, 1, SL);
    px(c, 2, 10, 60, 9, "#6a5a3a"); px(c, 4, 7, 56, 3, "#7a6a46"); px(c, 8, 5, 48, 2, "#8a7a52"); px(c, 2, 18, 60, 1, "#4a3e28"); // the roof, thatched over beams
    px(c, 28, 3, 8, 3, "#3a3020"); // the smoke hole
    px(c, 24, 28, 16, 18, "#1a1410"); px(c, 24, 28, 16, 1, "#3a2a1a"); // the doorway
    px(c, 26, 38, 12, 8, "rgba(255,150,60,0.25)"); // the fire within
    for (const x of [18, 44]) { px(c, x, 22, 3, 24, "#8a5a32"); px(c, x, 22, 1, 24, "#aa7a4a"); px(c, x - 1, 21, 5, 2, "#6a4a2a"); } // porch columns
    for (const [x, y] of [[0, 0], [8, 2], [50, 0], [58, 3]]) { px(c, x, y, 7, 5, "#2e5a2a"); px(c, x + 1, y, 4, 2, "#4a7a3a"); } // oak leaves overhanging
  });
  // The sty: a pen of split rails, trodden mud, a trough.
  canvasTex(scene, "sty", 44, 26, (c) => {
    px(c, 1, 23, 42, 3, "rgba(0,0,0,0.2)");
    px(c, 2, 8, 40, 16, "#5a4632"); px(c, 4, 10, 10, 4, "#4a3826"); px(c, 26, 16, 12, 5, "#4a3826");
    for (const y of [6, 12]) px(c, 1, y, 42, 2, "#8a6a42"); px(c, 1, 22, 42, 2, "#8a6a42");
    for (const x of [1, 14, 28, 41]) { px(c, x, 4, 2, 20, "#6a4a2a"); px(c, x, 4, 1, 20, "#8a6a3a"); }
    px(c, 30, 9, 10, 3, "#7a5a3a"); px(c, 31, 9, 8, 1, "#3a2a1a"); // the trough
  });
  // A swine: two frames, rooting and looking up (with a man's eyes).
  { const t = canvasTex(scene, "swine", 32, 11, (c) => { for (const f of [0, 1]) {
      const o = f * 16, B = "#c89a8a", BD = "#9a6a5a", BL = "#e0b8a8";
      px(c, o + 2, 9, 12, 2, "rgba(0,0,0,0.2)");
      px(c, o + 3, 3, 9, 5, B); px(c, o + 3, 3, 9, 1, BL); px(c, o + 4, 7, 2, 2, BD); px(c, o + 9, 7, 2, 2, BD); px(c, o + 2, 4, 1, 2, BD); // body, legs, tail
      const hy = f ? 2 : 4; px(c, o + 11, hy, 4, 4, B); px(c, o + 14, hy + 2, 2, 2, "#d8a898"); px(c, o + 15, hy + 2, 1, 1, BD); px(c, o + 12, hy - 1, 2, 1, BD); // head, snout, ear
      px(c, o + 12, hy + 1, 1, 1, "#2a1d14");
    } });
    t.add(0, 0, 0, 0, 16, 11); t.add(1, 0, 16, 0, 16, 11); }
  // Calypso's cave: a rock face, its mouth hung with vines heavy with grapes, firelight and cedar smoke within.
  canvasTex(scene, "calypsocave", 60, 42, (c) => {
    const R = "#8a7e6e", RL = "#a89c88", RD = "#5a5246";
    px(c, 2, 39, 56, 3, "rgba(0,0,0,0.25)");
    px(c, 4, 10, 52, 30, R); px(c, 10, 5, 40, 5, R); px(c, 18, 2, 24, 3, R); px(c, 4, 10, 52, 1, RL); px(c, 10, 5, 40, 1, RL); px(c, 18, 2, 24, 1, RL);
    for (const [x, y] of [[8, 16], [48, 14], [12, 32], [46, 30], [26, 6]]) px(c, x, y, 3, 1, RD);
    const mouth = [5, 7, 8, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10];
    for (const [i, h] of mouth.entries()) px(c, 30 - h, 19 + i, h * 2, 1, i > 12 ? "#3a1e10" : "#1a120c");
    px(c, 24, 33, 12, 6, "rgba(255,140,50,0.4)"); px(c, 28, 35, 4, 3, "#ffa040"); px(c, 29, 34, 2, 1, "#ffe080"); // the fire
    px(c, 28, 12, 2, 2, "rgba(220,220,220,0.5)"); px(c, 30, 9, 3, 2, "rgba(220,220,220,0.35)"); // smoke
    for (const x of [14, 18, 22, 37, 41, 45]) { const len = 8 + ((x * 7) % 9); px(c, x, 12, 1, len, "#3a6a2a"); px(c, x - 1, 14, 3, 2, "#4a7a32"); px(c, x + 1, 13 + len - 4, 2, 3, "#5a2a5a"); px(c, x - 1, 13 + len - 2, 2, 2, "#6a3a6a"); } // vines and grapes
    px(c, 10, 11, 40, 3, "#3a6a2a"); px(c, 12, 10, 36, 1, "#5a8a3a");
  });
  // The raft: logs lashed with withies, a short mast and a sail of her weaving.
  canvasTex(scene, "raft", 40, 30, (c) => {
    px(c, 1, 27, 38, 3, "rgba(0,0,0,0.2)");
    for (let i = 0; i < 6; i++) { px(c, 2, 16 + i * 2, 36, 2, i % 2 ? "#8a6a42" : "#a07a4a"); px(c, 2, 16 + i * 2, 36, 1, "#b88a58"); }
    for (const x of [8, 20, 32]) px(c, x, 16, 1, 12, "#5a3a1a");
    px(c, 19, 1, 2, 16, "#6a4a2a"); px(c, 12, 3, 16, 10, "#e8e0c8"); px(c, 12, 3, 16, 1, "#3a8a9a"); px(c, 12, 12, 16, 1, "#c8c0a8"); px(c, 14, 6, 12, 1, "#d8d0b8");
  });
}

/**
 * The Lion Gate (Dec 16): two great jambs of conglomerate, a lintel of one stone, and in the relieving triangle above
 * it the two lions standing against a column, their forepaws on its altar-base. The passage between is left open: you
 * walk through it, under the lintel. 72x52.
 */
export function makeLionGateTexture(scene: Phaser.Scene) {
  canvasTex(scene, "liongate", 72, 52, (c) => {
    const S = "#b8a888", SL = "#d4c6a6", SD = "#8a7e64", SDD = "#6a6048";
    px(c, 2, 49, 68, 3, "rgba(0,0,0,0.22)");
    for (const x0 of [0, 60]) { // the jambs, each of a few huge blocks
      px(c, x0, 20, 12, 30, S); px(c, x0, 20, 12, 1, SL); px(c, x0, 20, 1, 30, SL); px(c, x0 + 11, 20, 1, 30, SD);
      px(c, x0, 33, 12, 1, SDD); px(c, x0 + 5, 20, 1, 13, SDD); px(c, x0 + 3, 34, 1, 16, SDD);
    }
    px(c, 0, 14, 72, 7, S); px(c, 0, 14, 72, 1, SL); px(c, 0, 20, 72, 1, SDD); px(c, 0, 14, 1, 7, SL); // the lintel
    for (const [x, w] of [[0, 14], [58, 14]]) { px(c, x, 4, w, 10, S); px(c, x, 4, w, 1, SL); px(c, x, 9, w, 1, SDD); } // courses of wall either side
    // The relieving triangle, its slab carved: the column on its base, a lion either side.
    for (let y = 0; y < 14; y++) { const half = Math.round(((y + 1) / 14) * 22); px(c, 36 - half, y, half * 2, 1, "#c8b896"); }
    px(c, 34, 4, 4, 9, "#9a8a6a"); px(c, 33, 3, 6, 1, "#8a7a5a"); px(c, 32, 12, 8, 2, "#8a7a5a"); // column, capital, base
    const lion = (x: number, dir: number) => { // rearing, forepaws on the base, head toward you
      px(c, x, 6, 7 * dir, 5, "#a89676"); // body, raised
      px(c, x + 6 * dir - (dir < 0 ? 1 : 0), 9, 2 * dir || 2, 4, "#a89676"); px(c, x, 11, 2 * dir || 2, 2, "#a89676"); // legs
      px(c, x + 6 * dir - (dir < 0 ? 2 : 0), 4, 3, 4, "#9a8868"); // the head (long gone; a stump)
      px(c, x, 6, 7 * dir, 1, "#c2b08e");
    };
    lion(24, 1); lion(48, -1);
    px(c, 0, 0, 72, 1, "rgba(0,0,0,0)");
  });
  // Any other citadel's gate: the same great jambs and lintel, and above it a plain relieving stone between courses.
  canvasTex(scene, "citadelgate", 72, 52, (c) => {
    const S = "#b4aa98", SL = "#d0c8b4", SD = "#888070", SDD = "#666050";
    px(c, 2, 49, 68, 3, "rgba(0,0,0,0.22)");
    for (const x0 of [0, 60]) { px(c, x0, 20, 12, 30, S); px(c, x0, 20, 12, 1, SL); px(c, x0, 20, 1, 30, SL); px(c, x0 + 11, 20, 1, 30, SD); px(c, x0, 31, 12, 1, SDD); px(c, x0 + 6, 32, 1, 18, SDD); }
    px(c, 0, 14, 72, 7, S); px(c, 0, 14, 72, 1, SL); px(c, 0, 20, 72, 1, SDD);
    for (const [x, w] of [[0, 14], [58, 14]]) { px(c, x, 4, w, 10, S); px(c, x, 4, w, 1, SL); px(c, x, 9, w, 1, SDD); }
    for (let y = 0; y < 14; y++) { const half = Math.round(((y + 1) / 14) * 22); px(c, 36 - half, y, half * 2, 1, "#a49a86"); }
    for (const [x, y, w] of [[30, 4, 8], [24, 8, 9], [36, 9, 10], [20, 12, 12], [34, 12, 14]]) px(c, x, y, w, 1, SDD); // the stones that fill it
  });
}

/**
 * (Dec 27, George: the open sea) A whale's shadow under the water, its breach, its flukes going down, its spout; and
 * the merfolk, a woman and a man of the Tritons' kind, from the waist up above the waves (two frames, 16×20 each).
 */
export function makeSeaTextures(scene: Phaser.Scene) {
  canvasTex(scene, "whaleShadow", 48, 18, (c) => {
    for (let y = 0; y < 18; y++) { const t = (y - 8.5) / 9, hw = Math.round(19 * Math.sqrt(Math.max(0, 1 - t * t))); if (hw > 0) px(c, 26 - hw, y, hw * 2, 1, "rgba(16,34,52,0.55)"); }
    px(c, 0, 5, 6, 2, "rgba(16,34,52,0.5)"); px(c, 0, 11, 6, 2, "rgba(16,34,52,0.5)"); px(c, 4, 7, 4, 4, "rgba(16,34,52,0.55)"); /* the flukes */
    px(c, 30, 3, 5, 1, "rgba(16,34,52,0.4)"); px(c, 30, 14, 5, 1, "rgba(16,34,52,0.4)"); /* the long fins */
  });
  canvasTex(scene, "whaleBreach", 28, 40, (c) => {
    const B = "#3c4a58", D = "#2a343e", P = "#c8ccd0", Wt = "#eef6fa";
    px(c, 10, 2, 8, 2, B); px(c, 9, 4, 10, 2, B); px(c, 8, 6, 12, 28, B); px(c, 8, 6, 1, 28, D); px(c, 19, 6, 1, 28, D);
    for (let y = 8; y < 26; y += 2) px(c, 11, y, 6, 1, P); /* the grooves of the throat */
    px(c, 10, 9, 1, 1, "#101418"); px(c, 17, 9, 1, 1, "#101418");
    for (let i = 0; i < 7; i++) { px(c, 7 - i, 14 + i * 2, 2, 2, P); px(c, 19 + i, 14 + i * 2, 2, 2, P); } /* the long white fins */
    px(c, 0, 34, 28, 2, Wt); px(c, 2, 36, 6, 2, Wt); px(c, 11, 36, 7, 2, Wt); px(c, 21, 36, 5, 2, Wt); px(c, 4, 31, 3, 3, Wt); px(c, 21, 30, 3, 4, Wt); px(c, 13, 38, 3, 2, Wt);
  });
  canvasTex(scene, "whaleFluke", 24, 12, (c) => {
    const B = "#3c4a58", P = "#c8ccd0";
    px(c, 10, 4, 4, 6, B); px(c, 2, 1, 8, 3, B); px(c, 14, 1, 8, 3, B); px(c, 0, 0, 3, 2, B); px(c, 21, 0, 3, 2, B); px(c, 4, 3, 5, 1, P); px(c, 15, 3, 5, 1, P);
    px(c, 3, 10, 18, 2, "#eef6fa"); px(c, 8, 9, 2, 1, "#eef6fa"); px(c, 14, 9, 2, 1, "#eef6fa");
  });
  canvasTex(scene, "whaleSpout", 10, 18, (c) => {
    const Wt = "rgba(238,246,250,0.85)";
    px(c, 4, 4, 2, 13, Wt); px(c, 2, 2, 2, 4, Wt); px(c, 6, 2, 2, 4, Wt); px(c, 0, 0, 3, 2, Wt); px(c, 7, 0, 3, 2, Wt); px(c, 3, 1, 4, 2, Wt);
  });
  const t = canvasTex(scene, "seafolk", 32, 20, (c) => {
    const Wv = "rgba(220,240,250,0.8)", sea = "rgba(40,90,120,0.35)";
    for (const [o, f] of [[0, 0], [16, 1]] as [number, number][]) {
      const skin = f ? "#b8946a" : "#d8b898", hair = f ? "#2a5a48" : "#3a7a64", tail = f ? "#2e6a78" : "#3a8a6a", tl = f ? "#4a8a98" : "#5aaa86";
      px(c, o + 11, 6, 4, 2, tail); px(c, o + 12, 8, 2, 5, tail); px(c, o + 10, 5, 2, 1, tl); px(c, o + 14, 5, 2, 1, tl); /* the tail fin, flicked up behind */
      px(c, o + 5, 7, 6, 8, skin); px(c, o + 5, 13, 6, 2, tail); px(c, o + 6, 13, 1, 1, tl); px(c, o + 9, 14, 1, 1, tl);
      px(c, o + 6, 2, 4, 4, skin); px(c, o + 7, 4, 1, 1, "#1a2a2a"); px(c, o + 9, 4, 1, 1, "#1a2a2a");
      if (f) { px(c, o + 6, 1, 4, 2, hair); px(c, o + 5, 2, 1, 3, hair); px(c, o + 6, 5, 4, 2, hair); px(c, o + 2, 3, 1, 12, "#c8a040"); px(c, o + 1, 2, 3, 1, "#c8a040"); } /* beard; a trident */
      else { px(c, o + 5, 1, 6, 2, hair); px(c, o + 4, 2, 2, 9, hair); px(c, o + 10, 2, 2, 7, hair); px(c, o + 6, 9, 4, 1, "#e8e0d0"); } /* long hair; a string of shells */
      px(c, o + 3, 8, 2, 4, skin); px(c, o + 11, 8, 2, 4, skin); /* arms */
      px(c, o + 0, 15, 16, 5, sea); px(c, o + 1, 15, 5, 1, Wv); px(c, o + 9, 15, 6, 1, Wv); px(c, o + 4, 16, 8, 1, Wv);
    }
  });
  t.add(0, 0, 0, 0, 16, 20); t.add(1, 0, 16, 0, 16, 20);
}
