import { BALANCE } from './balance';
import { isHunter } from './careers';
import { inPrison } from './combat';
import { pickFreeDevil } from './devils';
import { rollGender } from './names';
import { byRole, canDate, companionDevil, isEnemy, partnerOf, romanceOffset, uniqueName } from './people';
import type { Rng } from './rng';
import { startScene } from './scenes';
import { addLog, applyAndLog, applyDeltas } from './stats';
import type { Deltas, GameState, SceneStart } from './types';

/**
 * Random yearly events. Three kinds:
 *  - `deltas`: simple numeric effect, shown as a card
 *  - `special`: custom effect, shown as a card
 *  - `scene`: starts an interactive scene (devil encounters, relationships)
 */
export type SpecialId = 'heartFusion' | 'parentDies' | 'companion' | 'friendDies' | 'bureauScout' | 'blacklist';

export interface EventDef {
  key: string;
  minAge: number;
  maxAge: number;
  weight: number | ((s: GameState) => number);
  when?: (s: GameState) => boolean;
  deltas?: Deltas | ((s: GameState, rng: Rng) => Deltas);
  special?: SpecialId;
  scene?: (s: GameState, rng: Rng) => [SceneStart | null, GameState];
}

const free = (s: GameState) => !inPrison(s);

/** A stranger described only by scene vars until the player decides to keep them around. */
function strangerVars(s: GameState, rng: Rng, romance: boolean) {
  const gender = rollGender(rng);
  const name = uniqueName(s, rng, gender);
  return {
    sgiven: name.given,
    sfamily: name.family,
    sgender: gender,
    slook: rng.int(1, 2 ** 30),
    soffset: romance ? romanceOffset(s, rng) : rng.int(-2, 3),
  };
}

function devilScene(scenario: string, bias: number) {
  return (s: GameState, rng: Rng): [SceneStart | null, GameState] => {
    const [d, n] = pickFreeDevil(s, rng, bias);
    return d ? [{ scenario, vars: { devil: d.id } }, n] : [null, n];
  };
}

const pickId = (rng: Rng, ids: string[]) => (ids.length ? rng.pick(ids) : '');

export const EVENTS: readonly EventDef[] = [
  // ---------- childhood ----------
  { key: 'event.childhood_illness', minAge: 0, maxAge: 12, weight: 6, deltas: (_s, r) => ({ stats: { health: -r.int(5, 15) } }) },
  { key: 'event.gifted_teacher', minAge: 6, maxAge: 17, weight: 5, deltas: (_s, r) => ({ stats: { smarts: r.int(4, 9) } }) },
  { key: 'event.schoolyard_fight', minAge: 7, maxAge: 17, weight: 5, deltas: (_s, r) => ({ stats: { strength: r.int(2, 5), health: -r.int(2, 6), resolve: 2 } }) },
  {
    key: 'scene.parent_talk', minAge: 6, maxAge: 17, weight: 4,
    when: (s) => byRole(s, 'parent').length > 0,
    scene: (s, rng) => [{ scenario: 'rel.parent_talk', vars: { npc: pickId(rng, byRole(s, 'parent').map((r) => r.id)) } }, s],
  },

  // ---------- devils (interactive) ----------
  { key: 'scene.sighting', minAge: 6, maxAge: 120, weight: 3, when: free, scene: devilScene('sighting', 0) },
  { key: 'scene.ambush', minAge: 14, maxAge: 120, weight: (s) => (isHunter(s) ? 1.6 : 2), when: free, scene: devilScene('ambush', 0) },

  // ---------- ordinary ways to die ----------
  { key: 'event.traffic_accident', minAge: 8, maxAge: 120, weight: 1.3, deltas: (s, r) => ({ stats: { health: -r.int(8, s.age < 16 ? 18 : 36), sanity: -r.int(2, 6) } }) },
  { key: 'event.serious_illness', minAge: 25, maxAge: 120, weight: (s) => 0.6 + s.age / 40, deltas: (_s, r) => ({ stats: { health: -r.int(10, 32) } }) },
  { key: 'event.street_violence', minAge: 15, maxAge: 90, weight: 1.1, deltas: (_s, r) => ({ stats: { health: -r.int(8, 30), sanity: -r.int(3, 8) } }) },
  { key: 'event.heart_scare', minAge: 45, maxAge: 120, weight: (s) => s.age / 25, deltas: (_s, r) => ({ stats: { health: -r.int(15, 45) } }) },
  {
    key: 'scene.whisper', minAge: 16, maxAge: 90, weight: 2.5,
    when: (s) => free(s) && s.offers.length > 0,
    scene: (s, rng) => [{ scenario: 'contract', vars: { devil: rng.pick(s.offers).devil.id, ctx: 'whisper' } }, s],
  },
  { key: 'event.nightmares', minAge: 6, maxAge: 120, weight: 5, when: (s) => s.stats.sanity < 45, deltas: (_s, r) => ({ stats: { sanity: -r.int(3, 7), health: -2 } }) },
  {
    key: 'event.devil_heart', minAge: 14, maxAge: 70,
    weight: (s) => (s.stats.health < 30 ? 0.25 : 0.04) * (isHunter(s) ? 2 : 1),
    when: (s) => s.species === 'human',
    special: 'heartFusion',
  },
  { key: 'event.devil_companion', minAge: 16, maxAge: 80, weight: 0.8, when: (s) => byRole(s, 'devil_companion').length === 0, special: 'companion' },
  { key: 'event.bureau_scout', minAge: 15, maxAge: 28, weight: 3, when: (s) => s.stats.strength >= 45 && !s.flags.scouted && s.career.track !== 'hunter_public' && !s.flags.criminalRecord, special: 'bureauScout' },

  // ---------- hunters ----------
  { key: 'event.massacre_survivor', minAge: 16, maxAge: 120, weight: 3, when: isHunter, deltas: (_s, r) => ({ stats: { sanity: -r.int(8, 16), resolve: r.int(4, 8) } }) },
  { key: 'event.colleague_funeral', minAge: 16, maxAge: 120, weight: 3, when: (s) => isHunter(s) && byRole(s, 'friend').length > 0, special: 'friendDies' },
  { key: 'event.public_hero', minAge: 16, maxAge: 120, weight: 3, when: (s) => s.notoriety >= 35, deltas: (s) => ({ money: 2000 + s.notoriety * 150, stats: { sanity: 3 } }) },
  { key: 'event.bureau_blacklist', minAge: 18, maxAge: 120, weight: 4, when: (s) => s.contracts.length >= 4 && s.career.track === 'hunter_public' && !s.flags.bureauBlacklist, special: 'blacklist' },

  // ---------- body / species ----------
  { key: 'event.blood_cravings', minAge: 0, maxAge: 120, weight: 5, when: (s) => s.species !== 'human', deltas: (_s, r) => ({ blood: -r.int(10, 20), stats: { sanity: -3 } }) },
  { key: 'event.elder_frailty', minAge: 60, maxAge: 120, weight: 6, when: (s) => s.species === 'human', deltas: (_s, r) => ({ stats: { health: -r.int(4, 10) } }) },
  { key: 'event.medical_breakthrough', minAge: 25, maxAge: 120, weight: 1, deltas: (_s, r) => ({ stats: { health: r.int(5, 12) }, lifespan: 1 }) },

  // ---------- people (interactive) ----------
  { key: 'event.parent_dies', minAge: 10, maxAge: 80, weight: (s) => 0.6 + s.age / 25, when: (s) => byRole(s, 'parent').length > 0, special: 'parentDies' },
  {
    key: 'scene.meet_friend', minAge: 6, maxAge: 80, weight: (s) => (byRole(s, 'friend').length < 3 ? 5 : 1.5), when: free,
    scene: (s, rng) => [{ scenario: 'rel.meet', vars: { ...strangerVars(s, rng, false), romance: 0 } }, s],
  },
  {
    key: 'scene.meet_romance', minAge: 16, maxAge: 70, weight: (s) => (partnerOf(s) ? 0.8 : 1 + s.stats.looks / 30), when: free,
    scene: (s, rng) => [{ scenario: 'rel.meet', vars: { ...strangerVars(s, rng, true), romance: 1 } }, s],
  },
  {
    key: 'scene.confession', minAge: 14, maxAge: 70, weight: 3,
    when: (s) => !partnerOf(s) && byRole(s, 'friend').some((r) => r.bond >= 55 && canDate(s, r)),
    scene: (s, rng) => [{ scenario: 'rel.confession', vars: { npc: pickId(rng, byRole(s, 'friend').filter((r) => r.bond >= 55 && canDate(s, r)).map((r) => r.id)) } }, s],
  },
  {
    key: 'scene.date_night', minAge: 16, maxAge: 90, weight: 3, when: (s) => !!partnerOf(s) && free(s),
    scene: (s) => [{ scenario: 'rel.date_night', vars: { npc: partnerOf(s)!.id } }, s],
  },
  {
    key: 'scene.jealousy', minAge: 16, maxAge: 90, weight: (s) => (partnerOf(s)?.trait === 'jealous' ? 4 : 1.5),
    when: (s) => !!partnerOf(s) && byRole(s, 'friend').length > 0,
    scene: (s, rng) => [{ scenario: 'rel.jealousy', vars: { npc: partnerOf(s)!.id, other: pickId(rng, byRole(s, 'friend').map((r) => r.id)) } }, s],
  },
  {
    key: 'scene.betrayal', minAge: 17, maxAge: 90, weight: 3, when: (s) => (partnerOf(s)?.bond ?? 100) < 35,
    scene: (s) => [{ scenario: 'rel.betrayal', vars: { npc: partnerOf(s)!.id } }, s],
  },
  {
    key: 'scene.proposal', minAge: 20, maxAge: 80, weight: 3, when: (s) => partnerOf(s)?.role === 'partner' && partnerOf(s)!.bond >= 75,
    scene: (s) => [{ scenario: 'rel.proposal', vars: { npc: partnerOf(s)!.id } }, s],
  },
  {
    key: 'scene.new_rival', minAge: 10, maxAge: 80, weight: (s) => (byRole(s, 'rival').length ? 1 : 3), when: free,
    scene: (s, rng) => [{ scenario: 'rel.rival_insult', vars: { ...strangerVars(s, rng, false) } }, s],
  },
  {
    key: 'scene.rival_attack', minAge: 14, maxAge: 90, weight: 4,
    when: (s) => s.relationships.some((r) => isEnemy(r) && r.bond <= -60),
    scene: (s, rng) => [{ scenario: 'rel.rival_attack', vars: { npc: pickId(rng, s.relationships.filter((r) => isEnemy(r) && r.bond <= -60).map((r) => r.id)) } }, s],
  },

  // ---------- contracts that come to you ----------
  {
    key: 'scene.demand', minAge: 16, maxAge: 120,
    weight: (s) => s.marks.reduce((w, m) => w + m.severity * m.severity * 0.7 * (1 + m.anger * 0.5), 0),
    when: (s) => s.marks.length > 0,
    scene: (s, rng) => {
      const m = rng.weighted(s.marks, (x) => x.severity * (1 + x.anger));
      return [m ? { scenario: 'demand', vars: { devil: m.devil } } : null, s];
    },
  },
  {
    key: 'scene.captive', minAge: 18, maxAge: 70, weight: 2.5,
    when: (s) => s.career.track === 'hunter_public' && !inPrison(s),
    scene: devilScene('captive', 0.3),
  },
  {
    key: 'scene.deathbed', minAge: 14, maxAge: 120, weight: 6,
    when: (s) => s.stats.health < 22 && !s.flags.deathbedThisYear,
    scene: devilScene('deathbed', 0.2),
  },

  // ---------- rogues, divisions, experiences ----------
  {
    key: 'scene.rogue_ambush', minAge: 16, maxAge: 90,
    weight: (s) => (s.contracts.length || s.species !== 'human' ? 2 : 0.6) * (s.marks.some((m) => m.devil === 'fear.gun') ? 3 : 1),
    when: free,
    scene: (s) => [{ scenario: 'rogue.ambush', vars: {} }, s],
  },
  { key: 'scene.heist', minAge: 17, maxAge: 70, weight: 3, when: (s) => !!s.flags.rogue && free(s), scene: (s) => [{ scenario: 'rogue.heist', vars: {} }, s] },
  {
    key: 'scene.division_assign', minAge: 18, maxAge: 70, weight: 8,
    when: (s) => s.career.track === 'hunter_public' && !s.flags.div_first && !s.flags.div_fourth && !s.flags.div_intel,
    scene: (s) => [{ scenario: 'division.assign', vars: {} }, s],
  },
  {
    key: 'scene.mission', minAge: 18, maxAge: 70, weight: 4,
    when: (s) => s.career.track === 'hunter_public' && !!(s.flags.div_first || s.flags.div_fourth || s.flags.div_intel),
    scene: (s) => [{ scenario: 'division.mission', vars: {} }, s],
  },
  { key: 'scene.first_kill', minAge: 10, maxAge: 120, weight: 10, when: (s) => s.devilsSlain >= 1 && !s.flags.firstKillDone, scene: (s) => [{ scenario: 'exp.first_kill', vars: {} }, { ...s, flags: { ...s.flags, firstKillDone: true } }] },
  { key: 'scene.near_death', minAge: 10, maxAge: 120, weight: 4, when: (s) => s.stats.health < 30, scene: (s) => [{ scenario: 'exp.near_death', vars: {} }, s] },
  { key: 'scene.academy', minAge: 15, maxAge: 18, weight: 4, when: (s) => s.stats.strength >= 30 && !s.flags.scouted && !s.flags.examTaken, scene: (s) => [{ scenario: 'exp.academy', vars: {} }, { ...s, flags: { ...s.flags, examTaken: true } }] },

  // ---------- money ----------
  { key: 'event.found_money', minAge: 6, maxAge: 120, weight: 3, deltas: (_s, r) => ({ money: r.int(50, 800) }) },
  { key: 'event.tax_audit', minAge: 20, maxAge: 120, weight: 2, when: (s) => s.money > 20000, deltas: (s) => ({ money: -Math.round(s.money * 0.15) }) },
  { key: 'event.workplace_injury', minAge: 16, maxAge: 120, weight: 3, when: (s) => s.career.track === 'civilian', deltas: (_s, r) => ({ stats: { health: -r.int(5, 12) } }) },
  { key: 'event.lottery_win', minAge: 18, maxAge: 120, weight: 0.15, deltas: (_s, r) => ({ money: r.int(50000, 250000) }) },
];

const SPECIALS: Record<SpecialId, (s: GameState, rng: Rng, key: string) => GameState> = {
  heartFusion(s, _rng, key) {
    let n = applyDeltas({ ...s, species: 'hybrid', blood: 60 }, { stats: { health: 100, sanity: -10 }, lifespan: BALANCE.hybrid.lifespanBonus }).state;
    n = { ...n, bodyParts: { leftEye: true, rightEye: true, leftArm: true, rightArm: true, leftLeg: true, rightLeg: true, taste: n.bodyParts.taste, hearing: n.bodyParts.hearing } };
    return addLog(n, { key, ref: 'species.hybrid' });
  },
  parentDies(s, rng, key) {
    const target = rng.pick(byRole(s, 'parent'));
    const relationships = s.relationships.map((r) => (r.id === target.id ? { ...r, alive: false } : r));
    return applyAndLog({ ...s, relationships }, key, { stats: { sanity: -12 }, money: rng.int(0, 15000) }, target.id);
  },
  companion(s, rng, key) {
    const n = companionDevil(s, rng);
    return addLog(n, { key, ref: n.relationships[n.relationships.length - 1].id });
  },
  friendDies(s, rng, key) {
    if (!rng.chance(0.4)) return applyAndLog(s, key, { stats: { sanity: -4 } }, 'other');
    const f = rng.pick(byRole(s, 'friend'));
    const relationships = s.relationships.map((r) => (r.id === f.id ? { ...r, alive: false } : r));
    return applyAndLog({ ...s, relationships }, `${key}`, { stats: { sanity: -15, resolve: 5 } }, f.id);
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
  if (e.scene) {
    const [start, n] = e.scene(s, rng);
    return start ? startScene(n, start) : n;
  }
  // every event has a story: its aftermath scene plays if one is written for it
  const story = (n: GameState) => (n.stats.health > 0 ? startScene(n, { scenario: `ev.${e.key}`, vars: {} }) : n);
  if (e.special) return story(SPECIALS[e.special](s, rng, e.key));
  const d = typeof e.deltas === 'function' ? e.deltas(s, rng) : (e.deltas ?? {});
  return story(applyAndLog(s, e.key, d));
}

/** Roll up to maxPerYear events, no repeats, at most one interactive scene per year. */
export function rollEvents(state: GameState, rng: Rng): GameState {
  let s = state;
  const seen = new Set<string>();
  let scenes = 0;
  for (let i = 0; i < BALANCE.events.maxPerYear; i++) {
    if (!rng.chance(BALANCE.events.baseChance / (i + 1))) break;
    const pool = eligibleEvents(s).filter((e) => !seen.has(e.key) && !(e.scene && scenes >= 1));
    const e = rng.weighted(pool, (x) => eventWeight(x, s));
    if (!e) break;
    seen.add(e.key);
    if (e.scene) scenes++;
    s = applyEvent(s, e, rng);
    if (s.stats.health <= 0) break;
  }
  return s;
}
