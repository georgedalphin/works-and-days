// The art of the road down (katabasis): Cerberus, Kampe, the sinners of Tartarus, Charon, the thrones of Dis, and the
// painted ground of the underworld. Flat pixel art in the game's way: no smooth circles, no rotated sprites.
import Phaser from "phaser";
import { disc, pline, ppoly, leafy } from "./textures";

type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function tex(scene: Phaser.Scene, key: string, w: number, h: number, frames: number, draw: (c: Ctx, o: number, f: number) => void) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w * frames, h)!; const c = t.getContext(); c.imageSmoothingEnabled = false;
  for (let f = 0; f < frames; f++) draw(c, f * w, f);
  t.refresh(); for (let f = 0; f < frames; f++) t.add(f, 0, f * w, 0, w, h);
}
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/** The underworld's map, in tiles (64 × 48). Regions the scene uses too. */
export const UW = { w: 64, h: 48 };
export const UWR = {
  shore: { x0: 2, y0: 2, x1: 61, y1: 7 },
  styx: { y0: 8, y1: 13 },
  asphodel: { x0: 17, y0: 14, x1: 47, y1: 33 },
  tartarus: { x0: 1, y0: 14, x1: 13, y1: 46 },
  elysium: { x0: 49, y0: 14, x1: 62, y1: 40 },
  dis: { x0: 22, y0: 36, x1: 42, y1: 46 }, // the walls
  disGate: { x: 32, y: 36 },
  bridge: { y0: 28, y1: 30 }, // over the Phlegethon (x 14–16)
  elyGap: { y0: 27, y1: 30 }, // the way into Elysium (x 47–48)
  lethe: { x: 21, y: 18 }, mnemosyne: { x: 57, y: 19 },
  cross: { x: 32, y: 28 },
  kampeGate: { x: 4, y: 44 },
};
/** The four parts of the meadows (katabasis ZONES), as tile rectangles. */
export const ZONE_RECTS = [
  { x0: 17, y0: 14, x1: 27, y1: 23 }, { x0: 37, y0: 14, x1: 47, y1: 23 }, { x0: 27, y0: 24, x1: 37, y1: 33 }, { x0: 17, y0: 26, x1: 26, y1: 33 },
];

/** Which tiles are solid: rock round the edges, the Styx, the Phlegethon (but its bridge), the hedge of Elysium (but its gap), the walls of Dis (but its gate), and the bronze gate of the Titans. */
export function uwSolid(x: number, y: number, disOpen: boolean): boolean {
  const { w, h } = UW;
  if (x <= 0 || y <= 0 || x >= w - 1 || y >= h - 1) return true;
  if (y <= 1) return true;
  if (y >= UWR.styx.y0 && y <= UWR.styx.y1) return true;
  if (y >= 14 && (x === 14 || x === 15) && !(y >= UWR.bridge.y0 && y <= UWR.bridge.y1)) return true; // the Phlegethon
  if (y >= 14 && y <= 41 && x === 48 && !(y >= UWR.elyGap.y0 && y <= UWR.elyGap.y1)) return true; // Elysium's hedge
  if (y >= 41 && x >= 47) return true; // rock beyond Elysium
  if (y >= 34 && y <= 35 && x >= 16 && x <= 47 && !(x >= 21 && x <= 43)) return true; // rock between the meadows' foot and Dis
  const D = UWR.dis;
  const wall = (x === D.x0 || x === D.x1) && y >= D.y0 && y <= D.y1 || (y === D.y0 || y === D.y1) && x >= D.x0 && x <= D.x1;
  if (wall && !(y === D.y0 && x >= UWR.disGate.x - 1 && x <= UWR.disGate.x + 1 && disOpen)) return true;
  if (x >= 2 && x <= 6 && y >= 45) return true; // the Titans' gate in the rock
  return false;
}

export function makeUnderTextures(scene: Phaser.Scene) {
  // ---- Cerberus: black, three heads on one great chest, a mane of snakes, a serpent for a tail. 52 × 38; frames 0–1 awake (heads swaying), 2 asleep.
  tex(scene, "cerberus", 52, 38, 3, (c, o, f) => {
    const K = "#1a1614", D = "#2e2622", M = "#463a32", L = "#5e5048", E = f === 2 ? "#2e2622" : "#ff3a1a", T = "#e8dcc8", S = "#3a5a2a", SL = "#5a7a3a";
    px(c, o + 6, 35, 40, 2, "rgba(0,0,0,0.3)");
    const sl = f === 2 ? 6 : 0; // asleep: everything lower
    // the serpent tail, curling up behind
    pline(c, o + 42, 26, o + 48, 20 + (f === 1 ? 1 : 0) + sl / 2, S, 2); pline(c, o + 48, 20 + sl / 2, o + 46, 13 + (f === 1 ? 2 : 0) + sl, S, 2); px(c, o + 45, 12 + sl + (f === 1 ? 2 : 0), 3, 2, SL);
    // body, legs
    px(c, o + 14, 20 + sl, 30, 11 - (sl ? 2 : 0), D); px(c, o + 14, 20 + sl, 30, 2, M); px(c, o + 14, 29, 30, 2, K);
    if (!sl) for (const [x, k] of [[15, f], [21, 1 - f], [35, 1 - f], [40, f]] as [number, number][]) { px(c, o + x, 30, 4, 5 - k, K); px(c, o + x - 1, 34 - k, 5, 1, K); }
    else { px(c, o + 12, 32, 8, 3, K); px(c, o + 34, 32, 10, 3, K); }
    // the mane of snakes on the shoulders
    for (let i = 0; i < 6; i++) { const x = 13 + i * 3, y = 18 + sl - (i % 2); px(c, o + x, y, 2, 3, S); px(c, o + x, y - 1, 1, 1, SL); }
    // three heads: left, middle (raised), right; each a broad skull, a muzzle, red eyes, teeth
    const head = (x: number, y: number, face: -1 | 0 | 1) => {
      y += sl;
      px(c, o + x, y, 11, 8, D); px(c, o + x + 1, y, 9, 2, M); px(c, o + x, y + 7, 11, 1, K);
      px(c, o + x + 1, y - 2, 2, 3, K); px(c, o + x + 8, y - 2, 2, 3, K); // ears
      const mx = face < 0 ? x - 4 : face > 0 ? x + 8 : x + 2; px(c, o + mx, y + 4, 7, 4, D); px(c, o + mx, y + 7, 7, 1, K); px(c, o + mx + (face < 0 ? 0 : 6), y + 4, 1, 1, K); // muzzle, nose
      if (f !== 2) { px(c, o + mx + 1, y + 7, 1, 2, T); px(c, o + mx + 5, y + 7, 1, 2, T); px(c, o + mx + 1, y + 8, 5, 1, "#7a1a14"); } // the mouth open, teeth
      px(c, o + x + 2, y + 3, 2, 1, E); px(c, o + x + 7, y + 3, 2, 1, E);
    };
    const sw = f === 1 ? 1 : 0;
    head(4, 11 + sw, -1); head(18, 5 - sw, 0); head(31, 11 + sw, 1);
    px(c, o + 10, 18 + sl, 8, 4, D); px(c, o + 27, 18 + sl, 8, 4, D); px(c, o + 21, 13 + sl, 7, 8, D); // necks
    if (f === 2) { px(c, o + 22, 2, 1, 1, "#c8c8d8"); px(c, o + 25, 0, 2, 2, "#c8c8d8"); } // breath, asleep
  });
  // ---- Kampe: a woman to the waist, below it coils of a dragon, a scorpion's tail raised, a girdle of beasts' heads, dark wings. 48 × 46.
  tex(scene, "kampe", 48, 46, 2, (c, o, f) => {
    const S = "#3a4a2a", SL = "#5a6a3a", SD = "#22301a", W = "#2a1e2a", WL = "#4a3a4a", SK = "#9a8a7a", H = "#1a2a12", R = "#c83a1a";
    px(c, o + 6, 43, 36, 2, "rgba(0,0,0,0.3)");
    // wings, half spread
    ppoly(c, [[o + 22, 14], [o + 4, 4 + f], [o + 2, 20], [o + 18, 22]], W); ppoly(c, [[o + 26, 14], [o + 44, 4 + f], [o + 46, 20], [o + 30, 22]], W);
    pline(c, o + 4, 5 + f, o + 18, 21, WL); pline(c, o + 44, 5 + f, o + 30, 21, WL);
    // coils
    for (const [x, y, w] of [[10, 34, 28], [8, 38, 32], [14, 30, 20]] as [number, number, number][]) { px(c, o + x, y, w, 4, S); px(c, o + x, y, w, 1, SL); px(c, o + x, y + 3, w, 1, SD); for (let k = x + 2; k < x + w; k += 4) px(c, o + k, y + 1, 1, 2, SD); }
    // the scorpion tail rising behind, the sting over her head
    pline(c, o + 38, 34, o + 44, 26, SD, 3); pline(c, o + 44, 26, o + 42, 14, SD, 3); pline(c, o + 42, 14, o + 36, 8 - f, SD, 2); px(c, o + 34, 7 - f, 3, 2, R);
    // the girdle of beasts' heads
    for (let i = 0; i < 5; i++) { const x = 15 + i * 4; px(c, o + x, 27, 3, 3, i % 2 ? "#6a5a3a" : "#4a3a2a"); px(c, o + x, 28, 1, 1, R); }
    // the woman: torso, arms, a head of snakes for hair
    px(c, o + 18, 16, 12, 11, SK); px(c, o + 18, 16, 12, 1, "#b8a898"); px(c, o + 15, 17, 3, 8, SK); px(c, o + 30, 17, 3, 8, SK); px(c, o + 14, 24 - f, 2, 2, "#e8e0d0"); px(c, o + 32, 24 - f, 2, 2, "#e8e0d0");
    px(c, o + 20, 7, 8, 9, SK); px(c, o + 21, 11, 2, 1, R); px(c, o + 25, 11, 2, 1, R); px(c, o + 22, 14, 4, 1, "#4a2a1a");
    for (const [x, y] of [[18, 6], [20, 4], [23, 3], [26, 4], [28, 6], [17, 9], [29, 9]]) { px(c, o + x, y + (f && x % 2 ? 1 : 0), 2, 3, H); px(c, o + x, y - 1 + (f && x % 2 ? 1 : 0), 1, 1, SL); }
  });
  // ---- Charon and his boat. 44 × 22; two frames (the pole).
  tex(scene, "charon", 44, 22, 2, (c, o, f) => {
    const B = "#3a2a1e", BL = "#5a4230", BD = "#22180e", R = "#2a2a30", RL = "#4a4a52";
    ppoly(c, [[o + 2, 14], [o + 42, 14], [o + 38, 20], [o + 6, 20]], B); px(c, o + 3, 14, 38, 1, BL); px(c, o + 6, 19, 32, 1, BD); px(c, o + 40, 11, 2, 4, B);
    px(c, o + 18, 4, 6, 10, R); px(c, o + 19, 4, 1, 10, RL); px(c, o + 18, 1, 6, 4, R); px(c, o + 19, 2, 4, 2, "#8a8070"); px(c, o + 20, 3, 1, 1, "#e8a020"); px(c, o + 22, 3, 1, 1, "#e8a020"); // a hooded old man, eyes of fire
    pline(c, o + 26 - f * 2, 0, o + 30 + f * 2, 21, "#6a5a3a");
  });
  // ---- the thrones of Hades and Persephone, and the two of them seated. 56 × 34.
  tex(scene, "thrones", 56, 34, 1, (c, o) => {
    const throne = (x: number, col: string, lit: string) => { px(c, o + x, 4, 18, 26, col); px(c, o + x, 4, 18, 2, lit); px(c, o + x - 2, 18, 22, 4, col); px(c, o + x, 30, 18, 2, "#0a0808"); px(c, o + x + 2, 0, 2, 4, lit); px(c, o + x + 14, 0, 2, 4, lit); };
    throne(4, "#2a2228", "#4a3a44"); throne(34, "#2a2228", "#4a3a44");
    // Hades: a dark bearded king with a cap and a staff of two prongs
    px(c, o + 9, 12, 8, 14, "#1a1a20"); px(c, o + 10, 6, 6, 6, "#c8b8a0"); px(c, o + 10, 10, 6, 3, "#2a2224"); px(c, o + 10, 4, 6, 2, "#3a3a42"); px(c, o + 11, 8, 1, 1, "#1a1a1a"); px(c, o + 14, 8, 1, 1, "#1a1a1a");
    px(c, o + 18, 2, 1, 26, "#8a7a5a"); px(c, o + 17, 1, 1, 3, "#c8b070"); px(c, o + 19, 1, 1, 3, "#c8b070");
    // Persephone: pale, a crown of leaves, a red-purple robe, the pomegranate in her hand
    px(c, o + 39, 12, 8, 14, "#5a1a3a"); px(c, o + 39, 12, 8, 1, "#7a2a50"); px(c, o + 40, 6, 6, 6, "#e8d8c8"); px(c, o + 40, 5, 6, 2, "#3a2418"); px(c, o + 39, 4, 8, 1, "#4a6a2a"); px(c, o + 41, 8, 1, 1, "#2a1a1a"); px(c, o + 44, 8, 1, 1, "#2a1a1a");
    px(c, o + 47, 18, 3, 3, "#b8182a"); px(c, o + 47, 18, 1, 1, "#f05060");
  });
  // ---- Sisyphus and his stone on the slope: frames 0–3 up the hill, 4 the stone at the foot again. 44 × 30.
  tex(scene, "sisyphus", 44, 30, 5, (c, o, f) => {
    ppoly(c, [[o + 0, 29], [o + 44, 29], [o + 44, 6], [o + 36, 6]], "#5a2a1a"); pline(c, o + 0, 29, o + 36, 6, "#7a3a22", 1);
    const t = f === 4 ? 0 : f / 3 * 0.8, sx = 6 + t * 26, sy = 25 - t * 17; // the stone's foot on the slope
    disc(c, o + sx + 3, sy - 4, 5, 5, "#6a625a"); px(c, o + sx + 1, sy - 7, 3, 2, "#8a827a"); px(c, o + sx + 3, sy - 1, 4, 1, "#3a3430");
    const mx = f === 4 ? 2 : sx - 5, my = f === 4 ? 26 : sy + 2; // the man, leaning in (or walking down after it)
    px(c, o + mx, my - 9, 3, 6, "#b8987a"); px(c, o + mx + 1, my - 12, 3, 3, "#b8987a"); px(c, o + mx + 2, my - 8, 4, 2, "#b8987a"); px(c, o + mx - 1, my - 3, 2, 3, "#8a6a4a"); px(c, o + mx + 2, my - 3, 2, 3, "#8a6a4a"); px(c, o + mx, my - 6, 3, 2, "#6a5040");
  });
  // ---- Tantalus in his pool under the tree. 34 × 38; frame 1 the branches lifted away from his hand.
  tex(scene, "tantalus", 34, 38, 2, (c, o, f) => {
    disc(c, o + 17, 31, 14, 5, "#2a4a5a"); disc(c, o + 17, 31, 11, 3, "#3a6a7a"); px(c, o + 6, 31, 22, 1, "#5a8a9a");
    px(c, o + 15, 25, 4, 4, "#c8a888"); px(c, o + 15, 24, 4, 1, "#5a3a2a"); px(c, o + 18, 20 - f * 2, 1, 6 + f * 2, "#c8a888"); // his head above the water, an arm reaching
    pline(c, o + 4, 37, o + 6, 8, "#4a3020", 2); leafy(c, [[10, 6 - f * 2, 6], [20, 4 - f * 3, 7]], "#2a4a1a", "#3a6a2a", "#5a8a3a", 9);
    for (const [x, y, col] of [[9, 9, "#d8b040"], [14, 7, "#b8182a"], [20, 8, "#d8b040"], [24, 5, "#7a2a6a"]] as [number, number, string][]) px(c, o + x, y - f * 3, 2, 2, col);
  });
  // ---- Ixion on his wheel of fire: four frames, the spokes drawn at four turns (not a rotated sprite). 30 × 32.
  tex(scene, "ixion", 30, 32, 4, (c, o, f) => {
    const cx = 15, cy = 15, R = 12; px(c, o + 13, 27, 4, 5, "#3a2418");
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI + f * Math.PI / 8; pline(c, o + cx - Math.cos(a) * R, cy - Math.sin(a) * R, o + cx + Math.cos(a) * R, cy + Math.sin(a) * R, "#8a3a1a"); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R); px(c, o + x - 1, y - 1, 2, 2, (i + f) % 3 ? "#e86a1a" : "#ffd040"); }
    px(c, o + cx - 2, cy - 6, 4, 10, "#c8a080"); px(c, o + cx - 2, cy - 9, 4, 3, "#c8a080"); px(c, o + cx - 7, cy - 6, 5, 1, "#c8a080"); px(c, o + cx + 2, cy - 6, 5, 1, "#c8a080"); px(c, o + cx - 3, cy + 4, 2, 5, "#c8a080"); px(c, o + cx + 1, cy + 4, 2, 5, "#c8a080");
  });
  // ---- the Danaids and their cracked jar. 48 × 26; two frames.
  tex(scene, "danaids", 48, 26, 2, (c, o, f) => {
    px(c, o + 20, 6, 12, 16, "#9a6a3a"); px(c, o + 22, 4, 8, 3, "#9a6a3a"); px(c, o + 21, 6, 2, 16, "#b88a5a"); pline(c, o + 26, 8, o + 25, 21, "#3a2418"); px(c, o + 25, 22, 2, 3, "#5a8aa8"); px(c, o + 21, 24, 10, 1, "#3a6a88");
    const maid = (x: number, up: number) => { px(c, o + x, 10, 5, 12, "#d8d0c0"); px(c, o + x + 1, 6, 3, 4, "#c8a080"); px(c, o + x + 1, 5, 3, 1, "#3a2418"); px(c, o + x + 1, 2 + up, 4, 4, "#8a5a3a"); px(c, o + x + 2, 2 + up, 1, 1, "#b88a5a"); };
    maid(8, f); maid(36, 1 - f); maid(2, 1 - f);
  });
  // ---- Tityos pinned across the ground, and the two vultures. 60 × 22; two frames.
  tex(scene, "tityos", 60, 22, 2, (c, o, f) => {
    px(c, o + 4, 12, 50, 8, "#8a6a5a"); px(c, o + 4, 12, 50, 1, "#a88a7a"); px(c, o + 50, 10, 8, 10, "#8a6a5a"); px(c, o + 52, 13, 2, 1, "#2a1a1a"); for (const x of [10, 24, 40]) px(c, o + x, 10, 2, 12, "#4a4440");
    const vul = (x: number, up: number) => { px(c, o + x, 6 - up, 6, 6, "#2a2420"); px(c, o + x + 5, 4 - up, 3, 3, "#c8a8a0"); px(c, o + x + 7, 5 - up, 2, 1, "#e8c040"); if (up) { px(c, o + x - 3, 3, 4, 2, "#2a2420"); px(c, o + x + 5, 1, 4, 2, "#2a2420"); } };
    vul(22, f); vul(32, 1 - f);
  });
  // ---- the pomegranate tree in Persephone's garden. 30 × 34.
  tex(scene, "pomtree", 30, 34, 1, (c, o) => { px(c, o + 14, 20, 3, 13, "#4a2e1e"); leafy(c, [[10, 14, 8], [20, 12, 8], [15, 8, 7]], "#1e3a1a", "#2e5a26", "#4a7a3a", 4); for (const [x, y] of [[8, 14], [14, 10], [21, 15], [17, 17], [11, 19]]) { px(c, o + x, y, 3, 3, "#b8182a"); px(c, o + x, y, 1, 1, "#f05060"); } });
  // ---- fruit trees of Elysium (golden apples). 28 × 32.
  tex(scene, "elytree", 28, 32, 1, (c, o) => { px(c, o + 13, 18, 3, 13, "#5a3a22"); leafy(c, [[9, 13, 8], [19, 11, 8], [14, 7, 7]], "#3a6a2a", "#5a9a3a", "#8aca5a", 6); for (const [x, y] of [[7, 13], [13, 9], [20, 14], [16, 16]]) { px(c, o + x, y, 3, 3, "#e8d040"); px(c, o + x, y, 1, 1, "#fff8c0"); } });
  // ---- black poplars (Persephone's grove in the meadows). 14 × 34.
  tex(scene, "blackpoplar", 14, 34, 1, (c, o) => { px(c, o + 6, 26, 2, 8, "#1a1412"); disc(c, o + 7, 14, 6, 14, "#141a18"); disc(c, o + 6, 12, 4, 10, "#1e2622"); px(c, o + 4, 6, 2, 2, "#2a342e"); });
  // ---- the white cypress by Lethe. 12 × 32.
  tex(scene, "whitecypress", 12, 32, 1, (c, o) => { px(c, o + 5, 26, 2, 6, "#8a8a88"); disc(c, o + 6, 14, 5, 13, "#d8dcd8"); disc(c, o + 5, 12, 3, 9, "#f0f2f0"); });
  // ---- the triple Hecate at the crossroads: a pillar with three faces, torches flickering. 20 × 30; two frames.
  tex(scene, "hekataion", 20, 30, 2, (c, o, f) => {
    px(c, o + 6, 26, 8, 4, "#5a5a60"); px(c, o + 7, 8, 6, 18, "#9a9aa0"); px(c, o + 7, 8, 1, 18, "#bababf"); px(c, o + 6, 4, 8, 5, "#9a9aa0"); px(c, o + 7, 6, 1, 1, "#2a2a30"); px(c, o + 12, 6, 1, 1, "#2a2a30"); px(c, o + 9, 6, 2, 1, "#2a2a30");
    for (const x of [2, 16]) { px(c, o + x, 10, 2, 10, "#6a4a2a"); px(c, o + x - 1, 6 + f, 4, 4, f ? "#ffd040" : "#ff8a20"); px(c, o + x, 7 + f, 2, 2, "#fff0a0"); }
  });
  // ---- the bronze doors of the Titans' prison, in the rock. 44 × 36.
  tex(scene, "titangate", 44, 36, 1, (c, o) => {
    ppoly(c, [[o + 0, 36], [o + 0, 6], [o + 10, 0], [o + 34, 0], [o + 44, 6], [o + 44, 36]], "#2a2220"); px(c, o + 10, 8, 24, 28, "#8a5a22"); px(c, o + 10, 8, 24, 1, "#c8902e"); px(c, o + 21, 8, 2, 28, "#4a2e12");
    for (const y of [14, 22, 30]) { px(c, o + 10, y, 24, 1, "#5a3a16"); for (const x of [13, 18, 26, 31]) px(c, o + x, y - 2, 2, 2, "#c8902e"); }
  });
  // ---- the gate of Dis, in its black walls. 40 × 34.
  tex(scene, "disgate", 40, 34, 2, (c, o, f) => {
    px(c, o + 0, 4, 40, 30, "#1a1618"); px(c, o + 0, 4, 40, 2, "#3a3034"); px(c, o + 4, 0, 6, 6, "#1a1618"); px(c, o + 30, 0, 6, 6, "#1a1618");
    if (f === 0) { px(c, o + 12, 12, 16, 22, "#3a2a22"); px(c, o + 19, 12, 2, 22, "#1a1210"); px(c, o + 12, 12, 16, 1, "#6a5040"); }
    else { px(c, o + 12, 12, 16, 22, "#080606"); px(c, o + 12, 12, 2, 22, "#3a2a22"); px(c, o + 26, 12, 2, 22, "#3a2a22"); }
    px(c, o + 10, 10, 20, 2, "#5a4a3a");
  });
  // ---- the mouth of the cave of the dead (in the wild): a cleft in black rock, steps going down, a torch-post of Hecate. 44 × 30.
  tex(scene, "deepmouth", 44, 30, 2, (c, o, f) => {
    ppoly(c, [[o + 0, 30], [o + 4, 10], [o + 14, 2], [o + 30, 2], [o + 40, 10], [o + 44, 30]], "#2a2624"); ppoly(c, [[o + 12, 30], [o + 16, 12], [o + 28, 12], [o + 32, 30]], "#060404");
    px(c, o + 14, 2, 16, 2, "#4a4440"); for (let i = 0; i < 4; i++) px(c, o + 16 + i, 22 + i * 2, 12 - i * 2, 1, "#1a1614");
    px(c, o + 36, 14, 2, 14, "#5a3a22"); px(c, o + 35, 10 + f, 4, 4, f ? "#ffd040" : "#ff8a20"); px(c, o + 36, 11 + f, 2, 2, "#fff0a0");
  });
  // ---- the tree with the golden bough, by night. 30 × 36; two frames (the glimmer).
  tex(scene, "goldtree", 30, 36, 2, (c, o, f) => {
    px(c, o + 13, 20, 4, 16, "#4a3020"); leafy(c, [[9, 14, 9], [21, 12, 9], [15, 7, 8]], "#1a2a14", "#2a4022", "#3a5a2a", 3);
    for (const [x, y] of [[18, 12], [20, 14], [22, 11], [19, 16], [23, 15]]) { px(c, o + x, y, 2, 2, (x + f) % 2 ? "#e8c040" : "#fff0a0"); }
    if (f) px(c, o + 21, 9, 1, 1, "#ffffff");
  });
  // ---- a shade: a grey figure with no face to speak of. 12 × 18; two frames (it sways).
  tex(scene, "uwshade", 12, 18, 2, (c, o, f) => { px(c, o + 4, 2, 4, 4, "#c8ccd4"); px(c, o + 3, 6, 6, 10, "#aab0bc"); px(c, o + 3, 6, 1, 10, "#c8ccd4"); px(c, o + 3 + f, 16, 6, 2, "rgba(170,176,188,0.5)"); px(c, o + 2 - f, 8, 1, 5, "#9aa0ac"); px(c, o + 9 + f, 8, 1, 5, "#9aa0ac"); });
  tex(scene, "uwshadew", 12, 18, 2, (c, o, f) => { px(c, o + 4, 2, 4, 4, "#c8ccd4"); px(c, o + 3, 1, 6, 3, "#aab0bc"); px(c, o + 2, 6, 8, 10, "#aab0bc"); px(c, o + 2, 6, 1, 10, "#c8ccd4"); px(c, o + 2 + f, 16, 8, 2, "rgba(170,176,188,0.5)"); });
  // ---- figures of the dead with names: Rhadamanthys, Aiakos, Kadmos, Harmonia, the shade of your father (glows a little). 14 × 22.
  const fig = (key: string, robe: string, skin: string, hair: string, beard: boolean, extra?: (c: Ctx, o: number) => void) => tex(scene, key, 14, 22, 1, (c, o) => {
    px(c, o + 3, 8, 8, 13, robe); px(c, o + 3, 8, 1, 13, "rgba(255,255,255,0.15)"); px(c, o + 4, 2, 6, 6, skin); px(c, o + 4, 1, 6, 2, hair); if (beard) px(c, o + 4, 6, 6, 3, hair); px(c, o + 5, 4, 1, 1, "#1a1a1a"); px(c, o + 8, 4, 1, 1, "#1a1a1a"); extra?.(c, o);
  });
  fig("rhadamanthys", "#d8d0b8", "#c8a888", "#e8e8e0", true, (c, o) => px(c, o + 11, 3, 1, 18, "#c8b070"));
  fig("aiakos", "#4a4a5a", "#b8987a", "#8a8a8a", true, (c, o) => { px(c, o + 11, 6, 2, 1, "#c8b070"); px(c, o + 11, 7, 1, 2, "#c8b070"); }); // the keys of Hades' house
  fig("kadmos", "#3a5a8a", "#c8987a", "#4a3020", true);
  fig("harmonia", "#b84a5a", "#e0c0a8", "#3a2418", false, (c, o) => { px(c, o + 4, 8, 6, 1, "#e8c040"); px(c, o + 6, 9, 2, 1, "#e8c040"); }); // the necklace
  fig("fathershade", "#b8bcc8", "#d8dce4", "#e8eaf0", true);
  fig("unburied", "#8a8e98", "#aab0bc", "#9aa0ac", false);
  // ---- the boundary stone on the farm (horos). 12 × 16.
  tex(scene, "horos", 12, 16, 1, (c, o) => { px(c, o + 1, 14, 10, 2, "rgba(0,0,0,0.25)"); px(c, o + 3, 2, 6, 13, "#8a8a80"); px(c, o + 3, 2, 6, 1, "#aaaa9e"); px(c, o + 3, 2, 1, 13, "#9a9a8e"); px(c, o + 8, 3, 1, 12, "#6a6a60"); px(c, o + 4, 5, 4, 1, "#5a5a50"); px(c, o + 5, 8, 2, 1, "#5a5a50"); px(c, o + 6, 11, 2, 2, "#6a8a4a"); });
  // ---- the ground of the underworld, painted once: 1024 × 768.
  if (!scene.textures.exists("uwground")) {
    const W = UW.w * 16, H = UW.h * 16, t = scene.textures.createCanvas("uwground", W, H)!, c = t.getContext(); c.imageSmoothingEnabled = false; seed = 0x5d1;
    const T = 16, region = (x0: number, y0: number, x1: number, y1: number, base: string, dots: string[], n: number) => { px(c, x0 * T, y0 * T, (x1 - x0 + 1) * T, (y1 - y0 + 1) * T, base); for (let i = 0; i < n; i++) px(c, (x0 + rnd() * (x1 - x0 + 1)) * T, (y0 + rnd() * (y1 - y0 + 1)) * T, 2, 1, dots[Math.floor(rnd() * dots.length)]); };
    px(c, 0, 0, W, H, "#121012");
    region(1, 2, 62, 7, "#3a383c", ["#4a484c", "#2e2c30"], 400); // the near shore: grey sand
    region(0, 8, 63, 13, "#141c28", ["#1e2a3a", "#0e141e"], 300); for (let i = 0; i < 60; i++) px(c, rnd() * W, (8.3 + rnd() * 5.4) * T, 4 + rnd() * 6, 1, "#2a3a4e"); // the Styx
    region(16, 14, 47, 35, "#6a7064", ["#7a8074", "#5e6458", "#e8e8dc", "#d8dccc"], 1600); // the asphodel meadows (white flowers)
    for (let i = 0; i < 260; i++) { const x = (16.5 + rnd() * 31) * T, y = (14.5 + rnd() * 19) * T; px(c, x, y, 1, 3, "#4a5a3a"); px(c, x - 1, y - 1, 3, 1, "#f0f0e8"); } // asphodel stalks
    region(1, 14, 13, 46, "#3a1a14", ["#4a2418", "#2a120e", "#5a2a1a"], 900); for (let i = 0; i < 70; i++) { const x = (1 + rnd() * 12) * T, y = (14 + rnd() * 32) * T; pline(c, x, y, x + 6 + rnd() * 10, y + (rnd() - 0.5) * 8, "#180a08"); } // Tartarus: cracked red ground
    px(c, 14 * T, 14 * T, 2 * T, 33 * T, "#c83a10"); for (let i = 0; i < 200; i++) px(c, (14 + rnd() * 2) * T, (14 + rnd() * 33) * T, 2, 2, rnd() < 0.5 ? "#ffd040" : "#ff7a1a"); // the Phlegethon, river of fire
    px(c, 13 * T, 28 * T, 4 * T, 3 * T, "#2a2220"); for (let x = 13 * T; x < 17 * T; x += 4) px(c, x, 28 * T, 1, 3 * T, "#1a1412"); // its bridge, black stone
    region(49, 14, 62, 40, "#4a8a3a", ["#5a9a4a", "#3a7a2a", "#e8d040", "#f0f0f0", "#d86a8a"], 1300); // Elysium: green, flowered
    px(c, 48 * T, 14 * T, T, 28 * T, "#2a4a22"); for (let y = 14; y < 42; y++) if (!(y >= 27 && y <= 30)) px(c, 48 * T + 2, y * T + 2, 12, 12, "#3a6a2e"); // its hedge
    region(16, 34, 47, 47, "#1e1a1c", ["#2a2428", "#141012"], 500); // the black ground of Dis
    const D = UWR.dis; px(c, (D.x0 + 1) * T, (D.y0 + 1) * T, (D.x1 - D.x0 - 1) * T, (D.y1 - D.y0 - 1) * T, "#2e2830"); for (let y = D.y0 + 1; y < D.y1; y += 2) for (let x = D.x0 + 1; x < D.x1; x += 2) px(c, x * T, y * T, T * 2 - 1, T * 2 - 1, (x + y) % 4 ? "#2a242c" : "#322a34"); // its hall floor, flagstones
    for (let x = D.x0; x <= D.x1; x++) for (const y of [D.y0, D.y1]) { px(c, x * T, y * T, T, T, "#0e0a0c"); px(c, x * T, y * T, T, 2, "#2a2228"); }
    for (let y = D.y0; y <= D.y1; y++) for (const x of [D.x0, D.x1]) { px(c, x * T, y * T, T, T, "#0e0a0c"); px(c, x * T, y * T, 2, T, "#2a2228"); }
    region(47, 41, 63, 47, "#100c0e", ["#1a1418"], 80); region(1, 45, 6, 46, "#100c0e", ["#1a1418"], 20);
    for (let x = 16; x <= 47; x++) for (const y of [34, 35]) if (!(x >= 21 && x <= 43)) px(c, x * T, y * T, T, T, "#141012");
    // roads from the crossroads: west to Tartarus, east to Elysium, south to Dis, north to the landing
    const road = (x0: number, y0: number, x1: number, y1: number) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) { px(c, x * T, y * T, T, T, "#8a8a80"); if (rnd() < 0.3) px(c, x * T + rnd() * 12, y * T + rnd() * 12, 3, 2, "#6a6a60"); } };
    road(16, 29, 32, 29); road(32, 14, 32, 29); road(32, 29, 47, 29); road(32, 29, 32, 35);
    // Lethe and Mnemosyne
    disc(c, UWR.lethe.x * T + 8, UWR.lethe.y * T + 8, 34, 22, "#5a6a78"); disc(c, UWR.lethe.x * T + 8, UWR.lethe.y * T + 8, 28, 17, "#7a8a98"); disc(c, UWR.lethe.x * T + 4, UWR.lethe.y * T + 4, 10, 5, "#9aaab8");
    disc(c, UWR.mnemosyne.x * T + 8, UWR.mnemosyne.y * T + 8, 22, 14, "#3a7a9a"); disc(c, UWR.mnemosyne.x * T + 8, UWR.mnemosyne.y * T + 8, 16, 10, "#6aaacc"); disc(c, UWR.mnemosyne.x * T + 4, UWR.mnemosyne.y * T + 4, 6, 3, "#cae8f8");
    // rock at the top edge, and a crisp shore line
    px(c, 0, 0, W, 2 * T, "#0e0c0e"); px(c, 0, 2 * T - 2, W, 2, "#2a2628"); px(c, 0, 8 * T, W, 1, "#5a5a60"); px(c, 0, 14 * T - 1, W, 1, "#5a5a60");
    t.refresh();
  }
}
