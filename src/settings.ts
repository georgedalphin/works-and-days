/**
 * The player's settings, kept in this browser for every life (not in a save): the volumes, the size of the text in
 * messages and conversations, and whether the screen shakes and flashes.
 */
export interface Settings {
  master: number; music: number; ambience: number; effects: number; // 0–10
  textSize: "normal" | "large";
  shake: boolean;
}
const KEY = "worksanddays.settings";
const DEFAULTS: Settings = { master: 10, music: 8, ambience: 8, effects: 8, textSize: "normal", shake: true };

function load(): Settings {
  try { const s = localStorage.getItem(KEY); if (s) return { ...DEFAULTS, ...JSON.parse(s) as Partial<Settings> }; } catch { /* storage unavailable */ }
  return { ...DEFAULTS };
}
export const SETTINGS: Settings = load();
export function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(SETTINGS)); } catch { /* storage unavailable */ } }
export function resetSettings() { Object.assign(SETTINGS, DEFAULTS); saveSettings(); }
/** A font size in messages and conversations, a little larger when asked. */
export const textPx = (n: number) => `${n + (SETTINGS.textSize === "large" ? 2 : 0)}px`;
