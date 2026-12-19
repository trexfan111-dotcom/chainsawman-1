/**
 * Injuries as real wounds on real body zones. They heal one severity step per year
 * (faster with rest), and while they last they make physical checks harder.
 */
import type { Rng } from './rng';
import type { GameState, Wound, WoundKind, Zone } from './types';

export const ZONES: Zone[] = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];

export const WOUND_LABEL: Record<WoundKind, string> = {
  cut: 'Deep cut', bruise: 'Heavy bruising', fracture: 'Fracture', burn: 'Burn', bite: 'Bite wound', stab: 'Stab wound', concussion: 'Concussion', puncture: 'Puncture wounds',
};
export const ZONE_LABEL: Record<Zone, string> = { head: 'Head', torso: 'Torso', leftArm: 'Left arm', rightArm: 'Right arm', leftLeg: 'Left leg', rightLeg: 'Right leg' };
export const SEVERITY_LABEL = ['', 'Light', 'Serious', 'Critical'] as const;

const KIND_BY_SOURCE: Record<string, WoundKind[]> = {
  devil: ['bite', 'cut', 'fracture', 'puncture', 'bruise'],
  fire: ['burn'],
  blade: ['stab', 'cut'],
  blunt: ['bruise', 'fracture', 'concussion'],
};

/** Add a wound sized by damage taken. */
export function addWound(s: GameState, rng: Rng, damage: number, cause: string, source: keyof typeof KIND_BY_SOURCE = 'devil'): GameState {
  if (damage < 4) return s;
  const severity = (damage >= 25 ? 3 : damage >= 12 ? 2 : 1) as 1 | 2 | 3;
  let kind = rng.pick(KIND_BY_SOURCE[source]);
  let zone = rng.pick(ZONES);
  if (kind === 'concussion') zone = 'head';
  if (zone === 'head' && kind === 'fracture') kind = 'concussion';
  const wound: Wound = { zone, kind, severity, age: s.age, cause };
  return { ...s, wounds: [...s.wounds, wound].slice(-8) };
}

/** Yearly healing: every wound improves a step; rest this year adds an extra step. */
export function healWounds(s: GameState, extra = 0): GameState {
  const wounds = s.wounds
    .map((w) => ({ ...w, severity: (w.severity - 1 - extra) as 1 | 2 | 3 }))
    .filter((w) => w.severity >= 1);
  return { ...s, wounds };
}

/** Physical checks get harder while you are hurt. */
export function woundPenalty(s: GameState, stat: string): number {
  let p = 0;
  for (const w of s.wounds) {
    if (stat === 'strength' && (w.zone !== 'head')) p += 2 * w.severity;
    if (stat === 'smarts' && w.zone === 'head') p += 3 * w.severity;
    if (stat === 'looks' && w.zone === 'head') p += 1 * w.severity;
  }
  return p;
}

export function zoneSeverity(s: GameState, z: Zone): number {
  return s.wounds.filter((w) => w.zone === z).reduce((m, w) => Math.max(m, w.severity), 0);
}
