import '../story'; // registers every scenario
import { runAction } from './actions';
import { ageUp, refreshEncounters } from './aging';
import { BALANCE } from './balance';
import type { CityId } from './bestiary';
import { canExplore, canTravel, CITIES, cityOf, travelCost } from './cities';
import { readyWard } from './bestiary';
import { applyJob } from './careers';
import { canHunt, inPrison } from './combat';
import { canSign, releaseAll } from './contracts';
import { Rng } from './rng';
import { chooseOption, continueScene, startScene } from './scenes';
import { addLog, clamp } from './stats';
import type { Command, DeathCause, GameState } from './types';

export function deathCause(s: GameState): DeathCause | undefined {
  if (s.stats.health <= 0) {
    if (s.flags.murdered) return 'death.murdered';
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

export function resolveDeath(s: GameState, rng: Rng): GameState {
  if (!s.alive) return s;
  const cause = deathCause(s);
  if (!cause) return s;
  const ward = cause !== 'death.lifespan' && cause !== 'death.sanity' ? readyWard(s) : undefined;
  if (ward) {
    const n: GameState = { ...s, stats: { ...s.stats, health: 12 }, counters: { ...s.counters, [`ward:${ward[0]}`]: s.age }, flags: { ...s.flags, diedInCombat: false, diedToContract: false, murdered: false, bloodStarved: false } };
    return addLog(n, { key: 'kit.deathward', ref: ward[0] });
  }
  const F = BALANCE.fiend;
  const canRise = s.species === 'human' && !s.flags.revived && s.age >= 12 && cause !== 'death.sanity' && cause !== 'death.lifespan';
  if (canRise && rng.chance(F.reviveChance)) {
    const extra = rng.int(F.extraYears[0], F.extraYears[1]);
    let n: GameState = releaseAll(s); // contracts end with the original owner
    n = {
      ...n,
      species: 'fiend',
      stats: { ...n.stats, health: 60, sanity: clamp(n.stats.sanity, 30, 60), smarts: Math.min(n.stats.smarts, F.smartsCap) },
      lifespan: n.age + extra,
      blood: 50,
      flags: { ...n.flags, revived: true, diedInCombat: false, diedToContract: false, bloodStarved: false, murdered: false },
      career: n.career.track === 'hunter_public' ? { track: 'none', rank: 0, performance: 0, years: 0 } : n.career,
    };
    return addLog(n, { key: 'species.fiend_revival', ref: cause });
  }
  return addLog({ ...s, alive: false, causeOfDeath: cause, energy: 0, offers: [], targets: [], scene: null, sceneQueue: [] }, { key: cause });
}

const MILESTONES: Record<string, string> = {
  'edu.primary': 'ms.edu.primary', 'edu.secondary': 'ms.edu.secondary', 'edu.higher': 'ms.edu.higher',
  'life.prison': 'ms.prison', 'life.released': 'ms.released', 'people.died_old': 'ms.died_old',
  'body.regrown': 'ms.regrown', 'species.starving': 'ms.starving',
};

function spend(s: GameState): GameState {
  return { ...s, energy: s.energy - 1 };
}

/**
 * The single entry point for the UI: (state, command) -> new state.
 * While a scene is playing only 'choose' and 'continue' are accepted.
 */
export function dispatch(state: GameState, cmd: Command): GameState {
  if (!state.alive) return state;
  const rng = new Rng(state.rng);
  let s: GameState = state;
  if (state.scene && cmd.type !== 'choose' && cmd.type !== 'continue') return state;

  switch (cmd.type) {
    case 'ageUp': {
      s = ageUp(state, rng);
      if (s.alive && s.age % 10 === 0 && s.age <= 100) s = startScene(s, { scenario: `bday.${s.age}`, vars: {} });
      break;
    }
    case 'action':
      s = runAction(state, cmd.id, rng);
      // every action has a story: a short scene plays after it, if one is written for it
      if (s.energy < state.energy && cmd.id !== 'quitJob') s = startScene(s, { scenario: `act.${cmd.id}`, vars: {} });
      break;
    case 'pursue': {
      // You never just sign: tracking a rumour starts a story that may end in a contract.
      const offer = state.offers[cmd.index];
      const chk = canSign(state, offer);
      s = chk.ok ? startScene(spend(state), { scenario: 'pursuit', vars: { devil: offer.devil.id } }) : addLog(state, { key: 'fail.contract', ref: chk.reason });
      break;
    }
    case 'hunt': {
      const devil = state.targets[cmd.index];
      const chk = canHunt(state, devil);
      s = chk.ok ? startScene(spend(state), { scenario: 'hunt', vars: { devil: devil.id, adv: 0 } }) : addLog(state, { key: 'fail.hunt', ref: chk.reason });
      break;
    }
    case 'interact': {
      const npc = state.relationships.find((r) => r.id === cmd.id && r.alive);
      const reason = !npc ? 'req.relationship' : state.energy < 1 ? 'req.energy' : state.age < 4 ? 'req.age' : inPrison(state) && npc.role !== 'devil_companion' ? 'req.prison' : '';
      s = reason ? addLog(state, { key: 'fail.action', ref: `interact|${reason}` }) : startScene(spend(state), { scenario: npc!.role === 'devil_companion' ? 'rel.companion' : 'rel.interact', vars: { npc: npc!.id } });
      break;
    }
    case 'applyJob':
      s = applyJob(state, cmd.track);
      break;
    case 'choose':
      s = chooseOption(state, cmd.option, rng);
      break;
    case 'continue':
      s = continueScene(state);
      break;
    case 'travel': {
      const to = cmd.city as CityId;
      const chk = CITIES[to] ? canTravel(state, to) : { ok: false, reason: 'req.city' };
      if (!chk.ok) { s = addLog(state, { key: 'fail.action', ref: `travel|${chk.reason}` }); break; }
      const cost = travelCost(cityOf(state), to);
      s = refreshEncounters({ ...spend(state), city: to, money: state.money - cost, counters: { ...state.counters, [`visited:${to}`]: state.age } }, rng);
      s = addLog(s, { key: 'travel.arrive', ref: to });
      s = startScene(s, { scenario: `city.${to}`, vars: { arrive: 1 } });
      break;
    }
    case 'explore': {
      const chk = canExplore(state);
      s = chk.ok ? startScene(spend(state), { scenario: `city.${cityOf(state)}`, vars: {} }) : addLog(state, { key: 'fail.action', ref: `explore|${chk.reason}` });
      break;
    }
  }
  // milestones have stories: a scene for each life moment logged by this command
  if (s.log !== state.log) {
    const last = state.log[state.log.length - 1];
    const fresh = s.log.slice(s.log.indexOf(last) + 1);
    for (const e of fresh) if (MILESTONES[e.key]) s = startScene(s, { scenario: MILESTONES[e.key], vars: {} });
  }
  s = resolveDeath(s, rng);
  return { ...s, rng: rng.state };
}
