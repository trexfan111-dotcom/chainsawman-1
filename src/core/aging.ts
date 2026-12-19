import { BALANCE } from './balance';
import { careerYear, isHunter } from './careers';
import { generateOffers, yearlyTithe } from './contracts';
import { pickFreeDevil, rebirths } from './devils';
import { rollEvents } from './events';
import { storyYear } from './arcs';
import { relationshipsYear } from './people';
import { healWounds } from './wounds';
import { hasRegen, yearlyIncome, yearlyRegen } from './bestiary';
import type { Rng } from './rng';
import { addLog, applyAndLog, applyDeltas, lifeStage, maxEnergy, round1 } from './stats';
import type { Deltas, Devil, GameState, LimbPart } from './types';
import { LIMB_PARTS } from './types';

export function stageDrift(s: GameState): Deltas {
  const st = lifeStage(s.age);
  const d = st === 'infant' || st === 'child' ? BALANCE.drift.child : st === 'teen' ? BALANCE.drift.teen : st === 'adult' ? BALANCE.drift.adult : BALANCE.drift.elder;
  const healthDrift = s.species === 'human' ? d.health : Math.max(0, d.health);
  return { stats: { health: healthDrift, smarts: d.smarts, strength: d.strength, sanity: d.sanity } };
}

function education(s: GameState): GameState {
  if (s.age === 12 && s.education < 1) return addLog({ ...s, education: 1 }, { key: 'edu.primary' });
  if (s.age === 18 && s.education < 2 && s.stats.smarts >= 30) return addLog({ ...s, education: 2 }, { key: 'edu.secondary' });
  if (s.age === 22 && s.education < 3 && s.stats.smarts >= 60 && (s.counters.studied ?? 0) >= 6) return addLog({ ...s, education: 3 }, { key: 'edu.higher' });
  return s;
}

function speciesYear(s: GameState): GameState {
  if (s.species === 'human') return s;
  const cfg = s.species === 'hybrid' ? BALANCE.hybrid : BALANCE.fiend;
  let n = applyDeltas(s, { blood: -cfg.bloodDecay }).state;
  if (n.blood <= 0) {
    n = applyAndLog(n, 'species.starving', { stats: { health: -cfg.starveDamage, sanity: -5 } });
    if (n.stats.health <= 0) n = { ...n, flags: { ...n.flags, bloodStarved: true } };
  }
  if (n.species === 'hybrid' && n.blood >= BALANCE.hybrid.regrowCost) {
    const regrow = LIMB_PARTS.find((p: LimbPart) => !n.bodyParts[p] && !n.flags[`paid:${p}`]);
    if (regrow) {
      n = { ...n, bodyParts: { ...n.bodyParts, [regrow]: true }, blood: n.blood - BALANCE.hybrid.regrowCost };
      n = addLog(n, { key: 'body.regrown', ref: regrow });
    }
  }
  return n;
}

function contractsYear(s: GameState): GameState {
  let n = s;
  const tithe = yearlyTithe(n);
  if (tithe > 0) n = applyAndLog(n, 'contract.tithe', { stats: { health: -tithe } });
  const over = n.contracts.length - 2;
  if (over > 0) n = applyAndLog(n, 'contract.overload', { stats: { sanity: -over * BALANCE.contracts.overloadSanity } });
  if (tithe > 0 && n.stats.health <= 0) n = { ...n, flags: { ...n.flags, diedToContract: true } };
  return n;
}

function prisonYear(s: GameState): GameState {
  if (s.prisonUntil === undefined) return s;
  if (s.age >= s.prisonUntil) return addLog({ ...s, prisonUntil: undefined }, { key: 'life.released' });
  return applyDeltas(s, { stats: { sanity: -2, strength: 1 } }).state;
}

/** New offers and hunt targets: only free devils, never one you are contracted to. */
export function refreshEncounters(s: GameState, rng: Rng): GameState {
  let n: GameState = { ...s, offers: [], targets: [] };
  if (n.prisonUntil !== undefined) return n;
  if (isHunter(n)) {
    const bias = Math.min(1, n.career.rank / 4 + n.notoriety / 200);
    const targets: Devil[] = [];
    for (let i = 0; i < BALANCE.targetsPerYear; i++) {
      const [d, n2] = pickFreeDevil(n, rng, bias, targets.map((t) => t.id));
      n = n2;
      if (d) targets.push(d);
    }
    n = { ...n, targets };
  }
  if (n.age >= BALANCE.contracts.minAge) {
    const r = generateOffers(rng, n, BALANCE.offersPerYear);
    n = { ...r.state, offers: r.offers };
  }
  return n;
}

export function ageUp(state: GameState, rng: Rng): GameState {
  if (!state.alive) return state;
  let s: GameState = { ...state, age: state.age + 1, flags: { ...state.flags } };
  s = applyDeltas(s, stageDrift(s)).state;
  s = speciesYear(s);
  s = contractsYear(s);
  s = education(s);
  s = prisonYear(s);
  s = careerYear(s, rng);
  s = relationshipsYear(s, rng);
  s = healWounds(s, (s.counters[`rested${state.age}`] ? 1 : 0) + (hasRegen(s) ? 1 : 0));
  {
    const regen = yearlyRegen(s);
    const income = yearlyIncome(s);
    if (regen || income) s = applyDeltas(s, { stats: { health: regen }, money: income }).state;
  }
  s = rebirths(s, rng);
  s = refreshEncounters(s, rng);
  if (s.stats.health > 0) s = rollEvents(s, rng);
  if (s.stats.health > 0) s = storyYear(s, rng);
  s = { ...s, energy: maxEnergy(s.age), stats: { ...s.stats, health: round1(s.stats.health) } };
  return s;
}
