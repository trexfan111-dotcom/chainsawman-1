/**
 * Physical and mental traits. They are derived deterministically from a person's seed
 * (no save data needed), shape their portrait, and change the odds of every check.
 * Devils have temperaments drawn from the same vocabulary, so a shy player can
 * resonate with a shy (or kind, or calm) devil.
 */
import { Rng } from './rng';
import type { GameState, MentalTrait, PhysicalTrait, Relationship, StatKey } from './types';

export const MENTAL: MentalTrait[] = ['shy', 'bold', 'kind', 'cruel', 'cunning', 'reckless', 'calm', 'jealous', 'cheerful', 'cold', 'ambitious', 'loyal', 'violent'];
export const PHYSICAL: PhysicalTrait[] = ['tall', 'short', 'athletic', 'frail', 'stocky', 'scarred', 'freckled', 'glasses', 'tattooed', 'pierced', 'eyepatch'];

const MENTAL_CONFLICT: [MentalTrait, MentalTrait][] = [['shy', 'bold'], ['kind', 'cruel'], ['calm', 'reckless'], ['cheerful', 'cold'], ['loyal', 'cunning'], ['kind', 'violent'], ['shy', 'violent'], ['calm', 'violent']];
const PHYS_GROUPS: PhysicalTrait[][] = [['tall', 'short'], ['athletic', 'frail', 'stocky']];

function pickDistinct<T>(rng: Rng, pool: readonly T[], n: number, clash: (a: T, b: T) => boolean, seed: T[] = []): T[] {
  const out = [...seed];
  for (let guard = 0; out.length < n && guard < 50; guard++) {
    const x = rng.pick(pool);
    if (!out.includes(x) && !out.some((o) => clash(o, x))) out.push(x);
  }
  return out;
}

const mentalClash = (a: MentalTrait, b: MentalTrait) => MENTAL_CONFLICT.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const physClash = (a: PhysicalTrait, b: PhysicalTrait) => PHYS_GROUPS.some((g) => g.includes(a) && g.includes(b));

/** Two physical traits from a look seed. */
export function physicalOf(look: number): PhysicalTrait[] {
  return pickDistinct(new Rng(look ^ 0x9e3779b9), PHYSICAL, 2, physClash);
}

export function playerMental(s: GameState): MentalTrait[] {
  return pickDistinct(new Rng(s.seed ^ 0x85ebca6b), MENTAL, 2, mentalClash);
}
export function playerPhysical(s: GameState): PhysicalTrait[] {
  const base = physicalOf(s.look);
  // losing an eye in this world shows
  if ((!s.bodyParts.leftEye || !s.bodyParts.rightEye) && !base.includes('eyepatch')) return [base[0], 'eyepatch'];
  return base;
}

export function npcMental(r: Relationship): MentalTrait[] {
  return pickDistinct(new Rng(r.look ^ 0x27d4eb2f), MENTAL, 2, mentalClash, [r.trait]);
}
export const npcPhysical = (r: Relationship) => physicalOf(r.look);

/** How each trait shifts checks of each stat (in points on the 0–100 scale). */
export const TRAIT_EFFECTS: Record<MentalTrait | PhysicalTrait, Partial<Record<StatKey, number>>> = {
  shy: { looks: -6, smarts: 4 },
  bold: { resolve: 8, looks: 3 },
  kind: { looks: 5 },
  cruel: { resolve: 4, looks: -4 },
  cunning: { smarts: 8 },
  reckless: { strength: 6, resolve: -4 },
  calm: { resolve: 6 },
  jealous: { smarts: 2 },
  cheerful: { looks: 6 },
  cold: { resolve: 4, looks: -3 },
  ambitious: { smarts: 3, resolve: 3 },
  loyal: { resolve: 3 },
  violent: { strength: 6, looks: -4 },
  tall: { strength: 4, looks: 2 },
  short: { smarts: 2 },
  athletic: { strength: 8 },
  frail: { strength: -8, smarts: 4 },
  stocky: { strength: 5 },
  scarred: { resolve: 3, looks: -3 },
  freckled: { looks: 3 },
  glasses: { smarts: 5 },
  tattooed: { resolve: 2 },
  pierced: { looks: 2 },
  eyepatch: { resolve: 4, smarts: -2 },
};

export function traitBonus(s: GameState, stat: StatKey): number {
  return [...playerMental(s), ...playerPhysical(s)].reduce((sum, t) => sum + (TRAIT_EFFECTS[t]?.[stat] ?? 0), 0);
}

const COMPLEMENT: Record<MentalTrait, MentalTrait[]> = {
  shy: ['kind', 'calm'], bold: ['ambitious', 'reckless'], kind: ['shy', 'loyal'], cruel: ['cunning', 'cold'], cunning: ['cruel', 'ambitious'],
  reckless: ['bold', 'violent'], calm: ['cold', 'shy'], jealous: ['loyal', 'cold'], cheerful: ['kind', 'reckless'], cold: ['calm', 'cruel'],
  ambitious: ['cunning', 'bold'], loyal: ['kind', 'jealous'], violent: ['reckless', 'cruel'],
};
const CLASH: Record<MentalTrait, MentalTrait[]> = {
  shy: ['bold', 'violent'], bold: ['shy', 'calm'], kind: ['cruel', 'violent'], cruel: ['kind'], cunning: ['loyal'], reckless: ['calm'],
  calm: ['reckless', 'violent'], jealous: ['cheerful'], cheerful: ['cold', 'jealous'], cold: ['cheerful'], ambitious: ['shy'], loyal: ['cunning'], violent: ['kind', 'shy'],
};

/** How well the player's personality fits a devil's temperament. */
export function resonance(s: GameState, temper: MentalTrait | undefined): { bonus: number; why: string } {
  if (!temper) return { bonus: 0, why: '' };
  const mine = playerMental(s);
  if (mine.includes(temper)) return { bonus: 15, why: `your ${temper} nature mirrors its own` };
  const comp = mine.find((m) => COMPLEMENT[temper].includes(m));
  if (comp) return { bonus: 8, why: `your ${comp} nature suits its ${temper} temper` };
  const clash = mine.find((m) => CLASH[temper].includes(m));
  if (clash) return { bonus: -10, why: `your ${clash} nature grates on its ${temper} temper` };
  return { bonus: 0, why: '' };
}

/** Default facial expression for a personality, used when a scene does not ask for one. */
export function moodFor(traits: MentalTrait[]): 'shy' | 'smirk' | 'happy' | 'neutral' {
  if (traits.includes('shy')) return 'shy';
  if (traits.includes('cruel') || traits.includes('bold') || traits.includes('cunning')) return 'smirk';
  if (traits.includes('cheerful') || traits.includes('kind')) return 'happy';
  return 'neutral';
}

export const MENTAL_DESC: Record<MentalTrait, string> = {
  shy: 'Shy: speaks softly, avoids eyes, notices everything.',
  bold: 'Bold: walks into rooms like they own them.',
  kind: 'Kind: forgives easily, hard to anger.',
  cruel: 'Cruel: enjoys other people\'s pain a little too much.',
  cunning: 'Cunning: always three moves ahead.',
  reckless: 'Reckless: acts first, regrets later.',
  calm: 'Calm: unshakeable, even in a devil\'s gaze.',
  jealous: 'Jealous: watches who you spend time with.',
  cheerful: 'Cheerful: brightens every room.',
  cold: 'Cold: guarded and difficult to read.',
  ambitious: 'Ambitious: always reaching for the next rung.',
  loyal: 'Loyal: will follow you into hell.',
  violent: 'Violent: dangerous as an enemy, harder to beat.',
};

export const PHYSICAL_DESC: Record<PhysicalTrait, string> = {
  tall: 'Tall', short: 'Short', athletic: 'Athletic build', frail: 'Frail build', stocky: 'Stocky build', scarred: 'Scarred face',
  freckled: 'Freckled', glasses: 'Wears glasses', tattooed: 'Tattooed', pierced: 'Piercings', eyepatch: 'Eyepatch',
};
