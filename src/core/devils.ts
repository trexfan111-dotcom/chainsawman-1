import { BALANCE } from './balance';
import type { Rng } from './rng';
import { clamp } from './stats';
import type { Devil, DevilRecord, GameState } from './types';

/**
 * The roster: every devil is a unique individual born from one fear. Its record in
 * GameState.devils tracks whether it is free, bound to the player by contract, or dead
 * (and when it will be reborn). A contracted devil never shows up as a hunt target.
 */
export interface Concept {
  key: string;
  fear: [number, number];
  weight: number;
}

export const CONCEPTS: readonly Concept[] = [
  { key: 'fear.vending', fear: [5, 18], weight: 10 },
  { key: 'fear.umbrella', fear: [10, 26], weight: 9 },
  { key: 'fear.hounds', fear: [14, 32], weight: 8 },
  { key: 'fear.needles', fear: [15, 34], weight: 8 },
  { key: 'fear.elevator', fear: [20, 40], weight: 7 },
  { key: 'fear.ringing', fear: [26, 46], weight: 6 },
  { key: 'fear.vertigo', fear: [30, 52], weight: 6 },
  { key: 'fear.drowning', fear: [34, 58], weight: 5 },
  { key: 'fear.last_train', fear: [36, 60], weight: 5 },
  { key: 'fear.mirror', fear: [40, 64], weight: 4 },
  { key: 'fear.ember', fear: [45, 70], weight: 4 },
  { key: 'fear.plague', fear: [55, 80], weight: 2.5 },
  { key: 'fear.tremor', fear: [62, 88], weight: 2 },
  { key: 'fear.air_raid', fear: [74, 94], weight: 1.2 },
  { key: 'fear.grave', fear: [84, 100], weight: 0.5 },
  { key: 'fear.blackout', fear: [86, 100], weight: 0.4 },
];

export const conceptOf = (key: string) => CONCEPTS.find((c) => c.key === key);

export function devilPower(fear: number): number {
  return BALANCE.combat.devilBasePower + fear * BALANCE.combat.devilPowerPerFear;
}

export function devilFrom(key: string, fear: number): Devil {
  return { id: key, concept: key, fear, hp: Math.round(20 + fear * 1.5), power: Math.round(devilPower(fear)) };
}

/** The devil's record, rolling its fear the first time it is met. */
export function ensureDevil(state: GameState, key: string, rng: Rng): [DevilRecord, GameState] {
  const existing = state.devils[key];
  if (existing) return [existing, state];
  const c = conceptOf(key);
  const fear = c ? Math.round(clamp(rng.int(c.fear[0], c.fear[1]), 1, 100)) : 30;
  const rec: DevilRecord = { status: 'free', fear };
  return [rec, { ...state, devils: { ...state.devils, [key]: rec } }];
}

export function setDevil(state: GameState, key: string, patch: Partial<DevilRecord>): GameState {
  const cur = state.devils[key] ?? { status: 'free', fear: 30 };
  return { ...state, devils: { ...state.devils, [key]: { ...cur, ...patch } } };
}

export const isFree = (state: GameState, key: string) => (state.devils[key]?.status ?? 'free') === 'free';

/**
 * Pick a free devil (not contracted, not dead, not in `exclude`).
 * `bias` (0..1) shifts the pick toward stronger concepts.
 */
export function pickFreeDevil(state: GameState, rng: Rng, bias = 0, exclude: string[] = []): [Devil | undefined, GameState] {
  const pool = CONCEPTS.filter((c) => isFree(state, c.key) && !exclude.includes(c.key));
  const c = rng.weighted(pool, (x) => x.weight * (1 + bias * (x.fear[0] / 25)));
  if (!c) return [undefined, state];
  const [rec, s] = ensureDevil(state, c.key, rng);
  return [devilFrom(c.key, rec.fear), s];
}

/** Legacy helper used by tests: a devil of a random concept, ignoring world state. */
export function generateDevil(rng: Rng, _id: string, bias = 0): Devil {
  const c = rng.weighted(CONCEPTS, (x) => x.weight * (1 + bias * (x.fear[0] / 25)))!;
  return devilFrom(c.key, Math.round(clamp(rng.int(c.fear[0], c.fear[1]), 1, 100)));
}

/** Slain devils are reborn after a while (fear re-rolled). */
export function rebirths(state: GameState, rng: Rng): GameState {
  let s = state;
  for (const [key, rec] of Object.entries(state.devils)) {
    if (rec.status === 'slain' && rec.returnsAt !== undefined && s.age >= rec.returnsAt) {
      const c = conceptOf(key);
      const fear = c ? rng.int(c.fear[0], c.fear[1]) : rec.fear;
      s = setDevil(s, key, { status: 'free', fear, returnsAt: undefined, known: false });
    }
  }
  return s;
}
