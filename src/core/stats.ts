import { BALANCE } from './balance';
import type { Deltas, GameState, LifeStage, LogEntry, StatKey } from './types';
import { STAT_KEYS } from './types';

export const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
export const round1 = (v: number) => Math.round(v * 10) / 10;

export function lifeStage(age: number): LifeStage {
  if (age < 4) return 'infant';
  if (age < 13) return 'child';
  if (age < 18) return 'teen';
  if (age < BALANCE.elderAge) return 'adult';
  return 'elder';
}

export function maxEnergy(age: number): number {
  const s = lifeStage(age);
  if (s === 'infant') return 0;
  if (s === 'child') return BALANCE.energy.child;
  if (s === 'teen') return BALANCE.energy.teen;
  return BALANCE.energy.adult;
}

/** Highest value a stat can reach given species/body state. */
export function statCap(state: GameState, key: StatKey): number {
  if (key === 'smarts' && state.species === 'fiend') return BALANCE.fiend.smartsCap;
  return 100;
}

/**
 * Apply deltas immutably, clamp, and return the new state plus the deltas that actually
 * happened (after clamping) so the log is honest.
 */
export function applyDeltas(state: GameState, d: Deltas): { state: GameState; applied: Deltas } {
  const stats = { ...state.stats };
  const appliedStats: Partial<Record<StatKey, number>> = {};
  if (d.stats) {
    for (const k of STAT_KEYS) {
      const dv = d.stats[k];
      if (dv === undefined || dv === 0) continue;
      const before = stats[k];
      stats[k] = round1(clamp(before + dv, 0, statCap(state, k)));
      const real = round1(stats[k] - before);
      if (real !== 0) appliedStats[k] = real;
    }
  }
  const applied: Deltas = {};
  if (Object.keys(appliedStats).length) applied.stats = appliedStats;

  let money = state.money;
  if (d.money) {
    money = Math.round(money + d.money);
    applied.money = Math.round(d.money);
  }
  let lifespan = state.lifespan;
  if (d.lifespan) {
    lifespan = round1(lifespan + d.lifespan);
    applied.lifespan = d.lifespan;
  }
  let blood = state.blood;
  if (d.blood) {
    const b = round1(clamp(blood + d.blood));
    if (b !== blood) applied.blood = round1(b - blood);
    blood = b;
  }
  let notoriety = state.notoriety;
  if (d.notoriety) {
    const n = round1(clamp(notoriety + d.notoriety));
    if (n !== notoriety) applied.notoriety = round1(n - notoriety);
    notoriety = n;
  }
  return { state: { ...state, stats, money, lifespan, blood, notoriety }, applied };
}

export function addLog(state: GameState, entry: Omit<LogEntry, 'age'>): GameState {
  const log = [...state.log, { age: state.age, ...entry }];
  if (log.length > BALANCE.maxLog) log.splice(0, log.length - BALANCE.maxLog);
  return { ...state, log };
}

/** Apply deltas and log them in one step. */
export function applyAndLog(state: GameState, key: string, d: Deltas, ref?: string): GameState {
  const r = applyDeltas(state, d);
  const hasAny = Object.keys(r.applied).length > 0;
  return addLog(r.state, { key, ref, deltas: hasAny ? r.applied : undefined });
}

export function bump(state: GameState, counter: string, by = 1): GameState {
  return { ...state, counters: { ...state.counters, [counter]: (state.counters[counter] ?? 0) + by } };
}

export function newId(state: GameState, prefix: string): [string, GameState] {
  return [`${prefix}${state.nextId}`, { ...state, nextId: state.nextId + 1 }];
}
