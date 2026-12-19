import type { Rng } from './rng';
import { addLog } from './stats';
import { getScenario, hooks, txt, type Ctx, type Option } from './story';
import type { ArtSpec, Deltas, GameState, SceneStart } from './types';

/** Begin a scenario now, or queue it if one is already playing. */
export function startScene(s: GameState, start: SceneStart): GameState {
  const sc = getScenario(start.scenario);
  if (!sc) return s;
  if (s.scene) return { ...s, sceneQueue: [...s.sceneQueue, start] };
  return { ...s, scene: { ...start, stage: sc.start, phase: 'choice', step: 0 } };
}

function visible(c: Ctx, opts: Option[]): Option[] {
  return opts.filter((o) => !o.show || o.show(c));
}

export interface SceneView {
  phase: 'choice' | 'result';
  title: string;
  text: string;
  art: ArtSpec;
  options: { label: string; hint?: string }[];
  deltas?: Deltas;
  hasNext: boolean;
  step: number;
}

/** Pure: what the UI should show for the active scene. */
export function sceneView(s: GameState, rng: Rng): SceneView | null {
  const sc = s.scene;
  if (!sc) return null;
  const def = getScenario(sc.scenario);
  if (!def) return null;
  if (sc.phase === 'result' && sc.result) {
    const r = sc.result;
    return { phase: 'result', title: r.title, text: r.text, art: r.art, options: [], deltas: r.deltas, hasNext: !!r.next || s.sceneQueue.length > 0, step: sc.step };
  }
  const stage = def.stages[sc.stage];
  const c: Ctx = { s, rng, vars: sc.vars, applied: {} };
  return {
    phase: 'choice',
    title: txt(c, stage.title),
    text: txt(c, stage.text) + (hooks.echo?.(c) ? `\n\n${hooks.echo(c)}` : ''),
    art: stage.art(c),
    options: visible(c, stage.options).map((o) => ({ label: txt(c, o.label), hint: o.hint?.(c) })),
    hasNext: true,
    step: sc.step,
  };
}

export function chooseOption(s: GameState, index: number, rng: Rng): GameState {
  const sc = s.scene;
  if (!sc || sc.phase !== 'choice') return s;
  const def = getScenario(sc.scenario);
  if (!def) return { ...s, scene: null };
  const stage = def.stages[sc.stage];
  const c: Ctx = { s, rng, vars: sc.vars, applied: {} };
  const opt = visible(c, stage.options)[index];
  if (!opt) return s;
  const title = txt(c, stage.title);
  const wasRescued = !!sc.vars.rescued;
  const out0 = opt.run(c);
  const out = !wasRescued && c.vars.rescued
    ? { ...out0, text: `${out0.text}\n\nYou should be dead. You remember the floor rushing up, and then hands dragging you by the collar through the dark. You wake in a stranger's clinic with a body full of stitches.` }
    : out0;
  const hasDeltas = Object.keys(c.applied).length > 0;
  let n = c.s;
  n = addLog(n, { key: 'story', ref: sc.scenario, title: out.title ?? title, text: out.text, deltas: hasDeltas ? c.applied : undefined });
  const art = out.art ?? stage.art(c);
  const queue = out.chain && !out.next ? [out.chain, ...n.sceneQueue] : n.sceneQueue;
  return {
    ...n,
    sceneQueue: queue,
    scene: { ...sc, vars: c.vars, phase: 'result', result: { title: out.title ?? title, text: out.text, art, deltas: hasDeltas ? c.applied : undefined, next: out.next ?? null } },
  };
}

export function continueScene(s: GameState): GameState {
  const sc = s.scene;
  if (!sc || sc.phase !== 'result') return s;
  if (sc.result?.next) return { ...s, scene: { ...sc, stage: sc.result.next, phase: 'choice', result: undefined, step: sc.step + 1 } };
  const [nextStart, ...rest] = s.sceneQueue;
  const cleared: GameState = { ...s, scene: null, sceneQueue: rest };
  return nextStart ? startScene(cleared, nextStart) : cleared;
}
