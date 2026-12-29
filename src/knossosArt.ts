/**
 * (Dec 29, George: Knossos and the Labyrinth wanted the upgrade Delphi got) The pictures of Minos' Knossos: frescoes
 * (bull-leaping, dolphins, griffins, the procession), the gypsum throne, horns of consecration, the great double axe
 * on its stand, storage jars, the round grain pits, Ariadne's dancing floor with the labyrinth inlaid in it, the
 * theatral steps, Daedalus' bench and the hollow wooden cow, the snake goddess' shrine, market stalls, the Labyrinth's
 * gate in the hill; and below, the Labyrinth's own: smoke-black frescoes, cold torch brackets, carved pillars, the
 * Minotaur's den, a shaft of daylight, chalk marks. Flat pixel art, rect by rect.
 */
import Phaser from "phaser";

type Ctx = CanvasRenderingContext2D;
function px(c: Ctx, x: number, y: number, w: number, h: number, col: string) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function canvasTex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) return scene.textures.get(key);
  const tex = scene.textures.createCanvas(key, w, h)!;
  const c = tex.getContext(); c.imageSmoothingEnabled = false; draw(c); tex.refresh(); return tex;
}
function rnd(seed: number) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return (s >>> 8) / 16777216; }; }
function blob(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  for (let y = -ry; y <= ry; y++) { const t = y / (ry + 0.5), hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t))); if (hw > 0) px(c, cx - hw, cy + y, hw * 2, 1, col); }
}
/** A fresco panel's frame: a band of red, a black-and-yellow border, the painted ground inside. */
function panel(c: Ctx, w: number, h: number, ground: string) {
  px(c, 0, 0, w, h, "#a8382a"); px(c, 1, 1, w - 2, h - 2, "#2a2018"); px(c, 2, 2, w - 4, h - 4, "#d8b040"); px(c, 3, 3, w - 6, h - 6, ground);
}

export function makeKnossosTextures(scene: Phaser.Scene) {
  // ---------------------------------------------------------------- frescoes (each 48 × 28; the Labyrinth's are smoke-dark copies)
  const bull = (c: Ctx, x: number, y: number, col: string, dark: string) => {
    px(c, x, y + 4, 18, 7, col); px(c, x + 17, y + 2, 5, 6, col); px(c, x + 21, y, 1, 3, "#f4f0e4"); px(c, x + 18, y, 1, 2, "#f4f0e4"); // body, head, horns
    for (const lx of [1, 4, 13, 16]) px(c, x + lx, y + 11, 2, 5, dark); px(c, x - 3, y + 5, 3, 1, col); px(c, x + 20, y + 4, 1, 1, "#1a1210"); // legs (flying gallop), tail, eye
    for (const [sx, sy] of [[4, 6], [9, 5], [12, 8]] as [number, number][]) px(c, x + sx, y + sy, 2, 2, "#f0e8d8"); // a dappled hide
  };
  const leaper = (c: Ctx, x: number, y: number, skin: string) => { px(c, x, y, 8, 2, skin); px(c, x + 7, y - 1, 2, 2, skin); px(c, x - 2, y + 1, 3, 1, skin); px(c, x + 3, y + 2, 3, 1, "#f0e8d8"); };
  const frescoes: Record<string, (c: Ctx) => void> = {
    bulls: (c) => { panel(c, 48, 28, "#5a8ab8"); px(c, 3, 20, 42, 5, "#e8c88a"); bull(c, 13, 9, "#a85a30", "#6a3418"); leaper(c, 18, 6, "#b86a3a"); px(c, 34, 11, 2, 8, "#e8d8c0"); px(c, 6, 12, 2, 8, "#b86a3a"); }, // a leaper over the bull's back, a girl at its horns, a boy behind
    dolphins: (c) => { panel(c, 48, 28, "#8ab8d8"); for (const [x, y] of [[8, 10], [26, 6], [20, 16]] as [number, number][]) { px(c, x, y, 12, 3, "#3a5a8a"); px(c, x, y + 3, 10, 1, "#e8d8b0"); px(c, x + 11, y - 1, 3, 2, "#3a5a8a"); px(c, x - 2, y + 1, 2, 3, "#3a5a8a"); px(c, x + 4, y - 2, 3, 2, "#3a5a8a"); px(c, x + 9, y + 1, 1, 1, "#1a1210"); } for (let x = 4; x < 44; x += 3) px(c, x, 22 + (x % 2), 2, 1, "#f4f0e4"); },
    griffins: (c) => { panel(c, 48, 28, "#c86a4a"); for (const [x, d] of [[10, 1], [38, -1]] as [number, number][]) { px(c, x - (d < 0 ? 10 : 0), 12, 10, 6, "#e8d8a8"); px(c, x + (d > 0 ? 9 : -11), 8, 3, 5, "#e8d8a8"); px(c, x + (d > 0 ? 11 : -12), 9, 2, 1, "#a8382a"); for (let k = 0; k < 4; k++) px(c, x - (d < 0 ? 10 : 0) + 1 + k * 2, 18, 1, 5, "#c8b888"); for (let k = 0; k < 3; k++) px(c, x - (d < 0 ? 8 : -2) + k * 2, 13, 1, 3, "#3a5a8a"); } for (let x = 20; x < 30; x += 2) px(c, x, 12 + (x % 4), 1, 10, "#4a7a3a"); }, // two wingless griffins couched among lilies
    procession: (c) => { panel(c, 48, 28, "#e8d8b0"); for (let k = 0; k < 4; k++) { const x = 6 + k * 10; px(c, x, 8, 4, 4, "#a8582a"); px(c, x - 1, 12, 6, 10, k % 2 ? "#3a5a8a" : "#c8a040"); px(c, x + 1, 6, 3, 2, "#1a1210"); px(c, x + 4, 12, 3, 2, "#a8582a"); px(c, x + 6, 10, 2, 4, "#e8c040"); } }, // youths carrying cups and jars
    spirals: (c) => { panel(c, 48, 28, "#e8d8b0"); for (let k = 0; k < 4; k++) { const x = 8 + k * 10, y = 14; for (const [dx, dy] of [[0, 0], [1, 0], [2, 1], [2, 2], [1, 3], [-1, 3], [-2, 2], [-2, 0], [-1, -2], [2, -2], [4, 0], [4, 3]] as [number, number][]) px(c, x + dx, y + dy, 1, 1, "#3a5a8a"); px(c, x + 3, y + 4, 5, 1, "#a8382a"); } },
  };
  for (const [k, draw] of Object.entries(frescoes)) {
    canvasTex(scene, `kn_fr_${k}`, 48, 28, draw);
    canvasTex(scene, `lab_fr_${k}`, 48, 28, (c) => { draw(c); const d = c.getImageData(0, 0, 48, 28), p = d.data, r = rnd(0xfade + k.length * 31); for (let i = 0; i < p.length; i += 4) { const g = (p[i] + p[i + 1] + p[i + 2]) / 3, f = 0.35 + r() * 0.12; p[i] = Math.round(p[i] * f + g * 0.1); p[i + 1] = Math.round(p[i + 1] * f + g * 0.08); p[i + 2] = Math.round(p[i + 2] * f + g * 0.06); if (r() < 0.12) p[i + 3] = 0; } c.putImageData(d, 0, 0); });
  }
  // ---------------------------------------------------------------- the palace's furnishings
  canvasTex(scene, "kn_throne", 24, 32, (c) => {
    px(c, 1, 29, 22, 3, "rgba(0,0,0,0.22)");
    for (let y = 2; y < 18; y++) { const w = 16 + Math.round(Math.sin(y / 2.5) * 2); px(c, 12 - w / 2, y, w, 1, "#e8e0d0"); } // the wavy back, gypsum
    px(c, 4, 1, 16, 2, "#f4f0e8"); px(c, 6, 4, 12, 12, "#d8d0c0");
    px(c, 2, 18, 20, 5, "#e8e0d0"); px(c, 2, 18, 20, 1, "#f8f4ec"); px(c, 4, 23, 3, 7, "#d0c8b6"); px(c, 17, 23, 3, 7, "#d0c8b6"); px(c, 8, 23, 8, 2, "#c8c0ae"); // the seat on its legs
    px(c, 1, 29, 22, 1, "#a89e8a");
  });
  canvasTex(scene, "kn_horns", 28, 16, (c) => { // horns of consecration, plastered and painted
    px(c, 1, 10, 26, 5, "#f0e8d8"); px(c, 1, 2, 5, 8, "#f0e8d8"); px(c, 22, 2, 5, 8, "#f0e8d8"); px(c, 2, 1, 3, 1, "#faf6ee"); px(c, 23, 1, 3, 1, "#faf6ee");
    px(c, 6, 7, 16, 3, "#f0e8d8"); px(c, 1, 14, 26, 1, "#a89c80"); px(c, 1, 12, 26, 1, "#a8382a");
  });
  canvasTex(scene, "kn_labrys", 22, 40, (c) => { // the great double axe on its stepped stand
    px(c, 2, 36, 18, 4, "rgba(0,0,0,0.22)");
    for (const [y, w] of [[32, 18], [29, 14], [26, 10]] as [number, number][]) { px(c, 11 - w / 2, y, w, 3, "#cfc3a6"); px(c, 11 - w / 2, y, w, 1, "#e8dcc4"); }
    px(c, 10, 4, 2, 22, "#8a6a3a"); px(c, 10, 4, 1, 22, "#a8844a");
    for (const d of [-1, 1]) for (let k = 0; k < 7; k++) { const x = d < 0 ? 9 - k : 12 + k, h = 4 + Math.round(k * 0.9); px(c, x, 8 - Math.round(h / 2) + 1, 1, h, k === 6 ? "#b08a20" : "#e8c040"); }
    px(c, 3, 3, 1, 9, "#fff0a0"); px(c, 18, 3, 1, 9, "#fff0a0"); px(c, 10, 2, 2, 2, "#e8c040");
  });
  canvasTex(scene, "kn_pithos", 16, 26, (c) => {
    px(c, 2, 23, 12, 3, "rgba(0,0,0,0.22)");
    for (let y = 2; y < 24; y++) { const t = (y - 2) / 22, w = Math.round(6 + Math.sin(t * Math.PI) * 6); px(c, 8 - w / 2, y, w, 1, y % 5 === 0 ? "#8a4a2a" : "#b8683a"); }
    px(c, 4, 1, 8, 2, "#c87a4a"); px(c, 5, 0, 6, 1, "#d88a5a"); for (const y of [8, 14, 19]) for (let x = 3; x < 13; x += 2) px(c, x, y, 1, 1, "#e8c88a"); // rope bands in relief
    px(c, 1, 7, 2, 3, "#a8582a"); px(c, 13, 7, 2, 3, "#a8582a");
  });
  canvasTex(scene, "kn_kouloura", 56, 34, (c) => { // a round stone-lined pit for grain
    blob(c, 28, 17, 26, 15, "#9a8e76"); blob(c, 28, 17, 23, 13, "#b4a88e"); blob(c, 28, 18, 20, 11, "#4a3e30"); blob(c, 28, 19, 16, 8, "#3a3026");
    for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, x = Math.round(28 + Math.cos(a) * 24), y = Math.round(17 + Math.sin(a) * 14); px(c, x - 2, y - 1, 4, 2, "#c8bc9e"); }
    px(c, 20, 22, 6, 2, "#c8a050"); px(c, 30, 24, 5, 1, "#c8a050");
  });
  // Ariadne's dancing floor: paved, with the labyrinth itself inlaid in dark stone, its seven rings round the middle.
  canvasTex(scene, "kn_dance", 176, 128, (c) => {
    px(c, 0, 0, 176, 128, "rgba(0,0,0,0)");
    for (let y = 0; y < 128; y++) for (let x = 0; x < 176; x++) { const d = Math.hypot((x - 88) / 86, (y - 64) / 62); if (d < 1) px(c, x, y, 1, 1, d > 0.95 ? "#a8382a" : "#e8dcc4"); }
    // the classical seven-course labyrinth, squared to pixels: concentric rings opened and joined at the top
    for (let k = 0; k < 7; k++) {
      const rx = 74 - k * 10, ry = 52 - k * 7.4;
      for (let t = 0; t < 360; t += 1.2) { const a = (t * Math.PI) / 180; if (Math.abs(((t + k * 30) % 360) - 270) < 10) continue; const x = Math.round(88 + Math.cos(a) * rx), y = Math.round(64 + Math.sin(a) * ry); px(c, x, y, 2, 2, "#3a3026"); }
    }
    px(c, 84, 60, 8, 8, "#a8382a"); px(c, 86, 62, 4, 4, "#e8c040"); // the middle, where the dance turns back
  });
  canvasTex(scene, "kn_steps", 176, 56, (c) => { // the theatral area's stepped seats
    for (let k = 0; k < 6; k++) { const y = k * 9; px(c, 0, y, 176, 9, k % 2 ? "#d4c8ac" : "#cabea0"); px(c, 0, y, 176, 1, "#ece4d0"); px(c, 0, y + 8, 176, 1, "#8e8268"); for (let x = (k * 13) % 24; x < 176; x += 24) px(c, x, y + 1, 1, 7, "#a89c80"); }
  });
  canvasTex(scene, "kn_cow", 44, 34, (c) => { // Daedalus' hollow wooden cow on its wheels, a hide stretched over it
    px(c, 2, 31, 40, 3, "rgba(0,0,0,0.22)");
    px(c, 6, 10, 26, 12, "#a87a4a"); px(c, 6, 10, 26, 1, "#c89a62"); for (const [x, y] of [[10, 13], [18, 12], [24, 16]] as [number, number][]) px(c, x, y, 4, 3, "#f0e8d8");
    px(c, 30, 6, 9, 9, "#a87a4a"); px(c, 37, 4, 2, 3, "#f0e8d8"); px(c, 31, 4, 2, 3, "#f0e8d8"); px(c, 36, 9, 1, 1, "#1a1210"); px(c, 2, 12, 4, 1, "#a87a4a");
    for (const x of [8, 13, 24, 29]) px(c, x, 22, 2, 5, "#7a5a34"); px(c, 6, 26, 28, 2, "#6a4a2a");
    for (const x of [7, 29]) { blob(c, x, 29, 4, 3, "#5a3e24"); px(c, x - 1, 28, 2, 2, "#8a6a44"); }
    px(c, 16, 14, 6, 5, "#3a2a1c"); px(c, 17, 15, 4, 1, "#6a5a48"); // a little door in its flank
  });
  canvasTex(scene, "kn_bench", 52, 30, (c) => { // Daedalus' bench: adze, saw, plumb line, a model of a wing in feathers and wax
    px(c, 2, 27, 48, 3, "rgba(0,0,0,0.22)");
    px(c, 2, 12, 48, 4, "#8a6a44"); px(c, 2, 12, 48, 1, "#a88a5a"); for (const x of [4, 44]) px(c, x, 16, 3, 11, "#6a4a2e");
    px(c, 6, 9, 10, 3, "#c0c8cc"); px(c, 14, 8, 2, 4, "#6a4a2e"); px(c, 20, 6, 12, 1, "#c0c8cc"); for (let x = 20; x < 32; x += 2) px(c, x, 7, 1, 1, "#808890"); // adze, saw
    px(c, 36, 2, 1, 10, "#d8d0c0"); px(c, 35, 11, 3, 2, "#b08a3a"); // plumb line
    for (let k = 0; k < 7; k++) px(c, 40 + k, 4 + Math.floor(k / 2), 1, 8 - k, k % 2 ? "#f0ece0" : "#d8d0c0"); px(c, 39, 9, 9, 1, "#e8c870"); // the wing
    for (let k = 0; k < 5; k++) px(c, 8 + k * 5, 18, 3, 2, "#c8a060"); // shavings
  });
  canvasTex(scene, "kn_shrine", 44, 44, (c) => { // a little shrine: a stepped altar, horns, and the goddess with a snake in each raised hand
    px(c, 2, 41, 40, 3, "rgba(0,0,0,0.22)");
    px(c, 4, 18, 36, 24, "#e8dcc4"); px(c, 4, 18, 36, 1, "#faf2e0"); px(c, 4, 30, 36, 3, "#a8382a");
    px(c, 2, 14, 40, 5, "#cfc3a6"); px(c, 2, 14, 40, 1, "#e8dcc4");
    px(c, 4, 8, 6, 6, "#f0e8d8"); px(c, 34, 8, 6, 6, "#f0e8d8"); px(c, 10, 12, 24, 2, "#f0e8d8");
    px(c, 18, 20, 8, 10, "#2a2018"); px(c, 20, 22, 4, 2, "#d8a47a"); px(c, 19, 24, 6, 6, "#c8a040"); px(c, 17, 21, 2, 4, "#5a7a3a"); px(c, 25, 21, 2, 4, "#5a7a3a"); px(c, 16, 20, 2, 1, "#5a7a3a"); px(c, 26, 20, 2, 1, "#5a7a3a"); // the goddess in her niche
    px(c, 8, 34, 4, 6, "#b8683a"); px(c, 32, 34, 4, 6, "#b8683a"); // offering jars
  });
  canvasTex(scene, "kn_stall", 36, 28, (c) => {
    px(c, 1, 25, 34, 3, "rgba(0,0,0,0.22)");
    for (let x = 0; x < 36; x += 6) px(c, x, 2, 6, 6, (x / 6) % 2 ? "#3a5a8a" : "#e8dcc4"); px(c, 0, 8, 36, 1, "#2a3a5a");
    px(c, 2, 8, 2, 18, "#6a4a2e"); px(c, 32, 8, 2, 18, "#6a4a2e"); px(c, 2, 16, 32, 4, "#8a6a44"); px(c, 2, 16, 32, 1, "#a88a5a");
    px(c, 6, 13, 4, 3, "#e8c040"); px(c, 12, 12, 5, 4, "#b8683a"); px(c, 19, 13, 4, 3, "#5a8a3a"); px(c, 25, 12, 5, 4, "#c87a4a"); // saffron, a jar, herbs, figs
  });
  // The Labyrinth's gate, cut into the hill: a face of rock, a doorway of huge dressed blocks, bronze doors, double axes cut deep.
  canvasTex(scene, "kn_labgate", 144, 104, (c) => {
    const r = rnd(0x1abe7);
    for (let x = 0; x < 144; x += 2) { const top = 6 + Math.round(Math.sin(x / 19) * 5 + Math.sin(x / 7) * 2); px(c, x, top, 2, 98 - top, ["#9a8a6e", "#8e7e62", "#a69678"][Math.floor(x / 26) % 3]); for (let y = top + 3; y < 96; y += 4) if (r() < 0.12) px(c, x, y, 2, 3, r() < 0.5 ? "#b4a486" : "#7a6c54"); }
    px(c, 0, 96, 144, 8, "rgba(0,0,0,0.25)");
    px(c, 40, 20, 64, 80, "#cfc3a6"); px(c, 40, 20, 64, 2, "#e8dcc4"); for (const y of [36, 54, 72, 88]) px(c, 40, y, 64, 1, "#9a8e72"); px(c, 71, 20, 1, 16, "#9a8e72"); px(c, 56, 36, 1, 18, "#9a8e72"); px(c, 86, 36, 1, 18, "#9a8e72"); // dressed blocks
    px(c, 52, 40, 40, 60, "#1a1410"); px(c, 54, 42, 17, 58, "#8a6424"); px(c, 73, 42, 17, 58, "#8a6424"); px(c, 71, 42, 2, 58, "#120e0a"); for (let y = 48; y < 98; y += 8) for (const x of [58, 66, 77, 85]) px(c, x, y, 2, 2, "#d8b060"); // the bronze doors
    px(c, 46, 32, 52, 8, "#d8ccb0"); px(c, 46, 32, 52, 1, "#f0e8d4"); px(c, 46, 39, 52, 1, "#8e8268"); // the lintel
    const axe = (x: number, y: number) => { px(c, x, y, 1, 12, "#5a4e3e"); for (let k = 0; k < 4; k++) { px(c, x - 1 - k, y + 2 - Math.floor(k / 2), 1, 4 + k, "#5a4e3e"); px(c, x + 1 + k, y + 2 - Math.floor(k / 2), 1, 4 + k, "#5a4e3e"); } };
    axe(46, 50); axe(97, 50); axe(46, 74); axe(97, 74);
    px(c, 58, 10, 28, 4, "#e8dcc0"); px(c, 58, 2, 5, 8, "#e8dcc0"); px(c, 81, 2, 5, 8, "#e8dcc0"); px(c, 63, 8, 18, 2, "#e8dcc0"); // horns of consecration above
  });
  // The hill the Labyrinth is cut into: a long rocky mound, scrub and thyme on it, outcrops of grey stone.
  canvasTex(scene, "kn_hill", 448, 256, (c) => {
    const r = rnd(0x4111);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 448; x += 2) {
      const d = Math.hypot((x - 224) / 224, (y - 128) / 128) + Math.sin(x / 23) * 0.03 + Math.sin(y / 11 + x / 40) * 0.02;
      if (d >= 1) continue;
      const shade = y < 128 - 70 * Math.sqrt(Math.max(0, 1 - ((x - 224) / 224) ** 2)) + 14 ? "#b8ac8a" : d > 0.92 ? "#8e8266" : y > 200 ? "#9a8e70" : "#a89c7c";
      px(c, x, y, 2, 1, shade);
    }
    for (let k = 0; k < 110; k++) { const x = 16 + Math.floor(r() * 416), y = 10 + Math.floor(r() * 236); if (Math.hypot((x - 224) / 216, (y - 128) / 122) >= 1) continue; const n = r(); if (n < 0.45) { px(c, x, y, 6, 4, "#7a8a48"); px(c, x + 1, y - 1, 4, 1, "#8a9a54"); } else if (n < 0.75) { px(c, x, y, 8, 5, "#8a8474"); px(c, x, y, 8, 1, "#a8a292"); px(c, x, y + 5, 8, 1, "#5e5a50"); } else px(c, x, y, 3, 2, "#c8a0c8"); } // scrub, stones, thyme in flower
  });
  // ---------------------------------------------------------------- the Labyrinth's own
  canvasTex(scene, "lab_torch", 10, 16, (c) => { px(c, 3, 6, 4, 2, "#5a4a3a"); px(c, 4, 8, 2, 6, "#4a3a2a"); px(c, 3, 2, 4, 4, "#2a2018"); px(c, 4, 1, 2, 1, "#3a3026"); }); // a cold torch in its bracket
  canvasTex(scene, "lab_pillar", 20, 40, (c) => { // a pillar of the crypt, double axes cut into each block
    px(c, 2, 37, 16, 3, "rgba(0,0,0,0.3)");
    for (let k = 0; k < 4; k++) { const y = 4 + k * 8; px(c, 3, y, 14, 8, k % 2 ? "#7a7064" : "#847a6c"); px(c, 3, y, 14, 1, "#9a9082"); px(c, 3, y + 7, 14, 1, "#4a443a"); px(c, 9, y + 2, 2, 4, "#3a342c"); px(c, 7, y + 2, 2, 2, "#3a342c"); px(c, 11, y + 2, 2, 2, "#3a342c"); }
    px(c, 1, 0, 18, 4, "#6a6256"); px(c, 1, 36, 18, 2, "#6a6256");
  });
  canvasTex(scene, "lab_den", 64, 30, (c) => { // the Minotaur's den: trampled straw, a stone manger, gnawed bones
    blob(c, 30, 18, 28, 11, "#8a7a48"); blob(c, 30, 18, 24, 9, "#a89458"); const r = rnd(0xde4); for (let k = 0; k < 60; k++) { const x = 6 + Math.floor(r() * 48), y = 10 + Math.floor(r() * 16); px(c, x, y, 3, 1, r() < 0.5 ? "#c8b06a" : "#7a6a3a"); }
    px(c, 46, 2, 16, 10, "#6a6256"); px(c, 46, 2, 16, 2, "#847a6c"); px(c, 48, 4, 12, 4, "#3a342c");
    for (const [x, y] of [[10, 16], [22, 22], [36, 14], [40, 24]] as [number, number][]) { px(c, x, y, 7, 2, "#e0d8c4"); px(c, x - 1, y - 1, 2, 4, "#e0d8c4"); px(c, x + 6, y - 1, 2, 4, "#e0d8c4"); }
  });
  canvasTex(scene, "lab_light", 48, 64, (c) => { // a shaft of daylight from a crack far above
    for (let y = 0; y < 64; y++) { const w = 8 + Math.round(y * 0.5), a = 0.08 + (y / 64) * 0.16; px(c, 24 - w / 2, y, w, 1, `rgba(255,240,200,${a.toFixed(2)})`); }
    blob(c, 24, 56, 20, 7, "rgba(255,244,210,0.3)");
  });
  for (const [k, pts] of Object.entries({ n: [[3, 0, 2, 6], [2, 1, 4, 1], [1, 2, 6, 1]], s: [[3, 0, 2, 6], [2, 4, 4, 1], [1, 3, 6, 1]], e: [[0, 3, 6, 2], [4, 2, 1, 4], [3, 1, 1, 6]], w: [[0, 3, 6, 2], [1, 2, 1, 4], [2, 1, 1, 6]] } as Record<string, number[][]>)) canvasTex(scene, `lab_chalk_${k}`, 8, 8, (c) => { for (const [x, y, w, h] of pts) px(c, x, y, w, h, "rgba(236,232,220,0.75)"); }); // chalk arrows (Daedalus' word)
  canvasTex(scene, "lab_shrine", 28, 30, (c) => { // a forgotten shrine: horns on a ledge, a labrys, a cup of offerings long dry
    px(c, 2, 27, 24, 3, "rgba(0,0,0,0.3)");
    px(c, 2, 16, 24, 12, "#6a6256"); px(c, 2, 16, 24, 1, "#847a6c"); px(c, 4, 10, 4, 6, "#9a9082"); px(c, 20, 10, 4, 6, "#9a9082"); px(c, 8, 14, 12, 2, "#9a9082");
    px(c, 13, 2, 2, 12, "#5a4a32"); for (let k = 0; k < 4; k++) { px(c, 12 - k, 4 - Math.floor(k / 2), 1, 3 + k, "#a89040"); px(c, 15 + k, 4 - Math.floor(k / 2), 1, 3 + k, "#a89040"); }
    px(c, 10, 20, 8, 4, "#8a5a3a"); px(c, 11, 19, 6, 1, "#a8683a");
  });
}
