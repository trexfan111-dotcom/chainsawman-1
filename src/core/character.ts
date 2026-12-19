import { BALANCE } from './balance';
import { Rng } from './rng';
import { clamp, maxEnergy } from './stats';
import type { GameState } from './types';

export const SAVE_VERSION = 1;

/** Pure: a newborn rolled from `seed`. */
export function createCharacter(seed: number): GameState {
  const rng = new Rng(seed);
  const roll = (mean: number, spread: number) => Math.round(clamp(rng.around(mean, spread)));
  const lifespan = rng.int(BALANCE.baseLifespan[0], BALANCE.baseLifespan[1]);
  const state: GameState = {
    version: SAVE_VERSION,
    seed: seed >>> 0,
    rng: 0,
    age: 0,
    alive: true,
    species: 'human',
    stats: {
      health: roll(80, 20),
      sanity: roll(75, 20),
      strength: roll(10, 8),
      smarts: roll(15, 12),
      looks: roll(50, 40),
      resolve: roll(20, 15),
    },
    money: 0,
    lifespan,
    blood: 0,
    notoriety: 0,
    bodyParts: { leftEye: true, rightEye: true, leftArm: true, rightArm: true, leftLeg: true, rightLeg: true, taste: true, hearing: true },
    contracts: [],
    career: { track: 'none', rank: 0, performance: 0, years: 0 },
    education: 0,
    relationships: [
      { id: 'r1', role: 'parent', bond: rng.int(30, 90), alive: true },
      { id: 'r2', role: 'parent', bond: rng.int(30, 90), alive: rng.chance(0.85) },
    ],
    devilsSlain: 0,
    fearSlain: 0,
    bestRank: 0,
    energy: maxEnergy(0),
    offers: [],
    targets: [],
    flags: {},
    counters: { baseLifespan: lifespan },
    nextId: 3,
    log: [{ age: 0, key: 'life.born' }],
  };
  state.rng = rng.state;
  return state;
}
