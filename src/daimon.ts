/**
 * (Dec 30, George) The Agathodaimon: the good spirit of the house, a golden serpent that comes to live by the stores of
 * a farm kept well (a granary, an altar). Pour it the first of the wine and the house prospers: the household is more
 * content, and luck sits with you at home. Left unpoured two weeks, it goes; and its going is the punishment.
 */
import type { GameState } from "./state";
/** (Kept free of hamlet.ts, which imports this: an import cycle would reorder the modules.) */
const atHome = (g: GameState, id: string) => g.data.placed.some((p) => p.id === id && p.where === "farm");

export interface DaimonRec { since: number; poured: number; gone?: number }
/** Days a pour keeps the house's luck; days unpoured before it goes; days its going is felt. */
export const DAIMON_POUR_DAYS = 3, DAIMON_LEAVE_DAYS = 14, DAIMON_GONE_DAYS = 30;
const rec = (g: GameState) => (g.data as { daimon?: DaimonRec }).daimon;
export const daimonHere = (g: GameState) => { const r = rec(g); return !!r && r.gone === undefined; };
export const daimonPoured = (g: GameState) => { const r = rec(g); return !!r && r.gone === undefined && g.dayNumber - r.poured <= DAIMON_POUR_DAYS; };
export const daimonLeft = (g: GameState) => { const r = rec(g); return !!r && r.gone !== undefined && g.dayNumber - r.gone <= DAIMON_GONE_DAYS; };
/** Each dawn: it may come to a farm kept well; it goes from one that forgets it. */
export function daimonDawn(g: GameState): string[] {
  const r = rec(g), day = g.dayNumber, d = g.data as { daimon?: DaimonRec };
  const kept = atHome(g, "Granary") && atHome(g, "Altar");
  if (!r || (r.gone !== undefined && day - r.gone > DAIMON_GONE_DAYS)) {
    const sure = (globalThis as { DAIMON_SURE?: boolean }).DAIMON_SURE;
    if (kept && (sure || (day >= 10 && Math.random() < 0.025))) {
      const back = !!r; d.daimon = { since: day, poured: -99 };
      return [back ? "The golden snake is back, coiled in the sun by the granary. The good daimon has forgiven the house. Pour it the first of the wine." : "A snake lies coiled in the sun by the granary, golden-green and beautiful, and does not stir when you come near: the good daimon of the house has come to live with you. Pour it the first of the wine, and the house will prosper."];
    }
    return [];
  }
  if (r.gone === undefined && day - Math.max(r.poured, r.since) > DAIMON_LEAVE_DAYS) {
    r.gone = day;
    return ["The golden snake is gone from the granary. No one saw it go. The house feels colder for it, and your people grumble."];
  }
  return [];
}
