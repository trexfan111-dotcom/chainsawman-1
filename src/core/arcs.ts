/**
 * Story arcs: multi-year eventlines. An arc has chapters (scenarios) that unfold over
 * the years; choices write arc vars that later chapters read. Vignettes are short,
 * frequent everyday scenes. Both register from the story layer.
 */
import type { Rng } from './rng';
import { startScene } from './scenes';
import type { ArcState, GameState, SceneVars } from './types';

export interface ArcDef {
  id: string;
  title: string;
  minAge: number;
  maxAge: number;
  weight: number;
  when?: (s: GameState) => boolean;
  /** Prepare the arc (e.g. create its companion). Returns state and initial vars. */
  start: (s: GameState, rng: Rng) => [GameState, SceneVars] | null;
  /** Scenario ids, in order. */
  chapters: string[];
  /** Years between chapters. */
  gap: [number, number];
  /** Canon storylines: rolled first, on their own chance, outside the normal arc limit. */
  priority?: boolean;
}

export interface VignetteDef {
  id: string; // scenario id
  minAge: number;
  maxAge: number;
  weight: number;
  when?: (s: GameState) => boolean;
}

const ARCS: Record<string, ArcDef> = {};
const VIGNETTES: VignetteDef[] = [];
export const registerArc = (...a: ArcDef[]) => a.forEach((x) => (ARCS[x.id] = x));
export const registerVignette = (...v: VignetteDef[]) => VIGNETTES.push(...v);
export const arcDefs = () => Object.values(ARCS);
/** Arc instances may carry a suffix (`bs.grudge#40#fear.rat`); the definition is the part before '#'. */
export const getArc = (id: string) => ARCS[id] ?? ARCS[id.split('#')[0]];
export const vignetteDefs = () => VIGNETTES;

export const ARC_TUNING = { maxActive: 3, startChance: 0.6, vignetteChance: 1, secondVignette: 0.45, canonChance: 0.32, maxCanon: 1 };

/** Yearly: advance active arcs, maybe start a new one, maybe play a vignette. */
export function storyYear(state: GameState, rng: Rng): GameState {
  let s = state;
  if (s.prisonUntil !== undefined && s.age < s.prisonUntil) return s;
  // advance arcs whose next chapter is due
  for (const a of s.arcs) {
    if (a.done || s.age < a.nextAge) continue;
    const def = getArc(a.id);
    const companionGone = a.vars.npc && !s.relationships.find((r) => r.id === a.vars.npc && r.alive);
    if (!def || a.chapter >= def.chapters.length || companionGone) {
      s = patchArc(s, a.id, { done: true });
      continue;
    }
    s = startScene(s, { scenario: def.chapters[a.chapter], vars: { ...a.vars, arc: a.id } });
    s = patchArc(s, a.id, { chapter: a.chapter + 1, nextAge: s.age + rng.int(def.gap[0], def.gap[1]) });
  }
  // canon storylines come first
  const isPri = (id: string) => !!getArc(id)?.priority;
  const activeCanon = s.arcs.filter((a) => !a.done && isPri(a.id)).length;
  if (activeCanon < ARC_TUNING.maxCanon && s.age >= 15 && rng.chance(ARC_TUNING.canonChance)) s = startArc(s, rng, true);
  // then everyday arcs
  const active = s.arcs.filter((a) => !a.done && !isPri(a.id)).length;
  if (active < ARC_TUNING.maxActive && rng.chance(ARC_TUNING.startChance)) s = startArc(s, rng, false);
  // everyday vignettes
  for (let i = 0; i < 2; i++) {
    if (s.age < 5 || !rng.chance(i === 0 ? ARC_TUNING.vignetteChance : ARC_TUNING.secondVignette)) continue;
    const recent = (id: string) => (s.counters[`vig:${id}`] ?? -99) > s.age - 6;
    const pool = VIGNETTES.filter((v) => s.age >= v.minAge && s.age <= v.maxAge && !recent(v.id) && (!v.when || v.when(s)));
    const v = rng.weighted(pool, (x) => x.weight);
    if (v) s = startScene({ ...s, counters: { ...s.counters, [`vig:${v.id}`]: s.age } }, { scenario: v.id, vars: {} });
  }
  return s;
}

function startArc(state: GameState, rng: Rng, priority: boolean): GameState {
  const s = state;
  const pool = arcDefs().filter((d) => !!d.priority === priority && s.age >= d.minAge && s.age <= d.maxAge && !s.arcs.some((a) => a.id === d.id) && (!d.when || d.when(s)));
  const def = rng.weighted(pool, (d) => d.weight);
  if (!def) return s;
  const started = def.start(s, rng);
  if (!started) return s;
  const [s2, vars] = started;
  const arc: ArcState = { id: def.id, chapter: 1, nextAge: s2.age + rng.int(def.gap[0], def.gap[1]), vars };
  return startScene({ ...s2, arcs: [...s2.arcs, arc] }, { scenario: def.chapters[0], vars: { ...vars, arc: def.id } });
}

export function patchArc(s: GameState, id: string, patch: Partial<ArcState>): GameState {
  return { ...s, arcs: s.arcs.map((a) => (a.id === id ? { ...a, ...patch } : a)) };
}
