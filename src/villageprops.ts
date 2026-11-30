/**
 * The village's furnishings: market stalls on the square, kitchen gardens, jars and woodpiles by the doors, a cart at
 * the mill, a vine arbor at the inn, cypresses at the shrine, a great plane tree to sit under, hens and a sleeping dog.
 * Flat colors and few details, like the rest of the outdoors.
 */
import Phaser from "phaser";

type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const tex = (scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) => {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h)!, c = t.getContext();
  c.imageSmoothingEnabled = false; draw(c); t.refresh();
};
const SHADOW = "rgba(0,0,0,0.22)";
const WOOD = "#6b4a2b", WOOD_L = "#8a5f35", WOOD_D = "#5a3d22";

/** An amphora, standing, at (x, y) its foot. */
function amphora(c: Ctx, x: number, y: number, col = "#b8683a", dark = "#94502a") {
  px(c, x + 1, y - 11, 4, 1, dark); px(c, x + 2, y - 12, 2, 1, dark);
  px(c, x, y - 10, 6, 7, col); px(c, x + 1, y - 3, 4, 2, col); px(c, x + 2, y - 1, 2, 1, dark);
  px(c, x + 4, y - 9, 1, 6, dark); px(c, x + 1, y - 8, 4, 1, "#2a1d14");
}
/** A basket of something, its rim at (x, y). */
function basket(c: Ctx, x: number, y: number, fill: string[]) {
  px(c, x, y, 8, 4, "#a8884a"); px(c, x, y + 1, 8, 1, "#8a6a38"); px(c, x + 1, y + 4, 6, 1, "#8a6a38");
  for (let i = 0; i < 6; i++) px(c, x + 1 + (i % 3) * 2, y - 1 - (i > 2 ? 1 : 0), 2, 2, fill[i % fill.length]);
}

export function makeVillageProps(scene: Phaser.Scene) {
  // Market stalls: two posts, a striped awning, a counter of goods; at night the goods are taken in and a cloth thrown over.
  const stall = (key: string, a: string, b: string, goods: (c: Ctx) => void, shut = false) => tex(scene, key, 40, 32, (c) => {
    px(c, 1, 29, 38, 3, SHADOW);
    px(c, 3, 6, 2, 24, WOOD); px(c, 35, 6, 2, 24, WOOD);
    if (shut) { px(c, 2, 16, 36, 12, "#bfae8a"); px(c, 2, 16, 36, 2, "#d4c4a0"); for (let x = 6; x < 36; x += 7) px(c, x, 18, 1, 10, "#a8966f"); }
    else {
      px(c, 2, 20, 36, 3, WOOD_L); px(c, 2, 23, 36, 6, WOOD); px(c, 2, 22, 36, 1, WOOD_D);
      for (let x = 5; x < 36; x += 6) px(c, x, 24, 1, 5, WOOD_D);
      goods(c);
    }
    for (let i = 0; i < 9; i++) px(c, i * 4 + 2, 2, 4, 6, i % 2 ? a : b);
    px(c, 1, 1, 38, 1, a); px(c, 1, 7, 38, 1, "rgba(0,0,0,0.2)");
    for (let i = 0; i < 9; i++) px(c, i * 4 + 3, 8, 2, 1, i % 2 ? a : b); // the scalloped edge
  });
  const pottery = (c: Ctx) => { amphora(c, 6, 20); amphora(c, 13, 20, "#c4703f", "#a05a30"); px(c, 20, 16, 7, 4, "#d8c9a8"); px(c, 21, 15, 5, 1, "#bfae8a"); amphora(c, 29, 20, "#8a5a3a", "#6b4026"); };
  const produce = (c: Ctx) => { basket(c, 4, 16, ["#c43a2a", "#d85a3a"]); basket(c, 14, 16, ["#7aa83a", "#5a8a2a"]); basket(c, 24, 16, ["#6a3a6a", "#8a4a8a"]); px(c, 33, 15, 3, 5, "#e6c74a"); };
  const cloth = (c: Ctx) => { for (const [x, col, d] of [[5, "#3a6a9a", "#2a5078"], [13, "#c4402a", "#9a3020"], [21, "#e9e1cf", "#c8bfa8"], [29, "#6f8a3a", "#56702a"]] as [number, string, string][]) { px(c, x, 15, 6, 5, col); px(c, x, 19, 6, 1, d); px(c, x + 1, 16, 1, 3, d); } };
  stall("v_stallPots", "#c4402a", "#efe6d2", pottery);
  stall("v_stallFruit", "#3a6a9a", "#efe6d2", produce);
  stall("v_stallCloth", "#6f8a3a", "#e6c74a", cloth);
  // Market day's two: the fishmonger's (fish laid on wet reeds, an octopus) and a merchant's (copper, amber, fine jars).
  stall("v_stallFish", "#3a6a9a", "#e9e1cf", (c) => {
    px(c, 3, 18, 34, 2, "#6f9a3a");
    for (const [x, col] of [[4, "#a8b4bc"], [11, "#c4ccd2"], [18, "#b86a5a"], [25, "#a8b4bc"]] as [number, string][]) { px(c, x, 16, 6, 2, col); px(c, x + 6, 16, 1, 2, col); px(c, x + 1, 16, 1, 1, "#2a1d14"); px(c, x, 15, 5, 1, "rgba(255,255,255,0.35)"); }
    px(c, 31, 14, 5, 4, "#a8586a"); for (let i = 0; i < 4; i++) px(c, 31 + i, 18, 1, 2, "#8a4858");
  });
  stall("v_stallMerch", "#6a3a86", "#e6c74a", (c) => {
    px(c, 4, 16, 6, 3, "#c4703f"); px(c, 5, 15, 4, 1, "#e08a50"); // a copper ingot
    for (const [x, y] of [[13, 17], [15, 16], [17, 17]] as [number, number][]) px(c, x, y, 2, 2, "#e6a030"); // amber
    amphora(c, 22, 20, "#2a2a2a", "#1a1a1a"); px(c, 23, 13, 4, 1, "#c4703f"); // a black-figure jar
    px(c, 30, 15, 6, 4, "#d8d0bc"); px(c, 31, 16, 4, 2, "#6a3a86"); // a bolt of purple
  });
  stall("v_stallShut", "#8a7a5a", "#bfae8a", () => {}, true);

  tex(scene, "v_amphorae", 16, 14, (c) => { px(c, 1, 12, 14, 2, SHADOW); amphora(c, 1, 13); amphora(c, 8, 13, "#c4703f", "#a05a30"); });
  tex(scene, "v_pithos", 12, 16, (c) => {
    px(c, 1, 14, 10, 2, SHADOW); px(c, 2, 3, 8, 11, "#c4804a"); px(c, 1, 5, 10, 7, "#c4804a"); px(c, 3, 1, 6, 2, "#a8683a");
    px(c, 9, 5, 2, 7, "#a8683a"); px(c, 2, 7, 8, 1, "#8a5030"); px(c, 3, 2, 6, 1, "#2a1d14");
  });
  tex(scene, "v_woodpile", 22, 12, (c) => {
    px(c, 1, 10, 20, 2, SHADOW);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) {
      const x = 2 + i * 3 + row * 1.5, y = 7 - row * 3;
      px(c, x, y, 3, 3, "#8a6a42"); px(c, x + 1, y + 1, 1, 1, "#c8a46a");
    }
    px(c, 1, 9, 20, 1, "#5a3d22");
  });
  tex(scene, "v_bench", 22, 9, (c) => { px(c, 1, 7, 20, 2, SHADOW); px(c, 1, 2, 20, 3, "#b8b0a0"); px(c, 1, 2, 20, 1, "#d4ccba"); px(c, 3, 5, 3, 3, "#9a948a"); px(c, 16, 5, 3, 3, "#9a948a"); });
  tex(scene, "v_pot", 8, 10, (c) => {
    px(c, 1, 8, 6, 2, SHADOW); px(c, 1, 5, 6, 4, "#b8683a"); px(c, 1, 5, 6, 1, "#94502a");
    px(c, 2, 2, 4, 3, "#5a8a2a"); px(c, 1, 3, 1, 2, "#6f9a3a"); px(c, 6, 2, 1, 2, "#6f9a3a"); px(c, 3, 1, 1, 1, "#d85a8a"); px(c, 5, 2, 1, 1, "#f2c14e");
  });
  tex(scene, "v_sacks", 18, 12, (c) => {
    px(c, 1, 10, 16, 2, SHADOW);
    for (const [x, y] of [[1, 3], [8, 4], [5, 0]] as [number, number][]) { px(c, x, y + 2, 8, 7, "#d8c8a0"); px(c, x + 2, y, 4, 2, "#c4b48a"); px(c, x, y + 8, 8, 1, "#b8a67e"); px(c, x + 3, y + 1, 2, 1, "#8a7a5a"); }
  });
  tex(scene, "v_millstone", 16, 10, (c) => { px(c, 1, 8, 14, 2, SHADOW); px(c, 1, 2, 14, 6, "#a49e91"); px(c, 2, 1, 12, 1, "#b8b2a4"); px(c, 1, 7, 14, 1, "#8a8478"); px(c, 7, 3, 2, 2, "#6b665c"); });
  tex(scene, "v_cart", 32, 22, (c) => {
    px(c, 2, 20, 28, 2, SHADOW);
    px(c, 4, 9, 20, 6, WOOD_L); px(c, 4, 9, 20, 1, "#a8794a"); px(c, 4, 14, 20, 1, WOOD_D);
    px(c, 24, 12, 8, 2, WOOD); // the shafts
    for (const [x, y] of [[5, 3], [12, 4], [17, 3]] as [number, number][]) { px(c, x, y + 1, 6, 6, "#d8c8a0"); px(c, x + 1, y, 4, 1, "#c4b48a"); }
    px(c, 9, 13, 10, 9, "#5a3d22"); px(c, 10, 14, 8, 7, "#7a5a3a"); px(c, 13, 17, 2, 2, "#3a2a1a"); px(c, 13, 14, 2, 7, "#5a3d22"); px(c, 10, 17, 8, 1, "#5a3d22");
  });
  tex(scene, "v_trough", 20, 10, (c) => { px(c, 1, 8, 18, 2, SHADOW); px(c, 1, 2, 18, 6, "#a49e91"); px(c, 1, 2, 18, 1, "#c4bdae"); px(c, 3, 3, 14, 3, "#4a6a7c"); px(c, 4, 3, 5, 1, "#7a9aac"); });
  // A kitchen garden: a wattle fence round rows of greens, beans up their canes, a gate.
  tex(scene, "v_garden", 48, 34, (c) => {
    px(c, 2, 4, 44, 28, "#7a5a36"); for (let y = 7; y < 30; y += 5) px(c, 4, y, 40, 2, "#6a4c2c");
    for (let y = 6; y < 30; y += 5) for (let x = 6; x < 26; x += 5) { px(c, x, y, 4, 3, "#5a8a2a"); px(c, x + 1, y, 2, 1, "#7aa83a"); }
    for (let x = 30; x < 44; x += 4) { px(c, x, 6, 1, 22, "#a8884a"); for (let y = 8; y < 26; y += 3) px(c, x - 1 + (y % 2), y, 2, 2, "#4a7a2a"); }
    px(c, 0, 2, 48, 2, "#8a6a42"); px(c, 0, 31, 48, 2, "#8a6a42"); px(c, 0, 2, 2, 31, "#8a6a42"); px(c, 46, 2, 2, 31, "#8a6a42");
    for (let x = 0; x < 48; x += 4) { px(c, x, 0, 2, 4, "#6b4a2b"); px(c, x, 29, 2, 4, "#6b4a2b"); }
    px(c, 20, 30, 8, 3, "#7a5a36"); // the gap of the gate
  });
  // A washing line between two poles.
  tex(scene, "v_laundry", 36, 20, (c) => {
    px(c, 1, 18, 34, 2, SHADOW); px(c, 1, 1, 2, 18, WOOD); px(c, 33, 1, 2, 18, WOOD); px(c, 3, 3, 30, 1, "#d8d0bc");
    for (const [x, w, h, col] of [[5, 6, 9, "#e9e1cf"], [13, 5, 7, "#c4402a"], [20, 7, 10, "#3a6a9a"], [28, 4, 6, "#e6c74a"]] as [number, number, number, string][]) { px(c, x, 4, w, h, col); px(c, x, 4 + h - 1, w, 1, "rgba(0,0,0,0.15)"); }
  });
  // The inn's arbor: a vine over four posts, a table and two stools under it.
  tex(scene, "v_arbor", 44, 40, (c) => {
    px(c, 2, 36, 40, 4, SHADOW);
    for (const x of [4, 38]) px(c, x, 8, 2, 30, WOOD);
    px(c, 14, 24, 16, 3, WOOD_L); px(c, 14, 27, 16, 1, WOOD_D); px(c, 16, 28, 2, 8, WOOD); px(c, 26, 28, 2, 8, WOOD);
    px(c, 18, 21, 3, 3, "#c4703f"); px(c, 24, 22, 3, 2, "#e9e1cf"); // a jug and a cup
    px(c, 7, 30, 5, 2, WOOD_L); px(c, 8, 32, 1, 4, WOOD); px(c, 32, 30, 5, 2, WOOD_L); px(c, 35, 32, 1, 4, WOOD);
    px(c, 2, 4, 40, 8, "#4a7a2a"); px(c, 0, 6, 44, 5, "#5a8a2a");
    for (let x = 2; x < 42; x += 5) { px(c, x, 2 + (x % 3), 4, 3, "#6f9a3a"); px(c, x + 1, 11, 2, 2 + (x % 4), "#4a7a2a"); }
    for (const [x, y] of [[8, 12], [20, 11], [31, 13], [38, 11]] as [number, number][]) { px(c, x, y, 3, 3, "#5a2a5a"); px(c, x + 1, y + 3, 1, 1, "#5a2a5a"); }
  });
  // A great plane tree: a broad crown, a pale mottled trunk.
  tex(scene, "v_plane", 56, 60, (c) => {
    px(c, 8, 54, 40, 6, SHADOW);
    px(c, 24, 30, 8, 26, "#b8ad94"); px(c, 25, 36, 3, 4, "#8a8270"); px(c, 28, 44, 3, 3, "#d4ccb8"); px(c, 22, 52, 12, 4, "#a89e86");
    const blob = (x: number, y: number, w: number, h: number, col: string) => { px(c, x + 2, y, w - 4, h, col); px(c, x, y + 2, w, h - 4, col); };
    blob(2, 10, 52, 26, "#4a7a2a"); blob(8, 2, 40, 16, "#5a8a2a"); blob(4, 24, 20, 12, "#4a7a2a"); blob(32, 24, 20, 12, "#4a7a2a");
    blob(10, 6, 14, 8, "#6f9a3a"); blob(30, 10, 16, 8, "#6f9a3a"); blob(18, 18, 12, 6, "#6f9a3a");
    for (const [x, y] of [[6, 20], [14, 30], [40, 18], [46, 28], [26, 8], [20, 26]] as [number, number][]) px(c, x, y, 3, 2, "#3a6a22");
  });
  // A threshing floor: a ring of flat stones, swept, with chaff about it.
  if (!scene.textures.exists("v_threshing")) {
    const t = scene.textures.createCanvas("v_threshing", 40, 24)!, c = t.getContext();
    const disc = (cx: number, cy: number, rx: number, ry: number, col: string) => { for (let y = Math.ceil(cy - ry); y < cy + ry; y++) { const k = (y + 0.5 - cy) / ry; if (Math.abs(k) > 1) continue; const w = rx * Math.sqrt(1 - k * k); px(c, Math.round(cx - w), y, Math.round(cx + w) - Math.round(cx - w), 1, col); } };
    disc(20, 12, 19, 11, "#a49e91"); disc(20, 12, 16, 9, "#d8c890"); disc(20, 12, 14, 8, "#cdbd84");
    for (const [x, y] of [[10, 8], [26, 14], [18, 6], [30, 9], [14, 16]]) px(c, x, y, 3, 1, "#e8dca0");
    t.refresh();
  }
  tex(scene, "v_cypress", 12, 34, (c) => {
    px(c, 1, 31, 10, 3, SHADOW); px(c, 5, 28, 2, 4, "#5a3d22");
    px(c, 4, 2, 4, 6, "#2e5a2a"); px(c, 3, 6, 6, 12, "#2e5a2a"); px(c, 2, 14, 8, 14, "#2e5a2a"); px(c, 5, 0, 2, 3, "#2e5a2a");
    px(c, 4, 8, 2, 16, "#3e6e34"); px(c, 7, 18, 1, 8, "#244a22");
  });
  tex(scene, "v_dovecote", 16, 30, (c) => {
    px(c, 2, 28, 12, 2, SHADOW); px(c, 7, 14, 2, 15, WOOD);
    px(c, 2, 6, 12, 9, "#e8dcc2"); px(c, 1, 3, 14, 3, "#b8805a"); px(c, 3, 1, 10, 2, "#8a5a3a");
    for (const [x, y] of [[4, 8], [10, 8], [7, 11]] as [number, number][]) px(c, x, y, 2, 2, "#3a2a1a");
    px(c, 1, 14, 14, 1, "#b8a682"); px(c, 11, 4, 3, 2, "#d8d4cc"); px(c, 13, 4, 1, 1, "#e8862e");
  });
  tex(scene, "v_dog", 16, 10, (c) => { // asleep in the sun, curled
    px(c, 1, 8, 14, 2, SHADOW); px(c, 2, 3, 11, 5, "#a8784a"); px(c, 3, 2, 8, 1, "#a8784a"); px(c, 11, 4, 4, 4, "#a8784a"); px(c, 13, 3, 2, 2, "#8a5a32");
    px(c, 14, 6, 1, 1, "#2a1d14"); px(c, 3, 6, 6, 1, "#8a5a32"); px(c, 1, 5, 2, 2, "#8a5a32"); px(c, 6, 3, 3, 2, "#c8a070");
  });
  // A hen: two frames, upright and pecking.
  const hen = scene.textures.exists("v_hen") ? null : scene.textures.createCanvas("v_hen", 16, 8);
  if (hen) {
    const c = hen.getContext(); c.imageSmoothingEnabled = false;
    for (const f of [0, 1]) {
      const o = f * 8, dy = f ? 1 : 0;
      px(c, o + 1, 3 + dy, 5, 3, "#c8783a"); px(c, o + 1, 2 + dy, 2, 1, "#a85a2a"); px(c, o + 2, 6, 1, 2, "#e8a040"); px(c, o + 4, 6, 1, 2, "#e8a040");
      if (f) { px(c, o + 5, 4, 2, 2, "#c8783a"); px(c, o + 7, 5, 1, 1, "#e8a040"); px(c, o + 6, 3, 1, 1, "#c43a2a"); }
      else { px(c, o + 5, 1, 2, 3, "#c8783a"); px(c, o + 7, 2, 1, 1, "#e8a040"); px(c, o + 5, 0, 2, 1, "#c43a2a"); px(c, o + 6, 2, 1, 1, "#2a1d14"); }
    }
    hen.add(0, 0, 0, 0, 8, 8); hen.add(1, 0, 8, 0, 8, 8); hen.refresh();
  }
}
