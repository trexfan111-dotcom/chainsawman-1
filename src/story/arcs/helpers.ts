import { makeNpc } from '../../core/people';
import type { Ctx } from '../../core/story';
import { moodFor, playerMental } from '../../core/traits';
import type { ArtSpec, GameState, Gender, Mood, Relationship, RelationRole, Trait } from '../../core/types';
import type { Rng } from '../../core/rng';
import { addWound } from '../../core/wounds';
import { isHunter } from '../../core/careers';

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const npc = (c: Ctx): Relationship | undefined => c.s.relationships.find((r) => r.id === c.vars.npc);
export const W = (c: Ctx) => npc(c)?.given ?? 'them';
export const full = (c: Ctx) => {
  const r = npc(c);
  return r ? `${r.family} ${r.given}` : 'them';
};
const P: Record<Gender, [string, string, string]> = { f: ['she', 'her', 'her'], m: ['he', 'him', 'his'] };
export const they = (c: Ctx) => P[npc(c)?.gender ?? 'f'][0];
export const them = (c: Ctx) => P[npc(c)?.gender ?? 'f'][1];
export const their = (c: Ctx) => P[npc(c)?.gender ?? 'f'][2];
export const me = (c: Ctx): Mood => moodFor(playerMental(c.s));

/** Picture with the player and the arc's companion. */
export function pic(c: Ctx, bg: string, npcMood?: Mood, playerMood?: Mood, fx?: string[], devil?: string, pose?: ArtSpec['pose']): ArtSpec {
  const r = npc(c);
  return {
    bg,
    devil,
    pose,
    actors: [{ id: 'player', mood: playerMood ?? me(c) }, ...(r ? [{ id: r.id, mood: npcMood ?? (r.alive ? undefined : ('dead' as Mood)) }] : [])],
    fx,
  };
}

export function bond(c: Ctx, by: number) {
  const r = npc(c);
  if (!r) return;
  c.s = { ...c.s, relationships: c.s.relationships.map((x) => (x.id === r.id ? { ...x, bond: Math.max(-100, Math.min(100, x.bond + by)) } : x)) };
}
export function patch(c: Ctx, p: Partial<Relationship>) {
  const r = npc(c);
  if (!r) return;
  c.s = { ...c.s, relationships: c.s.relationships.map((x) => (x.id === r.id ? { ...x, ...p } : x)) };
}

/** Create an arc companion and return start state + vars. */
export function companion(s: GameState, rng: Rng, role: RelationRole, opts: { ageOffset?: number; bond?: number; trait?: Trait; gender?: Gender } = {}): [GameState, { npc: string }] {
  const [n, s2] = makeNpc(s, rng, { role, ageOffset: opts.ageOffset ?? rng.int(-1, 1), bond: opts.bond ?? 30, trait: opts.trait, gender: opts.gender });
  return [s2, { npc: n.id }];
}

/**
 * Story-arc fights are dangerous but are not meant to end a life out of nowhere:
 * if you went in on your feet, whoever you are with drags you out at the brink.
 * Going in already badly hurt (under 25 health) can still kill you.
 */
export function arcSurvive(before: GameState, after: GameState, rng: Rng): [GameState, boolean] {
  if (after.stats.health > 0) return [after, false];
  // Civilians get dragged out if they went in on their feet; hunters chose this life and get no such promise.
  const hunter = isHunter(before);
  if (before.stats.health < (hunter ? 40 : 25) || (hunter && rng.chance(0.35))) return [after, false];
  let s: GameState = { ...after, flags: { ...after.flags, diedInCombat: false }, stats: { ...after.stats, health: 5, sanity: Math.max(5, after.stats.sanity - 8) } };
  s = addWound(s, rng, 30, 'a story fight that nearly killed you');
  return [s, true];
}
