import { GIVEN_NAMES } from './names';
import { BALANCE } from './balance';
import { PET_NAMES, rollGender, rollName } from './names';
import type { Rng } from './rng';
import { addLog, applyDeltas, clamp, newId } from './stats';
import type { GameState, Gender, Relationship, RelationRole, Trait } from './types';

export const TRAITS: Trait[] = ['kind', 'jealous', 'violent', 'ambitious', 'shy', 'cheerful', 'cold'];

export const npcAge = (s: GameState, r: Relationship) => s.age + r.ageOffset;
export const living = (s: GameState) => s.relationships.filter((r) => r.alive);
export const byRole = (s: GameState, ...roles: RelationRole[]) => s.relationships.filter((r) => r.alive && roles.includes(r.role));
export const partnerOf = (s: GameState) => s.relationships.find((r) => r.alive && (r.role === 'partner' || r.role === 'spouse'));
export const isEnemy = (r: Relationship) => r.alive && (r.role === 'rival' || r.bond <= -30);

export interface NpcOpts {
  role: RelationRole;
  gender?: Gender;
  family?: string;
  ageOffset?: number;
  bond?: number;
  trait?: Trait;
}

/** Create a person with a Japanese name, a portrait seed, and a personality. */
export function makeNpc(state: GameState, rng: Rng, o: NpcOpts): [Relationship, GameState] {
  const [id, s] = newId(state, 'p');
  const gender = o.gender ?? rollGender(rng);
  const companion = o.role === 'devil_companion';
  const name = companion ? uniquePet(s, rng) : uniqueName(s, rng, gender, o.family);
  const npc: Relationship = {
    id,
    role: o.role,
    bond: o.bond ?? rng.int(20, 50),
    alive: true,
    given: name.given,
    family: name.family,
    gender,
    ageOffset: o.ageOffset ?? rng.int(-2, 3),
    look: rng.int(1, 2 ** 30),
    trait: o.trait ?? rng.pick(TRAITS),
    metAge: state.age,
  };
  return [npc, { ...s, relationships: [...s.relationships, npc] }];
}

/** Every person in a life has their own name: no repeated full names or given names. */
export function takenNames(s: GameState): { full: Set<string>; given: Set<string> } {
  const full = new Set<string>([`${s.family} ${s.given}`]);
  const given = new Set<string>([s.given]);
  for (const r of s.relationships) {
    full.add(`${r.family} ${r.given}`);
    given.add(r.given);
  }
  return { full, given };
}

export function uniqueName(s: GameState, rng: Rng, gender: Gender, family?: string, extraGiven: string[] = []) {
  const taken = takenNames(s);
  extraGiven.forEach((g) => taken.given.add(g));
  let name = rollName(rng, gender, family);
  const clash = (n: { given: string; family: string }) => taken.full.has(`${n.family} ${n.given}`) || taken.given.has(n.given);
  for (let i = 0; i < 60 && clash(name); i++) name = rollName(rng, gender, family);
  if (clash(name)) {
    // the pool is crowded: walk it in order from a random start rather than give up
    const pool = GIVEN_NAMES[gender];
    const start = rng.int(0, pool.length - 1);
    for (let i = 0; i < pool.length; i++) {
      const given = pool[(start + i) % pool.length];
      if (!taken.given.has(given)) return { given, family: name.family };
    }
  }
  return name;
}

function uniquePet(s: GameState, rng: Rng) {
  const used = new Set(s.relationships.map((r) => r.given));
  const free = PET_NAMES.filter((n) => !used.has(n));
  return { given: free.length ? rng.pick(free) : `${rng.pick(PET_NAMES)}-${s.relationships.length}`, family: '' };
}

/** A romance-eligible age offset: close to the player's age, never under 16. */
export function romanceOffset(s: GameState, rng: Rng): number {
  const lo = Math.max(-4, 16 - s.age);
  return rng.int(Math.min(lo, 6), Math.max(lo, 6));
}

const family = (r: Relationship) => r.role === 'parent' || r.role === 'child';
export function canDate(s: GameState, r: Relationship) {
  return !family(r) && s.age >= 16 && npcAge(s, r) >= 16;
}
/** Intimacy is adults-only, for both people. */
export function canBeIntimate(s: GameState, r: Relationship) {
  return !family(r) && s.age >= 18 && npcAge(s, r) >= 18;
}

export function setBond(s: GameState, id: string, bond: number): GameState {
  return { ...s, relationships: s.relationships.map((r) => (r.id === id ? { ...r, bond: clamp(bond, -100, 100) } : r)) };
}
export function patchRel(s: GameState, id: string, patch: Partial<Relationship>): GameState {
  return { ...s, relationships: s.relationships.map((r) => (r.id === id ? { ...r, ...patch } : r)) };
}

/** Yearly: bonds cool toward zero; hatred cools slower; old age and illness take people. */
export function relationshipsYear(s: GameState, rng: Rng): GameState {
  let close = 0;
  let n: GameState = {
    ...s,
    relationships: s.relationships.map((r) => {
      if (!r.alive) return r;
      if (r.bond >= 60) close++;
      // family and spouses drift slowly; everyone else needs attention
      const decay = r.role === 'parent' || r.role === 'child' || r.role === 'spouse' ? 1 : r.role === 'devil_companion' ? 1.5 : 2.5;
      const bond = r.bond > 0 ? Math.max(0, r.bond - decay) : Math.min(0, r.bond + 1);
      // a rival whose hatred fades becomes merely an acquaintance
      const role: RelationRole = r.role === 'rival' && bond > -15 ? 'friend' : r.role;
      return { ...r, bond, role };
    }),
  };
  // natural deaths among older people (parents age with you)
  for (const r of n.relationships) {
    if (!r.alive || r.role === 'devil_companion') continue;
    const age = npcAge(n, r);
    if (age > 60 && rng.chance((age - 60) / 300)) {
      n = patchRel(n, r.id, { alive: false });
      n = applyDeltas(n, { stats: { sanity: r.bond > 40 ? -8 : -2 } }).state;
      n = addLog(n, { key: 'people.died_old', ref: r.id });
    }
  }
  return close ? applyDeltas(n, { stats: { sanity: close * BALANCE.bondSanity } }).state : n;
}

/** Prison: years served immediately reduce what you can do (see inPrison checks). */
export function sendToPrison(s: GameState, years: number): GameState {
  const until = Math.max(s.prisonUntil ?? 0, s.age + years);
  const career = s.career.track === 'none' ? s.career : { track: 'none' as const, rank: 0, performance: 0, years: 0 };
  const flags = { ...s.flags, criminalRecord: true, bureauBlacklist: s.flags.bureauBlacklist || years >= 5 };
  return addLog({ ...s, prisonUntil: until, career, flags }, { key: 'life.prison', ref: String(years) });
}

/** Odds of getting away with a killing: smarter killers leave fewer traces. */
export function escapeOdds(s: GameState, selfDefense = false): number {
  if (selfDefense) return 0.9;
  return clamp(0.25 + s.stats.smarts / 200, 0.25, 0.75);
}

/** Pure, deterministic in rng: kill an NPC; returns caught or not. */
export function murder(s: GameState, rng: Rng, id: string, selfDefense = false): { state: GameState; caught: boolean } {
  let n = patchRel(s, id, { alive: false });
  n = applyDeltas(n, { stats: { sanity: selfDefense ? -8 : -20 }, notoriety: selfDefense ? 2 : 0 }).state;
  n = { ...n, counters: { ...n.counters, murders: (n.counters.murders ?? 0) + (selfDefense ? 0 : 1) } };
  // everyone else who knew the victim likes you less
  n = { ...n, relationships: n.relationships.map((r) => (r.alive && r.id !== id && r.role !== 'devil_companion' ? { ...r, bond: clamp(r.bond - 5, -100, 100) } : r)) };
  const caught = !rng.chance(escapeOdds(n, selfDefense));
  if (caught) n = sendToPrison(n, selfDefense ? 1 : rng.int(8, 20));
  return { state: n, caught };
}

export function companionDevil(s: GameState, rng: Rng): GameState {
  return makeNpc(s, rng, { role: 'devil_companion', bond: rng.int(40, 70), ageOffset: 0 })[1];
}
