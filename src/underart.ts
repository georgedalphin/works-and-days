// The art of the road down (katabasis): Cerberus, Kampe, the sinners of Tartarus, Charon, the thrones of Dis, and the
// painted ground of the underworld. Flat pixel art in the game's way: no smooth circles, no rotated sprites.
import Phaser from "phaser";
import { disc, pline, ppoly, leafy } from "./textures";
import { UW_W, UW_H, GAP_X, GAP_Y, edgeOpen, type UCell } from "./underrealm";

type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function tex(scene: Phaser.Scene, key: string, w: number, h: number, frames: number, draw: (c: Ctx, o: number, f: number) => void) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w * frames, h)!; const c = t.getContext(); c.imageSmoothingEnabled = false;
  for (let f = 0; f < frames; f++) draw(c, f * w, f);
  t.refresh(); for (let f = 0; f < frames; f++) t.add(f, 0, f * w, 0, w, h);
}
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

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
  // ---- myrtles (the Fields of Mourning). 18 × 22.
  tex(scene, "myrtle", 18, 22, 1, (c, o) => { px(c, o + 8, 15, 2, 7, "#3a2a1a"); leafy(c, [[6, 9, 6], [12, 8, 6], [9, 5, 5]], "#14261a", "#1e3a26", "#2e5a36", 11); for (const [x, y] of [[5, 7], [11, 6], [13, 11]]) px(c, o + x, y, 1, 1, "#e8e8f0"); });
  // ---- the spring of Mnemosyne: clear water out of white stone. 40 × 26.
  tex(scene, "uwspring", 40, 26, 1, (c, o) => { disc(c, o + 20, 16, 18, 9, "#d8dce0"); disc(c, o + 20, 16, 14, 6, "#3a7a9a"); disc(c, o + 20, 16, 10, 4, "#6aaacc"); px(c, o + 15, 14, 6, 1, "#cae8f8"); px(c, o + 18, 3, 4, 10, "#e8ecf0"); px(c, o + 18, 3, 1, 10, "#ffffff"); px(c, o + 19, 12, 2, 3, "#9ad0ea"); });
  // ---- small things scattered over the lands below: reeds, bones, asphodel in flower, a green oak of Elysium, a fire-vent.
  tex(scene, "uwreeds", 14, 14, 1, (c, o) => { for (const [x, h] of [[2, 9], [4, 12], [6, 10], [8, 13], [10, 9], [12, 11]]) { px(c, o + x, 14 - h, 1, h, "#3a4a3a"); px(c, o + x, 14 - h, 1, 2, "#5a6a4a"); } });
  tex(scene, "uwbones", 14, 8, 1, (c, o) => { px(c, o + 1, 4, 10, 1, "#d8d0c0"); px(c, o + 0, 3, 2, 3, "#e8e0d0"); px(c, o + 10, 3, 2, 3, "#e8e0d0"); px(c, o + 7, 1, 5, 4, "#d8d0c0"); px(c, o + 8, 2, 1, 1, "#2a2420"); px(c, o + 10, 2, 1, 1, "#2a2420"); });
  tex(scene, "asphclump", 12, 12, 1, (c, o) => { for (const [x, h] of [[2, 8], [5, 11], [8, 9], [10, 7]]) { px(c, o + x, 12 - h, 1, h, "#4a5a3a"); px(c, o + x - 1, 12 - h, 3, 2, "#f0f0e8"); px(c, o + x, 12 - h + 2, 1, 1, "#e8e8dc"); } });
  tex(scene, "elyoak", 26, 30, 1, (c, o) => { px(c, o + 12, 18, 3, 12, "#5a3a22"); leafy(c, [[8, 12, 8], [18, 11, 8], [13, 6, 7]], "#2a5a22", "#4a8a3a", "#7aba5a", 8); });
  tex(scene, "firevent", 12, 10, 2, (c, o, f) => { disc(c, o + 6, 7, 5, 3, "#1a0a08"); px(c, o + 4, 4 - f, 4, 4, f ? "#ffd040" : "#ff7a1a"); px(c, o + 5, 2 - f, 2, 2, "#fff0a0"); });
  // ---- a Poine: a spirit of retribution, dark-winged, a woman's shape, a whip. 16 × 18; frames 0–1 hovering, 2 the lash.
  tex(scene, "poine", 16, 18, 3, (c, o, f) => {
    const D = "#1a1418", M = "#3a2a34", S = "#8a7a7e", R = "#c83a1a";
    ppoly(c, [[o + 7, 6], [o + 1, 2 + (f === 1 ? 2 : 0)], [o + 2, 10]], D); ppoly(c, [[o + 9, 6], [o + 15, 2 + (f === 1 ? 2 : 0)], [o + 14, 10]], D); // wings
    px(c, o + 6, 6, 4, 9, M); px(c, o + 6, 6, 1, 9, "#4a3a44"); px(c, o + 6, 2, 4, 4, S); px(c, o + 7, 3, 1, 1, R); px(c, o + 9, 3, 1, 1, R); px(c, o + 5, 1, 6, 2, D); // body, head, eyes, dark hair
    px(c, o + 6 + (f % 2), 15, 4, 2, "rgba(30,20,28,0.6)"); // the trailing hem, no feet
    if (f === 2) { pline(c, o + 10, 8, o + 15, 14, "#6a4a2a"); px(c, o + 14, 15, 2, 2, "#e8d0b0"); } else pline(c, o + 10, 8, o + 12, 15, "#6a4a2a"); // the whip
  });
  // ---- the three Erinyes, the great ones: taller, snakes in their hair, a torch and a scourge. 20 × 28; two frames.
  tex(scene, "erinysqueen", 20, 28, 2, (c, o, f) => {
    const D = "#140e12", M = "#2e1e28", S = "#9a8a86", R = "#e83a1a", SN = "#3a5a2a";
    ppoly(c, [[o + 9, 9], [o + 0, 3 + f], [o + 2, 16]], D); ppoly(c, [[o + 11, 9], [o + 20, 3 + f], [o + 18, 16]], D);
    px(c, o + 7, 9, 6, 16, M); px(c, o + 7, 9, 1, 16, "#4a3240"); px(c, o + 6, 24, 8, 3, M); px(c, o + 7, 3, 6, 6, S); px(c, o + 8, 5, 1, 1, R); px(c, o + 11, 5, 1, 1, R); px(c, o + 9, 7, 2, 1, "#4a1a1a");
    for (const [x, y] of [[6, 2], [8, 1], [10, 0], [12, 1], [14, 2], [5, 5], [15, 5]]) { px(c, o + x, y + (f && x % 4 === 0 ? 1 : 0), 1, 3, SN); px(c, o + x, y - 1 + (f && x % 4 === 0 ? 1 : 0), 1, 1, "#7a9a4a"); }
    px(c, o + 3, 10, 1, 10, "#6a4a2a"); px(c, o + 2, 7 - f, 3, 3, f ? "#ffd040" : "#ff7a1a"); px(c, o + 3, 6 - f, 1, 1, "#fff0a0"); // the torch
    pline(c, o + 14, 12, o + 18, 22 + f, "#6a4a2a"); // the scourge
  });
  // ---- the nameless tormented of Tartarus, four ways: chained kneeling to a post, a stone on the back, in a fire-pit, bound to a stake. 18 × 22; frames 2k, 2k+1.
  tex(scene, "tsinner", 18, 22, 8, (c, o, f) => {
    const k = f >> 1, a = f & 1, SK = "#b89a86", SD = "#8a6a5a", CH = "#5a5a60";
    const man = (x: number, y: number, bent: boolean) => { px(c, o + x, y + (bent ? 3 : 0), 4, bent ? 5 : 8, SK); px(c, o + x, y - 3 + (bent ? 3 : 0), 4, 3, SK); px(c, o + x, y - 3 + (bent ? 3 : 0), 4, 1, "#3a2a22"); px(c, o + x, y + 8, 2, 3, SD); px(c, o + x + 2, y + 8, 2, 3, SD); };
    if (k === 0) { px(c, o + 13, 4, 2, 18, "#3a2a22"); man(6, 11 + a, true); pline(c, o + 9, 15 + a, o + 13, 12, CH); px(c, o + 5, 16 + a, 2, 1, CH); }
    else if (k === 1) { man(7, 9, true); disc(c, o + 9, 9 - a, 5, 3, "#6a625a"); px(c, o + 7, 7 - a, 3, 1, "#8a827a"); }
    else if (k === 2) { man(7, 7 + a, false); px(c, o + 2, 17, 14, 5, "#2a1a14"); for (let i = 0; i < 6; i++) px(c, o + 2 + i * 2 + a, 14 - ((i + a) % 3), 2, 4, i % 2 ? "#ffd040" : "#ff6a1a"); }
    else { px(c, o + 8, 0, 2, 22, "#4a3020"); man(7, 6, false); px(c, o + 5, 8, 8, 1, CH); px(c, o + 5, 14, 8, 1, CH); px(c, o + (a ? 4 : 12), 9, 1, 3, SK); }
  });
  // ---- landscape below, for variety: a dead tree, a wrecked boat, a grave-stele, the elm of false dreams (dreams hang from it like bats), will-o'-wisps, a stalagmite,
  // poppies of Hypnos, an iron cage, a cauldron on a fire, a seat of white marble, a brazier, a statue in black stone, a white poplar.
  tex(scene, "deadtree", 22, 30, 1, (c, o) => { px(c, o + 10, 10, 3, 20, "#2a2224"); pline(c, o + 11, 14, o + 3, 6, "#2a2224", 2); pline(c, o + 12, 12, o + 19, 3, "#2a2224", 2); pline(c, o + 6, 9, o + 4, 2, "#2a2224"); pline(c, o + 16, 7, o + 20, 9, "#2a2224"); px(c, o + 11, 10, 1, 20, "#3e3436"); });
  tex(scene, "uwwreck", 30, 14, 1, (c, o) => { ppoly(c, [[o + 1, 6], [o + 28, 4], [o + 24, 12], [o + 5, 13]], "#3a2a1e"); px(c, o + 4, 6, 22, 1, "#5a4230"); for (const x of [8, 13, 18, 23]) px(c, o + x, 2, 1, 6, "#4a3828"); px(c, o + 14, 9, 6, 3, "#141018"); });
  tex(scene, "uwstele", 10, 18, 1, (c, o) => { px(c, o + 2, 2, 6, 15, "#8a8890"); px(c, o + 2, 2, 6, 1, "#aaa8b0"); px(c, o + 1, 0, 8, 3, "#9a98a0"); px(c, o + 3, 6, 4, 1, "#5a5860"); px(c, o + 3, 8, 3, 1, "#5a5860"); px(c, o + 3, 10, 4, 1, "#5a5860"); px(c, o + 1, 17, 8, 1, "rgba(0,0,0,0.3)"); });
  tex(scene, "dreamelm", 36, 40, 2, (c, o, f) => { px(c, o + 16, 22, 4, 18, "#3a3034"); leafy(c, [[10, 16, 10], [26, 15, 10], [18, 9, 10]], "#1a2a24", "#2a3a34", "#3a4a44", 5);
    for (const [x, y] of [[8, 20], [14, 23], [22, 22], [28, 20], [18, 25]]) { px(c, o + x, y + f, 2, 3, "#c8c0e0"); px(c, o + x, y + 3 + f, 1, 1, "#8a80b0"); } });
  tex(scene, "wisp", 8, 8, 2, (c, o, f) => { px(c, o + 3, 3 - f, 2, 2, "#c8f0ff"); px(c, o + 2, 2 - f, 4, 4, "rgba(140,220,255,0.35)"); px(c, o + 3, 6, 1, 1, "rgba(140,220,255,0.3)"); });
  tex(scene, "stalag", 10, 22, 1, (c, o) => { ppoly(c, [[o + 1, 22], [o + 4, 2], [o + 6, 2], [o + 9, 22]], "#2a2630"); px(c, o + 4, 4, 1, 16, "#3e3a46"); });
  tex(scene, "poppies", 16, 10, 1, (c, o) => { for (const [x, h] of [[2, 6], [5, 8], [8, 5], [11, 7], [14, 6]]) { px(c, o + x, 10 - h, 1, h, "#4a6a3a"); px(c, o + x - 1, 10 - h - 1, 3, 2, "#c8202a"); px(c, o + x, 10 - h, 1, 1, "#1a0a0a"); } });
  tex(scene, "uwcage", 16, 22, 1, (c, o) => { px(c, o + 1, 2, 14, 2, "#4a4a52"); px(c, o + 1, 20, 14, 2, "#4a4a52"); for (const x of [1, 4, 7, 10, 13]) px(c, o + x, 2, 2, 20, "#3a3a42"); px(c, o + 6, 10, 4, 8, "#8a6a5a"); px(c, o + 6, 7, 4, 3, "#8a6a5a"); px(c, o + 7, 0, 2, 2, "#5a5a62"); });
  tex(scene, "cauldron", 18, 16, 2, (c, o, f) => { for (let i = 0; i < 5; i++) px(c, o + 3 + i * 3, 12 - ((i + f) % 2) * 2, 2, 4, i % 2 ? "#ffd040" : "#ff6a1a"); disc(c, o + 9, 8, 8, 5, "#1a1618"); px(c, o + 2, 4, 14, 2, "#3a3436"); px(c, o + 6, 2 - f, 2, 2, "rgba(200,200,200,0.5)"); px(c, o + 10, 1 + f, 2, 2, "rgba(200,200,200,0.4)"); });
  tex(scene, "marbleseat", 22, 10, 1, (c, o) => { px(c, o + 1, 3, 20, 3, "#e8e8ec"); px(c, o + 1, 3, 20, 1, "#ffffff"); px(c, o + 2, 6, 3, 4, "#c8c8d0"); px(c, o + 17, 6, 3, 4, "#c8c8d0"); px(c, o + 1, 0, 2, 3, "#e8e8ec"); px(c, o + 19, 0, 2, 3, "#e8e8ec"); });
  tex(scene, "brazier", 10, 18, 2, (c, o, f) => { px(c, o + 4, 8, 2, 10, "#3a3034"); px(c, o + 2, 16, 6, 2, "#3a3034"); px(c, o + 1, 6, 8, 3, "#5a4a3a"); px(c, o + 2, 2 - f, 6, 4, f ? "#ffd040" : "#ff7a1a"); px(c, o + 4, 0 - f + 1, 2, 2, "#fff0a0"); });
  tex(scene, "blackstatue", 14, 28, 1, (c, o) => { px(c, o + 2, 22, 10, 6, "#2a2428"); px(c, o + 2, 22, 10, 1, "#3e3640"); px(c, o + 5, 9, 5, 13, "#141016"); px(c, o + 5, 4, 5, 5, "#141016"); px(c, o + 3, 10, 2, 7, "#141016"); px(c, o + 10, 8, 1, 12, "#5a4a3a"); px(c, o + 6, 5, 1, 1, "#3a3440"); });
  tex(scene, "whitepoplar", 14, 34, 1, (c, o) => { px(c, o + 6, 26, 2, 8, "#c8c8c0"); disc(c, o + 7, 14, 6, 14, "#a8b0a8"); disc(c, o + 6, 12, 4, 10, "#d8e0d8"); px(c, o + 4, 6, 2, 2, "#f0f4f0"); });
  // ---- a heap of dark stones (Erebus, the meadows). 16 × 12.
  tex(scene, "uwrock", 16, 12, 1, (c, o) => { disc(c, o + 8, 8, 7, 4, "#1a181c"); disc(c, o + 7, 6, 5, 3, "#2e2a30"); px(c, o + 5, 4, 3, 1, "#46404a"); });
}

/** What each square of a screen below is: 0 open, 1 rock, 2 black water (the Styx, Lethe, Cocytus' pools), 3 fire, 4 the walls of Dis, 5 the hedge of Elysium, 6 a ford or a bridge (open). */
export function screenGrid(g: UCell[][], cell: UCell, disOpen: boolean): number[][] {
  const W = UW_W, H = UW_H, out: number[][] = [];
  let s = ((cell.x * 73856093) ^ (cell.y * 19349663) ^ 0x51ab) >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let y = 0; y < H; y++) out.push(new Array(W).fill(0));
  const edgeVal = (nx: number, ny: number) => { const o = g[ny]?.[nx]; return cell.t === "elysium" && o && o.t !== "elysium" ? 5 : o?.t === "elysium" && cell.t !== "elysium" ? 5 : 1; };
  for (let x = 0; x < W; x++) { out[0][x] = edgeVal(cell.x, cell.y - 1); out[H - 1][x] = edgeVal(cell.x, cell.y + 1); }
  for (let y = 0; y < H; y++) { out[y][0] = edgeVal(cell.x - 1, cell.y); out[y][W - 1] = edgeVal(cell.x + 1, cell.y); }
  if (edgeOpen(g, cell.x, cell.y, cell.x, cell.y - 1)) for (let x = GAP_X[0]; x <= GAP_X[1]; x++) out[0][x] = 0;
  if (edgeOpen(g, cell.x, cell.y, cell.x, cell.y + 1)) for (let x = GAP_X[0]; x <= GAP_X[1]; x++) out[H - 1][x] = 0;
  if (edgeOpen(g, cell.x, cell.y, cell.x - 1, cell.y)) for (let y = GAP_Y[0]; y <= GAP_Y[1]; y++) out[y][0] = 0;
  if (edgeOpen(g, cell.x, cell.y, cell.x + 1, cell.y)) for (let y = GAP_Y[0]; y <= GAP_Y[1]; y++) out[y][W - 1] = 0;
  const fill = (x0: number, y0: number, x1: number, y1: number, v: number) => { for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) out[y][x] = v; };
  const blob = (cx: number, cy: number, rx: number, ry: number, v: number) => { for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (x > 1 && y > 1 && x < W - 2 && y < H - 2 && ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1) out[y][x] = v; };
  if (cell.y === 0) { fill(0, 0, W - 1, 1, 1); fill(0, 23, W - 1, H - 1, 2); }
  if (cell.y === 1) fill(0, 0, W - 1, 5, 2);
  const keep = (x: number, y: number) => Math.abs(x - 20) < 4 || Math.abs(y - 15) < 3; // the ways through stay clear
  switch (cell.t) {
    case "cocytus": for (let i = 0; i < 6; i++) { const cx = 4 + Math.floor(r() * 32), cy = 4 + Math.floor(r() * 16); if (!keep(cx, cy)) blob(cx, cy, 2 + Math.floor(r() * 3), 1 + Math.floor(r() * 2), 2); } break;
    case "lethe": fill(1, 13, W - 2, 16, 2); fill(26, 13, 29, 16, 6); break;
    case "phlegethon": fill(1, 22, W - 2, 25, 3); fill(GAP_X[0], 22, GAP_X[1], 25, 6); break;
    case "erebus": for (let i = 0; i < 12; i++) { const x = 3 + Math.floor(r() * 34), y = 3 + Math.floor(r() * 24); if (!keep(x, y)) { blob(x, y, 2 + Math.floor(r() * 2), 2, 1); } } break;
    case "tartarus": if (cell.x === 0 && cell.y === 4) fill(1, 24, 9, H - 2, 1); for (let i = 0; i < 4; i++) { const x = 4 + Math.floor(r() * 32), y = 4 + Math.floor(r() * 20); if (!keep(x, y)) blob(x, y, 2, 2, 1); } break;
    case "dis": { fill(6, 7, 33, 7, 4); fill(6, 26, 33, 26, 4); fill(6, 7, 6, 26, 4); fill(33, 7, 33, 26, 4); if (disOpen) fill(19, 7, 21, 7, 0); break; }
  }
  return out;
}

// ---------------------------------------------------------------- painting a screen below
// (Dec 21, George: the flat ellipses looked effortless; give the lands texture and drama.) Each land has five shades of
// its own ground, laid by a stepped noise with an ordered dither between the steps, so the ground has weight and grain
// in whole pixels; then what is particular to the land (cracks with fire in them, grass tufts, sand ripples, mist,
// sunlight, flagstones), rock with chiselled rims and the shadow it casts, water with currents and a lit edge, the river
// of fire as crust over a glow, and a stepped darkening toward the screen's edges.
const GPAL: Record<string, string[]> = {
  shore: ["#232126", "#2d2b30", "#38363b", "#444247", "#525055"], cocytus: ["#11171a", "#182023", "#20292c", "#2a3436", "#353f40"],
  asphodel: ["#464c40", "#555b4e", "#646a5c", "#74796a", "#858a7a"], erebus: ["#060508", "#0b0a0e", "#110f14", "#17141b", "#1e1a22"],
  mourning: ["#15201a", "#1c2a20", "#233427", "#2b3f2f", "#354a37"], lethe: ["#47505c", "#535d69", "#606a76", "#6e7884", "#7d8792"],
  phlegethon: ["#1a0a07", "#26100b", "#341710", "#432016", "#542a1d"], tartarus: ["#1a0a07", "#26100b", "#341710", "#432016", "#542a1d"],
  elysium: ["#2a5422", "#36662c", "#437a36", "#538e42", "#66a352"], dis: ["#120e11", "#181317", "#1f191e", "#262026", "#2e272e"],
};
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function lattice(seed: number) {
  const h = (x: number, y: number) => { let n = (x * 374761393 + y * 668265263 + seed * 2246822519) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const sm = (t: number) => t * t * (3 - 2 * t);
  const v = (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  return (x: number, y: number) => 0.55 * v(x / 56, y / 56) + 0.3 * v(x / 22 + 7, y / 22 + 3) + 0.15 * v(x / 8 + 13, y / 8 + 11);
}
export function paintScreen(scene: Phaser.Scene, key: string, cell: UCell, grid: number[][]) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const T = 16, W = UW_W * T, H = UW_H * T, t = scene.textures.createCanvas(key, W, H)!, c = t.getContext(); c.imageSmoothingEnabled = false;
  seed = ((cell.x + 1) * 7919 + (cell.y + 1) * 104729) >>> 0;
  const tt = cell.t, pal = GPAL[tt].map(hex), noise = lattice(seed), at = (x: number, y: number) => grid[Math.floor(y / T)]?.[Math.floor(x / T)] ?? 1;
  // 1. The ground: five shades, stepped, dithered at the steps; darker toward the screen's edges in steps.
  const img = c.createImageData(W, H), d = img.data;
  const edgeTiles = (x: number, y: number) => Math.min(x / T, y / T, (W - x) / T, (H - y) / T);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    let n = noise(x, y) * 1.25 - 0.12 + (BAYER[(y >> 1) & 3][(x >> 1) & 3] / 16 - 0.5) * 0.18;
    const e = edgeTiles(x, y); n -= e < 2 ? 0.28 : e < 4 ? 0.16 : e < 6 ? 0.07 : 0; // the dark at the edges of things
    if (tt === "elysium") n += 0.08; // more light there
    const k = Math.max(0, Math.min(4, Math.floor(n * 5))), [r, g, b] = pal[k];
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const i = ((y + dy) * W + x + dx) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
  }
  c.putImageData(img, 0, 0);
  const open = (x: number, y: number) => { const v = at(x, y); return v === 0 || v === 6; };
  const dark = GPAL[tt][0], lite = GPAL[tt][4];
  // 2. What is particular to the land.
  const crack = (x: number, y: number, len: number, col: string, glow?: string) => { let a = rnd() * Math.PI * 2; for (let i = 0; i < len; i++) { if (!open(x, y)) return; if (glow) px(c, x - 1, y - 1, 3, 3, glow); px(c, x, y, 1, 1, col); a += (rnd() - 0.5) * 1.1; x += Math.round(Math.cos(a) * 2); y += Math.round(Math.sin(a) * 2); if (rnd() < 0.06) crack(x, y, Math.floor(len / 2), col, glow); } };
  const tuft = (x: number, y: number, a: string, b: string) => { if (!open(x, y)) return; px(c, x, y - 3, 1, 3, a); px(c, x + 2, y - 4, 1, 4, b); px(c, x - 2, y - 2, 1, 2, a); };
  if (tt === "tartarus" || tt === "phlegethon") {
    for (let i = 0; i < 26; i++) crack(rnd() * W, rnd() * H, 10 + rnd() * 30, "#ffb030", "rgba(200,60,16,0.35)"); // fire in the cracks
    for (let i = 0; i < 40; i++) crack(rnd() * W, rnd() * H, 4 + rnd() * 10, "#0c0504");
    for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H; if (open(x, y)) px(c, x, y, 1, 1, rnd() < 0.5 ? "#6a6060" : "#ff9a40"); } // ash and embers
  }
  if (tt === "erebus") { for (let i = 0; i < 30; i++) crack(rnd() * W, rnd() * H, 8 + rnd() * 20, "#26222e"); for (let i = 0; i < 18; i++) crack(rnd() * W, rnd() * H, 6, "#3a4a6a"); }
  if (tt === "cocytus") {
    for (let i = 0; i < 50; i++) crack(rnd() * W, rnd() * H, 5 + rnd() * 9, "#0a0e10"); // drying mud
    for (let i = 0; i < 18; i++) { const x = rnd() * W, y = rnd() * H; for (let k = 0; k < 6; k++) px(c, x + k * 9 + rnd() * 4, y + (k % 2), 6, 1, "rgba(180,200,210,0.10)"); } // mist
  }
  if (tt === "shore") for (let y = 8; y < H; y += 7 + Math.floor(rnd() * 4)) { let x = 0; while (x < W) { const len = 6 + rnd() * 14, yy = y + Math.round(Math.sin(x / 13 + y) * 2); if (open(x, yy) && rnd() < 0.7) px(c, x, yy, len, 1, rnd() < 0.5 ? lite : dark); x += len + 3 + rnd() * 8; } } // sand ripples
  if (tt === "asphodel" || tt === "lethe" || tt === "mourning") {
    for (let i = 0; i < 520; i++) tuft(rnd() * W, rnd() * H, GPAL[tt][1], GPAL[tt][3]);
    if (tt !== "mourning") for (let i = 0; i < 140; i++) { const x = rnd() * W, y = rnd() * H; if (open(x, y)) { px(c, x, y, 1, 3, "#4a5a3a"); px(c, x - 1, y - 1, 3, 1, "#eeeee4"); px(c, x, y - 2, 1, 1, "#ffffff"); } } // asphodel in flower
    if (tt === "lethe") for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H; for (let k = 0; k < 8; k++) px(c, x + k * 7 + rnd() * 3, y + (k % 2), 5, 1, "rgba(220,228,240,0.12)"); }
    if (tt === "mourning") for (let i = 0; i < 160; i++) { const x = rnd() * W, y = rnd() * H; if (open(x, y)) px(c, x, y, 1, 1, rnd() < 0.6 ? "#7a4a5a" : "#c8a0b0"); } // fallen myrtle flowers
    // paths worn by the shades
    for (let i = 0; i < 3; i++) { let x = rnd() * W, y = rnd() * H, a = rnd() * 6.28; for (let k = 0; k < 120; k++) { if (open(x, y)) px(c, x, y, 3, 2, GPAL[tt][3]); a += (rnd() - 0.5) * 0.4; x += Math.cos(a) * 3; y += Math.sin(a) * 2; } }
  }
  if (tt === "elysium") {
    for (let i = 0; i < 700; i++) tuft(rnd() * W, rnd() * H, GPAL[tt][1], GPAL[tt][4]);
    for (let i = 0; i < 30; i++) { const cx = rnd() * W, cy = rnd() * H, col = ["#f0e060", "#f8f8f8", "#e888a8", "#a8c8f8"][Math.floor(rnd() * 4)]; for (let k = 0; k < 14; k++) { const x = cx + (rnd() - 0.5) * 30, y = cy + (rnd() - 0.5) * 16; if (open(x, y)) { px(c, x, y, 2, 2, col); px(c, x, y + 2, 1, 1, "#2a5a22"); } } } // drifts of flowers
    for (let b = 0; b < 4; b++) { const x0 = rnd() * W; for (let y = 0; y < H; y += 2) for (let w = 0; w < 26; w += 2) if ((y / 2 + w / 2) % 2 === 0) { const x = x0 + w + y * 0.5; if (open(x, y)) px(c, x, y, 1, 1, "rgba(255,240,170,0.22)"); } } // light from nowhere, falling slant
  }
  if (tt === "dis") { // the hall: flagstones with dark mortar and a red runner up the middle to the thrones
    for (let y = 8 * T; y < 26 * T; y++) for (let x = 7 * T; x < 33 * T; x++) if (x % 24 === 0 || y % 16 === 0) px(c, x, y, 1, 1, "#0a0709");
    for (let i = 0; i < 30; i++) crack(7 * T + rnd() * 26 * T, 8 * T + rnd() * 18 * T, 6, "#3a2030");
    px(c, 18 * T + 8, 8 * T, 3 * T, 7 * T, "#5a1418"); px(c, 18 * T + 8, 8 * T, 3 * T, 1, "#7a2028"); for (let y = 8 * T; y < 15 * T; y += 6) px(c, 18 * T + 10, y, 3 * T - 4, 1, "#6a1a20");
  }
  // 3. Water, fire, rock, walls, hedge, fords: each a material, not a colour.
  for (let ty = 0; ty < UW_H; ty++) for (let tx = 0; tx < UW_W; tx++) {
    const v = grid[ty][tx], X = tx * T, Y = ty * T, below = grid[ty + 1]?.[tx], above = grid[ty - 1]?.[tx];
    if (v === 1) {
      px(c, X, Y, T, T, "#0f0c10"); for (let i = 0; i < 3; i++) px(c, X + rnd() * 12, Y + rnd() * 12, 3 + rnd() * 3, 2, rnd() < 0.5 ? "#1a161c" : "#08060a");
      if (below === 0 || below === 6) { px(c, X, Y + T - 5, T, 5, "#2a2430"); px(c, X, Y + T - 5, T, 1, "#4a4250"); px(c, X + rnd() * 10, Y + T - 4, 3, 1, "#1a1620"); } // the rock's face, lit along its top
      if (above === 0) px(c, X, Y, T, 1, "#2a2430");
    } else if (v === 2) {
      const deep = tt === "lethe" ? ["#3e4c5c", "#4a5a6a", "#5e6e7e"] : tt === "cocytus" ? ["#080c0e", "#0e1418", "#18222a"] : ["#0c121c", "#121a26", "#1c2838"];
      px(c, X, Y, T, T, deep[1]); for (let i = 0; i < 4; i++) { const yy = Y + rnd() * T; px(c, X + rnd() * 6, yy, 5 + rnd() * 8, 1, rnd() < 0.6 ? deep[2] : deep[0]); } // the current
      if (above === 0 || above === 6) px(c, X, Y, T, 2, "#7a8894"); if (below === 0) px(c, X, Y + T - 1, T, 1, "#5a6874"); // the lit edge where it meets the shore
    } else if (v === 3) {
      px(c, X, Y, T, T, "#c8400c"); for (let i = 0; i < 5; i++) px(c, X + rnd() * 12, Y + rnd() * 12, 2 + rnd() * 4, 2, rnd() < 0.5 ? "#ffd040" : "#ff8a20");
      for (let i = 0; i < 2; i++) px(c, X + rnd() * 10, Y + rnd() * 10, 4 + rnd() * 4, 3, "#4a1a0c"); // crust riding on it
      if (above === 0 || below === 0) px(c, X, above === 0 ? Y : Y + T - 2, T, 2, "#ff6a10");
    } else if (v === 4) {
      px(c, X, Y, T, T, "#0c090b"); for (const yy of [0, 8]) { px(c, X, Y + yy, T, 1, "#1e181c"); px(c, X + ((ty + yy / 8) % 2 ? 4 : 12), Y + yy, 1, 8, "#1e181c"); }
      if (below === 0) { px(c, X, Y + T - 3, T, 3, "#2a2228"); px(c, X, Y + T - 3, T, 1, "#4a3e46"); }
    } else if (v === 5) {
      px(c, X, Y, T, T, "#1e3a1a"); for (let i = 0; i < 9; i++) px(c, X + rnd() * 13, Y + rnd() * 13, 3, 3, ["#2a4a22", "#3a6a2e", "#4a7a36"][Math.floor(rnd() * 3)]); px(c, X + rnd() * 12, Y + rnd() * 12, 2, 2, "#f0f0f0");
    } else if (v === 6) {
      if (tt === "phlegethon") { px(c, X, Y, T, T, "#2a2220"); px(c, X, Y, 1, T, "#3a302c"); px(c, X + 8, Y, 1, T, "#141010"); px(c, X, Y + 7, T, 1, "#141010"); } // black stone slabs of the bridge
      else { px(c, X, Y, T, T, "#7a8a98"); for (let i = 0; i < 3; i++) px(c, X + rnd() * 10, Y + rnd() * 14, 5, 1, "#a8b8c4"); px(c, X + rnd() * 12, Y + rnd() * 12, 2, 2, "#5a6a74"); } // the ford: shallow, stones under it
    }
    // the shadow each solid thing casts onto the open ground below it, and a little to the side
    if ((v === 1 || v === 4 || v === 5) && (below === 0 || below === 6) && ty + 1 < UW_H) for (let k = 0; k < 4; k += 2) for (let x = X; x < X + T; x += 2) if ((x / 2 + k / 2) % 2 === 0 || k === 0) px(c, x, Y + T + k, 2, 2, "rgba(0,0,0,0.35)");
  }
  // 4. The Styx along the foot of the near shore and the head of the far one: a crisp lit line of shore.
  if (cell.y === 0) px(c, 0, 23 * T, W, 1, "#6a6a72"); if (cell.y === 1) px(c, 0, 6 * T - 1, W, 1, "#6a6a72");
  if (cell.hub) { for (let x = 0; x < W; x += 2) for (const yy of [14 * T + 2, 15 * T + 12]) px(c, x, yy, 2, 2, ((x / 2) % 3) ? "#9a9a8e" : "#7a7a70"); for (let y = 0; y < H; y += 2) for (const xx of [19 * T + 2, 20 * T + 12]) if (open(xx, y)) px(c, xx, y, 2, 2, ((y / 2) % 3) ? "#9a9a8e" : "#7a7a70"); } // the crossroads, two ways of beaten earth
  t.refresh();
}
