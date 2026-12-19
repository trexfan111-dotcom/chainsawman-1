import { BALANCE } from './balance';
import { isHunter, trackDef } from './careers';
import { losePart, totalContractPower } from './contracts';
import { setDevil } from './devils';
import type { Rng } from './rng';
import { addLog, applyAndLog, bump, round1 } from './stats';
import type { BodyPart, Devil, GameState } from './types';
import { addWound } from './wounds';
import { damageTaken, enemyScale, passivePower, sanityShield, winHeal } from './bestiary';
import { BODY_PARTS } from './types';

const K = BALANCE.combat;

export function combatPower(state: GameState): number {
  let p = state.stats.strength * K.strengthWeight + state.stats.resolve * K.resolveWeight + totalContractPower(state);
  if (state.species === 'hybrid') p += K.hybridTransformPower * (state.blood / 100);
  if (state.species === 'fiend') p += K.fiendBonus;
  const companion = state.relationships.find((r) => r.role === 'devil_companion' && r.alive);
  if (companion) p += K.companionPower * (Math.max(0, companion.bond) / 100);
  const bp = state.bodyParts;
  const missingEyes = Number(!bp.leftEye) + Number(!bp.rightEye);
  const missingArms = Number(!bp.leftArm) + Number(!bp.rightArm);
  const missingLegs = Number(!bp.leftLeg) + Number(!bp.rightLeg);
  const softener = state.species === 'hybrid' ? 0.4 : 1;
  p *= 1 - K.eyePenalty * missingEyes * softener;
  p *= 1 - K.armPenalty * missingArms * softener;
  p *= 1 - K.legPenalty * missingLegs * softener;
  p *= 0.6 + 0.4 * (state.stats.health / 100);
  return round1(Math.max(1, p));
}

/** Probability of beating `devil`; `bonus` is extra power earned in a hunt scene. */
export function winChance(state: GameState, devil: Devil, bonus = 0, source: 'hunt' | 'ambush' = 'hunt'): number {
  const diff = combatPower(state) + passivePower(state, source) + bonus - devil.power * enemyScale(state);
  return 1 / (1 + Math.exp(-diff / K.logisticScale));
}

export const inPrison = (s: GameState) => s.prisonUntil !== undefined && s.age < s.prisonUntil;

export function canHunt(state: GameState, devil: Devil | undefined): { ok: boolean; reason?: string } {
  if (!devil) return { ok: false, reason: 'req.target' };
  if (state.age < 16) return { ok: false, reason: 'req.age' };
  if (state.energy < 1) return { ok: false, reason: 'req.energy' };
  if (inPrison(state)) return { ok: false, reason: 'req.prison' };
  if (!isHunter(state)) return { ok: false, reason: 'req.hunter' };
  // You cannot hunt a devil you are bound to by contract.
  if (state.contracts.some((c) => c.devilId === devil.id)) return { ok: false, reason: 'req.contracted' };
  if (state.devils[devil.id] && state.devils[devil.id].status !== 'free') return { ok: false, reason: 'req.unavailable' };
  return { ok: true };
}

export interface FightResult {
  state: GameState;
  won: boolean;
  fled?: boolean;
  lostPart?: BodyPart;
}

/**
 * Resolve a fight. Hunts and ambushes both use this; `bonus` comes from scene choices.
 * Death is applied afterwards by the engine.
 */
export function fightDetailed(state: GameState, devil: Devil, rng: Rng, source: 'hunt' | 'ambush', bonus = 0, allowFlee = true): FightResult {
  const won = rng.chance(winChance(state, devil, bonus, source));
  let s = bump(state, 'fights');
  if (s.species === 'hybrid') s = { ...s, blood: Math.max(0, s.blood - K.hybridBloodUse) };
  if (won) return { state: applyWin(s, devil, rng, source), won: true };
  if (source === 'ambush' && allowFlee && !isHunter(s) && rng.chance(K.fleeChance)) {
    s = applyAndLog(s, 'ambush.fled', { stats: { sanity: -2, health: -rng.int(1, 5) } }, devil.concept);
    return { state: s, won: false, fled: true };
  }
  const scale = source === 'ambush' ? K.ambushDamageScale : 1;
  const dmg = round1(devil.power * K.lossDamagePerPower * scale * damageTaken(state, source) * (0.6 + rng.next() * 0.8));
  const r = applyLoss(s, devil, rng, source, dmg);
  return { state: r.state, won: false, lostPart: r.lostPart };
}

/** Rewards and costs of killing a devil. `woundScale` lets a battle that went well hurt less. */
export function applyWin(state: GameState, devil: Devil, rng: Rng, source: 'hunt' | 'ambush', woundScale = 1): GameState {
  let s = state;
  const t = trackDef(s);
  const share = source === 'hunt' ? (t?.bountyShare ?? 0) : 0.3;
  const dmg = rng.int(K.winDamage[0], K.winDamage[1]) * (devil.fear / 50) * damageTaken(s, source) * woundScale;
  const heal = (s.species === 'hybrid' ? K.hybridHealOnWin : 0) + winHeal(s);
  const shield = 1 - sanityShield(s);
  s = applyAndLog(
    s,
    `${source}.win`,
    {
      stats: { health: round1(-dmg + heal), sanity: round1(-devil.fear * K.sanityCostPerFear * shield), resolve: 1, strength: 0.5 },
      money: Math.round(devil.fear * K.bountyPerFear * share),
      notoriety: round1(devil.fear * K.notorietyPerFear),
      blood: s.species === 'fiend' ? 25 : 0,
    },
    devil.concept,
  );
  s = { ...s, devilsSlain: s.devilsSlain + 1, fearSlain: s.fearSlain + devil.fear };
  s = addWound(s, rng, dmg - heal, devil.concept, devil.concept === 'fear.ember' || devil.concept === 'fear.fire' ? 'fire' : 'devil');
  s = setDevil(s, devil.id, { status: 'slain', fear: devil.fear }); // every devil exists once; dead is dead
  s = { ...s, targets: s.targets.filter((d) => d.id !== devil.id), offers: s.offers.filter((o) => o.devil.id !== devil.id) };
  if (t && source === 'hunt') s = { ...s, career: { ...s.career, performance: Math.min(100, s.career.performance + 12 + devil.fear / 8) } };
  return s;
}

/** Costs of losing to a devil: damage, sanity, maybe a limb. */
export function applyLoss(state: GameState, devil: Devil, rng: Rng, source: 'hunt' | 'ambush', dmg: number): { state: GameState; lostPart?: BodyPart } {
  const shield = 1 - sanityShield(state);
  let s = applyAndLog(state, `${source}.loss`, { stats: { health: -dmg, sanity: round1(-devil.fear * K.sanityCostPerFear * 2 * shield) } }, devil.concept);
  s = addWound(s, rng, dmg, devil.concept, devil.concept === 'fear.ember' || devil.concept === 'fear.fire' ? 'fire' : 'devil');
  let lostPart: BodyPart | undefined;
  if (rng.chance(K.lossLimbChance * damageTaken(state, source))) {
    const have = BODY_PARTS.filter((b) => s.bodyParts[b] && b !== 'taste' && b !== 'hearing');
    if (have.length) {
      lostPart = rng.pick(have);
      s = addLog(losePart(s, lostPart), { key: 'body.lost', ref: lostPart });
    }
  }
  if (s.stats.health <= 0) s = { ...s, flags: { ...s.flags, diedInCombat: true } };
  return { state: s, lostPart };
}

export function fight(state: GameState, devil: Devil, rng: Rng, source: 'hunt' | 'ambush', bonus = 0): GameState {
  return fightDetailed(state, devil, rng, source, bonus).state;
}

/** Instant hunt without a scene (bots, tests). */
export function hunt(state: GameState, index: number, rng: Rng): GameState {
  const devil = state.targets[index];
  const chk = canHunt(state, devil);
  if (!chk.ok) return addLog(state, { key: 'fail.hunt', ref: chk.reason });
  return fight({ ...state, energy: state.energy - 1 }, devil, rng, 'hunt');
}
