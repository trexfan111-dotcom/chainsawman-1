import { BALANCE } from './balance';
import { isHunter } from './careers';
import { fight } from './combat';
import { devilPower, generateDevil } from './devils';
import type { Rng } from './rng';
import { addLog, applyAndLog, applyDeltas, newId } from './stats';
import type { Deltas, GameState, RelationRole } from './types';

/**
 * Random yearly events as data. No prose: `key` is looked up by the content layer.
 * - `when`    gate (pure)
 * - `weight`  number or function of state
 * - `deltas`  simple numeric effects
 * - `special` effects too complex for deltas, implemented in SPECIALS below
 */
export type SpecialId =
  | 'ambush'
  | 'heartFusion'
  | 'parentDies'
  | 'meet:buddy'
  | 'meet:partner'
  | 'meet:devil_companion'
  | 'partnerLeaves'
  | 'buddyDies'
  | 'bureauScout'
  | 'blacklist';

export interface EventDef {
  key: string;
  minAge: number;
  maxAge: number;
  weight: number | ((s: GameState) => number);
  when?: (s: GameState) => boolean;
  deltas?: Deltas | ((s: GameState, rng: Rng) => Deltas);
  special?: SpecialId;
}

const has = (s: GameState, role: RelationRole) => s.relationships.some((r) => r.role === role && r.alive);

export const EVENTS: readonly EventDef[] = [
  // childhood
  { key: 'event.childhood_illness', minAge: 0, maxAge: 12, weight: 6, deltas: (_s, r) => ({ stats: { health: -r.int(5, 15) } }) },
  { key: 'event.gifted_teacher', minAge: 6, maxAge: 17, weight: 5, deltas: (_s, r) => ({ stats: { smarts: r.int(4, 9) } }) },
  { key: 'event.schoolyard_fight', minAge: 7, maxAge: 17, weight: 5, deltas: (_s, r) => ({ stats: { strength: r.int(2, 5), health: -r.int(2, 6), resolve: 2 } }) },
  { key: 'event.met_buddy', minAge: 8, maxAge: 60, weight: 5, when: (s) => !has(s, 'buddy'), special: 'meet:buddy' },

  // world of devils
  { key: 'event.devil_sighting', minAge: 5, maxAge: 120, weight: 5, deltas: (_s, r) => ({ stats: { sanity: -r.int(2, 6) } }) },
  { key: 'event.street_ambush', minAge: 12, maxAge: 120, weight: (s) => (isHunter(s) ? 3 : 4), special: 'ambush' },
  { key: 'event.nightmares', minAge: 6, maxAge: 120, weight: 6, when: (s) => s.stats.sanity < 45, deltas: (_s, r) => ({ stats: { sanity: -r.int(3, 7), health: -2 } }) },
  {
    key: 'event.devil_heart',
    minAge: 14,
    maxAge: 70,
    weight: (s) => (s.stats.health < 30 ? 0.25 : 0.04) * (isHunter(s) ? 2 : 1),
    when: (s) => s.species === 'human' && !s.flags.heartRefused,
    special: 'heartFusion',
  },
  { key: 'event.devil_companion', minAge: 16, maxAge: 80, weight: 0.8, when: (s) => !has(s, 'devil_companion'), special: 'meet:devil_companion' },
  { key: 'event.bureau_scout', minAge: 15, maxAge: 28, weight: 3, when: (s) => s.stats.strength >= 45 && !s.flags.scouted && s.career.track !== 'hunter_public', special: 'bureauScout' },

  // hunters
  { key: 'event.massacre_survivor', minAge: 16, maxAge: 120, weight: 3, when: isHunter, deltas: (_s, r) => ({ stats: { sanity: -r.int(8, 16), resolve: r.int(4, 8) } }) },
  { key: 'event.colleague_funeral', minAge: 16, maxAge: 120, weight: 3, when: (s) => isHunter(s) && has(s, 'buddy'), special: 'buddyDies' },
  { key: 'event.public_hero', minAge: 16, maxAge: 120, weight: 3, when: (s) => s.notoriety >= 35, deltas: (s) => ({ money: 2000 + s.notoriety * 150, stats: { sanity: 3 } }) },
  { key: 'event.bureau_blacklist', minAge: 18, maxAge: 120, weight: 4, when: (s) => s.contracts.length >= 4 && s.career.track === 'hunter_public' && !s.flags.bureauBlacklist, special: 'blacklist' },

  // body / species
  { key: 'event.blood_cravings', minAge: 0, maxAge: 120, weight: 5, when: (s) => s.species !== 'human', deltas: (_s, r) => ({ blood: -r.int(10, 20), stats: { sanity: -3 } }) },
  { key: 'event.elder_frailty', minAge: 60, maxAge: 120, weight: 6, when: (s) => s.species === 'human', deltas: (_s, r) => ({ stats: { health: -r.int(4, 10) } }) },
  { key: 'event.medical_breakthrough', minAge: 25, maxAge: 120, weight: 1, deltas: (_s, r) => ({ stats: { health: r.int(5, 12) }, lifespan: 1 }) },

  // family & relationships
  { key: 'event.parent_dies', minAge: 10, maxAge: 80, weight: (s) => 1 + s.age / 15, when: (s) => has(s, 'parent'), special: 'parentDies' },
  { key: 'event.met_partner', minAge: 17, maxAge: 70, weight: (s) => 1 + s.stats.looks / 25, when: (s) => !has(s, 'partner'), special: 'meet:partner' },
  { key: 'event.partner_leaves', minAge: 17, maxAge: 120, weight: 5, when: (s) => s.relationships.some((r) => r.role === 'partner' && r.alive && r.bond < 30), special: 'partnerLeaves' },

  // money
  { key: 'event.found_money', minAge: 6, maxAge: 120, weight: 3, deltas: (_s, r) => ({ money: r.int(50, 800) }) },
  { key: 'event.tax_audit', minAge: 20, maxAge: 120, weight: 2, when: (s) => s.money > 20000, deltas: (s) => ({ money: -Math.round(s.money * 0.15) }) },
  { key: 'event.workplace_injury', minAge: 16, maxAge: 120, weight: 3, when: (s) => s.career.track === 'civilian', deltas: (_s, r) => ({ stats: { health: -r.int(5, 12) } }) },
  { key: 'event.lottery_win', minAge: 18, maxAge: 120, weight: 0.15, deltas: (_s, r) => ({ money: r.int(50000, 250000) }) },
];

function meet(state: GameState, role: RelationRole, rng: Rng): GameState {
  const [id, s] = newId(state, 'r');
  return { ...s, relationships: [...s.relationships, { id, role, bond: rng.int(40, 70), alive: true }] };
}

const SPECIALS: Record<SpecialId, (s: GameState, rng: Rng, key: string) => GameState> = {
  ambush(s, rng, key) {
    const [id, s2] = newId(s, 'd');
    // ambushes are usually weak devils
    const base = generateDevil(rng, id, 0);
    const fear = Math.max(1, Math.round(base.fear * BALANCE.combat.ambushFearScale));
    const devil = { ...base, fear, power: Math.round(devilPower(fear)) };
    return fight(addLog(s2, { key, ref: devil.concept }), devil, rng, 'ambush');
  },
  heartFusion(s, _rng, key) {
    // Fusing with a devil heart: full heal, becomes hybrid, lifespan extended.
    let n = applyDeltas({ ...s, species: 'hybrid', blood: 60 }, { stats: { health: 100, sanity: -10 }, lifespan: BALANCE.hybrid.lifespanBonus }).state;
    n = { ...n, bodyParts: { leftEye: true, rightEye: true, leftArm: true, rightArm: true, leftLeg: true, rightLeg: true, taste: n.bodyParts.taste, hearing: n.bodyParts.hearing } };
    return addLog(n, { key, ref: 'species.hybrid' });
  },
  parentDies(s, rng, key) {
    const alive = s.relationships.filter((r) => r.role === 'parent' && r.alive);
    const target = rng.pick(alive);
    const relationships = s.relationships.map((r) => (r.id === target.id ? { ...r, alive: false } : r));
    return applyAndLog({ ...s, relationships }, key, { stats: { sanity: -12 }, money: rng.int(0, 15000) }, target.id);
  },
  'meet:buddy': (s, rng, key) => addLog(meet(s, 'buddy', rng), { key }),
  'meet:partner': (s, rng, key) => applyAndLog(meet(s, 'partner', rng), key, { stats: { sanity: 6 } }),
  'meet:devil_companion': (s, rng, key) => addLog(meet(s, 'devil_companion', rng), { key }),
  partnerLeaves(s, _rng, key) {
    const relationships = s.relationships.map((r) => (r.role === 'partner' && r.alive ? { ...r, alive: false } : r));
    return applyAndLog({ ...s, relationships }, key, { stats: { sanity: -10 } });
  },
  buddyDies(s, rng, key) {
    if (!rng.chance(0.4)) return applyAndLog(s, key, { stats: { sanity: -4 } }, 'other');
    const relationships = s.relationships.map((r) => (r.role === 'buddy' && r.alive ? { ...r, alive: false } : r));
    return applyAndLog({ ...s, relationships }, key, { stats: { sanity: -15, resolve: 5 } }, 'buddy');
  },
  bureauScout(s, _rng, key) {
    return applyAndLog({ ...s, flags: { ...s.flags, scouted: true } }, key, { stats: { resolve: 5 } });
  },
  blacklist(s, _rng, key) {
    const n: GameState = { ...s, flags: { ...s.flags, bureauBlacklist: true }, career: { track: 'none', rank: 0, performance: 0, years: 0 } };
    return applyAndLog(n, key, { notoriety: -10 });
  },
};

export function eligibleEvents(s: GameState): EventDef[] {
  return EVENTS.filter((e) => s.age >= e.minAge && s.age <= e.maxAge && (!e.when || e.when(s)));
}

export function eventWeight(e: EventDef, s: GameState): number {
  return typeof e.weight === 'function' ? e.weight(s) : e.weight;
}

export function applyEvent(s: GameState, e: EventDef, rng: Rng): GameState {
  if (e.special) return SPECIALS[e.special](s, rng, e.key);
  const d = typeof e.deltas === 'function' ? e.deltas(s, rng) : (e.deltas ?? {});
  return applyAndLog(s, e.key, d);
}

/** Roll 0..maxPerYear events, no repeats in one year. */
export function rollEvents(state: GameState, rng: Rng): GameState {
  let s = state;
  const seen = new Set<string>();
  for (let i = 0; i < BALANCE.events.maxPerYear; i++) {
    if (!rng.chance(BALANCE.events.baseChance / (i + 1))) break;
    const pool = eligibleEvents(s).filter((e) => !seen.has(e.key));
    const e = rng.weighted(pool, (x) => eventWeight(x, s));
    if (!e) break;
    seen.add(e.key);
    s = applyEvent(s, e, rng);
    if (s.stats.health <= 0) break;
  }
  return s;
}
