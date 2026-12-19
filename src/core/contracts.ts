import { BALANCE } from './balance';
import { generateDevil } from './devils';
import type { Rng } from './rng';
import { addLog, applyDeltas, newId, round1 } from './stats';
import type { BodyPart, Contract, ContractOffer, GameState, Payment } from './types';
import { BODY_PARTS } from './types';

const C = BALANCE.contracts;

/** Price a devil asks, scaled by its fear. Only asks for body parts the player still has. */
export function rollPayment(rng: Rng, fear: number, state: GameState): Payment {
  const remaining = BODY_PARTS.filter((p) => state.bodyParts[p]);
  const kinds: Payment['kind'][] = ['lifespan', 'memories', 'sanity', 'bloodTithe'];
  if (remaining.length) kinds.push('bodyPart', 'bodyPart');
  const kind = rng.pick(kinds);
  switch (kind) {
    case 'lifespan':
      return { kind, years: Math.max(1, Math.round(fear * C.lifespanYearsPerFear)) };
    case 'memories':
      return { kind, amount: Math.max(3, Math.round(fear * C.memoriesPerFear)) };
    case 'sanity':
      return { kind, amount: Math.max(3, Math.round(fear * C.sanityPerFear)) };
    case 'bloodTithe':
      return { kind, perYear: Math.max(1, round1(fear * C.tithePerFear)) };
    case 'bodyPart':
      return { kind, part: rng.pick(remaining) };
  }
}

export function contractPower(fear: number): number {
  return Math.round(C.powerBase + fear * C.powerPerFear);
}

export function generateOffers(rng: Rng, state: GameState, count: number): { state: GameState; offers: ContractOffer[] } {
  let s = state;
  const offers: ContractOffer[] = [];
  const bias = Math.min(1, s.notoriety / 100);
  for (let i = 0; i < count; i++) {
    const [id, s2] = newId(s, 'd');
    s = s2;
    const devil = generateDevil(rng, id, bias);
    offers.push({ devil, power: contractPower(devil.fear), payment: rollPayment(rng, devil.fear, s) });
  }
  return { state: s, offers };
}

export function canSign(state: GameState, offer: ContractOffer | undefined): { ok: boolean; reason?: string } {
  if (!offer) return { ok: false, reason: 'req.offer' };
  if (state.age < C.minAge) return { ok: false, reason: 'req.age' };
  if (state.energy < 1) return { ok: false, reason: 'req.energy' };
  if (state.contracts.some((c) => c.devilId === offer.devil.id)) return { ok: false, reason: 'req.duplicate' };
  if (offer.payment.kind === 'bodyPart' && !state.bodyParts[offer.payment.part]) return { ok: false, reason: 'req.part' };
  return { ok: true };
}

export function losePart(state: GameState, part: BodyPart): GameState {
  if (!state.bodyParts[part]) return state;
  const bodyParts = { ...state.bodyParts, [part]: false };
  const looksHit = part.endsWith('Eye') ? -6 : part === 'taste' || part === 'hearing' ? 0 : -4;
  return applyDeltas({ ...state, bodyParts }, { stats: { looks: looksHit } }).state;
}

/** Pay the immediate part of the price. Blood tithes are charged yearly in aging. */
export function payImmediate(state: GameState, p: Payment): GameState {
  switch (p.kind) {
    case 'lifespan':
      return applyDeltas(state, { lifespan: -p.years }).state;
    case 'bodyPart':
      return losePart(state, p.part);
    case 'memories': {
      const s = applyDeltas(state, { stats: { smarts: -p.amount } }).state;
      const relationships = s.relationships.map((r) => ({ ...r, bond: Math.max(0, r.bond - p.amount) }));
      return { ...s, relationships };
    }
    case 'sanity':
      return applyDeltas(state, { stats: { sanity: -p.amount } }).state;
    case 'bloodTithe':
      return state;
  }
}

export function signContract(state: GameState, index: number): GameState {
  const offer = state.offers[index];
  const check = canSign(state, offer);
  if (!check.ok) return addLog(state, { key: 'fail.contract', ref: check.reason });
  const contract: Contract = {
    devilId: offer.devil.id,
    concept: offer.devil.concept,
    fear: offer.devil.fear,
    power: offer.power,
    payment: offer.payment,
    signedAge: state.age,
  };
  let s = payImmediate(state, offer.payment);
  if (offer.payment.kind === 'bodyPart') s = { ...s, flags: { ...s.flags, [`paid:${offer.payment.part}`]: true } };
  s = {
    ...s,
    energy: s.energy - 1,
    contracts: [...s.contracts, contract],
    offers: s.offers.filter((_, i) => i !== index),
  };
  return addLog(s, { key: 'contract.signed', ref: `${offer.devil.concept}|${offer.payment.kind}` });
}

export function totalContractPower(state: GameState): number {
  return state.contracts.reduce((sum, c) => sum + c.power, 0);
}

export function yearlyTithe(state: GameState): number {
  return state.contracts.reduce((sum, c) => sum + (c.payment.kind === 'bloodTithe' ? c.payment.perYear : 0), 0);
}
