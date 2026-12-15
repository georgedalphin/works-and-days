/**
 * Fine things (George, Dec 15): prestige goods for your house and yard, from the Core Rules' Art Objects & Prestige
 * Goods. You can't make them: they come only from traders, for silver, a few at a time, different each week (the
 * market-day merchant), each month (the caravans on the roads) or for the renowned (a king's steward). Set down at
 * home they add to its splendour (each kind counts once), which makes it more comfortable and makes guests warmer.
 * Some do something more: a god's statuette, a symposium set, the gold phiale, the singing bird.
 */
import { ITEMS } from "./data";
import { FURN } from "./home";

type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const shade = (c: Ctx, x: number, y: number, w: number) => { px(c, x + 1, y, w - 2, 1, "rgba(0,0,0,0.22)"); px(c, x, y + 1, w, 1, "rgba(0,0,0,0.13)"); };
const stand = (c: Ctx, o: number, y: number) => { px(c, o + 3, y, 10, 2, "#7a5a33"); px(c, o + 3, y, 10, 1, "#9c7445"); px(c, o + 4, y + 2, 1, 4, "#5e4026"); px(c, o + 11, y + 2, 1, 4, "#5e4026"); shade(c, o + 2, y + 6, 12); };
/** Where it goes: on a stand in the house, on the wall, or out in the yard. */
export type FineWhere = "indoor" | "wall" | "yard";
/** Who sells it: the market-day merchant (each week), the caravans (each month), a king's steward (to the renowned). */
export type FineFrom = "merchant" | "caravan" | "palace";
export interface FineDef {
  id: string; name: string; greek: string; value: number; desc: string; where: FineWhere; from: FineFrom;
  /** What it adds to the house's splendour. */
  splendour: number;
  /** Tiles and picture size (pixels) of the piece as it stands. */
  w: number; h: number; pw: number; ph: number;
  /** What more it does, in a line. */
  does?: string;
  /** Draws the piece standing (into a pw×ph canvas at 0,0), and its 16×16 icon at o. */
  draw: (c: Ctx, o: number, v: number) => void;
  icon?: (c: Ctx, o: number, v: number) => void;
  /** How many looks it comes in (3 to 5): the same thing in every way but how it looks. The player is never told. */
  looks: number;
  /** A god's statuette: which god. */
  god?: string;
  seat?: number;
}
const TWELVE_GODS = ["Zeus", "Hera", "Poseidon", "Demeter", "Athena", "Apollo", "Artemis", "Ares", "Aphrodite", "Hephaestus", "Hermes", "Dionysus"];
/** Each god's statuette: what they hold (a colour and a shape: spear, bow, sheaf, thunderbolt, trident…). */
const ATTR: Record<string, [string, "spear" | "bow" | "sheaf" | "bolt" | "trident" | "staff" | "cup" | "hammer" | "dove" | "lyre" | "wand" | "veil"]> = {
  Zeus: ["#f2d06a", "bolt"], Hera: ["#c8402a", "veil"], Poseidon: ["#7aa8c8", "trident"], Demeter: ["#e0c060", "sheaf"], Athena: ["#c8c8c8", "spear"], Apollo: ["#f2d06a", "lyre"],
  Artemis: ["#d8d8e8", "bow"], Ares: ["#c8402a", "spear"], Aphrodite: ["#e8a0b0", "dove"], Hephaestus: ["#5a4a3a", "hammer"], Hermes: ["#e0e0d0", "wand"], Dionysus: ["#7a3a6a", "cup"],
};
/** Bronze in three finishes: new bronze, dark patina, gilded. [light, mid, dark] */
const BRONZE: [string, string, string][] = [["#d8a050", "#a87430", "#8a5a20"], ["#7a9a7a", "#4a6a5a", "#3a4a40"], ["#f8d870", "#e0b040", "#a87820"], ["#e8ecf0", "#b8bcc0", "#8a8e92"]];
const statuette = (god: string): FineDef => ({
  id: `Statuette${god}`, name: `Bronze statuette of ${god}`, greek: "agalmation", value: 65, where: "indoor", from: "merchant", splendour: 2, god,
  looks: 4,
  w: 1, h: 1, pw: 16, ph: 24,
  desc: `A cast bronze ${god}, a hand's span tall, of votive quality. Set in your house, it brings ${god} close: your household prayers can win ${god === "Hera" || god === "Athena" || god === "Demeter" || god === "Artemis" || god === "Aphrodite" ? "her" : "his"} notice one step further.`,
  does: `${god}'s favor from household prayer can reach one higher.`,
  draw: (c, o, v) => {
    const [col, a] = ATTR[god], [L, M, D] = BRONZE[v];
    stand(c, o, 16);
    px(c, o + 6, 13, 4, 3, v === 1 ? "#5a5a52" : v === 2 ? "#e8e0d0" : v === 3 ? "#2a2420" : "#6a4a1a"); // base: wood, dark stone, marble, black stone
    px(c, o + 7, 3, 2, 2, M); px(c, o + 6, 5, 4, 5, M); px(c, o + 6, 10, 2, 3, D); px(c, o + 8, 10, 2, 3, D); px(c, o + 7, 5, 1, 4, L);
    if (a === "spear" || a === "trident" || a === "staff" || a === "wand") { px(c, o + 11, 1, 1, 12, "#8a5a20"); px(c, o + 10, 0, 3, 2, col); if (a === "trident") { px(c, o + 10, 0, 1, 2, col); px(c, o + 12, 0, 1, 2, col); } px(c, o + 10, 6, 1, 1, M); }
    else if (a === "bow") { px(c, o + 11, 3, 1, 8, col); px(c, o + 12, 2, 1, 1, col); px(c, o + 12, 11, 1, 1, col); px(c, o + 10, 6, 1, 1, M); }
    else if (a === "bolt") { px(c, o + 11, 2, 1, 2, col); px(c, o + 10, 4, 2, 1, col); px(c, o + 11, 5, 1, 2, col); px(c, o + 10, 6, 1, 1, M); }
    else if (a === "sheaf") { px(c, o + 10, 3, 3, 5, col); px(c, o + 10, 3, 1, 1, "#f8e8a0"); }
    else if (a === "hammer") { px(c, o + 11, 4, 1, 5, "#5e4026"); px(c, o + 10, 3, 3, 2, "#4a4a4a"); }
    else if (a === "dove") { px(c, o + 10, 4, 3, 2, "#f0f0ec"); px(c, o + 12, 3, 1, 1, "#f0f0ec"); }
    else if (a === "lyre") { px(c, o + 10, 5, 1, 4, col); px(c, o + 12, 5, 1, 4, col); px(c, o + 10, 8, 3, 1, col); px(c, o + 10, 5, 3, 1, col); }
    else if (a === "cup") { px(c, o + 10, 5, 3, 2, col); px(c, o + 11, 7, 1, 1, col); }
    else if (a === "veil") { px(c, o + 5, 3, 1, 6, col); px(c, o + 10, 3, 1, 6, col); px(c, o + 6, 2, 4, 1, col); }
  },

});
export const FINE: Record<string, FineDef> = {};
const add = (d: FineDef) => { FINE[d.id] = d; };
for (const g of TWELVE_GODS) add(statuette(g));
/** Three of anything: pick by look. */
const V3 = <T,>(v: number, a: T[]) => a[v] ?? a[0];
add({ id: "BlackFigureCup", name: "Black-figure cup", greek: "kylix", value: 18, where: "indoor", from: "merchant", splendour: 1, w: 1, h: 1, pw: 16, ph: 22,
  looks: 4,
  desc: "A wide, shallow drinking cup, Corinthian work, painted in black on red clay.",
  draw: (c, o, v) => {
    const clay = V3(v, ["#c4703f", "#d8884a", "#b8603a"]);
    stand(c, o, 14); px(c, o + 3, 9, 10, 3, clay); px(c, o + 2, 8, 12, 1, clay); px(c, o + 7, 12, 2, 2, clay); px(c, o + 1, 9, 2, 1, clay); px(c, o + 13, 9, 2, 1, clay); px(c, o + 3, 8, 10, 1, "#2a1a10");
    if (v === 0) { px(c, o + 4, 10, 2, 1, "#1a1410"); px(c, o + 8, 10, 3, 1, "#1a1410"); px(c, o + 7, 9, 1, 2, "#1a1410"); }
    else if (v === 1) { px(c, o + 4, 11, 8, 1, "#1a1410"); px(c, o + 7, 9, 1, 2, "#1a1410"); px(c, o + 8, 9, 2, 1, "#f0e8d0"); }
    else if (v === 2) { for (const x of [4, 7, 10]) { px(c, o + x, 9, 1, 3, "#1a1410"); px(c, o + x + 1, 10, 1, 1, "#1a1410"); } }
    else { for (const x of [4, 9]) { px(c, o + x, 9, 3, 3, "#f0e8d0"); px(c, o + x + 1, 10, 1, 1, "#1a1410"); } px(c, o + 7, 10, 2, 1, "#1a1410"); }
  } });
add({ id: "PaintedLekythos", name: "Painted lekythos", greek: "lekythos", value: 22, where: "indoor", from: "merchant", splendour: 1, w: 1, h: 1, pw: 16, ph: 24,
  looks: 3,
  desc: "A tall slim oil flask, finely painted. Mourning ware, and lovely.",
  draw: (c, o, v) => {
    const body = V3(v, ["#e8e0d0", "#1a1410", "#c4703f"]), fig = V3(v, ["#8a5a3a", "#c4703f", "#1a1410"]);
    stand(c, o, 16); px(c, o + 6, 4, 4, 11, body); px(c, o + 7, 1, 2, 3, "#2a1a10"); px(c, o + 6, 3, 4, 1, "#2a1a10"); px(c, o + 6, 14, 4, 1, "#2a1a10"); px(c, o + 9, 2, 1, 4, "#2a1a10");
    if (v === 1) { px(c, o + 7, 7, 2, 1, fig); px(c, o + 6, 8, 4, 1, fig); px(c, o + 7, 9, 2, 2, fig); } else { px(c, o + 7, 7, 1, 4, fig); px(c, o + 8, 9, 1, 2, fig); if (v === 2) px(c, o + 8, 6, 1, 1, "#f0e8d0"); }
  } });
add({ id: "RedFigureKrater", name: "Red-figure krater", greek: "krater", value: 50, where: "indoor", from: "merchant", splendour: 2, w: 1, h: 1, pw: 16, ph: 22,
  looks: 5,
  desc: "A great bowl for mixing wine, Athenian work, finely painted with figures: fit for a host who expects guests.",
  draw: (c, o, v) => {
    shade(c, o + 2, 20, 12); px(c, o + 3, 6, 10, 9, "#1a1410"); px(c, o + 2, 5, 12, 2, "#1a1410"); px(c, o + 5, 15, 6, 3, "#1a1410"); px(c, o + 4, 18, 8, 2, "#1a1410"); px(c, o + 1, 7, 2, 2, "#1a1410"); px(c, o + 13, 7, 2, 2, "#1a1410");
    px(c, o + 3, 7, 10, 1, "#c4703f"); px(c, o + 3, 14, 10, 1, "#c4703f");
    if (v === 0) { px(c, o + 4, 10, 8, 2, "#c4703f"); px(c, o + 5, 9, 1, 1, "#c4703f"); px(c, o + 10, 9, 1, 1, "#c4703f"); }
    else if (v === 1) { px(c, o + 4, 9, 2, 4, "#c4703f"); px(c, o + 10, 9, 2, 4, "#c4703f"); px(c, o + 7, 11, 2, 1, "#c4703f"); px(c, o + 6, 8, 1, 1, "#c4703f"); px(c, o + 9, 8, 1, 1, "#c4703f"); }
    else if (v === 2) { for (const x of [4, 7, 10]) { px(c, o + x, 9, 2, 4, "#c4703f"); px(c, o + x + 1, 8, 1, 1, "#c4703f"); } px(c, o + 6, 9, 1, 3, "#e0c060"); }
    else if (v === 3) { px(c, o + 4, 10, 6, 2, "#c4703f"); px(c, o + 9, 8, 2, 2, "#c4703f"); px(c, o + 4, 12, 1, 2, "#c4703f"); px(c, o + 8, 12, 1, 2, "#c4703f"); px(c, o + 11, 9, 1, 4, "#c4703f"); } // a horse
    else { px(c, o + 3, 8, 10, 6, "#e8e0d0"); px(c, o + 5, 9, 2, 4, "#8a5a3a"); px(c, o + 9, 9, 2, 4, "#8a5a3a"); px(c, o + 7, 10, 2, 1, "#c8402a"); } // white-ground
  } });
add({ id: "BronzeMirror", name: "Engraved bronze mirror", greek: "katoptron", value: 40, where: "wall", from: "merchant", splendour: 1, w: 1, h: 2, pw: 16, ph: 30,
  looks: 3,
  desc: "A polished bronze disc on a cast handle, with Aphrodite and Eros engraved on the back. Hung on the wall it throws the lamplight about.",
  draw: (c, o, v) => {
    const disc = V3(v, ["#d8b060", "#c8a050", "#d8dce0"]), hi = V3(v, ["#f8e8b0", "#f0d890", "#ffffff"]);
    px(c, o + 4, 4, 8, 10, disc); px(c, o + 3, 6, 10, 6, disc); px(c, o + 5, 5, 4, 3, hi); px(c, o + 7, 2, 2, 2, "#6b4a2b");
    if (v === 0) { px(c, o + 7, 14, 2, 4, "#a87430"); px(c, o + 6, 18, 4, 5, "#a87430"); px(c, o + 7, 17, 2, 1, "#c89040"); px(c, o + 6, 23, 4, 1, "#8a5a20"); }
    else if (v === 1) { px(c, o + 7, 14, 2, 3, "#a87430"); px(c, o + 5, 17, 6, 4, "#a87430"); px(c, o + 5, 16, 2, 2, "#a87430"); px(c, o + 10, 18, 1, 3, "#8a5a20"); }
    else { px(c, o + 7, 14, 2, 7, "#8a8e92"); px(c, o + 2, 7, 1, 4, "#a8acb0"); px(c, o + 13, 7, 1, 4, "#a8acb0"); }
  },
  icon: (c, o, v) => { px(c, o + 4, 1, 8, 8, V3(v, ["#d8b060", "#c8a050", "#d8dce0"])); px(c, o + 3, 3, 10, 4, V3(v, ["#d8b060", "#c8a050", "#d8dce0"])); px(c, o + 5, 2, 3, 2, "#ffffff"); px(c, o + 7, 9, 2, 6, v === 2 ? "#8a8e92" : "#a87430"); } });
add({ id: "AmberCarving", name: "Amber carving", greek: "elektron", value: 90, where: "indoor", from: "merchant", splendour: 2, w: 1, h: 1, pw: 16, ph: 22,
  looks: 4,
  desc: "A lump of northern amber, honey-gold and full of light, carved by a master. It warms in the hand.",
  draw: (c, o, v) => {
    const A = V3(v, ["#d88a20", "#c87010", "#e8a838"]), H = "#f8d080";
    stand(c, o, 14);
    if (v === 0) { px(c, o + 3, 9, 10, 4, A); px(c, o + 4, 8, 8, 1, "#e8a030"); px(c, o + 7, 4, 1, 5, A); px(c, o + 8, 5, 3, 3, "#f0b848"); px(c, o + 5, 10, 2, 1, H); }
    else if (v === 1) { px(c, o + 3, 9, 10, 5, A); px(c, o + 9, 6, 4, 4, A); px(c, o + 10, 7, 1, 1, "#7a3a08"); px(c, o + 4, 10, 3, 1, H); px(c, o + 2, 11, 1, 2, A); }
    else if (v === 2) { px(c, o + 5, 4, 6, 9, A); px(c, o + 4, 6, 1, 4, A); px(c, o + 6, 5, 2, 2, H); px(c, o + 8, 8, 1, 1, "#7a3a08"); px(c, o + 6, 13, 4, 1, "#b86a10"); }
    else { px(c, o + 4, 8, 8, 5, "#e8a030"); px(c, o + 5, 9, 1, 3, "#7a3a08"); px(c, o + 8, 9, 1, 3, "#7a3a08"); px(c, o + 5, 5, 3, 3, "#f8e0a0"); px(c, o + 9, 5, 3, 3, "#f8e0a0"); px(c, o + 12, 10, 1, 1, "#7a3a08"); } // a bee
  } });
add({ id: "StoneBench", name: "Stone bench", greek: "bathron", value: 60, where: "yard", from: "merchant", splendour: 1, w: 2, h: 1, pw: 32, ph: 16, seat: 1.5,
  looks: 3,
  desc: "A dressed bench to sit on in the evening and look at your land.",
  draw: (c, o, v) => {
    const S = V3(v, ["#d8d2c2", "#a8a49a", "#e4dccb"]), T = V3(v, ["#ece6d8", "#c0bcb2", "#f2ecdf"]), B = V3(v, ["#a8a292", "#7a766c", "#b8b2a2"]);
    shade(c, o + 1, 14, 30); px(c, o + 2, 5, 28, 4, S); px(c, o + 2, 5, 28, 1, T); px(c, o + 2, 9, 28, 1, B); px(c, o + 3, 10, 4, 4, S); px(c, o + 25, 10, 4, 4, S);
    if (v === 0) { px(c, o + 3, 13, 5, 1, B); px(c, o + 24, 13, 5, 1, B); }
    if (v === 2) { px(c, o + 2, 0, 28, 5, S); px(c, o + 2, 0, 28, 1, T); for (let x = 5; x < 29; x += 4) px(c, o + x, 2, 2, 1, B); }
  },
  icon: (c, o, v) => { const S = V3(v, ["#d8d2c2", "#a8a49a", "#e4dccb"]); px(c, o + 1, 5, 14, 3, S); px(c, o + 2, 8, 3, 5, S); px(c, o + 11, 8, 3, 5, S); if (v === 2) px(c, o + 1, 1, 14, 4, S); } });
// The caravans' (each month)
add({ id: "SymposiumSet", name: "Symposium set", greek: "symposion", value: 110, where: "indoor", from: "caravan", splendour: 3, w: 2, h: 1, pw: 32, ph: 22,
  looks: 3,
  desc: "A matched set for a drinking party: kylixes, a krater, a pitcher and a ladle, all alike. With it you can host a symposium for your friends.",
  does: "Host a symposium at home (wine and a dish; once a week): your friends grow fonder.",
  draw: (c, o, v) => {
    const K = V3(v, ["#1a1410", "#1a1410", "#2a2430"]), R = V3(v, ["#c4703f", "#1a1410", "#d8dce0"]);
    px(c, o + 1, 14, 30, 2, "#7a5a33"); px(c, o + 1, 14, 30, 1, "#9c7445"); px(c, o + 3, 16, 2, 5, "#5e4026"); px(c, o + 27, 16, 2, 5, "#5e4026"); shade(c, o, 21, 32);
    px(c, o + 12, 5, 8, 7, K); px(c, o + 11, 4, 10, 2, v === 2 ? R : K); px(c, o + 13, 7, 6, 3, R); px(c, o + 14, 12, 4, 2, K);
    for (const x of [3, 23]) { px(c, x, 11, 6, 2, v === 1 ? "#2a2420" : "#c4703f"); px(c, x - 1, 10, 8, 1, v === 2 ? R : "#1a1410"); px(c, x + 2, 13, 2, 1, v === 1 ? "#2a2420" : "#c4703f"); }
    px(c, 26, 6, 3, 5, K); px(c, 27, 4, 2, 2, K);
  },
  icon: (c, o, v) => { const R = V3(v, ["#c4703f", "#3a3430", "#d8dce0"]); px(c, o + 4, 3, 8, 7, "#1a1410"); px(c, o + 3, 2, 10, 2, "#1a1410"); px(c, o + 5, 5, 6, 3, R); px(c, o + 6, 10, 4, 2, "#1a1410"); px(c, o + 0, 12, 5, 2, R); px(c, o + 11, 12, 5, 2, R); } });
add({ id: "AlabasterPyxis", name: "Alabaster pyxis", greek: "pyxis", value: 70, where: "indoor", from: "caravan", splendour: 2, w: 1, h: 1, pw: 16, ph: 22,
  looks: 3,
  desc: "A round lidded box carved from alabaster, Egyptian work come up the trade roads, for a lady's paints.",
  draw: (c, o, v) => {
    const B = V3(v, ["#ece2c8", "#f6f2ea", "#ece2c8"]), b = V3(v, ["#d8b878", "#e8e2d8", "#d8c8a0"]);
    stand(c, o, 14); px(c, o + 4, 7, 8, 6, B); px(c, o + 4, 9, 8, 1, b); px(c, o + 4, 11, 8, 1, b); px(c, o + 3, 6, 10, 2, "#f4ecd8");
    if (v === 2) { px(c, o + 6, 3, 4, 3, B); px(c, o + 9, 2, 3, 2, B); px(c, o + 12, 3, 1, 1, "#d8a050"); } else px(c, o + 7, 4, 2, 2, "#e0d4b8");
  } });
add({ id: "IvoryPanel", name: "Carved ivory panel", greek: "elephas", value: 120, where: "wall", from: "caravan", splendour: 3, w: 1, h: 2, pw: 16, ph: 30,
  looks: 3,
  desc: "A Phoenician plaque of ivory carved in relief. Hung on the wall it makes a poor room grand.",
  draw: (c, o, v) => {
    px(c, o + 2, 3, 12, 20, "#6b4a2b"); px(c, o + 3, 4, 10, 18, "#ece0c0");
    if (v === 0) { px(c, o + 5, 8, 6, 4, "#d8c8a0"); px(c, o + 9, 6, 2, 2, "#d8c8a0"); px(c, o + 4, 14, 2, 6, "#c8b890"); px(c, o + 10, 14, 2, 6, "#c8b890"); px(c, o + 7, 15, 2, 4, "#c8b890"); }
    else if (v === 1) { px(c, o + 4, 6, 8, 10, "#8a6a40"); px(c, o + 6, 8, 4, 5, "#d8c8a0"); px(c, o + 7, 9, 1, 1, "#4a3a20"); px(c, o + 4, 17, 8, 4, "#c8b890"); for (let x = 5; x < 12; x += 2) px(c, o + x, 18, 1, 2, "#a8986a"); }
    else { px(c, o + 7, 6, 2, 14, "#a8986a"); px(c, o + 6, 6, 4, 3, "#c8b890"); px(c, o + 3, 11, 3, 5, "#d8c8a0"); px(c, o + 10, 11, 3, 5, "#d8c8a0"); px(c, o + 3, 10, 1, 1, "#d8c8a0"); px(c, o + 12, 10, 1, 1, "#d8c8a0"); }
  },
  icon: (c, o, v) => { px(c, o + 3, 0, 10, 16, "#6b4a2b"); px(c, o + 4, 1, 8, 14, "#ece0c0"); if (v === 1) px(c, o + 5, 3, 6, 7, "#8a6a40"); else if (v === 2) px(c, o + 7, 3, 2, 11, "#a8986a"); else px(c, o + 5, 5, 5, 3, "#d8c8a0"); px(c, o + 5, 11, 6, 2, "#c8b890"); } });
add({ id: "SilverRhyton", name: "Silver rhyton", greek: "rhyton", value: 160, where: "indoor", from: "caravan", splendour: 3, w: 1, h: 1, pw: 16, ph: 22,
  looks: 3,
  desc: "A drinking horn of beaten silver ending in a beast's head, for pouring at feasts and to the gods. Kings drink from these.",
  draw: (c, o, v) => {
    stand(c, o, 14); px(c, o + 3, 4, 3, 2, "#d8dce0"); px(c, o + 5, 5, 3, 3, "#c8ccd0"); px(c, o + 7, 7, 3, 3, "#b8bcc0"); px(c, o + 9, 9, 4, 4, "#c8ccd0"); px(c, o + 4, 4, 1, 1, "#f4f8fc"); px(c, o + 11, 11, 1, 1, "#1a1a1a");
    if (v === 0) { px(c, o + 12, 8, 2, 1, "#e8ecf0"); px(c, o + 9, 8, 1, 1, "#e8ecf0"); }
    else if (v === 1) { px(c, o + 12, 9, 2, 3, "#a8acb0"); px(c, o + 13, 12, 1, 1, "#a8acb0"); }
    else { px(c, o + 10, 8, 3, 1, "#e0b040"); px(c, o + 13, 10, 1, 2, "#c8ccd0"); }
  } });
add({ id: "MarbleHerm", name: "Marble herm", greek: "herma", value: 150, where: "yard", from: "caravan", splendour: 3, w: 1, h: 1, pw: 16, ph: 30,
  looks: 3,
  desc: "A square pillar topped with the head of Hermes, to stand at your gate as the great houses have them: luck for the comings and goings.",
  does: "Hermes keeps your gate: the miller's cart pays a little better.",
  draw: (c, o, v) => {
    const S = V3(v, ["#e0dace", "#a8a49a", "#e0dace"]), T = V3(v, ["#f0ece0", "#c0bcb2", "#f0ece0"]), B = V3(v, ["#b8b2a2", "#7a766c", "#b8b2a2"]);
    shade(c, o + 3, 28, 10); px(c, o + 5, 10, 6, 18, S); px(c, o + 5, 10, 1, 18, T); px(c, o + 10, 10, 1, 18, B); px(c, o + 5, 2, 6, 8, S); px(c, o + 5, 7, 6, 3, v === 2 ? "#4a3a2a" : B); px(c, o + 6, 4, 1, 1, "#4a4438"); px(c, o + 9, 4, 1, 1, "#4a4438"); px(c, o + 4, 26, 8, 2, B); px(c, o + 4, 10, 2, 1, B); px(c, o + 10, 10, 2, 1, B);
    if (v === 1) { px(c, o + 5, 3, 6, 1, "#7a766c"); px(c, o + 5, 5, 6, 1, "#7a766c"); }
    if (v === 2) { px(c, o + 4, 11, 8, 1, "#5e7f34"); for (const x of [4, 7, 10]) px(c, o + x, 12, 2, 1, "#c8402a"); px(c, o + 5, 14, 6, 6, "#a8412f"); }
  },
  icon: (c, o, v) => { const S = V3(v, ["#e0dace", "#a8a49a", "#e0dace"]); px(c, o + 6, 6, 4, 10, v === 2 ? "#a8412f" : S); px(c, o + 6, 0, 4, 6, S); px(c, o + 6, 4, 4, 2, "#8a8478"); px(c, o + 7, 2, 1, 1, "#4a4438"); } });
add({ id: "FountainBasin", name: "Fountain basin", greek: "louterion", value: 200, where: "yard", from: "caravan", splendour: 4, w: 2, h: 1, pw: 32, ph: 22,
  looks: 4,
  desc: "A broad basin on a fluted foot, with a lion's-mouth spout. Filled from the well, it's where your guests wash their hands, and the birds bathe.",
  draw: (c, o, v) => {
    const S = V3(v, ["#e0dace", "#b8a8a0", "#b0803a", "#8a3a4a"]), T = V3(v, ["#f0ece0", "#d0c4bc", "#d8a050", "#a85a68"]), B = V3(v, ["#b8b2a2", "#8a7a72", "#8a5a20", "#5a2030"]);
    shade(c, o + 6, 20, 20); px(c, o + 13, 11, 6, 9, v === 2 ? "#c8c2b2" : S); px(c, o + 3, 6, 26, 5, S); px(c, o + 2, 5, 28, 2, T); px(c, o + 4, 6, 24, 2, "#6a9ac8"); px(c, o + 8, 6, 4, 1, "#a8d0f0"); px(c, o + 3, 10, 26, 1, B); px(c, o + 11, 19, 10, 2, "#c8c2b2");
    if (v === 1) for (let i = 0; i < 12; i++) px(c, o + 4 + ((i * 7) % 24), 8 + (i % 2), 1, 1, "#6a5a52");
  },
  icon: (c, o, v) => { const S = V3(v, ["#e0dace", "#b8a8a0", "#b0803a", "#8a3a4a"]); px(c, o + 1, 4, 14, 4, S); px(c, o + 2, 5, 12, 1, "#6a9ac8"); px(c, o + 6, 8, 4, 6, "#d8d2c2"); px(c, o + 4, 14, 8, 2, "#c8c2b2"); } });
// The king's steward's (for the renowned)
add({ id: "GoldPhiale", name: "Gold libation bowl", greek: "phiale", value: 250, where: "indoor", from: "palace", splendour: 4, w: 1, h: 1, pw: 16, ph: 22,
  looks: 3,
  desc: "A shallow bowl of beaten gold with a boss in the middle, for pouring to the gods. From a king's treasury.",
  does: "Poured from at your altar: household prayer is noticed a day sooner.",
  draw: (c, o, v) => {
    stand(c, o, 14); px(c, o + 2, 10, 12, 3, "#e0b040"); px(c, o + 3, 9, 10, 1, "#f2d06a"); px(c, o + 7, 9, 2, 2, "#f8e8a0");
    if (v === 0) for (const x of [4, 7, 11]) px(c, o + x, 11, 1, 1, "#a87820");
    else if (v === 1) { px(c, o + 3, 11, 4, 1, "#a87820"); px(c, o + 9, 11, 4, 1, "#a87820"); }
    else px(c, o + 2, 12, 12, 1, "#c89020");
  } });
add({ id: "PrizeTripod", name: "Bronze tripod-cauldron", greek: "tripous", value: 220, where: "yard", from: "palace", splendour: 4, w: 1, h: 1, pw: 20, ph: 28,
  looks: 3,
  desc: "A great bronze cauldron on three tall legs, the kind given as a prize at the funeral games of kings. Stood at your door, it tells everyone who passes what you are.",
  does: "Guests and passers-by know your greatness: deeds done at home need no telling.",
  draw: (c, o, v) => {
    const [L, M, D] = BRONZE[v === 2 ? 1 : 0];
    shade(c, o + 2, 26, 16); px(c, o + 3, 6, 14, 7, M); px(c, o + 2, 5, 16, 2, L); px(c, o + 4, 13, 12, 2, D); px(c, o + 4, 15, 1, 11, D); px(c, o + 15, 15, 1, 11, D); px(c, o + 9, 15, 2, 11, D);
    if (v === 0) { px(c, o + 4, 2, 3, 3, M); px(c, o + 13, 2, 3, 3, M); px(c, o + 5, 1, 1, 1, L); px(c, o + 14, 1, 1, 1, L); }
    else if (v === 1) { px(c, o + 3, 2, 2, 3, M); px(c, o + 2, 1, 2, 2, M); px(c, o + 15, 2, 2, 3, M); px(c, o + 16, 1, 2, 2, M); px(c, o + 1, 2, 1, 1, "#e0b040"); px(c, o + 18, 2, 1, 1, "#e0b040"); }
    else { px(c, o + 4, 1, 4, 4, D); px(c, o + 5, 2, 2, 2, "rgba(0,0,0,0)"); px(c, o + 12, 1, 4, 4, D); }
  },
  icon: (c, o, v) => { const [L, M, D] = BRONZE[v === 2 ? 1 : 0]; px(c, o + 2, 3, 12, 5, M); px(c, o + 1, 2, 14, 2, L); px(c, o + 3, 8, 1, 7, D); px(c, o + 12, 8, 1, 7, D); px(c, o + 7, 8, 2, 7, D); if (v === 1) { px(c, o + 0, 0, 2, 3, M); px(c, o + 14, 0, 2, 3, M); } } });
add({ id: "EmbroideredTapestry", name: "Embroidered hanging", greek: "peplos", value: 300, where: "wall", from: "palace", splendour: 4, w: 1, h: 2, pw: 16, ph: 30,
  looks: 5,
  desc: "A hanging woven in a palace workroom in coloured wools: months of a dozen women's work.",
  draw: (c, o, v) => {
    const F = V3(v, ["#3e4a6a", "#2a5a7a", "#7a4a2a", "#4a6a3a", "#1a3a5a"]), E = V3(v, ["#7a2a4a", "#3a4a2a", "#a8412f", "#c8a040", "#e0d0a8"]);
    px(c, o, 0, 16, 2, "#6b4a2b"); px(c, o + 1, 2, 14, 25, E); px(c, o + 2, 3, 12, 23, "#e0d0a8"); px(c, o + 3, 5, 10, 18, F); for (let x = 2; x < 14; x += 2) px(c, o + x, 27, 1, 2, "#e0c060");
    if (v === 0) { px(c, o + 7, 7, 2, 2, "#e0c060"); px(c, o + 6, 9, 4, 6, "#c8c8c8"); px(c, o + 10, 6, 1, 9, "#e0c060"); px(c, o + 4, 16, 2, 5, "#a8412f"); px(c, o + 10, 17, 2, 4, "#a8412f"); }
    else if (v === 1) { for (const y of [9, 15]) { px(c, o + 4, y, 8, 2, "#6b4a2b"); px(c, o + 7, y - 4, 1, 4, "#e0d0a8"); px(c, o + 8, y - 3, 2, 2, "#e0d0a8"); } px(c, o + 3, 20, 10, 3, "#6aa8c8"); }
    else if (v === 2) { for (const x of [4, 7, 10]) { px(c, o + x, 10, 2, 7, "#e0d0a8"); px(c, o + x, 8, 2, 2, "#f2d06a"); } px(c, o + 3, 18, 10, 1, "#e0c060"); }
    else if (v === 3) { px(c, o + 7, 6, 2, 14, "#6b4a2b"); for (const [x, y] of [[4, 8], [10, 9], [5, 13], [10, 14], [7, 5]]) px(c, o + x, y, 2, 2, "#c8402a"); px(c, o + 5, 18, 6, 2, "#e8a0b0"); } // a pomegranate tree
    else { for (const [x, y] of [[4, 8], [9, 11], [5, 16], [10, 18]]) { px(c, o + x, y, 3, 1, "#e0d0a8"); px(c, o + x + 3, y - 1, 1, 3, "#e0d0a8"); } px(c, o + 7, 6, 2, 1, "#f2d06a"); } // dolphins
  },
  icon: (c, o, v) => { px(c, o + 2, 0, 12, 16, V3(v, ["#7a2a4a", "#3a4a2a", "#a8412f", "#c8a040", "#e0d0a8"])); px(c, o + 3, 1, 10, 14, "#e0d0a8"); px(c, o + 4, 2, 8, 11, V3(v, ["#3e4a6a", "#2a5a7a", "#7a4a2a", "#4a6a3a", "#1a3a5a"])); px(c, o + 7, 4, 2, 5, "#e0d0a8"); } });
add({ id: "SingingBird", name: "Hephaestian singing bird", greek: "kelados", value: 1200, where: "indoor", from: "palace", splendour: 6, w: 1, h: 1, pw: 16, ph: 24,
  looks: 4,
  desc: "A bronze bird on a bronze branch that, wound with a little key, opens its beak and sings: a curio of more than mortal workmanship, said to be from the god's own forge on Lemnos.",
  does: "Wind it and it sings: each day it can move you a little.",
  draw: (c, o, v) => {
    const B = V3(v, ["#d8a050", "#c89040", "#f2c838", "#3a8aa8"]), E = V3(v, ["#2a6a8a", "#2a9a5a", "#c8402a", "#f2d06a"]);
    stand(c, o, 16); px(c, o + 3, 12, 10, 2, "#8a5a20"); px(c, o + 4, 10, 1, 2, "#8a5a20"); px(c, o + 5, 6, 6, 5, B); px(c, o + 10, 5, 3, 3, B); px(c, o + 13, 6, 2, 1, "#f2d06a"); px(c, o + 11, 6, 1, 1, E); px(c, o + 3, 7, 3, 2, "#b0803a"); px(c, o + 6, 7, 3, 1, "#f8e8a0");
    if (v === 1) px(c, o + 10, 3, 2, 2, B); if (v === 2) { px(c, o + 6, 9, 4, 1, "#1a1410"); px(c, o + 2, 8, 2, 1, "#1a1410"); }
  } });

/** A look of a piece: "RedFigureKrater" is the first, "RedFigureKrater~1" and "~2" the others. */
export const fineBase = (id: string) => id.split("~")[0];
export const fineLook = (id: string) => Number(id.split("~")[1] ?? 0);
export const fineDef = (id: string): FineDef | undefined => FINE[fineBase(id)];
export const lookId = (base: string, v: number) => (v ? `${base}~${v}` : base);
/** Every piece in every look. */
export const FINE_IDS = Object.keys(FINE).flatMap((b) => Array.from({ length: FINE[b].looks }, (_, v) => lookId(b, v)));
/** What a seller may carry: any look of their pieces. */
export const fineFrom = (from: FineFrom) => FINE_IDS.filter((id) => fineDef(id)!.from === from);
/** Each week's pieces at the merchant's stall (2, or 3 to the renowned), the caravans' each month (2), the steward's (3). Seeded, so they stay put. */
export function finePicks(from: FineFrom, seed: number, n: number): string[] {
  // By kind first (the twelve statuettes count as one kind, "a god's statuette"), then which god, then the look.
  const kinds = [...new Set(Object.values(FINE).filter((d) => d.from === from).map((d) => (d.god ? "statuette" : d.id)))];
  let s = seed >>> 0 || 1; const rnd = (m: number) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) % m; };
  const out: string[] = [];
  while (out.length < n && kinds.length) {
    let base = kinds.splice(rnd(kinds.length), 1)[0];
    if (base === "statuette") { const gods = Object.values(FINE).filter((d) => d.god); base = gods[rnd(gods.length)].id; }
    out.push(lookId(base, rnd(FINE[base].looks)));
  }
  return out;
}
/**
 * What they cost, against the Core Rules' values (the d.value above): five times over (George: things to save up for,
 * a long while). A cup is about 90 silver, a krater 250, the herm 750, the gold phiale 1,250, the singing bird 6,000.
 */
export const FINE_PRICE = 5;
// They are things to place: ITEMS, and FURN for where and how big.
for (const id of FINE_IDS) {
  const d = fineDef(id)!;
  ITEMS[id] = { id, name: d.name, greek: d.greek, value: d.value * FINE_PRICE, kind: "place", desc: `${d.desc}${d.does ? ` ${d.does}` : ""} (Splendour +${d.splendour}.)` } as (typeof ITEMS)[string];
  FURN[id] = { w: d.w, h: d.h, ...(d.where !== "yard" ? { indoor: true } : {}), ...(d.where === "wall" ? { wall: true } : {}), ...(d.seat ? { seat: d.seat, sitWord: "Sit on the bench" } : {}) };
}
/** Pictures: the piece as it stands (pl_<id>). Icons are drawn by drawFineIcon (textures.ts). */
export function makeFineTextures(scene: Phaser.Scene) {
  for (const id of FINE_IDS) {
    const d = fineDef(id)!, key = `pl_${id}`; if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, d.pw, d.ph)!, c = t.getContext(); c.imageSmoothingEnabled = false; d.draw(c, 0, fineLook(id)); t.refresh();
  }
}
export function drawFineIcon(c: Ctx, o: number, id: string): boolean {
  const d = fineDef(id); if (!d) return false;
  const v = fineLook(id);
  if (d.icon) { d.icon(c, o, v); return true; }
  // A piece on a stand: draw it and lift it so the piece itself fills the icon.
  const t = document.createElement("canvas"); t.width = d.pw; t.height = d.ph; const tc = t.getContext("2d")!; d.draw(tc, 0, v);
  c.drawImage(t, 0, Math.max(0, d.ph - 22), 16, 16, o, 0, 16, 16);
  return true;
}
