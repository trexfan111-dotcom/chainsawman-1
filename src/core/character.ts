import { BIRTH_WEIGHTS, CITY_IDS } from './cities';
import { BALANCE } from './balance';
import { rollGender, rollName } from './names';
import { makeNpc } from './people';
import { Rng } from './rng';
import { clamp, maxEnergy } from './stats';
import type { GameState, Gender } from './types';

export const SAVE_VERSION = 4;

/** Pure: a newborn rolled from `seed`, with a Japanese name and two named parents. */
/** A new life. `gender` lets the player choose; otherwise it is rolled. */
export function createCharacter(seed: number, choice?: Gender): GameState {
  const rng = new Rng(seed);
  const roll = (mean: number, spread: number) => Math.round(clamp(rng.around(mean, spread)));
  const lifespan = rng.int(BALANCE.baseLifespan[0], BALANCE.baseLifespan[1]);
  const rolled = rollGender(rng); // always consume the roll so a choice never shifts the rest of the life
  const gender = choice ?? rolled;
  const name = rollName(rng, gender);
  let state: GameState = {
    version: SAVE_VERSION,
    seed: seed >>> 0,
    rng: 0,
    given: name.given,
    family: name.family,
    gender,
    look: rng.int(1, 2 ** 30),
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
    relationships: [],
    devils: {},
    devilsSlain: 0,
    fearSlain: 0,
    bestRank: 0,
    energy: maxEnergy(0),
    offers: [],
    targets: [],
    flags: {},
    counters: { baseLifespan: lifespan },
    nextId: 1,
    log: [{ age: 0, key: 'life.born' }],
    scene: null,
    sceneQueue: [],
    marks: [],
    wounds: [],
    arcs: [],
  };
  state = makeNpc(state, rng, { role: 'parent', gender: 'f', family: name.family, ageOffset: rng.int(20, 38), bond: rng.int(30, 90) })[1];
  const [father, s2] = makeNpc(state, rng, { role: 'parent', gender: 'm', family: name.family, ageOffset: rng.int(22, 42), bond: rng.int(30, 90) });
  state = rng.chance(0.85) ? s2 : { ...s2, relationships: s2.relationships.map((r) => (r.id === father.id ? { ...r, alive: false } : r)) };
  // birthplace uses its own stream so it never shifts the rest of the life's randomness
  state.city = new Rng(seed ^ 0x51c17).weighted(CITY_IDS, (c) => BIRTH_WEIGHTS[c]) ?? 'tokyo';
  state.rng = rng.state;
  return state;
}
