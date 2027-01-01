/**
 * (Jan 1, George) Three more holy places, each one place in the world and two screens by two, every part whole on its
 * own screen (as Delphi is): Dodona, Zeus' oracle in the oak woods of Epirus; Olympia, Zeus' grove where the rivers
 * meet, with Hera's temple, Pelops' mound and the footrace; and Mount Helikon, the Muses' mountain, with Hesiod's Askra
 * at its foot. The layouts here; the pictures in holyArt.ts; what you can do at them in main.ts.
 */
import { rng } from "./state";
import type { FortCell, Tiles, UniqueLayout, Deco, Fig } from "./sites";

export type HolyKind = "dodona" | "olympia" | "helikon" | "colchis";
export const HOLY_KINDS: HolyKind[] = ["dodona", "olympia", "helikon", "colchis"];
/** Each is two screens by two. */
export const HOLY_SIZE = 2;
/** How far out each is set (screens, at the least), and the salt for its spot. */
/** (Colchis is set on the far shore instead: main.ts placeColchis.) */
export const HOLY_FAR: Partial<Record<HolyKind, [number, number, number]>> = { olympia: [8, 12, 11], helikon: [7, 11, 12], dodona: [12, 16, 13] };
export const HOLY: Record<HolyKind, { name: string; god: string; terrain: number; line: string; what?: string }> = {
  colchis: { name: "Colchis", god: "Ares", terrain: 2, what: "kingdom", line: "Colchis, on the far shore of the sea where the sun comes up: King Aeetes' town, his small palace with the four springs Hephaestus made for him, the field of Ares where his bronze bulls plough, and Ares' grove, where the Golden Fleece hangs on an oak and a serpent that never sleeps lies round its roots." },
  dodona: { name: "Dodona", god: "Zeus", terrain: 2, line: "Dodona, in the wet oak country of Epirus under Mount Tomaros, where Zeus speaks in the leaves of an oak, and doves nest in it, and a ring of bronze cauldrons rings whenever one is struck." },
  olympia: { name: "Olympia", god: "Zeus", terrain: 3, line: "Olympia, the grove of Zeus where the Kladeos runs into the Alpheios, under the Hill of Kronos: Hera's old temple, Pelops' mound, Zeus' altar of ash, and a track where young men race." },
  helikon: { name: "Mount Helikon", god: "Apollo", terrain: 9, line: "Mount Helikon, the Muses' mountain in Boeotia: the Hippocrene on its heights, where Pegasus struck the rock, the Muses' altar, and Askra at its foot, a village bad in winter, hard in summer, and good never." },
};
/** The names of each part, for arriving (rows, then columns). */
export const HOLY_PARTS: Record<HolyKind, string[][]> = {
  dodona: [["the Selloi's huts and the wondrous spring", "the sacred oak, in its ring of bronze"], ["the way in, through the oak woods", "Zeus' altar, and the bronze boy with the whip"]],
  olympia: [["the Hill of Kronos", "the stadium"], ["Pelops' mound and the wild olive", "Hera's temple and Zeus' altar of ash"]],
  helikon: [["the Muses' dancing floor, on the summit", "the Hippocrene, the horse's spring"], ["Askra, at the mountain's foot", "the valley of the Muses: the Aganippe, and Narcissus' pool"]],
  colchis: [["Aeetes' town", "the palace of King Aeetes"], ["the field of Ares, where the bronze bulls plough", "the grove of Ares, and the Golden Fleece"]],
};

export type HolyTiles = Tiles & { GRASS: number; GRASS2: number; MEADOW: number; HOLM: number; ROCKY: number; MUD?: number };

/** The shared pen: cells, and ways to lay paths, fill, scatter. */
function pen(T: HolyTiles, seed: number) {
  const W = 40 * HOLY_SIZE, H = 30 * HOLY_SIZE;
  const cells: (FortCell | undefined)[][] = []; for (let y = 0; y < H; y++) cells.push(new Array(W).fill(undefined));
  const set = (x: number, y: number, c: FortCell) => { if (x >= 0 && y >= 0 && x < W && y < H) cells[y][x] = { ...cells[y][x], ...c }; };
  const get = (x: number, y: number) => cells[y]?.[x];
  const r = rng(seed);
  const fill = (x0: number, y0: number, x1: number, y1: number, c: FortCell) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  /** A path of width w through the points, in straight runs (horizontal first). */
  const way = (pts: [number, number][], g = T.PATH, w = 2) => {
    for (let k = 1; k < pts.length; k++) {
      let [x, y] = pts[k - 1]; const [tx, ty] = pts[k];
      for (let i = 0; i < 400; i++) {
        for (let d = 0; d < w; d++) { if (y === ty) set(x, y + d, { o: -1, g }); else set(x + d, y, { o: -1, g }); }
        if (x === tx && y === ty) break;
        if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y);
      }
    }
  };
  const keep = new Set<number>(); /* (cleared ground round a picture: nothing scattered on it afterwards) */
  const clearish = (x: number, y: number) => { const c = get(x, y); return !keep.has(y * W + x) && !!c && c.o === -1 && c.g !== T.PATH && c.g !== T.FLAGS && c.g !== T.DIRT && c.g !== T.WATER && c.g !== T.SHALLOW; };
  const scatter = (x0: number, y0: number, x1: number, y1: number, o: number, p: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (clearish(x, y) && r() < p) set(x, y, { o }); };
  const ring = (cx: number, cy: number, rx: number, ry: number, c: FortCell, gap?: (x: number, y: number) => boolean) => {
    for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d >= 0.92 && d < 1.08 && !gap?.(x, y)) set(x, y, c); }
  };
  const clear = (cx: number, cy: number, rx: number, ry: number, g?: number) => { for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (Math.hypot((x - cx) / rx, (y - cy) / ry) < 1) { set(x, y, g === undefined ? { o: -1 } : { o: -1, g }); keep.add(y * W + x); } };
  const deco: Deco[] = [], figs: Fig[] = [];
  return { W, H, cells, set, get, r, fill, way, scatter, ring, clear, deco, figs };
}

// ---------------------------------------------------------------- Dodona
export function dodonaLayout(T: HolyTiles): UniqueLayout {
  const P = pen(T, 0xd0d0a), { W, H, set, fill, way, scatter, ring, clear, deco, figs, r } = P;
  const at: Record<string, [number, number]> = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, { o: -1, g: r() < 0.25 ? T.MEADOW : T.GRASS });
  // Mount Tomaros: cliffs along the top, pines and snow-scree under them.
  fill(0, 0, W - 1, 3, { o: T.CLIFF ?? T.BOULDER, g: T.ROCKY });
  for (let x = 0; x < W; x++) for (const y of [4, 5]) if (r() < 0.2) set(x, y, { o: r() < 0.4 ? T.BOULDER : T.STONE });
  scatter(0, 4, W - 1, 8, T.PINE ?? T.TREE, 0.1);
  // ---- NE: the sacred oak in its temenos: a low wall, and inside it a ring of bronze cauldrons on tripods, touching.
  const ox = 60, oy = 16; at.oak = [ox, oy];
  clear(ox, oy, 15, 11, T.MEADOW);
  ring(ox, oy, 14, 10, { o: T.WALL, g: T.GRASS }, (x, y) => Math.abs(x - ox) <= 1 && y > oy); // its wall, a gate on the south
  deco.push({ key: "dd_oak", p: [ox, oy + 2], dx: -8, dy: 8, block: [44, 14] });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; if (Math.abs(Math.cos(a)) < 0.2 && Math.sin(a) > 0) continue; const x = Math.round(ox + Math.cos(a) * 9), y = Math.round(oy + 1 + Math.sin(a) * 6.5); deco.push({ key: "dd_cauldron", p: [x, y], dx: -8, dy: 6, block: [12, 4] }); }
  at.cauldron = [ox + 9, oy + 1];
  figs.push({ p: [ox - 4, oy + 6], id: "ddpeleia1", female: true, tunic: "#e8e0d0", veil: "#d8d0c0", old: true }, { p: [ox + 4, oy + 6], id: "ddpeleia2", female: true, tunic: "#e0d8c8", veil: "#d0c8b8", old: true }, { p: [ox + 10, oy - 4], id: "ddpeleia3", female: true, tunic: "#ece4d4", veil: "#e0d8c8", old: true });
  deco.push({ key: "dd_lead", p: [ox - 7, oy + 7], dy: 6 });
  at.ask = [ox, oy + 5];
  // ---- NW: the Selloi, who sleep on the ground and never wash their feet; their huts; the wondrous spring.
  for (const [x, y] of [[8, 11], [16, 9], [27, 11], [10, 21]] as [number, number][]) { clear(x, y + 1, 3, 2); deco.push({ key: "dd_hut", p: [x, y + 2], dx: -8, dy: 8, block: [36, 12] }); }
  for (const [x, y] of [[14, 14], [20, 17], [9, 17]] as [number, number][]) deco.push({ key: "dd_sleeper", p: [x, y], dy: 4 });
  figs.push({ p: [22, 13], id: "ddsellos1", female: false, tunic: "#6a5a44" }, { p: [12, 24], id: "ddsellos2", female: false, tunic: "#7a6a50", old: true });
  at.spring = [25, 20]; clear(25, 20, 5, 3, T.MEADOW); deco.push({ key: "dd_spring", p: [25, 21], dx: -8, dy: 8, block: [40, 12] });
  scatter(0, 8, 39, 28, T.TREE, 0.04); scatter(0, 8, 39, 28, T.HOLM, 0.02);
  // ---- SW: the way in through the oak woods, pilgrims camped under the trees.
  way([[20, 59], [20, 40], [36, 40], [36, 33], [60, 33], [60, 27]]); way([[0, 44], [20, 44]]);
  way([[20, 40], [20, 26]]);
  scatter(0, 30, 39, 59, T.TREE, 0.08); scatter(0, 30, 39, 59, T.HOLM, 0.03);
  clear(28, 50, 6, 4, T.GRASS); figs.push({ p: [26, 50], id: "ddpilgrim1", female: false, tunic: "#8a6a48" }, { p: [31, 51], id: "ddpilgrim2", female: true, tunic: "#5a6a8a", veil: "#8a9ab0" });
  // ---- SE: Zeus Naios' altar, and the bronze boy with his whip of knucklebones over a bronze basin, ringing in the wind.
  at.altar = [58, 44]; clear(58, 44, 9, 6, T.DIRT); deco.push({ key: "dd_altar", p: [58, 45], dx: -8, dy: 8, block: [34, 10] });
  figs.push({ p: [54, 48], id: "ddpriest", female: false, tunic: "#f0ece0" });
  at.whip = [70, 40]; clear(70, 40, 3, 3); deco.push({ key: "dd_whip", p: [70, 41], dx: -8, dy: 8, block: [12, 8] });
  way([[60, 33], [60, 38]], T.PATH, 2);
  scatter(40, 30, 79, 59, T.TREE, 0.05); scatter(40, 30, 79, 59, T.HOLM, 0.02);
  // Oaks everywhere but the clearings: it is their country.
  scatter(40, 6, 79, 29, T.TREE, 0.03);
  return { cells: P.cells, at, pithoi: [], treasuries: [], deco, figs };
}

// ---------------------------------------------------------------- Olympia
export function olympiaLayout(T: HolyTiles): UniqueLayout {
  const P = pen(T, 0x0117b), { W, H, set, fill, way, scatter, clear, deco, figs, r } = P;
  const at: Record<string, [number, number]> = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, { o: -1, g: r() < 0.3 ? T.GRASS2 : T.GRASS });
  // The Kladeos down the west side into the Alpheios along the south; the Hill of Kronos in the northwest.
  for (let y = 2; y < 54; y++) { const x = 3 + Math.round(Math.sin(y / 6) * 1.2); for (let d = 0; d < 2; d++) set(x + d, y, { o: T.WATER, g: T.WATER }); }
  for (let x = 2; x < W - 2; x++) { const y = 55 + Math.round(Math.sin(x / 7) * 1.2); for (let d = 0; d < 3; d++) set(x, y + d, { o: T.WATER, g: T.WATER }); }
  for (let y = 53; y <= 59; y++) for (let x = 38; x <= 41; x++) set(x, y, { o: T.SHALLOW, g: T.PATH }); // the ford
  // ---- NW: the Hill of Kronos, pine-grown, with Kronos' altar on top.
  for (let y = 0; y < 26; y++) for (let x = 6; x < 38; x++) { const d = Math.hypot((x - 22) / 15, (y - 10) / 11); if (d < 1) set(x, y, { o: -1, g: T.ROCKY }); if (d > 0.92 && d < 1.05 && !(x >= 21 && x <= 23 && y > 10)) set(x, y, { o: T.CLIFF ?? T.BOULDER }); }
  scatter(6, 0, 37, 25, T.PINE ?? T.TREE, 0.12);
  at.kronos = [22, 7]; clear(22, 7, 4, 3, T.ROCKY); deco.push({ key: "dd_altar", p: [22, 8], dx: -8, dy: 8, block: [34, 10] });
  way([[22, 28], [22, 11]]);
  // ---- NE: the stadium: a track of beaten earth between earth banks, a post at each end.
  const ty0 = 11; at.start = [45, ty0 + 2]; at.finish = [75, ty0 + 2];
  fill(42, ty0 - 3, 78, ty0 + 7, { o: -1, g: T.GRASS });
  fill(43, ty0, 77, ty0 + 4, { o: -1, g: T.DIRT });
  for (let x = 42; x <= 78; x++) { set(x, ty0 - 2, { o: T.TUFT ?? -1, g: T.GRASS }); set(x, ty0 + 6, { o: T.TUFT ?? -1, g: T.GRASS }); }
  for (let y = ty0; y <= ty0 + 4; y++) { set(45, y, { g: T.FLAGS }); set(75, y, { g: T.FLAGS }); } // the stone sills at start and finish
  deco.push({ key: "ol_post", p: [45, ty0 - 1], dy: 6, block: [6, 4] }, { key: "ol_post", p: [45, ty0 + 5], dy: 6, block: [6, 4] }, { key: "ol_post", p: [75, ty0 - 1], dy: 6, block: [6, 4] }, { key: "ol_post", p: [75, ty0 + 5], dy: 6, block: [6, 4] });
  figs.push({ p: [47, ty0 + 7], id: "oltrainer", female: false, tunic: "#8a3a2a", old: true });
  way([[40, 24], [60, 24], [60, ty0 + 7]]);
  scatter(40, 0, 79, 6, T.PLANE ?? T.TREE, 0.05);
  // ---- SW: Pelops' mound in its ring of stones, and the wild olive the crowns are cut from.
  at.pelops = [20, 40]; clear(20, 40, 8, 5, T.GRASS); deco.push({ key: "ol_pelopion", p: [20, 42], dx: -8, dy: 8, block: [70, 18] });
  at.olive = [32, 34]; clear(32, 34, 3, 3); deco.push({ key: "ol_olive", p: [32, 35], dx: -8, dy: 8, block: [14, 8] });
  figs.push({ p: [14, 47], id: "olpriest2", female: false, tunic: "#2a2420" });
  // ---- SE: Hera's temple, and Zeus' altar of ash before it.
  at.heraion = [62, 36]; fill(50, 30, 74, 38, { o: -1, g: T.FLAGS }); deco.push({ key: "ol_heraion", p: [62, 38], dx: -8, dy: 8, block: [170, 40] });
  figs.push({ p: [68, 40], id: "olpriestess", female: true, tunic: "#f0e8d8", veil: "#e8dcc4" });
  at.ashaltar = [54, 46]; clear(54, 46, 6, 4, T.DIRT); deco.push({ key: "ol_ashaltar", p: [54, 47], dx: -8, dy: 8, block: [54, 14] });
  figs.push({ p: [58, 48], id: "olpriest1", female: false, tunic: "#f0ece0" });
  // The Altis: plane trees and olives, paths between.
  way([[40, 59], [40, 28], [22, 28]]); way([[40, 44], [50, 44]]); way([[40, 28], [62, 28], [62, 30]]); way([[40, 40], [24, 40]]); way([[W - 1, 44], [62, 44], [62, 40]]);
  scatter(4, 26, 79, 52, T.PLANE ?? T.TREE, 0.025); scatter(4, 26, 79, 52, T.OLIVE, 0.025); scatter(40, 0, 79, 26, T.OLIVE, 0.02);
  return { cells: P.cells, at, pithoi: [], treasuries: [], deco, figs };
}

// ---------------------------------------------------------------- Mount Helikon
export function helikonLayout(T: HolyTiles): UniqueLayout {
  const P = pen(T, 0x4e11c), { W, H, set, way, scatter, clear, deco, figs, r } = P;
  const at: Record<string, [number, number]> = {};
  // The mountain: limestone and scree above, grass below, Askra's fields at the foot.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, { o: -1, g: y < 26 ? (Math.sin(x / 3.1) + Math.cos(y / 2.7) + Math.sin((x + y) / 5) > 1.6 ? T.ROCKY : T.LIMESTONE) : y < 34 ? T.MEADOW : r() < 0.3 ? T.GRASS2 : T.GRASS });
  for (let x = 0; x < W; x++) { const y = 26 + Math.round(Math.sin(x / 5) * 1.5); if (!(x >= 18 && x <= 20) && !(x >= 58 && x <= 60)) set(x, y, { o: r() < 0.5 ? T.BOULDER : T.STONE }); } // the break of the slope
  scatter(0, 0, 79, 24, T.STONE, 0.03); scatter(0, 0, 79, 24, T.PINE ?? T.TREE, 0.04);
  // ---- NW: the Muses' dancing floor on the summit, round the altar of Zeus; they dance there on soft feet.
  at.dance = [20, 13]; clear(20, 13, 9, 6, T.MEADOW); set(20, 13, { o: -1, g: T.FLAGS });
  deco.push({ key: "hk_altar", p: [20, 13], dx: -8, dy: 8, block: [26, 8] });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; deco.push({ key: "dl_laurel", p: [Math.round(20 + Math.cos(a) * 11), Math.round(13 + Math.sin(a) * 7.5)], dy: 8, block: [10, 6] }); }
  // ---- NE: the Hippocrene, the horse's spring, where Pegasus' hoof struck the rock.
  at.hippocrene = [60, 13]; clear(60, 13, 6, 4, T.MEADOW); deco.push({ key: "hk_spring", p: [60, 15], dx: -8, dy: 8, block: [44, 14], anim: { frames: 2, ms: 500 } });
  for (const [x, y] of [[53, 10], [67, 11], [55, 17], [66, 17]] as [number, number][]) set(x, y, { o: T.BLOOMS ?? T.FLOWERS });
  way([[19, 59], [19, 22]]); way([[59, 59], [59, 19]]); way([[19, 29], [59, 29]]);
  // ---- SW: Askra, at the mountain's foot: a few cottages round a well, thin fields, a goatherd.
  const homes: [number, number, string][] = [[8, 36, "cottage0"], [26, 35, "cottage1"], [10, 47, "cottage1"], [28, 47, "cottage2"]];
  for (const [x, y, k] of homes) { clear(x + 1, y + 1, 3, 2); deco.push({ key: k, p: [x + 1, y + 2], dx: -8, dy: 8, block: [40, 14] }); deco.push({ key: "smoke", p: [x + 2, y - 1] }); }
  at.well = [19, 42]; set(19, 42, { o: T.STONE, g: T.FLAGS });
  for (let y = 50; y < 57; y++) for (let x = 2; x < 16; x++) set(x, y, { o: -1, g: T.DIRT });
  figs.push({ p: [16, 40], id: "hkaskra1", female: false, tunic: "#7a6a50", old: true }, { p: [22, 44], id: "hkaskra2", female: true, tunic: "#8a5a4a", veil: "#a88a6a" }, { p: [6, 53], id: "hkaskra3", female: false, tunic: "#a89070" });
  // ---- SE: the valley of the Muses: the Aganippe in the laurels, and Narcissus' pool, still and dark.
  at.aganippe = [50, 42]; clear(50, 42, 4, 3, T.MEADOW); deco.push({ key: "hk_aganippe", p: [50, 43], dx: -8, dy: 8, block: [30, 10] });
  at.pool = [68, 48]; clear(68, 48, 6, 4, T.MEADOW); deco.push({ key: "hk_pool", p: [68, 50], dx: -8, dy: 8, block: [50, 14] });
  for (let i = 0; i < 8; i++) deco.push({ key: "dl_laurel", p: [44 + Math.floor(r() * 32), 36 + Math.floor(r() * 20)], dy: 8, block: [10, 6] });
  figs.push({ p: [64, 40], id: "hkshepherd", female: false, tunic: "#c8b890" });
  scatter(40, 32, 79, 58, T.TREE, 0.03); scatter(0, 32, 39, 58, T.OLIVE, 0.02);
  way([[W - 1, 44], [59, 44]]); way([[0, 44], [19, 44]]);
  return { cells: P.cells, at, pithoi: [], treasuries: [], deco, figs };
}

// ---------------------------------------------------------------- (Jan 1) Colchis
/** Where the fleece's grove is, in the grove screen's own tiles (main.ts setupFleece). */
export const COLCHIS_GROVE: [number, number] = [20, 13];
export function colchisLayout(T: HolyTiles): UniqueLayout {
  const P = pen(T, 0xc01c15), { W, H, set, fill, way, scatter, clear, deco, figs, r } = P;
  const at: Record<string, [number, number]> = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, { o: -1, g: r() < 0.3 ? T.MEADOW : T.GRASS });
  // The roads: every side of it opens on a road, whichever way you come (from the shore, or down from the mountains).
  way([[0, 15], [79, 15]]); way([[20, 0], [20, 59]]); way([[60, 0], [60, 8]]); way([[20, 33], [79, 33]]); way([[0, 46], [20, 46]]); way([[60, 52], [60, 59]]);
  // ---- NW: Aeetes' town: houses round a square and a well; Hecate's little shrine, which Medea keeps, in the trees.
  at.square = [20, 15]; clear(20, 15, 6, 4, T.DIRT); set(20, 15, { o: T.STONE, g: T.FLAGS }); at.well = [20, 15];
  for (const [x, y, k] of [[6, 5, "cottage0"], [27, 5, "cottage1"], [5, 21, "cottage2"], [28, 21, "cottage1"], [11, 8, "cottage2"], [30, 11, "cottage0"]] as [number, number, string][]) { clear(x + 1, y + 1, 3, 2); deco.push({ key: k, p: [x + 1, y + 2], dx: -8, dy: 8, block: [40, 14] }); deco.push({ key: "smoke", p: [x + 2, y - 1] }); }
  figs.push({ p: [17, 17], id: "cotown1", female: false, tunic: "#8a3a3a" }, { p: [24, 13], id: "cotown2", female: true, tunic: "#3a5a4a", veil: "#6a8a6a" }, { p: [15, 11], id: "cotown3", female: false, tunic: "#6a5a3a", old: true });
  at.hecate = [4, 27]; clear(4, 27, 3, 2); deco.push({ key: "dd_altar", p: [4, 28], dx: -8, dy: 8, block: [34, 10] });
  // ---- NE: the palace: a small hall of stone, the sun over its door, and Hephaestus' four springs in the court before it.
  at.palace = [60, 9]; fill(46, 12, 74, 25, { o: -1, g: T.FLAGS }); clear(60, 7, 14, 5); deco.push({ key: "co_palace", p: [60, 11], dx: -8, dy: 8, block: [150, 44] });
  const fs: [string, number, number][] = [["milk", 50, 19], ["wine", 55, 22], ["oil", 65, 22], ["water", 70, 19]];
  for (const [k, x, y] of fs) { at[`f_${k}`] = [x, y]; deco.push({ key: `co_fount_${k}`, p: [x, y], dy: 8, block: [20, 8] }); }
  at.aeetes = [60, 15]; at.medea = [67, 14];
  figs.push({ p: [54, 14], id: "coguard1", female: false, tunic: "#8a2a2a" }, { p: [66, 24], id: "coguard2", female: false, tunic: "#8a2a2a" });
  scatter(40, 0, 79, 4, T.TREE, 0.08);
  // ---- SW: the field of Ares: four acres of hard ground, the bronze bulls' stall at its edge, the plough of adamant.
  at.field = [20, 46]; fill(5, 38, 35, 55, { o: -1, g: T.DIRT });
  for (let y = 39; y <= 54; y += 3) for (let x = 6; x <= 34; x++) set(x, y, { o: -1, g: T.MUD ?? T.DIRT });
  deco.push({ key: "co_bull", p: [9, 44], dy: 8, block: [24, 8], anim: { frames: 2, ms: 900 } }, { key: "co_bull", p: [9, 49], dy: 8, block: [24, 8], anim: { frames: 2, ms: 1100 } });
  deco.push({ key: "co_plough", p: [15, 47], dy: 8, block: [20, 6] });
  at.bulls = [11, 46];
  // ---- SE: the grove of Ares: old oaks close round a clearing hung with arms; the fleece on the greatest.
  const [gx, gy] = [40 + COLCHIS_GROVE[0], 30 + COLCHIS_GROVE[1]]; at.grove = [gx, gy];
  scatter(40, 30, 79, 59, T.TREE, 0.18); scatter(40, 30, 79, 59, T.HOLM, 0.06);
  clear(gx, gy + 1, 11, 8, T.GRASS); way([[gx, gy + 9], [gx, 59]], T.PATH, 2); way([[40, 33], [gx, 33]]);
  scatter(0, 30, 39, 37, T.TREE, 0.05); scatter(0, 56, 39, 59, T.TREE, 0.05); scatter(0, 0, 39, 3, T.TREE, 0.05);
  return { cells: P.cells, at, pithoi: [], treasuries: [], deco, figs };
}
