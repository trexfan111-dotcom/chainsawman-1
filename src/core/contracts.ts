import { BALANCE } from './balance';
import { NEW_CANON } from '../story/devils/canonAll';
import { kitOf, PASSIVE, tierPower } from './bestiary';
import { isCanon, pickFreeDevil, setDevil } from './devils';
import type { Rng } from './rng';
import { addLog, applyDeltas, round1 } from './stats';
import type { BodyPart, Contract, ContractOffer, GameState, Mark, Payment } from './types';
import { BODY_PARTS } from './types';

const C = BALANCE.contracts;

/** Price a devil asks, scaled by its fear. Only asks for body parts the player still has. */
/** Some devils always want the same kind of price. */
export const PREFERRED_PRICE: Record<string, Payment['kind']> = {
  'fear.fox': 'bodyPart', 'fear.ghost': 'bodyPart', 'fear.future': 'bodyPart', 'fear.curse': 'lifespan', 'fear.angel': 'lifespan',
  'fear.control': 'memories', 'fear.war': 'sanity', 'fear.famine': 'bloodTithe', 'fear.gun': 'lifespan', 'fear.chainsaw': 'bodyPart',
  ...Object.fromEntries(NEW_CANON.map((c) => [c.key, c.price])),
  'fear.darkness': 'sanity', 'fear.death': 'lifespan', 'fear.drowning': 'lifespan', 'fear.needles': 'bloodTithe', 'fear.mirror': 'memories',
};

export function rollPayment(rng: Rng, fear: number, state: GameState, offended = false, key = ''): Payment {
  const f = offended ? fear * 1.5 : fear;
  const remaining = BODY_PARTS.filter((p) => state.bodyParts[p]);
  const kinds: Payment['kind'][] = ['lifespan', 'memories', 'sanity', 'bloodTithe'];
  if (remaining.length) kinds.push('bodyPart', 'bodyPart');
  const pref = PREFERRED_PRICE[key];
  const kind = pref && (pref !== 'bodyPart' || remaining.length) && rng.chance(0.75) ? pref : rng.pick(kinds);
  switch (kind) {
    case 'lifespan':
      return { kind, years: Math.max(1, Math.round(f * C.lifespanYearsPerFear)) };
    case 'memories':
      return { kind, amount: Math.max(3, Math.round(f * C.memoriesPerFear)) };
    case 'sanity':
      return { kind, amount: Math.max(3, Math.round(f * C.sanityPerFear)) };
    case 'bloodTithe':
      return { kind, perYear: Math.max(1, round1(f * C.tithePerFear)) };
    case 'bodyPart':
      return { kind, part: rng.pick(remaining) };
  }
}

/** Successful haggling: roughly half the price (a body part becomes years instead). */
export function cheaper(p: Payment): Payment {
  switch (p.kind) {
    case 'lifespan': return { kind: 'lifespan', years: Math.max(1, Math.round(p.years / 2)) };
    case 'memories': return { kind: 'memories', amount: Math.max(2, Math.round(p.amount / 2)) };
    case 'sanity': return { kind: 'sanity', amount: Math.max(2, Math.round(p.amount / 2)) };
    case 'bloodTithe': return { kind: 'bloodTithe', perYear: Math.max(0.5, round1(p.perYear / 2)) };
    case 'bodyPart': return { kind: 'lifespan', years: 4 };
  }
}

/** Failed haggling: the devil raises its price by half. */
export function harsher(p: Payment): Payment {
  switch (p.kind) {
    case 'lifespan': return { kind: 'lifespan', years: Math.round(p.years * 1.5) + 1 };
    case 'memories': return { kind: 'memories', amount: Math.round(p.amount * 1.5) + 1 };
    case 'sanity': return { kind: 'sanity', amount: Math.round(p.amount * 1.5) + 1 };
    case 'bloodTithe': return { kind: 'bloodTithe', perYear: round1(p.perYear * 1.5) + 0.5 };
    case 'bodyPart': return p;
  }
}

/** How heavily a contract weighs on your life: canon and high-fear devils weigh most. */
export function markSeverity(key: string, fear: number): 1 | 2 | 3 {
  const k = kitOf(key);
  if (k) return k.tier >= 4 ? 3 : k.tier >= 2 ? 2 : 1;
  if (isCanon(key) || fear >= 75) return 3;
  return fear >= 40 ? 2 : 1;
}

export function contractPower(fear: number, key = ''): number {
  const k = kitOf(key);
  return k ? tierPower(k.tier, fear) : Math.round(C.powerBase + fear * C.powerPerFear);
}

export function generateOffers(rng: Rng, state: GameState, count: number): { state: GameState; offers: ContractOffer[] } {
  let s = state;
  const offers: ContractOffer[] = [];
  const bias = Math.min(1, s.notoriety / 100);
  const seen: string[] = s.targets.map((t) => t.id);
  for (let i = 0; i < count; i++) {
    const [devil, s2] = pickFreeDevil(s, rng, bias, seen);
    s = s2;
    if (!devil) break;
    seen.push(devil.id);
    offers.push({ devil, power: contractPower(devil.fear, devil.id), payment: rollPayment(rng, devil.fear, s, s.devils[devil.id]?.offended, devil.id) });
  }
  return { state: s, offers };
}

export function canSign(state: GameState, offer: ContractOffer | undefined): { ok: boolean; reason?: string } {
  if (!offer) return { ok: false, reason: 'req.offer' };
  if (state.age < C.minAge) return { ok: false, reason: 'req.age' };
  if (state.energy < 1) return { ok: false, reason: 'req.energy' };
  if (state.prisonUntil !== undefined && state.age < state.prisonUntil) return { ok: false, reason: 'req.prison' };
  if (state.contracts.some((c) => c.devilId === offer.devil.id)) return { ok: false, reason: 'req.duplicate' };
  if (state.devils[offer.devil.id] && state.devils[offer.devil.id].status !== 'free') return { ok: false, reason: 'req.unavailable' };
  if (offer.payment.kind === 'bodyPart' && !state.bodyParts[offer.payment.part]) return { ok: false, reason: 'req.part' };
  return { ok: true };
}

export function losePart(state: GameState, part: BodyPart): GameState {
  if (!state.bodyParts[part]) return state;
  const bodyParts = { ...state.bodyParts, [part]: false };
  const looksHit = part.endsWith('Eye') ? -6 : part === 'taste' || part === 'hearing' ? 0 : -4;
  return applyDeltas({ ...state, bodyParts }, { stats: { looks: looksHit } }).state;
}

export function payImmediate(state: GameState, p: Payment): GameState {
  switch (p.kind) {
    case 'lifespan':
      return applyDeltas(state, { lifespan: -p.years }).state;
    case 'bodyPart':
      return { ...losePart(state, p.part), flags: { ...state.flags, [`paid:${p.part}`]: true } };
    case 'memories': {
      const s = applyDeltas(state, { stats: { smarts: -Math.round(p.amount / 2) } }).state;
      // You do not lose "points": you lose a person. The one you love most is erased from you.
      const target = [...s.relationships].filter((r) => r.alive && !r.forgotten && r.role !== 'devil_companion').sort((a, b) => b.bond - a.bond)[0];
      const relationships = s.relationships.map((r) => (r.id === target?.id ? { ...r, forgotten: true, bond: 0 } : r.bond > 0 ? { ...r, bond: Math.max(0, r.bond - Math.round(p.amount / 2)) } : r));
      return { ...s, relationships, flags: { ...s.flags, lastForgot: !!target }, counters: target ? { ...s.counters, forgotIdx: s.relationships.indexOf(target) } : s.counters };
    }
    case 'sanity':
      return applyDeltas(state, { stats: { sanity: -p.amount } }).state;
    case 'bloodTithe':
      return state;
  }
}

/** Sign an offer (no energy cost: the scene that leads here already paid it). */
export function signOffer(state: GameState, offer: ContractOffer): GameState {
  if (state.contracts.some((c) => c.devilId === offer.devil.id)) return state;
  const contract: Contract = {
    devilId: offer.devil.id,
    concept: offer.devil.concept,
    fear: offer.devil.fear,
    power: offer.power,
    payment: offer.payment,
    signedAge: state.age,
  };
  let s = payImmediate(state, offer.payment);
  const kit = kitOf(offer.devil.id);
  if (kit?.passive[2] === 'gift') s = applyDeltas(s, { stats: { [kit.passive[3] ?? 'strength']: PASSIVE.gift(kit.tier) } }).state;
  s = setDevil(s, offer.devil.id, { status: 'contracted' });
  // the contract leaves a mark that lingers for as long as it lasts
  const forgotIdx = offer.payment.kind === 'memories' && s.flags.lastForgot ? s.counters.forgotIdx : undefined;
  const mark: Mark = {
    devil: offer.devil.id,
    age: state.age,
    severity: markSeverity(offer.devil.id, offer.devil.fear),
    anger: 0,
    forgot: forgotIdx !== undefined ? s.relationships[forgotIdx]?.id : undefined,
    deathAge: offer.payment.kind === 'lifespan' ? s.lifespan : undefined,
  };
  s = { ...s, marks: [...s.marks.filter((m) => m.devil !== mark.devil), mark] };
  s = {
    ...s,
    contracts: [...s.contracts, contract],
    offers: s.offers.filter((o) => o.devil.id !== offer.devil.id),
    targets: s.targets.filter((t) => t.id !== offer.devil.id),
  };
  return addLog(s, { key: 'contract.signed', ref: `${offer.devil.concept}|${offer.payment.kind}` });
}

/** Index-based signing kept for tests and bots: checks, spends energy, signs. */
export function signContract(state: GameState, index: number): GameState {
  const offer = state.offers[index];
  const check = canSign(state, offer);
  if (!check.ok) return addLog(state, { key: 'fail.contract', ref: check.reason });
  return signOffer({ ...state, energy: state.energy - 1 }, offer);
}

/** Contracts die with their holder: free every bound devil, except canon devils, which are yours for good. */
export function releaseAll(state: GameState): GameState {
  let s = state;
  const kept = state.contracts.filter((c) => isCanon(c.devilId));
  for (const c of state.contracts) if (!isCanon(c.devilId)) s = setDevil(s, c.devilId, { status: 'free' });
  return { ...s, contracts: kept, marks: s.marks.filter((m) => isCanon(m.devil)) };
}

export function totalContractPower(state: GameState): number {
  return state.contracts.reduce((sum, c) => sum + c.power, 0);
}

export function yearlyTithe(state: GameState): number {
  return state.contracts.reduce((sum, c) => sum + (c.payment.kind === 'bloodTithe' ? c.payment.perYear : 0), 0);
}
