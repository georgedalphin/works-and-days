/**
 * (Jan 1, George) The pictures of three more holy places. Dodona: Zeus' talking oak with its doves, the ring of bronze
 * cauldrons that ring into each other, the bronze boy with his whip of knucklebones, the spring that quenches a lit torch
 * and lights a dead one, the Selloi who sleep on the ground. Olympia: Hera's old temple of wood and tile, Zeus' altar
 * of ash, Pelops' mound, the wild olive, the posts of the footrace. Helikon: the Hippocrene where Pegasus struck the rock,
 * the Muses' altar, the Aganippe, Narcissus' pool. Flat pixel art, drawn rect by rect.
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
/** A stepped pixel blob (rows of an ellipse): no smooth curves. */
function blob(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  for (let y = -ry; y <= ry; y++) { const t = y / (ry + 0.5), hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t))); if (hw > 0) px(c, cx - hw, cy + y, hw * 2, 1, col); }
}
/** Leafy canopy: blobs of dark, mid and light leaf, lit from the upper left. */
function canopy(c: Ctx, cx: number, cy: number, rx: number, ry: number, seed: number, cols = ["#2f4a22", "#3e5e2a", "#547a34", "#6a9440"]) {
  const r = rnd(seed);
  blob(c, cx, cy, rx, ry, cols[0]);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = r() * 0.8, x = cx + Math.round(Math.cos(a) * rx * d), y = cy + Math.round(Math.sin(a) * ry * d); blob(c, x, y, 6 + Math.floor(r() * 8), 4 + Math.floor(r() * 6), cols[1]); }
  for (let i = 0; i < 18; i++) { const x = cx - rx * 0.6 + r() * rx * 1.1, y = cy - ry * 0.7 + r() * ry * 0.9; blob(c, Math.round(x), Math.round(y), 3 + Math.floor(r() * 5), 2 + Math.floor(r() * 3), cols[2]); }
  for (let i = 0; i < 24; i++) { const x = cx - rx * 0.7 + r() * rx * 0.9, y = cy - ry * 0.8 + r() * ry * 0.6; px(c, Math.round(x), Math.round(y), 2, 2, cols[3]); }
}
/** Rough stone, lit on top. */
function stones(c: Ctx, x0: number, y0: number, w: number, h: number, seed: number, cols = ["#8a8478", "#9a9486", "#7a7468"]) {
  const r = rnd(seed); px(c, x0, y0, w, h, "#6e685c");
  for (let y = y0; y < y0 + h; y += 5) for (let x = x0 + (((y - y0) / 5) % 2 ? -3 : 0); x < x0 + w; x += 7 + Math.floor(r() * 4)) { const xa = Math.max(x, x0), xb = Math.min(x + 7, x0 + w), hh = Math.min(5, y0 + h - y); if (xb > xa) { px(c, xa, y, xb - xa - 1, hh - 1, cols[Math.floor(r() * cols.length)]); px(c, xa, y, xb - xa - 1, 1, "#b0aa9c"); } }
}

export function makeHolyTextures(scene: Phaser.Scene) {
  // ================================================================ Dodona
  // The oak of Dodona: ancient, low and enormously broad, a crown of separate leafy lobes on great crooked limbs, with
  // sky and branches showing between them; votive ribbons and little bronzes in the lower boughs, doves on top.
  canvasTex(scene, "dd_oak", 176, 156, (c) => {
    const r = rnd(0xd0d0a7);
    const DARK = "#24391c", MID = "#35532a", LEAF = "#4a7034", LIT = "#67913f", SUN = "#8ab85a", BARK = "#5a4030", BARKL = "#7a5a40", BARKD = "#3a281c";
    blob(c, 88, 150, 70, 5, "rgba(0,0,0,0.16)"); blob(c, 88, 149, 44, 3, "rgba(0,0,0,0.12)"); /* its shade on the ground */
    /** A thick crooked limb from (x0,y0) to (x1,y1), w wide at the base, lit on top. */
    const limb = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t + Math.sin(t * 7 + x0) * 2), y = Math.round(y0 + (y1 - y0) * t), w = Math.max(2, Math.round(w0 + (w1 - w0) * t)); px(c, x - (w >> 1), y, w, 2, BARK); px(c, x - (w >> 1), y, w, 1, BARKL); px(c, x + (w >> 1) - 1, y, 1, 2, BARKD); }
    };
    /** A lobe of leaves: a knot of little blobs, ragged at the edge, shadowed below and sunlit up to the left. */
    const lobe = (cx: number, cy: number, R: number) => {
      const bits: [number, number, number][] = [];
      for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2, d = r() * R * 0.55; bits.push([cx + Math.round(Math.cos(a) * d), cy + Math.round(Math.sin(a) * d * 0.7), Math.round(R * (0.45 + r() * 0.3))]); }
      for (const [x, y, q] of bits) blob(c, x, y, q, Math.round(q * 0.72), DARK);
      for (let i = 0; i < R * 3; i++) { const a = r() * Math.PI * 2, d = R * (0.78 + r() * 0.35); px(c, cx + Math.round(Math.cos(a) * d), cy + Math.round(Math.sin(a) * d * 0.62), 2, 2, r() < 0.5 ? DARK : MID); } // ragged leafy edge
      for (const [x, y, q] of bits) blob(c, x - 2, y - 2, Math.round(q * 0.78), Math.round(q * 0.55), MID);
      for (const [x, y, q] of bits) blob(c, x - 3, y - 4, Math.round(q * 0.5), Math.round(q * 0.32), LEAF);
      for (let i = 0; i < R * 1.4; i++) { const x = cx - R * 0.6 + r() * R * 0.9, y = cy - R * 0.55 + r() * R * 0.45; px(c, Math.round(x), Math.round(y), 2, 1, LIT); }
      for (let i = 0; i < R * 0.5; i++) { const x = cx - R * 0.5 + r() * R * 0.6, y = cy - R * 0.55 + r() * R * 0.25; px(c, Math.round(x), Math.round(y), 1, 1, SUN); }
      for (let i = 0; i < R * 1.2; i++) { const x = cx - R * 0.7 + r() * R * 1.4, y = cy + R * 0.25 + r() * R * 0.2; px(c, Math.round(x), Math.round(y), 2, 1, DARK); } // the shade under it
    };
    // The back of the crown, high up, behind the limbs.
    for (const [x, y, R] of [[62, 30, 20], [100, 26, 22], [138, 38, 18], [34, 44, 17], [84, 18, 16]] as [number, number, number][]) lobe(x, y, R);
    // The trunk: short, vast, fluted and buttressed, opening into three limbs.
    for (let y = 92; y < 150; y++) { const t = (y - 92) / 58, w = Math.round(30 + t * t * 34); px(c, 88 - (w >> 1), y, w, 1, BARK); px(c, 88 - (w >> 1), y, 3, 1, BARKL); px(c, 88 + (w >> 1) - 3, y, 3, 1, BARKD); }
    for (const x of [78, 86, 95, 101]) for (let y = 96; y < 146; y += 1) if (r() < 0.8) px(c, x + Math.round(Math.sin(y / 6 + x) * 1.5), y, 1, 1, BARKD); // furrows
    for (const [x, dx] of [[60, -1], [118, 1], [74, -1], [104, 1]] as [number, number][]) for (let i = 0; i < 8; i++) px(c, x + dx * i * 3, 142 + Math.floor(i / 2), 7, 5, i % 3 ? BARK : BARKL); // roots over the ground
    px(c, 82, 112, 12, 18, "#1c120c"); px(c, 83, 112, 10, 2, "#2a1c12"); px(c, 84, 130, 8, 1, BARKL); // the hollow
    blob(c, 98, 104, 3, 2, BARKD); px(c, 97, 103, 2, 1, BARKL); // a burl
    limb(80, 96, 38, 52, 14, 5); limb(92, 94, 96, 36, 14, 6); limb(96, 96, 140, 56, 13, 5);
    limb(60, 72, 30, 80, 5, 2); limb(122, 74, 156, 84, 5, 2); limb(94, 60, 70, 40, 5, 2); limb(104, 58, 124, 32, 5, 2);
    // The front of the crown, lower, hiding the ends of the limbs.
    for (const [x, y, R] of [[28, 74, 18], [150, 78, 17], [58, 60, 19], [118, 58, 21], [88, 48, 18], [46, 86, 12], [132, 88, 12]] as [number, number, number][]) lobe(x, y, R);
    // Offerings in the low boughs: ribbons, little bronzes; and the doves.
    for (let i = 0; i < 10; i++) { const x = 22 + Math.floor(r() * 132), y = 88 + Math.floor(r() * 10); if (Math.abs(x - 88) < 16) continue; px(c, x, y, 1, 7 + Math.floor(r() * 6), ["#c8402a", "#e8d070", "#f0ece0", "#5a7ab0"][i % 4]); }
    for (let i = 0; i < 5; i++) { const x = 30 + Math.floor(r() * 116), y = 92 + Math.floor(r() * 6); if (Math.abs(x - 88) < 16) continue; px(c, x, y, 1, 3, "#6a5030"); px(c, x - 1, y + 3, 3, 3, "#b08030"); px(c, x - 1, y + 3, 3, 1, "#e0b050"); }
    for (const [x, y] of [[54, 12], [98, 6], [136, 22], [22, 30], [112, 40], [70, 40]] as [number, number][]) { px(c, x, y, 5, 3, "#f0f0ec"); px(c, x + 4, y - 1, 2, 2, "#f0f0ec"); px(c, x + 5, y - 1, 1, 1, "#2a2a2a"); px(c, x, y + 3, 5, 1, "#c0c0bc"); }
  });
  canvasTex(scene, "dd_cauldron", 16, 22, (c) => {
    px(c, 2, 20, 12, 2, "rgba(0,0,0,0.25)");
    px(c, 3, 10, 1, 11, "#7a5a28"); px(c, 12, 10, 1, 11, "#7a5a28"); px(c, 7, 11, 2, 10, "#6a4a20"); // the three legs
    blob(c, 8, 7, 7, 4, "#a8782c"); px(c, 1, 4, 14, 2, "#d8a848"); px(c, 2, 4, 12, 1, "#f0c868"); // the bowl, its rim
    px(c, 3, 7, 3, 2, "#c89040"); px(c, 11, 8, 2, 2, "#5a8a6a"); // light; a green of old bronze
    px(c, 1, 2, 2, 3, "#b08030"); px(c, 13, 2, 2, 3, "#b08030"); // ring handles
  });
  { const t = canvasTex(scene, "dd_dove", 20, 8, (c) => {
      px(c, 3, 3, 5, 3, "#f4f4f0"); px(c, 7, 2, 2, 2, "#f4f4f0"); px(c, 8, 2, 1, 1, "#2a2a2a"); px(c, 0, 1, 4, 2, "#e8e8e4"); px(c, 4, 0, 3, 3, "#dcdcd8"); // wings up
      px(c, 13, 3, 5, 3, "#f4f4f0"); px(c, 17, 2, 2, 2, "#f4f4f0"); px(c, 18, 2, 1, 1, "#2a2a2a"); px(c, 10, 5, 4, 2, "#e8e8e4"); px(c, 14, 5, 3, 3, "#dcdcd8"); // wings down
    }) as Phaser.Textures.CanvasTexture; t.add(0, 0, 0, 0, 10, 8); t.add(1, 0, 10, 0, 10, 8); }
  canvasTex(scene, "dd_whip", 26, 46, (c) => {
    px(c, 2, 43, 22, 3, "rgba(0,0,0,0.25)");
    px(c, 8, 26, 10, 18, "#cfc6b0"); px(c, 8, 26, 10, 1, "#e6dec8"); px(c, 17, 26, 1, 18, "#a89e88"); // the column
    px(c, 10, 14, 6, 12, "#8a6a30"); px(c, 10, 14, 2, 12, "#b08a40"); px(c, 11, 8, 4, 6, "#9a7a38"); px(c, 11, 8, 4, 1, "#c8a050"); // the bronze boy
    px(c, 15, 15, 6, 2, "#8a6a30"); px(c, 20, 12, 1, 4, "#5a4020"); // his arm, the whip handle
    for (let i = 0; i < 3; i++) { px(c, 20 + i, 16 + i * 4, 1, 4, "#6a5030"); px(c, 20 + i, 19 + i * 4, 2, 2, "#e8e0c8"); } // chains of knucklebones
    blob(c, 21, 34, 5, 2, "#a8782c"); px(c, 16, 33, 10, 1, "#e0b050"); // the basin they strike
  });
  canvasTex(scene, "dd_spring", 48, 28, (c) => {
    px(c, 2, 24, 44, 4, "rgba(0,0,0,0.2)");
    blob(c, 24, 14, 22, 11, "#7a746a"); blob(c, 24, 13, 20, 9, "#9a9486");
    blob(c, 24, 14, 16, 7, "#2e5a6a"); blob(c, 24, 13, 14, 5, "#3e7488"); px(c, 14, 11, 8, 1, "#8ac0d0"); px(c, 28, 15, 6, 1, "#6aa0b4");
    for (const [x, y] of [[6, 8], [40, 9], [10, 20], [38, 20]] as [number, number][]) { px(c, x, y, 4, 3, "#aaa496"); px(c, x, y, 4, 1, "#c8c2b4"); }
  });
  canvasTex(scene, "dd_altar", 40, 24, (c) => {
    px(c, 2, 21, 36, 3, "rgba(0,0,0,0.22)");
    stones(c, 4, 8, 32, 14, 0xa17a);
    px(c, 2, 6, 36, 3, "#b0aa9c"); px(c, 2, 6, 36, 1, "#d0cabc");
    blob(c, 20, 4, 10, 3, "#8a8478"); blob(c, 20, 3, 8, 2, "#a8a49a"); px(c, 16, 2, 4, 1, "#c8c4ba"); // ash on it
    px(c, 18, 1, 2, 2, "#d86a2a"); px(c, 21, 2, 1, 1, "#f0a040");
  });
  canvasTex(scene, "dd_sleeper", 22, 10, (c) => {
    px(c, 0, 7, 22, 3, "rgba(0,0,0,0.2)");
    px(c, 1, 4, 20, 5, "#d8d0bc"); px(c, 1, 4, 20, 1, "#ece6d4"); // the fleece he lies on
    px(c, 4, 3, 13, 4, "#6a5a44"); px(c, 4, 3, 13, 1, "#8a7a5e"); // his cloak
    px(c, 16, 2, 4, 4, "#b07850"); px(c, 16, 2, 4, 1, "#3a2a1e"); // his head
    px(c, 1, 4, 3, 2, "#8a5a3a"); px(c, 1, 6, 3, 1, "#5a3a22"); // bare feet, not washed
  });
  canvasTex(scene, "dd_lead", 16, 10, (c) => {
    px(c, 1, 8, 14, 2, "rgba(0,0,0,0.2)");
    for (let i = 0; i < 5; i++) { px(c, 2 + i * 2, 7 - i, 8, 2, i % 2 ? "#8a8e94" : "#9aa0a6"); px(c, 3 + i * 2, 7 - i, 5, 1, "#5a5e64"); } // lead strips, scratched with questions
  });
  canvasTex(scene, "dd_hut", 44, 36, (c) => {
    px(c, 2, 33, 40, 3, "rgba(0,0,0,0.22)");
    px(c, 6, 18, 32, 15, "#a89070"); px(c, 6, 18, 32, 1, "#c8b090"); px(c, 37, 18, 1, 15, "#7a6448"); // wattle and daub
    for (let y = 2; y < 20; y++) { const w = 8 + (y - 2) * 2; px(c, 22 - w / 2, y, w, 1, y % 3 ? "#8a7a4a" : "#a89458"); } // a steep thatch
    px(c, 18, 22, 8, 11, "#3a2a1e"); px(c, 18, 22, 8, 1, "#2a1c12"); // the door
    px(c, 21, 0, 2, 3, "#7a6a4a");
  });
  // ================================================================ Olympia
  canvasTex(scene, "ol_heraion", 180, 106, (c) => {
    px(c, 4, 100, 172, 6, "rgba(0,0,0,0.22)");
    for (const [i, x, w] of [[0, 2, 176], [1, 6, 168]] as [number, number, number][]) { const y = 96 - i * 5; px(c, x, y, w, 5, "#b8ac90"); px(c, x, y, w, 1, "#d8ccb0"); }
    stones(c, 14, 62, 152, 30, 0x4e7a, ["#a89a7c", "#b4a688", "#9c8e72"]); // the stone socle
    px(c, 14, 40, 152, 22, "#c8a878"); px(c, 14, 40, 152, 1, "#e0c490"); // mud brick above it, plastered
    px(c, 74, 48, 32, 44, "#2a2018"); px(c, 84, 56, 12, 36, "#5a3a22"); px(c, 89, 56, 1, 36, "#c89040"); // the door, deep in
    for (let i = 0; i < 8; i++) { const x = 20 + i * 20; px(c, x, 40, 7, 52, "#8a5a30"); px(c, x, 40, 2, 52, "#a8743e"); px(c, x + 6, 40, 1, 52, "#5a3a1e"); px(c, x - 2, 38, 11, 3, "#6a4222"); } // wooden columns
    px(c, 8, 30, 164, 10, "#6a4a2a"); px(c, 8, 30, 164, 1, "#8a6a44"); for (let x = 12; x < 170; x += 8) px(c, x, 34, 4, 4, "#d8c8a0"); // the beam, its ends
    for (let y = 6; y < 30; y++) { const inset = Math.round((30 - y) * 3.2); px(c, 6 + inset, y, 168 - inset * 2, 1, y % 4 ? "#a8442a" : "#8a3420"); } // red tiled roof
    blob(c, 90, 6, 7, 5, "#d8b060"); px(c, 86, 5, 8, 1, "#f0d080"); // the round clay disc at the gable's peak
  });
  canvasTex(scene, "ol_ashaltar", 64, 48, (c) => {
    px(c, 2, 44, 60, 4, "rgba(0,0,0,0.22)");
    stones(c, 4, 30, 56, 14, 0x0a1a);
    for (let y = 4; y < 31; y++) { const w = 12 + (y - 4) * 1.6; px(c, 32 - w / 2, y, w, 1, y % 5 ? "#8e8a84" : "#a09c96"); } // the cone of ash, grown from every sacrifice
    px(c, 22, 14, 6, 1, "#b8b4ae"); px(c, 30, 8, 5, 1, "#c8c4be"); px(c, 38, 20, 7, 1, "#6a6660");
    px(c, 29, 2, 6, 3, "#d86a2a"); px(c, 31, 1, 2, 2, "#f0b040"); // the fire on top
    px(c, 14, 26, 2, 4, "#5a4a3a"); px(c, 46, 24, 2, 6, "#5a4a3a"); // steps cut into it
  });
  canvasTex(scene, "ol_pelopion", 88, 48, (c) => {
    px(c, 2, 44, 84, 4, "rgba(0,0,0,0.2)");
    blob(c, 44, 26, 40, 18, "#6a7a3a"); blob(c, 44, 22, 32, 14, "#7a8c44"); blob(c, 40, 18, 18, 7, "#8a9c52"); // the mound, grassed
    for (let x = 4; x < 84; x += 6) { const y = 26 + Math.round(Math.sqrt(Math.max(0, 1 - ((x - 44) / 40) ** 2)) * 16); px(c, x, y, 5, 4, "#a09a8a"); px(c, x, y, 5, 1, "#c0baaa"); } // its ring of stones
    px(c, 42, 6, 4, 8, "#d8d0bc"); px(c, 41, 5, 6, 2, "#e8e0cc"); // a little marker stone on top
    px(c, 50, 30, 12, 6, "#2a2420"); px(c, 51, 29, 10, 1, "#4a4038"); // a pit for the black ram's blood
  });
  canvasTex(scene, "ol_olive", 56, 60, (c) => {
    px(c, 8, 56, 40, 4, "rgba(0,0,0,0.22)");
    for (let y = 28; y < 57; y++) { const off = Math.round(Math.sin(y / 5) * 3); px(c, 24 + off, y, 9, 1, "#6a5a48"); px(c, 24 + off, y, 2, 1, "#8a7a64"); } // a twisted trunk
    px(c, 22, 40, 4, 10, "#5a4a3a"); px(c, 32, 34, 3, 8, "#4a3a2e");
    canopy(c, 28, 20, 26, 17, 0x011fe, ["#4a5a3a", "#5e7048", "#7a8c5e", "#a8b890"]); // grey-green, silver underneath
    px(c, 12, 30, 1, 5, "#e8d070"); px(c, 40, 28, 1, 6, "#c8402a"); // ribbons
  });
  canvasTex(scene, "ol_post", 8, 26, (c) => { px(c, 0, 24, 8, 2, "rgba(0,0,0,0.2)"); px(c, 2, 2, 4, 22, "#d8d0bc"); px(c, 2, 2, 1, 22, "#f0e8d8"); px(c, 5, 2, 1, 22, "#a89e88"); px(c, 1, 0, 6, 3, "#c8bea8"); });
  // ================================================================ Helikon
  { const t = canvasTex(scene, "hk_spring", 112, 40, (c) => {
      for (let f = 0; f < 2; f++) {
        const o = f * 56;
        px(c, o + 2, 36, 52, 4, "rgba(0,0,0,0.2)");
        blob(c, o + 28, 18, 26, 16, "#8a8478"); blob(c, o + 28, 16, 24, 13, "#a8a294"); // the rock
        blob(c, o + 28, 24, 16, 8, "#2a5870"); blob(c, o + 28, 23, 14, 6, "#3a7a94"); // the pool in its hollow
        px(c, o + 20, 21 + f, 6, 1, "#a8d8e8"); px(c, o + 32, 25 - f, 5, 1, "#7ab8d0");
        // The mark of a hoof, where Pegasus struck the rock and the water came out.
        px(c, o + 24, 6, 9, 7, "#6a645a"); px(c, o + 26, 8, 5, 4, "#4a463e"); px(c, o + 24, 6, 9, 1, "#c8c2b4");
        px(c, o + 27, 13, 3, 4 + f, "#8ac8e0"); px(c, o + 28, 13, 1, 5, "#d8f0f8"); // the water running down from it
        for (const [x, y] of [[6, 14], [48, 12], [10, 28], [46, 28]] as [number, number][]) { px(c, o + x, y, 2, 2, "#8a5ab0"); px(c, o + x + 1, y - 1, 1, 1, "#b88ad8"); } // violets
      }
    }) as Phaser.Textures.CanvasTexture; t.add(0, 0, 0, 0, 56, 40); t.add(1, 0, 56, 0, 56, 40); }
  canvasTex(scene, "hk_altar", 32, 22, (c) => {
    px(c, 2, 19, 28, 3, "rgba(0,0,0,0.2)");
    px(c, 5, 8, 22, 12, "#e0d8c4"); px(c, 5, 8, 22, 1, "#f0e8d8"); px(c, 26, 8, 1, 12, "#a89e88");
    px(c, 3, 5, 26, 3, "#d0c8b4"); px(c, 3, 5, 26, 1, "#ece4d0");
    for (let x = 6; x < 26; x += 4) { px(c, x, 11, 3, 2, "#5a8a3a"); px(c, x + 1, 13, 1, 1, "#c84a6a"); } // a garland
    px(c, 10, 2, 3, 3, "#c8a040"); px(c, 18, 3, 4, 2, "#8a5ab0"); // honey cake, violets
  });
  canvasTex(scene, "hk_aganippe", 40, 26, (c) => {
    px(c, 2, 22, 36, 4, "rgba(0,0,0,0.2)");
    blob(c, 20, 13, 18, 10, "#7a8a5a"); blob(c, 20, 13, 14, 7, "#3a6a7a"); blob(c, 20, 12, 12, 5, "#4a84a0"); px(c, 12, 10, 7, 1, "#a8d8e8");
    for (const x of [4, 34]) { px(c, x, 4, 2, 12, "#5a7a3a"); px(c, x - 1, 3, 4, 3, "#6a9a44"); } // reeds
  });
  canvasTex(scene, "hk_pool", 58, 32, (c) => {
    px(c, 2, 28, 54, 4, "rgba(0,0,0,0.18)");
    blob(c, 29, 16, 27, 13, "#6a8a4a"); blob(c, 29, 16, 22, 10, "#1e3e50"); blob(c, 29, 15, 20, 8, "#2a5468"); // dark and still
    px(c, 22, 12, 10, 1, "#8ab8c8"); px(c, 26, 11, 3, 1, "#c8e8f0");
    for (const [x, y] of [[6, 10], [10, 22], [48, 9], [52, 20], [30, 27], [16, 5], [40, 4]] as [number, number][]) { px(c, x, y - 3, 1, 4, "#5a8a3a"); px(c, x - 1, y - 4, 3, 2, "#f4f0e0"); px(c, x, y - 4, 1, 1, "#e8b030"); } // narcissus
  });
  // ================================================================ (Jan 1) Colchis and the Caucasus
  canvasTex(scene, "co_palace", 164, 100, (c) => {
    px(c, 4, 94, 156, 6, "rgba(0,0,0,0.22)");
    for (const [i, x, w] of [[0, 2, 160], [1, 8, 148]] as [number, number, number][]) { const y = 90 - i * 5; px(c, x, y, w, 5, "#a89a7c"); px(c, x, y, w, 1, "#c8baa0"); }
    stones(c, 12, 38, 140, 48, 0xc0a1, ["#9a8a6a", "#a8987a", "#8e7e60"]);
    px(c, 12, 38, 140, 2, "#c8b890");
    // The porch, deep, the doors bronze; two squat columns of dark wood with bronze capitals.
    px(c, 58, 46, 48, 40, "#2a2018"); px(c, 70, 54, 24, 32, "#a8782c"); px(c, 70, 54, 24, 1, "#e0b050"); px(c, 81, 54, 2, 32, "#f0c868");
    for (let y = 58; y < 84; y += 6) for (const x of [73, 77, 86, 90]) px(c, x, y, 2, 2, "#e0b050");
    for (const x of [62, 98]) { px(c, x, 46, 6, 40, "#4a3020"); px(c, x, 46, 2, 40, "#6a4a30"); px(c, x - 2, 44, 10, 3, "#c89040"); }
    // Windows high in the walls; bronze bands along them.
    for (const x of [22, 38, 118, 134]) { px(c, x, 50, 6, 8, "#1a140e"); px(c, x, 50, 6, 1, "#4a3a2a"); }
    px(c, 12, 62, 46, 2, "#b08030"); px(c, 106, 62, 46, 2, "#b08030");
    // A flat roof with a low parapet; over the door, the Sun, the king's father, in beaten gold.
    px(c, 8, 30, 148, 8, "#7a6448"); px(c, 8, 30, 148, 1, "#9a8464"); for (let x = 10; x < 154; x += 8) px(c, x, 26, 5, 4, "#8a7454");
    blob(c, 82, 20, 11, 11, "#e8b030"); blob(c, 82, 20, 8, 8, "#f8d060"); px(c, 79, 17, 3, 3, "#fff0a0");
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, x = Math.round(82 + Math.cos(a) * 15), y = Math.round(20 + Math.sin(a) * 15); px(c, x - 1, y - 1, 3, 3, "#e8b030"); }
    // Smoke from the hearth-hole.
    px(c, 120, 22, 6, 8, "#5a4a3a"); px(c, 120, 22, 6, 1, "#7a6a5a");
  });
  const fount = (key: string, liquid: string, hi: string) => canvasTex(scene, key, 24, 28, (c) => {
    px(c, 1, 25, 22, 3, "rgba(0,0,0,0.2)");
    blob(c, 12, 20, 11, 5, "#8a7a5a"); blob(c, 12, 19, 9, 3, liquid); px(c, 8, 18, 4, 1, hi); // the basin
    px(c, 9, 4, 6, 14, "#a8782c"); px(c, 9, 4, 2, 14, "#d8a848"); px(c, 14, 4, 1, 14, "#6a4a20"); // a bronze pillar
    px(c, 8, 2, 8, 3, "#c89040"); px(c, 10, 7, 4, 3, "#6a4a20"); // a lion's mouth
    px(c, 11, 10, 2, 8, liquid); px(c, 11, 10, 1, 8, hi); // pouring
  });
  fount("co_fount_milk", "#f4f0e8", "#ffffff"); fount("co_fount_wine", "#6a1a2a", "#a8404a"); fount("co_fount_oil", "#b8a030", "#e0d060"); fount("co_fount_water", "#3a7a94", "#a8d8e8");
  { const t = canvasTex(scene, "co_bull", 64, 30, (c) => {
      for (let f = 0; f < 2; f++) {
        const o = f * 32;
        px(c, o + 2, 27, 26, 3, "rgba(0,0,0,0.22)");
        px(c, o + 6, 10, 18, 11, "#a8782c"); px(c, o + 6, 10, 18, 2, "#e0b050"); px(c, o + 6, 19, 18, 2, "#6a4a20"); // a bronze body
        for (const x of [7, 11, 18, 22]) { px(c, o + x, 21, 3, 6, "#8a5a20"); px(c, o + x, 26, 3, 1, "#3a2a1a"); } // bronze hooves
        px(c, o + 23, 7, 7, 8, "#a8782c"); px(c, o + 23, 7, 7, 1, "#e0b050"); px(c, o + 27, 9, 1, 1, "#ff4010"); // the head, a red eye
        px(c, o + 23, 4, 2, 3, "#e8e0c8"); px(c, o + 29, 4, 2, 3, "#e8e0c8"); // horns
        px(c, o + 4, 11, 2, 7, "#8a5a20"); // tail
        if (f === 1) { px(c, o + 30, 11, 2, 2, "#f0a020"); px(c, o + 31, 9, 1, 2, "#ff6020"); px(c, o + 30, 13, 2, 1, "#ff4010"); } // fire from the nostrils
        else { px(c, o + 30, 11, 1, 1, "#8a8a8a"); }
      }
    }) as Phaser.Textures.CanvasTexture; t.add(0, 0, 0, 0, 32, 30); t.add(1, 0, 32, 0, 32, 30); }
  canvasTex(scene, "co_plough", 28, 14, (c) => {
    px(c, 1, 12, 26, 2, "rgba(0,0,0,0.2)");
    px(c, 2, 5, 22, 2, "#4a3a2e"); px(c, 2, 5, 22, 1, "#6a5a4a"); // the beam
    px(c, 20, 6, 3, 6, "#5a6a78"); px(c, 20, 6, 3, 1, "#a8b8c8"); px(c, 22, 10, 4, 2, "#8a9aa8"); // the share of adamant, grey-blue
    px(c, 3, 1, 2, 6, "#4a3a2e"); px(c, 0, 0, 6, 2, "#6a5a4a"); // the yoke-pole's end
  });
  { const t = canvasTex(scene, "co_prometheus", 96, 76, (c) => {
      for (let f = 0; f < 2; f++) {
        const o = f * 48;
        px(c, o + 2, 72, 44, 4, "rgba(0,0,0,0.2)");
        stones(c, o + 4, 14, 40, 58, 0x9a0 + f, ["#6e6a72", "#7a7680", "#625e66"]); // the crag
        px(c, o + 4, 14, 40, 2, "#a8a4ae"); px(c, o + 6, 10, 30, 4, "#8a8690"); px(c, o + 12, 6, 14, 4, "#e8ecf0"); // snow on top
        // The Titan, chained spread-eagled on the rock.
        px(c, o + 20, 30, 9, 20, "#c89a72"); px(c, o + 20, 30, 2, 20, "#e0b48a"); // body
        px(c, o + 21, 22, 7, 8, "#c89a72"); px(c, o + 21, 22, 7, 2, "#4a3a2a"); px(c, o + 21, 27, 7, 3, "#5a4a3a"); // head, hair, beard
        px(c, o + 12, 30, 8, 3, "#c89a72"); px(c, o + 29, 30, 8, 3, "#c89a72"); px(c, o + 18, 50, 4, 12, "#c89a72"); px(c, o + 27, 50, 4, 12, "#c89a72"); // limbs
        px(c, o + 22, 44, 5, 6, "#8a6a4a"); // a loincloth
        for (const [x, y] of [[9, 30], [38, 30], [17, 62], [30, 62]] as [number, number][]) { px(c, o + x, y, 3, 3, "#3a3a42"); px(c, o + x + 1, y + 1, 1, 1, "#8a8a94"); } // adamant pins
        for (let k = 0; k < 4; k++) { px(c, o + 10 + k * 2, 31, 1, 1, "#5a5a64"); px(c, o + 31 + k * 2, 31, 1, 1, "#5a5a64"); } // chains
        if (f === 1) { px(c, o + 24, 36, 4, 3, "#8a1a1a"); px(c, o + 25, 39, 2, 3, "#a82a2a"); } // the wound the eagle opens
      }
    }) as Phaser.Textures.CanvasTexture; t.add(0, 0, 0, 0, 48, 76); t.add(1, 0, 48, 0, 48, 76); }
}
