/**
 * The bestiary model: every devil has a power tier, a home city, an offensive attack
 * (used in fights, scaled by tier) and a passive with a real mechanical effect.
 * Data lives in src/content/bestiary; this file holds the types, the numbers and the
 * pure helpers that combat, aging and the engine call.
 */
import type { GameState, MentalTrait, StatKey } from './types';

export type Tier = 1 | 2 | 3 | 4 | 5;
export const TIER_NAME: Record<Tier, string> = { 1: 'Lesser', 2: 'Greater', 3: 'Dread', 4: 'Calamity', 5: 'Primal' };

export type CityId = 'tokyo' | 'yokohama' | 'nagoya' | 'kyoto' | 'osaka' | 'sapporo' | 'sendai' | 'fukuoka' | 'naha';
export type Home = CityId | 'roaming';

export type Body = 'humanoid' | 'beast' | 'swarm' | 'blob' | 'serpent' | 'floating' | 'insect' | 'object' | 'bird';

export type PassiveKind =
  | 'armor' // fight damage reduced
  | 'regen' // heal every year, wounds close faster
  | 'allies' // summoned things fight beside you: power in every fight
  | 'sense' // ambushes cannot surprise you: power and less damage when ambushed
  | 'tracking' // hunts: power bonus
  | 'dread' // enemies are weakened by fear of you
  | 'lifesteal' // heal when you win a fight
  | 'calm' // fights cost much less sanity
  | 'income' // money every year
  | 'deathward' // survive a killing blow, then it needs years to recover
  | 'gift'; // a permanent stat boost when you sign

export interface Kit {
  tier: Tier;
  /** Offensive ability: name and what it does on screen. */
  attack: [name: string, text: string];
  /** Passive ability: name, what it does in plain words, its effect, and the stat for 'gift'. */
  passive: [name: string, text: string, kind: PassiveKind, stat?: StatKey];
}

/** A full bestiary entry for a data-driven devil (stories and art are generated from it). */
export interface BeastDef extends Kit {
  key: string;
  name: string;
  home: Home;
  body: Body;
  hue: number;
  temper: MentalTrait;
  look: string;
  habit: string;
  sign?: string;
  weak?: string;
  burden?: string;
  lair?: string;
}

/** Fear range and spawn weight by tier. Primal devils barely exist in the random pool. */
export const TIER_FEAR: Record<Tier, [number, number]> = { 1: [8, 28], 2: [26, 50], 3: [46, 70], 4: [68, 90], 5: [96, 100] };
export const TIER_WEIGHT: Record<Tier, number> = { 1: 10, 2: 5, 3: 2.2, 4: 0.7, 5: 0 };
/** Flat contract power by tier, on top of fear. */
export const TIER_POWER: Record<Tier, number> = { 1: 4, 2: 8, 3: 14, 4: 22, 5: 34 };
/** Advantage when you call the devil's attack mid-fight (hunt scenes). */
export const TIER_STRIKE: Record<Tier, number> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 7 };

export function tierPower(tier: Tier, fear: number): number {
  return Math.round(TIER_POWER[tier] + fear * 0.3);
}

/** Plain-language strength of each passive at each tier, used by both the rules and the UI. */
export const PASSIVE = {
  armor: (t: Tier) => Math.min(0.55, 0.07 * t), // fraction of fight damage blocked
  regen: (t: Tier) => 2 * t + 1, // health per year
  allies: (t: Tier) => 3 * t + 2, // power in every fight
  sense: (t: Tier) => 4 * t + 2, // power when ambushed
  tracking: (t: Tier) => 3 * t + 3, // power on hunts
  dread: (t: Tier) => Math.min(0.4, 0.06 * t), // fraction of enemy power removed
  lifesteal: (t: Tier) => 3 * t + 2, // health on each win
  calm: (t: Tier) => Math.min(0.8, 0.18 * t), // fraction of fight sanity loss avoided
  income: (t: Tier) => 250 * t * t, // money per year
  deathward: (t: Tier) => Math.max(4, 14 - 2 * t), // years between saves
  gift: (t: Tier) => 3 * t + 2, // stat points when signed
};

export function passiveSummary(k: Kit): string {
  const t = k.tier;
  const [, , kind, stat] = k.passive;
  switch (kind) {
    case 'armor': return `Blocks ${Math.round(PASSIVE.armor(t) * 100)}% of fight damage`;
    case 'regen': return `Heals ${PASSIVE.regen(t)} health a year; wounds close faster`;
    case 'allies': return `+${PASSIVE.allies(t)} power in every fight`;
    case 'sense': return `+${PASSIVE.sense(t)} power and half damage when ambushed`;
    case 'tracking': return `+${PASSIVE.tracking(t)} power on hunts`;
    case 'dread': return `Enemies lose ${Math.round(PASSIVE.dread(t) * 100)}% of their power`;
    case 'lifesteal': return `Heals ${PASSIVE.lifesteal(t)} health after each win`;
    case 'calm': return `Fights cost ${Math.round(PASSIVE.calm(t) * 100)}% less sanity`;
    case 'income': return `Brings in ${PASSIVE.income(t).toLocaleString('en-US')} a year`;
    case 'deathward': return `Survives a killing blow once every ${PASSIVE.deathward(t)} years`;
    case 'gift': return `+${PASSIVE.gift(t)} ${stat ?? 'strength'} when signed`;
  }
}

// ------------------------------------------------------------------ registry

const KITS: Record<string, Kit> = {};
const HOMES: Record<string, Home> = {};
export function registerKits(entries: Record<string, Kit & { home?: Home }>) {
  for (const [k, v] of Object.entries(entries)) {
    KITS[k] = v;
    if (v.home) HOMES[k] = v.home;
  }
}
export const kitOf = (key: string): Kit | undefined => KITS[key];
export const homeOf = (key: string): Home => HOMES[key] ?? 'roaming';
export const tierOf = (key: string): Tier => KITS[key]?.tier ?? 1;

// ------------------------------------------------------------------ effects

const bound = (s: GameState) => s.contracts.map((c) => KITS[c.devilId]).filter((k): k is Kit => !!k);
const sumKind = (s: GameState, kind: PassiveKind, f: (t: Tier) => number) =>
  bound(s).reduce((a, k) => a + (k.passive[2] === kind ? f(k.tier) : 0), 0);

/** Extra combat power from passives for this kind of fight. */
export function passivePower(s: GameState, source: 'hunt' | 'ambush'): number {
  let p = sumKind(s, 'allies', PASSIVE.allies);
  if (source === 'hunt') p += sumKind(s, 'tracking', PASSIVE.tracking);
  if (source === 'ambush') p += sumKind(s, 'sense', PASSIVE.sense);
  return p;
}
/** Multiplier on enemy power (dread stacks multiplicatively, floor 0.5). */
export function enemyScale(s: GameState): number {
  return Math.max(0.5, bound(s).reduce((m, k) => (k.passive[2] === 'dread' ? m * (1 - PASSIVE.dread(k.tier)) : m), 1));
}
/** Fraction of fight damage that still lands. */
export function damageTaken(s: GameState, source: 'hunt' | 'ambush'): number {
  const armor = Math.min(0.6, sumKind(s, 'armor', PASSIVE.armor));
  const senseHalf = source === 'ambush' && bound(s).some((k) => k.passive[2] === 'sense') ? 0.5 : 1;
  return (1 - armor) * senseHalf;
}
export const winHeal = (s: GameState) => sumKind(s, 'lifesteal', PASSIVE.lifesteal);
export const sanityShield = (s: GameState) => Math.min(0.85, sumKind(s, 'calm', PASSIVE.calm));
export const yearlyRegen = (s: GameState) => sumKind(s, 'regen', PASSIVE.regen);
export const yearlyIncome = (s: GameState) => sumKind(s, 'income', PASSIVE.income);
export const hasRegen = (s: GameState) => bound(s).some((k) => k.passive[2] === 'regen');

/** The deathward that is ready to fire, if any: [devil key, years until it can fire again]. */
export function readyWard(s: GameState): [string, number] | undefined {
  for (const c of s.contracts) {
    const k = KITS[c.devilId];
    if (!k || k.passive[2] !== 'deathward') continue;
    const last = s.counters[`ward:${c.devilId}`];
    if (last === undefined || s.age - last >= PASSIVE.deathward(k.tier)) return [c.devilId, PASSIVE.deathward(k.tier)];
  }
  return undefined;
}
