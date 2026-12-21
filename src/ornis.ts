// Birds in flight (Dec 17, George): flocks that go up or go by in many subtly different ways, for the player's own
// ornithomancy. The manners mean nothing the game will say; only the rarest stir the heart a little (Pathos), and the
// book keeps a page of those you've seen. Some are common, some seasonal, a few seldom seen at all.

export type BirdLook = "dark" | "pale" | "crane";
export interface Flight {
  id: string; name: string; weight: number;
  /** Whether it may happen now (season, hour, land). */
  when?: (c: FlightCtx) => boolean;
  look: (c: FlightCtx) => BirdLook; count: [number, number]; secs: [number, number];
  /** Rises from the ground near you (vs passing over). */
  rises?: boolean;
  /** What you see (dir: where they go; side: "right"/"left" of you, from where they came). */
  say: (w: FlightWords) => string;
  /** The book's one line about it. */
  note: string;
}
export interface FlightCtx { season: string; hour: number; daylight: number; coast: boolean; village: boolean }
export interface FlightWords { bird: string; birds: string; to: string; from: string; side: string; other: string; n: number }

const dusk = (c: FlightCtx) => c.hour > c.daylight - 1.6 && c.hour < c.daylight + 0.3;
const small = (c: FlightCtx): BirdLook => (c.coast || c.village) && Math.random() < 0.5 ? "pale" : "dark";

export const FLIGHTS: Flight[] = [
  { id: "scatter", name: "The scattering", weight: 20, look: small, count: [7, 14], secs: [5, 7], rises: true, note: "They burst up every way at once, then find each other again and go off together.",
    say: (w) => `A flock of ${w.birds} bursts up from the grass, every way at once, then finds itself again and goes off ${w.to}.` },
  { id: "skim", name: "The low skim", weight: 14, look: small, count: [5, 10], secs: [4, 6], rises: true, note: "Low over the ground and quick, never rising, gone like thrown gravel.",
    say: (w) => `${cap(w.birds)} go up from your feet and skim away ${w.to}, low over the ground, never rising.` },
  { id: "file", name: "The long file", weight: 10, look: small, count: [8, 14], secs: [7, 9], note: "One behind another in a long string, each keeping its place.",
    say: (w) => `A long file of ${w.birds} passes ${w.to}, one behind another, each keeping its place.` },
  { id: "right", name: "High, from the right", weight: 8, look: small, count: [6, 11], secs: [5, 7], note: "High and straight across the sky, coming from your right hand.",
    say: (w) => `High up, a flock of ${w.birds} comes from your right hand and crosses the sky straight to your left.` },
  { id: "left", name: "High, from the left", weight: 8, look: small, count: [6, 11], secs: [5, 7], note: "High and straight across the sky, coming from your left hand.",
    say: (w) => `High up, a flock of ${w.birds} comes from your left hand and crosses straight over to your right.` },
  { id: "spiral", name: "The rising spiral", weight: 6, look: small, count: [8, 14], secs: [7, 9], rises: true, note: "They go up turning, twice round, higher each time, before they choose a way.",
    say: (w) => `${cap(w.birds)} go up turning in a spiral, twice round and higher each time, and then away ${w.to}.` },
  { id: "cranes", name: "Cranes in a wedge", weight: 6, look: () => "crane", count: [9, 15], secs: [10, 13], when: (c) => c.season === "Autumn" || c.season === "Spring",
    note: "Cranes, high, in a long wedge, calling. In autumn their voice is the sign for ploughing.",
    say: (w) => `Far up, cranes in a long wedge, calling as they go ${w.to}.${w.to.includes("south") ? " The crane's cry from the clouds: the season for ploughing." : ""}` },
  { id: "wheel", name: "The wheel and return", weight: 4, look: small, count: [7, 12], secs: [8, 10], note: "They go out, turn together, pass back over you, and leave the other way.",
    say: (w) => `A flock of ${w.birds} flies out ${w.from}, turns all together, comes back over your head and leaves ${w.to}.` },
  { id: "split", name: "The parting", weight: 4, look: small, count: [8, 14], secs: [5, 7], note: "The flock divides around you as though you were a rock in a stream, and joins again beyond.",
    say: (w) => `A flock of ${w.birds} comes at you, parts around you like water round a stone, and joins again beyond, going ${w.to}.` },
  { id: "pairs", name: "Two by two", weight: 3, look: small, count: [6, 10], secs: [6, 8], rises: true, note: "They rise in pairs, one pair after another, all going the same way.",
    say: (w) => `${cap(w.birds)} rise two by two, one pair after another, and all go off ${w.to}.` },
  { id: "laggard", name: "The one left behind", weight: 3, look: small, count: [6, 10], secs: [7, 9], rises: true, note: "The flock goes; one stays behind a moment, circling, then hurries after.",
    say: (w) => `A flock of ${w.birds} goes up and off ${w.to}; one stays behind a moment, circling over the place, then hurries after the rest.` },
  { id: "zigzag", name: "The tumbling", weight: 1.5, look: small, count: [7, 12], secs: [6, 8], note: "Jinking this way and that all together, as if something hunted them that you can't see.",
    say: (w) => `A flock of ${w.birds} tumbles past ${w.to}, jinking this way and that all together, as if something you can't see were after them.` },
  { id: "crossing", name: "Two flocks crossing", weight: 0.8, look: small, count: [10, 16], secs: [6, 8], note: "Two flocks from two quarters cross over you, and neither turns aside.",
    say: (w) => `Two flocks come from two quarters, ${w.from} and ${w.other}, and cross over your head; neither turns aside.` },
  { id: "murmur", name: "The murmuration", weight: 1, look: () => "dark", count: [40, 60], secs: [14, 17], when: (c) => dusk(c) && (c.season === "Autumn" || c.season === "Winter"),
    note: "At dusk, a cloud of starlings that pours and folds on itself like smoke, a thousand birds moving as one thing.",
    say: () => "In the dusk a cloud of starlings comes over, pouring and folding on itself like smoke, a thousand birds moving as one thing, and settles somewhere out of sight." },
  { id: "thrice", name: "Thrice round", weight: 0.3, look: small, count: [7, 11], secs: [11, 13], note: "A flock circles over you, three times round, close, before it goes.",
    say: (w) => `A flock of ${w.birds} circles over you: once, twice, three times round, close enough to hear their wings, and then goes ${w.to}.` },
];
export const RARE_FLIGHT = 1; // (a weight this low or lower: a little Pathos to see it)
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
export const BIRD_WORDS: Record<BirdLook, [string, string]> = { dark: ["finch", "finches"], pale: ["dove", "doves"], crane: ["crane", "cranes"] };
/** Pick a flight that may happen now, by weight. */
export function pickFlight(c: FlightCtx, r: () => number): Flight {
  const ok = FLIGHTS.filter((f) => !f.when || f.when(c)), total = ok.reduce((n, f) => n + f.weight, 0);
  let x = r() * total; for (const f of ok) { if ((x -= f.weight) <= 0) return f; } return ok[0];
}

/** Where each bird is at t in [0, 1], for a flight across the view. P: you; S: where they rise from (or the entry
 *  point); E: where they leave; i of n; R: right of your facing (unit); r: this bird's own random numbers. */
export type Pt = [number, number];
export function flightPath(id: string, t: number, i: number, n: number, P: Pt, S: Pt, E: Pt, R: Pt, rr: number[]): Pt {
  const lerp = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const ease = (u: number) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
  const dir = norm([E[0] - S[0], E[1] - S[1]]), perp: Pt = [-dir[1], dir[0]];
  const off = (a: number, b: number): Pt => [dir[0] * a + perp[0] * b, dir[1] * a + perp[1] * b];
  const j = (k: number) => (rr[k] - 0.5) * 2;
  switch (id) {
    case "scatter": {
      const ang = rr[0] * Math.PI * 2, burst: Pt = [S[0] + Math.cos(ang) * (40 + rr[1] * 30), S[1] + Math.sin(ang) * (30 + rr[1] * 22) - 20];
      if (t < 0.3) return lerp(S, burst, ease(t / 0.3));
      const mid: Pt = [S[0] + dir[0] * 60 + j(2) * 14, S[1] + dir[1] * 60 - 30 + j(3) * 10];
      if (t < 0.55) return lerp(burst, mid, ease((t - 0.3) / 0.25));
      return add(lerp(mid, E, (t - 0.55) / 0.45), off(0, j(4) * 10));
    }
    case "skim": { const p = lerp(S, E, t), o = off(j(0) * 10, j(1) * 14 + Math.sin(t * 20 + rr[2] * 6) * 2); return [p[0] + o[0], p[1] + o[1] - 4]; }
    case "file": { const u = t * 1.35 - (i / n) * 0.35; const p = lerp(S, E, u), w = Math.sin(u * 5) * 18; return add(p, off(0, w)); }
    case "right": case "left": { const u = t, p = lerp(S, E, u); return add(p, off(j(0) * 16, j(1) * 12)); }
    case "spiral": {
      const C: Pt = [S[0], S[1] - 30]; if (t < 0.65) { const a = t / 0.65 * Math.PI * 4 + (i / n) * Math.PI * 2 * 0.15, rad = 18 + t * 80; return [C[0] + Math.cos(a) * rad, C[1] - t * 40 + Math.sin(a) * rad * 0.6]; }
      const a0 = Math.PI * 4 + (i / n) * Math.PI * 0.3, rad0 = 18 + 0.65 * 80, from: Pt = [C[0] + Math.cos(a0) * rad0, C[1] - 26 + Math.sin(a0) * rad0 * 0.6];
      return add(lerp(from, E, ease((t - 0.65) / 0.35)), off(0, j(0) * 10));
    }
    case "cranes": { const p = lerp(S, E, t), k = i === 0 ? 0 : Math.ceil(i / 2), side = i % 2 ? 1 : -1; return add(p, off(-k * 11, side * k * 8 + Math.sin(t * 9 + i) * 1)); }
    case "wheel": {
      const out: Pt = [P[0] - dir[0] * 140, P[1] - dir[1] * 100];
      if (t < 0.35) return add(lerp(S, out, ease(t / 0.35)), off(j(0) * 10, j(1) * 12));
      if (t < 0.5) { const a = (t - 0.35) / 0.15 * Math.PI; return add(out, off(-Math.sin(a) * 30 + j(0) * 10, Math.cos(a) * 40 * (rr[2] < 0.5 ? 1 : 1) + j(1) * 12)); }
      return add(lerp([out[0], out[1] - 0], E, (t - 0.5) / 0.5), off(j(0) * 10, -40 + j(1) * 12 + 40 * ((t - 0.5) / 0.5)));
    }
    case "split": { const p = lerp(S, E, t), d = Math.hypot(p[0] - P[0], p[1] - P[1]), side = i % 2 ? 1 : -1, bulge = Math.max(0, 1 - d / 110) * 46; return add(p, off(j(0) * 10, side * (8 + bulge) + j(1) * 6)); }
    case "pairs": { const pair = Math.floor(i / 2), u = t * 1.4 - (pair / Math.ceil(n / 2)) * 0.4; if (u < 0) return [S[0] + (i % 2 ? 6 : -6) + pair * 3, S[1]]; return add(lerp(S, E, ease(Math.min(1, u))), off(0, (i % 2 ? 5 : -5))); }
    case "laggard": {
      if (i === 0) { if (t < 0.55) { const a = t * 14; return [S[0] + Math.cos(a) * 18, S[1] - 18 + Math.sin(a) * 9]; } return lerp([S[0] + Math.cos(0.55 * 14) * 18, S[1] - 18 + Math.sin(0.55 * 14) * 9], E, ease((t - 0.55) / 0.45)); }
      return add(lerp(S, E, ease(Math.min(1, t * 1.6))), off(j(0) * 12, j(1) * 14));
    }
    case "zigzag": { const p = lerp(S, E, t), z = Math.asin(Math.sin(t * Math.PI * 7)) / (Math.PI / 2); return add(p, off(j(0) * 10, z * 46 + j(1) * 8)); }
    case "crossing": {
      if (i % 2 === 0) return add(lerp(S, E, t), off(j(0) * 12, j(1) * 12));
      const S2: Pt = [P[0] + perp[0] * 260 - dir[0] * 30, P[1] + perp[1] * 200], E2: Pt = [P[0] - perp[0] * 260 + dir[0] * 30, P[1] - perp[1] * 200];
      return add(lerp(S2, E2, t), [j(0) * 12, j(1) * 12]);
    }
    case "murmur": {
      const c = lerp(S, E, t), a = t * 9 + rr[0] * 6.28, b = t * 13 + rr[1] * 6.28;
      const spread = 30 + 24 * Math.sin(t * 7 + rr[2]);
      return [c[0] + Math.sin(a) * spread * (0.6 + rr[3] * 0.6) + Math.sin(b * 0.7) * 14, c[1] - 40 + Math.cos(a * 0.8) * spread * 0.5 * (0.6 + rr[4] * 0.6) + Math.cos(b) * 8];
    }
    case "thrice": {
      const C: Pt = [P[0], P[1] - 26];
      if (t < 0.82) { const a = (t / 0.82) * Math.PI * 6 - (i / n) * 0.9, rad = 52 + j(0) * 6; return [C[0] + Math.cos(a) * rad, C[1] + Math.sin(a) * rad * 0.55]; }
      const a0 = Math.PI * 6 - (i / n) * 0.9, from: Pt = [C[0] + Math.cos(a0) * 52, C[1] + Math.sin(a0) * 28];
      return lerp(from, E, ease((t - 0.82) / 0.18));
    }
  }
  return lerp(S, E, t);
}
function norm(v: Pt): Pt { const d = Math.hypot(v[0], v[1]) || 1; return [v[0] / d, v[1] / d]; }
function add(a: Pt, b: Pt): Pt { return [a[0] + b[0], a[1] + b[1]]; }
