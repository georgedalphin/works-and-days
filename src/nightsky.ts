/**
 * (Dec 29, George) The night sky over Greece on the night just passed, shown behind the dawn's words: the real stars of
 * the constellations the Greeks knew, turning with the year (a star rises four minutes earlier each night, so the
 * whole sky wheels round once a year), the Milky Way, the moon in its phase, and cloud if the night was overcast.
 * Seen from about 38° north, looking south, east to the left and west to the right, the north at both edges.
 *
 * Also what Hesiod tells the farmer to watch for: the Pleiades rising before dawn at harvest and setting at
 * ploughing, the Dog Star in the heat, Arcturus at dusk for pruning, and at dawn for the vintage.
 */
import Phaser from "phaser";
import { MONTHS } from "./data";

type Star = [number, number, number]; // RA hours, Dec degrees, magnitude
interface Constellation { id: string; name: string; stars: Star[]; lines: [number, number][]; spread?: number }

const C: Constellation[] = [
  { id: "orion", name: "Orion the hunter", stars: [[5.92, 7.4, 0.5], [5.24, -8.2, 0.1], [5.42, 6.3, 1.6], [5.8, -9.7, 2.1], [5.68, -1.9, 1.8], [5.6, -1.2, 1.7], [5.53, -0.3, 2.2]], lines: [[0, 2], [0, 4], [2, 6], [6, 5], [5, 4], [4, 3], [6, 1]] },
  { id: "dog", name: "Sirius, the Dog Star", stars: [[6.75, -16.7, -1.4], [6.38, -18.0, 2.0], [7.14, -26.4, 1.8], [6.98, -29.0, 1.5]], lines: [[0, 1], [0, 2], [2, 3]] },
  { id: "pleiades", name: "the Pleiades, the seven sisters", spread: 3, stars: [[3.79, 24.1, 2.9], [3.82, 24.05, 3.6], [3.75, 24.1, 3.7], [3.76, 24.37, 3.9], [3.77, 23.95, 4.2], [3.75, 24.47, 4.3], [3.82, 24.14, 5]], lines: [] },
  { id: "hyades", name: "the Hyades, the rain-bringers", stars: [[4.6, 16.5, 0.9], [4.48, 19.2, 3.5], [4.33, 15.6, 3.6], [4.38, 17.5, 3.8], [5.44, 28.6, 1.7], [5.63, 21.1, 3.0]], lines: [[2, 3], [3, 1], [2, 0], [0, 5], [1, 4]] },
  { id: "bear", name: "the Bear, who never bathes in Ocean", stars: [[11.06, 61.8, 1.8], [11.03, 56.4, 2.4], [11.9, 53.7, 2.4], [12.26, 57.0, 3.3], [12.9, 56.0, 1.8], [13.4, 54.9, 2.2], [13.79, 49.3, 1.9]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
  { id: "bootes", name: "Boötes the ploughman, and Arcturus", stars: [[14.26, 19.2, -0.05], [14.75, 27.1, 2.4], [13.91, 18.4, 2.7], [14.53, 38.3, 3.0], [15.03, 40.4, 3.5], [15.26, 33.3, 3.5]], lines: [[0, 1], [1, 5], [5, 4], [4, 3], [3, 0], [0, 2]] },
  { id: "crown", name: "Ariadne's crown", stars: [[15.46, 29.1, 3.7], [15.55, 31.4, 4.1], [15.58, 26.7, 2.2], [15.71, 26.3, 3.8], [15.83, 26.1, 4.6], [15.96, 26.9, 4.1]], lines: [[1, 0], [0, 2], [2, 3], [3, 4], [4, 5]] },
  { id: "scorpion", name: "the Scorpion that killed Orion", stars: [[16.09, -19.8, 2.6], [16.01, -22.6, 2.3], [15.98, -26.1, 2.9], [16.49, -26.4, 1.0], [16.6, -28.2, 2.8], [16.84, -34.3, 2.3], [16.87, -38.0, 3.0], [16.9, -42.4, 3.6], [17.2, -43.2, 3.3], [17.62, -43.0, 1.9], [17.71, -39.0, 2.4], [17.56, -37.1, 1.6]], lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]] },
  { id: "lyre", name: "the Lyre of Orpheus", stars: [[18.62, 38.8, 0.0], [18.75, 37.6, 4.3], [18.83, 33.4, 3.5], [18.98, 32.7, 3.3], [18.91, 36.9, 4.3]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] },
  { id: "swan", name: "the Swan", stars: [[20.69, 45.3, 1.25], [20.37, 40.3, 2.2], [19.51, 28.0, 3.1], [20.77, 34.0, 2.5], [19.75, 45.1, 2.9]], lines: [[0, 1], [1, 2], [4, 1], [1, 3]] },
  { id: "eagle", name: "the Eagle of Zeus", stars: [[19.85, 8.9, 0.8], [19.77, 10.6, 2.7], [19.92, 6.4, 3.7], [19.09, 13.9, 3.0], [19.1, -4.9, 3.4]], lines: [[1, 0], [0, 2], [0, 3], [0, 4]] },
  { id: "lion", name: "the Lion", stars: [[10.14, 12.0, 1.4], [10.12, 16.8, 3.5], [10.33, 19.8, 2.0], [10.28, 23.4, 3.4], [9.88, 26.0, 3.9], [9.76, 23.8, 3.0], [11.24, 20.5, 2.6], [11.82, 14.6, 2.1], [11.24, 15.4, 3.3]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0], [6, 8]] },
  { id: "pegasus", name: "the winged horse", stars: [[23.08, 15.2, 2.5], [23.06, 28.1, 2.4], [0.22, 15.2, 2.8], [0.14, 29.1, 2.1], [1.16, 35.6, 2.1], [2.07, 42.3, 2.1]], lines: [[0, 1], [1, 3], [3, 2], [2, 0], [3, 4], [4, 5]] },
  { id: "perseus", name: "Perseus, with the Gorgon's head", stars: [[3.41, 49.9, 1.8], [3.14, 41.0, 2.1], [3.72, 47.8, 3.0], [3.08, 53.5, 2.9]], lines: [[0, 1], [0, 2], [0, 3]] },
  { id: "cassiopeia", name: "Cassiopeia on her throne", stars: [[0.15, 59.1, 2.3], [0.68, 56.5, 2.2], [0.95, 60.7, 2.2], [1.43, 60.2, 2.7], [1.91, 63.7, 3.4]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { id: "twins", name: "the Twins, Castor and Polydeuces", stars: [[7.58, 31.9, 1.6], [7.76, 28.0, 1.1]], lines: [[0, 1]] },
  { id: "lone", name: "", stars: [[7.66, 5.2, 0.4], [5.28, 46.0, 0.1], [13.42, -11.2, 1.0], [2.53, 89.3, 2.0]], lines: [] },
];

const LAT = 38 * Math.PI / 180;
const rad = (d: number) => (d * Math.PI) / 180;
/** Altitude and azimuth (degrees; azimuth from north through east) of a star at this sidereal time (hours). */
function altAz(ra: number, dec: number, lst: number): [number, number] {
  const H = rad((lst - ra) * 15), d = rad(dec);
  const sa = Math.sin(d) * Math.sin(LAT) + Math.cos(d) * Math.cos(LAT) * Math.cos(H), alt = Math.asin(sa);
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.sin(LAT) * Math.cos(H));
  return [(alt * 180) / Math.PI, (((az * 180) / Math.PI) + 360) % 360];
}

/** Days since the autumn equinox for a game date: Hekatombaion 1 falls about the middle of July. */
export function equinoxDays(month: number, day: number): number {
  let d = day - 1; for (let i = 0; i < month; i++) d += MONTHS[i].days;
  const year = MONTHS.reduce((n, m) => n + m.days, 0);
  return (((d / year) * 365.25 - 68) % 365.25 + 365.25) % 365.25;
}

/** What Hesiod would have you mark at this time of year, by days since the equinox (or ""). */
export function hesiodSign(eq: number): string {
  const doy = (eq + 264) % 365.25; // days since the first of January
  if (doy >= 128 && doy <= 146) return "Before dawn the Pleiades were rising out of the east: when they rise, Hesiod says, begin the harvest.";
  if (doy >= 302 && doy <= 322) return "At dawn the Pleiades were setting in the west: when they set, Hesiod says, it is time to plough.";
  if (doy >= 198 && doy <= 222) return "The Dog Star rose before the sun: the parching days, when the goats are fattest and men weakest.";
  if (doy >= 50 && doy <= 70) return "Arcturus rose out of the sea at dusk, sixty days past the turning of the winter: prune the vines before the swallow comes.";
  if (doy >= 250 && doy <= 268) return "Orion and the Dog Star stood high at dawn, and Arcturus rose rosy-fingered: Hesiod says, cut the grapes and bring them home.";
  if (doy >= 345 || doy <= 8) return "The nights are at their longest, and Orion strides all night across the south.";
  return "";
}

/**
 * Draw the night into a texture (key "nightsky") the size of the screen; returns the names of the constellations best
 * placed, and where to label them.
 */
export function drawNightSky(scene: Phaser.Scene, W: number, H: number, o: { month: number; day: number; moonDay: number; cloud: number; seed: number; hours?: number; wind?: number }) {
  // (Dec 30, George: the stars moving slowly east to west) Drawn again and again as the night turns: o.hours past midnight.
  const old = scene.textures.exists("nightsky") ? (scene.textures.get("nightsky") as Phaser.Textures.CanvasTexture) : null;
  const tex = old && old.width === W && old.height === H ? old : (old && scene.textures.remove("nightsky"), scene.textures.createCanvas("nightsky", W, H)!), c = tex.getContext();
  c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
  const hrs = o.hours ?? 0;
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const eq = equinoxDays(o.month, o.day) - 0.5, lst = ((eq / 365.25) * 24 + hrs + 24) % 24; // (the midnight before this dawn, and on)
  const HZ = H - 70;
  const at = (alt: number, az: number): [number, number] => [W / 2 + ((az - 180) / 180) * (W / 2), HZ - (alt / 90) * (HZ - 8)];
  // The sky, in bands: black overhead to a deep blue at the horizon.
  for (let y = 0; y < HZ; y += 4) { const k = y / HZ; px(0, y, W, 4, `rgb(${Math.round(6 + 14 * k)},${Math.round(10 + 22 * k)},${Math.round(24 + 34 * k)})`); }
  let s = (o.seed >>> 0) || 1; const rnd = () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0; return s / 4294967296; };
  // The Milky Way: a haze of faint points along the galactic equator.
  const gpRA = rad(192.86), gpD = rad(27.13), lcp = rad(122.93);
  for (let i = 0; i < 2600; i++) {
    const l = rnd() * Math.PI * 2, b = rad((rnd() + rnd() + rnd() - 1.5) * 9);
    const sd = Math.sin(gpD) * Math.sin(b) + Math.cos(gpD) * Math.cos(b) * Math.cos(lcp - l);
    const ra = gpRA + Math.atan2(Math.cos(b) * Math.sin(lcp - l), Math.cos(gpD) * Math.sin(b) - Math.sin(gpD) * Math.cos(b) * Math.cos(lcp - l));
    const [alt, az] = altAz((((ra * 180) / Math.PI / 15) + 24) % 24, (Math.asin(sd) * 180) / Math.PI, lst);
    if (alt < 1) continue; const [x, y] = at(alt, az); px(x, y, 1, 1, `rgba(190,200,230,${0.12 + rnd() * 0.18})`);
  }
  // Faint stars everywhere, fixed on the sky (the same each year), turning with it.
  for (let i = 0; i < 520; i++) {
    const ra = rnd() * 24, dec = (Math.asin(rnd() * 2 - 1) * 180) / Math.PI, m = 3.5 + rnd() * 2.5;
    const [alt, az] = altAz(ra, dec, lst); if (alt < 1) continue;
    const [x, y] = at(alt, az); px(x, y, 1, 1, `rgba(230,234,250,${Math.max(0.15, 1 - (m - 3) / 3.2)})`);
  }
  // The constellations: faint lines, then their stars, brighter and bigger by magnitude.
  const placed: { name: string; x: number; y: number; alt: number }[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); if (n > W / 3) return; for (let i = 0; i <= n; i += 2) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 1, 1, "rgba(140,160,210,0.28)"); };
  for (const k of C) {
    // (Right ascension wraps at 24 hours: the winged horse straddles it. Average it round the circle.)
    const sx = k.stars.reduce((a, st) => a + Math.cos(rad(st[0] * 15)), 0), sy = k.stars.reduce((a, st) => a + Math.sin(rad(st[0] * 15)), 0);
    const cen = [(((Math.atan2(sy, sx) * 180) / Math.PI / 15) + 24) % 24, k.stars.reduce((a, st) => a + st[1], 0) / k.stars.length];
    const dRA = (ra: number) => ((ra - cen[0] + 36) % 24) - 12;
    const pts = k.stars.map(([ra, dec]) => { const sp = k.spread ?? 1; return altAz(cen[0] + dRA(ra) * sp, cen[1] + (dec - cen[1]) * sp, lst); });
    const xy = pts.map(([alt, az]) => at(alt, az));
    for (const [a, b] of k.lines) if (pts[a][0] > 0 && pts[b][0] > 0) line(xy[a][0], xy[a][1], xy[b][0], xy[b][1]);
    k.stars.forEach(([, , m], i) => {
      if (pts[i][0] < 0) return; const [x, y] = xy[i];
      if (m < 0.6) { px(x - 1, y, 3, 1, "#fff8e8"); px(x, y - 1, 1, 3, "#fff8e8"); px(x - 1, y - 1, 3, 3, "rgba(255,248,232,0.35)"); }
      else if (m < 2) { px(x, y, 2, 2, "#f0f2ff"); }
      else px(x, y, 1, 1, m < 3.2 ? "#e0e6ff" : "rgba(220,226,255,0.7)");
    });
    const [ca, cz] = altAz(cen[0], cen[1], lst);
    if (k.name && ca > 12) { const [x, y] = at(ca, cz); placed.push({ name: k.name, x, y: y - 14, alt: ca }); }
  }
  // The moon, in her phase (day 1 new, 15 full), on the ecliptic opposite the sun when full.
  const age = ((o.moonDay - 1) % 29.5 + 29.5) % 29.5, phase = age / 29.5, sunRA = ((eq / 365.25) * 24 + 12) % 24, moonRA = (sunRA + phase * 24) % 24;
  const moonDec = 23.4 * Math.sin(rad(moonRA * 15)), [ma, mz] = altAz(moonRA, moonDec, lst);
  if (ma > 3 && age > 1.5 && age < 28) {
    const [mx, my] = at(ma, mz), R = 11, lit = Math.cos(phase * Math.PI * 2); // 1 new … −1 full
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      if (x * x + y * y > R * R) continue;
      const half = Math.sqrt(R * R - y * y), edge = half * lit, waxing = phase < 0.5;
      const on = waxing ? x > edge : x < -edge;
      px(mx + x, my + y, 1, 1, on ? ((x + y) % 5 === 0 ? "#d8d4c4" : "#f4f0dc") : "rgba(60,64,80,0.55)");
    }
    for (let y = -R - 6; y <= R + 6; y += 3) for (let x = -R - 6; x <= R + 6; x += 3) { const d = Math.hypot(x, y); if (d > R && d < R + 7 && phase > 0.25 && phase < 0.75) px(mx + x, my + y, 1, 1, "rgba(230,230,210,0.12)"); }
  }
  // Cloud, if the night was overcast: soft grey banks, hiding what's behind them.
  if (o.cloud > 0) {
    // (Dec 31, George) The clouds keep their own seed (the stars' draws vary as the sky turns, which made them jump), and all
    // drift one way at the speed of the day's wind: a few pixels an hour on a still night, a steady scud on a windy one.
    let cs = ((o.seed ^ Math.imul(o.month * 31 + o.day, 0x9e3779b1)) >>> 0) || 7;
    const crnd = () => { cs = (Math.imul(cs ^ (cs >>> 15), 2246822507) + 0x6d2b79f5) >>> 0; return cs / 4294967296; };
    const dir = crnd() < 0.5 ? -1 : 1, speed = 12 + (o.wind ?? 0.25) * 110, span = W + 400; // (px per sky-hour; the sky turns an hour every 15 s)
    const n = Math.round(10 + o.cloud * 30);
    for (let i = 0; i < n; i++) { const x0 = crnd() * span, cy = crnd() * HZ * 0.95, w = 60 + crnd() * 180, h = 14 + crnd() * 26, sp = speed * (0.85 + crnd() * 0.3);
      const cx = ((((x0 + dir * hrs * sp) % span) + span) % span) - 200;
      for (let y = 0; y < h; y += 2) { const ww = w * Math.sqrt(1 - Math.pow((y - h / 2) / (h / 2), 2)); px(cx - ww / 2, cy + y, ww, 2, `rgba(${30 + o.cloud * 20},${34 + o.cloud * 20},${44 + o.cloud * 18},${0.55 + o.cloud * 0.35})`); } }
  }
  // The mountains along the horizon, black against the sky; a far light or two of a shepherd's fire.
  for (let x = 0; x < W; x += 2) { const h = 20 + Math.sin(x * 0.011 + o.seed) * 14 + Math.sin(x * 0.037) * 8 + Math.sin(x * 0.09) * 3; px(x, HZ - h + 20, 2, H - HZ + h, "#05070c"); }
  px(W * 0.18, HZ + 18, 2, 1, "rgba(240,170,80,0.9)"); px(W * 0.71, HZ + 24, 1, 1, "rgba(240,170,80,0.7)");
  tex.refresh();
  placed.sort((a, b) => b.alt - a.alt);
  return { key: "nightsky", labels: o.cloud > 0.6 ? [] : placed.slice(0, 4), placed, seen: placed.map((p) => p.name.split(",")[0]), sign: hesiodSign(eq + 0.5) };
}
