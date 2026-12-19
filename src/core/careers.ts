import type { Rng } from './rng';
import { addLog, applyDeltas, clamp } from './stats';
import { startScene } from './scenes';
import type { CareerTrack, GameState, StatKey } from './types';

export interface Rank {
  key: string;
  salary: number;
  /** Stat requirements to be promoted into this rank. */
  req: Partial<Record<StatKey, number>>;
}

export interface TrackDef {
  track: CareerTrack;
  minAge: number;
  minEducation: number;
  entry: Partial<Record<StatKey, number>>;
  /** Hunters may hunt devils; public hunters get a salary + bounty share. */
  hunter: boolean;
  bountyShare: number;
  ranks: Rank[];
}

export const TRACKS: Record<Exclude<CareerTrack, 'none'>, TrackDef> = {
  civilian: {
    track: 'civilian',
    minAge: 16,
    minEducation: 1,
    entry: {},
    hunter: false,
    bountyShare: 0,
    ranks: [
      { key: 'rank.civ.0', salary: 18000, req: {} },
      { key: 'rank.civ.1', salary: 32000, req: { smarts: 40 } },
      { key: 'rank.civ.2', salary: 52000, req: { smarts: 60 } },
      { key: 'rank.civ.3', salary: 85000, req: { smarts: 75, resolve: 40 } },
    ],
  },
  hunter_private: {
    track: 'hunter_private',
    minAge: 16,
    minEducation: 1,
    entry: { strength: 30 },
    hunter: true,
    bountyShare: 1,
    ranks: [
      { key: 'rank.priv.0', salary: 6000, req: {} },
      { key: 'rank.priv.1', salary: 12000, req: { strength: 50 } },
      { key: 'rank.priv.2', salary: 20000, req: { strength: 65, resolve: 50 } },
    ],
  },
  hunter_public: {
    track: 'hunter_public',
    minAge: 18,
    minEducation: 2,
    entry: { strength: 40, resolve: 35 },
    hunter: true,
    bountyShare: 0.5,
    ranks: [
      { key: 'rank.pub.4', salary: 30000, req: {} },
      { key: 'rank.pub.3', salary: 45000, req: { strength: 50, resolve: 45 } },
      { key: 'rank.pub.2', salary: 65000, req: { strength: 62, resolve: 55 } },
      { key: 'rank.pub.1', salary: 95000, req: { strength: 75, resolve: 65 } },
      { key: 'rank.pub.special', salary: 140000, req: { strength: 85, resolve: 75 } },
    ],
  },
};

export function trackDef(state: GameState): TrackDef | undefined {
  return state.career.track === 'none' ? undefined : TRACKS[state.career.track];
}

export function isHunter(state: GameState): boolean {
  return trackDef(state)?.hunter ?? false;
}

export function salary(state: GameState): number {
  const t = trackDef(state);
  return t ? t.ranks[Math.min(state.career.rank, t.ranks.length - 1)].salary : 0;
}

function meets(state: GameState, req: Partial<Record<StatKey, number>>): boolean {
  return Object.entries(req).every(([k, v]) => state.stats[k as StatKey] >= (v ?? 0));
}

export function canApply(state: GameState, track: CareerTrack): { ok: boolean; reason?: string } {
  if (track === 'none') return { ok: false, reason: 'req.track' };
  const t = TRACKS[track];
  if (state.career.track === track) return { ok: false, reason: 'req.already' };
  if (state.age < t.minAge) return { ok: false, reason: 'req.age' };
  // a bureau scout waives the education requirement for public hunters
  const scoutWaiver = track === 'hunter_public' && state.flags.scouted;
  if (state.education < t.minEducation && !scoutWaiver) return { ok: false, reason: 'req.education' };
  if (track === 'hunter_public' && state.species === 'fiend' && !state.flags.scouted) return { ok: false, reason: 'req.species' };
  if (state.energy < 1) return { ok: false, reason: 'req.energy' };
  if (state.prisonUntil !== undefined && state.age < state.prisonUntil) return { ok: false, reason: 'req.prison' };
  if (!meets(state, t.entry)) return { ok: false, reason: 'req.stats' };
  // public bureau refuses fiends and people with too many contracts? -> notoriety check
  if (track === 'hunter_public' && state.flags.bureauBlacklist) return { ok: false, reason: 'req.blacklist' };
  return { ok: true };
}

export function applyJob(state: GameState, track: CareerTrack): GameState {
  const chk = canApply(state, track);
  if (!chk.ok) return addLog(state, { key: 'fail.job', ref: chk.reason });
  const s: GameState = { ...state, energy: state.energy - 1, career: { track, rank: 0, performance: 50, years: 0 } };
  const key = TRACKS[track as Exclude<CareerTrack, 'none'>].ranks[0].key;
  return startScene(addLog(s, { key: 'career.hired', ref: key }), { scenario: `car.${key}`, vars: {} });
}

export function quitJob(state: GameState): GameState {
  if (state.career.track === 'none') return addLog(state, { key: 'fail.job', ref: 'req.employed' });
  return startScene(addLog({ ...state, career: { track: 'none', rank: 0, performance: 0, years: 0 } }, { key: 'career.quit' }), { scenario: 'car.quit', vars: {} });
}

/** Yearly review: pay salary, maybe promote or fire. */
export function careerYear(state: GameState, rng: Rng): GameState {
  const t = trackDef(state);
  if (!t) return state;
  let s = applyDeltas(state, { money: salary(state) }).state;
  const perf = s.career.performance;
  const career = { ...s.career, years: s.career.years + 1, performance: clamp(perf - 8) }; // decays without work
  s = { ...s, career };
  const next = t.ranks[career.rank + 1];
  if (next && perf >= 70 && meets(s, next.req) && rng.chance(0.6)) {
    s = { ...s, career: { ...s.career, rank: career.rank + 1, performance: 50 }, bestRank: Math.max(s.bestRank, career.rank + 1) };
    s = startScene(addLog(s, { key: 'career.promoted', ref: next.key }), { scenario: `car.${next.key}`, vars: {} });
  } else if (perf < 20 && rng.chance(0.5)) {
    s = startScene(addLog({ ...s, career: { track: 'none', rank: 0, performance: 0, years: 0 } }, { key: 'career.fired', ref: t.track }), { scenario: `car.fired.${t.track}`, vars: {} });
  }
  return s;
}
