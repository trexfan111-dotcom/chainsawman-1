import { runAction } from './actions';
import { ageUp } from './aging';
import { BALANCE } from './balance';
import { applyJob } from './careers';
import { hunt } from './combat';
import { signContract } from './contracts';
import { Rng } from './rng';
import { addLog, clamp } from './stats';
import type { Command, DeathCause, GameState } from './types';

/** Pure: why would this state be dead right now? */
export function deathCause(s: GameState): DeathCause | undefined {
  if (s.stats.health <= 0) {
    if (s.flags.bloodStarved) return 'death.blood_starved';
    if (s.flags.diedToContract) return 'death.contract';
    if (s.flags.diedInCombat) return 'death.combat';
    return 'death.health';
  }
  if (s.stats.sanity <= 0) return 'death.sanity';
  if (s.age >= s.lifespan) {
    const base = s.counters.baseLifespan ?? s.lifespan;
    return s.lifespan < base && s.contracts.some((c) => c.payment.kind === 'lifespan') ? 'death.contract' : 'death.lifespan';
  }
  return undefined;
}

/** Death, with a one-time chance to rise again as a fiend. */
export function resolveDeath(s: GameState, rng: Rng): GameState {
  if (!s.alive) return s;
  const cause = deathCause(s);
  if (!cause) return s;
  const F = BALANCE.fiend;
  const canRise = s.species === 'human' && !s.flags.revived && s.age >= 12 && cause !== 'death.sanity' && cause !== 'death.lifespan';
  if (canRise && rng.chance(F.reviveChance)) {
    const extra = rng.int(F.extraYears[0], F.extraYears[1]);
    const n: GameState = {
      ...s,
      species: 'fiend',
      stats: { ...s.stats, health: 60, sanity: clamp(s.stats.sanity, 30, 60), smarts: Math.min(s.stats.smarts, F.smartsCap) },
      lifespan: s.age + extra,
      blood: 50,
      contracts: [], // contracts end with the original owner
      flags: { ...s.flags, revived: true, diedInCombat: false, diedToContract: false, bloodStarved: false },
      career: s.career.track === 'hunter_public' ? { track: 'none', rank: 0, performance: 0, years: 0 } : s.career,
    };
    return addLog(n, { key: 'species.fiend_revival', ref: cause });
  }
  return addLog({ ...s, alive: false, causeOfDeath: cause, energy: 0, offers: [], targets: [] }, { key: cause });
}

/**
 * The single entry point for the UI: (state, command) -> new state.
 * Deterministic: the RNG state is read from and written back to the game state.
 */
export function dispatch(state: GameState, cmd: Command): GameState {
  if (!state.alive) return state;
  const rng = new Rng(state.rng);
  let s: GameState;
  switch (cmd.type) {
    case 'ageUp':
      s = ageUp(state, rng);
      break;
    case 'action':
      s = runAction(state, cmd.id, rng);
      break;
    case 'signContract':
      s = signContract(state, cmd.index);
      break;
    case 'hunt':
      s = hunt(state, cmd.index, rng);
      break;
    case 'applyJob':
      s = applyJob(state, cmd.track);
      break;
  }
  s = resolveDeath(s, rng);
  return { ...s, rng: rng.state };
}
