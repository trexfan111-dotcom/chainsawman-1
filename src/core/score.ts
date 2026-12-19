import { BALANCE } from './balance';
import type { GameState } from './types';

export interface ScoreBreakdown {
  years: number;
  hunting: number;
  notoriety: number;
  wealth: number;
  career: number;
  total: number;
}

/** Pure scoring. Money below zero never subtracts. */
export function scoreBreakdown(s: GameState): ScoreBreakdown {
  const S = BALANCE.score;
  const years = s.age * S.perYear;
  const hunting = Math.round(s.fearSlain * S.perFear);
  const notoriety = Math.round(s.notoriety * S.perNotoriety);
  const wealth = Math.max(0, Math.floor(s.money / S.moneyDivisor));
  const career = s.bestRank * S.perRank;
  return { years, hunting, notoriety, wealth, career, total: years + hunting + notoriety + wealth + career };
}

export const score = (s: GameState) => scoreBreakdown(s).total;
