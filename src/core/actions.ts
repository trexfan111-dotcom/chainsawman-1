import { BALANCE } from './balance';
import { quitJob, trackDef } from './careers';
import type { Rng } from './rng';
import { addLog, applyAndLog, bump } from './stats';
import type { ActionId, Availability, GameState } from './types';

const A = BALANCE.actions;

interface ActionDef {
  id: ActionId;
  minAge: number;
  cost?: number;
  energy: number;
  available?: (s: GameState) => Availability;
  run: (s: GameState, rng: Rng) => GameState;
}

const range = (rng: Rng, r: readonly number[]) => rng.int(r[0], r[1]);

export const ACTIONS: Record<ActionId, ActionDef> = {
  study: {
    id: 'study',
    minAge: 4,
    energy: 1,
    run: (s, rng) => bump(applyAndLog(s, 'action.study', { stats: { smarts: range(rng, A.study.smarts), sanity: A.study.sanity } }), 'studied'),
  },
  train: {
    id: 'train',
    minAge: 8,
    energy: 1,
    run: (s, rng) => {
      let n = applyAndLog(s, 'action.train', { stats: { strength: range(rng, A.train.strength), resolve: range(rng, A.train.resolve) } });
      if (rng.chance(A.train.injuryChance)) n = applyAndLog(n, 'action.train_injury', { stats: { health: -range(rng, A.train.injury) } });
      return n;
    },
  },
  work: {
    id: 'work',
    minAge: 16,
    energy: 1,
    available: (s) => (trackDef(s) ? { ok: true } : { ok: false, reason: 'req.employed' }),
    run: (s, rng) => {
      const gain = rng.int(10, 20) + s.stats.smarts / 10;
      const n = { ...s, career: { ...s.career, performance: Math.min(100, s.career.performance + gain) } };
      return applyAndLog(n, 'action.work', { stats: { sanity: -1 }, money: Math.round(n.stats.smarts * 15) });
    },
  },
  rest: {
    id: 'rest',
    minAge: 0,
    energy: 1,
    run: (s, rng) => applyAndLog(s, 'action.rest', { stats: { health: range(rng, A.rest.health), sanity: range(rng, A.rest.sanity) } }),
  },
  therapy: {
    id: 'therapy',
    minAge: 12,
    energy: 1,
    cost: A.therapy.cost,
    run: (s, rng) => applyAndLog(s, 'action.therapy', { stats: { sanity: range(rng, A.therapy.sanity) }, money: -A.therapy.cost }),
  },
  socialize: {
    id: 'socialize',
    minAge: 4,
    energy: 1,
    available: (s) => (s.relationships.some((r) => r.alive) ? { ok: true } : { ok: false, reason: 'req.relationship' }),
    run: (s, rng) => {
      const gain = range(rng, A.socialize.bond);
      const relationships = s.relationships.map((r) => (r.alive ? { ...r, bond: Math.min(100, r.bond + gain) } : r));
      return applyAndLog({ ...s, relationships }, 'action.socialize', { stats: { sanity: range(rng, A.socialize.sanity) } });
    },
  },
  drinkBlood: {
    id: 'drinkBlood',
    minAge: 0,
    energy: 1,
    available: (s) => (s.species === 'human' ? { ok: false, reason: 'req.species' } : { ok: true }),
    run: (s, rng) =>
      applyAndLog(s, 'action.drink_blood', {
        blood: range(rng, A.drinkBlood.blood),
        stats: { sanity: A.drinkBlood.sanity, health: range(rng, A.drinkBlood.health) },
      }),
  },
  gamble: {
    id: 'gamble',
    minAge: 18,
    energy: 1,
    cost: A.gamble.stake,
    run: (s, rng) => {
      const win = rng.chance(A.gamble.winChance);
      return applyAndLog(s, win ? 'action.gamble_win' : 'action.gamble_loss', {
        money: win ? Math.round(A.gamble.stake * (A.gamble.payout - 1)) : -A.gamble.stake,
        stats: { sanity: win ? 2 : -2 },
      });
    },
  },
  quitJob: {
    id: 'quitJob',
    minAge: 16,
    energy: 0,
    available: (s) => (trackDef(s) ? { ok: true } : { ok: false, reason: 'req.employed' }),
    run: (s) => quitJob(s),
  },
};

export const ACTION_ORDER: ActionId[] = ['study', 'train', 'work', 'rest', 'therapy', 'socialize', 'drinkBlood', 'gamble', 'quitJob'];

/** Pure: can the player take this action right now? */
export function actionAvailability(s: GameState, id: ActionId): Availability {
  const a = ACTIONS[id];
  if (!s.alive) return { ok: false, reason: 'req.alive' };
  if (s.age < a.minAge) return { ok: false, reason: 'req.age' };
  if (s.energy < a.energy) return { ok: false, reason: 'req.energy' };
  if (a.cost && s.money < a.cost) return { ok: false, reason: 'req.money' };
  return a.available ? a.available(s) : { ok: true };
}

export function runAction(s: GameState, id: ActionId, rng: Rng): GameState {
  const av = actionAvailability(s, id);
  if (!av.ok) return addLog(s, { key: 'fail.action', ref: `${id}|${av.reason}` });
  const a = ACTIONS[id];
  return a.run({ ...s, energy: s.energy - a.energy }, rng);
}
