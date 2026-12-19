import { BALANCE } from './balance';
import { tierOf } from './bestiary';
import type { Rng } from './rng';
import { clamp } from './stats';
import type { Devil, DevilRecord, GameState } from './types';
import { MINOR_DEVILS } from '../story/devils/roster2';
import { NEW_CANON } from '../story/devils/canonAll';
import '../content/bestiary/kits';

/**
 * The roster: every devil is a unique individual born from one fear. Its record in
 * GameState.devils tracks whether it is free, bound to the player by contract, or dead
 * (and when it will be reborn). A contracted devil never shows up as a hunt target.
 */
export interface Concept {
  key: string;
  fear: [number, number];
  weight: number;
  /** Canon devils: rare, one of a kind, never reborn once slain, contracts are permanent. */
  canon?: boolean;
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

  // ---- fifty more unique minor devils ----
  ...MINOR_DEVILS.map((d) => ({ key: d.key, fear: d.fear, weight: d.weight })),

  // ---- canon devils (never drawn; censored in art) ----
  { key: 'fear.fox', fear: [45, 65], weight: 3, canon: true },
  { key: 'fear.ghost', fear: [42, 62], weight: 3, canon: true },
  { key: 'fear.angel', fear: [55, 75], weight: 2.5, canon: true },
  { key: 'fear.future', fear: [60, 80], weight: 2.5, canon: true },
  { key: 'fear.curse', fear: [60, 80], weight: 2.5, canon: true },
  { key: 'fear.famine', fear: [84, 98], weight: 1, canon: true },
  { key: 'fear.gun', fear: [92, 100], weight: 0.8, canon: true },
  { key: 'fear.war', fear: [90, 100], weight: 0.8, canon: true },
  { key: 'fear.chainsaw', fear: [95, 100], weight: 0.5, canon: true },
  { key: 'fear.darkness', fear: [96, 100], weight: 0.5, canon: true },
  { key: 'fear.death', fear: [98, 100], weight: 0.3, canon: true },
  { key: 'fear.control', fear: [95, 100], weight: 0.5, canon: true },
  ...NEW_CANON.map((c) => ({ key: c.key, fear: c.fear, weight: c.weight, canon: true })),
];

export const isCanon = (key: string) => !!conceptOfRaw(key)?.canon;
function conceptOfRaw(key: string) {
  return CONCEPTS.find((c) => c.key === key);
}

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
  // Canon devils are rare, but when one surfaces it takes priority over everything else.
  // Primal devils (tier 5) almost never surface on their own.
  const canonPool = pool.filter((c) => c.canon && (tierOf(c.key) < 5 || rng.chance(BALANCE.canon.primalChance)));
  const canonChance = BALANCE.canon.chance + bias * BALANCE.canon.biasBonus;
  const fromCanon = canonPool.length > 0 && rng.chance(canonChance);
  const c = rng.weighted(fromCanon ? canonPool : pool.filter((x) => !x.canon), (x) => x.weight * (1 + bias * (x.fear[0] / 25)));
  if (!c) return [undefined, state];
  const [rec, s] = ensureDevil(state, c.key, rng);
  return [devilFrom(c.key, rec.fear), s];
}

/** Legacy helper used by tests: a devil of a random concept, ignoring world state. */
export function generateDevil(rng: Rng, _id: string, bias = 0): Devil {
  const c = rng.weighted(CONCEPTS.filter((x) => !x.canon), (x) => x.weight * (1 + bias * (x.fear[0] / 25)))!;
  return devilFrom(c.key, Math.round(clamp(rng.int(c.fear[0], c.fear[1]), 1, 100)));
}

/** Every devil exists exactly once per world: slain devils are never reborn. Kept as a no-op hook. */
export function rebirths(state: GameState, _rng: Rng): GameState {
  return state;
}
export function rebirthsLegacy(state: GameState, rng: Rng): GameState {
  let s = state;
  for (const [key, rec] of Object.entries(state.devils)) {
    if (isCanon(key)) continue; // canon devils do not come back in this lifetime
    if (rec.status === 'slain' && rec.returnsAt !== undefined && s.age >= rec.returnsAt) {
      const c = conceptOf(key);
      const fear = c ? rng.int(c.fear[0], c.fear[1]) : rec.fear;
      s = setDevil(s, key, { status: 'free', fear, returnsAt: undefined, known: false });
    }
  }
  return s;
}
