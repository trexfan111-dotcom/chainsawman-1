import { BALANCE } from './balance';
import type { Rng } from './rng';
import { clamp } from './stats';
import type { Devil } from './types';

/**
 * Fear concepts: a devil's strength comes from how much humanity fears its concept.
 * `fear` is the [min, max] range a devil of that concept rolls in. Keys only — the
 * content layer gives them names. Add rows to add devil kinds.
 */
export interface Concept {
  key: string;
  fear: [number, number];
  weight: number; // how common
}

export const CONCEPTS: readonly Concept[] = [
  { key: 'fear.insects', fear: [5, 25], weight: 10 },
  { key: 'fear.rot', fear: [10, 30], weight: 8 },
  { key: 'fear.dark_water', fear: [15, 40], weight: 7 },
  { key: 'fear.needles', fear: [10, 35], weight: 7 },
  { key: 'fear.dogs', fear: [10, 30], weight: 8 },
  { key: 'fear.heights', fear: [20, 45], weight: 6 },
  { key: 'fear.fire', fear: [35, 65], weight: 5 },
  { key: 'fear.firearms', fear: [55, 85], weight: 3 },
  { key: 'fear.disease', fear: [50, 80], weight: 3 },
  { key: 'fear.falling', fear: [40, 70], weight: 3 },
  { key: 'fear.war', fear: [70, 95], weight: 1.2 },
  { key: 'fear.death', fear: [80, 100], weight: 0.4 },
  { key: 'fear.darkness', fear: [85, 100], weight: 0.3 },
];

export function devilPower(fear: number): number {
  return BALANCE.combat.devilBasePower + fear * BALANCE.combat.devilPowerPerFear;
}

/**
 * Generate a devil. `bias` (0..1) shifts rolls toward stronger concepts, used to scale
 * hunt targets with the player's rank/notoriety.
 */
export function generateDevil(rng: Rng, id: string, bias = 0): Devil {
  const concept = rng.weighted(CONCEPTS, (c) => c.weight * (1 + bias * (c.fear[0] / 25)))!;
  const fear = Math.round(clamp(rng.int(concept.fear[0], concept.fear[1]), 1, 100));
  return {
    id,
    concept: concept.key,
    fear,
    hp: Math.round(20 + fear * 1.5),
    power: Math.round(devilPower(fear)),
  };
}
