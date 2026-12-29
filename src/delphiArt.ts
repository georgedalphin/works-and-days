/**
 * (Dec 29, George: Delphi was underwhelming) The pictures of Delphi in the age of heroes: Apollo's stone house that
 * Trophonios and Agamedes built, under the Shining Rocks; the great altar; the omphalos between Zeus' golden eagles;
 * the Castalian spring in its cleft; the god's own laurel; the Sibyl's rock, Gaia's cleft, the stone Kronos swallowed;
 * the cities' gift-houses; bronze tripods and the spoils of war; the threshing floor and its laurel hut; Python's hollow;
 * the gate with Apollo's swans; pilgrims' tents. Flat pixel art, drawn rect by rect.
 */
import Phaser from "phaser";

type Ctx = CanvasRenderingContext2D;
function px(c: Ctx, x: number, y: number, w: number, h: number, col: string) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function canvasTex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) return scene.textures.get(key);
  const tex = scene.textures.createCanvas(key, w, h)!;
  const c = tex.getContext(); c.imageSmoothingEnabled = false; draw(c); tex.refresh(); return tex;
}
/** A seeded run of numbers, so every drawing comes out the same each time. */
function rnd(seed: number) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return (s >>> 8) / 16777216; }; }
/** A stepped pixel blob (an ellipse built of rows): no smooth curves. */
function blob(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  for (let y = -ry; y <= ry; y++) { const t = y / (ry + 0.5), hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t))); if (hw > 0) px(c, cx - hw, cy + y, hw * 2, 1, col); }
}
/** Courses of fitted ashlar: blocks staggered, a lit top edge and a dark joint under each. */
function ashlar(c: Ctx, x0: number, y0: number, w: number, h: number, seed: number, cols = ["#d6cbb0", "#cbbfa2", "#dfd5bc", "#c4b89a"], course = 8) {
  const r = rnd(seed);
  px(c, x0, y0, w, h, "#b8ab8c");
  for (let y = y0, row = 0; y < y0 + h; y += course, row++) {
    let x = x0 - (row % 2 ? 7 : 0);
    while (x < x0 + w) {
      const bw = 12 + Math.floor(r() * 12), xa = Math.max(x, x0), xb = Math.min(x + bw, x0 + w), hh = Math.min(course, y0 + h - y);
      if (xb > xa) { px(c, xa, y, xb - xa - 1, hh - 1, cols[Math.floor(r() * cols.length)]); px(c, xa, y, xb - xa - 1, 1, "#e8dfc8"); px(c, xa, y + hh - 1, xb - xa, 1, "#8e8268"); px(c, xb - 1, y, 1, hh, "#9a8e72"); }
      x += bw;
    }
  }
}
export function makeDelphiTextures(scene: Phaser.Scene) {
  // ---------------------------------------------------------------- the temple
  canvasTex(scene, "dl_temple", 192, 148, (c) => {
    px(c, 4, 142, 184, 6, "rgba(0,0,0,0.22)");
    // Three steps of the platform.
    for (const [i, x, w] of [[0, 2, 188], [1, 6, 180], [2, 10, 172]] as [number, number, number][]) { const y = 140 - i * 5; px(c, x, y, w, 5, i % 2 ? "#cfc3a6" : "#c4b798"); px(c, x, y, w, 1, "#e6dcc4"); px(c, x, y + 4, w, 1, "#8e8268"); }
    // The walls of fitted stone.
    ashlar(c, 18, 52, 156, 78, 0x7e301);
    px(c, 18, 52, 1, 78, "#e6dcc4"); px(c, 173, 52, 1, 78, "#8a7e64");
    // The porch: deep in shadow, the bronze doors at its back, warm light at their seam (the god's fire within).
    px(c, 62, 60, 68, 70, "#2a2018"); px(c, 62, 60, 68, 6, "#1c1510");
    px(c, 64, 66, 64, 1, "#3a2c20");
    px(c, 80, 74, 32, 56, "#8a6424"); px(c, 80, 74, 32, 1, "#c09a48"); px(c, 95, 74, 2, 56, "#e8a040"); px(c, 96, 74, 1, 56, "#ffd27a");
    for (let y = 80; y < 128; y += 8) for (const x of [84, 90, 101, 107]) px(c, x, y, 2, 2, "#d8b060"); // studs
    px(c, 82, 76, 12, 1, "#a07c34"); px(c, 98, 76, 12, 1, "#a07c34");
    px(c, 64, 126, 64, 4, "#4a3a2a"); px(c, 64, 126, 64, 1, "#6a5440"); // the porch floor
    // Antae, the wall ends either side of the porch.
    for (const x of [54, 130]) { px(c, x, 56, 8, 74, "#e2d8c0"); px(c, x, 56, 2, 74, "#f0e8d4"); px(c, x + 7, 56, 1, 74, "#a89c80"); }
    // Two columns, Cretan-made, wider at the top than the foot: red shafts, black cushion capitals, bronze bands.
    for (const cx of [76, 116]) {
      for (let y = 66; y < 126; y++) { const w = 10 - Math.floor((y - 66) / 22); px(c, cx - (w >> 1), y, w, 1, "#a8382a"); px(c, cx - (w >> 1), y, 2, 1, "#c8584a"); px(c, cx - (w >> 1) + w - 1, y, 1, 1, "#7a2418"); }
      px(c, cx - 8, 58, 16, 6, "#2a2018"); px(c, cx - 8, 58, 16, 1, "#4a3a2c"); px(c, cx - 7, 64, 14, 2, "#d8b060"); px(c, cx - 6, 126, 12, 3, "#cfc3a6");
    }
    // The entablature: a great timber beam with its round beam-ends, and a frieze of half-rosettes and blue panels.
    px(c, 12, 42, 168, 10, "#6a4a2a"); px(c, 12, 42, 168, 1, "#8a6a44"); px(c, 12, 51, 168, 1, "#4a3220");
    for (let x = 16; x < 176; x += 12) { px(c, x, 44, 6, 6, "#c8a060"); px(c, x + 2, 46, 2, 2, "#6a4a2a"); px(c, x, 44, 6, 1, "#e0c080"); }
    px(c, 10, 30, 172, 12, "#d8ccb0"); px(c, 10, 30, 172, 1, "#ece4d0"); px(c, 10, 41, 172, 1, "#8e8268");
    for (let x = 14, k = 0; x < 178; x += 14, k++) {
      if (k % 2) { px(c, x, 32, 10, 8, "#3a5a8a"); px(c, x + 2, 34, 6, 4, "#5a7aaa"); px(c, x + 4, 35, 2, 2, "#e8e0c8"); }
      else { px(c, x + 1, 33, 8, 6, "#a8382a"); px(c, x + 3, 34, 4, 4, "#e8e0c8"); px(c, x + 4, 35, 2, 2, "#d8b060"); }
    }
    // Laurel swags along the beam, red-berried, with white wool fillets.
    for (let i = 0; i < 6; i++) { const x0 = 18 + i * 26; for (let k = 0; k < 22; k++) { const y = 52 + Math.round(Math.sin((k / 21) * Math.PI) * 6); px(c, x0 + k, y, 1, 2, "#3e6a32"); if (k % 5 === 2) px(c, x0 + k, y + 1, 1, 1, "#c03a2a"); } px(c, x0, 52, 1, 8, "#f0ece0"); }
    // The flat roof, its parapet, horns of consecration on the corners and over the middle.
    px(c, 6, 20, 180, 10, "#b8ab8c"); px(c, 6, 20, 180, 2, "#d8ccb0"); px(c, 6, 29, 180, 1, "#7e7258");
    for (let x = 8; x < 184; x += 6) px(c, x, 23, 3, 1, "#a09478");
    const horns = (x: number, y: number) => { px(c, x, y + 6, 14, 3, "#e8dcc0"); px(c, x, y, 3, 6, "#e8dcc0"); px(c, x + 11, y, 3, 6, "#e8dcc0"); px(c, x + 3, y + 4, 8, 2, "#e8dcc0"); px(c, x, y + 8, 14, 1, "#a89c80"); };
    horns(6, 11); horns(172, 11); horns(89, 8);
    px(c, 128, 14, 10, 6, "#6a5a48"); px(c, 129, 14, 8, 1, "#8a7a66"); // the smoke-hole's hood (smoke rises from it)
    // Shields taken in war, hung on the walls; a bronze tripod painted on each side wall is the god's mark.
    for (const [x, y] of [[26, 74], [40, 96], [140, 74], [154, 96]] as [number, number][]) {
      blob(c, x + 6, y + 6, 6, 6, "#8a6a2a"); blob(c, x + 6, y + 6, 5, 5, "#c09040"); blob(c, x + 6, y + 6, 2, 2, "#e8c870"); px(c, x + 3, y + 2, 3, 1, "#f0d890");
    }
    for (const x of [30, 150]) { px(c, x, 112, 1, 10, "#6a4a2a"); px(c, x + 4, 112, 1, 10, "#6a4a2a"); px(c, x + 8, 112, 1, 10, "#6a4a2a"); px(c, x - 1, 110, 11, 3, "#8a6424"); px(c, x, 109, 2, 1, "#8a6424"); px(c, x + 7, 109, 2, 1, "#8a6424"); }
  });
  // ---------------------------------------------------------------- the great altar, its fire, smoke
  canvasTex(scene, "dl_altar", 76, 54, (c) => {
    px(c, 2, 50, 72, 4, "rgba(0,0,0,0.22)");
    px(c, 4, 42, 68, 8, "#bfb294"); px(c, 4, 42, 68, 1, "#ddd2b8"); px(c, 4, 49, 68, 1, "#857a62"); // the base
    ashlar(c, 8, 16, 60, 26, 0xa17a8, ["#d0c4a6", "#c6b99a", "#dacfb4"], 7);
    px(c, 8, 16, 60, 2, "#e8dfc8");
    px(c, 8, 26, 60, 3, "#a8382a"); px(c, 8, 26, 60, 1, "#c8584a"); for (let x = 12; x < 66; x += 8) px(c, x, 27, 3, 1, "#e8e0c8"); // a painted band
    px(c, 28, 34, 6, 8, "#6a2418"); px(c, 30, 30, 3, 4, "#7a2a1c"); px(c, 44, 36, 4, 6, "#6a2418"); // old blood, run down the front
    for (const [y, w] of [[44, 24], [46, 28], [48, 32]] as [number, number][]) { px(c, 38 - w / 2, y, w, 2, "#cfc3a6"); px(c, 38 - w / 2, y, w, 1, "#e6dcc4"); } // steps up to it
    px(c, 6, 12, 64, 5, "#b0a486"); px(c, 6, 12, 64, 1, "#d0c4a8"); // the top slab, ash-grey at the hearth
    px(c, 22, 10, 32, 3, "#8a8478"); px(c, 24, 9, 28, 1, "#a8a296");
    const horns = (x: number) => { px(c, x, 6, 10, 3, "#e8dcc0"); px(c, x, 0, 2, 6, "#e8dcc0"); px(c, x + 8, 0, 2, 6, "#e8dcc0"); px(c, x + 2, 4, 6, 2, "#e8dcc0"); };
    horns(6); horns(60);
  });
  const fire = canvasTex(scene, "dl_fire", 28 * 2, 18, (c) => {
    for (let f = 0; f < 2; f++) {
      const o = f * 28;
      const tongues: [number, number, number][] = f ? [[3, 8, 5], [8, 2, 5], [13, 5, 4], [18, 1, 5], [22, 7, 4]] : [[3, 5, 5], [8, 6, 4], [12, 1, 5], [17, 4, 5], [22, 3, 4]];
      for (const [x, top, w] of tongues) { px(c, o + x, top, w, 16 - top, "#d8501c"); px(c, o + x + 1, top + 3, w - 2, 13 - top - 3, "#f0a030"); px(c, o + x + 2, top + 7, Math.max(1, w - 4), 6 - (top > 4 ? 2 : 0), "#ffe070"); }
      px(c, o + 1, 15, 26, 3, "#3a2a20"); px(c, o + 4, 15, 4, 1, "#e06020"); px(c, o + 16, 16, 5, 1, "#e06020");
    }
  });
  fire.add(0, 0, 0, 0, 28, 18); fire.add(1, 0, 28, 0, 28, 18);
  const camp = canvasTex(scene, "dl_campfire", 16 * 2, 14, (c) => {
    for (let f = 0; f < 2; f++) { const o = f * 16; px(c, o + 2, 11, 12, 3, "#5a4a3a"); px(c, o + 3, 10, 4, 1, "#7a6a50"); px(c, o + 9, 10, 4, 1, "#7a6a50");
      const t: [number, number, number][] = f ? [[4, 4, 3], [7, 1, 3], [10, 5, 2]] : [[4, 2, 3], [7, 3, 2], [9, 1, 3]]; for (const [x, top, w] of t) { px(c, o + x, top, w, 11 - top, "#d8501c"); px(c, o + x + 1, top + 3, Math.max(1, w - 2), 8 - top - 1, "#f0a030"); } }
  });
  camp.add(0, 0, 0, 0, 16, 14); camp.add(1, 0, 16, 0, 16, 14);
  canvasTex(scene, "dl_smoke", 6, 6, (c) => { px(c, 1, 0, 4, 6, "rgba(200,196,188,0.8)"); px(c, 0, 1, 6, 4, "rgba(200,196,188,0.8)"); px(c, 1, 1, 2, 2, "rgba(232,228,220,0.9)"); });
  // ---------------------------------------------------------------- the omphalos and Zeus' eagles
  canvasTex(scene, "dl_omphalos", 30, 34, (c) => {
    px(c, 2, 30, 26, 4, "rgba(0,0,0,0.22)");
    px(c, 2, 24, 26, 7, "#bfb294"); px(c, 2, 24, 26, 1, "#ddd2b8"); px(c, 2, 30, 26, 1, "#857a62"); // the plinth
    blob(c, 15, 14, 10, 11, "#a89e88"); blob(c, 13, 11, 6, 6, "#bdb39c"); blob(c, 12, 9, 3, 3, "#cfc6b0"); px(c, 6, 22, 18, 3, "#8e846e");
    for (let k = -14; k <= 14; k += 5) for (let y = 4; y < 24; y++) { const x1 = 15 + k + Math.round((y - 4) * 0.45), x2 = 15 + k - Math.round((y - 4) * 0.45); for (const x of [x1, x2]) if (x > 5 && x < 25 && Math.abs(x - 15) < 9 - Math.abs(y - 14) * 0.2) px(c, x, y, 1, 1, "#e4dccb"); } // the woollen net
    for (const [x, y] of [[10, 9], [15, 7], [20, 10], [9, 15], [15, 13], [21, 16], [12, 20], [18, 20]] as [number, number][]) px(c, x, y, 2, 2, "#d8b060"); // knots, gilded
    px(c, 5, 16, 1, 10, "#f0ece0"); px(c, 24, 15, 1, 11, "#f0ece0"); px(c, 4, 26, 2, 1, "#c03a2a"); px(c, 24, 26, 2, 1, "#c03a2a"); // fillets hanging
  });
  canvasTex(scene, "dl_eaglepost", 18, 52, (c) => {
    px(c, 2, 48, 14, 4, "rgba(0,0,0,0.22)");
    px(c, 3, 44, 12, 5, "#bfb294"); px(c, 3, 44, 12, 1, "#ddd2b8");
    px(c, 5, 18, 8, 26, "#e2d8c0"); px(c, 5, 18, 2, 26, "#f0e8d4"); px(c, 12, 18, 1, 26, "#a89c80"); px(c, 3, 15, 12, 3, "#cfc3a6");
    // the eagle, gold, wings half raised
    const G1 = "#e8c040", G2 = "#b88a20", G3 = "#fff0a0";
    px(c, 7, 6, 4, 9, G1); px(c, 8, 3, 3, 3, G1); px(c, 11, 4, 2, 1, G2); px(c, 9, 4, 1, 1, "#3a2a10");
    px(c, 1, 2, 6, 3, G1); px(c, 0, 0, 3, 3, G1); px(c, 11, 2, 6, 3, G1); px(c, 15, 0, 3, 3, G1); px(c, 2, 5, 5, 3, G2); px(c, 11, 5, 5, 3, G2); px(c, 1, 2, 5, 1, G3); px(c, 12, 2, 5, 1, G3);
    px(c, 7, 13, 4, 2, G2); px(c, 6, 15, 6, 1, G2); px(c, 8, 6, 2, 3, G3);
  });
  // A bronze tripod-cauldron: a deep round bowl on three splayed legs, two ring handles standing up from its lip.
  canvasTex(scene, "dl_tripod", 28, 34, (c) => {
    const B = "#b08a3a", BL = "#e0bc68", BD = "#7a5a24", BDD = "#5a4018";
    px(c, 3, 31, 22, 3, "rgba(0,0,0,0.22)");
    for (const hx of [5, 17]) { px(c, hx, 0, 6, 2, B); px(c, hx, 0, 2, 7, B); px(c, hx + 4, 0, 2, 7, B); px(c, hx, 0, 6, 1, BL); } // ring handles
    for (let y = 6; y < 20; y++) { const t = (y - 6) / 14, hw = Math.round(12 - t * t * 7); px(c, 14 - hw, y, hw * 2, 1, y < 8 ? BL : y > 16 ? BD : B); } // the bowl
    px(c, 2, 6, 24, 2, BL); px(c, 2, 8, 24, 1, BDD); px(c, 5, 10, 3, 6, BL); px(c, 8, 12, 12, 1, "#d8b060");
    for (const [x0, x1] of [[6, 2], [14, 14], [22, 26]] as [number, number][]) for (let y = 18; y < 32; y++) { const x = Math.round(x0 + (x1 - x0) * (y - 18) / 13); px(c, x, y, 2, 1, BD); px(c, x, y, 1, 1, B); } // three legs, splayed
    px(c, 1, 31, 4, 1, BDD); px(c, 13, 31, 4, 1, BDD); px(c, 24, 31, 4, 1, BDD);
  });
  canvasTex(scene, "dl_heap", 34, 22, (c) => { // votive gifts heaped by the Way: cauldrons, spits, a helmet, a shield
    px(c, 1, 19, 32, 3, "rgba(0,0,0,0.22)");
    blob(c, 9, 14, 7, 5, "#8a6a2a"); blob(c, 9, 13, 6, 4, "#b08a3a"); px(c, 4, 10, 10, 1, "#e0bc68");
    blob(c, 24, 13, 8, 7, "#9a7a34"); blob(c, 24, 13, 6, 5, "#c09848"); blob(c, 24, 13, 2, 2, "#e8c870");
    for (let i = 0; i < 6; i++) px(c, 12 + i * 2, 3 + i, 1, 14 - i, "#6a5a48"); // a bundle of iron spits
    px(c, 14, 15, 8, 4, "#e8dcc0"); for (let x = 14; x < 22; x += 2) px(c, x, 15, 1, 4, "#c8bca0"); px(c, 15, 13, 6, 2, "#e8dcc0"); // a boar's-tusk helmet
  });
  canvasTex(scene, "dl_spoils", 26, 40, (c) => { // a trophy: a post, a captured shield and helmet, crossed spears
    px(c, 4, 37, 18, 3, "rgba(0,0,0,0.22)");
    px(c, 12, 6, 3, 32, "#7a5a3a"); px(c, 12, 6, 1, 32, "#9a7a52");
    for (let i = 0; i < 26; i++) { px(c, 1 + i, 33 - i, 1, 1, "#8a6a44"); px(c, 24 - i, 33 - i, 1, 1, "#8a6a44"); } px(c, 0, 6, 3, 3, "#c0c8cc"); px(c, 23, 6, 3, 3, "#c0c8cc");
    px(c, 5, 12, 16, 14, "#8a5a2a"); px(c, 6, 13, 14, 12, "#b88a4a"); px(c, 5, 18, 16, 2, "#5a3a1a"); px(c, 11, 12, 4, 14, "#d8b060"); // a figure-eight shield
    px(c, 9, 1, 8, 6, "#c09040"); px(c, 8, 4, 10, 2, "#c09040"); px(c, 10, 1, 6, 1, "#e8c870"); px(c, 12, 0, 2, 1, "#c03a2a");
  });
  // ---------------------------------------------------------------- the Shining Rocks (three faces) and the eagle aloft
  for (const v of [0, 1, 2]) canvasTex(scene, `dl_cliff${v}`, 640, 168, (c) => {
    const r = rnd(0xc11f + v * 977), cleft = v === 2 ? 320 : -999;
    for (let x = 0; x < 640; x += 2) {
      const dc = Math.abs(x - cleft);
      const top = 0, foot = 126 + Math.round(Math.sin(x / 37 + v) * 5 + Math.sin(x / 11) * 3);
      const band = Math.floor((x + Math.sin(x / 53) * 18) / 22) % 5;
      const base = ["#d8c8a4", "#cdb994", "#e0d2b0", "#c8b088", "#d4c09c"][band];
      px(c, x, top, 2, foot, base);
      if (dc < 22) { px(c, x, 0, 2, foot, dc < 10 ? "#2a2420" : "#5a4c3c"); continue; } // the Castalian cleft between the two faces
      for (let y = 6; y < foot; y += 3) { const n = r(); if (n < 0.08) px(c, x, y, 2, 3, "#e8dcc0"); else if (n < 0.16) px(c, x, y, 2, 3, "#b49a74"); else if (n < 0.2) px(c, x, y, 2, 2, "#c88a5a"); }
      if (r() < 0.06) { const y = 10 + Math.floor(r() * 90); px(c, x, y, 2, 14 + Math.floor(r() * 30), "#8e7a5c"); } // fissures
      px(c, x, foot - 6, 2, 6, "#9e8a6a"); px(c, x, foot, 2, 168 - foot, "rgba(0,0,0,0)");
    }
    for (let k = 0; k < 9; k++) { const x = 30 + Math.floor(r() * 580), y = 20 + Math.floor(r() * 80); if (Math.abs(x - cleft) < 30) continue; px(c, x, y, 26 + Math.floor(r() * 30), 2, "#f0e6d0"); px(c, x, y + 2, 26, 1, "#a08a66"); } // ledges catching the sun
    for (let k = 0; k < 7; k++) { const x = 20 + Math.floor(r() * 600), y = 24 + Math.floor(r() * 70); if (Math.abs(x - cleft) < 30) continue; px(c, x + 3, y - 9, 2, 3, "#2f4a2a"); px(c, x + 1, y - 6, 6, 3, "#355230"); px(c, x, y - 3, 8, 3, "#294226"); px(c, x + 3, y, 2, 2, "#5a3d22"); } // pines on the ledges
    // Scree at the foot, and the shadow the rock throws.
    for (let x = 0; x < 640; x += 3) { const foot = 126 + Math.round(Math.sin(x / 37 + v) * 5 + Math.sin(x / 11) * 3); if (Math.abs(x - cleft) < 22) { px(c, x, foot, 3, 6, "#3a3028"); continue; } px(c, x, foot, 3, 6 + Math.floor(r() * 8), r() < 0.5 ? "#a89a80" : "#bdb196"); if (r() < 0.25) px(c, x, foot + 12 + Math.floor(r() * 16), 3, 2, "#9a8e76"); }
    px(c, 0, 0, 640, 3, "#f4ecda");
  });
  canvasTex(scene, "dl_eagle", 14 * 2, 8, (c) => { for (let f = 0; f < 2; f++) { const o = f * 14; px(c, o + 5, 3, 4, 3, "#3a2a1c"); px(c, o + 6, 2, 2, 1, "#e8dcc0"); if (f) { px(c, o, 1, 5, 2, "#3a2a1c"); px(c, o + 9, 1, 5, 2, "#3a2a1c"); } else { px(c, o, 4, 5, 2, "#3a2a1c"); px(c, o + 9, 4, 5, 2, "#3a2a1c"); } px(c, o + 6, 6, 2, 2, "#4a3624"); } }).add(0, 0, 0, 0, 14, 8);
  scene.textures.get("dl_eagle").add(1, 0, 14, 0, 14, 8);
  // ---------------------------------------------------------------- the Castalian spring
  canvasTex(scene, "dl_spring", 112, 84, (c) => {
    px(c, 0, 0, 112, 50, "#c8b48c"); for (let y = 0; y < 50; y += 4) for (let x = (y % 8) * 2; x < 112; x += 18) px(c, x, y, 10, 2, "#d8c8a4"); // the rock behind
    px(c, 46, 0, 20, 44, "#2a2420"); px(c, 50, 0, 12, 46, "#1a1612"); px(c, 44, 0, 2, 44, "#7a6a50"); px(c, 66, 0, 2, 44, "#7a6a50"); // the cleft
    // A rock-cut basin, its steps going down into the water; the spring wells out of the cleft and falls into it.
    px(c, 8, 46, 96, 34, "#a89a7e"); px(c, 8, 46, 96, 2, "#cfc3a6");
    px(c, 14, 52, 84, 24, "#3a6a8a"); px(c, 14, 52, 84, 2, "#2a4a68"); for (let x = 18; x < 96; x += 9) px(c, x, 58 + (x % 3) * 4, 5, 1, "#8ab8d0");
    for (const [y, w] of [[74, 84], [70, 76], [66, 68]] as [number, number][]) { px(c, 56 - w / 2, y, w, 4, "#bfb294"); px(c, 56 - w / 2, y, w, 1, "#ddd2b8"); px(c, 56 - w / 2, y + 3, w, 1, "#8e8268"); } // steps (at the front)
    px(c, 4, 80, 104, 4, "rgba(0,0,0,0.2)");
    for (const x of [10, 100]) { px(c, x - 2, 30, 6, 18, "#3e6a32"); px(c, x - 4, 34, 10, 10, "#4a7a3a"); px(c, x - 1, 32, 2, 2, "#6a9a4a"); } // ferns at the rock's foot
    px(c, 30, 20, 4, 3, "#f0ece0"); px(c, 78, 16, 4, 3, "#f0ece0"); px(c, 31, 23, 1, 6, "#f0ece0"); px(c, 79, 19, 1, 7, "#c03a2a"); // fillets tied in the rock
  });
  const fall = canvasTex(scene, "dl_fall", 12 * 3, 30, (c) => {
    for (let f = 0; f < 3; f++) { const o = f * 12; px(c, o + 3, 0, 6, 26, "rgba(170,210,232,0.85)"); for (let y = (f * 3) % 9; y < 26; y += 9) { px(c, o + 4, y, 1, 4, "#f0f8ff"); px(c, o + 7, y + 4, 1, 3, "#e0f0fa"); } px(c, o, 24, 12, 6, "rgba(240,248,255,0.8)"); px(c, o + 1 + f, 26, 3, 2, "#ffffff"); }
  });
  for (let f = 0; f < 3; f++) fall.add(f, 0, f * 12, 0, 12, 30);
  // ---------------------------------------------------------------- laurels
  canvasTex(scene, "dl_laurel", 32, 42, (c) => {
    px(c, 4, 39, 24, 3, "rgba(0,0,0,0.22)");
    px(c, 14, 26, 4, 14, "#6a4a2e"); px(c, 14, 26, 1, 14, "#8a6a44");
    blob(c, 16, 15, 13, 13, "#2e5226"); blob(c, 14, 12, 10, 9, "#3a6630"); blob(c, 12, 9, 6, 5, "#4e7e3c");
    const r = rnd(0x1a5e1); for (let k = 0; k < 26; k++) { const x = 5 + Math.floor(r() * 22), y = 3 + Math.floor(r() * 22); px(c, x, y, 2, 1, r() < 0.5 ? "#5e8e46" : "#24401e"); }
    px(c, 20, 18, 1, 1, "#c03a2a"); px(c, 9, 20, 1, 1, "#c03a2a"); px(c, 23, 11, 1, 1, "#c03a2a");
  });
  canvasTex(scene, "dl_biglaurel", 84, 92, (c) => {
    px(c, 8, 87, 68, 5, "rgba(0,0,0,0.22)");
    px(c, 18, 80, 48, 8, "#bfb294"); px(c, 18, 80, 48, 1, "#ddd2b8"); px(c, 18, 87, 48, 1, "#857a62"); // its ring of stone
    px(c, 36, 48, 12, 34, "#5a3e26"); px(c, 36, 48, 3, 34, "#7a5a3a"); px(c, 30, 58, 8, 4, "#5a3e26"); px(c, 46, 54, 10, 4, "#5a3e26"); px(c, 34, 76, 16, 6, "#4a3220"); // the old twisted trunk
    blob(c, 42, 30, 38, 26, "#24401e"); blob(c, 38, 26, 32, 21, "#2e5226"); blob(c, 34, 22, 22, 15, "#3a6630"); blob(c, 30, 16, 12, 8, "#4e7e3c");
    const r = rnd(0xb16); for (let k = 0; k < 90; k++) { const x = 8 + Math.floor(r() * 68), y = 6 + Math.floor(r() * 46); if (Math.hypot((x - 42) / 38, (y - 30) / 26) < 1) px(c, x, y, 2, 1, r() < 0.5 ? "#5e8e46" : "#1c3418"); }
    for (const [x, y, col] of [[14, 40, "#f0ece0"], [24, 46, "#c03a2a"], [56, 44, "#f0ece0"], [68, 38, "#e8c040"], [46, 50, "#f0ece0"], [32, 50, "#e8c040"]] as [number, number, string][]) { px(c, x, y, 1, 8 + (x % 5), col); px(c, x - 1, y, 3, 1, col); } // fillets and gilded tablets tied in it
  });
  // ---------------------------------------------------------------- the gift-houses of the cities (four, by their colors)
  ([["dl_gift0", "#a8382a"], ["dl_gift1", "#3a5a8a"], ["dl_gift2", "#b8862a"], ["dl_gift3", "#3e6a3a"]] as [string, string][]).forEach(([key, band], i) => canvasTex(scene, key, 60, 56, (c) => {
    px(c, 2, 52, 56, 4, "rgba(0,0,0,0.22)");
    px(c, 2, 48, 56, 5, "#c4b798"); px(c, 2, 48, 56, 1, "#e0d6be");
    ashlar(c, 6, 18, 48, 30, 0x61f + i * 31);
    px(c, 4, 12, 52, 6, "#b8ab8c"); px(c, 4, 12, 52, 1, "#d8ccb0"); px(c, 4, 17, 52, 1, "#7e7258");
    px(c, 6, 18, 48, 4, band); for (let x = 8; x < 52; x += 6) px(c, x, 19, 2, 2, "#e8e0c8");
    px(c, 22, 26, 16, 22, "#2a2018"); px(c, 20, 24, 20, 3, "#cfc3a6"); px(c, 20, 24, 20, 1, "#ece4d0"); // the doorway and its lintel
    px(c, 24, 36, 4, 3, "#e8c040"); px(c, 31, 33, 3, 5, "#c09040"); px(c, 29, 42, 6, 3, "#b08a3a"); px(c, 25, 41, 2, 2, "#e0d8c8"); // gold and bronze glinting within
    px(c, 22, 26, 3, 22, "#8a6424"); px(c, 35, 26, 3, 22, "#8a6424"); // the bronze doors, folded back
    const horns = (x: number) => { px(c, x, 7, 8, 2, "#e8dcc0"); px(c, x, 3, 2, 4, "#e8dcc0"); px(c, x + 6, 3, 2, 4, "#e8dcc0"); };
    horns(6); horns(46);
  }));
  // ---------------------------------------------------------------- the Sibyl's rock; the stone Kronos swallowed; Gaia's cleft
  canvasTex(scene, "dl_sibyl", 64, 44, (c) => {
    px(c, 2, 40, 60, 4, "rgba(0,0,0,0.22)");
    blob(c, 22, 26, 20, 15, "#a89a80"); blob(c, 44, 28, 18, 13, "#9a8c72"); blob(c, 20, 22, 14, 10, "#bdb196"); blob(c, 44, 24, 12, 8, "#b0a48a");
    for (let y = 12; y < 40; y++) px(c, 32 + Math.round(Math.sin(y / 3) * 1.5), y, 2, 1, "#5a4e3e"); // the split
    px(c, 10, 18, 10, 2, "#d4c8ac"); px(c, 38, 18, 8, 2, "#c8bca0"); px(c, 6, 34, 6, 3, "#6e8a3e"); px(c, 54, 36, 5, 2, "#6e8a3e");
  });
  canvasTex(scene, "dl_kronos", 22, 26, (c) => {
    px(c, 1, 23, 20, 3, "rgba(0,0,0,0.22)");
    px(c, 2, 18, 18, 6, "#bfb294"); px(c, 2, 18, 18, 1, "#ddd2b8");
    blob(c, 11, 11, 7, 8, "#6e665a"); blob(c, 10, 9, 4, 4, "#8a8274"); px(c, 7, 6, 3, 2, "#c8c0b0"); // the stone, dark and glossy with oil
    for (const [x, y] of [[5, 8], [15, 7], [9, 13], [14, 14], [6, 15], [11, 4]] as [number, number][]) { px(c, x, y, 3, 2, "#f4f0e8"); px(c, x + 1, y + 2, 1, 1, "#e0dcd0"); } // tufts of white wool
  });
  canvasTex(scene, "dl_gaia", 80, 44, (c) => {
    blob(c, 34, 30, 30, 10, "#7a6a50"); blob(c, 34, 30, 26, 8, "#5a4c3a"); // the sunken ground round it
    for (let x = 10; x < 60; x++) { const y = 28 + Math.round(Math.sin(x / 5) * 3), d = 3 + ((x * 7) % 3); px(c, x, y, 1, d, "#14100c"); px(c, x, y - 1, 1, 1, "#3a3028"); } // the cleft
    for (const [x, y, rx, ry] of [[8, 30, 6, 4], [60, 32, 7, 5], [22, 20, 5, 3], [48, 22, 6, 3]] as [number, number, number, number][]) { blob(c, x, y, rx, ry, "#9a8e76"); blob(c, x - 1, y - 1, rx - 2, ry - 1, "#b4a88e"); } // rocks about it
    for (let k = 0; k < 4; k++) blob(c, 28 + k * 2, 18 - k * 3, 9 - k * 2, 3, k % 2 ? "#6a7a4a" : "#56663a"); px(c, 34, 6, 5, 3, "#56663a"); px(c, 38, 7, 1, 1, "#e8c040"); px(c, 39, 8, 2, 1, "#c03a2a"); // the coiled serpent of stone, Earth's
    px(c, 64, 10, 14, 14, "#9a8e76"); px(c, 64, 10, 14, 2, "#bcb096"); px(c, 64, 23, 14, 1, "#6e6452"); px(c, 68, 7, 6, 3, "#8a8474"); // an old rough altar
    px(c, 70, 2, 2, 6, "#f0ece0"); px(c, 72, 4, 2, 4, "#c03a2a"); for (const [x, y] of [[66, 14], [74, 18]] as [number, number][]) px(c, x, y, 3, 2, "#e8dcc0"); // fillets, a few offerings of barley cake
  });
  canvasTex(scene, "dl_vapor", 8, 8, (c) => { px(c, 2, 0, 4, 8, "rgba(220,226,210,0.5)"); px(c, 0, 2, 8, 4, "rgba(220,226,210,0.5)"); });
  // ---------------------------------------------------------------- the threshing floor's laurel hut; Python's hollow; tents; the gate
  canvasTex(scene, "dl_laurelhut", 46, 42, (c) => {
    px(c, 2, 39, 42, 3, "rgba(0,0,0,0.22)");
    for (let y = 6; y < 40; y++) { const hw = Math.round(6 + (y - 6) * 0.5); px(c, 23 - hw, y, hw * 2, 1, y % 3 ? "#3a6630" : "#2e5226"); }
    const r = rnd(0x407); for (let k = 0; k < 50; k++) { const y = 8 + Math.floor(r() * 30), hw = Math.round(6 + (y - 6) * 0.5) - 1, x = 23 - hw + Math.floor(r() * hw * 2); px(c, x, y, 2, 1, r() < 0.5 ? "#5e8e46" : "#24401e"); }
    px(c, 18, 26, 10, 14, "#1c1610"); px(c, 22, 2, 2, 6, "#6a4a2e"); px(c, 20, 0, 6, 2, "#6a4a2e");
  });
  canvasTex(scene, "dl_python", 136, 64, (c) => {
    blob(c, 68, 36, 64, 22, "#6a5c46"); blob(c, 68, 37, 58, 18, "#4a4034"); blob(c, 68, 38, 48, 13, "#2a241e"); blob(c, 70, 40, 34, 8, "#14100c"); // the hollow, going down into dark
    for (const [x, y, rx, ry] of [[10, 40, 8, 6], [126, 38, 8, 7], [30, 18, 7, 4], [104, 18, 8, 4], [56, 14, 6, 3]] as [number, number, number, number][]) { blob(c, x, y, rx, ry, "#8a7e66"); blob(c, x - 1, y - 1, rx - 2, ry - 2, "#a89c82"); }
    // The serpent's bones, a great coil of them half sunk in the hollow: vertebrae with their ribs, and the skull.
    const spine: [number, number][] = []; for (let k = 0; k < 30; k++) { const t = k / 29, a = t * Math.PI * 2.6; spine.push([Math.round(64 + Math.cos(a) * (46 - t * 26)), Math.round(38 + Math.sin(a) * (14 - t * 7))]); }
    for (const [x, y] of spine) { px(c, x - 2, y - 1, 5, 3, "#d8d0bc"); px(c, x - 1, y - 2, 3, 1, "#ece6d6"); px(c, x - 4, y + 1, 2, 3, "#c8c0aa"); px(c, x + 3, y + 1, 2, 3, "#c8c0aa"); }
    const [hx, hy] = spine[spine.length - 1];
    px(c, hx - 4, hy - 8, 16, 10, "#e0d8c4"); px(c, hx - 4, hy - 8, 16, 1, "#f0ece0"); px(c, hx, hy - 5, 3, 3, "#2a241e"); px(c, hx + 6, hy - 5, 3, 3, "#2a241e"); px(c, hx - 4, hy + 1, 16, 2, "#c8c0aa");
    for (let x = hx - 3; x < hx + 12; x += 3) px(c, x, hy + 3, 1, 4, "#f4f0e8"); // the fangs
    px(c, 20, 54, 3, 2, "#c03a2a"); px(c, 110, 52, 2, 3, "#f0ece0"); // a fillet someone has dared to leave
  });
  for (const [key, cloth, shade] of [["dl_tent0", "#d8c8a0", "#b0a078"], ["dl_tent1", "#c88a5a", "#a06a40"]] as [string, string, string][]) canvasTex(scene, key, 34, 26, (c) => {
    px(c, 1, 23, 32, 3, "rgba(0,0,0,0.22)");
    for (let y = 2; y < 24; y++) { const hw = Math.round((y - 1) * 0.72); px(c, 17 - hw, y, hw * 2, 1, y % 4 ? cloth : shade); }
    px(c, 14, 12, 6, 12, "#3a2a1c"); px(c, 16, 0, 2, 4, "#6a4a2e"); px(c, 0, 23, 2, 2, "#6a4a2e"); px(c, 32, 23, 2, 2, "#6a4a2e");
  });
  canvasTex(scene, "dl_gate", 96, 64, (c) => {
    const S = "#b8a888", SL = "#d4c6a6", SD = "#8a7e64", SDD = "#6a6048";
    px(c, 2, 61, 92, 3, "rgba(0,0,0,0.22)");
    for (const x0 of [0, 80]) { px(c, x0, 24, 16, 38, S); px(c, x0, 24, 16, 1, SL); px(c, x0, 24, 1, 38, SL); px(c, x0 + 15, 24, 1, 38, SD); px(c, x0, 40, 16, 1, SDD); px(c, x0 + 7, 24, 1, 16, SDD); px(c, x0 + 4, 41, 1, 21, SDD); }
    px(c, 0, 17, 96, 8, S); px(c, 0, 17, 96, 1, SL); px(c, 0, 24, 96, 1, SDD);
    for (const [x, w] of [[0, 20], [76, 20]]) { px(c, x, 4, w, 13, S); px(c, x, 4, w, 1, SL); px(c, x, 10, w, 1, SDD); }
    // The relieving triangle's slab: a tripod between two of Apollo's swans.
    for (let y = 0; y < 17; y++) { const half = Math.round(((y + 1) / 17) * 28); px(c, 48 - half, y, half * 2, 1, "#c8b896"); }
    px(c, 44, 6, 8, 3, "#9a8a6a"); px(c, 45, 9, 1, 7, "#8a7a5a"); px(c, 48, 9, 1, 7, "#8a7a5a"); px(c, 51, 9, 1, 7, "#8a7a5a"); px(c, 44, 5, 2, 1, "#9a8a6a"); px(c, 50, 5, 2, 1, "#9a8a6a");
    const swan = (x: number, d: number) => { px(c, x, 11, 8 * d, 4, "#e8e0cc"); px(c, x + 7 * d - (d < 0 ? 1 : 0), 6, 2 * d || 2, 6, "#e8e0cc"); px(c, x + 8 * d - (d < 0 ? 2 : 0), 6, 2, 1, "#d8a040"); px(c, x + 1 * d, 11, 5 * d, 1, "#f4f0e4"); };
    swan(30, 1); swan(66, -1);
    for (const x of [0, 80]) { px(c, x + 3, 44, 10, 2, "#3e6a32"); px(c, x + 5, 46, 1, 8, "#f0ece0"); } // laurel boughs hung on the jambs
  });
}
