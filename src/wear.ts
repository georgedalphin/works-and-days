/**
 * Wear (Dec 15): tools, weapons, armor and footwear wear out with use. How much is hidden: you see it only as the thing
 * itself changes, rough at about 60% left (several days of hard use), nearly worn out at 20%, and then it breaks and
 * is gone. Each wearing thing has three looks (textures.ts derives them from its icon). A good Techne roll at the
 * right station mends it, for some of what it was made from.
 *
 * Wear is kept as what's left, 0–100, on the pack slot (Slot.w) or on what you wear (data.wornW); none means new.
 * It imports only data (state.ts and textures.ts read it).
 */
import { RECIPES, ITEMS, type Station } from "./data";
import { WEAR } from "./gear";

/** Tools and weapons: what each use takes (a swing, a stroke, a shot, a fish landed), before luck. */
export const WEARS: Record<string, number> = {
  hoe: 0.3, axe: 0.35, mattock: 0.35, sickle: 0.25, Crook: 0.3,
  spear: 0.7, sword: 0.6, Kopis: 0.6, Club: 0.8, Knife: 0.5, SilverDagger: 0.7, Cestus: 0.8, Labrys: 0.4,
  bow: 0.3, Sling: 0.35, rod: 1.2,
};
/** Armor and shields lose this much for each blow they take; footwear, this much a stadion walked. */
export const ARMOR_WEAR = 1.2, FOOT_WEAR = 0.5;
/** Where the look changes: rough below this much left, nearly worn out below that. */
export const ROUGH = 60, WORN = 20;
/** Everything that wears, for the icons' three looks. */
export const WEAR_IDS: string[] = [...Object.keys(WEARS), ...Object.keys(WEAR).filter((id) => WEAR[id].cover || WEAR[id].feet)];
export const wears = (id: string) => id in WEARS || !!WEAR[id]?.cover || !!WEAR[id]?.feet;
/** 0 sound, 1 rough, 2 nearly worn out. */
export const wearLook = (w?: number) => (w === undefined || w > ROUGH ? 0 : w > WORN ? 1 : 2);
/** The icon frame for a thing as worn as this. */
export const wearFrame = (id: string, w?: number) => { const l = wearLook(w); return l && wears(id) ? `${id}#${l}` : id; };

/** What can be made anew, if it breaks. */
export const RECIPES_MADE = new Set(RECIPES.filter((r) => !r.upgrade && !r.dye).map((r) => r.out));
/** Where it's mended, the Expertise that helps, and what it takes (some of what it was made from). */
export function mendOf(id: string): { at: Station; ex: string; needs: [string, number][] } {
  const r = RECIPES.find((x) => x.out === id && !x.upgrade && !x.dye);
  const metal = r?.at === "forge" || ["hoe", "axe", "mattock", "sickle", "spear", "sword", "Kopis", "SilverDagger", "Labrys", "Corinthian", "Cuirass", "ScaleCuirass", "Greaves", "Aspis"].includes(id);
  const cloth = r?.at === "loom" || id === "Linothorax";
  const at: Station = metal ? "forge" : cloth ? "loom" : "workbench";
  const ex = metal ? (WEAR[id] ? "armorsmith" : "weaponsmith") : cloth ? "weaving" : WEAR[id] ? "armorsmith" : "woodworking";
  let needs: [string, number][] = (r?.needs ?? []).filter(([m]) => ITEMS[m] && ITEMS[m].kind !== "find").slice(0, 2).map(([m, n]) => [m, Math.max(1, Math.ceil(n * 0.4))]);
  if (!needs.length) needs = metal ? [["Copper", 1], ["Wood", 1]] : cloth ? [["Cloth", 1]] : WEAR[id] ? [["Hide", 1], ["Fiber", 1]] : [["Wood", 1], ["Fiber", 1]];
  return { at, ex, needs };
}
