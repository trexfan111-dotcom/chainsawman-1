/**
 * Composes a full scene picture from an ArtSpec: backdrop, devil, characters, effects.
 * Characters are drawn as anime busts in the lower corners (player left, other right).
 */
import { isHunter, npcAge } from '../core';
import { moodFor, npcMental, npcPhysical, physicalOf, playerMental, playerPhysical } from '../core/traits';
import type { MentalTrait, PhysicalTrait } from '../core/types';
import type { ArtSpec, GameState, Gender, Mood } from '../core/types';
import { backgroundSvg, fxSvg } from './backgrounds';
import { devilSvg } from './devilArt';
import { portrait, type Outfit } from './portrait';
import { hashStr } from '../content/hash';

interface ActorLook {
  look: number;
  gender: Gender;
  outfit?: Outfit;
  age?: number;
  species?: 'human' | 'hybrid' | 'fiend';
  companion?: boolean;
  injury?: 0 | 1 | 2 | 3;
  mental?: MentalTrait[];
  physical?: PhysicalTrait[];
}

export const injuryFor = (health: number): 0 | 1 | 2 | 3 => (health < 12 ? 3 : health < 30 ? 2 : health < 55 ? 1 : 0);

export function playerLook(s: GameState): ActorLook {
  const outfit: Outfit = isHunter(s) ? 'suit' : s.age < 18 ? 'uniform' : s.prisonUntil !== undefined && s.age < s.prisonUntil ? 'casual' : (['casual', 'hoodie'] as const)[s.look % 2];
  return { look: s.look, gender: s.gender, outfit, age: s.age, species: s.species, injury: injuryFor(s.stats.health), mental: playerMental(s), physical: playerPhysical(s) };
}

function resolveActor(s: GameState, a: NonNullable<ArtSpec['actors']>[number]): ActorLook | null {
  if (a.id === 'player') return playerLook(s);
  if (a.id === 'stranger') return { look: a.look ?? 1, gender: a.gender ?? 'f', physical: physicalOf(a.look ?? 1) };
  const r = s.relationships.find((x) => x.id === a.id);
  if (!r) return null;
  if (r.role === 'devil_companion') return { look: r.look, gender: r.gender, companion: true };
  const age = npcAge(s, r);
  return { look: r.look, gender: r.gender, age, outfit: age < 18 ? 'uniform' : r.role === 'parent' ? 'kimono' : undefined, mental: npcMental(r), physical: npcPhysical(r) };
}

/** A small, friendly companion devil (not a person). */
function companionSvg(look: number, mood: Mood): string {
  const hue = look % 360;
  const happy = mood === 'happy' || mood === 'love';
  return `<g><ellipse cx="100" cy="190" rx="60" ry="46" fill="hsl(${hue} 55% 45%)"/>
    <path d="M58 160 L48 118 L78 150 Z M142 160 L152 118 L122 150 Z" fill="hsl(${hue} 55% 35%)"/>
    <circle cx="80" cy="180" r="9" fill="#fff"/><circle cx="120" cy="180" r="9" fill="#fff"/><circle cx="82" cy="182" r="5" fill="#111"/><circle cx="122" cy="182" r="5" fill="#111"/>
    <path d="${happy ? 'M86 204 Q100 216 114 204' : 'M88 208 L112 208'}" stroke="#111" stroke-width="3" fill="none"/>
    <path d="M92 204 L95 210 L98 204 M102 204 L105 210 L108 204" fill="#fff"/></g>`;
}

function actorSvg(s: GameState, a: NonNullable<ArtSpec['actors']>[number], slot: 0 | 1): string {
  const look = resolveActor(s, a);
  if (!look) return '';
  // with no strong emotion asked for, personality shows on the face (a shy person looks shy)
  const mood = !a.mood || a.mood === 'neutral' ? (look.mental ? moodFor(look.mental) : 'neutral') : a.mood;
  // 200×240 portrait canvas → ~0.58 scale, anchored to a bottom corner
  const scale = 0.58;
  const x = slot === 0 ? -6 : 320 - 200 * scale + 6;
  const y = 180 - 240 * scale + 6;
  const flip = slot === 1 ? `translate(${200} 0) scale(-1 1)` : '';
  const body = look.companion ? companionSvg(look.look, mood) : portrait({ look: look.look, gender: look.gender, mood, outfit: look.outfit, age: look.age, species: look.species, injury: mood === 'dead' ? 3 : look.injury, physical: look.physical, mental: look.mental });
  return `<g transform="translate(${x} ${y}) scale(${scale})"><g transform="${flip}">${body}</g></g>`;
}

/** Full <svg> for a scene. */
export function sceneSvg(spec: ArtSpec, s: GameState, cls = 'art'): string {
  const seed = hashStr(JSON.stringify(spec));
  const actors = (spec.actors ?? []).slice(0, 2);
  // with a devil present, push characters to the edges and keep the devil central
  const devil = spec.devil ? devilSvg(spec.devil, spec.pose ?? 'idle') : '';
  return `<svg class="${cls}" viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
    <defs><clipPath id="clip${seed}"><rect width="320" height="180" rx="0"/></clipPath></defs>
    <g clip-path="url(#clip${seed})">
      ${backgroundSvg(spec.bg)}
      ${devil}
      ${actors.map((a, i) => actorSvg(s, a, i as 0 | 1)).join('')}
      ${fxSvg(spec.fx, seed)}
    </g>
  </svg>`;
}
