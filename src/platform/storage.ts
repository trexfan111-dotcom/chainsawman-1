import { SAVE_VERSION, type GameState } from '../core';

const BEST = 'bloodpact.best';
const SAVE = 'bloodpact.save';
const MUTE = 'bloodpact.mute';

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export interface BestScore {
  score: number;
  age: number;
  seed: number;
}

export const loadBest = (): BestScore | null => safe(() => JSON.parse(localStorage.getItem(BEST) ?? 'null') as BestScore | null, null);

/** Saves only if better; returns true when it is a new record. */
export function submitBest(b: BestScore): boolean {
  const cur = loadBest();
  if (cur && cur.score >= b.score) return false;
  safe(() => localStorage.setItem(BEST, JSON.stringify(b)), undefined);
  return true;
}

export const saveLife = (s: GameState) => safe(() => localStorage.setItem(SAVE, JSON.stringify(s)), undefined);
export const clearLife = () => safe(() => localStorage.removeItem(SAVE), undefined);
export function loadLife(): GameState | null {
  const s = safe(() => JSON.parse(localStorage.getItem(SAVE) ?? 'null') as GameState | null, null);
  return s && s.version === SAVE_VERSION && s.alive ? s : null;
}

export const loadMute = () => safe(() => localStorage.getItem(MUTE) === '1', false);
export const saveMute = (m: boolean) => safe(() => localStorage.setItem(MUTE, m ? '1' : '0'), undefined);
