/**
 * Tending (Oikos): every watering is a roll of the d12 against your farming skill, and the rolls add up to how a
 * planting does. A poor farmer's crops often sicken and die, or come in poor; only a skilled hand that Demeter
 * favors brings in excellent crops with any regularity.
 *
 *  skill = Oikos + Demeter's boon (−4 to +4) + half your Farming (rounded up)
 *  d12 ≤ a third of skill: deft (+2) · ≤ skill: good (+1) · above it: poor (−1) · a 12 always goes badly
 *
 * The crop's standing is the mean of its rolls. It can wither on any night, more likely the worse it is doing; at
 * harvest the mean (with the hour, the signs, the Naiad's water, and less for dry nights) sets its quality, 0–3.
 * Rain, a friend's watering, a song or a god's water are the land's own tending: a roll at LAND_SKILL + Demeter.
 */
import type { CropRec } from "./state";

export const LAND_SKILL = 5;
/** Quality bars on a crop's standing: excellent, fine, ordinary (below that, poor). */
export const BAR_EXCELLENT = 1.15, BAR_FINE = 0.4, BAR_ORDINARY = -0.1;
/** A bonus to the standing at harvest: each of sown in the god's hour, sown by the signs, the Naiad's water. */
export const TEND_BONUS = 0.25;
/** Less at harvest for each night the soil went dry. */
export const DRY_COST = 0.1;
/** Below this standing a crop looks sickly. */
export const SICKLY = -0.2;

export function tendSkill(oikos: number, demeter: number, farming: number) { return Math.max(1, oikos + demeter + Math.ceil(farming / 2)); }

/** One roll of tending: what it adds to the crop's standing. */
export function tendRoll(skill: number, r = 1 + Math.floor(Math.random() * 12)): { r: number; x: number } {
  if (r === 12) return { r, x: -1 };
  if (r <= Math.max(1, Math.floor(skill / 3))) return { r, x: 2 };
  if (r <= skill) return { r, x: 1 };
  return { r, x: -1 };
}

/**
 * Tend a crop once (no more than once a day): returns the roll, or null if it was already tended today. (Dec 27,
 * George: watering shouldn't show its effect till the next day.) The roll waits in pend/pends and settles into the
 * crop's standing overnight (settle, from G.sleep), so a plant doesn't yellow under your jar.
 */
export function tend(c: CropRec, skill: number, day: number, r?: number) {
  if (c.tendDay === day) return null;
  const t = tendRoll(skill, r);
  c.pend = (c.pend ?? 0) + t.x; c.pends = (c.pends ?? 0) + 1; c.tendDay = day;
  return t;
}
/** Overnight: the day's tending shows. */
export function settle(c: CropRec) {
  if (!c.pends) return;
  c.tend = (c.tend ?? 0) + (c.pend ?? 0); c.tends = (c.tends ?? 0) + c.pends; c.pend = 0; c.pends = 0;
}

/** How a crop is doing: the mean of its tending (0 before any). */
export function standing(c: CropRec) { return c.tends ? (c.tend ?? 0) / c.tends : 0; }

/**
 * The chance it withers tonight: small for a thriving crop, more the worse it does. Demeter's grace (4+) takes
 * away the small, ever-present risk; her protection (warded) keeps her fields from failing at all.
 */
export function witherChance(c: CropRec, grace: number, warded: boolean) {
  if (warded || !c.tends) return 0;
  return (grace >= 4 ? 0 : 0.003) + 0.02 * Math.max(0, 0.5 - standing(c));
}

/** Its quality at harvest, 0 (poor) to 3 (excellent). */
export function harvestQuality(c: CropRec) {
  settle(c); // (a watering today still counts at the harvest)
  const m = standing(c) + TEND_BONUS * ((c.hourBonus ? 1 : 0) + (c.sign ? 1 : 0) + (c.nymph ? 1 : 0)) - DRY_COST * c.dryNights;
  return m >= BAR_EXCELLENT ? 3 : m >= BAR_FINE ? 2 : m >= BAR_ORDINARY ? 1 : 0;
}

/** What you see when you look it over. */
export function lookOf(c: CropRec) {
  if (!c.tends) return "";
  const m = standing(c);
  return m >= BAR_EXCELLENT ? " It is thriving." : m >= BAR_FINE ? " It looks strong." : m >= BAR_ORDINARY ? " It's doing well enough." : m >= -0.6 ? " It looks thin and yellowed." : " It is sickly, and may not last.";
}

/** Start a crop's tending over (a regrowing crop, after it is picked). */
export function retend(c: CropRec) { c.tend = 0; c.tends = 0; c.pend = 0; c.pends = 0; }
