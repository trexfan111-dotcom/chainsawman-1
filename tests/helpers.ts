import { dispatch } from '../src/core/engine';
import { Rng } from '../src/core/rng';
import { sceneView } from '../src/core/scenes';
import type { GameState } from '../src/core/types';

/** Resolve any pending scenes by always picking option `pick` (or a seeded random one). */
export function autoplay(s: GameState, pick: number | 'random' = 0, guard = 50): GameState {
  const r = new Rng(s.seed ^ 0x5bd1e995);
  while (s.alive && s.scene && guard-- > 0) {
    if (s.scene.phase === 'result') s = dispatch(s, { type: 'continue' });
    else {
      const v = sceneView(s, new Rng(s.rng))!;
      const i = pick === 'random' ? r.int(0, v.options.length - 1) : Math.min(pick, v.options.length - 1);
      s = dispatch(s, { type: 'choose', option: i });
    }
  }
  return s;
}
