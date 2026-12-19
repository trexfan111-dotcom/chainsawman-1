/**
 * Scene engine. A Scenario is a small graph of Stages; each Stage shows text and a
 * picture and offers options (A, B, C...). Picking one runs a pure function that may
 * roll checks, change the state, and return the outcome text, picture, and next stage.
 *
 *   choice phase  → player picks an option → result phase → Continue → next stage or end
 *
 * Scenarios register themselves from src/story/*. The engine only knows the shapes.
 */
import { Rng } from './rng';
import { applyDeltas, clamp } from './stats';
import { traitBonus } from './traits';
import { woundPenalty } from './wounds';
import type { ArtSpec, Deltas, GameState, Relationship, SceneStart, SceneVars, StatKey } from './types';

export interface Ctx {
  s: GameState;
  rng: Rng;
  vars: SceneVars;
  /** Everything applied by gain() during this option, shown as chips. */
  applied: Deltas;
}

export type Txt = string | ((c: Ctx) => string);

export interface Option {
  label: Txt;
  /** Short hint such as "Strength · 64%". */
  hint?: (c: Ctx) => string;
  show?: (c: Ctx) => boolean;
  run: (c: Ctx) => Outcome;
}

export interface Outcome {
  text: string;
  title?: string;
  art?: ArtSpec;
  /** Next stage id in this scenario; omitted/null ends the scenario. */
  next?: string | null;
  /** Scenario to start right after this one ends. */
  chain?: SceneStart;
}

export interface Stage {
  title: Txt;
  text: Txt;
  art: (c: Ctx) => ArtSpec;
  options: Option[];
}

export interface Scenario {
  id: string;
  start: string;
  stages: Record<string, Stage>;
}

const REGISTRY: Record<string, Scenario> = {};

export function register(...list: Scenario[]) {
  for (const sc of list) REGISTRY[sc.id] = sc;
}
export const getScenario = (id: string): Scenario | undefined => REGISTRY[id];
export const scenarioIds = () => Object.keys(REGISTRY);

// ---------- helpers for scenario authors ----------

export const txt = (c: Ctx, t: Txt) => (typeof t === 'function' ? t(c) : t);

function mergeDeltas(a: Deltas, b: Deltas): Deltas {
  const out: Deltas = { ...a };
  if (b.stats) {
    out.stats = { ...(a.stats ?? {}) };
    for (const [k, v] of Object.entries(b.stats)) {
      const key = k as StatKey;
      out.stats[key] = Math.round(((out.stats[key] ?? 0) + (v ?? 0)) * 10) / 10;
    }
  }
  for (const k of ['money', 'lifespan', 'blood', 'notoriety'] as const) if (b[k]) out[k] = (a[k] ?? 0) + (b[k] ?? 0);
  return out;
}

/** Apply deltas inside a scene and remember them for display. */
export function gain(c: Ctx, d: Deltas) {
  const r = applyDeltas(c.s, d);
  c.s = r.state;
  c.applied = mergeDeltas(c.applied, r.applied);
}

/** Probability of passing a check of `stat` against difficulty `diff` (0..100 scale). */
export function odds(c: Ctx, stat: StatKey, diff: number, bonus = 0): number {
  // your physical and mental traits always count
  const p = 1 / (1 + Math.exp(-(c.s.stats[stat] + traitBonus(c.s, stat) - woundPenalty(c.s, stat) + bonus - diff) / 11));
  return clamp(p, 0.05, 0.95);
}

export function check(c: Ctx, stat: StatKey, diff: number, bonus = 0): boolean {
  return c.rng.chance(odds(c, stat, diff, bonus));
}

export const STAT_LABEL: Record<StatKey, string> = {
  health: 'Health', sanity: 'Sanity', strength: 'Strength', smarts: 'Smarts', looks: 'Charm', resolve: 'Resolve',
};

/** Hooks the story layer installs: foresight (Future Devil) and scene echoes (contract marks). */
export const hooks: { foresee?: (c: Ctx) => boolean; echo?: (c: Ctx) => string | undefined } = {};

export const hintFor = (stat: StatKey, diff: number, bonus = 0) => (c: Ctx) => {
  const p = odds(c, stat, diff, bonus);
  const tb = traitBonus(c.s, stat);
  let h = `${STAT_LABEL[stat]} · ${Math.round(p * 100)}%${tb ? ` (traits ${tb > 0 ? '+' : ''}${tb})` : ''}`;
  // The Future Devil shows you how it goes: the next roll is fixed by the state, so this is true.
  if (hooks.foresee?.(c)) h += new Rng(c.s.rng).next() < p ? ' · foreseen: success' : ' · foreseen: failure';
  return h;
};

export function npcOf(c: Ctx): Relationship | undefined {
  return c.s.relationships.find((r) => r.id === c.vars.npc);
}

export function patchNpc(c: Ctx, patch: Partial<Relationship>) {
  c.s = { ...c.s, relationships: c.s.relationships.map((r) => (r.id === c.vars.npc ? { ...r, ...patch } : r)) };
}

export function bondNpc(c: Ctx, by: number) {
  const n = npcOf(c);
  if (n) patchNpc(c, { bond: clamp(n.bond + by, -100, 100) });
}

export const num = (c: Ctx, k: string) => Number(c.vars[k] ?? 0);

/** Arc memory: read/write vars that persist between an arc's chapters. */
export function arcGet(c: Ctx, k: string): string | number | undefined {
  return c.s.arcs.find((a) => a.id === c.vars.arc)?.vars[k];
}
export function arcSet(c: Ctx, k: string, v: string | number) {
  c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, vars: { ...a.vars, [k]: v } } : a)) };
}
export function arcEnd(c: Ctx) {
  c.s = { ...c.s, arcs: c.s.arcs.map((a) => (a.id === c.vars.arc ? { ...a, done: true } : a)) };
}
export const setVar = (c: Ctx, k: string, v: string | number) => {
  c.vars = { ...c.vars, [k]: v };
};
