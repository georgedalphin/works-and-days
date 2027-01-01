/**
 * Sound: everything synthesized in the browser, no recordings.
 *
 * The soundscape follows the place, season, hour and weather: wind, birdsong, cicadas in the summer heat,
 * crickets and frogs at night, rain, waves on the shore, drips in caves, the smithy's hammer, the hearth fire.
 * The music is a plucked lyre in an old mode, sparse and unhurried; when something turns on you,
 * a frame drum, a lyre ostinato and a reedy aulos come in, and fade again when the danger passes.
 *
 * M mutes everything; N turns the music alone off and on.
 */
import { SETTINGS } from "./settings";

export interface SoundState {
  scene: string; // Farm, Wild, Village, House, Cave, Title…
  terrain: number;
  season: string;
  day: boolean;
  dusk: boolean;
  weather: string;
  danger: boolean;
  /** A festival in the village today: music in the square. */
  festival?: boolean;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
/** E Phrygian (the ancients' Dorian): E F G A B C D, around E3–E5, as frequencies. */
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
const CALM = [52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71]; // E3 … B4
const TENSE = [40, 41, 43, 44, 47, 48, 50, 52]; // E2 … E3, with the sharp-edged Ab and the half step to F

/** How much the creatures' bus lifts their calls (measured: a deer's bark peaks ~0.1, the wind and cicadas ~0.02, a lyre note ~0.22). */
const CRITTER_GAIN = 6;
export class SoundScape {
  ctx?: BaseAudioContext;
  master?: GainNode; music?: GainNode; amb?: GainNode; fx?: GainNode; danger?: GainNode; verb?: DelayNode;
  /** The settings' volume for each kind of sound (between its buses and the master). */
  vol: { music?: GainNode; amb?: GainNode; fx?: GainNode } = {};
  noise?: AudioBuffer;
  layers: Record<string, GainNode> = {};
  muted = false; musicOn = true;
  timers: Record<string, number> = { bird: 2, cricket: 0, frog: 3, drip: 1, clink: 4, crackle: 0, phrase: 3 };
  beat = 0; nextBeat = 0; dangerLevel = 0; lastDanger = -99;
  st?: SoundState;

  /** Browsers only allow sound after the player does something: call this on the first key or click. */
  start(given?: BaseAudioContext) {
    if (this.ctx && !given) { if (this.ctx.state === "suspended") (this.ctx as AudioContext).resume?.(); return; }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC && !given) return;
    const ctx = (this.ctx = given ?? new AC());
    this.master = ctx.createGain(); this.master.gain.value = this.masterLevel(); this.master.connect(ctx.destination);
    // A simple echo stands in for a room, a valley, a cave.
    this.verb = ctx.createDelay(1); this.verb.delayTime.value = 0.23;
    const fb = ctx.createGain(); fb.gain.value = 0.28; const vlp = ctx.createBiquadFilter(); vlp.type = "lowpass"; vlp.frequency.value = 2200;
    this.verb.connect(vlp); vlp.connect(fb); fb.connect(this.verb); vlp.connect(this.master);
    // Each kind of sound passes through its own volume (from the settings) and its share of the echo.
    for (const k of ["music", "amb", "fx"] as const) { const v = (this.vol[k] = ctx.createGain()); v.connect(this.master); const s = ctx.createGain(); s.gain.value = 0.22; v.connect(s); s.connect(this.verb); }
    this.applyVolumes();
    this.music = this.bus(0.9, "music"); this.amb = this.bus(0.5, "amb"); this.fx = this.bus(0.6, "fx");
    this.danger = ctx.createGain(); this.danger.gain.value = 0; this.danger.connect(this.music);
    // A shared buffer of noise for wind, rain, waves, insects and drums.
    const len = ctx.sampleRate * 2, buf = (this.noise = ctx.createBuffer(1, len, ctx.sampleRate)), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.makeLayers();
  }

  bus(level: number, kind: "music" | "amb" | "fx" = "fx") { const g = this.ctx!.createGain(); g.gain.value = level; g.connect(this.vol[kind] ?? this.master!); return g; }
  /** The master level: nothing when muted, else the settings' master volume. */
  masterLevel() { return this.muted ? 0 : SETTINGS.master / 10; }
  /** Bring every volume into line with the settings (called when they change). */
  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, curve = (n: number) => Math.pow(n / 10, 1.6); // ears hear loudness on a curve
    this.master?.gain.setTargetAtTime(this.masterLevel(), t, 0.05);
    this.vol.music?.gain.setTargetAtTime(curve(SETTINGS.music) / curve(8), t, 0.05);
    this.vol.amb?.gain.setTargetAtTime(curve(SETTINGS.ambience) / curve(8), t, 0.05);
    this.vol.fx?.gain.setTargetAtTime(curve(SETTINGS.effects) / curve(8), t, 0.05);
  }
  toggleMute() { this.muted = !this.muted; if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.masterLevel(), this.ctx.currentTime, 0.1); return this.muted; }
  toggleMusic() { this.musicOn = !this.musicOn; if (this.music && this.ctx) this.music.gain.setTargetAtTime(this.musicOn ? 0.9 : 0, this.ctx.currentTime, 0.3); return this.musicOn; }

  /** Continuous beds of sound: noise shaped into wind, rain, waves and cicadas, faded in and out as needed. */
  makeLayers() {
    const ctx = this.ctx!;
    const bed = (name: string, type: BiquadFilterType, freq: number, q: number, lfoRate = 0, lfoDepth = 0, amRate = 0) => {
      const src = ctx.createBufferSource(); src.buffer = this.noise!; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); g.gain.value = 0;
      src.connect(f);
      let out: AudioNode = f;
      if (amRate) { // insects: a fast flutter of amplitude
        const am = ctx.createGain(); am.gain.value = 0.5; const o = ctx.createOscillator(); o.frequency.value = amRate; const og = ctx.createGain(); og.gain.value = 0.5; o.connect(og); og.connect(am.gain); o.start(); f.connect(am); out = am;
      }
      if (lfoRate) { const o = ctx.createOscillator(); o.frequency.value = lfoRate; const og = ctx.createGain(); og.gain.value = lfoDepth; o.connect(og); og.connect(f.frequency); o.start(); }
      out.connect(g); g.connect(this.amb!); src.start();
      this.layers[name] = g;
    };
    bed("wind", "bandpass", 420, 0.7, 0.07, 260);
    bed("rain", "highpass", 1800, 0.4);
    bed("waves", "lowpass", 520, 0.6, 0.09, 380);
    bed("cicada", "bandpass", 5600, 9, 0.17, 400, 31);
    bed("cave", "lowpass", 160, 0.8, 0.05, 60);
  }

  fade(name: string, level: number) { const g = this.layers[name]; if (g && this.ctx) g.gain.setTargetAtTime(level, this.ctx.currentTime, 1.2); }

  // ------------------------------------------------------------------ voices
  /** A plucked lyre string: a quick bright attack and a long fall, a touch of the octave. */
  pluck(freq: number, when: number, vol = 0.18, dest?: AudioNode, len = 2.2) {
    const ctx = this.ctx!, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(3200, when); lp.frequency.exponentialRampToValueAtTime(700, when + len * 0.6);
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(vol, when + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    for (const [mult, type, lvl] of [[1, "triangle", 1], [2, "sine", 0.35], [3, "sine", 0.12]] as [number, OscillatorType, number][]) {
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = freq * mult * (1 + rand(-0.002, 0.002)); og.gain.value = lvl;
      o.connect(og); og.connect(lp); o.start(when); o.stop(when + len + 0.05);
    }
    lp.connect(g); g.connect(dest ?? this.music!);
  }
  /** The aulos: a reedy double pipe, with breath and a slow vibrato. */
  aulos(freq: number, when: number, dur: number, vol = 0.07) {
    const ctx = this.ctx!, o = ctx.createOscillator(), o2 = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o2.type = "square"; o.frequency.value = freq; o2.frequency.value = freq * 1.003;
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2; vg.gain.value = freq * 0.012; vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    bp.type = "bandpass"; bp.frequency.value = freq * 2.4; bp.Q.value = 1.4;
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.08); g.gain.setValueAtTime(vol, when + dur - 0.12); g.gain.linearRampToValueAtTime(0.0001, when + dur);
    o.connect(bp); o2.connect(bp); bp.connect(g); g.connect(this.danger!);
    for (const x of [o, o2, vib]) { x.start(when); x.stop(when + dur + 0.05); }
  }
  /**
   * One note of music the player makes, or hears: a hummed voice (two vowel resonances and a little vibrato),
   * the lyre, the reed pipes, the aulos; a bird's whistle or a nymph's high singing.
   */
  note(freq: number, sound: "voice" | "lyre" | "syrinx" | "aulos" | "bird" | "nymph", dur = 0.62, vol = 1) {
    this.start(); const ctx = this.ctx; if (!ctx || !this.fx) return;
    const t = ctx.currentTime + 0.01, dest = this.fx;
    if (sound === "lyre") { this.pluck(freq, t, 0.22 * vol, dest, 2.4); return; }
    const g = ctx.createGain(); g.connect(dest);
    const env = (a: number, peak: number, rel: number) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, dur - rel)); g.gain.linearRampToValueAtTime(0.0001, t + dur); };
    const osc = (type: OscillatorType, f: number, to: AudioNode, lvl = 1) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f; og.gain.value = lvl; o.connect(og); og.connect(to); o.start(t); o.stop(t + dur + 0.05); return o; };
    const vibrato = (os: OscillatorNode[], rate: number, depth: number) => { const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = rate; vg.gain.value = depth; v.connect(vg); for (const o of os) vg.connect(o.frequency); v.start(t + 0.12); v.stop(t + dur + 0.05); };
    if (sound === "voice" || sound === "nymph") {
      // A closed-mouth hum: a soft buzz shaped by two formants ("mm", "oo"); a nymph sings higher, brighter, airier.
      const nymph = sound === "nymph", mix = ctx.createGain(); mix.gain.value = 1;
      const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();
      f1.type = "bandpass"; f1.frequency.value = nymph ? 650 : 420; f1.Q.value = 3; f2.type = "bandpass"; f2.frequency.value = nymph ? 1500 : 950; f2.Q.value = 5;
      lp.type = "lowpass"; lp.frequency.value = nymph ? 3500 : 1600;
      mix.connect(f1); mix.connect(f2); const fo = ctx.createGain(); fo.gain.value = 2.2; f1.connect(fo); f2.connect(fo); fo.connect(lp); lp.connect(g);
      const direct = ctx.createGain(); direct.gain.value = 0.35; mix.connect(direct); direct.connect(lp);
      const os = [osc("triangle", freq, mix), osc("sawtooth", freq, mix, 0.18), osc("sine", freq * 2, mix, 0.12)];
      vibrato(os, nymph ? 6 : 5, freq * (nymph ? 0.012 : 0.008));
      env(nymph ? 0.12 : 0.07, (nymph ? 0.11 : 0.13) * vol, 0.22);
      if (nymph) this.noiseHit(t, freq * 3, dur, 0.012 * vol, dest, "bandpass", 2);
      return;
    }
    if (sound === "syrinx") {
      // Reed pipes: a nearly pure tone with breath around it.
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = freq * 3; lp.connect(g);
      const os = [osc("sine", freq, lp), osc("triangle", freq * 2, lp, 0.08)];
      vibrato(os, 4.5, freq * 0.004);
      env(0.05, 0.16 * vol, 0.18);
      this.noiseHit(t, freq * 2, dur * 0.9, 0.035 * vol, dest, "bandpass", 3);
      return;
    }
    if (sound === "aulos") {
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq * 2.4; bp.Q.value = 1.4; bp.connect(g);
      const os = [osc("sawtooth", freq, bp), osc("square", freq * 1.003, bp, 0.8)];
      vibrato(os, 5.2, freq * 0.01);
      env(0.06, 0.1 * vol, 0.12);
      return;
    }
    // A bird: a quick whistled glide around the note, an octave or two up.
    const o = osc("sine", freq * 2, g); o.frequency.setValueAtTime(freq * 1.9, t); o.frequency.exponentialRampToValueAtTime(freq * 2.15, t + dur * 0.4); o.frequency.exponentialRampToValueAtTime(freq * 2, t + dur);
    env(0.02, 0.08 * vol, dur * 0.5);
  }
  // ---------------------------------------------------------------- the opening theme (the title screen)
  theme?: GainNode; themeUntil = 0;
  /** Reed pipes, scheduled: a nearly pure tone with breath around it and a slow vibrato. */
  pipe(freq: number, when: number, dur: number, vol: number, dest: AudioNode) {
    const ctx = this.ctx!, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = freq * 3; lp.connect(g); g.connect(dest);
    const os = [ctx.createOscillator(), ctx.createOscillator()];
    os[0].type = "sine"; os[0].frequency.value = freq; os[1].type = "triangle"; os[1].frequency.value = freq * 2;
    const og = ctx.createGain(); og.gain.value = 0.08; os[0].connect(lp); os[1].connect(og); og.connect(lp);
    const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 4.5; vg.gain.setValueAtTime(0, when); vg.gain.linearRampToValueAtTime(freq * 0.006, when + Math.min(0.6, dur)); v.connect(vg); for (const o of os) vg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.07); g.gain.setValueAtTime(vol, when + Math.max(0.08, dur - 0.2)); g.gain.linearRampToValueAtTime(0.0001, when + dur);
    for (const o of [...os, v]) { o.start(when); o.stop(when + dur + 0.05); }
    this.noiseHit(when, freq * 2, Math.min(0.25, dur), vol * 0.25, dest, "bandpass", 3); // the breath at the start
  }
  /** A held drone: two soft sines under the music, swelling in and fading. */
  droneNote(freq: number, when: number, dur: number, vol: number, dest: AudioNode) {
    const ctx = this.ctx!, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600; lp.connect(g); g.connect(dest);
    for (const [m, t, l] of [[1, "sine", 1], [1.5, "sine", 0.45], [2, "triangle", 0.12]] as [number, OscillatorType, number][]) {
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = t; o.frequency.value = freq * m * (1 + rand(-0.001, 0.001)); og.gain.value = l; o.connect(og); og.connect(lp); o.start(when); o.stop(when + dur + 0.1);
    }
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + Math.min(3, dur / 3)); g.gain.setValueAtTime(vol, when + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, when + dur);
  }
  /**
   * The opening theme: about twenty-five seconds in the old mode the lyre always plays in (E, with F and C
   * natural: what the ancients called the Dorian). A drone and the wind; a rolled lyre chord; then the reed pipes
   * sing three short phrases over plucked chords, the last falling home; a frame drum, a last chord, and quiet.
   */
  overture() {
    if (!this.ctx || this.ctx.state !== "running" || !this.musicOn) return;
    const ctx = this.ctx, t0 = ctx.currentTime + 0.15, b = 0.78; // seventy-odd beats a minute
    this.stopOverture(true);
    const out = (this.theme = this.bus(0.95, "music"));
    const at = (beat: number) => t0 + beat * b;
    const roll = (notes: number[], beat: number, vol: number, len = 3.2) => notes.forEach((n, i) => this.pluck(midi(n), at(beat) + i * 0.07, vol, out, len));
    // The drone, and the first chord.
    this.droneNote(midi(40), at(0), b * 32, 0.07, out);
    roll([40, 47, 52, 55, 59, 64], 1, 0.16, 4);
    // The tune: [note, beats], three phrases.
    const tune: [number, number][] = [
      [64, 1], [67, 1], [69, 1.5], [67, 0.5], [65, 1], [64, 2], [0, 1],
      [64, 1], [67, 1], [69, 1], [71, 1], [72, 1.5], [71, 0.5], [69, 2], [0, 1],
      [71, 1], [69, 0.5], [67, 0.5], [65, 1], [67, 1], [64, 3.5],
    ];
    let beat = 4;
    for (const [n, d] of tune) { if (n) this.pipe(midi(n + 12), at(beat), d * b * 0.98, 0.075, out); beat += d; }
    const end = beat;
    // The lyre under it: a chord's notes, picked out on each beat (E, then A, C, E; then D, E).
    const chords: [number, number[]][] = [[4, [40, 52, 55, 59]], [8, [45, 52, 57, 60]], [12, [48, 55, 60, 64]], [16, [45, 57, 60, 64]], [20, [50, 57, 62, 65]], [24, [40, 52, 55, 59]]];
    for (const [cb, notes] of chords) for (let k = 0; k < 4; k++) if (cb + k < end) this.pluck(midi(notes[k % notes.length]), at(cb + k), k === 0 ? 0.13 : 0.08, out, 2.4);
    // A frame drum to close, and the last chord ringing out.
    for (const [db, v] of [[end - 2, 0.12], [end - 1, 0.16], [end - 0.5, 0.1]] as [number, number][]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = at(db);
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.25); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.55); this.noiseHit(t, 1500, 0.06, v * 0.25, out);
    }
    roll([40, 47, 52, 59, 64, 71, 76], end, 0.15, 5);
    this.themeUntil = at(end) + 5;
  }
  /** Fade the theme out (leaving the title), or cut it at once. */
  stopOverture(now = false) {
    const th = this.theme; if (!th || !this.ctx) return;
    th.gain.setTargetAtTime(0, this.ctx.currentTime, now ? 0.02 : 0.6);
    setTimeout(() => th.disconnect(), now ? 100 : 3000);
    this.theme = undefined; this.themeUntil = 0;
  }
  get themePlaying() { return !!this.ctx && this.ctx.currentTime < this.themeUntil; }

  /** Quiet the background music while you sing or play. */
  duck(on: boolean) { if (this.music && this.ctx) this.music.gain.setTargetAtTime(this.musicOn ? (on ? 0.25 : 0.9) : 0, this.ctx.currentTime, 0.2); }
  /** A frame drum (tympanon): a low thump that drops in pitch, with a slap of skin. */
  drum(when: number, vol = 0.32, low = true) {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(low ? 110 : 190, when); o.frequency.exponentialRampToValueAtTime(low ? 48 : 90, when + 0.18);
    g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.35);
    o.connect(g); g.connect(this.danger!); o.start(when); o.stop(when + 0.4);
    this.noiseHit(when, low ? 900 : 2200, 0.06, vol * 0.5, this.danger!);
  }
  noiseHit(when: number, freq: number, dur: number, vol: number, dest: AudioNode, type: BiquadFilterType = "bandpass", q = 1) {
    const ctx = this.ctx!, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noise!; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(when, Math.random() * 1.5); s.stop(when + dur + 0.02);
  }
  chirp(when: number, f0: number, f1: number, dur: number, vol: number, type: OscillatorType = "sine") {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + dur);
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(vol, when + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(this.amb!); o.start(when); o.stop(when + dur + 0.02);
  }

  // ------------------------------------------------------------------ the frame loop
  update(dt: number, st: SoundState) {
    if (!this.ctx || this.ctx.state !== "running") return;
    this.st = st;
    const now = this.ctx.currentTime, out = ["Farm", "Wild", "Village", "Gym", "Title"].includes(st.scene), rain = st.weather === "rain";
    const windy = st.weather === "wind" || [7, 10, 12, 9].includes(st.terrain);
    // Beds.
    this.fade("wind", out ? (windy ? 0.22 : 0.07) : st.scene === "House" ? 0.02 : 0);
    this.fade("rain", out && rain ? 0.07 : st.scene === "House" && rain ? 0.025 : 0);
    this.fade("waves", out && st.terrain === 7 ? 0.2 : out && st.terrain === 5 ? 0.04 : 0);
    this.fade("cicada", out && st.day && !rain && st.season === "Summer" && [1, 2, 3, 4, 8, 10, 11, 12].includes(st.terrain) ? 0.05 : 0);
    this.fade("cave", st.scene === "Cave" ? 0.25 : 0);

    const tick = (k: string, every: [number, number], go: () => void) => { if ((this.timers[k] -= dt) <= 0) { this.timers[k] = rand(...every); go(); } };
    // Birds by day, out of the rain.
    if (out && st.day && !rain) tick("bird", st.season === "Winter" ? [5, 12] : [1.5, 5], () => {
      const base = rand(2200, 3600), n = 1 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.chirp(now + i * rand(0.09, 0.16), base, base * rand(1.1, 1.5), rand(0.05, 0.1), 0.035);
    });
    // Crickets at night in the warm months.
    if (out && !st.day && st.season !== "Winter") tick("cricket", [0.6, 1.4], () => {
      for (let i = 0; i < 3; i++) this.chirp(now + i * 0.07, 4600, 4700, 0.04, 0.02, "sine");
    });
    // Frogs in the marsh from dusk.
    if (out && st.terrain === 5 && (st.dusk || !st.day)) tick("frog", [0.8, 2.5], () => {
      const f = rand(140, 220); for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) this.chirp(now + i * 0.11, f, f * 0.8, 0.08, 0.05, "square");
    });
    // Drips in the caves, ringing in the dark.
    if (st.scene === "Cave") tick("drip", [0.8, 3], () => { const f = rand(900, 1600); this.chirp(now, f * 1.6, f, 0.12, 0.06); });
    // The smithy's hammer, and the hearth fire.
    if (st.scene === "Village" && st.day) tick("clink", [3, 8], () => { for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) { const t = now + i * 0.42; this.chirp(t, 1850, 1800, 0.25, 0.03, "triangle"); this.chirp(t, 2790, 2700, 0.18, 0.015); } });
    if (st.scene === "House") tick("crackle", [0.05, 0.35], () => this.noiseHit(now, rand(1500, 4000), rand(0.01, 0.04), rand(0.02, 0.06), this.amb!, "highpass"));

    // Danger music swells in when something comes at you, and ebbs a few seconds after.
    if (st.danger) this.lastDanger = now;
    const want = st.danger || now - this.lastDanger < 4 ? 1 : 0;
    this.dangerLevel += (want - this.dangerLevel) * Math.min(1, dt * (want ? 1.2 : 0.35));
    this.danger!.gain.setTargetAtTime(this.dangerLevel, now, 0.1);
    if (this.dangerLevel > 0.02) this.scheduleDanger(now);
    else { this.nextBeat = 0; this.beat = 0; }

    // The calm lyre: a short phrase, then a long quiet; slower and lower by night; silent in danger.
    if (st.festival && st.scene === "Village" && st.day && this.dangerLevel < 0.3) { this.festivalMusic(now); return; }
    if (this.dangerLevel < 0.3 && !this.themePlaying) tick("phrase", st.day ? [8, 18] : [12, 24], () => this.calmPhrase(now + 0.05, st));
  }

  /** A few notes wandering stepwise in the old mode, now and then a held drone note under them. */
  /** Festival music in the square: a frame drum, a lyre dancing in the Phrygian, now and then the aulos. */
  festBeat = 0; nextFest = 0; festNote = 4;
  festivalMusic(now: number) {
    const ctx = this.ctx!, beat = 0.34, SCALE = [57, 59, 60, 62, 64, 66, 67, 69, 71, 72]; // A Phrygian (the ancients' name for this octave)
    if (this.nextFest < now) this.nextFest = now + 0.05;
    while (this.nextFest < now + 0.4) {
      const t = this.nextFest, b = this.festBeat++ % 8;
      if (b === 0 || b === 3 || b === 6) { // the tympanon, to the music bus
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(b === 0 ? 120 : 180, t); o.frequency.exponentialRampToValueAtTime(b === 0 ? 50 : 85, t + 0.16);
        g.gain.setValueAtTime(b === 0 ? 0.3 : 0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g); g.connect(this.music!); o.start(t); o.stop(t + 0.32);
        this.noiseHit(t, 1800, 0.05, 0.05, this.music!);
      }
      if (Math.random() < 0.8) { this.festNote = Math.max(0, Math.min(SCALE.length - 1, this.festNote + pick([-2, -1, 1, 1, 2, 0]))); this.pluck(midi(SCALE[this.festNote]), t + rand(-0.01, 0.01), 0.15, undefined, 1.2); }
      if (b === 0 && Math.random() < 0.5) this.pluck(midi(45), t, 0.12, undefined, 2);
      this.nextFest += beat;
    }
  }
  calmPhrase(t: number, st: SoundState) {
    const scale = st.day ? CALM : CALM.slice(0, 8);
    let i = Math.floor(rand(2, scale.length - 3));
    const n = 3 + Math.floor(Math.random() * 4), gap = st.day ? rand(0.42, 0.62) : rand(0.6, 0.9);
    const vol = st.scene === "House" || st.scene === "Cave" ? 0.16 : 0.2;
    if (Math.random() < 0.4) this.pluck(midi(40), t, vol * 0.8, undefined, 3.5); // low E under it
    for (let k = 0; k < n; k++) {
      this.pluck(midi(scale[i]), t + k * gap + rand(-0.03, 0.03), vol);
      if (Math.random() < 0.2 && k < n - 1) this.pluck(midi(scale[Math.max(0, i - 2)]), t + k * gap + gap / 2, vol * 0.6); // a grace note
      i = Math.max(0, Math.min(scale.length - 1, i + pick([-2, -1, -1, 1, 1, 2])));
    }
    // End on the home note, or the fifth above it.
    this.pluck(midi(pick([52, 59, 64])), t + n * gap + 0.2, vol * 0.9, undefined, 3);
  }

  /** Adventure: 112 beats a minute. Drum on the beat, a lyre ostinato in eighths, the aulos holding long tense notes. */
  scheduleDanger(now: number) {
    const spb = 60 / 112;
    if (this.nextBeat < now) this.nextBeat = now + 0.05;
    while (this.nextBeat < now + 0.25) {
      const t = this.nextBeat, b = this.beat % 16; // two bars of eight eighths
      if (b % 4 === 0) this.drum(t, 0.42, true);
      if (b === 3 || b === 6 || b === 11 || b === 14) this.drum(t, 0.22, false);
      const ost = [0, 1, 0, 3, 0, 1, 4, 3]; // E F E Ab E F B Ab, round and round
      this.pluck(midi(TENSE[ost[b % 8]] + 12), t, 0.09, this.danger!, 0.5);
      if (b === 0) { const phrase = pick([[64, 65, 64, 62], [67, 65, 64, 65], [64, 68, 67, 65], [71, 69, 68, 64]]); phrase.forEach((m, k) => this.aulos(midi(m), t + k * spb * 2, spb * 2 - 0.04)); }
      this.nextBeat += spb / 2; this.beat++;
    }
  }

  // ------------------------------------------------------------------ small sounds
  /** A hand closing on something: two soft, dry ticks of rustle. */
  grab(t: number, fx: AudioNode) {
    this.noiseHit(t, 2000 + Math.random() * 600, 0.035, 0.11, fx, "bandpass", 1.6);
    this.noiseHit(t + 0.035, 900 + Math.random() * 300, 0.06, 0.1, fx, "bandpass", 1.2);
  }
  /** A short grunt of effort: a low buzzing voice through two vowel formants, falling, with a little breath. */
  grunt(t: number, fx: AudioNode) {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
    const f0 = 92 + Math.random() * 30, dur = 0.13 + Math.random() * 0.05;
    o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.72, t + dur);
    f1.type = "bandpass"; f1.frequency.value = 520 + Math.random() * 120; f1.Q.value = 5;
    f2.type = "bandpass"; f2.frequency.value = 1050 + Math.random() * 150; f2.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.17, t + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(fx); o.start(t); o.stop(t + dur + 0.02);
    this.noiseHit(t, 800, dur * 0.8, 0.015, fx, "bandpass", 1.5);
  }
  /** A low growl or snort: rough noise in the low register, shaken, for a beast about to strike. */
  growl(t: number, fx: AudioNode, pitch = 1) {
    const ctx = this.ctx!, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), trem = ctx.createOscillator(), tg = ctx.createGain();
    src.buffer = this.noise!; f.type = "bandpass"; f.frequency.value = 260 * pitch; f.Q.value = 3;
    trem.frequency.value = 28 + Math.random() * 10; tg.gain.value = 0.5; trem.connect(tg); tg.connect(g.gain);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    src.connect(f); f.connect(g); g.connect(fx); src.start(t, Math.random() * 1.5); src.stop(t + 0.42); trem.start(t); trem.stop(t + 0.42);
  }
  /** Work spoiling in your hands: a dull clatter, and a falling note of dismay. */
  fumble(t: number, fx: AudioNode) {
    this.noiseHit(t, 420, 0.12, 0.12, fx, "lowpass", 1);
    this.noiseHit(t + 0.07, 900, 0.06, 0.06, fx, "bandpass", 2);
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(330, t + 0.1); o.frequency.exponentialRampToValueAtTime(140, t + 0.45);
    g.gain.setValueAtTime(0.0001, t + 0.1); g.gain.exponentialRampToValueAtTime(0.06, t + 0.13); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g); g.connect(fx); o.start(t + 0.1); o.stop(t + 0.52);
  }
  /** A bow loosed: the string's low twang, its click, and the arrow's whisper away. */
  bowShot(t: number, fx: AudioNode) {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.18);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(fx); o.start(t); o.stop(t + 0.22);
    this.noiseHit(t, 3500, 0.012, 0.06, fx, "highpass", 0.7);
    this.noiseHit(t + 0.02, 1600, 0.2, 0.035, fx, "bandpass", 1.4);
  }

  /** A voiced call: an oscillator gliding f0 → f1, with an optional wobble (bleats, nickers), into the effects bus. */
  call(t: number, f0: number, f1: number, len: number, vol: number, type: OscillatorType = "sawtooth", wob = 0, wobRate = 18, lp = 1800) {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    if (wob) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = wobRate; lg.gain.value = f0 * wob; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + len + 0.05); }
    f.type = "lowpass"; f.frequency.value = lp;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.04, len * 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f); f.connect(g); g.connect(this.callDest ?? this.fx!); o.start(t); o.stop(t + len + 0.05);
  }
  callDest?: AudioNode;
  /**
   * (Dec 31, George) A god's quiet sign: three soft notes, a little phrase of each god's own, under everything (no words
   * with it). Played when a rare creature of a god who favors you comes near and their luck rides with you a while.
   */
  /** (Jan 1) Dodona's bronze: strike one cauldron and it rings into the next, and the next, all the way round the ring. */
  bronzeRing(n = 16) {
    if (!this.ctx || this.ctx.state !== "running" || !this.fx) return;
    const t0 = this.ctx.currentTime + 0.03;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * 0.21, f = [880, 988, 830, 932][i % 4] * (1 - i * 0.004), v = 0.06 * Math.pow(0.9, i);
      this.chirp(t, f, f * 0.996, 2.2, v, "sine"); this.chirp(t, f * 2.76, f * 2.74, 0.9, v * 0.35, "sine"); // (a bell's partials)
    }
  }
  godSign(god: string) {
    if (!this.ctx || this.ctx.state !== "running" || !this.fx) return;
    const M: Record<string, number[]> = {
      Zeus: [67, 74, 79], Hera: [72, 76, 79], Poseidon: [55, 62, 60], Demeter: [65, 69, 72], Athena: [69, 72, 76], Apollo: [76, 79, 84],
      Artemis: [81, 76, 79], Ares: [57, 60, 64], Aphrodite: [77, 81, 79], Hephaestus: [53, 60, 65], Hermes: [84, 86, 81], Dionysus: [70, 74, 72],
      Hades: [48, 51, 55], Hecate: [63, 66, 70], Pan: [74, 71, 76], Hestia: [60, 64, 67], Persephone: [68, 72, 75], Helios: [79, 83, 88],
    };
    const notes = M[god] ?? [72, 79, 76], t0 = this.ctx.currentTime + 0.05;
    notes.forEach((n, i) => this.pluck(midi(n), t0 + i * 0.16, 0.035, this.fx, 1.6));
  }
  /**
   * (Dec 31, George) The sirens' song: eerie and sweet. One phrase of a slow, gliding melody in a strange mode (a sweet
   * minor with a raised third that bends back down), sung on a pure, breathy tone that swells into each note and trembles
   * as it holds; each note answered faintly a moment later, as off the rocks. With three singing (`voices` 3) a second
   * voice follows a fourth below and a low hum holds the home note. v 0–1 by distance. Returns the phrase's length in seconds.
   */
  sirenSong(v: number, voices = 1): number {
    if (!this.ctx || this.ctx.state !== "running" || !this.fx) return 6;
    const ctx = this.ctx, t0 = ctx.currentTime + 0.05, r = Math.random;
    const PHRASES: [number, number][][] = [
      [[76, 0.7], [77, 0.45], [80, 0.7], [81, 1.2], [80, 0.5], [77, 0.55], [76, 1.6]],
      [[81, 0.9], [80, 0.45], [77, 0.45], [76, 0.9], [77, 0.5], [73, 0.7], [76, 1.8]],
      [[72, 0.6], [76, 0.6], [80, 0.9], [81, 0.5], [83, 1.1], [81, 0.5], [80, 0.6], [76, 1.7]],
      [[84, 1.0], [83, 0.5], [81, 0.5], [80, 1.0], [77, 0.6], [76, 2.0]],
    ];
    const ph = PHRASES[Math.floor(r() * PHRASES.length)], len = ph.reduce((n, [, d]) => n + d, 0);
    const out = ctx.createGain(); out.gain.value = 1; out.connect(this.fx);
    const voice = (shift: number, vol: number, delay: number, dest: AudioNode) => {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = "sine"; o2.type = "triangle"; g2.gain.value = 0.18; f.type = "lowpass"; f.frequency.value = 2600;
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2 + r() * 0.8; vg.gain.value = 0;
      vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(f); f.connect(dest);
      let t = t0 + delay; g.gain.setValueAtTime(0.0001, t);
      for (const [n, d] of ph) {
        const hz = midi(n + shift);
        o.frequency.setTargetAtTime(hz, t, 0.06); o2.frequency.setTargetAtTime(hz * 2, t, 0.06); // a gliding, voice-like slur from note to note
        g.gain.setTargetAtTime(vol, t, 0.12); g.gain.setTargetAtTime(vol * 0.55, t + d * 0.7, 0.15); // swell in, ease off
        vg.gain.setTargetAtTime(0, t, 0.02); vg.gain.setTargetAtTime(hz * 0.007, t + Math.min(0.3, d * 0.4), 0.15); // the tremble comes as she holds it
        t += d;
      }
      g.gain.setTargetAtTime(0.0001, t, 0.4);
      for (const x of [o, o2, vib]) { x.start(t0 + delay); x.stop(t + 2); }
    };
    const echo = ctx.createDelay(1); echo.delayTime.value = 0.42; const eg = ctx.createGain(); eg.gain.value = 0.32; echo.connect(eg); eg.connect(out); // off the rocks
    const mix = ctx.createGain(); mix.gain.value = 1; mix.connect(out); mix.connect(echo);
    const base = 0.055 * v;
    voice(0, base, 0, mix);
    if (voices > 1) {
      voice(-5, base * 0.6, 0.03, mix); // a second voice a fourth below, a breath behind
      const hum = ctx.createOscillator(), hg = ctx.createGain(); hum.type = "sine"; hum.frequency.value = midi(52); // the third holds the home note, low
      hg.gain.setValueAtTime(0.0001, t0); hg.gain.setTargetAtTime(base * 0.35, t0, 0.6); hg.gain.setTargetAtTime(0.0001, t0 + len, 0.5);
      hum.connect(hg); hg.connect(mix); hum.start(t0); hum.stop(t0 + len + 3);
    }
    setTimeout(() => { try { out.disconnect(); } catch { /* gone */ } }, (len + 4) * 1000);
    return len;
  }
  /** The creatures' own bus: they're made quiet in the code above and lifted here, to sit clear of the wind and the cicadas but under the lyre. */
  critter?: GainNode;
  /**
   * Each creature's own small sound, now and then: soft, and softer with distance (v 0–1). Made from glides
   * (call), filtered noise (noiseHit) and plucks; nothing recorded.
   */
  creature(kind: string, v: number) {
    if (!this.ctx || this.ctx.state !== "running" || !this.fx) return;
    if (!this.critter) { this.critter = this.ctx.createGain(); this.critter.gain.value = CRITTER_GAIN; this.critter.connect(this.fx); }
    const t = this.ctx.currentTime + 0.02, fx = this.critter, r = Math.random, k = 0.5 + 0.5 * r(); // a little different each time
    this.callDest = fx;
    const g = (x: number) => x * v;
    switch (kind) {
      case "hare": this.noiseHit(t, 300, 0.06, g(0.2), fx, "lowpass"); this.noiseHit(t + 0.12, 300, 0.05, g(0.16), fx, "lowpass"); break; // a thump of the hind feet
      case "fox": this.call(t, 900 * k + 500, 700, 0.12, g(0.035), "sawtooth", 0, 0, 2600); if (r() < 0.5) this.call(t + 0.2, 1200, 800, 0.1, g(0.03), "sawtooth", 0, 0, 2600); break; // a yip
      case "jackal": for (let i = 0; i < 3; i++) this.call(t + i * 0.13, 1100 + i * 120, 1500, 0.1, g(0.025), "sawtooth", 0.02, 25, 2800); break;
      case "hoplite": this.noiseHit(t, 3000, 0.15, g(0.05), fx, "highpass", 0.9); this.call(t + 0.05, 140 * k + 90, 90, 0.5, g(0.05), "sawtooth", 0, 0, 900); break; // bronze on bronze, and a war-cry
      case "python": this.noiseHit(t, 2500, 1.4, g(0.05), fx, "bandpass", 0.6); this.call(t + 0.2, 55 * k + 35, 30, 1.0, g(0.04), "triangle", 0, 0, 300); break; // a long rotten hiss, and something like a groan
      case "porphyrion": this.call(t, 70 * k + 50, 40, 1.1, g(0.07), "sawtooth", 0, 0, 400); this.call(t + 0.3, 60 * k + 40, 35, 0.8, g(0.05), "square", 0, 0, 300); break; // a roar out of the ground
      case "ketos": this.call(t, 90 * k + 60, 50, 0.9, g(0.06), "sawtooth", 0, 0, 500); this.noiseHit(t + 0.1, 800, 0.8, g(0.03), fx, "lowpass", 0.5); break; // a bellow, and the hiss of surf
      case "madhound": for (let i = 0; i < 2 + Math.floor(r() * 2); i++) this.call(t + i * 0.22, 420 * k + 220, 260, 0.12, g(0.04), "sawtooth", 0, 0, 1600); break; // baying, hoarse
      case "lykaon": case "wolf": if (r() < 0.35) this.call(t, 330, 420, 1.6, g(0.03), "sine", 0.015, 5, 1200); else this.call(t, 95, 80, 0.7, g(0.035), "sawtooth", 0.3, 28, 420); break; // a far howl, or a low growl
      case "lion": this.call(t, 110, 70, 0.7, g(0.05), "sawtooth", 0.06, 9, 500); this.noiseHit(t, 180, 0.6, g(0.03), fx, "lowpass"); break;
      case "bear": this.noiseHit(t, 220, 0.35, g(0.06), fx, "lowpass", 2); this.call(t, 90, 70, 0.4, g(0.03), "sawtooth", 0, 0, 400); break; // a huff
      case "gboar": for (let i = 0; i < 3; i++) { this.call(t + i * 0.3, 80, 55, 0.25, g(0.05), "sawtooth", 0.2, 20, 500); this.noiseHit(t + i * 0.3, 400, 0.2, g(0.035), fx); } break;
      case "boar": for (let i = 0; i < 2; i++) { this.call(t + i * 0.22, 140, 100, 0.15, g(0.035), "sawtooth", 0.15, 30, 700); this.noiseHit(t + i * 0.22, 600, 0.12, g(0.02), fx); } break; // grunts
      case "deer": this.call(t, 700 * k + 300, 400, 0.18, g(0.03), "sawtooth", 0, 0, 1500); break; // a bark
      case "goat": case "sheep": this.call(t, (kind === "goat" ? 420 : 330) * (0.9 + 0.2 * r()), 380, 0.5, g(0.03), "sawtooth", 0.06, 11, 2000); break; // a bleat
      case "ram": this.call(t, 240, 220, 0.6, g(0.03), "sawtooth", 0.07, 9, 1500); break;
      case "ibex": this.noiseHit(t, 1200, 0.15, g(0.03), fx, "highpass"); break; // a sharp whistle of breath
      case "bull": this.call(t, 120, 95, 1.2, g(0.04), "sawtooth", 0.02, 4, 600); break; // a low bellow
      case "horse": case "pegasus": this.call(t, 500, 300, 0.6, g(0.03), "sawtooth", 0.12, 22, 1600); this.noiseHit(t + 0.5, 900, 0.2, g(0.02), fx); break; // a nicker, a snort
      case "bird": this.call(t, 3200 * k + 1800, 4200, 0.07, g(0.025), "sine", 0, 0, 6000); this.call(t + 0.1, 4000, 3000, 0.08, g(0.025), "sine", 0, 0, 6000); break;
      case "pigeon": this.call(t, 520, 420, 0.35, g(0.025), "sine", 0.04, 8); this.call(t + 0.45, 480, 400, 0.4, g(0.02), "sine", 0.04, 8); break;
      case "duck": for (let i = 0; i < 2; i++) this.call(t + i * 0.18, 600, 450, 0.12, g(0.03), "square", 0.1, 40, 1400); break;
      case "swan": this.call(t, 620, 540, 0.35, g(0.022), "triangle", 0.05, 6, 2200); this.call(t + 0.4, 700, 600, 0.4, g(0.02), "triangle", 0.05, 6, 2200); break; // a soft, whooping note
      case "owl": this.call(t, 430, 390, 0.25, g(0.03), "sine"); this.call(t + 0.5, 410, 380, 0.5, g(0.03), "sine", 0.02, 6); break; // kee-oo
      case "crow": for (let i = 0; i < 2 + Math.floor(r() * 2); i++) this.call(t + i * 0.32, 720, 520, 0.22, g(0.03), "sawtooth", 0.05, 30, 1800); break; // caw, caw
      case "frog": for (let i = 0; i < 2; i++) this.call(t + i * 0.12, 260, 220, 0.08, g(0.03), "square", 0, 0, 900); break; // a croak
      case "peacock": this.call(t, 900, 1500, 0.5, g(0.04), "sawtooth", 0.08, 14, 3200); this.call(t + 0.6, 950, 1500, 0.5, g(0.035), "sawtooth", 0.08, 14, 3200); break; // the scream
      case "dolphin": for (let i = 0; i < 3; i++) this.call(t + i * 0.1, 2400 + i * 400, 3400, 0.08, g(0.015), "sine", 0, 0, 6000); break; // whistles
      case "heron": this.call(t, 300, 200, 0.25, g(0.03), "sawtooth", 0.2, 30, 900); break; // a harsh croak
      case "gull": this.call(t, 1600, 900, 0.4, g(0.025), "sawtooth", 0.03, 12, 3000); break;
      case "eagle": this.call(t, 2600, 1800, 0.45, g(0.03), "sawtooth", 0.05, 30, 3500); break;
      case "bustard": this.call(t, 120, 110, 0.3, g(0.03), "sine"); break; // a low boom
      case "bat": this.call(t, 6000, 5000, 0.03, g(0.015), "sine", 0, 0, 8000); break;
      case "crab": case "scorpion": case "myrmex": case "gcrab": case "gscorpion": for (let i = 0; i < 3; i++) this.noiseHit(t + i * 0.06, 4000, 0.015, g(0.03), fx, "highpass"); break; // clicks
      case "snake": case "gsnake": case "hydrahead": case "gorgon": this.noiseHit(t, 5000, kind === "snake" ? 0.6 : 0.9, g(0.025), fx, "highpass", 0.5); break; // a hiss
      case "brigand": this.noiseHit(t, 400, 0.18, g(0.35), fx, "bandpass", 3); break; // a cough
      case "centaur": for (let i = 0; i < 2; i++) this.noiseHit(t + i * 0.25, 250, 0.08, g(0.32), fx, "lowpass"); break; // a stamp of hooves
      case "eidolon": case "skiophos": this.noiseHit(t, 1500, 1.2, g(0.12), fx, "bandpass", 6); break; // a whisper
      case "skeleton": for (let i = 0; i < 4; i++) this.noiseHit(t + i * 0.05 + r() * 0.02, 2500, 0.02, g(0.12), fx, "bandpass", 4); break; // a rattle
      case "empousa": this.pluck(midi(84), t, 0.04 * v, fx, 1.5); break; // the ring of her bronze foot
      case "strix": this.call(t, 2400, 3200, 0.3, g(0.032), "sawtooth", 0.1, 50, 4000); break; // a screech
      case "harpy": this.call(t, 1800, 2600, 0.35, g(0.03), "sawtooth", 0.2, 40, 3200); this.call(t + 0.18, 2200, 1600, 0.3, g(0.026), "sawtooth", 0.2, 40, 3200); break; // a cackling scream
      case "gryphon": this.call(t, 1400, 900, 0.7, g(0.034), "sawtooth", 0.08, 30, 2600); break; // an eagle's scream, deep
      case "basilisk": this.noiseHit(t, 3500, 0.5, g(0.05), fx, "highpass", 2); break; // a long dry hiss
      case "osteoborax": for (let i = 0; i < 3; i++) this.noiseHit(t + i * 0.09, 900, 0.04, g(0.16), fx, "bandpass", 3); break; // bone cracking
      case "lamia": this.call(t, 330, 300, 1.2, g(0.02), "sine", 0.02, 5); break; // a low sad humming
      case "panoplite": for (let i = 0; i < 2; i++) this.pluck(midi(60 + i * 3), t + i * 0.12, 0.03 * v, fx, 0.6); break; // bronze on bronze
      case "siren": break; // (her song is sirenSong, sung while she is in hearing)
      case "sphinx": this.call(t, 60, 55, 1.0, g(0.04), "sawtooth", 0.3, 25, 300); break; // a purr
      case "stymphalian": this.pluck(midi(88), t, 0.03 * v, fx, 0.6); this.call(t, 2000, 1500, 0.15, g(0.02), "square"); break; // a metal cry
      case "lampad": this.noiseHit(t, 2000, 0.3, g(0.02), fx, "highpass"); break; // a crackle of torch-fire
      case "melankyos": this.call(t, 80, 65, 0.9, g(0.035), "sawtooth", 0.35, 24, 380); break;
      case "minotaur": this.noiseHit(t, 300, 0.4, g(0.06), fx, "lowpass", 2); this.call(t + 0.3, 100, 80, 0.8, g(0.04), "sawtooth", 0.03, 5, 500); break;
      case "cyclops": this.call(t, 70, 60, 1.0, g(0.05), "sawtooth", 0.08, 3, 350); break; // a grumble
    }
    this.callDest = undefined;
  }

  /** A shepherd's two-note whistle: a sine rising, then falling, with a little breath. */
  whistle(t: number, fx: AudioNode) {
    const ctx = this.ctx!;
    for (const [at, f0, f1, len] of [[0, 1500, 2100, 0.16], [0.22, 2200, 1650, 0.3]] as const) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + len);
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.05, t + at + 0.03); g.gain.setValueAtTime(0.05, t + at + len - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len);
      o.connect(g); g.connect(fx); o.start(t + at); o.stop(t + at + len + 0.02);
    }
    this.noiseHit(t, 2600, 0.5, 0.008, fx, "bandpass", 2);
  }

  // ------------------------------------------------------------------ flourishes (Dec 29, George)
  /**
   * Small, quiet flourishes for how things went: a family of soft lyre notes, rising for a success and falling for a
   * failure, each kind its own figure (a quest, the gods, a talk, an effort). Requests within a moment of each other
   * are pooled and only the weightiest plays; talk and effort stand down when a bigger sound has just played, and
   * nothing plays while hush is set (a night's sleep, a month by the gnomon).
   */
  hush = 0; private bigAt = -1e9; private flourishPend?: { kind: FlourishKind; ok: boolean; pri: number; tag?: string }; private flourishAt = -1e9; private effortAt = -1e9;
  /** (Dec 29, George: slightly too many, and too alike) How loud they all are, against the first version. */
  static FLOURISH_VOL = 0.6;
  /** And the least time between two effort sounds (ms): a run of small checks says it once. */
  static EFFORT_GAP = 5000;
  flourish(kind: FlourishKind, ok: boolean, tag?: string) {
    if (this.hush > 0 || !this.ctx || this.ctx.state !== "running") return;
    const pri = { quest: 4, favor: 3, talk: 2, effort: 1 }[kind] + (ok ? 0 : 0.5);
    if (this.flourishPend) { if (pri > this.flourishPend.pri) this.flourishPend = { kind, ok, pri, tag }; return; }
    this.flourishPend = { kind, ok, pri, tag };
    setTimeout(() => {
      const p = this.flourishPend; this.flourishPend = undefined; if (!p || !this.ctx) return;
      const now = performance.now(), sinceBig = now - this.bigAt;
      if (now - this.flourishAt < 350 && p.kind !== "quest") return;
      if (sinceBig < 900 && (p.kind === "talk" || p.kind === "effort")) return; // a bigger sound already said it
      if (p.kind === "effort") { if (now - this.effortAt < SoundScape.EFFORT_GAP) return; this.effortAt = now; }
      const wait = sinceBig < 900 ? (900 - sinceBig) / 1000 : 0;
      this.flourishAt = now; this.playFlourish(p.kind, p.ok, wait, p.tag);
    }, 40);
  }
  /**
   * (Dec 29, George: a good query shouldn't sound like tending a wild herb or spotting a hare's tracks) An effort
   * sounds like the Aretai it called on: Kratos a low wooden knock, Thymos a bright bronze tick, Aiolos a breath of
   * air, Ourania a high far twinkle, Pneuma a soft held tone, Logos a neat fifth, Gnosis a slow low pair, Metis a
   * quick sly turn, Techne a tap on wood, Oikos an earthy low note, Kardia a warm slow third, Phoenix a bright third.
   * Failing, the same voice falls, quieter. Returns false for a check that names no Aretai (the plain figure plays).
   */
  private effortVoice(tag: string | undefined, ok: boolean, t: number, run: (n: [number, number, number, number][]) => void): boolean {
    const fx = this.fx!, V = SoundScape.FLOURISH_VOL;
    const two = (a: number, b: number, v: number, gap = 0.09, len = 0.8) => run(ok ? [[a, 0, v, len], [b, gap, v, len]] : [[b, 0, v * 0.8, len * 0.7], [a - (b - a > 4 ? 2 : 1), gap, v * 0.7, len * 0.8]]);
    switch (tag) {
      case "Kratos": this.noiseHit(t, 320, 0.12, 0.04 * V, fx, "lowpass", 1); run(ok ? [[50, 0.02, 0.03, 0.8], [57, 0.1, 0.025, 1]] : [[50, 0.02, 0.025, 0.6]]); return true;
      case "Thymos": this.noiseHit(t, 3200, 0.05, 0.02 * V, fx, "bandpass", 6); two(76, 83, 0.02, 0.06, 0.6); return true;
      case "Aiolos": this.noiseHit(t, ok ? 5200 : 2200, 0.35, 0.012 * V, fx, "bandpass", 1.5); if (ok) run([[81, 0.12, 0.016, 0.7]]); return true;
      case "Ourania": run(ok ? [[88, 0, 0.012, 1.2], [93, 0.16, 0.01, 1.4]] : [[88, 0, 0.01, 0.8]]); return true;
      case "Pneuma": this.call(t, midi(ok ? 79 : 77), midi(ok ? 81 : 74), 1.1, 0.0035 * V, "sine", 0.002, 4, 3000); return true;
      case "Logos": two(72, 79, 0.02, 0.1, 0.9); return true;
      case "Gnosis": two(60, 67, 0.022, 0.22, 1.4); return true;
      case "Metis": run(ok ? [[71, 0, 0.018, 0.5], [69, 0.06, 0.018, 0.5], [74, 0.12, 0.02, 0.8]] : [[71, 0, 0.016, 0.5], [68, 0.08, 0.014, 0.7]]); return true;
      case "Techne": this.noiseHit(t, 1800, 0.04, 0.025 * V, fx, "bandpass", 4); if (ok) run([[67, 0.07, 0.018, 0.6]]); return true;
      case "Oikos": two(62, 69, 0.02, 0.14, 1.1); return true;
      case "Kardia": two(65, 69, 0.02, 0.18, 1.2); return true;
      case "Phoenix": two(74, 78, 0.018, 0.1, 0.9); return true;
    }
    return false;
  }
  private playFlourish(kind: FlourishKind, ok: boolean, wait: number, tag?: string) {
    const t = this.ctx!.currentTime + 0.01 + wait, fx = this.fx!, V = SoundScape.FLOURISH_VOL;
    const run = (notes: [number, number, number, number][]) => { for (const [m, d, v, len] of notes) this.pluck(midi(m), t + d, v * V, fx, len); };
    if (kind === "effort" && this.effortVoice(tag, ok, t, run)) return;
    if (ok) switch (kind) {
      case "quest": run([[67, 0, 0.05, 1.6], [72, 0.12, 0.05, 1.6], [76, 0.24, 0.05, 1.8], [79, 0.42, 0.045, 2.4]]); this.call(t + 0.42, midi(72), midi(72), 1.8, 0.006 * V, "sine", 0.003, 4, 2400); break; // a rising major arpeggio, held
      case "favor": run([[74, 0, 0.045, 2.2], [81, 0.2, 0.04, 2.4], [86, 0.4, 0.025, 2.6]]); this.noiseHit(t + 0.4, 7500, 0.9, 0.005 * V, fx, "highpass", 0.5); break; // open fifths going up, a faint shimmer
      case "talk": run([[72, 0, 0.035, 0.9], [76, 0.1, 0.035, 1.1]]); break; // a warm rising third
      case "effort": run([[69, 0, 0.03, 0.7], [74, 0.08, 0.03, 0.9]]); break; // a quick rising fourth
    } else switch (kind) {
      case "quest": run([[69, 0, 0.045, 1.4], [65, 0.18, 0.045, 1.4], [62, 0.36, 0.04, 2.2]]); break; // a slow falling minor triad
      case "favor": run([[62, 0, 0.04, 1.8], [55, 0.24, 0.04, 2.4]]); this.call(t, midi(43), midi(42), 1.6, 0.007 * V, "sine", 0.003, 3, 600); break; // a falling fifth over a low hum
      case "talk": run([[70, 0, 0.03, 0.7], [69, 0.12, 0.03, 0.9]]); break; // a falling semitone
      case "effort": run([[67, 0, 0.028, 0.6], [63, 0.1, 0.028, 0.8]]); break; // a quick falling third, dull
    }
  }
  /** A check's result written into a line ("d12 7, needed 1–5", "needed 6 or under"): a small effort flourish. The same line twice plays once. */
  private checkSeen = "";
  checkFlourish(text: string) {
    if (!text || text === this.checkSeen) return;
    const re = /(?:([A-Z][a-z]+):? )?d12 (\d+)(?:, \d+)*, needed (?:1[–-])?(\d+)/g; let m: RegExpExecArray | null, last: RegExpExecArray | null = null;
    while ((m = re.exec(text))) last = m;
    if (!last) return;
    this.checkSeen = text;
    this.flourish("effort", Number(last[2]) <= Number(last[3]), last[1]);
  }

  sfx(name: "pickup" | "hit" | "loose" | "hurt" | "omen" | "find" | "sign" | "chop" | "talk" | "grab" | "grunt" | "bow" | "growl" | "fumble" | "whistle" | "ambrosia" | "kleos" | "pathos" | "flutter" | "hubris" | "crash") {
    if (!this.ctx || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime + 0.01, fx = this.fx!;
    if (["ambrosia", "kleos", "pathos", "hubris", "find", "sign", "omen"].includes(name)) this.bigAt = performance.now();
    switch (name) {
      case "pickup": this.pluck(midi(76), t, 0.08, fx, 0.5); break;
      case "grab": this.grab(t, fx); break;
      case "flutter": for (let i = 0; i < 9; i++) this.noiseHit(t + i * 0.045 + Math.random() * 0.02, 1800 + Math.random() * 1400, 0.05, 0.006, fx, "bandpass", 2); break; // (wings going up: a quick soft patter)
      case "whistle": this.whistle(t, fx); break;
      case "ambrosia": { // a rising, bell-bright arpeggio over a soft shimmer: the gods' gift
        [72, 76, 79, 84, 88, 91].forEach((m, i) => this.pluck(midi(m), t + i * 0.11, 0.09, fx, 2.6));
        for (const m of [60, 67, 72]) this.call(t, midi(m), midi(m), 2.4, 0.012, "sine", 0.004, 5, 3000);
        this.noiseHit(t + 0.6, 7000, 1.4, 0.01, fx, "highpass", 0.5);
        break;
      }
      case "kleos": { // a herald's call: a bright fifth, then the octave, over a drum-roll of noise
        [[60, 0], [67, 0.16], [72, 0.34], [79, 0.34]].forEach(([m, d]) => this.pluck(midi(m), t + d, 0.1, fx, 2.2));
        this.call(t + 0.34, midi(72), midi(72), 1.6, 0.01, "triangle", 0.003, 5, 2600);
        this.noiseHit(t, 300, 0.5, 0.05, fx, "lowpass");
        break;
      }
      case "pathos": { // something moves in you: a slow falling minor third, held, and a low hum under it
        [[69, 0], [66, 0.5], [62, 1.0]].forEach(([m, d]) => this.pluck(midi(m), t + d, 0.08, fx, 3));
        this.call(t, midi(50), midi(50), 2.8, 0.012, "sine", 0.004, 3, 900);
        break;
      }
      case "hubris": { // pride: a dark low stroke and a jarring tritone that hangs
        this.noiseHit(t, 120, 0.7, 0.12, fx, "lowpass");
        [[45, 0], [51, 0.05]].forEach(([m, d]) => this.call(t + d, midi(m), midi(m - 1), 1.8, 0.012, "sawtooth", 0.006, 6, 700));
        this.pluck(midi(57), t + 0.3, 0.07, fx, 2); this.pluck(midi(63), t + 0.32, 0.07, fx, 2);
        break;
      }
      case "grunt": this.grunt(t, fx); break;
      case "bow": this.bowShot(t, fx); break;
      case "fumble": this.fumble(t, fx); break;
      case "growl": this.growl(t, fx, 0.8 + Math.random() * 0.5); break;
      case "find": [64, 68, 71, 76].forEach((m, i) => this.pluck(midi(m), t + i * 0.09, 0.1, fx, 1.4)); break;
      case "sign": [52, 59, 64].forEach((m, i) => this.pluck(midi(m), t + i * 0.25, 0.1, fx, 2.5)); break;
      case "omen": [52, 55, 59, 62].forEach((m) => this.pluck(midi(m), t, 0.07, fx, 3)); break;
      case "talk": this.pluck(midi(pick([67, 69, 71])), t, 0.04, fx, 0.3); break;
      case "hit": this.noiseHit(t, 700, 0.09, 0.18, fx, "lowpass"); break;
      case "chop": this.noiseHit(t, 400, 0.12, 0.25, fx, "lowpass"); this.chirp(t, 220, 140, 0.1, 0.05, "triangle"); break;
      case "crash": this.noiseHit(t, 180, 0.9, 0.4, fx, "lowpass"); this.noiseHit(t + 0.05, 900, 0.5, 0.12, fx, "lowpass"); this.chirp(t, 90, 38, 0.6, 0.18, "triangle"); this.noiseHit(t + 0.25, 3000, 1.2, 0.05, fx, "highpass", 0.5); break; // (Jan 1) the Clashing Rocks: stone on stone, and the spray coming down
      case "loose": this.noiseHit(t, 2500, 0.18, 0.08, fx, "bandpass", 2); break;
      case "hurt": { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.2); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(g); g.connect(fx); o.start(t); o.stop(t + 0.3); this.noiseHit(t, 300, 0.1, 0.2, fx, "lowpass"); break; }
    }
  }
}

export type FlourishKind = "quest" | "favor" | "talk" | "effort";
/** One soundscape for the whole game. */
export const SOUND = new SoundScape();
