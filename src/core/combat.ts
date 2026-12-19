import { BALANCE } from './balance';
import { isHunter, trackDef } from './careers';
import { losePart, totalContractPower } from './contracts';
import type { Rng } from './rng';
import { addLog, applyAndLog, bump, round1 } from './stats';
import type { BodyPart, Devil, GameState } from './types';
import { BODY_PARTS } from './types';

const K = BALANCE.combat;

/** Pure: the player's combat power right now. */
export function combatPower(state: GameState): number {
  let p = state.stats.strength * K.strengthWeight + state.stats.resolve * K.resolveWeight + totalContractPower(state);
  if (state.species === 'hybrid') p += K.hybridTransformPower * (state.blood / 100);
  if (state.species === 'fiend') p += K.fiendBonus;
  const companion = state.relationships.find((r) => r.role === 'devil_companion' && r.alive);
  if (companion) p += K.companionPower * (companion.bond / 100);
  const bp = state.bodyParts;
  const missingEyes = Number(!bp.leftEye) + Number(!bp.rightEye);
  const missingArms = Number(!bp.leftArm) + Number(!bp.rightArm);
  const missingLegs = Number(!bp.leftLeg) + Number(!bp.rightLeg);
  // hybrids fight with devil limbs; missing parts hurt them less
  const softener = state.species === 'hybrid' ? 0.4 : 1;
  p *= 1 - K.eyePenalty * missingEyes * softener;
  p *= 1 - K.armPenalty * missingArms * softener;
  p *= 1 - K.legPenalty * missingLegs * softener;
  // badly hurt fighters fight worse
  p *= 0.6 + 0.4 * (state.stats.health / 100);
  return round1(Math.max(1, p));
}

/** Pure: probability of beating `devil`. */
export function winChance(state: GameState, devil: Devil): number {
  const diff = combatPower(state) - devil.power;
  return 1 / (1 + Math.exp(-diff / K.logisticScale));
}

export function canHunt(state: GameState, devil: Devil | undefined): { ok: boolean; reason?: string } {
  if (!devil) return { ok: false, reason: 'req.target' };
  if (state.age < 16) return { ok: false, reason: 'req.age' };
  if (state.energy < 1) return { ok: false, reason: 'req.energy' };
  // Non-hunters can only fight in self-defence (random events), not seek devils out.
  if (!isHunter(state)) return { ok: false, reason: 'req.hunter' };
  return { ok: true };
}

/**
 * Resolve a fight. Used by the hunt action and by events that force a fight.
 * Returns the state after damage/rewards; death is applied by the engine's death check.
 */
export function fight(state: GameState, devil: Devil, rng: Rng, source: 'hunt' | 'ambush'): GameState {
  const p = winChance(state, devil);
  const won = rng.chance(p);
  let s = bump(state, 'fights');

  if (s.species === 'hybrid') s = { ...s, blood: Math.max(0, s.blood - K.hybridBloodUse) };

  if (won) {
    const t = trackDef(s);
    const share = source === 'hunt' ? (t?.bountyShare ?? 0) : 0.3;
    const dmg = rng.int(K.winDamage[0], K.winDamage[1]) * (devil.fear / 50);
    const heal = s.species === 'hybrid' ? K.hybridHealOnWin : 0;
    s = applyAndLog(
      s,
      `${source}.win`,
      {
        stats: {
          health: round1(-dmg + heal),
          sanity: round1(-devil.fear * K.sanityCostPerFear),
          resolve: 1,
          strength: 0.5,
        },
        money: Math.round(devil.fear * K.bountyPerFear * share),
        notoriety: round1(devil.fear * K.notorietyPerFear),
        blood: s.species === 'fiend' ? 25 : 0,
      },
      devil.concept,
    );
    s = { ...s, devilsSlain: s.devilsSlain + 1, fearSlain: s.fearSlain + devil.fear };
    if (t && source === 'hunt') s = { ...s, career: { ...s.career, performance: Math.min(100, s.career.performance + 12 + devil.fear / 8) } };
  } else if (source === 'ambush' && !isHunter(s) && rng.chance(K.fleeChance)) {
    s = applyAndLog(s, 'ambush.fled', { stats: { sanity: -2, health: -rng.int(1, 5) } }, devil.concept);
  } else {
    const scale = source === 'ambush' ? K.ambushDamageScale : 1;
    const dmg = round1(devil.power * K.lossDamagePerPower * scale * (0.6 + rng.next() * 0.8));
    s = applyAndLog(s, `${source}.loss`, { stats: { health: -dmg, sanity: round1(-devil.fear * K.sanityCostPerFear * 2) } }, devil.concept);
    if (rng.chance(K.lossLimbChance)) {
      const have = BODY_PARTS.filter((b) => s.bodyParts[b] && b !== 'taste' && b !== 'hearing');
      if (have.length) {
        const part: BodyPart = rng.pick(have);
        s = addLog(losePart(s, part), { key: 'body.lost', ref: part });
      }
    }
    if (s.stats.health <= 0) s = { ...s, flags: { ...s.flags, diedInCombat: true } };
  }
  return s;
}

export function hunt(state: GameState, index: number, rng: Rng): GameState {
  const devil = state.targets[index];
  const chk = canHunt(state, devil);
  if (!chk.ok) return addLog(state, { key: 'fail.hunt', ref: chk.reason });
  const s = { ...state, energy: state.energy - 1, targets: state.targets.filter((_, i) => i !== index) };
  return fight(s, devil, rng, 'hunt');
}
